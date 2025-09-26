from pydantic import BaseModel

class MessageRequest(BaseModel):
    content: str

class MessageResponse(BaseModel):
    id: int
    session_id: int
    role: str
    content: str
