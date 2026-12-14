"""Pytest cho Mini-project Tuần 14 (Bot + Strategies)."""

import sys
from pathlib import Path

MINI_DIR = Path(__file__).resolve().parent
if str(MINI_DIR) not in sys.path:
    sys.path.insert(0, str(MINI_DIR))

from bot import Bot  # noqa: E402
from strategies import balanced, defensive  # noqa: E402


def test_defensive_waits_near_opponent_and_swap_to_balanced() -> None:
    state = {"position": 3, "goal": 0, "opponent_position": 4}
    snapshot = state.copy()
    bot = Bot(defensive)
    assert bot.choose_action(state) == "wait"
    bot.strategy = balanced
    assert bot.choose_action(state) == "left"
    assert state == snapshot


def test_directions_goal_and_missing_opponent() -> None:
    assert Bot(balanced).choose_action({"position": 0, "goal": 4}) == "right"
    assert Bot(balanced).choose_action({"position": 4, "goal": 0}) == "left"
    assert Bot(balanced).choose_action({"position": 2, "goal": 2}) == "wait"
    assert Bot(defensive).choose_action({"position": 1, "goal": 4}) == "right"