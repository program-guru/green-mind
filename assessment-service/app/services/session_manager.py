# app/services/session_manager.py
import json
from datetime import datetime
from typing import Optional, Dict, Any, List

from app.config.redis_client import r
from app.models.dto import Session as SessionModel, DisorderState


class SessionManager:
    """
    Manages user testing sessions (stateful, stored in Redis).
    """
    
    def _get_question_domain(self, question_id: str) -> Optional[str]:
        """
        Helper method to determine which disorder a question belongs to.
        In practice, you might want to:
        1. Cache this mapping at startup
        2. Pass it in with the answer
        3. Look it up from your question bank
        """
        from app.utils.question_bank import ALL_QUESTIONS
        question = next((q for q in ALL_QUESTIONS if q.id == question_id), None)
        return question.disorder if question else None

    SESSION_TTL = 60 * 60 * 2  # 2 hours

    def _key(self, user_id: int) -> str:
        return f"session:{user_id}"

    def _qstart_key(self, user_id: int) -> str:
        return f"session:{user_id}:qstart"

    def start_fresh_session(
        self, user_id: int, domains: List[str], first_question_id: Optional[str] = None
    ) -> SessionModel:
        key = self._key(user_id)
        qkey = self._qstart_key(user_id)
        r.delete(key)
        r.delete(qkey)

        # Initialize DisorderState for each domain
        per_disorder = {
            domain: DisorderState(
                theta=0.0,
                se=1.0,
                answers={},
                asked_questions=set(),
                theta_history=[],
                times={},
                last_asked_at=None,
                completed=False
            )
            for domain in domains
        }

        session = SessionModel(
            session_id=str(datetime.utcnow().timestamp()).replace(".", "") + f"_{user_id}",
            user_id=int(user_id),
            disorders=set(domains),
            per_disorder=per_disorder,
            completed=False,
            started_at=datetime.utcnow(),
            last_question_time=None,
            last_domain=None,
        )

        if first_question_id:
            r.set(qkey, datetime.utcnow().isoformat())
            r.expire(qkey, self.SESSION_TTL)

        r.set(key, session.model_dump_json())
        r.expire(key, self.SESSION_TTL)
        return session

    def get_session(self, user_id: int) -> Optional[SessionModel]:
        raw = r.get(self._key(user_id))
        if not raw:
            return None

        if isinstance(raw, bytes):
            raw = raw.decode()
        try:
            session = SessionModel.model_validate_json(raw)
            # Extend TTL when session is accessed
            r.expire(self._key(user_id), self.SESSION_TTL)
            r.expire(self._qstart_key(user_id), self.SESSION_TTL)
            return session
        except Exception:
            data = json.loads(raw)
            session = SessionModel.model_validate(data)
            # Extend TTL when session is accessed
            r.expire(self._key(user_id), self.SESSION_TTL)
            r.expire(self._qstart_key(user_id), self.SESSION_TTL)
            return session

    def save_session(self, session: SessionModel) -> None:
        key = self._key(session.user_id)
        try:
            # Convert the session to JSON
            session_json = session.model_dump_json()
            # Set the value and TTL in a single operation using setex
            r.setex(key, self.SESSION_TTL, session_json)
            print(f"[DEBUG] Successfully saved session for user {session.user_id}, key: {key}")
        except Exception as e:
            print(f"[ERROR] Failed to save session: {str(e)}")

    def delete_session(self, user_id: int) -> None:
        # Get session data before deletion for logging
        session = self.get_session(user_id)
        session_key = self._key(user_id)
        qstart_key = self._qstart_key(user_id)
        
        # Delete both keys
        r.delete(session_key)
        r.delete(qstart_key)
        
        # Log the deletion for debugging
        if session:
            print(f"[DEBUG] Successfully deleted session {session.session_id} for user {user_id}")
        else:
            print(f"[DEBUG] No session found to delete for user {user_id}")

    def set_qstart(self, user_id: int) -> None:
        r.set(self._qstart_key(user_id), datetime.utcnow().isoformat())
        r.expire(self._qstart_key(user_id), self.SESSION_TTL)

    def get_qstart(self, user_id: int) -> Optional[datetime]:
        raw = r.get(self._qstart_key(user_id))
        if not raw:
            return None
        if isinstance(raw, bytes):
            raw = raw.decode()
        try:
            return datetime.fromisoformat(raw)
        except Exception:
            return None

    def mark_next_question_started(self, user_id: int) -> None:
        self.set_qstart(user_id)

    def record_answer(self, user_id: int, question_id: str, answer: int) -> Dict[str, Any]:
        session = self.get_session(user_id)
        if not session:
            raise RuntimeError("No active session found")

        now = datetime.utcnow()
        qstart = self.get_qstart(user_id)
        time_spent = 0.0

        if session.last_question_time:
            time_spent = (now - session.last_question_time).total_seconds()
        elif qstart:
            time_spent = (now - qstart).total_seconds()

        # Update state for the specific disorder this question belongs to
        # Note: In practice, you'll need to determine which disorder the question belongs to
        # This could be passed as a parameter or looked up from your question bank
        current_domain = self._get_question_domain(question_id)  # You'll need to implement this
        if current_domain and current_domain in session.per_disorder:
            disorder_state = session.per_disorder[current_domain]
            disorder_state.answers[question_id] = int(answer)
            disorder_state.asked_questions.add(question_id)
            disorder_state.times[question_id] = float(time_spent)
            disorder_state.last_asked_at = now
            
        session.last_question_time = now
        session.last_domain = current_domain

        self.save_session(session)
        r.delete(self._qstart_key(user_id))

        return {"session": session, "time_spent": time_spent}

    def complete_session(self, user_id: int, delete_session: bool = False) -> Optional[Dict[str, Any]]:
        """
        Complete a session and return the summary.
        
        Args:
            user_id: The user's ID
            delete_session: Whether to delete the session from Redis after completion
        """
        session = self.get_session(user_id)
        if not session:
            # Try to read the key directly to debug the issue
            key = self._key(user_id)
            raw = r.get(key)
            print(f"[DEBUG] Trying to read session key {key}, raw value: {raw}")
            return None

        # Mark as completed but don't delete yet
        session.completed = True
        self.save_session(session)  # Save immediately to prevent race conditions
        
        print(f"[DEBUG] Processing completion for session {session.session_id}")
        
        # Calculate total questions across all domains
        total_questions = sum(len(state.answers) for state in session.per_disorder.values())
        
        # Calculate average time from all domains' times
        total_time = sum(
            sum(times.values())
            for state in session.per_disorder.values()
            for times in [state.times]
        )
        avg_time = total_time / total_questions if total_questions else 0.0

        # Build complete response with per-domain results
        responses = []
        domain_results = {}
        
        for domain, state in session.per_disorder.items():
            # Add all responses from this domain
            for item_id, answer in state.answers.items():
                responses.append({
                    "item_id": item_id,
                    "domain": domain,
                    "answer": answer,
                    "time": float(state.times.get(item_id, 0.0))
                })
            
            # Add domain results
            domain_results[domain] = {
                "theta": state.theta,
                "se": state.se,
                "completed": True,  # Explicitly mark as completed
                "completion_reason": state.completion_reason or "manual_completion",
                "questions_answered": len(state.answers)
            }

        summary = {
            "session_id": session.session_id,
            "user_id": session.user_id,
            "started_at": session.started_at.isoformat(),
            "completed_at": datetime.utcnow().isoformat(),
            "domains": domain_results,
            "responses": responses,
            "avg_time_per_question": float(avg_time),
            "total_questions": total_questions,
            "completed": True  # Explicitly mark as completed
        }
        
        # Only delete the session if explicitly requested
        if delete_session:
            print(f"[DEBUG] Deleting session {session.session_id} after completion")
            self.delete_session(user_id)
            
        return summary

        self.delete_session(user_id)
        return summary