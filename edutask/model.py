"""Pure EduTask domain rules. Times are integer UTC seconds."""
from dataclasses import dataclass

MAX_TITLE = 120


def title(raw: str) -> str:
    value = raw.strip()
    if not value:
        raise ValueError("Вкажіть назву завдання")
    if len(value) > MAX_TITLE:
        raise ValueError("Назва довша за 120 символів")
    return value


def subject(raw: str) -> str:
    if not raw.strip():
        raise ValueError("Оберіть дисципліну")
    return raw.strip()


@dataclass(frozen=True)
class Task:
    key: str
    name: str
    course: str
    created: int
    due: int | None = None
    done: bool = False
    enabled: bool = True


def status(task: Task, now: int) -> str:
    if task.done:
        return "Виконано"
    if task.due is not None and now > task.due:
        return "Прострочено"
    return "Нове"


def search(tasks, query):
    results = [t for t in tasks if query.casefold() in t.name.casefold()]
    return results, "" if results else "Нічого не знайдено"
