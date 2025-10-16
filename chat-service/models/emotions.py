from pydantic import BaseModel
from typing import Dict

class EmotionScores(BaseModel):
    messageId: int
    scores: Dict[str, float]

class EmotionRequest(BaseModel):
    content: str

class EmotionResponse(BaseModel):
    emotions: Dict[str, float]