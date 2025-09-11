from fastapi import APIRouter, Request, HTTPException, BackgroundTasks
from typing import List

from ..analysis.worker import analyze_message_emotion
from ..llm import llm_data
from .models import SessionRequest, SessionResponse, MessageRequest, MessageResponse
from ..db.postgres import get_db_cursor
from ..llm.rag import retrieve_cbt_context  

router = APIRouter(
    prefix="/sessions",
    tags=["chat sessions"],
    responses={404: {"description": "Not found"}}
)

@router.post("/", response_model=SessionResponse)
async def create_session(session_data: SessionRequest, request: Request):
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

@router.delete("/{session_id}", status_code=204)
async def delete_session(session_id: int, request: Request):
    user_id = request.headers.get("X-User-ID")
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

@router.post("/{session_id}/messages", response_model=MessageResponse)
async def add_message_to_session(session_id: int, message: MessageRequest, request: Request, background_tasks: BackgroundTasks):
    user_id = request.headers.get("X-User-ID")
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

    # 2. Retrieve recent chat history to provide context for the model
    with get_db_cursor() as cur:
        cur.execute(
            "SELECT role, content FROM chat_messages WHERE session_id = %s ORDER BY created_at DESC LIMIT 10",
            (session_id,)
        )
        # Fetch and reverse so the oldest message is first
        history = cur.fetchall()[::-1]
        chat_history_for_template = [{"role": row[0], "content": row[1]} for row in history]

    # 3. Retrieve RAG Context from your CBT guide
    rag_context = retrieve_cbt_context(message.content)

    # 4. Construct the prompt with the retrieved context
    system_prompt = f"""You are an empathetic CBT assistant. If the following context is relevant, use it to inform your response in a supportive and therapeutic way.
---
CONTEXT FROM CBT GUIDE:
{rag_context if rag_context else "No specific context found."}
---
"""
    messages_for_template = [{"role": "system", "content": system_prompt}]
    messages_for_template.extend(chat_history_for_template)

    # 5. Generate the AI Response
    tokenizer = llm_data["tokenizer"]
    model = llm_data["model"]

    # Format the entire conversation using the model's chat template
    inputs = tokenizer.apply_chat_template(
        messages_for_template,
        add_generation_prompt=True,
        tokenize=True,
        return_tensors="pt",
    ).to(model.device)

    # Generate new tokens
    outputs = model.generate(
        inputs,
        max_new_tokens=256,
        do_sample=True,
        temperature=0.6,
        top_p=0.9,
        no_repeat_ngram_size=6,     # hard block repeated 6-gram
        repetition_penalty=1.15,    # soft discouragement of reuse
        pad_token_id=tokenizer.eos_token_id
    )

    # Decode only the newly generated part of the response
    ai_response_text = tokenizer.decode(outputs[0][inputs.shape[-1]:], skip_special_tokens=True)

    # 6. Save the AI's response and return it
    with get_db_cursor(commit=True) as cur:
        cur.execute(
            "INSERT INTO chat_messages (session_id, role, content) VALUES (%s, %s, %s) RETURNING id, session_id, role, content",
            (session_id, 'assistant', ai_response_text)
        )
        new_ai_message = cur.fetchone()

    # Optional: Schedule message emotion analysis in the background
    # background_tasks.add_task(analyze_message_emotion, new_ai_message[0], message.content)

    return {
        "id": new_ai_message[0],
        "session_id": new_ai_message[1],
        "role": new_ai_message[2],
        "content": new_ai_message[3]
    }