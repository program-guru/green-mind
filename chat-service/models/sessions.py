from pydantic import BaseModel
from typing import Optional

class SessionRequest(BaseModel):
    user_id: str
    session_name: Optional[str] = 'New Chat'

class SessionResponse(BaseModel):
    id: int
    user_id: str
    title: str
    summary: Optional[str] = None

class SessionSummaryResponse(BaseModel):
    session_id: int
    summary: str
