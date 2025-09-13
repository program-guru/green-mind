from fastapi import APIRouter, Request, HTTPException, BackgroundTasks
from typing import List

from ..analysis.worker import analyze_message_emotion
from ..llm import llm_data
from ..models import MessageRequest, MessageResponse
from ..db.postgres import get_db_cursor
from ..llm.rag import retrieve_cbt_context

router = APIRouter(
    prefix="/messages",
    tags=["chat messages"],
    responses={404: {"description": "Not found"}}
)

@router.get("/{session_id}", response_model=List[MessageResponse])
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
    
    return [{"id": m[0], "session_id": m[1], "role": m[2], "content": m[3]} for m in messages]

@router.post("/{session_id}", response_model=MessageResponse)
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
    try:
        outputs = model.generate(
            inputs,
            max_new_tokens=128,
            min_new_tokens=10,  # ensures at least some continuation
            do_sample=True,
            temperature=0.7,
            # top_p/top_k removed if model doesn’t support them
            no_repeat_ngram_size=4,
            repetition_penalty=1.1,
            pad_token_id=tokenizer.pad_token_id,
            eos_token_id=tokenizer.eos_token_id,
            renormalize_logits=True,
            use_cache=True
        )

        # Decode with fallback
        generated_tokens = outputs[0][inputs.shape[-1]:]
        ai_response_text = tokenizer.decode(generated_tokens, skip_special_tokens=True).strip()
        if not ai_response_text:
            ai_response_text = tokenizer.decode(outputs[0], skip_special_tokens=True).strip()

    except RuntimeError as e:
        if "probability tensor" in str(e):
            # Fallback to greedy decoding if sampling fails
            outputs = model.generate(
                inputs,
                max_new_tokens=128,
                do_sample=False,  # Use greedy decoding as fallback
                pad_token_id=tokenizer.pad_token_id,
                eos_token_id=tokenizer.eos_token_id,
                use_cache=True
            )
            generated_tokens = outputs[0][inputs.shape[-1]:]
            ai_response_text = tokenizer.decode(generated_tokens, skip_special_tokens=True).strip()
            if not ai_response_text:
                ai_response_text = tokenizer.decode(outputs[0], skip_special_tokens=True).strip()
        else:
            raise e

    # 6. Save the AI's response and return it
    with get_db_cursor(commit=True) as cur:
        cur.execute(
            "INSERT INTO chat_messages (session_id, role, content) VALUES (%s, %s, %s) RETURNING id, session_id, role, content",
            (session_id, 'assistant', ai_response_text)
        )
        new_ai_message = cur.fetchone()

    background_tasks.add_task(analyze_message_emotion, new_ai_message[0], message.content)

    return {
        "id": new_ai_message[0],
        "session_id": new_ai_message[1],
        "role": new_ai_message[2],
        "content": new_ai_message[3]
    }
    