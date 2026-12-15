from unittest.mock import Mock
import pytest
from edutask.reminder import Reminders


@pytest.fixture
def deps():
    repo = Mock(spec=["shown", "mark"])
    repo.shown.return_value = False
    panel = Mock(spec=["show"])
    panel.show.return_value = True
    return repo, panel, Reminders(repo, panel)


def test_single_call(task, deps):
    repo, panel, service = deps
    repo.shown.side_effect = [False, True]
    service.show(task, 0)
    service.show(task, 1)
    panel.show.assert_called_once()


def test_arguments(task, deps):
    _, panel, service = deps
    service.show(task, 0)
    panel.show.assert_called_once_with("Звіт", 86400)


def test_expired_silent(task, deps):
    _, panel, service = deps
    service.show(task, task.due)
    panel.show.assert_not_called()


def test_stub_refusal(task, deps):
    _, panel, service = deps
    panel.show.return_value = False
    assert service.show(task, 0) is False
