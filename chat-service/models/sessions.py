from pydantic import BaseModel
from typing import Optional, List
from .messages import MessageResponse
from .emotions import EmotionScores

class SessionRequest(BaseModel):
    title: Optional[str] = 'New Chat'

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
