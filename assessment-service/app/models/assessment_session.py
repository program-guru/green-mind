from sqlmodel import SQLModel, Field, Column, JSON
from typing import Optional, Dict, List
from datetime import datetime
import uuid


class DomainResult(SQLModel):
    theta: float
    se: float
    risk_level: str


class AssessmentResponse(SQLModel):
    item_id: str
    domain: str
    answer: int
    time: float


class AssessmentSession(SQLModel, table=True):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()), primary_key=True)
    user_id: int = Field(index=True)
    started_at: datetime = Field(default_factory=datetime.utcnow)
    completed_at: Optional[datetime] = None
    domains: Optional[Dict[str, DomainResult]] = Field(
        sa_column=Column(JSON), default=None
    )
    responses: Optional[List[AssessmentResponse]] = Field(
        sa_column=Column(JSON), default=None
    )
    avg_time_per_question: Optional[float] = None
    total_questions: Optional[int] = None