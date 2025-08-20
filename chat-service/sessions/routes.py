from fastapi import APIRouter, Request, HTTPException, Depends
from typing import List

from .models import SessionCreate, SessionResponse, MessageResponse
from ..db.postgres import get_db_cursor

router = APIRouter(
    prefix="/sessions",
    tags=["chat sessions"],
    responses={404: {"description": "Not found"}}
)

@router.post("/", response_model=SessionResponse)
async def create_session(session_data: SessionCreate, request: Request):
    user_id = request.headers.get("X-User-ID")
    if not user_id:
        raise HTTPException(status_code=401, detail="User not authenticated")

    with get_db_cursor(commit=True) as cur:
        cur.execute(
            "INSERT INTO chat_sessions (user_id, title) VALUES (%s, %s) RETURNING id, user_id, title",
            (user_id, session_data.title)
        )
        new_session = cur.fetchone()
    
    return {"id": new_session[0], "user_id": new_session[1], "title": new_session[2]}

@router.get("/", response_model=List[SessionResponse])
async def get_sessions(request: Request):
    user_id = request.headers.get("X-User-ID")
    if not user_id:
        raise HTTPException(status_code=401, detail="User not authenticated")
    
    with get_db_cursor() as cur:
        cur.execute("SELECT id, user_id, title FROM chat_sessions WHERE user_id = %s", (user_id,))
        sessions = cur.fetchall()
    
    return [{"id": s[0], "user_id": s[1], "title": s[2]} for s in sessions]

@router.get("/{session_id}/messages", response_model=List[MessageResponse])
async def get_session_messages(session_id: int, request: Request):
    user_id = request.headers.get("X-User-ID")
    if not user_id:
        raise HTTPException(status_code=401, detail="User not authenticated")
        
    # Verify the user owns this session
    with get_db_cursor() as cur:
        cur.execute("SELECT id FROM chat_sessions WHERE id = %s AND user_id = %s", (session_id, user_id))
        if not cur.fetchone():
            raise HTTPException(status_code=403, detail="Not authorized to access this session")
            
        cur.execute(
            "SELECT id, session_id, role, content FROM chat_messages WHERE session_id = %s ORDER BY created_at ASC", 
            (session_id,)
        )
        messages = cur.fetchall()
    
    return [{"id": m[0], "session_id": m[1], "role": m[2], "content": m[3]} for m in messages]
