from pydantic import BaseModel
from typing import Optional

class SessionRequest(BaseModel):
    user_id: str
    session_name: Optional[str] = 'New Chat'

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
