from dataclasses import replace
import sqlite3
from unittest.mock import Mock
import pytest
from edutask.store import Repository, Tasks
from edutask.model import status
from edutask.reminder import Reminders


@pytest.fixture
def repo():
    db = sqlite3.connect(":memory:")
    try:
        yield Repository(db)
    finally:
        db.close()


def test_insert(repo, task):
    repo.add(task)
    assert repo.get(task.key) == task


def test_duplicate(repo, task):
    service = Tasks(repo)
    service.create(task)
    service.create(task)
    assert repo.period(0, 1) == [task]


def test_edit(repo, task):
    repo.add(task)
    repo.update(replace(task, name="Проєкт"))
    assert repo.get(task.key).name == "Проєкт"


def test_delete(repo, task):
    repo.add(task)
    repo.delete(task.key)
    assert repo.get(task.key) is None


def test_period(repo, task):
    for n in (4, 2, 1, 3):
        repo.add(replace(task, key=str(n), created=n))
    result = repo.period(2, 4)
    assert [t.created for t in result] == [3, 2]


def test_flow(repo, task):
    service = Tasks(repo)
    service.create(task)
    service.complete(task.key)
    restored = Repository(repo.db).get(task.key)
    assert status(restored, task.due + 1) == "Виконано"


def test_invalid_not_saved(repo, task):
    with pytest.raises(ValueError):
        Tasks(repo).create(replace(task, name=" "))
    assert repo.get(task.key) is None


def test_new_deadline(repo, task):
    repo.add(task)
    panel = Mock()
    panel.show.return_value = True
    first = Reminders(repo, panel)
    first.show(task, 0)
    reopened = Reminders(Repository(repo.db), panel)
    reopened.show(task, 1)
    assert panel.show.call_count == 1
    repo.update(replace(task, due=86401))
    reopened.show(repo.get(task.key), 2)
    assert panel.show.call_count == 2
