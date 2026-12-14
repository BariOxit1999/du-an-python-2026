"""Lab 04 — Decision function: input -> validate -> action."""


def choose_study_action(minutes: int, confused: bool) -> str:
    """Trả stop/review/practice ổn định; invalid input -> ValueError."""
    if type(minutes) is not int or not (0 <= minutes <= 60):
        raise ValueError("minutes phải là số nguyên từ 0 đến 60")
    if type(confused) is not bool:
        raise ValueError("confused phải là kiểu bool")
    if minutes == 0:
        return "stop"
    if confused:
        return "review"
    return "practice"


if __name__ == "__main__":
    print(choose_study_action(15, False))