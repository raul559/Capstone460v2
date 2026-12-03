from fastapi import FastAPI, Request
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


class AnalysisNotFoundError(AppError):
    # Also used for another user's analysis: 404, not 403, so the response
    # never confirms that someone else's record exists.
    status_code = 404
    code = "analysis_not_found"
    message = "That analysis was not found."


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
