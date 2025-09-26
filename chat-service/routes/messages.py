from fastapi import APIRouter, Request, HTTPException, BackgroundTasks
from typing import List

from ..analysis.worker import analyze_message_emotion
from ..llm.generation import generate_chat_response
from ..models.messages import MessageRequest, MessageResponse
from ..db.postgres import get_db_cursor
from ..models.dto import DTO

router = APIRouter(
    prefix="/messages",
    tags=["chat messages"],
    responses={404: {"description": "Not found"}}
)

@router.get("/{session_id}", response_model=DTO[List[MessageResponse]])
async def get_session_messages(session_id: int, request: Request):
    user_id = request.headers.get("x-user-id")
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
    
    return DTO(
        success=True,
        message="Messages retrieved successfully.",
        data=[{"id": m[0], "session_id": m[1], "role": m[2], "content": m[3]} for m in messages]
    )

@router.post("/{session_id}", response_model=DTO[MessageResponse])
async def add_message_to_session(session_id: int, message: MessageRequest, request: Request, background_tasks: BackgroundTasks):
    user_id = request.headers.get("x-user-id")
    if not user_id:
        raise HTTPException(status_code=401, detail="User not authenticated")

    # 1. Verify session ownership and save the user's new message
    with get_db_cursor(commit=True) as cur:
        cur.execute("SELECT id FROM chat_sessions WHERE id = %s AND user_id = %s", (session_id, user_id))
        if not cur.fetchone():
            raise HTTPException(status_code=403, detail="Not authorized to post to this session")

        cur.execute(
            "INSERT INTO chat_messages (session_id, role, content) VALUES (%s, %s, %s) RETURNING id",
            (session_id, 'user', message.content)
        )
        user_message_id = cur.fetchone()[0]

        # Trigger emotion analysis in the background
        background_tasks.add_task(analyze_message_emotion, user_message_id, message.content)

    # 2. Generate the AI Response
    ai_response_text = generate_chat_response(session_id, message.content)

    # 3. Save the AI's response and return it
    with get_db_cursor(commit=True) as cur:
        cur.execute(
            "INSERT INTO chat_messages (session_id, role, content) VALUES (%s, %s, %s) RETURNING id, session_id, role, content",
            (session_id, 'assistant', ai_response_text)
        )
        new_ai_message = cur.fetchone()

    return DTO(
        success=True,
        message="Message added successfully.",
        data={
            "id": new_ai_message[0],
            "session_id": new_ai_message[1],
            "role": new_ai_message[2],
            "content": new_ai_message[3]
        }
    )
