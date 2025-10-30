from pydantic import BaseModel
from typing import List

class WordCloudEntry(BaseModel):
    word: str
    count: int
    emotion: str 

class WordCloudResponse(BaseModel):
    words: List[WordCloudEntry]