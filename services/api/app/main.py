from collections.abc import AsyncIterator
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.routes import analyses, assistant, health, me, privacy
from app.core.config import get_settings
from app.core.exceptions import register_exception_handlers
from app.services.model_loading import load_predictor_at_startup


@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncIterator[None]:
    # Loaded once and shared by every request; get_predictor reads it and
    # answers 503 model_unavailable while it is None.
    app.state.predictor = load_predictor_at_startup(get_settings())
    yield


app = FastAPI(title="SkinAI API", lifespan=lifespan)

# Only the Expo web preview needs CORS; native apps do not send an Origin header.
app.add_middleware(
    CORSMiddleware,
    allow_origins=get_settings().cors_origin_list,
    allow_methods=["GET", "POST", "PUT", "DELETE"],
    allow_headers=["Authorization", "Content-Type", "Idempotency-Key"],
)
register_exception_handlers(app)

app.include_router(health.router, prefix="/api/v2")
app.include_router(me.router, prefix="/api/v2")
app.include_router(privacy.router, prefix="/api/v2")
app.include_router(analyses.router, prefix="/api/v2")
app.include_router(assistant.router, prefix="/api/v2")
