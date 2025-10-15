# /chat-service/llm/generation.py
from . import llm_data
from .retrieve import retrieve_cbt_context
from ..db.postgres import get_db_cursor

def generate_chat_response(session_id: int, message_content: str) -> str:
    """
    Generates a chat response from the LLM.
    """
    # 1. Retrieve recent chat history to provide context for the model
    with get_db_cursor() as cur:
        cur.execute(
            "SELECT role, content FROM chat_messages WHERE session_id = %s ORDER BY created_at DESC LIMIT 10",
            (session_id,)
        )
        # Fetch and reverse so the oldest message is first
        history = cur.fetchall()[::-1]
        chat_history_for_template = [{"role": row[0], "content": row[1]} for row in history]

    # 2. Retrieve RAG Context from your CBT guide
    rag_context = retrieve_cbt_context(message_content)

    # 3. Construct the prompt with the retrieved context
    system_prompt = f"""You are an empathetic CBT assistant. If the following context is relevant, use it to inform your response in a supportive and therapeutic way.
---
CONTEXT FROM CBT GUIDE:
{rag_context if rag_context else "No specific context found."}
---
"""
    messages_for_template = [{"role": "system", "content": system_prompt}]
    messages_for_template.extend(chat_history_for_template)

    # 4. Generate the AI Response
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
            max_new_tokens=300,
            min_new_tokens=10, 
            temperature=0.7,
            top_k=50,
            top_p=0.9,
            repetition_penalty=1.2,
            pad_token_id=tokenizer.pad_token_id,
            eos_token_id=tokenizer.eos_token_id,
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
            
    return ai_response_text