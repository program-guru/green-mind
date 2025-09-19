import numpy as np
import json
from fastapi import APIRouter, Request, HTTPException
from ..models import AnswerRequest, NextQuestionResponse, AssessmentResult, DimensionScore
from ..db.postgres import get_db_cursor
from catsim.simulation import Simulator
from catsim.initialization import RandomInitializer

router = APIRouter(
    prefix="/assessments",
    tags=["Computerized Adaptive Testing"],
    responses={404: {"description": "Not found"}}
)

# --- Helper Functions ---
def load_item_bank_for_dimensions(dimensions: list):
    """Loads all items for the given dimensions from the database."""
    with get_db_cursor() as cur:
        query = "SELECT item_id, content, dimension, discrimination, difficulty, guessing, slipping FROM item_bank WHERE dimension = ANY(%s)"
        cur.execute(query, (dimensions,))
        items = cur.fetchall()
    return items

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

    # For the first question, we start with a primary dimension, e.g., 'depression'
    initial_dimension = 'depression'
    
    with get_db_cursor(commit=True) as cur:
        # Create a new session with an initial state for all dimensions
        initial_state = {
            'depression': {'theta': 0.0, 'sem': 1.0, 'administered_items': []},
            'adhd': {'theta': 0.0, 'sem': 1.0, 'administered_items': []},
            'anxiety': {'theta': 0.0, 'sem': 1.0, 'administered_items': []}
        }
        cur.execute(
            "INSERT INTO assessment_sessions (user_id, session_state) VALUES (%s, %s) RETURNING id",
            (user_id, json.dumps(initial_state))
        )
        session_id = cur.fetchone()[0]

    # Load the item bank for the initial dimension
    items = load_item_bank_for_dimensions([initial_dimension])
    item_params = np.array([[item[3], item[4], item[5], item[6]] for item in items])
    item_ids = [item[0] for item in items]
    
    # Initialize a simulator to pick the first item
    simulator = Simulator(items=item_params, initializer=RandomInitializer())
    first_item_index = simulator.select()
    
    return {
        "session_id": session_id,
        "next_item_id": item_ids[first_item_index],
        "next_item_content": items[first_item_index][1],
        "is_complete": False
    }

@router.post("/{session_id}/answer", response_model=NextQuestionResponse)
async def submit_answer(session_id: int, answer: AnswerRequest, request: Request):
    user_id = request.headers.get("x-user-id")
    if not user_id:
        raise HTTPException(status_code=401, detail="User not authenticated")

    # 1. Save the user's answer and get the session state
    with get_db_cursor(commit=True) as cur:
        cur.execute(
            "INSERT INTO user_responses (session_id, item_id, answer) VALUES (%s, %s, %s)",
            (session_id, answer.item_id, answer.answer)
        )
        cur.execute("SELECT dimension FROM item_bank WHERE item_id = %s", (answer.item_id,))
        answered_dimension = cur.fetchone()[0]
        
        cur.execute("SELECT session_state FROM assessment_sessions WHERE id = %s", (session_id,))
        session_state = cur.fetchone()[0]

    # 2. Update the ability estimate for the answered dimension
    all_items = load_item_bank_for_dimensions(list(session_state.keys()))
    
    # This is a simplified logic loop. A full implementation would be more complex.
    # For now, we will just pick a random next question from a different dimension
    # to demonstrate the "interleaved" concept.
    
    # 3. Choose the next dimension to test (simple rotation for this example)
    dimensions = list(session_state.keys())
    current_index = dimensions.index(answered_dimension)
    next_dimension = dimensions[(current_index + 1) % len(dimensions)]

    # 4. Select a random item from the next dimension's item bank
    dimension_items = [item for item in all_items if item[2] == next_dimension]
    next_item = np.random.choice(dimension_items, 1)[0]
    
    return {
        "session_id": session_id,
        "next_item_id": next_item[0],
        "next_item_content": next_item[1],
        "is_complete": False # Add termination logic here
    }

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