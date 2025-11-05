from fastapi import APIRouter, HTTPException, Query, Request
import logging

from typing import List

from ..models.emotions import EmotionRequest, EmotionResponse
from ..models.insights import WordCloudResponse
from ..models.dto import DTO

from ..services.classification import classify_emotion
from ..services.wordcloud import generate_wordcloud_data

logger = logging.getLogger(__name__)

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
    limit: int = Query(default=50)
):
    user_id = request.headers.get("x-user-id")
    if not user_id:
        raise HTTPException(status_code=401, detail="User not authenticated")
    
    try:
        wordcloud_words = await generate_wordcloud_data(
            user_id=user_id,
            emotions=emotions,
            limit=limit
        )

        return DTO(
            success=True,
            message="Word cloud data generated successfully.",
            data=WordCloudResponse(words=wordcloud_words)
        )
    except Exception as e:
        logger.error(f"Error generating word cloud for user {user_id}: {e}")
        raise HTTPException(status_code=500, detail="Internal server error while generating word cloud.")