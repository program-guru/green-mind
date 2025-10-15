from pydantic import BaseModel
from typing import Optional, List, Dict
from .messages import MessageResponse

class SessionRequest(BaseModel):
    title: Optional[str] = 'New Chat'

class SessionResponse(BaseModel):
    id: int
    user_id: str
    title: str
    summary: Optional[str] = None
    messages: List[MessageResponse] = []
    emotions: List[Dict[int, Dict[str, float]]] = []

class SessionSummaryResponse(BaseModel):
    session_id: int
    summary: str

class SessionListResponse(BaseModel):
    id: int
    title: str
