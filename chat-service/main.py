# main.py
import logging
import torch
import os
from dotenv import load_dotenv
from fastapi import FastAPI
from transformers import AutoTokenizer, AutoModelForCausalLM, BitsAndBytesConfig
from contextlib import asynccontextmanager
from huggingface_hub import login

# Import the shared llm_data
from .llm import llm_data

# Import the routers
from .routes import sessions_router, messages_router, emotions_router

# --- Configuration ---
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

load_dotenv()

MODEL_ID = "menzo-ai/mental-health-chatbot"

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Load the model on startup
    logger.info(f"Loading model: {MODEL_ID}")
    try:
        hf_token = os.getenv("HUGGING_FACE_TOKEN")
        if not hf_token:
            raise ValueError("HUGGING_FACE_TOKEN not found in .env file")
        login(token=hf_token) 

        tokenizer = AutoTokenizer.from_pretrained(MODEL_ID)

        # Define custom chat template
        tokenizer.chat_template = """{% for message in messages %}
{{ '<|start_header_id|>' + message['role'] + '<|end_header_id|>\n' + message['content'] + '<|eot_id|>' }}
{% endfor %}{% if add_generation_prompt %}{{ '<|start_header_id|>assistant<|end_header_id|>\n' }}{% endif %}"""

        quantization_config = BitsAndBytesConfig(
            load_in_8bit=True,
        )

        # Load model
        model = AutoModelForCausalLM.from_pretrained(
            MODEL_ID,
            dtype=torch.float16,
            quantization_config=quantization_config,
            device_map="auto",
        )

        # Set pad token if not already set (AFTER model is loaded)
        if tokenizer.pad_token is None:
            tokenizer.add_special_tokens({'pad_token': '[PAD]'})
            model.resize_token_embeddings(len(tokenizer))

        llm_data["tokenizer"] = tokenizer
        llm_data["model"] = model

        logger.info("Model loaded successfully.")
    except Exception as e:
        logger.error(f"Failed to load model: {e}")
        raise RuntimeError(f"Could not load model: {e}")
    
    yield
    
    # Clean up resources on shutdown
    logger.info("Cleaning up LLM resources.")
    llm_data.clear()

app = FastAPI(title="Chat Service", lifespan=lifespan, redirect_slashes=False)

# Include the routers
app.include_router(sessions_router)
app.include_router(messages_router)
app.include_router(emotions_router)
