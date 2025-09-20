import numpy as np
import json
from .db.postgres import get_db_cursor
from catsim.selection import MaxInfoSelector
from catsim.estimation import NumericalSearchEstimator

class InterleavedCATEngine:
    def __init__(self, session_id: int, user_id: str):
        self.session_id = session_id
        self.user_id = user_id
        self.session_state = self._load_session_state()
        self.item_bank = self._load_full_item_bank()
        self.all_responses = self._load_responses()

    def _load_session_state(self):
        with get_db_cursor() as cur:
            cur.execute("SELECT session_state FROM assessment_sessions WHERE id = %s AND user_id = %s", (self.session_id, self.user_id))
            result = cur.fetchone()
            if not result:
                raise ValueError("Session not found or user not authorized")
            return result[0]

    def _load_full_item_bank(self):
        with get_db_cursor() as cur:
            cur.execute("SELECT item_id, content, dimension, discrimination, difficulty, guessing, slipping FROM item_bank")
            items = cur.fetchall()
            
        item_dict = {}
        for row in items:
            item_id, content, dimension, disc, diff_thresholds, guess, slip = row
            
            avg_difficulty = np.mean(diff_thresholds) if diff_thresholds else 0.0
            
            item_dict[item_id] = {
                'content': content,
                'dimension': dimension,
                'params': np.array([disc, avg_difficulty, guess, slip])
            }
        return item_dict

    def _load_responses(self):
        with get_db_cursor() as cur:
            cur.execute("SELECT item_id, answer FROM user_responses WHERE session_id = %s", (self.session_id,))
            return cur.fetchall()

    def update_ability_estimate(self, answered_item_id: int, answer: int):
        dimension = self.item_bank[answered_item_id]['dimension']
        
        # Get all items and previous responses for this dimension
        dim_items_dict = {k: v['params'] for k, v in self.item_bank.items() if v['dimension'] == dimension}
        dim_item_ids = list(dim_items_dict.keys())
        dim_item_params = np.array(list(dim_items_dict.values()))

        dim_responses = [(item_id, ans) for item_id, ans in self.all_responses if item_id in dim_item_ids]
        
        # The index of the answered item within this dimension's item bank
        administered_indices = [dim_item_ids.index(item_id) for item_id, ans in dim_responses]
        response_vector = [1 if ans > 0 else 0 for _, ans in dim_responses]

        # Use catsim to estimate the new ability
        estimator = NumericalSearchEstimator()
        new_theta = estimator.estimate(items=dim_item_params, administered_items=administered_indices, response_vector=response_vector)
        
        # Second, use the estimator's .info() method to calculate Fisher Information
        total_info = estimator.info(theta=new_theta, items=dim_item_params, administered_items=administered_indices)
            
        # The Standard Error of Measurement (SEM) is 1 / sqrt(total_information)
        # Handle the case where information might be zero to avoid division errors
        new_sem = (1 / np.sqrt(total_info)) if total_info > 0 else 1.0
        
        self.session_state[dimension]['theta'] = new_theta
        self.session_state[dimension]['sem'] = new_sem
        self.session_state[dimension]['administered_items'].append(answered_item_id)

    def select_next_dimension(self) -> str:
        # Define the precision threshold
        MIN_ERROR_THRESHOLD = 0.3 # A common value in psychometrics

        # Find the dimension with the highest SEM that is NOT yet precise enough
        eligible_dims = {
            dim: state['sem'] for dim, state in self.session_state.items() 
            # Only consider dimensions where the error is still above the threshold
            if state['sem'] > MIN_ERROR_THRESHOLD
        }
        if not eligible_dims:
            return None # All dimensions have reached the desired precision

        return max(eligible_dims, key=eligible_dims.get)

    def select_next_item(self, dimension: str):
        dim_items_dict = {k: v['params'] for k, v in self.item_bank.items() if v['dimension'] == dimension}
        administered_ids = self.session_state[dimension]['administered_items']
        
        # Filter out already administered items
        available_items = {k: v for k, v in dim_items_dict.items() if k not in administered_ids}
        if not available_items:
            return None # No items left in this dimension

        available_item_ids = list(available_items.keys())
        available_item_params = np.array(list(available_items.values()))
        
        selector = MaxInfoSelector()
        theta = float(self.session_state[dimension]['theta'])
        next_item_index = selector.select(items=available_item_params, administered_items=[], est_theta=theta)
        
        next_item_id = available_item_ids[next_item_index]
        return {'id': next_item_id, 'content': self.item_bank[next_item_id]['content']}

    def save_state(self, is_complete: bool = False):
        with get_db_cursor(commit=True) as cur:
            cur.execute(
                "UPDATE assessment_sessions SET session_state = %s, is_complete = %s WHERE id = %s",
                (json.dumps(self.session_state), is_complete, self.session_id)
            )