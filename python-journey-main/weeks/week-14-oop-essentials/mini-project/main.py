"""Demo thay đổi chiến lược Bot bằng composition."""

from bot import Bot
from strategies import balanced, defensive


def main() -> None:
    state = {"position": 3, "goal": 0, "opponent_position": 4}
    bot = Bot(defensive)
    print(f"Defensive: {bot.choose_action(state)}")
    bot.strategy = balanced
    print(f"Balanced : {bot.choose_action(state)}")


if __name__ == "__main__":
    main()