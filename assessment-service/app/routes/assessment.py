from fastapi import APIRouter, Header, HTTPException, Depends
from datetime import datetime
from app.config.database import get_session
from app.models.dto import (
    DTO, StartResponse, AnswerRequest, AnswerResponse, 
    CompleteAssessmentResponse, Question
)
from app.models.assessment_session import AssessmentSession
from sqlmodel import Session as DBSession

# --- Adaptive Components ---
from app.services.session_manager import SessionManager
from app.services.scoring import IRTScoring
from app.services.selector import QuestionSelector

router = APIRouter(prefix="/assessment", tags=["Assessment"])

# --- Demo Question Bank ---
QUESTIONS = [
    Question(id="phq1", text="Little interest or pleasure in doing things?", disorder="depression", a=1.2, b=[-1.0, 0.0, 1.0]),
    Question(id="phq2", text="Feeling down, depressed, or hopeless?", disorder="depression", a=1.1, b=[-0.5, 0.5, 1.5]),
    Question(id="gad1", text="Feeling nervous, anxious or on edge?", disorder="anxiety", a=1.0, b=[-0.5, 0.5, 1.5]),
    Question(id="stress1", text="I found it hard to wind down.", disorder="stress", a=1.1, b=[-0.8, 0.2, 1.2]),
]

# --- Initialize IRT Components ---
session_mgr = SessionManager()
scoring = IRTScoring()
selector = QuestionSelector()

# =====================================================
#  START ASSESSMENT
# =====================================================
@router.post("/start", response_model=DTO[StartResponse])
def start_assessment(x_user_id: int = Header(...)):
    """
    Create a new adaptive session and return the first question.
    """
    domains = {q.disorder for q in QUESTIONS}

    # Choose first question adaptively or random
    first_q = selector.initial_question(QUESTIONS)

    # Create fresh session (via SessionManager)
    session = session_mgr.start_fresh_session(
        user_id=x_user_id,
        domains=list(domains),
        first_question_id=first_q.id
    )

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
#  ANSWER QUESTION
# =====================================================
@router.post("/answer", response_model=DTO[AnswerResponse])
def answer_question(
    request: AnswerRequest,
    x_user_id: int = Header(...),
    db: DBSession = Depends(get_session),
):
    """
    Record an answer, update theta, and get next question.
    """
    # Record answer and get updated session from SessionManager
    result = session_mgr.record_answer(
        user_id=x_user_id, 
        question_id=request.question_id, 
        answer=request.answer
    )
    session = result["session"]

    # Fetch the answered question
    q = next((q for q in QUESTIONS if q.id == request.question_id), None)
    if not q:
        raise HTTPException(status_code=400, detail="Invalid question ID")

    # Update theta for that domain
    updated_theta = scoring.update_theta_eap(
        theta=session.theta[q.disorder],
        item=q,
        response=request.answer
    )
    session.theta[q.disorder] = updated_theta

    # Select next question adaptively
    next_q = selector.select_next_question(
        session=session,
        question_bank=QUESTIONS,
        scoring_engine=scoring
    )

    # Continue if next question exists
    if next_q:
        session_mgr.save_session(session)
        session_mgr.mark_next_question_started(x_user_id)
        return DTO(
            success=True,
            message="Answer recorded. Next question generated.",
            data=AnswerResponse(
                item_id=next_q.id,
                domain=next_q.disorder,
                next_question=next_q.text,
                completed=False,
            ),
        )

    # =====================================================
    #  ASSESSMENT COMPLETE
    # =====================================================
    summary = session_mgr.complete_session(x_user_id)
    if not summary:
        raise HTTPException(status_code=400, detail="No active session to complete")

    # Compute final SEs per domain
    domains_result = {
        d: {"theta": t, "se": scoring.estimate_se(t)} 
        for d, t in session.theta.items()
    }

    # Save final summary to DB
    try:
        record = AssessmentSession(
            user_id=session.user_id,
            completed_at=datetime.utcnow(),
            responses=[
                {"item_id": qid, "answer": ans, "time": session.times.get(qid, 0)}
                for qid, ans in session.answers.items()
            ],
            total_questions=len(session.answers),
            avg_time_per_question=summary["avg_time_per_question"],
        )
        db.add(record)
        db.commit()
    except Exception as e:
        print(f"[DB ERROR] {e}")
        db.rollback()

    return DTO(
        success=True,
        message="Assessment completed.",
        data=AnswerResponse(
            completed=True,
            final_result=CompleteAssessmentResponse(
                session_id=session.session_id,
                total_questions=summary["total_questions"],
                avg_time_per_question=summary["avg_time_per_question"],
                domains=domains_result,
            ),
        ),
    )