from typing import Dict

class AssessmentConfig:
    # Global test limits (across all domains)
    MIN_TOTAL_QUESTIONS = 11  # Absolute minimum across all domains combined
    MAX_TOTAL_QUESTIONS = 40  # Absolute maximum across all domains combined
    
    # Domain-specific question limits (as percentages of domain's question bank)
    MIN_DOMAIN_QUESTIONS_PERCENT = 0.15  # Must ask at least 15% of domain's questions
    MAX_DOMAIN_QUESTIONS_PERCENT = 0.70  # Stop after 70% of domain's questions
    ABSOLUTE_MIN_DOMAIN_QUESTIONS = 3    # But never less than 3 questions
    
    # Adaptive stopping criteria
    SE_THRESHOLD = 0.3  # Standard error threshold for acceptable precision
    THETA_STABILITY_THRESHOLD = 0.02  # Maximum allowed change in theta to consider it stable
    STABILITY_REQUIRED_CONSECUTIVE = 3  # Number of consecutive questions with stable theta needed
    
    @classmethod
    def get_domain_question_limits(cls, domain_question_count: int) -> tuple[int, int]:
        """
        Calculate minimum and maximum questions for a domain based on its question bank size.
        
        Args:
            domain_question_count: Number of questions available in the domain
            
        Returns:
            tuple[int, int]: (min_questions, max_questions) for the domain
        """
        # Calculate based on percentages
        min_questions = max(
            cls.ABSOLUTE_MIN_DOMAIN_QUESTIONS,
            round(domain_question_count * cls.MIN_DOMAIN_QUESTIONS_PERCENT)
        )
        max_questions = round(domain_question_count * cls.MAX_DOMAIN_QUESTIONS_PERCENT)
        
        # Ensure max is always greater than min
        max_questions = max(max_questions, min_questions + 1)
        
        return min_questions, max_questions
    
    # Lowest theta for each risk level, per distress domain (higher theta = more symptoms).
    # Below "mild" is "normal". These are the published severity cut-offs of the
    # questionnaires in the question bank, converted to this test's theta scale by
    # scripts/derive_risk_cutoffs.py (rerun it if the question bank or stopping rules change):
    #   DASS-42 (Lovibond & Lovibond, 1995)  depression 10/14/21, anxiety 8/10/15, stress 15/19/26
    #   PHQ-9 (Kroenke et al., 2001) 5/10/20, GAD-7 (Spitzer et al., 2006) 5/10/15
    # They sit near 0 because the DASS items were calibrated on a highly symptomatic sample.
    RISK_CUTOFFS: Dict[str, Dict[str, float]] = {
        "depression": {"mild": -0.70, "moderate": -0.45, "severe": 0.0},
        "anxiety": {"mild": -0.20, "moderate": 0.25, "severe": 0.85},
        "stress": {"mild": -0.40, "moderate": -0.05, "severe": 0.45},
    }

    @classmethod
    def distress_risk_level(cls, domain: str, theta: float) -> str:
        """Risk level for a distress domain. A low (negative) theta means few symptoms."""
        cutoffs = cls.RISK_CUTOFFS[domain]
        for level in ("severe", "moderate", "mild"):
            if theta >= cutoffs[level]:
                return level
        return "normal"
