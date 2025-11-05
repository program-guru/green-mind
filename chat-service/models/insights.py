from pydantic import BaseModel
from typing import List

class WordCloudEntry(BaseModel):
    text: str
    value: int
    emotion: str 

class WordCloudResponse(BaseModel):
    words: List[WordCloudEntry]