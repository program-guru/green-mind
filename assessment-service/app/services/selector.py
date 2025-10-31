import random
from typing import List, Dict, Optional
from app.services.scoring import IRTScoring


class QuestionSelector:
    """
    Adaptive question selector using GRM-based Fisher Information and round-robin interleaving
    across multiple domains (e.g., anxiety, depression, etc.)
    """

    def __init__(self):
        self.scoring = IRTScoring()

    def _get_domain_progress(
        self, asked_questions: set, questions: List[Dict[str, str]]
    ) -> Dict[str, int]:
        """
        Count how many questions per domain have been answered.
        """
        domain_counts = {}
        for q in questions:
            if q["id"] in asked_questions:
                domain_counts[q["disorder"]] = domain_counts.get(q["disorder"], 0) + 1
        return domain_counts

    def select_next_question(
        self,
        questions: List[Dict],
        theta: Dict[str, float],
        asked_questions: set,
        last_domain: Optional[str],
        se: Dict[str, float],
        se_threshold: float = 0.3,
    ) -> Optional[Dict]:
        """
        Chooses next question adaptively using a hybrid approach:
          - Prefers domains where SE > threshold (uncertain thetas)
          - Within that domain, selects the question with max Fisher Information
          - Round-robin style interleaving to ensure exploration across domains
        """

        remaining = [q for q in questions if q["id"] not in asked_questions]
        if not remaining:
            return None  # All questions exhausted

        # Step 1: Identify domains that still need refinement
        candidate_domains = [d for d, s in se.items() if s > se_threshold]
        if not candidate_domains:
            # All domains sufficiently precise → end test
            return None

        # Step 2: Pick which domain to explore next
        # Round-robin interleaving to avoid overfitting on one domain
        if last_domain and len(candidate_domains) > 1:
            try:
                last_index = candidate_domains.index(last_domain)
                next_domain = candidate_domains[(last_index + 1) % len(candidate_domains)]
            except ValueError:
                next_domain = random.choice(candidate_domains)
        else:
            next_domain = random.choice(candidate_domains)

        # Step 3: Among remaining questions in that domain, pick one with max Fisher Info
        domain_questions = [q for q in remaining if q["disorder"] == next_domain]
        if not domain_questions:
            # If that domain is exhausted, fallback to any remaining question
            domain_questions = remaining

        best_q = max(
            domain_questions,
            key=lambda q: self.scoring.fisher_information(theta[next_domain], q["a"], q["b"]),
        )
        return best_q