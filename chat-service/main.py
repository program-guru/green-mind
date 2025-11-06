import logging
from fastapi import FastAPI
from fastapi.exceptions import RequestValidationError, HTTPException

# Import the routers
from .routes import sessions_router, messages_router, insights_router
# Import exception handlers
from .routes.exception_handlers import (
    http_exception_handler,
    validation_exception_handler,
    general_exception_handler
)

# --- Configuration ---
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI(title="Chat Service", redirect_slashes=False)

# Register global exception handlers
app.add_exception_handler(HTTPException, http_exception_handler)
app.add_exception_handler(RequestValidationError, validation_exception_handler)
app.add_exception_handler(Exception, general_exception_handler)

# Include the routers
app.include_router(sessions_router)
app.include_router(messages_router)
app.include_router(insights_router)