from .model import Question

# Example PHQ-9 questions
PHQ9 = [
    Question("phq1", "Little interest or pleasure in doing things?", "depression", a=1.0, b=[-1.0, 0.0, 1.0]),
    Question("phq2", "Feeling down, depressed, or hopeless?", "depression", a=1.2, b=[-0.5, 0.5, 1.5]),
    Question("phq3", "Trouble sleeping?", "depression", a=0.8, b=[-0.5, 0.5, 1.5])
]

# Example GAD-7 questions
GAD7 = [
    Question("gad1", "Feeling nervous, anxious, or on edge?", "anxiety", a=1.0, b=[-1.0, 0.0, 1.0]),
    Question("gad2", "Not being able to stop worrying?", "anxiety", a=1.1, b=[-0.5, 0.5, 1.5]),
    Question("gad3", "Trouble relaxing?", "anxiety", a=0.9, b=[-0.5, 0.5, 1.5])
]

# Combine all questions
ALL_QUESTIONS = PHQ9 + GAD7