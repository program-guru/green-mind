import math
from .model import Question
from typing import List

def p_ge_k(theta: float, a: float, b: float) -> float:
    """Probability of scoring >= k using GRM"""
    return 1.0 / (1.0 + math.exp(-a * (theta - b)))

def p_exact_k(theta: float, question: Question, k: int) -> float:
    """Probability of scoring exactly k for a graded response"""
    if k == 0:
        return 1 - p_ge_k(theta, question.a, question.b[0])
    elif k == len(question.b):
        return p_ge_k(theta, question.a, question.b[-1])
    else:
        return p_ge_k(theta, question.a, question.b[k-1]) - p_ge_k(theta, question.a, question.b[k])

def fisher_information(theta: float, question: Question) -> float:
    """Compute Fisher information for a question at current theta"""
    info = 0.0
    num_categories = len(question.b) + 1
    for k in range(num_categories):
        p = p_exact_k(theta, question, k)
        if p == 0:
            continue
        # derivative approximation
        delta = 0.01
        p_plus = p_exact_k(theta + delta, question, k)
        dp_dtheta = (p_plus - p) / delta
        info += (dp_dtheta ** 2) / p
    return info

def update_theta(session_answers: dict, questions: List[Question], current_theta: float) -> float:
    """
    Simple MLE update of theta using Newton-Raphson (one iteration per answer for simplicity)
    """
    theta = current_theta
    for _ in range(5):  # iterate a few times
        L_prime = 0.0
        L_double_prime = 0.0
        for q in questions:
            if q.id not in session_answers:
                continue
            answer = session_answers[q.id]
            # derivative approximation
            delta = 0.01
            p = p_exact_k(theta, q, answer)
            p_plus = p_exact_k(theta + delta, q, answer)
            L_prime += (p_plus - p) / delta / p
            L_double_prime -= ((p_plus - p) / delta) ** 2 / (p ** 2 + 1e-6)
        if L_double_prime == 0:
            break
        theta_new = theta - L_prime / L_double_prime
        if abs(theta_new - theta) < 0.001:
            break
        theta = theta_new
    return theta