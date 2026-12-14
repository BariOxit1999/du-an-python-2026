from __future__ import annotations
from pathlib import Path
import pytest
from scripts.check_week_json import evaluate_checks, load_bank, run_case


def test_contains_is_unicode_case_insensitive():
    assert evaluate_checks("Xin CHÀO", [{"kind":"contains","value":"chào"}]) == []


def test_not_contains_detects_unwanted_output():
    assert evaluate_checks("Mã hợp lệ", [{"kind":"not_contains","value":"hợp lệ"}])


def test_regex_and_regex_any():
    assert evaluate_checks("score: 8.57", [{"kind":"regex","pattern":r"8[,.]57"}]) == []
    assert evaluate_checks("True", [{"kind":"regex_any","patterns":[r"False",r"True"]}]) == []


def test_not_regex():
    assert evaluate_checks("Năm nhuận", [{"kind":"not_regex","pattern":r"không.*nhuận"}]) == []


def test_unknown_assertion_fails_loudly():
    with pytest.raises(ValueError):
        evaluate_checks("x", [{"kind":"magic"}])


def test_repo_path_rejects_parent_traversal(tmp_path):
    from scripts.check_week_json import _safe_repo_path
    with pytest.raises(ValueError):
        _safe_repo_path(tmp_path, "../outside.py")


def test_run_case_passes_a_trusted_fixture(tmp_path):
    p=tmp_path/'demo.py'
    p.write_text('name=input()\nprint("Hello", name)\n',encoding='utf-8')
    result=run_case(tmp_path,{"id":"demo","file":"demo.py","stdin":"Bao\n",
                              "checks":[{"kind":"contains","value":"Hello Bao"}]})
    assert result['status']=='PASS'


def test_run_case_reports_wrong_output(tmp_path):
    p=tmp_path/'demo.py';p.write_text('print("wrong")\n',encoding='utf-8')
    result=run_case(tmp_path,{"id":"demo","file":"demo.py","stdin":"",
                              "checks":[{"kind":"contains","value":"right"}]})
    assert result['status']=='FAIL'


def test_run_case_blocks_missing_file(tmp_path):
    result=run_case(tmp_path,{"id":"missing","file":"missing.py","stdin":"","checks":[]})
    assert result['status']=='BLOCKED'


def test_run_case_times_out(tmp_path):
    p=tmp_path/'loop.py';p.write_text('while True: pass\n',encoding='utf-8')
    result=run_case(tmp_path,{"id":"loop","file":"loop.py","stdin":"","checks":[]},timeout=1)
    assert result['status']=='FAIL'


def test_banks_have_expected_todo_coverage_without_running_student_code():
    root=Path(__file__).resolve().parents[1]
    for week,count,cases in [('03',9,33),('04',13,12)]:
        bank=load_bank(week,root=root)
        assert bank['scope']['required_todo_count']==count
        assert len(bank['tests'])==cases
        assert bank['auto_score'] is None and bank['official_score'] is None
