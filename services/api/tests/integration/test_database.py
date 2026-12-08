"""Live database checks. Skipped unless DATABASE_URL is set (services/api/.env).

CI has no database secrets, so these run only on a developer machine pointed at
the Supabase dev project. They read only; nothing is written.
"""

import pytest
from sqlalchemy import text

from app.core.config import get_settings
from app.db.session import get_engine

pytestmark = pytest.mark.skipif(
    get_settings().database_url is None, reason="DATABASE_URL is not configured"
)


def test_connects_as_the_least_privileged_api_role() -> None:
    with get_engine().connect() as connection:
        role = connection.execute(text("select current_user")).scalar_one()

    assert role == "skinai_api"


def test_api_role_can_read_its_tables() -> None:
    with get_engine().connect() as connection:
        count = connection.execute(text("select count(*) from app.users")).scalar_one()

    assert count >= 0
