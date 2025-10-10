from fastapi import FastAPI
from pydantic import BaseModel
import uuid

from assessment_service.session_store import create_session, get_session
from assessment_service.utils import select_next_question
from assessment_service.irt import update_theta
from assessment_service.question_bank import ALL_QUESTIONS
from assessment_service.model import Question, Session

app = FastAPI()

class StartResponse(BaseModel):
    session_id: str

class AnswerRequest(BaseModel):
    session_id: str
    question_id: str
    answer: int  # 0-3

@app.post("/start_test", response_model=StartResponse)
def start_test():
    session_id = str(uuid.uuid4())
    disorders = list(set(q.disorder for q in ALL_QUESTIONS))
    create_session(session_id, disorders)
    return {"session_id": session_id}

@app.get("/next_question")
def next_question(session_id: str):
    session = get_session(session_id)
    if not session:
        return {"error": "Session not found"}
    q = select_next_question(session)
    if not q:
        return {"message": "No more questions"}
    return {"question_id": q.id, "text": q.text, "disorder": q.disorder}

@app.post("/submit_answer")
def submit_answer(req: AnswerRequest):
    session = get_session(req.session_id)
    if not session:
        return {"error": "Session not found"}

    session.answers[req.question_id] = req.answer
    session.asked_questions.add(req.question_id)

    # update theta
    related_questions = [q for q in ALL_QUESTIONS if q.disorder in session.disorders]
    for d in session.disorders:
        session.theta[d] = update_theta(
            {k: v for k, v in session.answers.items() if any(q.id == k and q.disorder == d for q in ALL_QUESTIONS)},
            [q for q in ALL_QUESTIONS if q.disorder == d],
            session.theta[d]
        )

    next_q = select_next_question(session)
    if not next_q:
        return {"message": "Test completed"}
    return {"next_question_id": next_q.id, "text": next_q.text, "disorder": next_q.disorder}

@app.get("/results")
def get_results(session_id: str):
    session = get_session(session_id)
    if not session:
        return {"error": "Session not found"}
    # Convert theta to risk level
    results = {}
    for d, theta in session.theta.items():
        if theta < -0.5:
            risk = "Low"
        elif -0.5 <= theta <= 0.5:
            risk = "Moderate"
        else:
            risk = "High"
        results[d] = {"theta": theta, "risk": risk}
    return {"results": results}