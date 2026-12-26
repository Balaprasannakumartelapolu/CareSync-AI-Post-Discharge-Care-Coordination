
from google import genai
from app.core.config import settings


class GeminiService:

    def __init__(self):
        if not settings.GEMINI_API_KEY:
            raise ValueError("Gemini API key is missing")

        self.client = genai.Client(
            api_key=settings.GEMINI_API_KEY
        )

    def generate(self, prompt: str) -> str:

        response = self.client.models.generate_content(
            model=settings.GEMINI_MODEL,
            contents=prompt
        )

        return response.text or ""


gemini_service = GeminiService
