
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

from app.services.gemini_service import analyze_transcription

router = APIRouter(
    prefix="/api/test/gemini",
    tags=["Tests - Gemini"]
)


class AnalysisRequest(BaseModel):
    transcription: str = Field(min_length=10)


@router.post("/analyze")
def test_analysis(data: AnalysisRequest):
    try:
        result = analyze_transcription(data.transcription)

        return {
            "status": "success",
            "analysis": result
        }

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=str(error)
        ) from error
