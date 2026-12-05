
import json

from google import genai
from app.core.config import settings

gemini_client = genai.Client(
    api_key=settings.GEMINI_API_KEY
)


def analyze_transcription(transcription: str) -> dict:

    prompt = f"""
You are an expert AI assistant specialized in phone call analysis.

Analyze the following phone call transcription.

Return ONLY a valid JSON object with this exact structure:

{{
    "summary": "Concise summary of the conversation",
    "sentiment": "POSITIVE, NEGATIVE or NEUTRAL",
    "sentiment_score": 0.0,
    "key_topics": {{
        "topics": ["topic 1", "topic 2"]
    }},
    "action_items": {{
        "items": ["action 1", "action 2"]
    }}
}}

The sentiment_score must be between -1 and 1.

Do not invent information.
If there are no action items, return an empty array.

Transcription:
{transcription}
"""

    response = gemini_client.models.generate_content(
        model=settings.GEMINI_MODEL,
        contents=prompt
    )

    if not response.text:
        raise RuntimeError("Gemini returned an empty response")

    result = response.text.strip()

    if result.startswith("```"):
        result = result.replace("```json", "").replace("```", "").strip()

    return json.loads(result)
