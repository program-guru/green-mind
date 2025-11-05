from pydantic import BaseModel, RootModel
from typing import List

class WordCloudEntry(BaseModel):
    text: str
    value: int
    emotion: str 

class WordCloudResponse(RootModel):
    root: List[WordCloudEntry]