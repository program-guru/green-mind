from pydantic import BaseModel

class SessionCreate(BaseModel):
    title: str

class SessionResponse(BaseModel):
    id: int
    user_id: str
    title: str

class MessageResponse(BaseModel):
    id: int
    session_id: int
    role: str
    content: str
