"""Download the model file that models/manifest.json pins, and check it.

Usage (from the repo root): python scripts/models/download_model_artifact.py
Used by services/api/Dockerfile; also works on a developer's computer. Skips
the download when a matching file is already there. Exit code 1 if the
downloaded file does not match the manifest's SHA-256 (it is then deleted).
"""

import json
import shutil
import sys
import urllib.request

from verify_model_artifact import MANIFEST_PATH, REPO_ROOT, sha256_of

DOWNLOAD_TIMEOUT_SECONDS = 120


def main() -> int:
    artifact = json.loads(MANIFEST_PATH.read_text(encoding="utf-8"))["artifact"]
    path = REPO_ROOT / artifact["local_path"]
    if path.is_file() and sha256_of(path) == artifact["sha256"]:
        print(f"OK: {artifact['file_name']} is already here")
        return 0

    path.parent.mkdir(parents=True, exist_ok=True)
    partial = path.with_name(path.name + ".part")
    print(f"Downloading {artifact['file_name']} ({artifact['size_bytes']:,} bytes)")
    # A fixed https URL from the manifest, not user input.
    request = urllib.request.urlopen(  # noqa: S310
        artifact["download_url"], timeout=DOWNLOAD_TIMEOUT_SECONDS
    )
    with request as response, partial.open("wb") as handle:
        shutil.copyfileobj(response, handle)

    actual = sha256_of(partial)
    if actual != artifact["sha256"]:
        partial.unlink()
        print(f"Checksum mismatch for {artifact['file_name']}: got {actual}")
        return 1
    partial.replace(path)
    print(f"OK: {artifact['file_name']} matches the manifest")
    return 0


if __name__ == "__main__":
    sys.exit(main())
