from pydantic_settings import BaseSettings
import os
from dotenv import load_dotenv
# Force .env to load from project root explicitly
dotenv_path = os.path.join(os.path.dirname(__file__), "..", "..", ".env")
load_dotenv(dotenv_path, override=True)

class Settings(BaseSettings):
    POSTGRES_USER: str
    POSTGRES_PASSWORD: str
    POSTGRES_HOST: str
    POSTGRES_PORT: int
    POSTGRES_DB: str = "assessment"

    REDIS_HOST: str
    REDIS_PORT: int
    REDIS_DB: int

    ENVIRONMENT: str = "development"
    DEBUG: bool = True

    class Config:
        env_file = ".env"
        env_file_encoding = "utf-8"

settings = Settings()
