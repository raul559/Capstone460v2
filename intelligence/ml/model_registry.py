"""Reads models/manifest.json: which model V2 serves and where its file is."""

import hashlib
import json
from dataclasses import dataclass
from pathlib import Path

from intelligence.ml.exceptions import ModelArtifactError
from intelligence.ml.labels import CLASS_LABELS

REPO_ROOT = Path(__file__).resolve().parents[2]
DEFAULT_MANIFEST_PATH = REPO_ROOT / "models" / "manifest.json"
_CHUNK_BYTES = 1024 * 1024


@dataclass(frozen=True)
class ModelManifest:
    model_version: str
    artifact_path: Path
    sha256: str
    classes: tuple[str, ...]


def load_manifest(path: Path = DEFAULT_MANIFEST_PATH) -> ModelManifest:
    """Parse the manifest and refuse one whose classes differ from CLASS_LABELS."""
    raw = json.loads(path.read_text(encoding="utf-8"))
    manifest = ModelManifest(
        model_version=raw["model_version"],
        artifact_path=REPO_ROOT / raw["artifact"]["local_path"],
        sha256=raw["artifact"]["sha256"],
        classes=tuple(raw["output"]["classes"]),
    )
    if manifest.classes != CLASS_LABELS:
        raise ModelArtifactError("Manifest class order differs from CLASS_LABELS")
    return manifest


def verify_artifact(manifest: ModelManifest, path: Path | None = None) -> Path:
    """Return the model file's path after checking it against the pinned SHA-256."""
    artifact = path or manifest.artifact_path
    if not artifact.is_file():
        raise ModelArtifactError(f"Model file not found: {artifact.name}")
    digest = hashlib.sha256()
    with artifact.open("rb") as handle:
        for chunk in iter(lambda: handle.read(_CHUNK_BYTES), b""):
            digest.update(chunk)
    if digest.hexdigest() != manifest.sha256:
        message = f"Model file does not match the manifest: {artifact.name}"
        raise ModelArtifactError(message)
    return artifact
