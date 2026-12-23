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
        if not session:
            raise ValueError("Cannot convert None session to DB model")

        if not session.session_id:
            raise ValueError("Session must have an ID")

        if not session.per_disorder:
            raise ValueError("Session must have disorder states")

        # Convert disorder states to DB-friendly format
        print(f"[DEBUG] Converting Redis session {session.session_id} to DB model")
        per_disorder_db = {}
        for domain, state in session.per_disorder.items():
            polarity = DOMAIN_POLARITY.get(domain, 1)
            theta = float(state.theta)

            # Adjust direction
            theta_adjusted = theta * polarity

            # Theta starts at 0 before any answer, so too few answers can't be labelled:
            # 0 would otherwise read as a real (even severe) result.
            if len(state.answers) < AssessmentConfig.ABSOLUTE_MIN_DOMAIN_QUESTIONS:
                risk_level = "inconclusive"
            # Decide risk level differently for wellbeing
            elif polarity == -1:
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
                risk_level = AssessmentConfig.distress_risk_level(domain, theta_adjusted)

            domain_state = DomainState(
                theta=theta_adjusted,
                se=float(state.se),
                risk_level=risk_level,
                answers={str(k): int(v) for k, v in state.answers.items()},
                asked_questions=list(state.asked_questions),
                theta_history=state.theta_history  # Now includes timestamp, theta, se, and question_id
            )
            per_disorder_db[domain] = domain_state.dict()

                # Helper function to ensure we have datetime objects
        def ensure_datetime(ts):
            if ts is None:
                return datetime.now(timezone.utc)
            if isinstance(ts, datetime):
                return ts
            if isinstance(ts, str):
                # Handle various string formats
                ts = ts.replace('Z', '+00:00')
                try:
                    return datetime.fromisoformat(ts)
                except ValueError:
                    # If parsing fails, return current time
                    print(f"[WARNING] Failed to parse timestamp {ts}, using current time")
                    return datetime.now(timezone.utc)
            # For any other type, return current time
            print(f"[WARNING] Unexpected timestamp type {type(ts)}, using current time")
            return datetime.now(timezone.utc)

        # Build chronological question sequence by sorting all domains
        all_questions = []
        for domain, state in session.per_disorder.items():
            for qid, answer in state.answers.items():
                # Find the matching theta_history entry to get the timestamp
                theta_entry = next((th for th in state.theta_history if th["question_id"] == qid), None)
                if theta_entry:
                    # Convert timestamp string to datetime if needed
                    timestamp = ensure_datetime(theta_entry["timestamp"])
                    # Immediately convert timestamp to ISO format string
                    timestamp_str = timestamp.isoformat() if isinstance(timestamp, datetime) else timestamp
                    
                    all_questions.append({
                        "timestamp": timestamp_str,
                        "question_id": qid,
                        "domain": domain,
                        "answer": answer,
                        "time_spent": 0.0  # Will be updated below
                    })
        
        # Convert timestamps to datetime objects for sorting and calculation
        for q in all_questions:
            q["timestamp"] = ensure_datetime(q["timestamp"])
            
        # Sort questions by timestamp
        all_questions.sort(key=lambda x: x["timestamp"])
        
        # Calculate time spent for each question
        start_time = ensure_datetime(session.started_at)
        
        for i in range(len(all_questions)):
            curr_time = all_questions[i]["timestamp"]
            if i == 0:
                # For first question, time is from session start
                time_spent = (curr_time - start_time).total_seconds()
            else:
                # For other questions, time is difference between timestamps
                prev_time = all_questions[i-1]["timestamp"]
                time_spent = (curr_time - prev_time).total_seconds()
            all_questions[i]["time_spent"] = time_spent
            
        # Convert timestamps to ISO format strings for JSON serialization
        for q in all_questions:
            if isinstance(q["timestamp"], datetime):
                q["timestamp"] = q["timestamp"].isoformat()

        # Calculate session metrics
        total_questions = len(all_questions)
        total_time = sum(q["time_spent"] for q in all_questions)
        avg_time = total_time / total_questions if total_questions > 0 else 0.0

        return AssessmentSession(
            id=session.session_id,
            user_id=session.user_id,
            started_at=session.started_at,
            completed_at=datetime.now(timezone.utc),
            disorders=list(session.disorders),
            per_disorder=per_disorder_db,
            question_sequence=all_questions,  # Add the reconstructed question sequence
            total_questions=total_questions,
            avg_time_per_question=avg_time
        )

    @staticmethod
    def db_to_response(db_session: AssessmentSession) -> CompleteAssessmentResponse:
        """
        Convert a database assessment session to an API response DTO.
        """
        if not db_session:
            raise ValueError("Cannot convert None session to response")

        if not db_session.per_disorder:
            raise ValueError("DB session must have disorder states")

        if not db_session.id:
            raise ValueError("DB session must have an ID")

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