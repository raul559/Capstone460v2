"""Stand-in for the Gemini adapter: records its input, replies with fixed text."""

from app.integrations.assistant.assistant_model import ModelTurn


class FakeAssistantModel:
    provider = "fake"
    model = "fake-llm"

    def __init__(
        self, reply: str = "Here is an explanation.", error: Exception | None = None
    ) -> None:
        self.reply = reply
        self.error = error
        self.system_instruction: str | None = None
        self.turns: list[ModelTurn] = []

    def generate(self, system_instruction: str, turns: list[ModelTurn]) -> str:
        self.system_instruction = system_instruction
        self.turns = turns
        if self.error is not None:
            raise self.error
        return self.reply
