
import logging

from sqlalchemy.orm import Session

from app.tasks.celery_app import celery_app
from app.db.session import SessionLocal

from app.models.call import Call, CallStatus
from app.models.transcription import Transcription
from app.models.transcription_segment import TranscriptionSegment
from app.models.speaker import Speaker
from app.models.call_analysis import CallAnalysis

from app.services.r2_service import generate_download_url
from app.services.assemblyai_service import transcribe_audio
from app.services.gemini_service import analyze_transcription


logger = logging.getLogger(__name__)


@celery_app.task(
    name="process_call",
    bind=True,
    max_retries=2
)
def process_call(self, call_id: int):

    db: Session = SessionLocal()

    try:
        # 1. Retrieve the call
        call = db.query(Call).filter(
            Call.id == call_id
        ).first()

        if not call:
            raise ValueError(f"Call {call_id} not found")

        call.status = CallStatus.PROCESSING
        db.commit()

        # 2. Generate temporary audio URL
        audio_url = generate_download_url(
            call.storage_key,
            expiration=7200
        )

        # 3. Transcribe audio with AssemblyAI
        transcript_result = transcribe_audio(audio_url)

        if not transcript_result.text:
            raise RuntimeError("AssemblyAI returned an empty transcription")

        # 4. Save transcription
        transcription = Transcription(
            call_id=call.id,
            full_text=transcript_result.text,
            language=transcript_result.language_code,
            provider="AssemblyAI"
        )

        db.add(transcription)
        db.flush()

        # 5. Save speakers and segments
        speaker_map = {}

        for utterance in (transcript_result.utterances or []):

            speaker_label = utterance.speaker
            speaker_id = None

            if speaker_label is not None:

                if speaker_label not in speaker_map:

                    speaker = Speaker(
                        call_id=call.id,
                        speaker_label=str(speaker_label)
                    )

                    db.add(speaker)
                    db.flush()

                    speaker_map[speaker_label] = speaker.id

                speaker_id = speaker_map[speaker_label]

            segment = TranscriptionSegment(
                transcription_id=transcription.id,
                speaker_id=speaker_id,
                start_time=utterance.start / 1000,
                end_time=utterance.end / 1000,
                text=utterance.text
            )

            db.add(segment)

        # 6. Save audio metadata
        if transcript_result.audio_duration is not None:
            call.duration_seconds = round(
                transcript_result.audio_duration
            )

        call.language = transcript_result.language_code

        db.commit()

        # 7. Analyze transcription with Gemini
        analysis_result = analyze_transcription(
            transcript_result.text
        )

        # 8. Save analysis
        analysis = CallAnalysis(
            call_id=call.id,
            summary=analysis_result.get("summary"),
            sentiment=analysis_result.get("sentiment"),
            sentiment_score=analysis_result.get("sentiment_score"),
            key_topics=analysis_result.get("key_topics"),
            action_items=analysis_result.get("action_items")
        )

        db.add(analysis)

        # 9. Mark call as completed
        call.status = CallStatus.COMPLETED

        db.commit()

        return {
            "call_id": call.id,
            "status": "COMPLETED"
        }

    except Exception as error:

        db.rollback()

        logger.exception(
            "Processing failed for call %s",
            call_id
        )

        call = db.query(Call).filter(
            Call.id == call_id
        ).first()

        if call:
            call.status = CallStatus.FAILED
            db.commit()

        raise

    finally:
        db.close()
