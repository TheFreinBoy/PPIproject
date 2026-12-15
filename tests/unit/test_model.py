from dataclasses import replace
import pytest
from edutask.model import title, subject, status, search


@pytest.mark.parametrize("raw", ["", "   ", "\t"])
def test_blank_title(raw):
    with pytest.raises(ValueError, match="Вкажіть назву завдання"):
        title(raw)


@pytest.mark.parametrize("n", [1, 120])
def test_title_limits(n):
    raw = "Я" * n
    assert title(" " + raw + " ") == raw


def test_long_title():
    with pytest.raises(ValueError, match="120"):
        title("а" * 121)


def test_empty_course():
    with pytest.raises(ValueError, match="Оберіть дисципліну"):
        subject("  ")


def test_course_trimmed():
    assert subject("  Математика ") == "Математика"


def test_search_case(task):
    assert search([task], "звІт") == ([task], "")


def test_search_empty(task):
    assert search([task], "Іспит") == ([], "Нічого не знайдено")


def test_at_deadline(task):
    assert status(task, task.due) == "Нове"


def test_late(task):
    assert status(task, task.due + 1) == "Прострочено"


def test_no_due(task):
    assert status(replace(task, due=None), 10) == "Нове"


def test_done_priority(task):
    finished = replace(task, done=True)
    assert status(finished, task.due + 1) == "Виконано"
