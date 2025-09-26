from fastapi import APIRouter, Request, HTTPException
from typing import Dict

from ..db.postgres import get_db_cursor
from ..models.dto import DTO
from ..models.emotions import EmotionAnalysisResponse

router = APIRouter(
    prefix="/emotions",
    tags=["emotion analysis"],
    responses={404: {"description": "Not found"}}
)

@router.get("/{session_id}", response_model=DTO[EmotionAnalysisResponse])
async def get_session_emotion_analysis(session_id: int, request: Request):
    user_id = request.headers.get("x-user-id")
    if not user_id:
        raise HTTPException(status_code=401, detail="User not authenticated")

    with get_db_cursor() as cur:
        # 1. Verify the user owns this session
        cur.execute("SELECT id FROM chat_sessions WHERE id = %s AND user_id = %s", (session_id, user_id))
        if not cur.fetchone():
            raise HTTPException(status_code=403, detail="Not authorized to access this session's analysis")

        # 2. Get all messages for the session
        cur.execute(
            """
            SELECT
                ma.emotion_label,
                AVG(ma.emotion_score) as average_score
            FROM message_analysis ma
            JOIN chat_messages cm ON ma.message_id = cm.id
            WHERE cm.session_id = %s
            GROUP BY ma.emotion_label
            ORDER BY average_score DESC;
            """,
            (session_id,)
        )
        analysis_results = cur.fetchall()

    if not analysis_results:
        return DTO(success=True, message="No analysis found for this session.", data=EmotionAnalysisResponse(analysis={}))

    # Format the results into a dictionary
    return DTO(
        success=True,
        message="Emotion analysis retrieved successfully.",
        data=EmotionAnalysisResponse(analysis={row[0]: row[1] for row in analysis_results})
    )
