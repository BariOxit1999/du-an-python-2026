"""Exercise 02: defensive validation."""

LOCAL_ACTIONS = {"left", "right", "wait"}


def validate_action(action: str) -> str:
    """Validate legal course-local action or raise ValueError."""
    if type(action) is not str or action not in LOCAL_ACTIONS:
        raise ValueError(f"Hành động không hợp lệ: {action!r}")
    return action


if __name__ == "__main__":
    print(validate_action("wait"))