from fastapi import APIRouter, HTTPException
import logging

from ..models.emotions import EmotionRequest, EmotionResponse
from ..models.dto import DTO
from ..services.classification import classify_emotion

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
    
@router.get("/wordcloud")
def get_emotion_wordcloud():
    pass
 