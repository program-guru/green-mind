from fastapi import FastAPI
from contextlib import asynccontextmanager
from app.config.database import init_db
from app.routes.assessment import router as assessment_router
from app.routes.user_sessions import router as user_sessions_router

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    init_db()
    yield
    # Shutdown (if any)
    print("Shutting down...")

app = FastAPI(title="Assessment Service", lifespan=lifespan)
app.include_router(assessment_router)
app.include_router(user_sessions_router)
