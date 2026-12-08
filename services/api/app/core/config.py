from functools import lru_cache

from pydantic import SecretStr
from pydantic_settings import BaseSettings, SettingsConfigDict

# SQLAlchemy picks a driver from the URL scheme; the project uses psycopg 3.
_POSTGRES_SCHEMES = ("postgresql://", "postgres://")
_PSYCOPG_SCHEME = "postgresql+psycopg://"


def _to_psycopg_url(secret: SecretStr | None) -> str | None:
    """Point a plain postgresql:// URL at SQLAlchemy's psycopg 3 driver."""
    if secret is None:
        return None
    url = secret.get_secret_value()
    for scheme in _POSTGRES_SCHEMES:
        if url.startswith(scheme):
            return _PSYCOPG_SCHEME + url.removeprefix(scheme)
    return url


class Settings(BaseSettings):
    """Typed settings, read once from the environment and services/api/.env."""

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    # Secret: never logged or returned. None when persistence is not configured.
    database_url: SecretStr | None = None
    # Secret: the schema-owner login used only by Alembic, never by the running API.
    migration_database_url: SecretStr | None = None
    supabase_url: str | None = None
    jwt_audience: str = "authenticated"
    # Secret, server-only (ADR 0002). None until image storage is configured.
    supabase_service_role_key: SecretStr | None = None
    supabase_storage_bucket: str = "lesion-images"
    signed_url_ttl_seconds: int = 600
    # Comma-separated browser origins allowed to call the API (the Expo web preview).
    cors_origins: str = "http://localhost:8081"
    # Load the pinned model at startup. Set LOAD_MODEL=false for a faster start
    # when not working on analyses; POST /analyses then answers 503.
    load_model: bool = True
    # Secret, server-only (ADR 0003). None: the assistant answers 503.
    gemini_api_key: SecretStr | None = None
    # Change in .env when Google retires or replaces the model.
    gemini_model: str = "gemini-3.8-flash"
    assistant_timeout_seconds: float = 20.0

    @property
    def sqlalchemy_url(self) -> str | None:
        return _to_psycopg_url(self.database_url)

    @property
    def migration_sqlalchemy_url(self) -> str | None:
        return _to_psycopg_url(self.migration_database_url)

    @property
    def auth_issuer(self) -> str | None:
        """Supabase Auth issuer, the `iss` claim in its access tokens."""
        return f"{self.supabase_url.rstrip('/')}/auth/v1" if self.supabase_url else None

    @property
    def cors_origin_list(self) -> list[str]:
        return [
            origin.strip() for origin in self.cors_origins.split(",") if origin.strip()
        ]


@lru_cache
def get_settings() -> Settings:
    return Settings()
