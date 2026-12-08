"""Start the whole SkinAI V2 app for local development: API and mobile app.

Path: scripts/development/start_app.py

Run from anywhere with Python 3.12 or 3.13:

    python scripts/development/start_app.py           # Expo menu: w, a, i, or QR
    python scripts/development/start_app.py --web     # opens the web preview
    python scripts/development/start_app.py --phone   # app on a phone on Wi-Fi
    python scripts/development/start_app.py --api-only
    add --model to install TensorFlow so the API can run real analyses

Installs what changed (dev_setup.py), checks the database, starts the API in
the background, waits for /api/v2/health, then runs Expo in this terminal.
Ctrl+C stops both. API output goes to services/api/.venv/api-dev.log.
"""

import argparse
import contextlib
import os
import socket
import subprocess
import sys
import time
import urllib.request
from http import HTTPStatus
from typing import IO

import dev_setup as setup

PORT = 8000
STARTUP_TIMEOUT_SECONDS = 60
API_LOG = setup.VENV_DIR / "api-dev.log"


def lan_address() -> str:
    # Connecting a UDP socket sends nothing; it only picks the outgoing interface.
    with socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as probe:
        probe.connect(("192.0.2.1", 80))
        return probe.getsockname()[0]


def start_api(for_phone: bool, log: IO[str] | None) -> subprocess.Popen[bytes]:
    host = "0.0.0.0" if for_phone else "127.0.0.1"
    command = [str(setup.venv_python()), "-m", "uvicorn", "app.main:app", "--reload"]
    command += ["--host", host, "--port", str(PORT)]
    return subprocess.Popen(command, cwd=setup.API_DIR, stdout=log, stderr=log)


def wait_for_health(api: subprocess.Popen[bytes]) -> None:
    deadline = time.monotonic() + STARTUP_TIMEOUT_SECONDS
    url = f"http://127.0.0.1:{PORT}/api/v2/health"
    while time.monotonic() < deadline:
        if api.poll() is not None:
            setup.fail(f"The API stopped while starting; see {API_LOG}")
        # Refused or slow connections just mean "not up yet"; try again.
        with (
            contextlib.suppress(OSError),
            urllib.request.urlopen(url, timeout=2) as response,
        ):
            if response.status == HTTPStatus.OK:
                return
        time.sleep(1)
    setup.fail(f"The API did not answer within {STARTUP_TIMEOUT_SECONDS} s.")


def stop(process: subprocess.Popen[bytes]) -> None:
    if process.poll() is not None:
        return
    if os.name == "nt":
        # uvicorn --reload runs the server in a child process; end the whole tree.
        kill_tree = ["taskkill", "/T", "/F", "/PID", str(process.pid)]
        subprocess.run(kill_tree, check=False, capture_output=True)
    else:
        process.terminate()
    with contextlib.suppress(subprocess.TimeoutExpired):
        process.wait(timeout=10)


def run_expo(api_url: str, web: bool) -> None:
    command = [setup.node_tool("npx"), "expo", "start"]
    if web:
        command.append("--web")
    # A variable already set in the environment wins over apps/mobile/.env.
    env = {**os.environ, "EXPO_PUBLIC_API_V2_URL": api_url}
    with contextlib.suppress(KeyboardInterrupt):
        subprocess.run(command, check=False, cwd=setup.MOBILE_DIR, env=env)


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--web", action="store_true", help="open the web preview")
    parser.add_argument(
        "--phone", action="store_true", help="serve the app to a phone on the network"
    )
    parser.add_argument("--api-only", action="store_true", help="start only the API")
    parser.add_argument(
        "--model", action="store_true", help="install TensorFlow to run analyses"
    )
    parser.add_argument(
        "--skip-db-check", action="store_true", help="start even without a database"
    )
    return parser.parse_args()


def main() -> None:
    # Show progress lines right away, even when output goes to a pipe or IDE.
    sys.stdout.reconfigure(line_buffering=True)
    args = parse_args()

    setup.ensure_api_environment(with_model=args.model)
    if args.model:
        setup.ensure_model_file()
    if not args.skip_db_check:
        setup.check_database()

    address = lan_address() if args.phone else "localhost"
    api_url = f"http://{address}:{PORT}"
    if args.api_only:
        setup.say(f"API at {api_url}/api/v2/health (Ctrl+C to stop)")
        with contextlib.suppress(KeyboardInterrupt):
            start_api(args.phone, None).wait()
        return

    setup.ensure_mobile_environment()
    with API_LOG.open("w", encoding="utf-8") as log:
        api = start_api(args.phone, log)
        try:
            wait_for_health(api)
            setup.say(f"API at {api_url}/api/v2/health (log: {API_LOG})")
            run_expo(api_url, args.web)
        finally:
            stop(api)
            setup.say("Stopped the API.")


if __name__ == "__main__":
    main()
