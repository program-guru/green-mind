from sqlmodel import SQLModel, Field, Column, JSON
from typing import Optional, Dict, List, Set
from datetime import datetime
import uuid


class DomainState(SQLModel):
    """
    Persistent storage of per-disorder state and responses.
    Similar to DisorderState in DTO but only stores final assessment data.
    """
    theta: float
    se: float
    risk_level: Optional[str] = None
    answers: Dict[str, int] = Field(default_factory=dict)
    asked_questions: List[str] = Field(default_factory=list)  # Using List instead of Set for JSON compatibility
    times: Dict[str, float] = Field(default_factory=dict)
    theta_history: List[Dict[str, float]] = Field(default_factory=list)


class AssessmentSession(SQLModel, table=True):
    """
    Database model for storing completed assessment sessions.
    Mirrors the structure of Session DTO but only stores persistent data.
    """
    id: str = Field(default_factory=lambda: str(uuid.uuid4()), primary_key=True)
    user_id: int = Field(index=True)
    started_at: datetime = Field(default_factory=datetime.utcnow)
    completed_at: Optional[datetime] = None
    
    # Store disorder-specific data in a structured way
    disorders: Set[str] = Field(default_factory=set, sa_column=Column(JSON))
    per_disorder: Dict[str, DomainState] = Field(
        sa_column=Column(JSON), 
        default_factory=dict,
        description="Stores per-disorder state and responses"
    )
    
    # Session summary metrics
    avg_time_per_question: Optional[float] = None
    total_questions: Optional[int] = None

    @property
    def all_answers(self) -> Dict[str, int]:
        """Get flattened map of all answers across all disorders"""
        answers = {}
        for state in self.per_disorder.values():
            answers.update(state.answers)
        return answers
    
    @property
    def theta_results(self) -> Dict[str, float]:
        """Get final theta estimates for all disorders"""
        return {k: v.theta for k, v in self.per_disorder.items()}