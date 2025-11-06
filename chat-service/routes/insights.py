from fastapi import APIRouter, HTTPException, Request, Query
import logging
from datetime import datetime

from ..models.emotions import EmotionRequest, EmotionResponse
from ..models.insights import WordCloudResponse
from ..models.dto import DTO

from ..services.classification import classify_emotion
from ..services.insights import generate_wordcloud_data, get_top_emotions

logger = logging.getLogger(__name__)

def validate_date_format(date_str: str | None) -> None:
    if date_str is None:
        return
    
    try:
        datetime.strptime(date_str, '%Y-%m-%d')
    except ValueError:
        raise HTTPException(
            status_code=400, 
            detail=f"Invalid date format: '{date_str}'. Expected format: YYYY-MM-DD (e.g., 2025-11-05)"
        )

router = APIRouter(
    prefix="/insights",
    tags=["insights"]
)

@router.post("/emotions", response_model=DTO[EmotionResponse])
async def classify_text_emotion(request: EmotionRequest):
    try:
        if not request.content or not request.content.strip():
            raise HTTPException(status_code=400, detail="Content cannot be empty")
        
        # Get emotion classifications
        emotion_results = classify_emotion(request.content)
        
        if not emotion_results:
            raise HTTPException(
                status_code=500, 
                detail="Failed to classify emotions. Model may not be available."
            )
        
        # Convert the list of dicts to a single dict for response
        emotions_dict = {
            emotion["label"]: emotion["score"] 
            for emotion in emotion_results
        }
        
        logger.info(f"Successfully classified emotions for text (length: {len(request.content)})")
        
        return DTO(
            success=True,
            message="Emotions classified successfully.",
            data=emotions_dict
        )
    
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in emotion classification endpoint: {e}")
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")
    
@router.get("/wordcloud", response_model=DTO[WordCloudResponse])
async def get_emotion_wordcloud(
    request: Request,
    emotions: list[str] = Query(default=None),
    limit: int = Query(default=50),
    start_date: str = Query(default=None, description="Filter from this date onwards (YYYY-MM-DD format)")
):
    user_id = request.headers.get("x-user-id")
    if not user_id:
        raise HTTPException(status_code=401, detail="User not authenticated")
    
    # Validate date format
    validate_date_format(start_date)
    
    logger.info(f"Generating word cloud for user {user_id} with emotions filter: {emotions} and limit: {limit}")
    
    try:
        wordcloud_words = await generate_wordcloud_data(
            user_id=user_id,
            emotions=emotions,
            limit=limit,
            start_date=start_date
        )

        return DTO(
            success=True,
            message="Word cloud data generated successfully.",
            data=WordCloudResponse(wordcloud_words)
        )
    except Exception as e:
        logger.error(f"Error generating word cloud for user {user_id}: {e}")
        raise HTTPException(status_code=500, detail="Internal server error while generating word cloud.")
    
@router.get("/top-emotions", response_model=DTO[EmotionResponse])
async def get_user_top_emotions(
    request: Request,
    limit: int = Query(default=5, ge=1, le=20, description="Number of top emotions to return"),
    start_date: str = Query(default=None, description="Filter from this date onwards (YYYY-MM-DD format)")
):
    user_id = request.headers.get("x-user-id")
    if not user_id:
        raise HTTPException(status_code=401, detail="User not authenticated")
    
    # Validate date format
    validate_date_format(start_date)
    
    try:
        top_emotions = await get_top_emotions(user_id=user_id, limit=limit, start_date=start_date)
        
        return DTO(
            success=True,
            message=f"Top {limit} emotions retrieved successfully.",
            data=top_emotions
        )
    except Exception as e:
        logger.error(f"Error getting top emotions for user {user_id}: {e}")
        raise HTTPException(status_code=500, detail="Internal server error while retrieving top emotions.")