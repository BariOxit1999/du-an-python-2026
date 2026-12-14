"""Bộ test tổng hợp chạy toàn bộ Tuần 03 (64 case I/O + manifest + solutions).

Cách chạy từ thư mục gốc repository:
  python weeks/week-03-conditionals/assessment/core-exercises/tests/test_week03_all.py
  python weeks/week-03-conditionals/assessment/core-exercises/tests/test_week03_all.py -v
  pytest weeks/week-03-conditionals/assessment/core-exercises/tests/test_week03_all.py -v
"""

from __future__ import annotations

import argparse
import json
import os
import re
import subprocess
import sys
from datetime import datetime
from pathlib import Path

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
if hasattr(sys.stderr, "reconfigure"):
    sys.stderr.reconfigure(encoding="utf-8", errors="replace")

WEEK_DIR = Path(__file__).resolve().parents[3]
REPO_ROOT = WEEK_DIR.parents[1]
OUTPUT_REPORT = REPO_ROOT / ".learner-output" / "week03-all-tests.json"

REQUIRED_FILES = (
    "weeks/week-03-conditionals/exercises/ex01_if_else.py",
    "weeks/week-03-conditionals/exercises/ex02_logical.py",
    "weeks/week-03-conditionals/exercises/ex03_nested.py",
    "weeks/week-03-conditionals/practice/starter/lab01_score.py",
    "weeks/week-03-conditionals/practice/starter/lab02_entry.py",
    "weeks/week-03-conditionals/practice/starter/lab03_shipping.py",
    "weeks/week-03-conditionals/mini-project/starter.py",
)

PRACTICE_IO_CASES: dict[str, tuple[tuple[str, str], ...]] = {
    "lab01_score.py": (
        ("0\n", "Cần luyện tập"),
        ("4\n", "Cần luyện tập"),
        ("5\n", "Đạt"),
        ("7\n", "Đạt"),
        ("8\n", "Giỏi"),
        ("10\n", "Giỏi"),
        ("11\n", "Điểm không hợp lệ"),
        ("abc\n", "Điểm không hợp lệ"),
        ("-1\n", "Điểm không hợp lệ"),
        ("\n", "Điểm không hợp lệ"),
    ),
    "lab02_entry.py": (
        ("18\ny\nn\n", "Được vào"),
        ("17\ny\nn\n", "Không được vào"),
        ("120\ny\nn\n", "Được vào"),
        ("18\nn\nn\n", "Không được vào"),
        ("18\ny\ny\n", "Không được vào"),
        ("abc\ny\nn\n", "Dữ liệu không hợp lệ"),
        ("121\ny\nn\n", "Dữ liệu không hợp lệ"),
        ("-1\ny\nn\n", "Dữ liệu không hợp lệ"),
        ("18\nx\nn\n", "Dữ liệu không hợp lệ"),
        ("18\ny\nx\n", "Dữ liệu không hợp lệ"),
    ),
    "lab03_shipping.py": (
        ("0\nn\nn\n", "Phí giao hàng: 30,000 VND"),
        ("0\nn\ny\n", "Phí giao hàng: 50,000 VND"),
        ("99_999\ny\nn\n", "Dữ liệu không hợp lệ"),
        ("99999\ny\nn\n", "Phí giao hàng: 30,000 VND"),
        ("100000\ny\nn\n", "Phí giao hàng: 0 VND"),
        ("199999\nn\ny\n", "Phí giao hàng: 50,000 VND"),
        ("200000\nn\ny\n", "Phí giao hàng: 0 VND"),
        ("-1\nn\nn\n", "Dữ liệu không hợp lệ"),
        ("abc\nn\nn\n", "Dữ liệu không hợp lệ"),
        ("100000\nx\nn\n", "Dữ liệu không hợp lệ"),
        ("100000\ny\nx\n", "Dữ liệu không hợp lệ"),
    ),
}


def utf8_env() -> dict[str, str]:
    env = os.environ.copy()
    env["PYTHONUTF8"] = "1"
    env["PYTHONIOENCODING"] = "utf-8"
    return env


def run_script(script_path: Path, stdin_data: str = "", extra_args: list[str] | None = None) -> subprocess.CompletedProcess[str]:
    cmd = [sys.executable, str(script_path), *(extra_args or [])]
    return subprocess.run(
        cmd,
        cwd=str(REPO_ROOT),
        input=stdin_data,
        text=True,
        encoding="utf-8",
        errors="replace",
        capture_output=True,
        env=utf8_env(),
        timeout=15,
        check=False,
    )


def find_week03_manifest() -> tuple[Path, dict]:
    skip_parts = {".learner-output", "html", ".git", "__pycache__"}
    for candidate in REPO_ROOT.rglob("week03.json"):
        if any(part in skip_parts for part in candidate.parts):
            continue
        try:
            data = json.loads(candidate.read_text(encoding="utf-8"))
        except (OSError, json.JSONDecodeError):
            continue
        if isinstance(data, dict) and isinstance(data.get("tests"), list):
            return candidate, data
    raise FileNotFoundError("Không tìm thấy tệp test bank week03.json trong repository.")


