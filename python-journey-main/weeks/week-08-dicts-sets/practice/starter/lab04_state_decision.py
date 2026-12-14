"""Lab 04 — Dict state -> guarded heuristic, COURSE-LOCAL ONLY."""

ACTIONS = {"left", "right", "wait"}


def validate_state(state: dict[str, object]) -> bool:
    """Kiểm keys bắt buộc, kiểu int (không bool), giới hạn 0..4."""
    if not isinstance(state, dict):
        return False
    if "position" not in state or "goal" not in state:
        return False
    pos = state["position"]
    goal = state["goal"]
    if type(pos) is not int or not (0 <= pos <= 4):
        return False
    if type(goal) is not int or not (0 <= goal <= 4):
        return False
    if "opponent_position" in state:
        opp = state["opponent_position"]
        if type(opp) is not int or not (0 <= opp <= 4):
            return False
    return True


def choose_action(state: dict[str, object]) -> str:
    """Trả action thuộc ACTIONS, không sửa state; invalid -> wait."""
    if not validate_state(state):
        return "wait"
    pos = int(state["position"])
    goal = int(state["goal"])
    opp = state.get("opponent_position")

    if pos == goal:
        return "wait"
    if type(opp) is int and abs(pos - opp) <= 1:
        return "wait"
    return "right" if pos < goal else "left"


def explain_decision(state: dict[str, object]) -> str:
    """Trả thông báo rõ nếu invalid; otherwise giải thích position/goal/action."""
    if not validate_state(state):
        return "State không hợp lệ"
    action = choose_action(state)
    return f"position={state['position']}, goal={state['goal']}, action={action}"


if __name__ == "__main__":
    print("COURSE TEACHING MODEL — NOT VUACOC PRODUCTION CONTRACT")