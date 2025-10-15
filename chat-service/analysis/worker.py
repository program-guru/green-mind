import torch
from transformers import pipeline
import logging
from ..db.postgres import get_db_cursor
from ..llm.summarization import summarize_text

logger = logging.getLogger(__name__)

# Optimize PyTorch performance and suppress warnings
torch.set_float32_matmul_precision('high') 

emotion_classifier = pipeline(
    "text-classification",
    model="cirimus/modernbert-large-go-emotions",
    top_k=None # This ensures we get scores for all 27 emotions
)

def analyze_message_emotion(message_id: int, message_text: str):
    logger.info(f"Analyzing emotion for message_id: {message_id}")
    try:
        # The classifier returns a list of dictionaries for all labels
        results = emotion_classifier(message_text)
        
        # results[0] contains all 27 emotions with their scores
        all_emotions = results[0]
        
        # Save all emotions to the database
        with get_db_cursor(commit=True) as cur:
            # Use executemany for efficient batch insert
            emotion_data = [
                (message_id, emotion['label'], emotion['score'])
                for emotion in all_emotions
            ]
            
            cur.executemany(
                """
                INSERT INTO message_analysis (message_id, emotion_label, emotion_score)
                VALUES (%s, %s, %s)
                ON CONFLICT (message_id, emotion_label) DO UPDATE SET
                emotion_score = EXCLUDED.emotion_score,
                analyzed_at = now()
                """,
                emotion_data
            )
        
        # Log the top emotion for reference
        top_emotion = all_emotions[0]
        logger.info(f"Successfully saved all 27 emotions for message_id: {message_id}. Top emotion: {top_emotion['label']} ({top_emotion['score']:.3f})")

    except Exception as e:
        logger.error(f"Error during emotion analysis for message {message_id}: {e}")
        
def generate_summary_background(session_id: int):
    """Background task to generate and store session summary."""
    try:
        with get_db_cursor(commit=True) as cur:
            # Get all messages for the session
            cur.execute(
                "SELECT role, content FROM chat_messages WHERE session_id = %s ORDER BY created_at ASC",
                (session_id,)
            )
            messages = cur.fetchall()
            
            if not messages:
                summary = "This session is empty."
            else:
                # Combine messages into a single string for the LLM
                full_conversation_text = "\n".join([f"{m[0]}: {m[1]}" for m in messages])
                # Generate summary using LLM
                summary = summarize_text(full_conversation_text)

            # Store the summary in the database
            cur.execute(
                "UPDATE chat_sessions SET summary = %s WHERE id = %s",
                (summary, session_id)
            )
    except Exception as e:
        # Log the error but don't raise since this is a background task
        print(f"Error generating summary for session {session_id}: {e}")