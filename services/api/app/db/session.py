from collections.abc import Iterator
from functools import lru_cache

from sqlalchemy import Engine, create_engine
from sqlalchemy.orm import Session

from app.core.config import get_settings
from app.core.exceptions import ServiceUnavailableError

# Small, bounded pool: pool size times API instances must stay under Supabase's
# connection limit (DATA_MODEL.md, Scalability).
POOL_SIZE = 5
MAX_OVERFLOW = 5


@lru_cache
def get_engine() -> Engine:
    url = get_settings().sqlalchemy_url
    if url is None:
        raise ServiceUnavailableError
    return create_engine(
        url, pool_size=POOL_SIZE, max_overflow=MAX_OVERFLOW, pool_pre_ping=True
    )


def get_session() -> Iterator[Session]:
    """FastAPI dependency: one session per request, closed afterwards.

    Services own the transaction and commit; nothing commits here.
    """
    with Session(get_engine()) as session:
        yield session
