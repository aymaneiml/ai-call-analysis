
from app.core.config import settings
import assemblyai as aai

#configure AssembyAI
aai.settings.api_key = settings.ASSEMBLYAI_API_KEY

#create the transcription client
transcriber = aai.Transcriber()

def transcribe_audio(audio_url:str):
    """
    Transcribe an audio and identify speakers.
    The audio_url can be a publicly accessible URL.
    """
    config = aai.TranscriptionConfig(
        speaker_labels=True
    )

    transcript = transcriber.transcribe(
        audio_url,
        config=config
    )

    if transcript.status == aai.TranscriptStatus.error:
        raise RuntimeError(
            f"AssemblyAI transcription failed: {transcript.error}"
        )
    
    return transcript