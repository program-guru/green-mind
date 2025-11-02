# app/services/session_manager.py
import json
from datetime import datetime
from typing import Optional, Dict, Any, List

from app.config.redis_client import r
from app.models.dto import Session as SessionModel


class SessionManager:
    """
    Manages user testing sessions (stateful, stored in Redis).
    """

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

        theta = {d: 0.0 for d in domains}
        se = {d: 1.0 for d in domains}

        session = SessionModel(
            session_id=str(datetime.utcnow().timestamp()).replace(".", "") + f"_{user_id}",
            user_id=int(user_id),
            disorders=set(domains),
            theta=theta,
            se=se,
            answers={},
            asked_questions=set(),
            times={},
            theta_history={},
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
            return SessionModel.model_validate_json(raw)
        except Exception:
            data = json.loads(raw)
            return SessionModel.model_validate(data)

    def save_session(self, session: SessionModel) -> None:
        key = self._key(session.user_id)
        r.set(key, session.model_dump_json())
        r.expire(key, self.SESSION_TTL)

    def delete_session(self, user_id: int) -> None:
        r.delete(self._key(user_id))
        r.delete(self._qstart_key(user_id))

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

        if qstart:
            time_spent = (now - qstart).total_seconds()
        elif session.last_question_time:
            time_spent = (now - session.last_question_time).total_seconds()

        session.answers[question_id] = int(answer)
        session.asked_questions.add(question_id)
        session.times[question_id] = float(time_spent)
        session.last_question_time = now

        self.save_session(session)
        r.delete(self._qstart_key(user_id))

        return {"session": session, "time_spent": time_spent}

    def complete_session(self, user_id: int) -> Optional[Dict[str, Any]]:
        session = self.get_session(user_id)
        if not session:
            return None

        session.completed = True
        total_questions = len(session.answers)
        avg_time = sum(session.times.values()) / total_questions if total_questions else 0.0

        responses = [
            {"item_id": k, "domain": "auto", "answer": v, "time": float(session.times.get(k, 0.0))}
            for k, v in session.answers.items()
        ]

        summary = {
            "session_id": session.session_id,
            "user_id": session.user_id,
            "started_at": session.started_at.isoformat(),
            "completed_at": datetime.utcnow().isoformat(),
            "domains": session.theta,
            "responses": responses,
            "avg_time_per_question": float(avg_time),
            "total_questions": total_questions,
        }

        self.delete_session(user_id)
        return summary