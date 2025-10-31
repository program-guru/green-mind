from fastapi import APIRouter, Header, HTTPException, Depends
import uuid, json
from datetime import datetime
from app.config.redis_client import r
from app.models.dto import (
    DTO, StartResponse, AnswerRequest, AnswerResponse,
    CompleteAssessmentResponse, Session, Question
)
from app.models.assessment_session import AssessmentSession
from app.config.database import get_session
from sqlmodel import Session as DBSession


router = APIRouter(prefix="/assessment", tags=["Assessment"])

# --- Static Questions for Demo ---
QUESTIONS = [
    Question(id="phq1", text="Little interest or pleasure in doing things?", disorder="depression", a=1.2, b=[-1.0, 0.0, 1.0]),
    Question(id="gad1", text="Feeling nervous, anxious or on edge?", disorder="anxiety", a=1.0, b=[-0.5, 0.5, 1.5]),
    Question(id="stress1", text="I found it hard to wind down.", disorder="stress", a=1.1, b=[-0.8, 0.2, 1.2]),
]


def _decode(raw):
    if raw is None:
        return None
    if isinstance(raw, bytes):
        return raw.decode()
    return str(raw)


# --- Start Assessment ---
@router.post("/start", response_model=DTO[StartResponse])
def start_assessment(x_user_id: int = Header(...)):
    key = f"session:{x_user_id}"
    qstart_key = f"session:{x_user_id}:qstart"

    # Delete any existing session
    r.delete(key)
    r.delete(qstart_key)

    # Create new session
    domains = {q.disorder for q in QUESTIONS}
    theta = {d: 0.0 for d in domains}
    session = Session(
        session_id=str(uuid.uuid4()),
        user_id=x_user_id,
        disorders=domains,
        theta=theta,
    )

    first_q = QUESTIONS[0]
    now = datetime.utcnow()
    r.set(qstart_key, now.isoformat())
    r.set(key, session.model_dump_json())

    return DTO(
        success=True,
        message="New assessment started.",
        data=StartResponse(
            session_id=session.session_id,
            question={
                "item_id": first_q.id,
                "domain": first_q.disorder,
                "text": first_q.text,
            },
        ),
    )


# --- Answer Question (auto-complete flow) ---
@router.post("/answer", response_model=DTO[AnswerResponse])
def answer_question(
    request: AnswerRequest,
    x_user_id: int = Header(...),
    db: DBSession = Depends(get_session)
):
    key = f"session:{x_user_id}"
    qstart_key = f"session:{x_user_id}:qstart"

    session_raw = r.get(key)
    if not session_raw:
        raise HTTPException(status_code=404, detail="No active assessment found")

    session = Session.model_validate_json(_decode(session_raw))
    now = datetime.utcnow()

    # Compute time spent on last question
    time_spent = 0.0
    qstart_raw = r.get(qstart_key)
    if qstart_raw:
        try:
            start_time = datetime.fromisoformat(_decode(qstart_raw))
            time_spent = (now - start_time).total_seconds()
        except Exception:
            pass

    # Update session
    session.answers[request.question_id] = request.answer
    session.asked_questions.add(request.question_id)
    session.times[request.question_id] = time_spent
    session.last_question_time = now

    # Determine next question
    next_q = next((q for q in QUESTIONS if q.id not in session.asked_questions), None)

    if next_q:
        r.set(qstart_key, now.isoformat())
        r.set(key, session.model_dump_json())

        return DTO(
            success=True,
            message="Answer recorded",
            data=AnswerResponse(
                item_id=next_q.id,
                domain=next_q.disorder,
                next_question=next_q.text,
                completed=False,
            ),
        )

    # ---- No next question → Auto complete ----
    session.completed = True
    total_q = len(session.answers)
    avg_time = sum(session.times.values()) / total_q if total_q else 0.0
    domains_result = {d: {"theta": session.theta.get(d, 0.0), "se": 0.0} for d in session.theta}

    # Save in DB (optional)
    try:
        record = AssessmentSession(
            user_id=session.user_id,
            completed_at=datetime.utcnow(),
            responses=[
                {"item_id": q, "answer": a, "time": t}
                for q, a, t in zip(session.answers.keys(), session.answers.values(), session.times.values())
            ],
            total_questions=total_q,
            avg_time_per_question=avg_time,
        )
        db.add(record)
        db.commit()
    except Exception:
        pass

    # Clean Redis
    r.delete(key)
    r.delete(qstart_key)

    return DTO(
        success=True,
        message="Assessment completed automatically",
        data=AnswerResponse(
            item_id=None,
            domain=None,
            completed=True,
            next_question=None,
            final_result=CompleteAssessmentResponse(
                session_id=session.session_id,
                total_questions=total_q,
                avg_time_per_question=avg_time,
                domains=domains_result,
            ),
        ),
    )