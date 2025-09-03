from pydantic import BaseModel

class SessionRequest(BaseModel):
    title: str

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
