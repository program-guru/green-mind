from pydantic import BaseModel
from typing import Dict

class EmotionAnalysisResponse(BaseModel):
    analysis: Dict[str, float]
