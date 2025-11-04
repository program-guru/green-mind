# app/routes/assessment.py
from fastapi import APIRouter, Header, HTTPException, Depends
from typing import List
from datetime import datetime, timezone

from app.config.database import get_session
from app.config.assessment_config import AssessmentConfig
from app.models.dto import (
    DTO, StartResponse, AnswerRequest, AnswerResponse,
    CompleteAssessmentResponse, Question
)
from app.utils.mapper import AssessmentMapper
from sqlmodel import Session as DBSession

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

    # Record theta history with timestamp
    now = datetime.now(timezone.utc)
    disorder_state.theta_history.append({
        "timestamp": now,
        "theta": new_theta,
        "se": new_se,
        "question_id": request.question_id
    })

    # Update session state
    session.last_domain = domain

    # 4) Build a dict-form question bank for selector (selector expects dict-like items)
    question_bank_dicts = [q.model_dump() for q in QUESTIONS]

    # 5) Ask selector for the next question using the properties from our Session model
    # These properties aggregate data from all disorder states automatically
    next_q_dict = selector.select_next_question(
        questions=question_bank_dicts,
        theta=session.theta,  # property returns merged theta dict
        asked_questions=session.all_asked_questions,  # property returns merged asked questions
        last_domain=session.last_domain,
        per_disorder=session.per_disorder  # pass the full disorder state dictionary
    )

        # 6) If next question exists -> save session, mark qstart and return it
    if next_q_dict:
        # Add the next question to the sequence
        now = datetime.now(timezone.utc)
        session.question_sequence.append({
            "timestamp": now,
            "question_id": next_q_dict["id"],
            "domain": next_q_dict["disorder"],
            "answer": None,  # Will be filled when answered
            "time_spent": 0.0  # Will be calculated when answered
        })
        
        session_mgr.save_session(session)
        session_mgr.mark_next_question_started(x_user_id)
        
        return DTO(
            success=True,
            message="Answer recorded.",
            data=AnswerResponse(
                item_id=next_q_dict["id"],
                domain=next_q_dict["disorder"],
                next_question=next_q_dict["text"]
            ),
        )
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
                questionsCompleted=len(session.all_asked_questions),
            ),
        )

    # Use mapper to convert session to DB model and get final result
    # Save record to DB (best-effort)
    try:
        # Convert Redis session to DB model using mapper
        db_session = AssessmentMapper.redis_to_db(session)
        
        # Add to DB and commit
        db.add(db_session)
        db.commit()
        db.refresh(db_session)
        
        # Convert DB model to API response using mapper
        final_result = AssessmentMapper.db_to_response(db_session)
            # Return completed payload with the final result from mapper
        return DTO(
            success=True,
            message="Assessment completed.",
            data=AnswerResponse(
                completed=True,
                final_result=final_result
            )
        )
        
    except Exception as e:
        # do not fail the response on DB errors; log & rollback
        print(f"[DB SAVE ERROR] {e}")
        try:
            db.rollback()
        except Exception:
            pass




@router.post("/complete", response_model=DTO[AnswerResponse])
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

    try:
        # Convert Redis session to DB model using mapper
        db_session = AssessmentMapper.redis_to_db(session)
        
        # Add to DB and commit
        db.add(db_session)
        db.commit()
        db.refresh(db_session)
        
        # Convert DB model to API response using mapper
        response = AssessmentMapper.db_to_response(db_session)
        
        # Delete Redis session after successful save
        session_mgr.delete_session(x_user_id)
        print(f"[DEBUG] Successfully saved and deleted session {session.session_id}")
        
        return DTO(
            success=True,
            message="Assessment completed successfully",
            data=AnswerResponse(
                completed=True,
                final_result=response
            )
        )
        
    except Exception as e:
        print(f"[DB ERROR] Failed to save session to database: {str(e)}")
        import traceback
        print(f"[DB ERROR] Traceback: {traceback.format_exc()}")
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Failed to save assessment to database: {str(e)}")