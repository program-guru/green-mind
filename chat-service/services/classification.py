import torch
from transformers import pipeline
import logging
import re
from collections import Counter
from nltk.corpus import stopwords
import nltk

logger = logging.getLogger(__name__)

MODEL_ID = "cirimus/modernbert-large-go-emotions"
emotion_classifier = None

# Download stopwords if not present
try:
    nltk.data.find('corpora/stopwords')
except LookupError:
    nltk.download('stopwords')

STOP_WORDS = set(stopwords.words("english"))

# Load the model at module load time
logger.info(f"Loading emotion classification model: {MODEL_ID}")
try:
    # Optimize PyTorch performance and suppress warnings
    torch.set_float32_matmul_precision('high')
    
    emotion_classifier = pipeline(
        "text-classification",
        model=MODEL_ID,
        top_k=None  # This ensures we get scores for all 27 emotions
    )
    
    logger.info("Emotion classification model loaded successfully.")
except Exception as e:
    logger.error(f"Failed to load emotion classification model: {e}")
    emotion_classifier = None  # Indicate failure


def classify_emotion(text: str) -> list:
    # Check if the model was loaded successfully
    if emotion_classifier is None:
        logger.error("Emotion classification model is not available.")
        return []
    
    try:
        # The classifier returns a list of dictionaries for all labels
        results = emotion_classifier(text)
        
        # results[0] contains all 27 emotions with their scores
        all_emotions = results[0]
        
        return all_emotions
    
    except Exception as e:
        logger.error(f"Error during emotion classification: {e}")
        return []


def preprocess_and_classify_texts(texts: list[str]) -> tuple[list[tuple[str, str]], Counter]:
    """
    Preprocess texts, classify emotions, and return both word-emotion pairs and aggregated scores.
    
    Args:
        texts: List of text strings to process
        
    Returns:
        Tuple of (emotion_words, emotion_scores) where:
        - emotion_words: List of (word, emotion) tuples for wordcloud
        - emotion_scores: Counter with aggregated emotion scores
    """
    emotion_words = []  # List of (word, emotion) tuples
    emotion_scores = Counter()  # Aggregated emotion scores
    
    for text in texts:
        # Clean + tokenize
        cleaned_words = re.findall(r'\b[a-z]{3,}\b', text.lower())
        filtered_words = [w for w in cleaned_words if w not in STOP_WORDS]
        
        if not filtered_words:
            continue
            
        joined_text = " ".join(filtered_words)
        
        # Predict emotion for the text block (truncate to 512 tokens)
        preds = classify_emotion(joined_text[:512])
        
        if not preds:
            dominant_emotion = "neutral"
        else:
            dominant_emotion = preds[0]['label']  # Get the top emotion
            
            # Accumulate scores for all emotions
            for pred in preds:
                emotion_scores[pred['label']] += pred['score']
        
        # Tag all words in this block with the dominant emotion
        for w in filtered_words:
            emotion_words.append((w, dominant_emotion))
    
    return emotion_words, emotion_scores
