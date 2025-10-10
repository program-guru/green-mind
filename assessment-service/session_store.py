from .model import Session

# In-memory store
SESSIONS = {}

def create_session(session_id: str, disorders):
    session = Session(session_id, disorders)
    SESSIONS[session_id] = session
    return session

def get_session(session_id: str):
    return SESSIONS.get(session_id)