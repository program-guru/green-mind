from pydantic import BaseModel, RootModel
from typing import Dict

class EmotionScores(BaseModel):
    messageId: int
    scores: Dict[str, float]

class EmotionRequest(BaseModel):
    content: str

class EmotionResponse(RootModel):
    root: Dict[str, float]