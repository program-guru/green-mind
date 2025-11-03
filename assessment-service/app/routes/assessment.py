# app/routes/assessment.py
from fastapi import APIRouter, Header, HTTPException, Depends
from datetime import datetime
from typing import List

from app.config.database import get_session
from app.config.assessment_config import AssessmentConfig
from app.models.dto import (
    DTO, StartResponse, AnswerRequest, AnswerResponse,
    CompleteAssessmentResponse, Question
)
from app.models.assessment_session import AssessmentSession, DomainState
from sqlmodel import Session as DBSession, select

# Adaptive components
from app.services.session_manager import SessionManager
from app.services.scoring import IRTScoring
from app.services.selector import QuestionSelector

router = APIRouter(tags=["Assessment"])

from app.utils.question_bank import ALL_QUESTIONS

# --- Demo Question Bank (pydantic Question objects) ---
QUESTIONS: List[Question] = ALL_QUESTIONS

# Initialize managers (singletons per module import)
session_mgr = SessionManager()
scoring = IRTScoring()
selector = QuestionSelector()


# =====================================================
# START ASSESSMENT
# =====================================================
@router.post("/start", response_model=DTO[StartResponse])
def start_assessment(x_user_id: int = Header(...)):
    """
    Create a new adaptive session and return the first question.
    """
    domains = {q.disorder for q in QUESTIONS}
    # pick first question (selector can implement initial heuristics)
    # selector.initial_question might not exist; fallback to first item in bank
    try:
        first_q_obj = selector.initial_question( [q.model_dump() for q in QUESTIONS] )
        # if selector.initial_question returns dict, convert to pydantic Question-like structure
        if isinstance(first_q_obj, dict):
            first_q = next((q for q in QUESTIONS if q.id == first_q_obj.get("id")), QUESTIONS[0])
        else:
            # selector returned a Question object
            first_q = next((q for q in QUESTIONS if q.id == getattr(first_q_obj, "id", None)), QUESTIONS[0])
    except Exception:
        first_q = QUESTIONS[0]

    # start fresh session and set qstart for timing
    session = session_mgr.start_fresh_session(
        user_id=x_user_id,
        domains=list(domains),
        first_question_id=first_q.id
    )

    # ensure session has 'se' dict (Session DTO requires it). initialize conservatively if missing.
    if not getattr(session, "se", None):
        session.se = {d: 1.0 for d in session.theta.keys()}
        session_mgr.save_session(session)

    # return first question payload
    return DTO(
        success=True,
        message="New adaptive assessment started.",
        data=StartResponse(
            session_id=session.session_id,
            question={
                "item_id": first_q.id,
                "domain": first_q.disorder,
                "text": first_q.text,
            },
        ),
    )


