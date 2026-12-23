"""Run from assessment-service:  python -m unittest discover tests"""
import unittest
from datetime import datetime, timezone

import numpy as np

from app.config.assessment_config import AssessmentConfig
from app.models.dto import DisorderState, Session
from app.utils.mapper import AssessmentMapper
from app.utils.question_bank import ALL_QUESTIONS
from scripts.derive_risk_cutoffs import simulate

DISTRESS = ("depression", "anxiety", "stress")


def labels(states):
    session = Session(session_id="t", user_id=1, disorders=set(states), per_disorder=states,
                      started_at=datetime.now(timezone.utc))
    return {d: s["risk_level"] for d, s in AssessmentMapper.redis_to_db(session).per_disorder.items()}


def everyone_answers(symptoms):
    """Finish a real adaptive test with the most extreme answers in one direction."""
    extreme = 50.0 if symptoms else -50.0
    theta = {}
    for q in ALL_QUESTIONS:
        scale = (q.id.rstrip("0123456789"), q.disorder)
        theta[scale] = -extreme if q.disorder == "wellbeing" else extreme
    return simulate(theta, np.random.default_rng(0))


class RiskLevels(unittest.TestCase):
    def test_no_symptoms_is_normal(self):
        result = labels(everyone_answers(symptoms=False))
        self.assertEqual({result[d] for d in DISTRESS}, {"normal"})
        self.assertEqual(result["wellbeing"], "excellent")

    def test_worst_answers_are_severe(self):
        result = labels(everyone_answers(symptoms=True))
        self.assertEqual({result[d] for d in DISTRESS}, {"severe"})
        self.assertEqual(result["wellbeing"], "very_low")

    def test_no_or_few_answers_are_never_labelled(self):
        states = {d: DisorderState(se=1.0) for d in (*DISTRESS, "wellbeing")}
        states["depression"].answers = {"phq1": 0, "phq2": 0}
        self.assertEqual(set(labels(states).values()), {"inconclusive"})

    def test_levels_rise_with_theta(self):
        order = ["normal", "mild", "moderate", "severe"]
        for domain in DISTRESS:
            seen = [order.index(AssessmentConfig.distress_risk_level(domain, t)) for t in np.arange(-4, 4, 0.05)]
            self.assertEqual(seen, sorted(seen))
            self.assertEqual(set(seen), {0, 1, 2, 3})


if __name__ == "__main__":
    unittest.main()
