"""Live database checks. Skipped unless DATABASE_URL is set (services/api/.env).

CI has no database secrets, so these run only on a developer machine pointed at
the Supabase dev project. They read only; nothing is written.
"""

import uuid

import pytest
from sqlalchemy import text
from sqlalchemy.orm import Session

from app.core.config import get_settings
from app.db.session import get_engine
from app.repositories import data_inventory_repository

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


def test_data_inventory_counts_run_as_the_api_role() -> None:
    unknown_user = uuid.uuid4()
    with Session(get_engine()) as session:
        counts = data_inventory_repository.count_analyses(session, unknown_user)

    assert (counts.total, counts.photos_stored, counts.questionnaires) == (0, 0, 0)
