
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, HttpUrl

from app.services.assemblyai_service import transcribe_audio

router = APIRouter(
    prefix="/api/test/assemblyai",
    tags=["Tests - AssemblyAI"]
)


class AudioRequest(BaseModel):
    audio_url: HttpUrl


@router.post("/transcribe")
def test_transcription(data: AudioRequest):
    try:
        transcript = transcribe_audio(str(data.audio_url))

        return {
            "status": "success",
            "transcript_id": transcript.id,
            "text": transcript.text,
            "language": transcript.language_code,
            "utterances": [
                {
                    "speaker": item.speaker,
                    "text": item.text,
                    "start": item.start,
                    "end": item.end
                }
                for item in (transcript.utterances or [])
            ]
        }

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=str(error)
        ) from error
