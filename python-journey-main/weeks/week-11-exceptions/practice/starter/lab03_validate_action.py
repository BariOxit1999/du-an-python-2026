"""Lab 03: raise helpful ValueError, do not silently return 'wait'."""

ACTIONS = {"left", "right", "wait"}


def validate_action(action: str) -> str:
    """Return the legal action, or raise ValueError with bad value."""
    if type(action) is not str or action not in ACTIONS:
        raise ValueError(f"Hành động ngoài tập hợp lệ: {action!r}")
    return action


if __name__ == "__main__":
    print(validate_action("wait"))