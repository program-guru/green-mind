from typing import Optional, List, Dict, Set, Generic, TypeVar, Any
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
class DisorderState(BaseModel):
    """
    Per-disorder tracking of adaptive state and responses.
    - theta, se: current estimate and standard error for the domain
    - answers: map question_id -> chosen answer (0-3)
    - asked_questions: set of question IDs already asked for this domain
    - theta_history: ordered history entries with timestamps
    - completed: whether this domain's assessment is complete
    - completion_reason: why the domain assessment was completed
    """
    theta: float = 0.0
    se: float = 0.0
    answers: Dict[str, int] = Field(default_factory=dict)
    asked_questions: Set[str] = Field(default_factory=set)
    theta_history: List[Dict[str, Any]] = Field(
        default_factory=list,
        description="[{'timestamp': datetime, 'theta': float, 'se': float, 'question_id': str}, ...]"
    )
    completed: bool = False
    completion_reason: Optional[str] = None
    stable_theta_count: int = 0  # Count of consecutive questions with stable theta
    recent_theta_deltas: List[float] = Field(default_factory=list)  # Track recent theta changes


class Session(BaseModel):
    """
    Session-level state with per-disorder detail under `per_disorder`.
    Each disorder's state is tracked separately through DisorderState objects.
    
    Fields:
    - session_id: Unique identifier for the session
    - user_id: ID of the user taking the assessment
    - disorders: Set of all disorders being assessed
    - per_disorder: Map of disorder_name -> DisorderState containing all disorder-specific data
    - started_at: When the session began
    - last_question_time: Timestamp of when the last question was presented
    - last_domain: Most recently assessed disorder (for round-robin)
    - completed: Whether the assessment is finished
    - question_sequence: Global chronological record of all questions with timing
    """
    session_id: str
    user_id: int
    disorders: Set[str] = Field(default_factory=set)
    per_disorder: Dict[str, DisorderState] = Field(default_factory=dict)
    started_at: datetime
    last_question_time: Optional[datetime] = None
    last_domain: Optional[str] = None
    completed: bool = False
    question_sequence: List[Dict[str, Any]] = Field(
        default_factory=list,
        description="[{'timestamp': datetime, 'question_id': str, 'domain': str, 'answer': int, 'time_spent': float}, ...]"
    )

    @property
    def global_answers(self) -> Dict[str, int]:
        """Get flattened map of all answers across all disorders"""
        answers = {}
        for state in self.per_disorder.values():
            answers.update(state.answers)
        return answers
    
    @property
    def all_asked_questions(self) -> Set[str]:
        """Get combined set of all asked questions across disorders"""
        asked = set()
        for state in self.per_disorder.values():
            asked.update(state.asked_questions)
        return asked
        
    @property
    def theta(self) -> Dict[str, float]:
        """Get current theta estimates for all disorders"""
        return {k: v.theta for k, v in self.per_disorder.items()}
    
    @property
    def se(self) -> Dict[str, float]:
        """Get current SE estimates for all disorders"""
        return {k: v.se for k, v in self.per_disorder.items()}
        
    @property
    def theta_history(self) -> Dict[str, List[Dict[str, float]]]:
        """Get theta history for all disorders"""
        return {k: v.theta_history for k, v in self.per_disorder.items()}


# --- 4️⃣ API Request/Response DTOs ---
class StartResponse(BaseModel):
    session_id: str
    question: Optional[Dict[str, str]]  # first question details


class AnswerRequest(BaseModel):
    question_id: str
    answer: int = Field(..., ge=0, le=6, description="Answer range 0–6")

# --- 5️⃣ Example final submission payload (for later use) ---
class CompleteAssessmentResponse(BaseModel):
    session_id: str
    total_questions: int
    avg_time_per_question: float
    domains: Dict[str, Dict[str, Any]]  # e.g., {"stress": {"theta": 0.5, "se": 0.2, "risk_level": "mild"}}


class AnswerResponse(BaseModel):
    item_id: Optional[str] = None
    domain: Optional[str] = None
    next_question: Optional[str] = None  # next question or None
    questionsCompleted: Optional[int] = None
    completed: bool = Field(default=False, description="Whether the assessment is completed")
    final_result: Optional[CompleteAssessmentResponse] = None  # present if completed