from typing import List
from .model import Question

ALL_QUESTIONS: List[Question] = [
    # PHQ-9 items (depression)
    Question("phq9_1", "Little interest or pleasure in doing things", "depression", 2.015, [0.963, 1.636, 2.222]),
    Question("phq9_2", "Feeling down, depressed, or hopeless", "depression", 2.303, [0.751, 1.487, 2.138]),
    Question("phq9_3", "Trouble falling or staying asleep, or sleeping too much", "depression", 2.062, [0.82, 1.49, 1.993]),
    Question("phq9_4", "Feeling tired or having little energy", "depression", 3.32, [0.717, 1.426, 2.031]),
    Question("phq9_5", "Poor appetite or overeating", "depression", 2.531, [0.946, 1.658, 2.237]),
    Question("phq9_6", "Feeling bad about yourself", "depression", 2.813, [0.693, 1.362, 1.879]),
    Question("phq9_7", "Trouble concentrating on things", "depression", 1.927, [0.982, 1.722, 2.439]),
    Question("phq9_8", "Moving or speaking so slowly that other people could have noticed", "depression", 2.467, [1.045, 1.688, 2.302]),
    Question("phq9_9", "Thoughts that you would be better off dead or of hurting yourself", "depression", 2.725, [1.167, 1.701, 2.318]),

    # DASS items (depression)
    Question("dass26", "I felt I wasn’t worth much", "depression", 4.88, [0.23, 1.34, 2.05]),
    Question("dass13", "I felt sad and depressed", "depression", 4.67, [0.23, 1.25, 2.11]),
    Question("dass42", "I felt I was pretty worthless", "depression", 4.75, [0.25, 1.35, 2.21]),
    Question("dass24", "I couldn’t seem to get any enjoyment at all out of the things I did", "depression", 4.65, [0.26, 1.41, 2.22]),
    Question("dass17", "I couldn’t see any reason for living", "depression", 4.41, [0.24, 1.37, 2.23]),
    Question("dass37", "I felt that I had nothing to look forward to", "depression", 4.42, [0.25, 1.43, 2.3]),
    Question("dass5", "I couldn’t imagine that I would ever be cheerful again", "depression", 4.29, [0.26, 1.55, 2.39]),
    Question("dass10", "I felt that I had nothing to look forward to", "depression", 4.15, [0.27, 1.54, 2.42]),
    Question("dass21", "I felt I was an unhappy person", "depression", 3.43, [0.29, 1.67, 2.61]),
    Question("dass31", "I was unable to become enthusiastic about anything", "depression", 3.0, [0.45, 1.69, 2.61]),
    Question("dass3", "I couldn’t seem to experience any positive feeling at all", "depression", 3.18, [0.38, 1.75, 2.79]),
    Question("dass16", "I felt that I had lost interest in just about everything", "depression", 3.29, [0.67, 1.84, 2.72])
]

#Source: Adapted from Wardenaar et al. (2018).
#Source: Item parameter estimates from Gao & Liu (2024).