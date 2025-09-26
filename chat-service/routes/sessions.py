from fastapi import APIRouter, Request, HTTPException
from typing import List

from ..models import SessionRequest, SessionResponse, SessionSummaryResponse
from ..db.postgres import get_db_cursor
from ..llm.summarization import summarize_text

router = APIRouter(
    prefix="/sessions",
    tags=["chat sessions"],
    responses={404: {"description": "Not found"}}
)

@router.post("", response_model=SessionResponse)
async def create_session(session_data: SessionRequest, request: Request):
    user_id = request.headers.get("x-user-id")
    if not user_id:
        raise HTTPException(status_code=401, detail="User not authenticated")

    with get_db_cursor(commit=True) as cur:
        cur.execute(
            "INSERT INTO chat_sessions (user_id, title) VALUES (%s, %s) RETURNING id, user_id, title",
            (user_id, session_data.title)
        )
        new_session = cur.fetchone()
    
    return {"id": new_session[0], "user_id": new_session[1], "title": new_session[2]}

@router.get("", response_model=List[SessionResponse])
async def get_sessions(request: Request):
    user_id = request.headers.get("x-user-id")
    if not user_id:
        raise HTTPException(status_code=401, detail="User not authenticated")
    
    with get_db_cursor() as cur:
        cur.execute("SELECT id, user_id, title FROM chat_sessions WHERE user_id = %s", (user_id,))
        sessions = cur.fetchall()
    
    return [{"id": s[0], "user_id": s[1], "title": s[2]} for s in sessions]

@router.put("/{session_id}", response_model=SessionResponse)
async def rename_session(session_id: int, session_data: SessionRequest, request: Request):
    user_id = request.headers.get("x-user-id")
    if not user_id:
        raise HTTPException(status_code=401, detail="User not authenticated")

    with get_db_cursor(commit=True) as cur:
        # First, verify the user owns this session
        cur.execute("SELECT id FROM chat_sessions WHERE id = %s AND user_id = %s", (session_id, user_id))
        if not cur.fetchone():
            raise HTTPException(status_code=403, detail="Not authorized to rename this session")

        # Update the session title
        cur.execute(
            "UPDATE chat_sessions SET title = %s WHERE id = %s RETURNING id, user_id, title",
            (session_data.title, session_id)
        )
        updated_session = cur.fetchone()
        if not updated_session:
            raise HTTPException(status_code=404, detail="Session not found")

    return {"id": updated_session[0], "user_id": updated_session[1], "title": updated_session[2]}

@router.delete("/{session_id}", status_code=204)
async def delete_session(session_id: int, request: Request):
    user_id = request.headers.get("x-user-id")
    if not user_id:
        raise HTTPException(status_code=401, detail="User not authenticated")
    
    # Verify the user owns this session
    with get_db_cursor(commit=True) as cur:
        cur.execute("SELECT id FROM chat_sessions WHERE id = %s AND user_id = %s", (session_id, user_id))
        if not cur.fetchone():
            raise HTTPException(status_code=403, detail="Not authorized to delete this session")
        
        # Delete the session (messages should be deleted via CASCADE constraint in the database)
        cur.execute("DELETE FROM chat_sessions WHERE id = %s", (session_id,))
    
    # Return 204 No Content (default for status_code=204)
    return None

@router.get("/{session_id}/summary", response_model=SessionSummaryResponse)
async def get_session_summary(session_id: int, request: Request):
    user_id = request.headers.get("x-user-id")
    if not user_id:
        raise HTTPException(status_code=401, detail="User not authenticated")

    full_conversation_text = ""
    with get_db_cursor() as cur:
        # 1. Verify the user owns this session
        cur.execute("SELECT id FROM chat_sessions WHERE id = %s AND user_id = %s", (session_id, user_id))
        if not cur.fetchone():
            raise HTTPException(status_code=403, detail="Not authorized to access this session")

        # 2. Get all messages for the session
        cur.execute(
            "SELECT role, content FROM chat_messages WHERE session_id = %s ORDER BY created_at ASC",
            (session_id,)
        )
        messages = cur.fetchall()
        if not messages:
            raise HTTPException(status_code=404, detail="No messages found in this session to summarize.")

        # 3. Format the conversation into a single block of text
        full_conversation_text = "\n".join([f"{row[0].capitalize()}: {row[1]}" for row in messages])

    # 4. Generate the summary by calling the new function
    summary = summarize_text(full_conversation_text)

    return {"session_id": session_id, "summary": summary}
