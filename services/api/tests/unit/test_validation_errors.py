from fastapi import FastAPI
from fastapi.testclient import TestClient
from pydantic import BaseModel

from app.core.exceptions import register_exception_handlers


class Payload(BaseModel):
    first_name: str
    age: int


def make_client() -> TestClient:
    app = FastAPI()
    register_exception_handlers(app)

    @app.post("/echo")
    def echo(payload: Payload) -> Payload:
        return payload

    return TestClient(app)


def test_validation_errors_use_the_structured_body_without_values() -> None:
    response = make_client().post("/echo", json={"age": "secret-value"})
    assert response.status_code == 422
    error = response.json()["error"]
    assert error["code"] == "validation_error"
    assert "age" in error["message"]
    assert "first_name" in error["message"]
    assert "secret-value" not in response.text
