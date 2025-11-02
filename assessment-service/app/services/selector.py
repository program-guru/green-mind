# app/services/selector.py
import random
from typing import List, Dict, Optional, Any
from app.services.scoring import IRTScoring


class QuestionSelector:
    """
    Adaptive question selector using GRM-based Fisher Information and round-robin interleaving
    across multiple domains.
    Works with question items provided as dicts or objects.
    """

    def __init__(self):
        # use the shared scoring wrapper
        self.scoring = IRTScoring()

    def initial_question(self, questions: List[Any]) -> Any:
        """
        Choose an initial question from the bank.
        Heuristic: choose item with max discrimination a (if available).
        `questions` may be list of dicts or objects.
        Return the original item (dict or object) that was passed in.
        """
        if not questions:
            return None
        # read a robustly
        def _get_a(q):
            if isinstance(q, dict):
                return q.get("a", 0.0)
            return getattr(q, "a", 0.0)
        return max(questions, key=_get_a)
    
    def should_stop(state, se, min_items=5, max_items=20, se_threshold=0.3, delta_threshold=0.02, stable_limit=3):
        responses = state.get("responses", [])
        theta_history = state.get("theta_history", [])
        stability_counter = state.get("stability_counter", 0)

        # Compute θ stability
        if len(theta_history) > 1:
            delta = abs(theta_history[-1] - theta_history[-2])
            if delta < delta_threshold:
                stability_counter += 1
            else:
                stability_counter = 0
            state["stability_counter"] = stability_counter

        # Apply combined stop logic
        if len(responses) >= min_items:
            if se < se_threshold or len(responses) >= max_items or stability_counter >= stable_limit:
                return True

        return False

    def select_next_question(
        self,
        questions: List[Any],
        theta: Dict[str, float],
        asked_questions: set,
        last_domain: Optional[str],
        se: Dict[str, float],
        se_threshold: float = 0.3,
    ) -> Optional[Any]:
        """
        Chooses next question adaptively using:
          - Prefer domains where SE > threshold
          - Round-robin interleaving across candidate domains
          - Within chosen domain, pick question with max Fisher information
        `questions` can be list of dicts or objects.
        Returns the chosen question as it appears in `questions` (dict/object).
        """

        # build remaining list (same shape as input)
        remaining = []
        for q in questions:
            qid = q.get("id") if isinstance(q, dict) else getattr(q, "id", None)
            if qid not in asked_questions:
                remaining.append(q)

        if not remaining:
            return None

        # candidate domains = those with high SE
        candidate_domains = [d for d, s in se.items() if s > se_threshold]
        if not candidate_domains:
            return None
        

        # round-robin selection of domain
        if last_domain and len(candidate_domains) > 1 and last_domain in candidate_domains:
            last_index = candidate_domains.index(last_domain)
            next_domain = candidate_domains[(last_index + 1) % len(candidate_domains)]
        else:
            next_domain = random.choice(candidate_domains)

        # filter remaining questions belonging to that domain
        domain_questions = []
        for q in remaining:
            domain = q.get("disorder") if isinstance(q, dict) else getattr(q, "disorder", None)
            if domain == next_domain:
                domain_questions.append(q)

        if not domain_questions:
            # fallback to any remaining
            return None

        # compute fisher info for each candidate using scoring wrapper (which adapts dicts)
        # ensure theta has an entry for next_domain (fallback to 0.0)
        theta_val = theta.get(next_domain, 0.0)
        # pick question with max fisher
        best_q = max(domain_questions, key=lambda q: self.scoring.fisher_information(theta_val, q))
        return best_q