@router.post("/answer", response_model=DTO[AnswerResponse])
def answer_question(
    request: AnswerRequest,
    x_user_id: int = Header(...),
    db: DBSession = Depends(get_session),
):
    """
    Record an answer, update domain theta via EAP, select next question using Fisher info + round-robin,
    and either return the next question or finalize the assessment automatically.
    """
    # 1) Record answer in session and compute time spent
    try:
        record = session_mgr.record_answer(
            user_id=x_user_id,
            question_id=request.question_id,
            answer=request.answer
        )
    except RuntimeError:
        raise HTTPException(status_code=404, detail="No active session found")

    session = record["session"]

    # 2) Resolve answered item object from bank
    answered_item = next((q for q in QUESTIONS if q.id == request.question_id), None)
    if not answered_item:
        raise HTTPException(status_code=400, detail="Invalid question id")

    domain = answered_item.disorder

    # 3) Recompute domain-specific theta & SE using all answers for that domain
    # Get the disorder state
    disorder_state = session.per_disorder.get(domain)
    if not disorder_state:
        raise HTTPException(status_code=400, detail=f"Domain {domain} not found in session")

    # gather domain items that have been answered (preserve canonical question bank order)
    domain_items = [q for q in QUESTIONS if q.disorder == domain and q.id in disorder_state.answers]
    domain_responses = [int(disorder_state.answers[q.id]) for q in domain_items]

    # call scoring engine
    eap_result = scoring.compute_eap(domain_items, domain_responses)
    # scoring.compute_eap returns dict {"theta":..., "se":...}
    new_theta = float(eap_result.get("theta", 0.0))
    new_se = float(eap_result.get("se", 1.0))

    # Calculate theta stability
    old_theta = disorder_state.theta
    theta_delta = abs(new_theta - old_theta)
    
    # Update theta stability tracking
    disorder_state.recent_theta_deltas.append(theta_delta)
    
    # Keep only recent history (last 5 changes)
    if len(disorder_state.recent_theta_deltas) > 5:
        disorder_state.recent_theta_deltas = disorder_state.recent_theta_deltas[-5:]
    
    # Check if this theta change was stable
    if theta_delta <= AssessmentConfig.THETA_STABILITY_THRESHOLD:
        disorder_state.stable_theta_count += 1
    else:
        # Reset the counter if theta changed significantly
        disorder_state.stable_theta_count = 0
    
    # Update the disorder state
    disorder_state.theta = new_theta
    disorder_state.se = new_se

    # Update session state
    session.last_domain = domain
    disorder_state.theta_history.append({request.question_id: new_theta})

    # 4) Build a dict-form question bank for selector (selector expects dict-like items)
    question_bank_dicts = [q.model_dump() for q in QUESTIONS]

    # 5) Ask selector for the next question using the properties from our Session model
    # These properties aggregate data from all disorder states automatically
    next_q_dict = selector.select_next_question(
        questions=question_bank_dicts,
        theta=session.theta,  # property returns merged theta dict
        theta_history=session.theta_history,  # property returns merged history
        asked_questions=session.all_asked_questions,  # property returns merged asked questions
        last_domain=session.last_domain,
        se=session.se,  # property returns merged SE dict
        per_disorder=session.per_disorder  # pass the full disorder state dictionary
    )

    # 6) If next question exists -> save session, mark qstart and return it
    if next_q_dict:
        # update session metadata and persist
        session_mgr.save_session(session)
        session_mgr.mark_next_question_started(x_user_id)

        # prepare return payload (next_q_dict is a dict with keys id, disorder, text, a, b)
        return DTO(
            success=True,
            message="Answer recorded. Next question generated.",
            data=AnswerResponse(
                item_id=next_q_dict.get("id"),
                domain=next_q_dict.get("disorder"),
                next_question=next_q_dict.get("text"),
                completed=False,
            ),
        )

    # 7) No next question -> finalize automatically
    summary = session_mgr.complete_session(x_user_id)
    if not summary:
        raise HTTPException(status_code=400, detail="Failed to complete session")

    # compute final domain results (theta + se). Use scoring to compute se if needed.
    domains_result = {}
    for d, t in session.theta.items():
        se_val = session.se.get(d) if getattr(session, "se", None) else None
        if se_val is None:
            # fallback attempt to estimate se using domain items
            domain_items = [q for q in QUESTIONS if q.disorder == d and q.id in session.answers]
            domain_responses = [int(session.answers[q.id]) for q in domain_items]
            eap = scoring.compute_eap(domain_items, domain_responses) if domain_items else {"theta": t, "se": 1.0}
            se_val = eap.get("se", 1.0)
        domains_result[d] = {"theta": float(t), "se": float(se_val)}

    # Save record to DB (best-effort)
    try:
        # Create the DB session record with the new structure
        from app.models.assessment_session import DomainState
        
        db_session = AssessmentSession(
            id=summary["session_id"],
            user_id=session.user_id,
            started_at=session.started_at,
            completed_at=datetime.utcnow(),
            disorders=session.disorders,
            # Convert DisorderState to DomainState for each domain
            per_disorder={
                domain: DomainState(
                    theta=state.theta,
                    se=state.se,
                    answers=state.answers,
                    asked_questions=list(state.asked_questions),  # Convert set to list for JSON
                    times=state.times,
                    theta_history=state.theta_history,
                    risk_level=scoring.calculate_risk_level(state.theta)
                )
                for domain, state in session.per_disorder.items()
            },
            avg_time_per_question=summary["avg_time_per_question"],
            total_questions=summary["total_questions"]
        )
        
        db.add(db_session)
        db.commit()
    except Exception as e:
        # do not fail the response on DB errors; log & rollback
        print(f"[DB SAVE ERROR] {e}")
        try:
            db.rollback()
        except Exception:
            pass

    # Return completed payload
    return DTO(
        success=True,
        message="Assessment completed.",
        data=AnswerResponse(
            completed=True,
            final_result=CompleteAssessmentResponse(
                session_id=summary["session_id"],
                total_questions=summary["total_questions"],
                avg_time_per_question=summary["avg_time_per_question"],
                domains=domains_result,
            ),
        ),
    )


