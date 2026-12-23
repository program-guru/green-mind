"""Convert published questionnaire cut-offs to this adaptive test's theta scale.

For each severity level we take a person who sits exactly on the published cut-off of
every questionnaire (e.g. 21 on DASS depression and 20 on PHQ-9), simulate the real
adaptive test many times, and report the median theta it gives them.

Run from assessment-service:  python -m scripts.derive_risk_cutoffs
"""
import random
import re
from statistics import median

import numpy as np

from app.config.assessment_config import AssessmentConfig
from app.irt import grm
from app.models.dto import DisorderState
from app.services.scoring import IRTScoring
from app.services.selector import QuestionSelector
from app.utils.question_bank import ALL_QUESTIONS

RUNS = 150
GRID = np.arange(-4, 4.001, 0.01)

# Lowest raw score for each level: (questionnaire, domain) -> score
PUBLISHED = {
    "mild": {("dass", "depression"): 10, ("phq", "depression"): 5, ("dass", "anxiety"): 8,
             ("gad", "anxiety"): 5, ("dass", "stress"): 15},
    "moderate": {("dass", "depression"): 14, ("phq", "depression"): 10, ("dass", "anxiety"): 10,
                 ("gad", "anxiety"): 10, ("dass", "stress"): 19},
    "severe": {("dass", "depression"): 21, ("phq", "depression"): 20, ("dass", "anxiety"): 15,
               ("gad", "anxiety"): 15, ("dass", "stress"): 26},
}


def scale_of(question):
    return re.match("[a-z]+", question.id)[0], question.disorder


def theta_for_raw_score(scale, score):
    """Theta at which the questionnaire's expected total equals `score`."""
    expected = sum(
        (grm.p_category(GRID, q.a, q.b) * np.arange(len(q.b) + 1)).sum(axis=1)
        for q in ALL_QUESTIONS if scale_of(q) == scale
    )
    return float(np.interp(score - 0.5, expected, GRID))


def simulate(true_theta, rng, stop_after=None):
    """Run one adaptive test for a person with the given theta per questionnaire."""
    selector, scoring = QuestionSelector(), IRTScoring()
    states = {d: DisorderState(se=1.0) for d in sorted({q.disorder for q in ALL_QUESTIONS})}
    asked, question = set(), selector.initial_question(ALL_QUESTIONS)
    while question and (stop_after is None or len(asked) < stop_after):
        state = states[question.disorder]
        probs = grm.p_category(true_theta.get(scale_of(question), 0.0), question.a, question.b)[0]
        state.answers[question.id] = int(rng.choice(len(probs), p=probs))
        asked.add(question.id)
        items = [q for q in ALL_QUESTIONS if q.id in state.answers]
        result = scoring.compute_eap(items, [state.answers[q.id] for q in items])
        stable = abs(result["theta"] - state.theta) <= AssessmentConfig.THETA_STABILITY_THRESHOLD
        state.stable_theta_count = state.stable_theta_count + 1 if stable else 0
        state.theta, state.se = result["theta"], result["se"]
        question = selector.select_next_question(
            ALL_QUESTIONS, {d: s.theta for d, s in states.items()}, asked, question.disorder, states)
    return states


def main():
    random.seed(1)
    rng = np.random.default_rng(1)
    for level, scores in PUBLISHED.items():
        person = {scale: theta_for_raw_score(scale, score) for scale, score in scores.items()}
        runs = [simulate(person, rng) for _ in range(RUNS)]
        print(level, {d: round(median(r[d].theta for r in runs), 2) for d in AssessmentConfig.RISK_CUTOFFS})


if __name__ == "__main__":
    main()
