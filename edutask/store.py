from dataclasses import astuple, replace
from .model import Task, title, subject


class Repository:
    def __init__(self, db):
        self.db = db
        db.execute("""CREATE TABLE IF NOT EXISTS tasks(
            id TEXT PRIMARY KEY, name TEXT, course TEXT, created INTEGER,
            due INTEGER, done INTEGER, enabled INTEGER, shown_due INTEGER)""")

    def add(self, task):
        with self.db:
            self.db.execute("INSERT INTO tasks VALUES (?,?,?,?,?,?,?,NULL) "
                            "ON CONFLICT(id) DO NOTHING", astuple(task))

    def get(self, key):
        row = self.db.execute("SELECT * FROM tasks WHERE id=?", (key,)).fetchone()
        if row is None:
            return None
        return Task(*row[:5], bool(row[5]), bool(row[6]))

    def update(self, task):
        with self.db:
            self.db.execute("""UPDATE tasks SET name=?,course=?,created=?,
                shown_due=CASE WHEN due IS ? THEN shown_due ELSE NULL END,
                due=?,done=?,enabled=? WHERE id=?""",
                (task.name, task.course, task.created, task.due, task.due,
                 task.done, task.enabled, task.key))

    def delete(self, key):
        with self.db:
            self.db.execute("DELETE FROM tasks WHERE id=?", (key,))

    def period(self, start, end):
        return [self.get(row[0]) for row in self.db.execute(
            "SELECT id FROM tasks WHERE created>=? AND created<? "
            "ORDER BY created DESC,id", (start, end))]

    def shown(self, key, due):
        return self.db.execute("SELECT shown_due FROM tasks WHERE id=?",
                               (key,)).fetchone()[0] == due

    def mark(self, key, due):
        with self.db:
            self.db.execute("UPDATE tasks SET shown_due=? WHERE id=?", (due, key))


class Tasks:
    def __init__(self, repo):
        self.repo = repo

    def create(self, task):
        clean = replace(task, name=title(task.name), course=subject(task.course))
        self.repo.add(clean)

    def complete(self, key):
        self.repo.update(replace(self.repo.get(key), done=True))
