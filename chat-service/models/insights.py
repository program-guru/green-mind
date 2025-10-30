from pydantic import BaseModel
from typing import List

class WordCloudEntry(BaseModel):
    word: str
    count: int
    emotion: str 

class WordCloudRequest(BaseModel):
    emotions: List[str] = None
    limit: int = 50

class WordCloudResponse(BaseModel):
    words: List[WordCloudEntry]