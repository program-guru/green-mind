import logging
from fastapi import FastAPI

# Import the routers
from .routes import sessions_router, messages_router, emotions_router

# --- Configuration ---
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI(title="Chat Service", redirect_slashes=False)

# Include the routers
app.include_router(sessions_router)
app.include_router(messages_router)
app.include_router(emotions_router)