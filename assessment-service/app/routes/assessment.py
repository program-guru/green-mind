# app/routes/assessment.py
from fastapi import APIRouter, Header, HTTPException, Depends
from datetime import datetime
from typing import List, Dict, Optional

from app.config.database import get_session
from app.models.dto import (
    DTO, StartResponse, AnswerRequest, AnswerResponse,
    CompleteAssessmentResponse, Question
)
from app.models.assessment_session import AssessmentSession
from sqlmodel import Session as DBSession

# Adaptive components
from app.services.session_manager import SessionManager
from app.services.scoring import IRTScoring
from app.services.selector import QuestionSelector

router = APIRouter(prefix="/assessment", tags=["Assessment"])

# --- Demo Question Bank (pydantic Question objects) ---
QUESTIONS: List[Question] = [
    Question(id="phq1", text="Little interest or pleasure in doing things?", disorder="depression", a=1.2, b=[-1.0, 0.0, 1.0]),
    Question(id="phq2", text="Feeling down, depressed, or hopeless?", disorder="depression", a=1.1, b=[-0.5, 0.5, 1.5]),
    Question(id="gad1", text="Feeling nervous, anxious or on edge?", disorder="anxiety", a=1.0, b=[-0.5, 0.5, 1.5]),
    Question(id="stress1", text="I found it hard to wind down.", disorder="stress", a=1.1, b=[-0.8, 0.2, 1.2]),
]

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


# =====================================================
# ANSWER QUESTION (auto-complete if no next item)
# =====================================================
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
    time_spent = record["time_spent"]

    # 2) Resolve answered item object from bank
    answered_item = next((q for q in QUESTIONS if q.id == request.question_id), None)
    if not answered_item:
        raise HTTPException(status_code=400, detail="Invalid question id")

    domain = answered_item.disorder

    # 3) Recompute domain-specific theta & SE using all answers for that domain
    # gather domain items that have been answered (preserve canonical question bank order)
    domain_items = [q for q in QUESTIONS if q.disorder == domain and q.id in session.answers]
    domain_responses = [int(session.answers[q.id]) for q in domain_items]

    # call scoring engine
    eap_result = scoring.compute_eap(domain_items, domain_responses)
    # scoring.compute_eap returns dict {"theta":..., "se":...}
    new_theta = float(eap_result.get("theta", 0.0))
    new_se = float(eap_result.get("se", 1.0))

    # persist into session (ensure session has se dict)
    if not getattr(session, "se", None):
        session.se = {d: 1.0 for d in session.theta.keys()}

    session.theta[domain] = new_theta
    session.se[domain] = new_se

    # optional: update last_domain (used for round-robin)
    session.last_domain = domain

    # 4) Build a dict-form question bank for selector (selector expects dict-like items)
    question_bank_dicts = [q.model_dump() for q in QUESTIONS]

    # ensure asked_questions is a set (pydantic may have validated it correctly already)
    asked = session.asked_questions if isinstance(session.asked_questions, set) else set(session.asked_questions)

    # 5) Ask selector for the next question
    # selector.select_next_question signature: (questions, theta, asked_questions, last_domain, se, se_threshold)
    # Supply conservative se defaults if missing in session.
    se_map = getattr(session, "se", {d: 1.0 for d in session.theta.keys()})

    next_q_dict = selector.select_next_question(
        questions=question_bank_dicts,
        theta=session.theta,
        asked_questions=asked,
        last_domain=getattr(session, "last_domain", None),
        se=se_map,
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
        record = AssessmentSession(
            user_id=session.user_id,
            completed_at=datetime.utcnow(),
            responses=[
                {"item_id": qid, "answer": ans, "time": session.times.get(qid, 0)}
                for qid, ans in session.answers.items()
            ],
            total_questions=summary["total_questions"],
            avg_time_per_question=summary["avg_time_per_question"],
            domains=domains_result
        )
        db.add(record)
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