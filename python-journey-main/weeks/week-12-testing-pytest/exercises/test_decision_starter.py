"""Bài tập Tuần 12 — Bộ kiểm thử tự viết cho decision.py."""

import pytest

try:
    from decision import LOCAL_ACTIONS, choose_action, validate_turn
except ImportError:
    from exercises.decision import LOCAL_ACTIONS, choose_action, validate_turn


def test_normal_case() -> None:
    action = choose_action(1, 4)
    assert action == "right"
    assert action in LOCAL_ACTIONS


def test_edge_case_at_goal() -> None:
    action = choose_action(4, 4)
    assert action == "wait"


def test_invalid_turn() -> None:
    with pytest.raises(ValueError, match="positive"):
        validate_turn(0)


def test_regression_position_past_goal_moves_left() -> None:
    action = choose_action(4, 1)
    assert action == "left"


@pytest.mark.parametrize(
    ("position", "goal", "expected"),
    [
        (0, 4, "right"),
        (0, 0, "wait"),
        (3, 0, "left"),
    ],
)
def test_additional_independent_scenarios(
    position: int, goal: int, expected: str
) -> None:
    assert choose_action(position, goal) == expected


@pytest.mark.parametrize("turn", [1, 5])
def test_valid_turns_accepted(turn: int) -> None:
    assert validate_turn(turn) == turn


def test_negative_turn_rejected() -> None:
    with pytest.raises(ValueError):
        validate_turn(-1)