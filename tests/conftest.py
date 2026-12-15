import pytest
from edutask.model import Task


@pytest.fixture
def task():
    return Task("a", "Звіт", "Програмування", 0, 86400)
