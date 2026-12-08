"""Gemini adapter against a mocked HTTP transport: request shape and reply parsing."""

import json

import httpx2 as httpx
import pytest

from app.integrations.assistant.assistant_model import (
    AssistantBlockedError,
    AssistantModelError,
    ModelTurn,
)
from app.integrations.assistant.gemini import GeminiAssistantModel

KEY = "test-key-never-logged"
TURNS = [
    ModelTurn("user", "Hi"),
    ModelTurn("model", "Hello"),
    ModelTurn("user", "What is a mole?"),
]


def adapter(handler) -> GeminiAssistantModel:
    client = httpx.Client(transport=httpx.MockTransport(handler))
    return GeminiAssistantModel(KEY, "gemini-test", 5.0, client=client)


def reply_with(payload: dict, status: int = 200):
    return lambda _request: httpx.Response(status, json=payload)


def test_sends_the_system_rules_conversation_and_key_header() -> None:
    seen: dict = {}

    def handler(request: httpx.Request) -> httpx.Response:
        seen["url"] = str(request.url)
        seen["key"] = request.headers["x-goog-api-key"]
        seen["body"] = json.loads(request.content)
        return httpx.Response(
            200,
            json={"candidates": [{"content": {"parts": [{"text": "A mole is..."}]}}]},
        )

    text = adapter(handler).generate("RULES", TURNS)

    assert text == "A mole is..."
    assert seen["url"].endswith("/v1beta/models/gemini-test:generateContent")
    assert "key=" not in seen["url"]  # the key goes in a header, never the URL
    assert seen["key"] == KEY
    assert seen["body"]["systemInstruction"] == {"parts": [{"text": "RULES"}]}
    assert [c["role"] for c in seen["body"]["contents"]] == ["user", "model", "user"]
    config = seen["body"]["generationConfig"]
    # Thinking shares the output limit; too small a limit cuts answers off.
    assert config["maxOutputTokens"] >= 2048
    assert config["thinkingConfig"] == {"thinkingLevel": "low"}


def test_joins_multi_part_replies() -> None:
    payload = {
        "candidates": [{"content": {"parts": [{"text": "One. "}, {"text": "Two."}]}}]
    }

    assert adapter(reply_with(payload)).generate("R", TURNS) == "One. Two."


@pytest.mark.parametrize(
    "payload",
    [
        {"promptFeedback": {"blockReason": "SAFETY"}},
        {"candidates": [{"finishReason": "SAFETY", "content": {"parts": []}}]},
    ],
)
def test_a_safety_block_is_reported_as_declined(payload: dict) -> None:
    with pytest.raises(AssistantBlockedError):
        adapter(reply_with(payload)).generate("R", TURNS)


@pytest.mark.parametrize(
    ("payload", "status"),
    [
        ({"error": {"message": f"bad key {KEY}"}}, 403),
        ({"candidates": []}, 200),
        ({"candidates": [{"content": {"parts": [{"text": "  "}]}}]}, 200),
    ],
)
def test_failures_raise_without_echoing_the_key(payload: dict, status: int) -> None:
    with pytest.raises(AssistantModelError) as caught:
        adapter(reply_with(payload, status)).generate("R", TURNS)

    assert KEY not in str(caught.value)


def test_network_errors_become_model_errors() -> None:
    def handler(request: httpx.Request) -> httpx.Response:
        raise httpx.ConnectTimeout("timed out", request=request)

    with pytest.raises(AssistantModelError):
        adapter(handler).generate("R", TURNS)
