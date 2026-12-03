"""Check that the local model file is the one models/manifest.json pins.

Usage (from the repo root): python scripts/models/verify_model_artifact.py
Exit code 0 if the file exists and its SHA-256 matches, 1 otherwise.
"""

import hashlib
import json
import sys
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parents[2]
MANIFEST_PATH = REPO_ROOT / "models" / "manifest.json"
CHUNK_BYTES = 1024 * 1024


def sha256_of(path: Path) -> str:
    digest = hashlib.sha256()
    with path.open("rb") as handle:
        for chunk in iter(lambda: handle.read(CHUNK_BYTES), b""):
            digest.update(chunk)
    return digest.hexdigest()


def main() -> int:
    artifact = json.loads(MANIFEST_PATH.read_text(encoding="utf-8"))["artifact"]
    path = REPO_ROOT / artifact["local_path"]
    if not path.is_file():
        print(f"Missing: {artifact['local_path']} (see models/README.md)")
        return 1
    actual = sha256_of(path)
    if actual != artifact["sha256"]:
        print(f"Checksum mismatch for {artifact['local_path']}: got {actual}")
        return 1
    print(f"OK: {artifact['file_name']} matches the manifest")
    return 0


if __name__ == "__main__":
    sys.exit(main())
