from sqlmodel import SQLModel, Field, Column, JSON
from typing import Optional, Dict, List, Set, Any
from datetime import datetime,timezone
import uuid
from sqlalchemy import DateTime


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
    theta_history: List[Dict[str, Any]] = Field(
        default_factory=list,
        description="[{'timestamp': datetime, 'theta': float, 'se': float, 'question_id': str}, ...]"
    )

    @staticmethod
    def from_dict(data: dict) -> dict:
        """Convert input dictionary to a database-friendly format"""
        return {
            "theta": float(data.get('theta', 0.0)),
            "se": float(data.get('se', 1.0)),
            "risk_level": data.get('risk_level', 'normal'),
            "answers": {str(k): int(v) for k, v in data.get('answers', {}).items()},
            "asked_questions": list(data.get('asked_questions', [])),
            "theta_history": [
                {
                    "timestamp": entry.get("timestamp").isoformat() if entry.get("timestamp") else None,
                    "theta": float(entry.get("theta", 0.0)),
                    "se": float(entry.get("se", 1.0)),
                    "question_id": str(entry.get("question_id", ""))
                }
                for entry in data.get('theta_history', [])
            ]
        }

    def dict_for_db(self) -> dict:
        """Convert to a database-friendly dictionary format"""
        return self.from_dict({
            "theta": self.theta,
            "se": self.se,
            "risk_level": self.risk_level,
            "answers": self.answers,
            "asked_questions": self.asked_questions,
            "theta_history": self.theta_history
        })


class AssessmentSession(SQLModel, table=True):
    """
    Database model for storing completed assessment sessions.
    Mirrors the structure of Session DTO but only stores persistent data.
    """
    __tablename__ = "assessmentsession"

    id: str = Field(default_factory=lambda: str(uuid.uuid4()), primary_key=True)
    user_id: int = Field(index=True)
    started_at: datetime = Field(
        default_factory=lambda: datetime.now(timezone.utc),
        sa_column=Column(DateTime(timezone=True))   # ✅ Force WITH TIME ZONE
    )

    completed_at: Optional[datetime] = Field(
        default=None,
        sa_column=Column(DateTime(timezone=True))   # ✅ Force WITH TIME ZONE
    )
    
    
    # Store disorder-specific data in a structured way
    disorders: Optional[List[str]] = Field(
        default_factory=list, 
        sa_column=Column(JSON),
        description="List of disorders assessed in this session"
    )
    
    per_disorder: Dict[str, dict] = Field(
        default_factory=dict,
        sa_column=Column(JSON),
        description="Stores per-disorder state and responses"
    )
    
    # Global chronological record of questions
    question_sequence: List[Dict[str, Any]] = Field(
        default_factory=list,
        sa_column=Column(JSON),
        description="[{'timestamp': datetime, 'question_id': str, 'domain': str, 'answer': int, 'time_spent': float}, ...]"
    )
    
    # Session metrics
    avg_time_per_question: Optional[float] = Field(default=None)
    total_questions: Optional[int] = Field(default=None)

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