def verify_check(stdout: str, check: dict) -> tuple[bool, str]:
    kind = check["kind"]
    if kind == "contains":
        ok = check["value"] in stdout
        return ok, f"thiếu chuỗi {check['value']!r}"
    if kind == "regex":
        ok = re.search(check["pattern"], stdout) is not None
        return ok, f"không khớp regex {check['pattern']!r}"
    if kind == "regex_any":
        ok = any(re.search(pat, stdout) is not None for pat in check["patterns"])
        return ok, f"không khớp mẫu nào trong {check['patterns']!r}"
    if kind == "not_regex":
        ok = re.search(check["pattern"], stdout) is None
        return ok, f"chứa mẫu cấm {check['pattern']!r}"
    return False, f"loại kiểm tra không hỗ trợ: {kind}"


def check_deliverables(verbose: bool = False) -> dict:
    missing = [rel for rel in REQUIRED_FILES if not (REPO_ROOT / rel).is_file()]
    manifest_custom = WEEK_DIR / "assessment" / "manifest.json"
    if verbose:
        for rel in REQUIRED_FILES:
            mark = "PASS" if rel not in missing else "FAIL"
            print(f"  [{mark}] {rel}")
        print(f"  [{'INFO' if manifest_custom.is_file() else 'WARN'}] manifest tùy chọn: {manifest_custom.relative_to(REPO_ROOT)}")
    return {
        "passed": len(missing) == 0,
        "checked": len(REQUIRED_FILES),
        "missing": missing,
        "custom_manifest_exists": manifest_custom.is_file(),
    }


def check_core_and_project(verbose: bool = False) -> dict:
    bank_path, bank = find_week03_manifest()
    details: list[dict] = []
    passed = 0

    for case in bank["tests"]:
        target = REPO_ROOT / case["file"]
        proc = run_script(target, case["stdin"])
        errors: list[str] = []
        if proc.returncode != 0:
            errors.append(f"exit={proc.returncode}, stderr={proc.stderr.strip()}")
        for chk in case["checks"]:
            ok, reason = verify_check(proc.stdout, chk)
            if not ok:
                errors.append(reason)
        case_ok = len(errors) == 0
        if case_ok:
            passed += 1
        details.append({
            "id": case["id"],
            "file": case["file"],
            "stdin": case["stdin"],
            "passed": case_ok,
            "errors": errors,
        })
        if verbose or not case_ok:
            status = "PASS" if case_ok else "FAIL"
            stdin_preview = case["stdin"].replace("\n", " | ").strip(" |")
            print(f"  [{status}] {case['id']}  (in: {stdin_preview})")
            if not case_ok:
                print(f"         Lý do : {'; '.join(errors)}")
                print(f"         Stdout: {proc.stdout.strip()!r}")

    # Chạy thêm runner gốc của khóa học để cập nhật .learner-output/week03-core.json
    official_runner = REPO_ROOT / "scripts" / "check_week_json.py"
    runner_ok = True
    if official_runner.is_file():
        proc_runner = run_script(official_runner, extra_args=["--week", "03", "--acknowledge-local-code"])
        runner_ok = proc_runner.returncode == 0

    total = len(bank["tests"])
    return {
        "passed": passed == total and runner_ok,
        "passed_count": passed,
        "total_count": total,
        "manifest_path": str(bank_path.relative_to(REPO_ROOT)),
        "official_runner_ok": runner_ok,
        "cases": details,
    }


def check_practice_labs(verbose: bool = False) -> dict:
    starter_dir = WEEK_DIR / "practice" / "starter"
    details: list[dict] = []
    passed = 0
    total = 0

    for filename, cases in PRACTICE_IO_CASES.items():
        script = starter_dir / filename
        for typed_input, expected in cases:
            total += 1
            proc = run_script(script, typed_input)
            actual = proc.stdout.strip()
            case_ok = (
                proc.returncode == 0
                and actual.endswith(expected)
                and "Traceback" not in proc.stderr
            )
            if case_ok:
                passed += 1
            details.append({
                "file": filename,
                "stdin": typed_input,
                "expected": expected,
                "passed": case_ok,
                "actual": actual,
            })
            if verbose or not case_ok:
                status = "PASS" if case_ok else "FAIL"
                stdin_preview = typed_input.replace("\n", " | ").strip(" |") or "<rỗng>"
                print(f"  [{status}] {filename} | in: {stdin_preview} -> expected: {expected!r}")
                if not case_ok:
                    print(f"         Actual: {actual!r} | stderr: {proc.stderr.strip()!r}")

    checker = WEEK_DIR / "practice" / "checks" / "check_practice.py"
    proc_chk = run_script(checker, extra_args=["--starter"])
    checker_ok = proc_chk.returncode == 0 and "PASS (3/3)" in proc_chk.stdout

    return {
        "passed": passed == total and checker_ok,
        "passed_count": passed,
        "total_count": total,
        "official_checker_ok": checker_ok,
        "cases": details,
    }


