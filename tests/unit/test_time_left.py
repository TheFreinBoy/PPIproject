import pytest
from edutask.reminder import time_left


@pytest.mark.parametrize("seconds, expected", [
    (1, "менше хвилини"),
    (59, "менше хвилини"),
    (60, "1 хв"),
    (3599, "59 хв"),
    (3600, "1 год"),
    (5400, "1 год 30 хв"),
    (86400, "24 год"),
])
def test_time_left_boundaries(seconds, expected):
    assert time_left(seconds) == expected
