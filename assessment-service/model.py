from typing import List

class Question:
    def __init__(self, id: str, text: str, disorder: str, a: float, b: List[float]):
        """
        id: unique identifier
        text: question text
        disorder: disorder this question measures ('depression', 'anxiety')
        a: discrimination parameter
        b: list of difficulty thresholds (len = number of categories - 1)
        """
        self.id = id
        self.text = text
        self.disorder = disorder
        self.a = a
        self.b = b


class Session:
    def __init__(self, session_id: str, disorders: List[str]):
        self.session_id = session_id
        self.answers = {}          # {question_id: answer}
        self.theta = {d: 0.0 for d in disorders}  # initial trait estimates
        self.asked_questions = set()
        self.disorders = set(disorders)