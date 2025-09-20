import numpy as np
import json
from fastapi import APIRouter, Request, HTTPException
from ..models import AnswerRequest, NextQuestionResponse, AssessmentResult, DimensionScore
from ..db.postgres import get_db_cursor
from ..cat_engine import InterleavedCATEngine

router = APIRouter(
    prefix="/assessments",
    tags=["Computerized Adaptive Testing"],
    responses={404: {"description": "Not found"}}
)

# --- Helper Functions ---
def convert_theta_to_percentage(theta_score: float) -> int:
    """Normalizes a typical IRT theta score (from -3 to +3) to a 0-100 scale."""
    clamped_score = max(-3.0, min(3.0, theta_score))
    normalized_value = (clamped_score + 3) / 6
    return int(round(normalized_value * 100))

# --- API Endpoints ---
@router.post("/start", response_model=NextQuestionResponse)
async def start_assessment(request: Request):
    user_id = request.headers.get("x-user-id")
    if not user_id:
        raise HTTPException(status_code=401, detail="User not authenticated")

    with get_db_cursor(commit=True) as cur:
        # Create a new session with an initial state for all dimensions
        cur.execute("SELECT DISTINCT dimension FROM item_bank")
        dimensions = [row[0] for row in cur.fetchall()]
        initial_state = {dim: {'theta': 0.0, 'sem': 1.0, 'administered_items': []} for dim in dimensions}

        cur.execute(
            "INSERT INTO assessment_sessions (user_id, session_state) VALUES (%s, %s) RETURNING id",
            (user_id, json.dumps(initial_state))
        )
        session_id = cur.fetchone()[0]

    engine = InterleavedCATEngine(session_id=session_id, user_id=user_id)
    
    # Determine the first dimension to test
    next_dimension = engine.select_next_dimension()
    if next_dimension is None:
        # Should not happen on a new test, but handle defensively
        raise HTTPException(status_code=500, detail="No dimensions available to test.")
        
    # Select the first item from that dimension
    next_item = engine.select_next_item(next_dimension)
    if next_item is None:
        raise HTTPException(status_code=500, detail="No items available in the selected dimension.")

    engine.save_state()

    return {
        "session_id": session_id,
        "next_item_id": next_item['id'],
        "next_item_content": next_item['content'],
        "is_complete": False
    }

@router.post("/{session_id}/answer", response_model=NextQuestionResponse)
async def submit_answer(session_id: int, answer: AnswerRequest, request: Request):
    user_id = request.headers.get("x-user-id")
    if not user_id:
        raise HTTPException(status_code=401, detail="User not authenticated")

    # 1. Initialize the engine with the current session state
    engine = InterleavedCATEngine(session_id=session_id, user_id=user_id)

    # 2. Update the ability estimate based on the user's answer
    engine.update_ability_estimate(answer.item_id, answer.answer)

    # 3. Select the next dimension to test (most uncertain)
    next_dimension = engine.select_next_dimension()
    
    # 4. Check for termination
    if next_dimension is None:
        engine.save_state(is_complete=True)
        return NextQuestionResponse(
            session_id=session_id, 
            next_item_id=0, 
            next_item_content="Assessment complete. Please fetch your results.", 
            is_complete=True
        )

    # 5. Select the next best item from that dimension
    next_item = engine.select_next_item(next_dimension)
    
    # 6. Save the updated state to the database
    engine.save_state()

    return NextQuestionResponse(
        session_id=session_id,
        next_item_id=next_item['id'],
        next_item_content=next_item['content'],
        is_complete=False
    )

@router.get("/{session_id}/result", response_model=AssessmentResult)
async def get_assessment_result(session_id: int, request: Request):
    user_id = request.headers.get("x-user-id")
    if not user_id:
        raise HTTPException(status_code=401, detail="User not authenticated")

    with get_db_cursor() as cur:
        cur.execute("SELECT session_state FROM assessment_sessions WHERE id = %s", (session_id,))
        session_state = cur.fetchone()[0]

    results_dict = {}
    for dimension, state in session_state.items():
        results_dict[dimension] = DimensionScore(
            score=state['theta'],
            error=state['sem'],
            percentage=convert_theta_to_percentage(state['theta'])
        )

    return {"session_id": session_id, "results": results_dict}