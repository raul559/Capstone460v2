import base64
import json
import uuid
from datetime import UTC, datetime

import pytest

from app.core.exceptions import InvalidCursorError
from app.repositories.analysis_repository import PageAfter
from app.services.history_cursor import decode_cursor, encode_cursor


def test_round_trips_the_exact_position_including_microseconds():
    after = PageAfter(datetime(2026, 12, 3, 18, 0, 0, 123456, tzinfo=UTC), uuid.uuid4())

    assert decode_cursor(encode_cursor(after)) == after


def test_cursor_is_url_safe_and_holds_only_the_position():
    cursor = encode_cursor(PageAfter(datetime.now(UTC), uuid.uuid4()))

    assert set(cursor) <= set(
        "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_"
    )
    payload = json.loads(base64.urlsafe_b64decode(cursor + "=" * (-len(cursor) % 4)))
    # No user ID: the owner always comes from the token, never from the cursor.
    assert payload.keys() == {"c", "i"}


@pytest.mark.parametrize(
    "bad",
    ["", "not-base64!!", "e30", "eyJjIjogIngiLCAiaSI6ICJ5In0", "W10"],
)
def test_tampered_or_garbage_cursors_are_rejected(bad):
    with pytest.raises(InvalidCursorError):
        decode_cursor(bad)


def test_a_cursor_without_a_timezone_is_rejected():
    naive = json.dumps({"c": "2026-12-03T18:00:00", "i": str(uuid.uuid4())})
    cursor = base64.urlsafe_b64encode(naive.encode()).decode()

    with pytest.raises(InvalidCursorError):
        decode_cursor(cursor)
