
from pathlib import Path
from uuid import uuid4
from app.models.transcription import Transcription
from fastapi import (
    APIRouter,
    Depends,
    UploadFile,
    File,
    Form,
    HTTPException,
    status
)

from sqlalchemy.orm import Session, selectinload

from app.db.session import get_db

from app.models.user import User
from app.models.call import Call, CallStatus

from app.services.r2_service import upload_audio_fileobj
from app.tasks.call_tasks import process_call


router = APIRouter(
    prefix="/api/calls",
    tags=["Calls"]
)


ALLOWED_AUDIO_TYPES = {
    "audio/mpeg",
    "audio/mp3",
    "audio/wav",
    "audio/x-wav",
    "audio/mp4",
    "audio/m4a",
    "audio/ogg",
    "audio/webm",
    "audio/flac"
}


@router.post("/upload", status_code=status.HTTP_202_ACCEPTED)
def upload_call(
    user_id: int = Form(...),
    file: UploadFile = File(...),
    db: Session = Depends(get_db)
):

    # Check user
    user = db.query(User).filter(
        User.id == user_id,
        User.is_active == True
    ).first()

    if not user:
        raise HTTPException(
            status_code=404,
            detail="User not found or inactive"
        )

    # Check audio format
    if file.content_type not in ALLOWED_AUDIO_TYPES:
        raise HTTPException(
            status_code=400,
            detail="Unsupported audio format"
        )

    original_filename = Path(
        file.filename or "audio"
    ).name

    extension = Path(original_filename).suffix

    storage_key = (
        f"calls/{user_id}/{uuid4().hex}{extension}"
    )

    try:
        # Upload to Cloudflare R2
        upload_audio_fileobj(
            file.file,
            storage_key,
            file.content_type
        )

        # Create database record
        call = Call(
            user_id=user_id,
            original_filename=original_filename,
            storage_key=storage_key,
            content_type=file.content_type,
            status=CallStatus.PENDING
        )

        db.add(call)
        db.commit()
        db.refresh(call)

        # Launch asynchronous processing
        try:
            process_call.delay(call.id)

        except Exception as error:
            call.status = CallStatus.FAILED
            db.commit()

            raise HTTPException(
                status_code=503,
                detail="Unable to launch background processing"
            ) from error

        return {
            "message": "Audio uploaded successfully",
            "call_id": call.id,
            "status": call.status.value,
            "filename": call.original_filename
        }

    except HTTPException:
        raise

    except Exception as error:
        db.rollback()

        raise HTTPException(
            status_code=500,
            detail=f"Audio upload failed: {str(error)}"
        ) from error

    finally:
        file.file.close()


@router.get("/")
def get_calls(
    db: Session = Depends(get_db)
):

    calls = db.query(Call).order_by(
        Call.created_at.desc()
    ).all()

    return calls


@router.get("/{call_id}")
def get_call(
    call_id: int,
    db: Session = Depends(get_db)
):

    call = db.query(Call).options(
        selectinload(Call.transcription)
        .selectinload(Transcription.segments),
        selectinload(Call.speakers),
        selectinload(Call.analysis)
    ).filter(
        Call.id == call_id
    ).first()

    if not call:
        raise HTTPException(
            status_code=404,
            detail="Call not found"
        )

    return {
        "id": call.id,
        "filename": call.original_filename,
        "status": call.status.value,
        "duration_seconds": call.duration_seconds,
        "language": call.language,
        "created_at": call.created_at,

        "transcription": (
            {
                "full_text": call.transcription.full_text,
                "language": call.transcription.language,
                "provider": call.transcription.provider,
                "segments": [
                    {
                        "start_time": segment.start_time,
                        "end_time": segment.end_time,
                        "text": segment.text,
                        "speaker_id": segment.speaker_id
                    }
                    for segment in call.transcription.segments
                ]
            }
            if call.transcription else None
        ),

        "speakers": [
            {
                "id": speaker.id,
                "label": speaker.speaker_label,
                "display_name": speaker.display_name
            }
            for speaker in call.speakers
        ],

        "analysis": (
            {
                "summary": call.analysis.summary,
                "sentiment": call.analysis.sentiment,
                "sentiment_score": call.analysis.sentiment_score,
                "key_topics": call.analysis.key_topics,
                "action_items": call.analysis.action_items
            }
            if call.analysis else None
        )
    }
