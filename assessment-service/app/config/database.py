# app/core/database.py

from sqlmodel import SQLModel, create_engine, Session
from app.config.config import settings


DATABASE_URL = (
    f"postgresql+psycopg2://{settings.POSTGRES_USER}:"
    f"{settings.POSTGRES_PASSWORD}@{settings.POSTGRES_HOST}:"
    f"{settings.POSTGRES_PORT}/{settings.POSTGRES_DB}"
)

engine = create_engine(DATABASE_URL, echo=settings.DEBUG)


def init_db():
    """Create tables if they don't exist."""
    # Import the model so it's registered in metadata
    from app.models.assessment_session import AssessmentSession
    print(f"DATABASE_URL: {DATABASE_URL}")
    # Debug: confirm model registration
    print("Registered tables before create_all:", SQLModel.metadata.tables.keys())

    SQLModel.metadata.create_all(engine)
    print("Database tables ensured.")

def get_session():
    """Yield database session."""
    with Session(engine) as session:
        yield session