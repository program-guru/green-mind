from datetime import datetime, timezone
from app.models.dto import Session, CompleteAssessmentResponse
from app.models.assessment_session import AssessmentSession, DomainState
from app.config.assessment_config import AssessmentConfig
from app.config.domain_polarity import DOMAIN_POLARITY

class AssessmentMapper:
    """
    A utility class for mapping between different assessment data representations:
    - Redis session data (Session) to database models (AssessmentSession)
    - Database models (AssessmentSession) to API response DTOs (CompleteAssessmentResponse)
    """

    @staticmethod
    def redis_to_db(session: Session) -> AssessmentSession:
        """
        Convert a Redis session to a database model.
        Args:
            session: Redis session data
        """
        # Convert disorder states to DB-friendly format
        per_disorder_db = {}
        for domain, state in session.per_disorder.items():
            polarity = DOMAIN_POLARITY.get(domain, 1)
            theta = float(state.theta)

            # Adjust direction
            theta_adjusted = theta * polarity

            # Decide risk level differently for wellbeing
            if polarity == -1:
                # For wellbeing: higher theta = better wellbeing → lower risk
                if theta >= 2.0:
                    risk_level = "excellent"
                elif theta >= 1.0:
                    risk_level = "good"
                elif theta >= -1.0:
                    risk_level = "average"
                elif theta >= -2.0:
                    risk_level = "low"
                else:
                    risk_level = "very_low"
            else:
                # For distress domains (PHQ, GAD, DASS)
                theta_abs = abs(theta_adjusted)
                risk_level = "normal"
                for level, threshold in AssessmentConfig.RISK_LEVELS.items():
                    if theta_abs <= threshold:
                        risk_level = level
                        break
                    
            domain_state = DomainState(
                theta=theta_adjusted,
                se=float(state.se),
                risk_level=risk_level,
                answers={str(k): int(v) for k, v in state.answers.items()},
                asked_questions=list(state.asked_questions),
                times={str(k): float(v) for k, v in state.times.items()},
                theta_history=[
                    {str(k): float(v) for k, v in entry.items()}
                    for entry in state.theta_history
                ]
            )
            per_disorder_db[domain] = domain_state.dict()

        # Calculate session metrics
        total_questions = sum(len(state.answers) for state in session.per_disorder.values())
        total_time = sum(
            sum(times.values())
            for state in session.per_disorder.values()
            for times in [state.times]
        )
        avg_time = total_time / total_questions if total_questions > 0 else 0.0

        return AssessmentSession(
            id=session.session_id,
            user_id=session.user_id,
            started_at=session.started_at,
            completed_at=datetime.now(timezone.utc),
            disorders=list(session.disorders),
            per_disorder=per_disorder_db,
            total_questions=total_questions,
            avg_time_per_question=avg_time
        )

    @staticmethod
    def db_to_response(db_session: AssessmentSession) -> CompleteAssessmentResponse:
        """
        Convert a database assessment session to an API response DTO.
        """
        domains = {}
        for domain, state in db_session.per_disorder.items():
            domains[domain] = {
                "theta": float(state["theta"]),
                "se": float(state["se"]),
                "risk_level": state.get("risk_level", "normal")
            }

        return CompleteAssessmentResponse(
            session_id=db_session.id,
            total_questions=db_session.total_questions,
            avg_time_per_question=db_session.avg_time_per_question,
            domains=domains
        )