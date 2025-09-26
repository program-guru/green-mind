from fastapi import APIRouter, Request, HTTPException
from typing import List

from ..models.sessions import SessionRequest, SessionResponse, SessionSummaryResponse
from ..db.postgres import get_db_cursor
from ..llm.summarization import summarize_text
from ..models.dto import DTO

router = APIRouter(
    prefix="/sessions",
    tags=["chat sessions"],
    responses={404: {"description": "Not found"}}
)

@router.post("", response_model=DTO[SessionResponse])
async def create_session(session_data: SessionRequest, request: Request):
    user_id = request.headers.get("x-user-id")
    if not user_id:
        raise HTTPException(status_code=401, detail="User not authenticated")

    with get_db_cursor(commit=True) as cur:
        cur.execute(
            "INSERT INTO chat_sessions (user_id, title) VALUES (%s, %s) RETURNING id, user_id, title, summary",
            (user_id, session_data.title)
        )
        new_session = cur.fetchone()
    
    return DTO(
        success=True,
        message="Session created successfully.",
        data={"id": new_session[0], "user_id": new_session[1], "title": new_session[2], "summary": new_session[3]}
    )

@router.get("", response_model=DTO[List[SessionResponse]])
async def get_sessions(request: Request):
    user_id = request.headers.get("x-user-id")
    if not user_id:
        raise HTTPException(status_code=401, detail="User not authenticated")
    
    with get_db_cursor() as cur:
        cur.execute("SELECT id, user_id, title, summary FROM chat_sessions WHERE user_id = %s", (user_id,))
        sessions = cur.fetchall()
    
    return DTO(
        success=True,
        message="Sessions retrieved successfully.",
        data=[{"id": s[0], "user_id": s[1], "title": s[2], "summary": s[3]} for s in sessions]
    )

@router.put("/{session_id}", response_model=DTO[SessionResponse])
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
            "UPDATE chat_sessions SET title = %s WHERE id = %s RETURNING id, user_id, title, summary",
            (session_data.title, session_id)
        )
        updated_session = cur.fetchone()
        if not updated_session:
            raise HTTPException(status_code=404, detail="Session not found")

    return DTO(
        success=True,
        message="Session renamed successfully.",
        data={"id": updated_session[0], "user_id": updated_session[1], "title": updated_session[2], "summary": updated_session[3]}
    )

@router.delete("/{session_id}", response_model=DTO)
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
    
    return DTO(success=True, message="Session deleted successfully.")

@router.post("/{session_id}/summary", response_model=DTO[SessionSummaryResponse])
async def generate_session_summary(session_id: int, request: Request):
    user_id = request.headers.get("x-user-id")
    if not user_id:
        raise HTTPException(status_code=401, detail="User not authenticated")

    with get_db_cursor(commit=True) as cur:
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
            summary = "This session is empty."
        else:
            # Combine messages into a single string for the LLM
            full_conversation_text = "\n".join([f"{m[0]}: {m[1]}" for m in messages])
            # Generate summary using LLM
            summary = summarize_text(full_conversation_text)

        # 3. Store the summary in the database
        cur.execute(
            "UPDATE chat_sessions SET summary = %s WHERE id = %s",
            (summary, session_id)
        )

    return DTO(
        success=True,
        message="Summary generated and stored successfully.",
        data={"session_id": session_id, "summary": summary}
    )

@router.get("/{session_id}/summary", response_model=DTO[SessionSummaryResponse])
async def get_session_summary(session_id: int, request: Request):
    user_id = request.headers.get("x-user-id")
    if not user_id:
        raise HTTPException(status_code=401, detail="User not authenticated")

    with get_db_cursor() as cur:
        # Verify the user owns this session and get the stored summary
        cur.execute("SELECT summary FROM chat_sessions WHERE id = %s AND user_id = %s", (session_id, user_id))
        result = cur.fetchone()
        if not result:
            raise HTTPException(status_code=403, detail="Not authorized to access this session")
        
        stored_summary = result[0]
        if not stored_summary:
            raise HTTPException(status_code=404, detail="No summary found for this session. Generate one first using POST endpoint.")

    return DTO(
        success=True,
        message="Summary retrieved successfully.",
        data={"session_id": session_id, "summary": stored_summary}
    )
