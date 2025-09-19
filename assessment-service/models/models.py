from pydantic import BaseModel

class AnswerRequest(BaseModel):
    item_id: int
    answer: int 

class NextQuestionResponse(BaseModel):
    session_id: int
    next_item_id: int
    next_item_content: str
    is_complete: bool = False

class AssessmentResult(BaseModel):
    session_id: int
    final_ability_score: float
    standard_error: float