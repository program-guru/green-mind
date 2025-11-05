from fastapi import APIRouter, Header, Depends, HTTPException
from typing import List
from sqlmodel import Session as DBSession, select
from app.config.database import get_session
from app.models.dto import DTO
from app.models.assessment_session import AssessmentSession

router = APIRouter(tags=["User Sessions"])

@router.get("/sessions", response_model=DTO[List[AssessmentSession]])
def get_user_sessions(x_user_id: int = Header(...), db: DBSession = Depends(get_session)):
    """
    Get all assessment sessions for a user.
    """
    try:
        statement = select(AssessmentSession).where(AssessmentSession.user_id == x_user_id).order_by(AssessmentSession.started_at.desc())
        results = db.exec(statement).all()
        
        return DTO(
            success=True,
            message=f"Found {len(results)} sessions for user",
            data=results
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/session/{session_id}", response_model=DTO[AssessmentSession])
def get_session_by_id(session_id: str, x_user_id: int = Header(...), db: DBSession = Depends(get_session)):
    """
    Get a specific assessment session by ID. Only returns the session if it belongs to the requesting user.
    """
    try:
        statement = select(AssessmentSession).where(
            AssessmentSession.id == session_id,
            AssessmentSession.user_id == x_user_id
        )
        result = db.exec(statement).first()
        
        if not result:
            raise HTTPException(status_code=404, detail="Session not found")
            
        return DTO(
            success=True,
            message="Session found",
            data=result
        )
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    
@router.delete("/session/{session_id}", response_model=DTO[None])
def delete_session_by_id(session_id: str, x_user_id: int = Header(...), db: DBSession = Depends(get_session)):
    """
    Delete a specific assessment session by ID. Only allows deletion if it belongs to the requesting user.
    """
    try:
        statement = select(AssessmentSession).where(
            AssessmentSession.id == session_id,
            AssessmentSession.user_id == x_user_id
        )
        result = db.exec(statement).first()
        
        if not result:
            raise HTTPException(status_code=404, detail="Session not found")
        
        db.delete(result)
        db.commit()
        
        return DTO(
            success=True,
            message="Session deleted",
            data=None
        )
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    
@router.delete("/sessions", response_model=DTO[None])
def delete_all_sessions(x_user_id: int = Header(...), db: DBSession = Depends(get_session)):
    """
    Delete all assessment sessions for a user.
    """
    try:
        statement = select(AssessmentSession).where(AssessmentSession.user_id == x_user_id)
        results = db.exec(statement).all()
        
        for session in results:
            db.delete(session)
        db.commit()
        
        return DTO(
            success=True,
            message=f"Deleted {len(results)} sessions for user",
            data=None
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e)) 