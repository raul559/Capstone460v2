"""The migration history is one straight line, starting from the baseline."""

from pathlib import Path

from alembic.config import Config
from alembic.script import ScriptDirectory

API_ROOT = Path(__file__).resolve().parents[2]


def test_migrations_have_a_single_head_rooted_at_the_baseline():
    scripts = ScriptDirectory.from_config(Config(API_ROOT / "alembic.ini"))

    assert len(scripts.get_heads()) == 1
    bases = scripts.get_bases()
    assert bases == ["0001_baseline"]
