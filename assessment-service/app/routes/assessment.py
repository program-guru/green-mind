from fastapi import APIRouter, Depends, Header, HTTPException
from datetime import datetime
import json
from app.config.redis_client import redis_client
from app.models.dto import (
    DTO, StartResponse, AnswerRequest, AnswerResponse,
    CompleteAssessmentResponse, Session, Question
)
from app.models.assessment_session import AssessmentSession
from app.config.database import get_session
from sqlmodel import Session as DBSession


router = APIRouter(prefix="/assessment", tags=["Assessment"])


# Dummy static questions for demo
QUESTIONS = [
    Question(id="phq1", text="Little interest or pleasure in doing things?", disorder="depression", a=1.2, b=[-1.0, 0.0, 1.0]),
    Question(id="gad1", text="Feeling nervous, anxious or on edge?", disorder="anxiety", a=1.0, b=[-0.5, 0.5, 1.5]),
    Question(id="stress1", text="I found it hard to wind down.", disorder="stress", a=1.1, b=[-0.8, 0.2, 1.2]),
]


@router.post("/start", response_model=DTO[StartResponse])
def start_assessment(x_user_id: int = Header(...)):
    # Create session in Redis
    session_data = Session(
        session_id=f"session_{x_user_id}",
        user_id=x_user_id,
        disorders={q.disorder for q in QUESTIONS},
        theta={q.disorder: 0.0 for q in QUESTIONS},
    )

    redis_client.set(f"assessment:{x_user_id}", session_data.model_dump_json())
    first_question = QUESTIONS[0]

    return DTO(
        success=True,
        message="Assessment started",
        data=StartResponse(
            session_id=session_data.session_id,
            question={"item_id": first_question.id, "domain": first_question.disorder, "text": first_question.text},
        ),
    )


@router.post("/answer", response_model=DTO[AnswerResponse])
def answer_question(
    request: AnswerRequest,
    x_user_id: int = Header(...),
):
    key = f"assessment:{x_user_id}"
    session_raw = redis_client.get(key)

    if not session_raw:
        raise HTTPException(status_code=404, detail="No active assessment")

    session = Session.model_validate_json(session_raw)

    # Compute time spent
    now = datetime.utcnow()
    if session.last_question_time:
        time_spent = (now - session.last_question_time).total_seconds()
    else:
        time_spent = 0.0

    session.answers[request.question_id] = request.answer
    session.asked_questions.add(request.question_id)
    session.last_question_time = now

    # Pick next question (simple rotation)
    next_q = next((q for q in QUESTIONS if q.id not in session.asked_questions), None)

    redis_client.set(key, session.model_dump_json())

    return DTO(
        success=True,
        message="Answer recorded",
        data=AnswerResponse(
            item_id=request.question_id,
            domain="auto",
            next_question=(
                {"item_id": next_q.id, "domain": next_q.disorder, "text": next_q.text}
                if next_q else None
            ),
        ),
    )


@router.post("/complete", response_model=DTO[CompleteAssessmentResponse])
def complete_assessment(
    x_user_id: int = Header(...),
    db: DBSession = Depends(get_session),
):
    key = f"assessment:{x_user_id}"
    session_raw = redis_client.get(key)

    if not session_raw:
        raise HTTPException(status_code=404, detail="No active session found")

    session = Session.model_validate_json(session_raw)

    # Save to Postgres
    responses = [{"item_id": k, "domain": "auto", "answer": v, "time": 1.2} for k, v in session.answers.items()]
    total_questions = len(responses)
    avg_time = 3.5  # placeholder

    db_session = AssessmentSession(
        user_id=session.user_id,
        completed_at=datetime.utcnow(),
        responses=responses,
        total_questions=total_questions,
        avg_time_per_question=avg_time,
    )
    db.add(db_session)
    db.commit()

    redis_client.delete(key)

    return DTO(
        success=True,
        message="Assessment completed",
        data=CompleteAssessmentResponse(
            session_id=session.session_id,
            total_questions=total_questions,
            avg_time_per_question=avg_time,
            domains={"depression": {"theta": 0.5, "se": 0.2}},
        ),
    )