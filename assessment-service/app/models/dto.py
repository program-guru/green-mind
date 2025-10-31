from typing import Optional, List, Dict, Set, Generic, TypeVar
from pydantic import BaseModel, Field
from datetime import datetime


# --- 1️⃣ Generic DTO Wrapper ---
T = TypeVar("T")

class DTO(BaseModel, Generic[T]):
    success: bool = Field(..., example=True)
    message: str = Field(..., example="Success")
    data: Optional[T] = Field(None, example=None)


# --- 2️⃣ Question Object ---
class Question(BaseModel):
    id: str
    text: str
    disorder: str
    a: float
    b: List[float]


# --- 3️⃣ Session (for in-memory / Redis tracking) ---
class Session(BaseModel):
    session_id: str
    user_id: int
    disorders: Set[str]
    theta: Dict[str, float]
    answers: Dict[str, int] = Field(default_factory=dict)
    asked_questions: Set[str] = Field(default_factory=set)
    # per-question time spent in seconds
    times: Dict[str, float] = Field(default_factory=dict)
    # mark whether the whole assessment is completed
    completed: bool = Field(default=False)
    started_at: datetime = Field(default_factory=datetime.utcnow)
    last_question_time: Optional[datetime] = None


# --- 4️⃣ API Request/Response DTOs ---
class StartResponse(BaseModel):
    session_id: str
    question: Optional[Dict[str, str]]  # first question details


class AnswerRequest(BaseModel):
    question_id: str
    answer: int = Field(..., ge=0, le=3, description="Answer range 0–3")

# --- 5️⃣ Example final submission payload (for later use) ---
class CompleteAssessmentResponse(BaseModel):
    session_id: str
    total_questions: int
    avg_time_per_question: float
    domains: Dict[str, Dict[str, float]]  # e.g., {"stress": {"theta": 0.5, "se": 0.2}}


class AnswerResponse(BaseModel):
    item_id: Optional[str] = None
    domain: Optional[str] = None
    next_question: Optional[str] = None  # next question or None
    completed: bool = Field(default=False, description="Whether the assessment is completed")
    final_result: Optional[CompleteAssessmentResponse] = None  # present if completed