"""Bài 2: thay chiến lược Bot bằng composition thay vì kế thừa."""


class Bot:
    def __init__(self, strategy) -> None:
        self.strategy = strategy

    def choose_action(self, state: dict[str, int]) -> str:
        return self.strategy(state)


def balanced(state: dict[str, int]) -> str:
    """Đi về goal ở cả hai chiều; tại goal thì đứng yên."""
    position = state["position"]
    goal = state["goal"]
    if position == goal:
        return "wait"
    return "right" if position < goal else "left"


def defensive(state: dict[str, int]) -> str:
    """Đứng yên khi đối thủ ở cách tối đa 1 ô; nếu không thì hướng tới đích."""
    position = state["position"]
    opponent = state.get("opponent_position")
    if opponent is not None and abs(position - opponent) <= 1:
        return "wait"
    return balanced(state)


def aggressive(state: dict[str, int]) -> str:
    """Trong mô hình 1 chiều cơ bản, đi về đích như balanced."""
    return balanced(state)