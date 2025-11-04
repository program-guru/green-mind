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

        now = datetime.now(timezone.utc)
        session = SessionModel(
            session_id=str(now.timestamp()).replace(".", "") + f"_{user_id}",
            user_id=int(user_id),
            disorders=set(domains),
            per_disorder=per_disorder,
            completed=False,
            started_at=now,
            last_question_time=None,
            last_domain=None,
            question_sequence=[]  # Initialize empty question sequence
        )

        if first_question_id:
            # Record the first question in the sequence
            domain = self._get_question_domain(first_question_id)
            print(f"[DEBUG] Starting session with first question {first_question_id} in domain {domain}")
            first_question = {
                "timestamp": now,
                "question_id": first_question_id,
                "domain": domain,
                "answer": None,  # Will be filled when answered
                "time_spent": 0.0  # Will be calculated when answered
            }
            session.question_sequence.append(first_question)
            print(f"[DEBUG] Added first question to sequence: {first_question}")
            r.set(qkey, now.isoformat())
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
            print(f"[DEBUG] Getting session from Redis, raw data length: {len(raw)}")
            session = SessionModel.model_validate_json(raw)
            print(f"[DEBUG] Loaded session, question sequence length: {len(session.question_sequence)}")
            if session.question_sequence:
                print(f"[DEBUG] First question in sequence: {session.question_sequence[0]}")
                print(f"[DEBUG] Last question in sequence: {session.question_sequence[-1]}")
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
            print(f"[DEBUG] Current question sequence length: {len(session.question_sequence)}")
            if session.question_sequence:
                print(f"[DEBUG] Last question in sequence: {session.question_sequence[-1]}")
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
        current_domain = self._get_question_domain(question_id)
        if current_domain and current_domain in session.per_disorder:
            disorder_state = session.per_disorder[current_domain]
            disorder_state.answers[question_id] = int(answer)
            disorder_state.asked_questions.add(question_id)
            
            print(f"[DEBUG] Recording answer for question {question_id}, current sequence length: {len(session.question_sequence)}")
            # Update the last question in the sequence with the answer and time
            if session.question_sequence and session.question_sequence[-1]["question_id"] == question_id:
                print(f"[DEBUG] Updating last question in sequence with answer {answer} and time {time_spent}")
                session.question_sequence[-1].update({
                    "answer": int(answer),
                    "time_spent": float(time_spent)
                })
            else:
                print(f"[DEBUG] Question not found in sequence, adding new entry")
                new_entry = {
                    "timestamp": now,
                    "question_id": question_id,
                    "domain": current_domain,
                    "answer": int(answer),
                    "time_spent": float(time_spent)
                }
                session.question_sequence.append(new_entry)
                print(f"[DEBUG] Added new question to sequence: {new_entry}")
            
        session.last_question_time = now
        session.last_domain = current_domain

        self.save_session(session)
        r.delete(self._qstart_key(user_id))

        return {"session": session, "time_spent": time_spent}