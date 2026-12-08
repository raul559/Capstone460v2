"""Gemini adapter: the only code that calls the Gemini API (ADR 0003).

Uses the REST generateContent endpoint through httpx, already a dependency,
instead of an SDK. The key is server-only and never appears in errors or logs.
"""

import httpx2 as httpx

from app.integrations.assistant.assistant_model import (
    AssistantBlockedError,
    AssistantModelError,
    ModelTurn,
)

GEMINI_BASE_URL = "https://generativelanguage.googleapis.com/v1beta"
# Low temperature: explanations should be steady and plain, not creative.
TEMPERATURE = 0.3
MAX_OUTPUT_TOKENS = 700
_BLOCKED_REASONS = {"SAFETY", "BLOCKLIST", "PROHIBITED_CONTENT", "SPII", "RECITATION"}


class GeminiAssistantModel:
    provider = "gemini"

    def __init__(
        self,
        api_key: str,
        model: str,
        timeout_seconds: float,
        client: httpx.Client | None = None,
    ) -> None:
        self.model = model
        self._client = client or httpx.Client(timeout=timeout_seconds)
        self._headers = {"x-goog-api-key": api_key}

    def generate(self, system_instruction: str, turns: list[ModelTurn]) -> str:
        body = {
            "systemInstruction": {"parts": [{"text": system_instruction}]},
            "contents": [
                {"role": turn.role, "parts": [{"text": turn.text}]} for turn in turns
            ],
            "generationConfig": {
                "temperature": TEMPERATURE,
                "maxOutputTokens": MAX_OUTPUT_TOKENS,
            },
        }
        try:
            response = self._client.post(
                f"{GEMINI_BASE_URL}/models/{self.model}:generateContent",
                json=body,
                headers=self._headers,
            )
        except httpx.HTTPError as error:
            raise AssistantModelError(type(error).__name__) from None
        if response.status_code != httpx.codes.OK:
            # Status only: the body can echo the request.
            raise AssistantModelError(f"HTTP {response.status_code}")
        return _reply_text(response.json())


def _reply_text(payload: dict) -> str:
    if payload.get("promptFeedback", {}).get("blockReason"):
        raise AssistantBlockedError
    candidates = payload.get("candidates") or []
    if not candidates:
        raise AssistantModelError("no candidates")
    candidate = candidates[0]
    if candidate.get("finishReason") in _BLOCKED_REASONS:
        raise AssistantBlockedError
    parts = candidate.get("content", {}).get("parts", [])
    text = "".join(part.get("text", "") for part in parts).strip()
    if not text:
        raise AssistantModelError("empty reply")
    return text
