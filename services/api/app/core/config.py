from functools import lru_cache

from pydantic import SecretStr
from pydantic_settings import BaseSettings, SettingsConfigDict

# SQLAlchemy picks a driver from the URL scheme; the project uses psycopg 3.
_POSTGRES_SCHEMES = ("postgresql://", "postgres://")
_PSYCOPG_SCHEME = "postgresql+psycopg://"


class Settings(BaseSettings):
    """Typed settings, read once from the environment and services/api/.env."""

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    # Secret: never logged or returned. None when persistence is not configured.
    database_url: SecretStr | None = None
    supabase_url: str | None = None
    jwt_audience: str = "authenticated"
    # Comma-separated browser origins allowed to call the API (the Expo web preview).
    cors_origins: str = "http://localhost:8081"

    @property
    def sqlalchemy_url(self) -> str | None:
        if self.database_url is None:
            return None
        url = self.database_url.get_secret_value()
        for scheme in _POSTGRES_SCHEMES:
            if url.startswith(scheme):
                return _PSYCOPG_SCHEME + url.removeprefix(scheme)
        return url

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
