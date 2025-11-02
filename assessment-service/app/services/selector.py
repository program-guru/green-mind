# app/services/selector.py
import random
from typing import List, Dict, Optional, Any, Tuple
from app.services.scoring import IRTScoring
from app.config.assessment_config import AssessmentConfig


class QuestionSelector:
    """
    Adaptive question selector using GRM-based Fisher Information and round-robin interleaving
    across multiple domains with intelligent stopping conditions.
    Works with question items provided as dicts or objects.
    """

    def __init__(self):
        # use the shared scoring wrapper
        self.scoring = IRTScoring()
        self.config = AssessmentConfig()

    def _get_domain_questions(self, questions: List[Any], domain: str) -> List[Any]:
        """Helper to get all questions for a domain from the question bank"""
        return [q for q in questions if 
                (q.get("disorder") if isinstance(q, dict) else getattr(q, "disorder", None)) == domain]

    def _check_domain_completion(
        self,
        domain: str,
        per_disorder: Dict[str, Any],
        total_questions: int,
        all_questions: List[Any]
    ) -> Tuple[bool, Optional[str]]:
        """
        Check if a domain should be considered complete based on multiple criteria:
        1. SE below threshold
        2. Theta stability (change between estimates)
        3. Dynamic min/max questions based on domain's question bank size
        4. Overall test length limits
        
        Returns: (is_complete, completion_reason)
        """
        state = per_disorder.get(domain)
        if not state:
            return False, None
            
        questions_in_domain = len(state.answers)
        
        # Always respect global max questions limit
        if total_questions >= self.config.MAX_TOTAL_QUESTIONS:
            return True, "max_total_questions_reached"
            
        # Get domain-specific question limits
        domain_question_bank = self._get_domain_questions(all_questions, domain)
        min_questions, max_questions = self.config.get_domain_question_limits(len(domain_question_bank))
            
        # Check domain-specific limits
        if questions_in_domain >= max_questions:
            return True, f"max_domain_questions_reached ({questions_in_domain}/{max_questions})"
            
        # Don't complete too early - using dynamic minimum
        if questions_in_domain < min_questions:
            return False, None
            
        # Don't complete if below absolute minimum
        if questions_in_domain < self.config.ABSOLUTE_MIN_DOMAIN_QUESTIONS:
            return False, None
            
        # Check precision (SE) threshold if we have minimum questions
        if questions_in_domain >= min_questions and state.se <= self.config.SE_THRESHOLD:
            return True, "se_threshold_met"
            
        # Check theta stability if we have enough questions
        if questions_in_domain >= min_questions:
            # Check if we have enough consecutive stable measurements
            if state.stable_theta_count >= self.config.STABILITY_REQUIRED_CONSECUTIVE:
                return True, "theta_stabilized"
            
            # For diagnostics
            if len(state.recent_theta_deltas) >= 3:
                print(f"Recent theta deltas for {domain}: {state.recent_theta_deltas[-3:]}")
                
        return False, None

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
    

    def select_next_question(
        self,
        questions: List[Any],
        theta: Dict[str, float],
        theta_history: Dict[str, List[Dict[str, float]]],
        asked_questions: set,
        last_domain: Optional[str],
        se: Dict[str, float],
        per_disorder: Dict[str, Any],
    ) -> Optional[Any]:
        """
        Chooses next question adaptively using:
        - Respect min/max question limits globally and per domain
        - Check theta stability and SE thresholds for domain completion
        - Prefer domains not yet complete
        - Round-robin between active domains
        - Within chosen domain, pick question with max Fisher information
        
        Returns the chosen question or None if assessment should end.
        """
        if not questions:
            return None

        # Get total questions asked across all domains
        total_questions = len(asked_questions)
        
        # Don't continue if below global minimum
        if total_questions < self.config.MIN_TOTAL_QUESTIONS:
            # Continue with normal selection
            pass
        # Don't continue if at or above global maximum
        elif total_questions >= self.config.MAX_TOTAL_QUESTIONS:
            return None

        # Build remaining questions list
        remaining = []
        for q in questions:
            qid = q.get("id") if isinstance(q, dict) else getattr(q, "id", None)
            if qid not in asked_questions:
                remaining.append(q)

        if not remaining:
            return None

        # Get active domains (not completed and with high SE)
        active_domains = []
        for domain in theta.keys():
            # Skip if domain is already marked complete
            if per_disorder[domain].completed:
                continue
                
            # Check if domain should be completed
            should_complete, reason = self._check_domain_completion(
                domain, per_disorder, total_questions, questions
            )
            
            if should_complete:
                # Mark domain as complete
                per_disorder[domain].completed = True
                per_disorder[domain].completion_reason = reason
                continue
            
            # Domain is still active
            active_domains.append(domain)

        # If no active domains, end assessment
        if not active_domains:
            return None

        # Round-robin selection among active domains
        if last_domain and len(active_domains) > 1 and last_domain in active_domains:
            last_index = active_domains.index(last_domain)
            next_domain = active_domains[(last_index + 1) % len(active_domains)]
        else:
            next_domain = random.choice(active_domains)

        # Filter remaining questions for selected domain
        domain_questions = []
        for q in remaining:
            domain = q.get("disorder") if isinstance(q, dict) else getattr(q, "disorder", None)
            if domain == next_domain:
                domain_questions.append(q)

        if not domain_questions:
            # No questions left for this domain
            return None

        # Get theta value for selected domain
        theta_val = theta.get(next_domain, 0.0)
        
        # Choose question with maximum Fisher information
        best_q = max(domain_questions, key=lambda q: self.scoring.fisher_information(theta_val, q))
        return best_q