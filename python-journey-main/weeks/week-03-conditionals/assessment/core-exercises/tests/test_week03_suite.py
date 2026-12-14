"""Bộ test tổng hợp offline cho Week 03 (exercises, practice/starter, mini-project, solutions)."""

from __future__ import annotations

import os
import subprocess
import sys
from pathlib import Path

WEEK_DIR = Path(__file__).resolve().parents[3]
REPO_ROOT = WEEK_DIR.parents[1]


def run_cmd(args: list[str]) -> subprocess.CompletedProcess[str]:
    env = os.environ.copy()
    env["PYTHONUTF8"] = "1"
    env["PYTHONIOENCODING"] = "utf-8"
    return subprocess.run(
        args,
        cwd=str(REPO_ROOT),
        text=True,
        encoding="utf-8",
        errors="replace",
        capture_output=True,
        env=env,
        timeout=30,
        check=False,
    )


def test_core_json_bank() -> None:
    runner = REPO_ROOT / "scripts" / "check_week_json.py"
    assert runner.is_file(), f"Không tìm thấy {runner}"
    proc = run_cmd([sys.executable, str(runner), "--week", "03", "--acknowledge-local-code"])
    assert proc.returncode == 0, f"Core JSON check FAIL:\n{proc.stdout}\n{proc.stderr}"
    assert "33/33 test PASS" in proc.stdout


def test_practice_starter_checker() -> None:
    checker = WEEK_DIR / "practice" / "checks" / "check_practice.py"
    proc = run_cmd([sys.executable, str(checker), "--starter"])
    assert proc.returncode == 0, f"Practice starter FAIL:\n{proc.stdout}\n{proc.stderr}"
    assert "PASS (3/3)" in proc.stdout


def test_official_solutions_checker() -> None:
    checker = WEEK_DIR / "checks" / "check_solutions.py"
    proc = run_cmd([sys.executable, str(checker)])
    assert proc.returncode == 0, f"Solutions check FAIL:\n{proc.stdout}\n{proc.stderr}"
    assert "Week 03 solution checks: PASS" in proc.stdout


def main() -> int:
    suites = (
        ("Core 33 cases (check_week_json.py)", test_core_json_bank),
        ("Practice 3 labs (--starter)", test_practice_starter_checker),
        ("Official solutions check", test_official_solutions_checker),
    )
    passed = 0
    for name, fn in suites:
        try:
            fn()
        except AssertionError as exc:
            print(f"[FAIL] {name}\n  -> {exc}")
        else:
            print(f"[PASS] {name}")
            passed += 1
    print(f"\nTong ket Week 03 Suite: {passed}/{len(suites)} PASS")
    return 0 if passed == len(suites) else 1


if __name__ == "__main__":
    raise SystemExit(main())