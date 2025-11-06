from fastapi import APIRouter, Request, HTTPException, BackgroundTasks, status

from ..analysis.worker import analyze_message_emotion
from ..services.generation import generate_chat_response
from ..models.messages import MessageRequest, MessageResponse
from ..db.chat import get_db_cursor
from ..models.dto import DTO

router = APIRouter(
    prefix="/message",
    tags=["messages"],
    responses={404: {"description": "Not found"}}
)

@router.post("/{session_id}", response_model=DTO[MessageResponse])
async def add_message_to_session(session_id: int, message: MessageRequest, request: Request, background_tasks: BackgroundTasks):
    user_id = request.headers.get("x-user-id")
    if not user_id:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User not authenticated"
        )

    # 1. Verify session ownership and save the user's new message
    with get_db_cursor(commit=True) as cur:
        cur.execute("SELECT id FROM chat_sessions WHERE id = %s AND user_id = %s", (session_id, user_id))
        if not cur.fetchone():
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Not authorized to post to this session"
            )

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

        # Update the session's updated_at timestamp again
        cur.execute(
            "UPDATE chat_sessions SET updated_at = now() WHERE id = %s",
            (session_id,)
        )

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