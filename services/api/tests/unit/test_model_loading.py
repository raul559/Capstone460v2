"""Startup model loading: every outcome leaves the API running and honest."""

import logging
from unittest.mock import MagicMock

import pytest
from fastapi.testclient import TestClient

from app import main
from app.core.config import Settings
from app.services import model_loading
from app.services.model_loading import load_predictor_at_startup
from intelligence.ml import ModelArtifactError


def settings(load_model: bool = True) -> Settings:
    return Settings(load_model=load_model, _env_file=None)


def test_switched_off_never_touches_the_model(monkeypatch: pytest.MonkeyPatch) -> None:
    loader = MagicMock()
    monkeypatch.setattr(model_loading, "load_predictor", loader)
    assert load_predictor_at_startup(settings(load_model=False)) is None
    loader.assert_not_called()


@pytest.mark.parametrize(
    "error",
    [
        ModelArtifactError("Keras/TensorFlow is not installed"),
        OSError("unreadable model file"),
        ValueError("not a Keras file"),
    ],
)
def test_unusable_model_is_logged_and_gives_none(
    monkeypatch: pytest.MonkeyPatch, caplog: pytest.LogCaptureFixture, error: Exception
) -> None:
    monkeypatch.setattr(model_loading, "load_predictor", MagicMock(side_effect=error))
    with caplog.at_level(logging.WARNING, logger=model_loading.__name__):
        assert load_predictor_at_startup(settings()) is None
    assert type(error).__name__ in caplog.text
    assert "503 model_unavailable" in caplog.text


def test_loaded_model_is_returned(monkeypatch: pytest.MonkeyPatch) -> None:
    predictor = MagicMock(model_version="resnet50-v4")
    loader = MagicMock(return_value=predictor)
    monkeypatch.setattr(model_loading, "load_predictor", loader)
    assert load_predictor_at_startup(settings()) is predictor


def test_unexpected_error_stops_startup(monkeypatch: pytest.MonkeyPatch) -> None:
    # A bug is not "model unavailable": it must fail loudly, not hide behind 503.
    boom = MagicMock(side_effect=RuntimeError("bug"))
    monkeypatch.setattr(model_loading, "load_predictor", boom)
    with pytest.raises(RuntimeError):
        load_predictor_at_startup(settings())


def test_lifespan_stores_the_predictor_for_requests(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    predictor = MagicMock(model_version="resnet50-v4")
    monkeypatch.setattr(main, "load_predictor_at_startup", lambda _: predictor)
    # Entering the client runs the lifespan, as uvicorn does at startup.
    with TestClient(main.app):
        assert main.app.state.predictor is predictor
