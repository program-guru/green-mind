from .irt import fisher_information
from .question_bank import ALL_QUESTIONS

def select_next_question(session):
    """Select the question with the highest Fisher information for current theta"""
    best_q = None
    best_info = -1
    for q in ALL_QUESTIONS:
        if q.id in session.asked_questions:
            continue
        theta = session.theta[q.disorder]
        info = fisher_information(theta, q)
        if info > best_info:
            best_info = info
            best_q = q
    return best_q