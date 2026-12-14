"""Decision Dashboard — Week 08 Mini-project."""

REQUIRED_FIELDS = {"position", "goal"}
LOCAL_ACTIONS = {"left", "right", "wait"}


def validate_state(state: dict[str, object]) -> bool:
    """Return whether all required fields exist with valid integer types."""
    if not REQUIRED_FIELDS.issubset(state.keys()):
        return False
    pos = state["position"]
    goal = state["goal"]
    if type(pos) is not int or type(goal) is not int:
        return False
    if "opponent_position" in state and type(state["opponent_position"]) is not int:
        return False
    return True


def summarize_state(state: dict[str, object]) -> str:
    """Return a short learner-readable summary."""
    if not validate_state(state):
        return "State không hợp lệ (thiếu hoặc sai kiểu field bắt buộc)"
    opponent = state.get("opponent_position", "chưa rõ")
    return f"position={state['position']}, goal={state['goal']}, opponent={opponent}"


def recommend_action(state: dict[str, object]) -> str:
    """Return one recommendation from 2–4 explainable rules."""
    if not validate_state(state):
        return "wait"
    pos = int(state["position"])
    goal = int(state["goal"])
    opponent = state.get("opponent_position")

    if pos == goal:
        return "wait"
    if type(opponent) is int and abs(pos - opponent) <= 1:
        return "wait"
    return "right" if pos < goal else "left"


def main() -> None:
    """Run the dashboard on normal, boundary and missing-optional cases."""
    dashboard = {
        "state": {"position": 1, "opponent_position": 3, "goal": 4},
        "tags": {"course-local", "week-08"},
    }
    cases = (
        ("Normal", dashboard["state"]),
        ("Missing optional", {"position": 3, "goal": 0}),
        ("Boundary at goal", {"position": 4, "goal": 4}),
        ("Invalid missing goal", {"position": 1}),
    )

    print("COURSE TEACHING MODEL")
    print("NOT VUACOC PRODUCTION CONTRACT")
    print(f"tags={sorted(dashboard['tags'])}")
    for label, state in cases:
        valid = validate_state(state)
        action = recommend_action(state)
        print(f"[{label}] valid={valid} | {summarize_state(state)} | action={action} (legal={action in LOCAL_ACTIONS})")


if __name__ == "__main__":
    main()