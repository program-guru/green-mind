# main.py
import torch
from fastapi import FastAPI
from transformers import AutoTokenizer, AutoModelForCausalLM
import logging
from contextlib import asynccontextmanager

# Import the shared llm_data
from .llm import llm_data

# --- Configuration ---
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

MODEL_ID = "mindpadi/gpt2"

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Load the model on startup
    logger.info(f"Loading model: {MODEL_ID}")
    try:
        tokenizer = AutoTokenizer.from_pretrained(MODEL_ID)

        tokenizer.pad_token = tokenizer.eos_token

        model = AutoModelForCausalLM.from_pretrained(
            MODEL_ID,
            torch_dtype=torch.bfloat16,
            device_map="auto",
        )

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

app = FastAPI(title="Chat Service", lifespan=lifespan)

# Import the sessions router - moved here to avoid circular imports
from .sessions.routes import router as sessions_router
# Include the sessions router
app.include_router(sessions_router)