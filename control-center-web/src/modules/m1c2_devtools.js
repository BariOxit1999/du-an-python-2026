// =============================================================================
// STAGE 1C (PHẦN 2) — SNIPPETS, REGEX LAB, CODE SHORTCUTS, HEATMAP, SKILL TREE (#26-#30)
// =============================================================================
(function () {
  const SNIP_KEY = 'pyj_m1c_snippets';
  const ACT_KEY = 'pyj_m1c_activity';

  // --- #26 Snippet Manager (12 built-in + custom) ---
  const DEFAULT_SNIPPETS = [
    { id: 'sn1', name: 'Đọc/Ghi file UTF-8 bằng pathlib', code: 'from pathlib import Path\n\np = Path("notes.txt")\np.write_text("Xin chào Python 2026!\\n", encoding="utf-8")\nprint(p.read_text(encoding="utf-8"))' },
    { id: 'sn2', name: 'Đọc & Ghi CSV bằng DictWriter', code: 'import csv\nfrom pathlib import Path\n\nrows = [{"name": "An", "score": 9.0}, {"name": "Bao", "score": 9.5}]\nwith Path("scores.csv").open("w", encoding="utf-8", newline="") as f:\n    writer = csv.DictWriter(f, fieldnames=["name", "score"])\n    writer.writeheader()\n    writer.writerows(rows)' },
    { id: 'sn3', name: 'Đọc & Ghi JSON tiếng Việt', code: 'import json\nfrom pathlib import Path\n\npayload = {"sinh_vien": "Trần Ngọc Bảo", "diem": [8.5, 9.0, 9.5]}\nPath("data.json").write_text(json.dumps(payload, ensure_ascii=False, indent=2), encoding="utf-8")\nloaded = json.loads(Path("data.json").read_text(encoding="utf-8"))\nprint(loaded)' },
    { id: 'sn4', name: 'Khung kiểm thử Pytest + pytest.raises', code: 'import pytest\n\ndef divide(a: float, b: float) -> float:\n    if b == 0:\n        raise ValueError("Khong duoc chia 0")\n    return a / b\n\ndef test_divide_normal():\n    assert divide(10, 2) == pytest.approx(5.0)\n\ndef test_divide_zero():\n    with pytest.raises(ValueError):\n        divide(10, 0)' },
    { id: 'sn5', name: 'Class cơ bản (__init__ & __str__)', code: 'class Student:\n    def __init__(self, name: str, gpa: float) -> None:\n        self.name = name\n        self.gpa = gpa\n\n    def __str__(self) -> str:\n        return f"Student({self.name}, GPA={self.gpa:.2f})"\n\nprint(Student("Bao", 3.85))' },
    { id: 'sn6', name: 'Dataclass gọn gàng (Python 3.12+)', code: 'from dataclasses import dataclass\n\n@dataclass\nclass Task:\n    title: str\n    week: int\n    done: bool = False\n\nt = Task("Hoàn thành Week 14", 14, True)\nprint(t)' },
    { id: 'sn7', name: 'Khối try / except / else / finally', code: 'def parse_positive_int(raw: str) -> int:\n    try:\n        val = int(raw.strip())\n        if val <= 0:\n            raise ValueError("Phải lớn hơn 0")\n    except ValueError as err:\n        print("Lỗi dữ liệu:", err)\n        return -1\n    else:\n        return val\n    finally:\n        pass\n\nprint(parse_positive_int("42"), parse_positive_int("-5"))' },
    { id: 'sn8', name: 'Regex re.fullmatch + re.ASCII', code: 'import re\n\nPATTERN = re.compile(r"^[A-Z]{2}-\\d{4}$", re.ASCII)\nfor code in ["PY-2026", "PY-26", "py-2026"]:\n    print(code, "->", bool(PATTERN.fullmatch(code)))' },
    { id: 'sn9', name: 'Khung CLI với argparse', code: 'import argparse\n\ndef build_parser() -> argparse.ArgumentParser:\n    p = argparse.ArgumentParser(description="Python Journey CLI")\n    p.add_argument("--week", type=int, default=1)\n    return p\n\nif __name__ == "__main__":\n    args = build_parser().parse_args(["--week", "14"])\n    print("Selected week:", args.week)' },
    { id: 'sn10', name: 'List & Dict Comprehension thống kê', code: 'scores = {"An": 8.5, "Binh": 6.0, "Chi": 9.2}\npassed = {k: v for k, v in scores.items() if v >= 8.0}\nprint("Đạt giỏi:", passed)' },
    { id: 'sn11', name: 'Đếm tần suất bằng collections.Counter', code: 'from collections import Counter\n\ntext = "python test python oop pytest python"\nprint(Counter(text.split()).most_common(3))' },
    { id: 'sn12', name: 'HTTP GET chuẩn có timeout (urllib)', code: 'import json\nfrom urllib.request import urlopen\n\ndef fetch_json(url: str, timeout: float = 5.0) -> dict:\n    with urlopen(url, timeout=timeout) as resp:\n        return json.loads(resp.read().decode("utf-8"))' }
  ];

  let customSnippets = [];

  function loadSnippets() {
    try {
      const saved = JSON.parse(safeLocalGet(SNIP_KEY, '[]') || '[]');
      customSnippets = Array.isArray(saved) ? saved : [];
    } catch (_e) { customSnippets = []; }
  }

  function getAllSnippets() {
    return customSnippets.concat(DEFAULT_SNIPPETS);
  }

  function renderSnippetsUI() {
    const all = getAllSnippets();
    const listEl = document.getElementById('snippetListArea');
    if (listEl) {
      listEl.innerHTML = all.map((sn) => {
        const isCustom = customSnippets.some((c) => c.id === sn.id);
        return (
          '<article class="cheat-card">' +
            '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px">' +
              '<strong>' + esc(sn.name) + '</strong>' +
              (isCustom ? '<button type="button" class="btn" onclick="deleteCustomSnippet(\'' + esc(sn.id) + '\')">Xóa</button>' : '<span class="badge-chip">Mẫu sẵn</span>') +
            '</div>' +
            '<pre>' + esc(sn.code) + '</pre>' +
            '<div class="btn-bar">' +
              '<button type="button" class="btn btn-primary" onclick="insertSnippetById(\'' + esc(sn.id) + '\', false)">Chèn vào Code Studio</button>' +
              '<button type="button" class="btn" onclick="insertSnippetById(\'' + esc(sn.id) + '\', true)">Nối vào cuối Editor</button>' +
            '</div>' +
          '</article>'
        );
      }).join('');
    }
    const quickSel = document.getElementById('codeSnippetQuickSel');
    if (quickSel) {
      quickSel.innerHTML = '<option value="">📦 Chèn Snippet mẫu...</option>' +
        all.map((sn) => '<option value="' + esc(sn.id) + '">' + esc(sn.name) + '</option>').join('');
    }
  }

  window.insertSnippetById = function (id, appendMode) {
    const sn = getAllSnippets().find((x) => x.id === id);
    if (!sn) return;
    const ed = document.getElementById('codeEditor');
    if (!ed) return;
    ed.value = appendMode && ed.value.trim() ? (ed.value.trimEnd() + '\n\n' + sn.code) : sn.code;
    if (typeof setCodeMode === 'function') setCodeMode('python');
    if (typeof updateEditorStats === 'function') updateEditorStats();
    switchView('code', true);
    showToast('Đã chèn snippet: ' + sn.name);
  };

  window.addCustomSnippet = function () {
    const name = (document.getElementById('snipNameInp').value || '').trim();
    const code = (document.getElementById('snipCodeInp').value || '').trim();
    if (!name || !code) { showToast('Nhập tên snippet và đoạn mã trước nhé'); return; }
    customSnippets.unshift({ id: 'csn-' + Date.now(), name: name, code: code });
    safeLocalSet(SNIP_KEY, JSON.stringify(customSnippets));
    document.getElementById('snipNameInp').value = '';
    document.getElementById('snipCodeInp').value = '';
    renderSnippetsUI();
    showToast('Đã lưu Snippet mới!');
  };

  window.deleteCustomSnippet = function (id) {
    customSnippets = customSnippets.filter((s) => s.id !== id);
    safeLocalSet(SNIP_KEY, JSON.stringify(customSnippets));
    renderSnippetsUI();
  };

  // --- #27 Regex Playground ---
  window.runRegexPlayground = function () {
    const pat = (document.getElementById('rxPatternInp') ? document.getElementById('rxPatternInp').value : '');
    const text = (document.getElementById('rxTestText') ? document.getElementById('rxTestText').value : '');
    const flagG = document.getElementById('rxFlagG') && document.getElementById('rxFlagG').checked ? 'g' : '';
    const flagI = document.getElementById('rxFlagI') && document.getElementById('rxFlagI').checked ? 'i' : '';
    const flagM = document.getElementById('rxFlagM') && document.getElementById('rxFlagM').checked ? 'm' : '';
    const outBox = document.getElementById('rxHighlightOut');
    const matchList = document.getElementById('rxMatchesList');
    const errBox = document.getElementById('rxErrMsg');
    if (!outBox || !matchList) return;
    if (errBox) errBox.textContent = '';

    if (!pat) {
      outBox.textContent = text;
      matchList.innerHTML = '<span style="color:var(--muted);font-size:0.8rem">Nhập biểu thức chính quy (pattern) để xem kết quả khớp theo thời gian thực.</span>';
      return;
    }
    try {
      const flags = flagG + flagI + flagM;
      const re = new RegExp(pat, flags);
      const matches = [];
      if (flagG) {
        let m;
        let guard = 0;
        while ((m = re.exec(text)) !== null && guard < 300) {
          guard++;
          matches.push({ index: m.index, text: m[0], groups: m.slice(1) });
          if (m[0].length === 0) re.lastIndex++;
        }
      } else {
        const m = re.exec(text);
        if (m) matches.push({ index: m.index, text: m[0], groups: m.slice(1) });
      }

      // Build safe highlighted HTML
      let html = '';
      let cursor = 0;
      matches.forEach((mt) => {
        if (mt.index < cursor) return;
        html += esc(text.slice(cursor, mt.index));
        html += '<mark>' + esc(mt.text || '∅') + '</mark>';
        cursor = mt.index + mt.text.length;
      });
      html += esc(text.slice(cursor));
      outBox.innerHTML = html;

      if (!matches.length) {
        matchList.innerHTML = '<span style="color:var(--muted);font-size:0.8rem">Không có đoạn nào khớp.</span>';
      } else {
        matchList.innerHTML =
          '<div style="font-size:0.78rem;font-weight:800;margin-bottom:6px;color:var(--primary)">Tìm thấy ' + matches.length + ' kết quả khớp:</div>' +
          matches.map((mt, idx) => (
            '<div style="font-family:var(--mono);font-size:0.76rem;padding:4px 8px;border-radius:8px;background:var(--surface-soft);margin-bottom:4px">' +
              '#' + (idx + 1) + ' [vị trí ' + mt.index + ']: <strong>' + esc(mt.text) + '</strong>' +
              (mt.groups.length ? ' · Groups: ' + esc(JSON.stringify(mt.groups)) : '') +
            '</div>'
          )).join('');
      }
    } catch (err) {
      if (errBox) errBox.textContent = 'Lỗi Regex: ' + (err && err.message ? err.message : err);
      outBox.textContent = text;
      matchList.innerHTML = '';
    }
  };

  window.sendRegexToPythonStudio = function (mode) {
    const pat = (document.getElementById('rxPatternInp').value || '').trim();
    const sample = (document.getElementById('rxTestText').value || '').trim();
    const flagI = document.getElementById('rxFlagI') && document.getElementById('rxFlagI').checked;
    const flagM = document.getElementById('rxFlagM') && document.getElementById('rxFlagM').checked;
    const pyFlags = ['re.ASCII'].concat(flagI ? ['re.IGNORECASE'] : [], flagM ? ['re.MULTILINE'] : []).join(' | ');
    const safePat = pat.replace(/"""/g, '\\"\\"\\"');
    const safeSample = sample.replace(/"""/g, '\\"\\"\\"');
    const fnCall = mode === 'fullmatch'
      ? 'for line in text.splitlines():\n    m = re.fullmatch(pattern, line.strip(), flags)\n    print(repr(line.strip()), "->", bool(m), m.groups() if m else ())'
      : 'matches = re.findall(pattern, text, flags)\nprint("So ket qua:", len(matches))\nprint(matches)';
    const pyCode = 'import re\n\npattern = r"""' + safePat + '"""\ntext = """' + safeSample + '"""\nflags = ' + pyFlags + '\n\n' + fnCall + '\n';
    runSnippetInStudio(pyCode, 'regex_' + mode + '.py');
  };

  // --- #28 Code Studio Shortcuts (Ctrl+Enter, Ctrl+S, Auto-Indent 4 spaces) ---
  window.formatCodeStudioIndent = function () {
    const ed = document.getElementById('codeEditor');
    if (!ed) return;
    const formatted = ed.value
      .replace(/\r\n/g, '\n')
      .replace(/\t/g, '    ')
      .split('\n')
      .map((line) => line.replace(/[ \t]+$/g, ''))
      .join('\n')
      .replace(/\n{3,}/g, '\n\n');
    ed.value = formatted;
    if (typeof updateEditorStats === 'function') updateEditorStats();
    showToast('Đã tự động căn lề (Tab → 4 spaces & xóa khoảng trắng thừa)!');
  };

  // --- #29 Streak & 365-Day Heatmap ---
  let activityMap = {};

  function dateKeyOffset(daysAgo) {
    const d = new Date();
    d.setHours(12, 0, 0, 0);
    d.setDate(d.getDate() - daysAgo);
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  function loadActivity() {
    try {
      const saved = JSON.parse(safeLocalGet(ACT_KEY, '{}') || '{}');
      activityMap = (saved && typeof saved === 'object') ? saved : {};
    } catch (_e) { activityMap = {}; }
  }

  function logDailyActivity(weight) {
    const key = dateKeyOffset(0);
    activityMap[key] = (parseInt(activityMap[key], 10) || 0) + (weight || 1);
    safeLocalSet(ACT_KEY, JSON.stringify(activityMap));
    renderHeatmapUI();
  }

  function calcStreaks() {
    let cur = 0;
    let best = 0;
    let run = 0;
    let total365 = 0;
    for (let i = 364; i >= 0; i--) {
      const c = parseInt(activityMap[dateKeyOffset(i)], 10) || 0;
      total365 += c;
      if (c > 0) {
        run++;
        if (run > best) best = run;
      } else {
        run = 0;
      }
    }
    // Current streak: start from today (or yesterday if today not yet logged)
    let startOffset = (parseInt(activityMap[dateKeyOffset(0)], 10) || 0) > 0 ? 0 : 1;
    for (let i = startOffset; i < 365; i++) {
      if ((parseInt(activityMap[dateKeyOffset(i)], 10) || 0) > 0) cur++;
      else break;
    }
    return { current: cur, best: best, total365: total365 };
  }

  function renderHeatmapUI() {
    const grid = document.getElementById('heatmapGrid');
    if (!grid) return;
    const st = calcStreaks();
    const curEl = document.getElementById('streakCurVal');
    const bestEl = document.getElementById('streakBestVal');
    const totEl = document.getElementById('streakTotalVal');
    if (curEl) curEl.textContent = st.current + ' ngày';
    if (bestEl) bestEl.textContent = st.best + ' ngày';
    if (totEl) totEl.textContent = st.total365 + ' lượt';

    const cells = [];
    for (let i = 363; i >= 0; i--) {
      const key = dateKeyOffset(i);
      const cnt = parseInt(activityMap[key], 10) || 0;
      const lvl = cnt >= 5 ? 'l3' : (cnt >= 2 ? 'l2' : (cnt >= 1 ? 'l1' : ''));
      cells.push('<div class="hm-cell ' + lvl + '" title="' + key + ': ' + cnt + ' hoạt động"></div>');
    }
    grid.innerHTML = cells.join('');
  }

  // --- #30 Skill Tree (15 Weeks across 4 Phases) ---
  window.selectSkillNode = function (weekNum) {
    const w = getActiveWeeks().find((x) => x.num === weekNum);
    const box = document.getElementById('skillDetailCard');
    if (!w || !box) return;
    const scores = typeof getSavedQuizScores === 'function' ? getSavedQuizScores() : {};
    const best = typeof scores[w.num] === 'number' ? (scores[w.num] + '/10') : 'Chưa làm Quiz';
    box.innerHTML =
      '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">' +
        '<h3 style="margin:0">Week ' + esc(w.num) + ' — ' + esc(w.title) + '</h3>' +
        '<span class="badge-chip ' + (w.status === 'Hoàn thành' ? 'ok' : '') + '">' + esc(w.status) + ' · Quiz: ' + esc(best) + '</span>' +
      '</div>' +
      '<p style="margin:6px 0;font-size:0.82rem;color:var(--muted)"><strong>' + esc(w.phase) + '</strong> · ' + esc(w.note) + '</p>' +
      '<div class="week-summary" style="margin-bottom:10px">' + esc(w.flow) + '</div>' +
      '<div class="btn-bar">' +
        (w.links && w.links.folder ? '<a class="btn btn-primary" href="' + esc(w.links.folder) + '" target="_blank">Mở nguồn Drive ↗</a>' : '') +
        '<button type="button" class="btn" onclick="openCodeForWeek(\'' + esc(w.num) + '\')">Code Studio ▶</button>' +
        '<button type="button" class="btn" onclick="openQuizModal(\'' + esc(w.num) + '\')">Trắc nghiệm ✓</button>' +
        '<button type="button" class="btn" onclick="openWeekNoteModal(\'' + esc(w.num) + '\')">📝 Ghi chú</button>' +
      '</div>';
  };

  function renderSkillTreeUI() {
    const wrap = document.getElementById('skillTreeWrap');
    if (!wrap) return;
    const weeks = getActiveWeeks();
    const scores = typeof getSavedQuizScores === 'function' ? getSavedQuizScores() : {};
    const phases = [
      'Giai đoạn 1 · Nền tảng',
      'Giai đoạn 2 · Cấu trúc dữ liệu',
      'Giai đoạn 3 · Dữ liệu & Hệ thống',
      'Giai đoạn 4 · Kiến trúc & OOP'
    ];
    wrap.innerHTML = phases.map((pName) => {
      const items = weeks.filter((w) => w.phase === pName);
      const done = items.filter((w) => w.status === 'Hoàn thành').length;
      const nodesHtml = items.map((w, idx) => {
        const cls = w.status === 'Hoàn thành' ? 'done' : (w.status === 'Kế tiếp' ? 'next' : '');
        const icon = w.status === 'Hoàn thành' ? '✓' : '🔓';
        const qBadge = typeof scores[w.num] === 'number' ? (' · ' + scores[w.num] + 'đ') : '';
        return (
          (idx > 0 ? '<span class="skill-arrow">→</span>' : '') +
          '<button type="button" class="skill-node ' + cls + '" onclick="selectSkillNode(\'' + esc(w.num) + '\')">' +
            '<strong>' + icon + ' W' + esc(w.num) + esc(qBadge) + '</strong>' +
            '<small>' + esc(w.title) + '</small>' +
          '</button>'
        );
      }).join('');
      return (
        '<div class="skill-branch">' +
          '<div class="skill-branch-title"><span>' + esc(pName) + '</span><span>' + done + '/' + items.length + ' hoàn thành</span></div>' +
          '<div class="skill-nodes">' + nodesHtml + '</div>' +
        '</div>'
      );
    }).join('');
  }

  function mountStage1C2() {
    loadSnippets();
    loadActivity();

    // 1. Add extra subtabs to #viewPractice (#26 Snippets, #27 Regex, #29 Heatmap, #30 Skill Tree)
    const tabs = document.getElementById('practiceSubtabs');
    const viewPrac = document.getElementById('viewPractice');
    if (tabs && viewPrac && !document.getElementById('pracPane_snippets')) {
      tabs.insertAdjacentHTML('beforeend',
        '<button type="button" class="pill-btn" data-sub="snippets" onclick="switchPracticeSubtab(\'snippets\')">📦 Snippets</button>' +
        '<button type="button" class="pill-btn" data-sub="regex" onclick="switchPracticeSubtab(\'regex\')">🔍 Regex Lab</button>' +
        '<button type="button" class="pill-btn" data-sub="heatmap" onclick="switchPracticeSubtab(\'heatmap\')">🔥 Streak &amp; Heatmap</button>' +
        '<button type="button" class="pill-btn" data-sub="skilltree" onclick="switchPracticeSubtab(\'skilltree\')">🌳 Cây kỹ năng</button>'
      );

      viewPrac.insertAdjacentHTML('beforeend',
        // Pane 26: Snippets
        '<div id="pracPane_snippets" class="practice-pane">' +
          '<div class="card-panel" style="margin-bottom:14px">' +
            '<h3><span>+ Thêm Snippet mã nguồn riêng</span></h3>' +
            '<div class="form-field"><label for="snipNameInp">Tên mẫu code</label><input id="snipNameInp" type="text" placeholder="VD: Khung đọc file CSV + lọc điểm"></div>' +
            '<div class="form-field"><label for="snipCodeInp">Mã nguồn Python</label><textarea id="snipCodeInp" style="min-height:80px"></textarea></div>' +
            '<button type="button" class="btn btn-primary" onclick="addCustomSnippet()">💾 Lưu Snippet mới</button>' +
          '</div>' +
          '<div id="snippetListArea" class="cheat-grid"></div>' +
        '</div>' +

        // Pane 27: Regex Playground
        '<div id="pracPane_regex" class="practice-pane"><div class="study-grid">' +
          '<div class="card-panel">' +
            '<h3><span>🔍 Phòng test Regex trực quan</span></h3>' +
            '<div class="form-field"><label for="rxPatternInp">Pattern (biểu thức chính quy)</label><input id="rxPatternInp" type="text" value="(EV)-(\\d{3})" oninput="runRegexPlayground()" style="font-family:var(--mono)"></div>' +
            '<div class="btn-bar">' +
              '<label class="exam-week-chip"><input type="checkbox" id="rxFlagG" checked onchange="runRegexPlayground()"> g (global)</label>' +
              '<label class="exam-week-chip"><input type="checkbox" id="rxFlagI" onchange="runRegexPlayground()"> i (ignoreCase)</label>' +
              '<label class="exam-week-chip"><input type="checkbox" id="rxFlagM" checked onchange="runRegexPlayground()"> m (multiline)</label>' +
            '</div>' +
            '<div id="rxErrMsg" style="color:#dc2626;font-size:0.78rem;font-weight:700"></div>' +
            '<div class="form-field"><label for="rxTestText">Chuỗi thử nghiệm</label><textarea id="rxTestText" style="min-height:120px" oninput="runRegexPlayground()">EV-101 hợp lệ\nEV-205 hợp lệ\nEV-99 thiếu số\nabc-300 sai tiền tố</textarea></div>' +
            '<div class="btn-bar">' +
              '<button type="button" class="btn btn-primary" onclick="sendRegexToPythonStudio(\'findall\')">▶ Chuyển sang Python re.findall</button>' +
              '<button type="button" class="btn" onclick="sendRegexToPythonStudio(\'fullmatch\')">▶ Python re.fullmatch</button>' +
            '</div>' +
          '</div>' +
          '<div class="card-panel">' +
            '<h3><span>Tô sáng khớp thời gian thực &amp; Capture Groups</span></h3>' +
            '<div id="rxHighlightOut" class="regex-highlight-box"></div>' +
            '<div id="rxMatchesList" style="max-height:240px;overflow-y:auto"></div>' +
          '</div>' +
        '</div></div>' +

        // Pane 29: Streak & 365-Day Heatmap
        '<div id="pracPane_heatmap" class="practice-pane">' +
          '<div class="streak-pills" style="margin-bottom:14px">' +
            '<div class="stat-pill"><div class="stat-icon">🔥</div><div><small>Chuỗi liên tiếp (Current Streak)</small><strong id="streakCurVal">0 ngày</strong></div></div>' +
            '<div class="stat-pill"><div class="stat-icon">🏆</div><div><small>Kỷ lục chuỗi (Best Streak)</small><strong id="streakBestVal">0 ngày</strong></div></div>' +
            '<div class="stat-pill"><div class="stat-icon">📅</div><div><small>Tổng hoạt động 365 ngày</small><strong id="streakTotalVal">0 lượt</strong></div></div>' +
          '</div>' +
          '<div class="card-panel">' +
            '<h3><span>Bản đồ nhiệt học tập 52 tuần (kiểu GitHub)</span><small style="color:var(--muted);font-weight:600">Tự ghi nhận khi chạy Code, Pomodoro, Quiz, Đồng bộ</small></h3>' +
            '<div class="heatmap-scroll"><div class="heatmap-grid" id="heatmapGrid"></div></div>' +
          '</div>' +
        '</div>' +

        // Pane 30: Skill Tree
        '<div id="pracPane_skilltree" class="practice-pane">' +
          '<div class="card-panel" id="skillDetailCard" style="margin-bottom:14px"><span style="color:var(--muted);font-size:0.82rem">Bấm vào bất kỳ tuần nào trong sơ đồ bên dưới để xem chi tiết kỹ năng &amp; mở nhanh công cụ!</span></div>' +
          '<div class="skill-tree-wrap" id="skillTreeWrap"></div>' +
        '</div>'
      );
    }

    // 2. Enhance Code Studio (#28 Ctrl+Enter, Ctrl+S, Auto-Indent + Quick Snippet Dropdown)
    const runBtn = document.getElementById('btnRunCode');
    if (runBtn && runBtn.parentNode && !document.getElementById('btnAutoIndent')) {
      const fmtBtn = document.createElement('button');
      fmtBtn.type = 'button';
      fmtBtn.id = 'btnAutoIndent';
      fmtBtn.className = 'btn btn-lg';
      fmtBtn.textContent = '✨ Căn lề 4 space';
      fmtBtn.setAttribute('onclick', 'formatCodeStudioIndent()');
      runBtn.parentNode.appendChild(fmtBtn);

      const quickSel = document.createElement('select');
      quickSel.id = 'codeSnippetQuickSel';
      quickSel.className = 'mf-sort';
      quickSel.setAttribute('onchange', 'if(this.value){ insertSnippetById(this.value, false); this.value=""; }');
      runBtn.parentNode.appendChild(quickSel);
    }

    const codeEditorEl = document.getElementById('codeEditor');
    if (codeEditorEl && !codeEditorEl.dataset.m1cBound) {
      codeEditorEl.dataset.m1cBound = '1';
      codeEditorEl.addEventListener('keydown', function (e) {
        if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
          e.preventDefault();
          runCurrentCode();
        } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
          e.preventDefault();
          saveEditorToDrive();
        }
      });
    }

    renderSnippetsUI();
    runRegexPlayground();
    renderHeatmapUI();
    renderSkillTreeUI();
  }

  PYJ.on('codeRun', () => logDailyActivity(1));
  PYJ.on('pomodoroDone', () => logDailyActivity(2));
  PYJ.on('quizSubmitted', () => { logDailyActivity(2); renderSkillTreeUI(); });
  PYJ.on('examSubmitted', () => logDailyActivity(3));
  PYJ.on('dataLoaded', (d) => {
    if (d && !d._fromCache) logDailyActivity(1);
    renderSkillTreeUI();
  });
  PYJ.on('practiceTabChanged', function (ev) {
    if (ev.key === 'snippets') renderSnippetsUI();
    if (ev.key === 'regex') runRegexPlayground();
    if (ev.key === 'heatmap') renderHeatmapUI();
    if (ev.key === 'skilltree') renderSkillTreeUI();
  });
  PYJ.on('afterBoot', mountStage1C2);

  PYJ.cmdProviders.push(function () {
    return [
      { title: 'Mở Kho đoạn mã mẫu (Snippet Manager)', tag: 'CODE', run: () => { switchView('practice', true); switchPracticeSubtab('snippets'); } },
      { title: 'Mở Phòng test Regex trực quan (Regex Playground)', tag: 'REGEX', run: () => { switchView('practice', true); switchPracticeSubtab('regex'); } },
      { title: 'Mở Chuỗi ngày học & Heatmap 365 ngày', tag: 'STREAK', run: () => { switchView('practice', true); switchPracticeSubtab('heatmap'); } },
      { title: 'Mở Sơ đồ cây kỹ năng 15 tuần (Skill Tree)', tag: 'TREE', run: () => { switchView('practice', true); switchPracticeSubtab('skilltree'); } },
      { title: 'Tự động căn lề 4 dấu cách trong Code Studio', tag: 'CODE', run: () => formatCodeStudioIndent() }
    ];
  });
})();
