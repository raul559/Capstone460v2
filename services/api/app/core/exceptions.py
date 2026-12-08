from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse


class AppError(Exception):
    """Base for errors that map to one structured, user-safe API response."""

    status_code = 500
    code = "internal_error"
    message = "Something went wrong."


class AuthenticationError(AppError):
    status_code = 401
    code = "unauthorized"
    message = "Sign in again to continue."


class ServiceUnavailableError(AppError):
    status_code = 503
    code = "service_unavailable"
    message = "This service is temporarily unavailable. Please try again."


class ModelUnavailableError(ServiceUnavailableError):
    # The model is not loaded (not installed or not downloaded): analyses
    # cannot run, and nothing is saved or guessed.
    code = "model_unavailable"
    message = "Photo analysis is temporarily unavailable. Please try again later."


class AssistantUnavailableError(ServiceUnavailableError):
    # Not configured, or the provider failed or timed out. The saved result is
    # unaffected; only the explanation is missing.
    code = "assistant_unavailable"
    message = "The SkinAI assistant is temporarily unavailable. Please try again soon."


class AnalysisNotFoundError(AppError):
    # Also used for another user's analysis: 404, not 403, so the response
    # never confirms that someone else's record exists.
    status_code = 404
    code = "analysis_not_found"
    message = "That analysis was not found."


class ImageNotFoundError(AppError):
    # The analysis is the caller's, but no photo was kept (e.g. a rejected image).
    status_code = 404
    code = "image_not_found"
    message = "This analysis has no stored photo."


class InvalidCursorError(AppError):
    status_code = 400
    code = "invalid_cursor"
    message = "That page link is no longer valid. Reload the list."


class ImageTooLargeError(AppError):
    status_code = 413
    code = "image_too_large"
    message = "The photo is larger than 10 MB. Choose a smaller photo."


class UnsupportedImageTypeError(AppError):
    status_code = 415
    code = "unsupported_image_type"
    message = "Upload a JPG or PNG photo."


class InvalidImageError(AppError):
    # Undecodable, or outside the size range the analysis can use.
    status_code = 422
    code = "invalid_image"
    message = "This photo could not be used. Take or choose another photo."


def error_body(code: str, message: str) -> dict[str, dict[str, str]]:
    return {"error": {"code": code, "message": message}}


def register_exception_handlers(app: FastAPI) -> None:
    """One error format for every AppError; no internal details reach the client."""

    @app.exception_handler(AppError)
    async def handle_app_error(_request: Request, error: AppError) -> JSONResponse:
        headers = (
            {"WWW-Authenticate": "Bearer"}
            if isinstance(error, AuthenticationError)
            else None
        )
        return JSONResponse(
            status_code=error.status_code,
            content=error_body(error.code, error.message),
            headers=headers,
        )

    @app.exception_handler(RequestValidationError)
    async def handle_validation_error(
        _request: Request, error: RequestValidationError
    ) -> JSONResponse:
        # Field names only: the default body echoes submitted values back.
        fields = sorted(
            {".".join(str(part) for part in e["loc"][1:]) for e in error.errors()}
        )
        message = "Check these fields: " + ", ".join(f for f in fields if f)
        return JSONResponse(
            status_code=422, content=error_body("validation_error", message)
        )
