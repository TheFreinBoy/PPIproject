from dataclasses import replace
import pytest
from edutask.reminder import should_notify


@pytest.mark.parametrize("seconds", [1, 86400])
def test_window_edge(task, seconds):
    now = task.due - seconds
    result = should_notify(task, now)
    assert result is True


@pytest.mark.parametrize("seconds", [-1, 0, 86401])
def test_outside_window(task, seconds):
    assert not should_notify(task, task.due - seconds)


@pytest.mark.parametrize("changes", [{"done": True}, {"enabled": False}, {"due": None}])
def test_excluded(task, changes):
    other = replace(task, **changes)
    assert not should_notify(other, 86399)
