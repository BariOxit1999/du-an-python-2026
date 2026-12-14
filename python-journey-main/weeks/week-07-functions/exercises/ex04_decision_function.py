"""Exercise 04 — a deterministic decision function."""


def choose_action(state: str) -> str:
    """Return a deterministic teaching action for state."""
    if state == "danger":
        return "defend"
    if state == "opportunity":
        return "advance"
    return "wait"


if __name__ == "__main__":
    for sample in ("danger", "opportunity", "neutral", ""):
        print(f"{sample!r} -> {choose_action(sample)}")