"""Lab 2 — CLI: argparse --score, JSON, exit code 0/2."""

import argparse
import json
import sys

from practice.study_core import status_for_score


def parse_args(argv: list[str] | None = None) -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Phân loại điểm học tập")
    parser.add_argument("--score", type=float, required=True, help="Điểm 0..10")
    return parser.parse_args(argv)


def main(argv: list[str] | None = None) -> int:
    args = parse_args(argv)
    try:
        status = status_for_score(args.score)
    except ValueError as error:
        print(f"Lỗi: {error}", file=sys.stderr)
        return 2
    print(json.dumps({"score": args.score, "status": status}, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())