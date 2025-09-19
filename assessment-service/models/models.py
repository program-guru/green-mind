from pydantic import BaseModel
from typing import Dict

class AnswerRequest(BaseModel):
    item_id: int
    answer: int

class NextQuestionResponse(BaseModel):
    session_id: int
    next_item_id: int
    next_item_content: str
    is_complete: bool = False

class DimensionScore(BaseModel):
    score: float
    error: float
    percentage: int

class AssessmentResult(BaseModel):
    session_id: int
    results: Dict[str, DimensionScore]