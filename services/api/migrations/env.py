"""Alembic environment: migrations run as skinai_migrator, the schema owner.

The URL comes from MIGRATION_DATABASE_URL in the typed settings, never from
alembic.ini, and is separate from the API's least-privilege DATABASE_URL.
"""

from alembic import context
from sqlalchemy import create_engine, pool

from app.core.config import get_settings
from app.db.base import Base
from app.db.models import user, user_profile  # noqa: F401  (register the models)

# Alembic's own bookkeeping table lives in the private app schema, next to the
# tables it versions, not in public.
VERSION_TABLE_SCHEMA = "app"

target_metadata = Base.metadata


def _migration_url() -> str:
    url = get_settings().migration_sqlalchemy_url
    if url is None:
        raise RuntimeError(
            "MIGRATION_DATABASE_URL is not set. See services/api/.env.example."
        )
    return url


def run_migrations_offline() -> None:
    """Render the SQL instead of running it (alembic upgrade head --sql)."""
    context.configure(
        url=_migration_url(),
        target_metadata=target_metadata,
        literal_binds=True,
        version_table_schema=VERSION_TABLE_SCHEMA,
    )
    with context.begin_transaction():
        context.run_migrations()


def run_migrations_online() -> None:
    engine = create_engine(_migration_url(), poolclass=pool.NullPool)
    with engine.connect() as connection:
        context.configure(
            connection=connection,
            target_metadata=target_metadata,
            version_table_schema=VERSION_TABLE_SCHEMA,
            include_schemas=True,
        )
        with context.begin_transaction():
            context.run_migrations()


if context.is_offline_mode():
    run_migrations_offline()
else:
    run_migrations_online()
