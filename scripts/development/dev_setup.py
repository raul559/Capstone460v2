"""Prepare the API and mobile app for local development (used by start_app.py).

Path: scripts/development/dev_setup.py

Each step is skipped when nothing changed, and stops with a clear message
when something is missing.
"""

import hashlib
import json
import os
import shutil
import subprocess
import sys
import venv
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parents[2]
API_DIR = REPO_ROOT / "services" / "api"
MOBILE_DIR = REPO_ROOT / "apps" / "mobile"
INTELLIGENCE_DIR = REPO_ROOT / "intelligence"
VENV_DIR = API_DIR / ".venv"
SUPPORTED_PYTHON = ((3, 12), (3, 13))
DB_CHECK_TIMEOUT_SECONDS = 30

# Runs inside the venv so it reads the API's own settings. The 10 s connect
# timeout keeps an unreachable host from hanging. Only the error type and its
# first line are printed; they never include the connection password.
DATABASE_CHECK = """
from sqlalchemy import create_engine, text
from app.core.config import get_settings
url = get_settings().sqlalchemy_url
if not url:
    raise SystemExit("DATABASE_URL is not set in services/api/.env")
engine = create_engine(url, connect_args={"connect_timeout": 10})
try:
    with engine.connect() as connection:
        role = connection.execute(text("select current_user")).scalar()
except Exception as error:
    first_line = str(error).splitlines()[0][:200] if str(error) else ""
    raise SystemExit(f"{type(error).__name__}: {first_line}")
print(f"Database connected as {role}")
"""


def fail(message: str) -> None:
    print(f"\n[start_app] {message}", file=sys.stderr)
    sys.exit(1)


def say(message: str) -> None:
    print(f"[start_app] {message}")


def venv_python() -> Path:
    if os.name == "nt":
        return VENV_DIR / "Scripts" / "python.exe"
    return VENV_DIR / "bin" / "python"


def node_tool(name: str) -> str:
    """Full path to npm or npx (on Windows they are .cmd files)."""
    path = shutil.which(name)
    if not path:
        fail(f"{name} not found. Install Node.js 22 or later (DEVELOPMENT.md).")
    return str(path)


def fingerprint(*paths: Path) -> str:
    digest = hashlib.sha256()
    for path in paths:
        digest.update(path.read_bytes())
    return digest.hexdigest()


def is_current(stamp: Path, value: str) -> bool:
    return stamp.exists() and stamp.read_text() == value


def ensure_api_environment(with_model: bool) -> None:
    """with_model adds TensorFlow (about 500 MB) so the API can run analyses."""
    if not venv_python().exists():
        if sys.version_info[:2] not in SUPPORTED_PYTHON:
            found = sys.version.split()[0]
            fail(f"Python {found} found; use 3.12 or 3.13 (TensorFlow limit).")
        say(f"Creating {VENV_DIR.relative_to(REPO_ROOT)}")
        venv.create(VENV_DIR, with_pip=True)

    stamp = VENV_DIR / ".skinai-install-stamp"
    extras = "[inference]" if with_model else ""
    current = fingerprint(
        API_DIR / "pyproject.toml", INTELLIGENCE_DIR / "pyproject.toml"
    )
    current += extras
    if is_current(stamp, current):
        return
    say("API dependencies changed; installing (first run takes a few minutes)")
    install = [str(venv_python()), "-m", "pip", "install", "-q"]
    install += ["-e", f"{INTELLIGENCE_DIR}{extras}", "-e", f"{API_DIR}[dev]"]
    if subprocess.run(install, check=False, cwd=API_DIR).returncode != 0:
        fail("pip install failed; see the output above.")
    stamp.write_text(current)


def ensure_model_file() -> None:
    """Stop with the download command when the pinned model file is missing."""
    manifest = json.loads((REPO_ROOT / "models" / "manifest.json").read_text())
    artifact = manifest["artifact"]
    if (REPO_ROOT / artifact["local_path"]).exists():
        return
    fail(
        "The model file is missing. Download it (217 MB), then run again:\n"
        f"  gh release download {artifact['release_tag']} -D models/artifacts\n"
        f"  or: {artifact['download_url']}"
    )


def ensure_mobile_environment() -> None:
    if not (MOBILE_DIR / ".env").exists():
        fail("apps/mobile/.env is missing. Copy apps/mobile/.env.example.")
    stamp = MOBILE_DIR / "node_modules" / ".skinai-install-stamp"
    current = fingerprint(MOBILE_DIR / "package-lock.json")
    if is_current(stamp, current):
        return
    say("App dependencies changed; running npm ci (takes a few minutes)")
    if subprocess.run([node_tool("npm"), "ci"], check=False, cwd=MOBILE_DIR).returncode:
        fail("npm ci failed; see the output above.")
    stamp.write_text(current)


def check_database() -> None:
    if not (API_DIR / ".env").exists():
        fail("services/api/.env is missing. Copy .env.example (DEVELOPMENT.md).")
    check = [str(venv_python()), "-c", DATABASE_CHECK]
    try:
        result = subprocess.run(
            check, check=False, cwd=API_DIR, timeout=DB_CHECK_TIMEOUT_SECONDS
        )
    except subprocess.TimeoutExpired:
        fail("Database check timed out. Is the host in DATABASE_URL reachable?")
    if result.returncode != 0:
        fail(
            "Database connection failed. Check DATABASE_URL in services/api/.env, "
            "and wake the Supabase project if it is paused (open its dashboard)."
        )
