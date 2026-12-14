"""Bot sử dụng composition để gắn và hoán đổi chiến lược ở runtime."""

from typing import Callable

Strategy = Callable[[dict[str, int]], str]


class Bot:
    def __init__(self, strategy: Strategy) -> None:
        self.strategy = strategy

    def choose_action(self, state: dict[str, int]) -> str:
        return self.strategy(state)