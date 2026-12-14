"""Các hàm chiến lược course-local cho Bot (không sửa state đầu vào)."""


def balanced(state: dict[str, int]) -> str:
    pos = state["position"]
    goal = state["goal"]
    if pos == goal:
        return "wait"
    return "right" if pos < goal else "left"


def defensive(state: dict[str, int]) -> str:
    pos = state["position"]
    opp = state.get("opponent_position")
    if opp is not None and abs(pos - opp) <= 1:
        return "wait"
    return balanced(state)