import re
import logging
from collections import Counter
from nltk.corpus import stopwords
import nltk
import httpx
import os
from dotenv import load_dotenv

from ..db.chat import get_db_cursor as get_chat_cursor
        
from .classification import classify_emotion
from ..models.insights import WordCloudEntry
from ..models.emotions import EmotionResponse

logger = logging.getLogger(__name__)

load_dotenv()

USER_SERVICE_URL = os.getenv("USER_SERVICE_URL")

# Download stopwords if not present
try:
    nltk.data.find('corpora/stopwords')
except LookupError:
    nltk.download('stopwords')

STOP_WORDS = set(stopwords.words("english"))

def split_into_sentences(text: str) -> list[str]:
    return [s.strip() for s in re.split(r'(?<=[.!?])\s+', text) if s.strip()]

async def fetch_user_texts(user_id: str, start_date: str | None = None) -> list[str]:
    texts = []
    
    # 1. Fetch chat data
    try:
        with get_chat_cursor() as cur:
            if start_date:
                cur.execute(
                    "SELECT content FROM chat_messages cm "
                    "JOIN chat_sessions cs ON cm.session_id = cs.id "
                    "WHERE cs.user_id = %s AND cm.role = 'user' AND cm.created_at >= %s::date", 
                    (user_id, start_date)
                )
            else:
                cur.execute(
                    "SELECT content FROM chat_messages cm "
                    "JOIN chat_sessions cs ON cm.session_id = cs.id "
                    "WHERE cs.user_id = %s AND cm.role = 'user'", 
                    (user_id,)
                )
            texts.extend([row[0] for row in cur.fetchall()])
    except Exception as e:
        logger.error(f"Failed to fetch chat messages for user {user_id}: {e}")

    # 2. Fetch journal data
    headers = {"x-user-id": user_id}
    try:
        async with httpx.AsyncClient() as client:
            response = await client.get(f"{USER_SERVICE_URL}/api/user/journals", headers=headers)
            response.raise_for_status() # Raise an exception for 4xx/5xx errors
            
            response_data = response.json()
            
            if response_data.get("success") and response_data.get("data"):
                journal_entries = response_data["data"]
                
                # Filter by start_date if provided
                if start_date:
                    from datetime import datetime
                    # Parse the start_date (YYYY-MM-DD format)
                    start_date_obj = datetime.strptime(start_date, '%Y-%m-%d').date()
                    journal_entries = [
                        entry for entry in journal_entries 
                        if datetime.strptime(entry["createdAt"], '%Y-%m-%d').date() >= start_date_obj
                    ]
                
                journal_texts = [entry["content"] for entry in journal_entries]
                for para in journal_texts:
                    sentences = split_into_sentences(para)
                    texts.extend(sentences)  
                logger.info(f"Successfully fetched {len(journal_texts)} journal entries for user {user_id}")
            else:
                logger.warning(f"User service returned no journal data for user {user_id}: {response_data.get('message')}")
                
    except httpx.RequestError as e:
        logger.error(f"Could not connect to user service at {USER_SERVICE_URL}: {e}")
        # We can continue with just chat data, so we don't fail the whole request
    except Exception as e:
        logger.error(f"Error processing journal data for user {user_id}: {e}")
    
    return texts

async def generate_wordcloud_data(user_id: str, emotions: list[str] | None, limit: int, start_date: str | None = None) -> list[WordCloudEntry]:
    # Fetch all user texts
    texts = await fetch_user_texts(user_id, start_date)
    
    if not texts:
        return []
    
    logger.info(f"Processing {len(texts)} text entries for wordcloud generation for user {user_id}")
    logger.info(f"Texts: {texts}")
    logger.info(f"Emotions filter: {emotions}, Limit: {limit}")
    
    emotion_words = [] # This will be a list of tuples (word, emotion)

    for text in texts:
        # 3. Clean + tokenize (as per sample logic)
        cleaned_words = re.findall(r'\b[a-z]{3,}\b', text.lower())
        filtered_words = [w for w in cleaned_words if w not in STOP_WORDS]
        
        if not filtered_words:
            continue
            
        joined_text = " ".join(filtered_words)
        
        # 4. Predict emotion for the whole text block (as per sample)
        # We truncate to 512 tokens as the classifier has a limit
        preds = classify_emotion(joined_text[:512]) 
        
        if not preds:
            dominant_emotion = "neutral"
        else:
            dominant_emotion = preds[0]['label'] # Get the top emotion
        
        # 5. Tag all words in this block with the dominant emotion
        for w in filtered_words:
            emotion_words.append((w, dominant_emotion))

    # 6. Aggregate
    # Filter by emotion query param if it exists
    if emotions:
        filtered_emotion_words = [(w, e) for w, e in emotion_words if e in emotions]
    else:
        filtered_emotion_words = emotion_words

    words_to_count = [w for w, e in filtered_emotion_words]
    counter = Counter(words_to_count)
    top_words_dict = dict(counter.most_common(limit))

    # 7. Build response: For each top word, find its most common emotion
    final_result = []
    for word, count in top_words_dict.items():
        # Find all emotions this word was tagged with (from filtered list only)
        emotions_for_this_word = [e for w, e in filtered_emotion_words if w == word]
        # Find the most common emotion for this specific word
        dominant_emotion_for_word = Counter(emotions_for_this_word).most_common(1)[0][0]
        
        final_result.append(
            WordCloudEntry(
                text=word, 
                value=count, 
                emotion=dominant_emotion_for_word
            )
        )

    return final_result

async def get_top_emotions(user_id: str, limit: int = 5, start_date: str | None = None) -> EmotionResponse:
    texts = await fetch_user_texts(user_id, start_date)
    
    if not texts:
        return EmotionResponse(root={})
    
    logger.info(f"Processing {len(texts)} text entries for emotion analysis for user {user_id}")
    logger.info(f"Texts: {texts}")
    
    # Aggregate emotion scores across all texts (same as wordcloud preprocessing)
    emotion_scores = Counter()
    
    for text in texts:
        # Clean + tokenize (same as wordcloud)
        cleaned_words = re.findall(r'\b[a-z]{3,}\b', text.lower())
        filtered_words = [w for w in cleaned_words if w not in STOP_WORDS]
        
        if not filtered_words:
            continue
            
        joined_text = " ".join(filtered_words)
        
        # Predict emotion for the text block (truncate to 512 tokens)
        preds = classify_emotion(joined_text[:512])
        
        if not preds:
            continue
        
        # Accumulate scores for each emotion
        for pred in preds:
            emotion_scores[pred['label']] += pred['score']
    
    if not emotion_scores:
        return EmotionResponse(root={})
    
    # Get top limit emotions
    top_emotions = emotion_scores.most_common(limit)
    
    # Convert to dict for response
    emotions_dict = {
        emotion: score 
        for emotion, score in top_emotions
    }

    return EmotionResponse(root=emotions_dict)