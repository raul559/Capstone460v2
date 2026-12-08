from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.routes import analyses, health, me, privacy
from app.core.config import get_settings
from app.core.exceptions import register_exception_handlers

app = FastAPI(title="SkinAI API")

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
