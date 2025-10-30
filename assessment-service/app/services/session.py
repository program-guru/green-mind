import json
import time
from app.config.redis_client import redis_client

SESSION_TTL = 3600  # 1 hour

def create_or_resume_session(user_id: str):
    key = f"session:{user_id}"
    existing = redis_client.get(key)
    if existing:
        return json.loads(existing)

    data = {
        "user_id": user_id,
        "started_at": time.time(),
        "responses": [],
        "domains": {},
        "completed": False
    }
    redis_client.setex(key, SESSION_TTL, json.dumps(data))
    return data

def get_session(user_id: str):
    data = redis_client.get(f"session:{user_id}")
    return json.loads(data) if data else None

def update_session(user_id: str, new_data: dict):
    redis_client.setex(f"session:{user_id}", SESSION_TTL, json.dumps(new_data))

def clear_session(user_id: str):
    redis_client.delete(f"session:{user_id}")