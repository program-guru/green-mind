from fastapi import APIRouter, Depends, Header, HTTPException, Request
import uuid
from datetime import datetime
import json
from app.config.redis_client import r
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


def _decode_redis_value(raw):
    """Return a string representation of a redis value that may be bytes or str.
    """
    if raw is None:
        return None
    if isinstance(raw, bytes):
        return raw.decode()
    if isinstance(raw, str):
        return raw
    # fallback to str()
    return str(raw)


@router.post("/answer", response_model=DTO[AnswerResponse])
def answer_question(
    request: AnswerRequest,
    x_user_id: int = Header(...),
):
    # Redis keys
    key = f"session:{x_user_id}"
    qstart_key = f"session:{x_user_id}:qstart"

    session_raw = r.get(key)
    if not session_raw:
        raise HTTPException(status_code=404, detail="No active assessment")

    # robustly decode redis value (could be bytes or str)
    session_json = _decode_redis_value(session_raw)
    session = Session.model_validate_json(session_json)

    # Compute time spent using separate qstart key (preferred) or fallback to last_question_time
    now = datetime.utcnow()
    time_spent = 0.0
    qstart_raw = r.get(qstart_key)
    if qstart_raw:
        try:
            qstart_s = _decode_redis_value(qstart_raw)
            qstart = datetime.fromisoformat(qstart_s)
            time_spent = (now - qstart).total_seconds()
        except Exception:
            # fallback
            if session.last_question_time:
                time_spent = (now - session.last_question_time).total_seconds()
    else:
        if session.last_question_time:
            time_spent = (now - session.last_question_time).total_seconds()

    # Update session with the answer and timing
    session.answers[request.question_id] = request.answer
    session.asked_questions.add(request.question_id)
    session.times[request.question_id] = time_spent
    session.last_question_time = now

    # Determine next question (simple sequence for now)
    next_q = next((q for q in QUESTIONS if q.id not in session.asked_questions), None)

    if next_q:
        # set qstart for the next question
        r.set(qstart_key, now.isoformat())
    else:
        # mark completed
        session.completed = True
        # remove qstart as there's no next question
        r.delete(qstart_key)

    # persist session
    r.set(key, session.model_dump_json())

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
    # session key
    key = f"session:{x_user_id}"
    qstart_key = f"session:{x_user_id}:qstart"

    session_raw = r.get(key)
    if not session_raw:
        raise HTTPException(status_code=404, detail="No active session found")

    session_json = _decode_redis_value(session_raw)
    session = Session.model_validate_json(session_json)

    # Build responses payload including recorded times if present
    responses = []
    for k, v in session.answers.items():
        responses.append({
            "item_id": k,
            "domain": "auto",
            "answer": v,
            "time": float(session.times.get(k, 0.0)),
        })

    total_questions = len(responses)
    avg_time = float(sum(session.times.values()) / total_questions) if total_questions else 0.0

    # optionally save to Postgres
    try:
        db_session = AssessmentSession(
            user_id=session.user_id,
            completed_at=datetime.utcnow(),
            responses=responses,
            total_questions=total_questions,
            avg_time_per_question=avg_time,
        )
        db.add(db_session)
        db.commit()
    except Exception:
        # if DB unavailable, continue and return computed result
        pass

    # cleanup redis
    r.delete(key)
    r.delete(qstart_key)

    return DTO(
        success=True,
        message="Assessment completed",
        data=CompleteAssessmentResponse(
            session_id=session.session_id,
            total_questions=total_questions,
            avg_time_per_question=avg_time,
            domains={d: {"theta": session.theta.get(d, 0.0), "se": 0.0} for d in session.theta},
        ),
    )


@router.post("/start", response_model=DTO[StartResponse])
def start_assessment(
    x_user_id: int = Header(...),
):
    """Start a new assessment for the user. Clears any existing session and creates a fresh one.
    Stores session under `session:{user_id}` and a separate `session:{user_id}:qstart` key for timing.
    """
    key = f"session:{x_user_id}"
    qstart_key = f"session:{x_user_id}:qstart"

    # enforce single active session: delete any existing
    r.delete(key)
    r.delete(qstart_key)

    # prepare default theta (all domains found in QUESTIONS)
    domains = {q.disorder for q in QUESTIONS}
    theta = {d: 0.0 for d in domains}

    session = Session(
        session_id=str(uuid.uuid4()),
        user_id=x_user_id,
        disorders=set(domains),
        theta=theta,
        answers={},
        asked_questions=set(),
        times={},
        completed=False,
    )

    # choose first question
    first_q = QUESTIONS[0] if QUESTIONS else None

    now = datetime.utcnow()
    # store question start time separately
    if first_q:
        r.set(qstart_key, now.isoformat())

    # persist session
    r.set(key, session.model_dump_json())

    return DTO(
        success=True,
        message="Assessment started",
        data=StartResponse(
            session_id=session.session_id,
            question=(
                {"item_id": first_q.id, "domain": first_q.disorder, "text": first_q.text}
                if first_q else None
            ),
        ),
    )