"""Opaque page cursors for the history list. Pure, so it is unit-tested alone.

A cursor encodes only the last row's (created_at, id) position. It carries no
user ID: the owner always comes from the token, so a cursor copied from another
account cannot widen what a request can see.
"""

import base64
import binascii
import json
import uuid
from datetime import datetime

from app.core.exceptions import InvalidCursorError
from app.repositories.analysis_repository import PageAfter


def encode_cursor(after: PageAfter) -> str:
    payload = json.dumps({"c": after.created_at.isoformat(), "i": str(after.id)})
    return base64.urlsafe_b64encode(payload.encode()).decode().rstrip("=")


def decode_cursor(cursor: str) -> PageAfter:
    try:
        padded = cursor + "=" * (-len(cursor) % 4)
        payload = json.loads(base64.urlsafe_b64decode(padded))
        created_at = datetime.fromisoformat(payload["c"])
        if created_at.tzinfo is None:
            raise ValueError("cursor time has no timezone")
        return PageAfter(created_at=created_at, id=uuid.UUID(payload["i"]))
    except (binascii.Error, UnicodeDecodeError, ValueError, KeyError, TypeError):
        raise InvalidCursorError from None
