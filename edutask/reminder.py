MINUTE = 60
HOUR = 60 * MINUTE
DAY = 24 * HOUR


def in_window(remaining: int) -> bool:
    return 0 < remaining <= DAY


def should_notify(task, now):
    if task.done or not task.enabled or task.due is None:
        return False
    return in_window(task.due - now)


class Reminders:
    """The caller supplies an on-screen notifier and a persistent repository."""
    def __init__(self, repo, notifier):
        self.repo = repo
        self.notifier = notifier

    def show(self, task, now):
        if not should_notify(task, now) or self.repo.shown(task.key, task.due):
            return False
        if not self.notifier.show(task.name, task.due):
            return False
        self.repo.mark(task.key, task.due)
        return True


def time_left(seconds: int) -> str:
    """Текст залишку для нагадування: «1 год 30 хв», «45 хв», «менше хвилини»."""
    if not in_window(seconds):
        raise ValueError("Нагадування лише за 24 години до дедлайну")
    hours, rest = divmod(seconds, HOUR)
    minutes = rest // MINUTE
    if hours and minutes:
        return f"{hours} год {minutes} хв"
    if hours:
        return f"{hours} год"
    if minutes:
        return f"{minutes} хв"
    return "менше хвилини"
