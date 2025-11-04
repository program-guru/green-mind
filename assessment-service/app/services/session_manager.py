# app/services/session_manager.py
import json
from datetime import datetime,timezone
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
            session_id=str(datetime.now(timezone.utc).timestamp()).replace(".", "") + f"_{user_id}",
            user_id=int(user_id),
            disorders=set(domains),
            per_disorder=per_disorder,
            completed=False,
            started_at=datetime.now(timezone.utc),
            last_question_time=None,
            last_domain=None,
        )

        if first_question_id:
            r.set(qkey, datetime.now(timezone.utc).isoformat())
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
        r.set(self._qstart_key(user_id), datetime.now(timezone.utc).isoformat())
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

        now = datetime.now(timezone.utc)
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