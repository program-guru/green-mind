import logging
from fastapi import FastAPI
from contextlib import asynccontextmanager

# Import the model loading functions
from .llm.generation import load_chat_model, unload_chat_model

# Import the routers
from .routes import sessions_router, messages_router

# --- Configuration ---
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Load the model on startup
    load_chat_model()
    
    yield
    
    # Clean up resources on shutdown
    unload_chat_model()

app = FastAPI(title="Chat Service", lifespan=lifespan, redirect_slashes=False)

# Include the routers
app.include_router(sessions_router)
app.include_router(messages_router)