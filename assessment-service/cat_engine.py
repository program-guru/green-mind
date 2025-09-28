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
            cur.execute(
                "SELECT session_state FROM assessment_sessions WHERE id = %s AND user_id = %s",
                (self.session_id, self.user_id),
            )
            result = cur.fetchone()
            if not result:
                raise ValueError("Session not found or user not authorized")
            return result[0]

    def _load_full_item_bank(self):
        with get_db_cursor() as cur:
            cur.execute(
                """
                SELECT item_id, content, dimension,
                       discrimination, difficulty, guessing, slipping
                FROM item_bank
                """
            )
            items = cur.fetchall()

        item_dict = {}
        for row in items:
            item_id, content, dimension, disc, diff_thresholds, guess, slip = row

            # ✅ Force scalar values to float
            disc = float(disc) if disc is not None else 1.0
            guess = float(guess) if guess is not None else 0.0

            # ✅ Handle difficulty thresholds safely
            thresholds = []
            if diff_thresholds is not None:
                if isinstance(diff_thresholds, list):  # Postgres numeric[]
                    thresholds = [float(x) for x in diff_thresholds]
                elif isinstance(diff_thresholds, str):  # e.g. "[1.0, 2.0]"
                    try:
                        thresholds = [float(x) for x in json.loads(diff_thresholds)]
                    except json.JSONDecodeError:
                        thresholds = [float(x) for x in diff_thresholds.strip("[]").split(",")]
                else:  # fallback (e.g. single Decimal)
                    try:
                        thresholds = [float(diff_thresholds)]
                    except Exception:
                        thresholds = []

            # ✅ Assemble parameters (slip optional)
            params = np.array([disc] + sorted(thresholds) + [guess], dtype=np.float64)

            item_dict[item_id] = {
                "content": content,
                "dimension": dimension,
                "params": params,
            }

        return item_dict

    def _load_responses(self):
        with get_db_cursor() as cur:
            cur.execute(
                "SELECT item_id, answer FROM user_responses WHERE session_id = %s",
                (self.session_id,),
            )
            return cur.fetchall()

    def update_ability_estimate(self, answered_item_id: str, answer: int):
        dimension = self.item_bank[answered_item_id]["dimension"]

        # Get all items and previous responses for this dimension
        dim_items_dict = {
            k: v for k, v in self.item_bank.items() if v["dimension"] == dimension
        }
        dim_item_ids = list(dim_items_dict.keys())

        # ✅ Force float64
        dim_item_params = np.array(
            [v["params"] for v in dim_items_dict.values()], dtype=np.float64
        )

        dim_responses = [
            (item_id, ans)
            for item_id, ans in self.all_responses
            if item_id in dim_item_ids
        ]

        # ✅ Cast indices to int32 (safer for numexpr)
        administered_indices = np.array(
            [dim_item_ids.index(item_id) for item_id, _ in dim_responses],
            dtype=np.int32,
        )

        # ✅ Force responses to float64 instead of int
        response_vector = np.array(
            [float(ans) for _, ans in dim_responses], dtype=np.float64
        )

        # Use catsim to estimate the new ability
        estimator = NumericalSearchEstimator()

        # ✅ Ensure theta is a float
        current_theta = float(self.session_state[dimension]["theta"])

        new_theta = estimator.estimate(
            items=dim_item_params,
            administered_items=administered_indices,
            response_vector=response_vector,
            est_theta=current_theta,
        )

        total_info = estimator.info(
            theta=new_theta,
            items=dim_item_params,
            administered_items=administered_indices,
        )

        new_sem = (1 / np.sqrt(total_info)) if total_info > 0 else 1.0

        self.session_state[dimension]["theta"] = float(new_theta)
        self.session_state[dimension]["sem"] = float(new_sem)
        self.session_state[dimension]["administered_items"].append(answered_item_id)

    def select_next_dimension(self) -> str:
        MIN_ERROR_THRESHOLD = 0.3

        eligible_dims = {
            dim: state["sem"]
            for dim, state in self.session_state.items()
            if state["sem"] > MIN_ERROR_THRESHOLD
        }
        if not eligible_dims:
            return None

        return max(eligible_dims, key=eligible_dims.get)

    def select_next_item(self, dimension: str):
        dim_items_dict = {
            k: v["params"] for k, v in self.item_bank.items() if v["dimension"] == dimension
        }
        administered_ids = self.session_state[dimension]["administered_items"]

        available_items = {k: v for k, v in dim_items_dict.items() if k not in administered_ids}
        if not available_items:
            return None

        available_item_ids = list(available_items.keys())

        # ✅ Force float64
        available_item_params = np.array(list(available_items.values()), dtype=np.float64)

        selector = MaxInfoSelector()
        theta = float(self.session_state[dimension]["theta"])
        next_item_index = selector.select(
            items=available_item_params, administered_items=[], est_theta=theta
        )

        next_item_id = available_item_ids[next_item_index]
        return {"id": next_item_id, "content": self.item_bank[next_item_id]["content"]}

    def save_state(self, is_complete: bool = False):
        with get_db_cursor(commit=True) as cur:
            cur.execute(
                "UPDATE assessment_sessions SET session_state = %s, is_complete = %s WHERE id = %s",
                (json.dumps(self.session_state), is_complete, self.session_id),
            )