def check_official_solutions(verbose: bool = False) -> dict:
    checker = WEEK_DIR / "checks" / "check_solutions.py"
    proc = run_script(checker)
    ok = proc.returncode == 0 and "Week 03 solution checks: PASS" in proc.stdout
    if verbose or not ok:
        print(f"  [{'PASS' if ok else 'FAIL'}] {proc.stdout.strip() or proc.stderr.strip()}")
    return {
        "passed": ok,
        "stdout": proc.stdout.strip(),
        "stderr": proc.stderr.strip(),
    }


# === Các hàm tương thích trực tiếp với pytest ===
def test_01_deliverables_exist() -> None:
    res = check_deliverables()
    assert res["passed"], f"Thiếu tệp nộp bài: {res['missing']}"


def test_02_core_and_miniproject_33_io_cases() -> None:
    res = check_core_and_project()
    failed = [c["id"] for c in res["cases"] if not c["passed"]]
    assert res["passed"], f"Core/Project FAIL ({res['passed_count']}/{res['total_count']}): {failed}"


def test_03_practice_starter_31_io_cases() -> None:
    res = check_practice_labs()
    failed = [f"{c['file']}({c['stdin']!r})" for c in res["cases"] if not c["passed"]]
    assert res["passed"], f"Practice FAIL ({res['passed_count']}/{res['total_count']}): {failed}"


def test_04_official_solutions_behavior() -> None:
    res = check_official_solutions()
    assert res["passed"], f"Solutions check FAIL: {res['stdout']} {res['stderr']}"


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="Chạy toàn bộ kiểm thử I/O Tuần 03")
    parser.add_argument("-v", "--verbose", action="store_true", help="In chi tiết từng case Input -> Output")
    args = parser.parse_args(argv)

    print("=" * 68)
    print("  WEEK 03 FULL TEST SUITE — CONDITIONALS · BOOLEAN · VALIDATION")
    print("=" * 68)

    print("\n[1/4] Kiểm tra danh mục tệp nộp bài...")
    r_files = check_deliverables(args.verbose)
    print(f"  -> {'PASS' if r_files['passed'] else 'FAIL'} ({r_files['checked'] - len(r_files['missing'])}/{r_files['checked']} tệp)")

    print("\n[2/4] Kiểm tra 33 case I/O Bài tập chính (ex01–ex03) & Mini-project...")
    r_core = check_core_and_project(args.verbose)
    print(f"  -> {'PASS' if r_core['passed'] else 'FAIL'} ({r_core['passed_count']}/{r_core['total_count']} case) · Manifest: {r_core['manifest_path']}")

    print("\n[3/4] Kiểm tra 31 case I/O Practice Starter (lab01–lab03)...")
    r_prac = check_practice_labs(args.verbose)
    print(f"  -> {'PASS' if r_prac['passed'] else 'FAIL'} ({r_prac['passed_count']}/{r_prac['total_count']} case) · check_practice --starter: {'PASS' if r_prac['official_checker_ok'] else 'FAIL'}")

    print("\n[4/4] Kiểm tra bộ lời giải chuẩn (check_solutions.py)...")
    r_sol = check_official_solutions(args.verbose)
    print(f"  -> {'PASS' if r_sol['passed'] else 'FAIL'} ({r_sol['stdout']})")

    all_ok = r_files["passed"] and r_core["passed"] and r_prac["passed"] and r_sol["passed"]
    total_io_pass = r_core["passed_count"] + r_prac["passed_count"]
    total_io_all = r_core["total_count"] + r_prac["total_count"]

    summary = {
        "schema_version": "1.0",
        "week": "03",
        "generated_at": datetime.now().isoformat(timespec="seconds"),
        "status": "PASS" if all_ok else "RETRY",
        "io_passed": total_io_pass,
        "io_total": total_io_all,
        "sections": {
            "deliverables": r_files,
            "core_and_project": {k: v for k, v in r_core.items() if k != "cases"},
            "practice_labs": {k: v for k, v in r_prac.items() if k != "cases"},
            "official_solutions": r_sol,
        },
        "auto_score": None,
        "official_score": None,
    }

    OUTPUT_REPORT.parent.mkdir(parents=True, exist_ok=True)
    OUTPUT_REPORT.write_text(json.dumps(summary, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    html_dir = WEEK_DIR / "html"
    if html_dir.is_dir():
        (html_dir / "week03-all-tests.json").write_text(
            json.dumps(summary, ensure_ascii=False, indent=2) + "\n",
            encoding="utf-8",
        )

    print("\n" + "=" * 68)
    print(f"  TỔNG KẾT TUẦN 03 : {'PASS' if all_ok else 'FAIL'} ({total_io_pass}/{total_io_all} case I/O PASS)")
    print(f"  BÁO CÁO JSON     : {OUTPUT_REPORT}")
    print("=" * 68)
    return 0 if all_ok else 1


if __name__ == "__main__":
    raise SystemExit(main())