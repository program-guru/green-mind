# main.py
import torch
from fastapi import FastAPI
from transformers import AutoTokenizer, AutoModelForCausalLM
import logging
from contextlib import asynccontextmanager

# Import the sessions router
from sessions.routes import router as sessions_router

# --- Configuration ---
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

MODEL_ID = "epsilon3/cbt-llama3-8b-finetuned"
DB_CONNECTION_STRING = "postgresql://root:root@postgres:5432/chat_service_db"

# --- Globals & App Init ---
model_data = {}

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Load the model on startup
    logger.info(f"Loading model: {MODEL_ID}")
    try:
        tokenizer = AutoTokenizer.from_pretrained(MODEL_ID)
        model = AutoModelForCausalLM.from_pretrained(
            MODEL_ID,
            torch_dtype=torch.bfloat16,
            load_in_4bit=True,
            device_map="auto",
        )
        model_data["tokenizer"] = tokenizer
        model_data["model"] = model
        logger.info("Model loaded successfully.")
    except Exception as e:
        logger.error(f"Failed to load model: {e}")
        raise RuntimeError(f"Could not load model: {e}")
    
    yield
    
    # Clean up resources on shutdown
    logger.info("Cleaning up model resources.")
    model_data.clear()

app = FastAPI(title="Chat Service", lifespan=lifespan)

# Include the sessions router
app.include_router(sessions_router, prefix="/sessions", tags=["sessions"])