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
    
    # Risk level thresholds (theta values are standardized)
    RISK_LEVELS: Dict[str, float] = {
        "normal": 1.0,   # |θ| ≤ 1.0
        "mild": 2.0,     # 1.0 < |θ| ≤ 2.0
        "moderate": 3.0, # 2.0 < |θ| ≤ 3.0
        "severe": float('inf')  # |θ| > 3.0
    }