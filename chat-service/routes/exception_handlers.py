import logging
from fastapi import Request, status
from fastapi.exceptions import RequestValidationError, HTTPException
from fastapi.responses import JSONResponse

from ..models.dto import DTO

logger = logging.getLogger(__name__)


async def http_exception_handler(request: Request, exc: HTTPException):
    """Handle HTTP exceptions and return them in DTO format"""
    return JSONResponse(
        status_code=exc.status_code,
        content=DTO(
            success=False,
            message=exc.detail,
            data=None
        ).model_dump()
    )


async def validation_exception_handler(request: Request, exc: RequestValidationError):
    """Handle validation errors and return them in DTO format"""
    error_messages = []
    for error in exc.errors():
        field = " -> ".join(str(x) for x in error["loc"])
        message = error["msg"]
        error_messages.append(f"{field}: {message}")
    
    return JSONResponse(
        status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
        content=DTO(
            success=False,
            message=f"Validation error: {'; '.join(error_messages)}",
            data=None
        ).model_dump()
    )


async def general_exception_handler(request: Request, exc: Exception):
    """Catch-all exception handler to return errors in DTO format"""
    logger.error(f"Unhandled exception: {exc}", exc_info=True)
    
    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content=DTO(
            success=False,
            message=f"Internal server error: {str(exc)}",
            data=None
        ).model_dump()
    )
