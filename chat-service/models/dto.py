from pydantic import BaseModel, Field
from typing import TypeVar, Generic

T = TypeVar('T')

class DTO(BaseModel, Generic[T]):
    success: bool = Field(..., example=True)
    message: str = Field(..., example="Success")
    data: T | None = None
