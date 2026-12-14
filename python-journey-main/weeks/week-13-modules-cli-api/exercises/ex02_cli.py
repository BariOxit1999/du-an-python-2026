"""Bài 02 — thêm argparse --turn và kiểm lỗi người dùng."""

import argparse
import sys


def parser() -> argparse.ArgumentParser:
    result = argparse.ArgumentParser(description="Bộ đếm lượt học")
    result.add_argument("--turn", type=int, required=True, help="Số lượt dương")
    return result


def main(argv: list[str] | None = None) -> int:
    args = parser().parse_args(argv)
    if args.turn < 1:
        print("Lỗi: --turn phải là số nguyên dương", file=sys.stderr)
        return 2
    print(f"Lượt: {args.turn}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())