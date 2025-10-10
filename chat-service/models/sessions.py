from pydantic import BaseModel
from typing import Optional

class SessionRequest(BaseModel):
    title: Optional[str] = 'New Chat'

class SessionResponse(BaseModel):
    id: int
    user_id: str
    title: str
    summary: Optional[str] = None

class SessionSummaryResponse(BaseModel):
    session_id: int
    summary: str
