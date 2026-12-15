from edutask.model import title


def test_title_trimmed():
    assert title("  Математика  ") == "Математика"
