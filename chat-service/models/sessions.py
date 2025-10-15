from pydantic import BaseModel
from typing import Optional, List, Dict
from .messages import MessageResponse

class SessionRequest(BaseModel):
    title: Optional[str] = 'New Chat'

class EmotionScores(BaseModel):
    messageId: int
    scores: Dict[str, float]

class SessionResponse(BaseModel):
    id: int
    user_id: str
    title: str
    summary: Optional[str] = None
    messages: List[MessageResponse] = []
    emotions: List[EmotionScores] = []

class SessionSummaryResponse(BaseModel):
    session_id: int
    summary: str

class SessionListResponse(BaseModel):
    id: int
    title: str
