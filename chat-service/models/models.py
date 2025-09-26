from pydantic import BaseModel
from typing import Optional

class SessionRequest(BaseModel):
    title: Optional[str] = 'New Chat'

class MessageRequest(BaseModel):
    content: str

class SessionResponse(BaseModel):
    id: int
    user_id: str
    title: str

class MessageResponse(BaseModel):
    id: int
    session_id: int
    role: str
    content: str

class SessionSummaryResponse(BaseModel):
    session_id: int
    summary: str
