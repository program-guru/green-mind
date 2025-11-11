import os
import logging
import torch
from dotenv import load_dotenv
from transformers import AutoTokenizer, AutoModelForCausalLM, BitsAndBytesConfig
from huggingface_hub import login
from .retrieve import retrieve_cbt_context
from ..db.chat import get_db_cursor

logger = logging.getLogger(__name__)

# Load environment variables from .env file
load_dotenv()

MODEL_ID = "epsilon3/cbt-llama3-8b-finetuned"
chat_llm = {}

# Load the model and tokenizer at module load time
logger.info(f"Loading chat model: {MODEL_ID}")
try:
    hf_token = os.getenv("HUGGING_FACE_TOKEN")
    if hf_token:
        login(token=hf_token)

    tokenizer = AutoTokenizer.from_pretrained(MODEL_ID)

    quantization_config = BitsAndBytesConfig(
        load_in_4bit=True,
    )

    # Load model
    model = AutoModelForCausalLM.from_pretrained(
        MODEL_ID,
        quantization_config=quantization_config,
        device_map="auto",
    )

    chat_llm["tokenizer"] = tokenizer
    chat_llm["model"] = model

    logger.info("Chat model loaded successfully.")
except Exception as e:
    logger.error(f"Failed to load chat model: {e}")
    chat_llm["model"] = None  # Indicate failure

def generate_chat_response(session_id: int, message_content: str) -> str:
    """
    Generates a chat response from the LLM.
    """
    # Check if the model was loaded successfully
    if chat_llm.get("model") is None:
        logger.error("Chat model is not available.")
        return "Error: Could not generate response."
    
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
    system_prompt = f"""You are an empathetic CBT assistant. Keep your responses brief and concise (2-3 sentences). If the following context is relevant, use it to inform your response in a supportive and therapeutic way.
---
CONTEXT FROM CBT GUIDE:
{rag_context if rag_context else "No specific context found."}
---
"""
    messages_for_template = [{"role": "system", "content": system_prompt}]
    messages_for_template.extend(chat_history_for_template)

    # 4. Generate the AI Response
    tokenizer = chat_llm["tokenizer"]
    model = chat_llm["model"]

    # Format the entire conversation using the model's chat template
    inputs = tokenizer.apply_chat_template(
        messages_for_template,
        add_generation_prompt=True,
        tokenize=True,
        return_dict=True,
        return_tensors="pt",
    ).to(model.device)

    # Generate new tokens with parameters to encourage brevity
    outputs = model.generate(
        **inputs, 
        max_new_tokens=75,
        temperature=0.7,
        do_sample=True,
        eos_token_id=tokenizer.eos_token_id,
        pad_token_id=tokenizer.pad_token_id if tokenizer.pad_token_id else tokenizer.eos_token_id,
    )
    
    # Decode the generated tokens
    ai_response_text = tokenizer.decode(outputs[0][inputs["input_ids"].shape[-1]:], skip_special_tokens=True).strip()
    
    # Ensure response ends with proper punctuation
    if ai_response_text and ai_response_text[-1] not in '.!?':
        # Find the last complete sentence
        last_period = max(ai_response_text.rfind('.'), ai_response_text.rfind('!'), ai_response_text.rfind('?'))
        if last_period > 0:
            ai_response_text = ai_response_text[:last_period + 1]
            
    return ai_response_text