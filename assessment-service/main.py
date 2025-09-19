from fastapi import FastAPI
from contextlib import asynccontextmanager

# We will create this router file next
from .routes import assessments_router

@asynccontextmanager
async def lifespan(app: FastAPI):
    print("Assessment Service is starting up.")
    yield
    print("Assessment Service is shutting down.")

app = FastAPI(
    title="Assessment Service",
    description="Manages Computerized Adaptive Tests (CAT) for mental health.",
    lifespan=lifespan
)

app.include_router(assessments_router)