@router.post("/complete", response_model=DTO[CompleteAssessmentResponse])
def force_complete_assessment(x_user_id: int = Header(...), db: DBSession = Depends(get_session)):
    """
    Forcefully complete an assessment using the current Redis state and store it in the database.
    """
    # First get the session to ensure it exists
    session = session_mgr.get_session(x_user_id)
    if not session:
        print(f"[DEBUG] No session found for user {x_user_id} in force_complete_assessment")
        raise HTTPException(status_code=404, detail="No active session found")
        
    print(f"[DEBUG] Found session {session.session_id} for user {x_user_id} in force_complete_assessment")
    
    # Complete the session but don't delete it yet
    try:
        summary = session_mgr.complete_session(x_user_id, delete_session=False)
        if not summary:
            raise HTTPException(status_code=404, detail="Failed to complete session")
    except Exception as e:
        print(f"[ERROR] Failed to complete session: {str(e)}")
        raise HTTPException(status_code=400, detail=str(e))

    # Verify session is still available
    session = session_mgr.get_session(x_user_id)
    if not session:
        print(f"[ERROR] Session state lost during completion for user {x_user_id}")
        raise HTTPException(status_code=500, detail="Session state was lost during completion")

    try:
        # Process the domains data
        disorders_list = list(session.disorders)
        per_disorder_data = {}
        
        for domain, state in session.per_disorder.items():
            # Get values from state object
            theta_val = float(state.theta) if hasattr(state, 'theta') else 0.0
            se_val = float(state.se) if hasattr(state, 'se') else 1.0
            risk_level = scoring.calculate_risk_level(theta_val)
            
            # Convert all data to basic Python types for JSON serialization
            per_disorder_data[domain] = {
                "theta": theta_val,
                "se": se_val,
                "risk_level": risk_level,
                "answers": {str(k): int(v) for k, v in state.answers.items()},
                "asked_questions": list(state.asked_questions),
                "times": {str(k): float(v) for k, v in state.times.items()},
                "theta_history": [
                    {str(k): float(v) for k, v in entry.items()}
                    for entry in state.theta_history
                ]
            }
            print(f"[DEBUG] Processed domain {domain} with theta={theta_val}, se={se_val}, risk={risk_level}")
            
        print(f"[DEBUG] Processed domain data: {per_disorder_data}")
        
        # Create and save DB session
        db_session = AssessmentSession(
            id=str(summary["session_id"]),
            user_id=int(session.user_id),
            started_at=session.started_at,
            completed_at=datetime.utcnow(),
            disorders=disorders_list,
            per_disorder=per_disorder_data,
            avg_time_per_question=float(summary["avg_time_per_question"]),
            total_questions=int(summary["total_questions"])
        )
        
        db.add(db_session)
        db.commit()
        print(f"[DEBUG] Successfully saved session {session.session_id} to database")
        
        # Delete Redis session after successful save
        session_mgr.delete_session(x_user_id)
        print(f"[DEBUG] Successfully deleted Redis session {session.session_id}")
        
        # Create response data
        domain_results = {
            domain: {
                "theta": state["theta"],
                "se": state["se"],
                "risk_level": state["risk_level"]
            }
            for domain, state in per_disorder_data.items()
        }
        
        return DTO(
            success=True,
            message="Assessment completed successfully",
            data=CompleteAssessmentResponse(
                session_id=db_session.id,
                total_questions=db_session.total_questions,
                avg_time_per_question=db_session.avg_time_per_question,
                domains=domain_results
            )
        )
        
    except Exception as e:
        print(f"[DB ERROR] Failed to save session to database: {str(e)}")
        import traceback
        print(f"[DB ERROR] Traceback: {traceback.format_exc()}")
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Failed to save assessment to database: {str(e)}")