# /chat-service/llm/classification.py
import torch
from transformers import pipeline
import logging

logger = logging.getLogger(__name__)

MODEL_ID = "cirimus/modernbert-large-go-emotions"
emotion_classifier = None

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
