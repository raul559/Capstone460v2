"""Baseline: the schema created by sql/0001-0004, before Alembic existed.

This revision changes nothing. It marks the starting point so that later
revisions have a parent:

- Existing databases (the Supabase dev project) already ran those files, so
  they are recorded with `alembic stamp 0001_baseline`.
- A new database runs sql/0001-0004 in order as the Supabase admin (they create
  roles, which the migrator cannot do), then is stamped the same way.

Every schema change after this is a normal revision. Do not edit the SQL files.

Revision ID: 0001_baseline
Revises:
Create Date: 2026-12-03
"""

from collections.abc import Sequence

revision: str = "0001_baseline"
down_revision: str | None = None
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    pass


def downgrade() -> None:
    pass
