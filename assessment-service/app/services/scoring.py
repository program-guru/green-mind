import random

QUESTIONS = [
    {"item_id": "phq1", "domain": "depression", "text": "Little interest or pleasure in doing things?"},
    {"item_id": "gad1", "domain": "anxiety", "text": "Feeling nervous, anxious or on edge?"},
    {"item_id": "dass1", "domain": "stress", "text": "I find it hard to wind down."},
    {"item_id": "swl1", "domain": "wellness", "text": "I am satisfied with my life."}
]

def next_question(session_data):
    answered_ids = {r["item_id"] for r in session_data["responses"]}
    remaining = [q for q in QUESTIONS if q["item_id"] not in answered_ids]
    return random.choice(remaining) if remaining else None

def compute_results(session_data):
    total_time = sum(r["time"] for r in session_data["responses"])
    avg_time = total_time / len(session_data["responses"]) if session_data["responses"] else 0

    # Fake domain results for now
    domains = {
        "stress": {"theta": 0.3, "se": 0.2, "risk_level": "moderate"},
        "anxiety": {"theta": 0.1, "se": 0.25, "risk_level": "low"},
    }

    return {
        "domains": domains,
        "avg_time_per_question": avg_time,
        "total_questions": len(session_data["responses"])
    }