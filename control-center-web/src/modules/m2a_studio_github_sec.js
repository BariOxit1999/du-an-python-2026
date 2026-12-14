// =============================================================================
// STAGE 2A — CODE STUDIO NÂNG CAO, GITHUB API & BẢO MẬT ADMIN (#41 - #50)
// =============================================================================
(function () {
  const GH_OWNER = 'BariOxit1999';
  const GH_REPO = 'du-an-python-2026';
  const GH_CACHE_KEY = 'pyj_m2a_gh_cache';
  const GH_CACHE_TTL = 5 * 60 * 1000; // 5 phút

  // --- #41 CodeMirror 5 Lazy-Load in Code Studio ---
  let cmInstance = null;
  let cmEnabled = false;
  let cmLoaded = false;

  const EXT_TEMPLATES = {
    c: '#include <stdio.h>\nint main() {\n    int a = 12, b = 30;\n    printf("Tong C = %d\\n", a + b);\n    return 0;\n}',
    cpp: '#include <iostream>\nusing namespace std;\nint main() {\n    cout << "Xin chao tu C++ (Piston API)!" << endl;\n    return 0;\n}',
    java: 'public class Main {\n    public static void main(String[] args) {\n        System.out.println("Xin chao tu Java!");\n    }\n}',
    csharp: 'using System;\nclass Program {\n    static void Main() {\n        Console.WriteLine("Xin chao tu C#!");\n    }\n}',
    sql: 'CREATE TABLE students(name TEXT, score REAL);\nINSERT INTO students VALUES ("Bao", 9.5), ("An", 8.8);\nSELECT name, score FROM students ORDER BY score DESC;'
  };

  function loadCssOnce(href) {
    if (document.querySelector('link[href="' + href + '"]')) return;
    const l = document.createElement('link');
    l.rel = 'stylesheet';
    l.href = href;
    document.head.appendChild(l);
  }

  function loadScriptOnce(src) {
    return new Promise((resolve, reject) => {
      if (document.querySelector('script[src="' + src + '"]')) { resolve(); return; }
      const s = document.createElement('script');
      s.src = src;
      s.onload = resolve;
      s.onerror = () => reject(new Error('Không tải được: ' + src));
      document.head.appendChild(s);
    });
  }

  async function ensureCodeMirror() {
    if (cmLoaded && typeof window.CodeMirror !== 'undefined') return window.CodeMirror;
    const base = 'https://cdnjs.cloudflare.com/ajax/libs/codemirror/5.65.16/';
    loadCssOnce(base + 'codemirror.min.css');
    loadCssOnce(base + 'theme/material-darker.min.css');
    await loadScriptOnce(base + 'codemirror.min.js');
    await Promise.all([
      loadScriptOnce(base + 'mode/python/python.min.js'),
      loadScriptOnce(base + 'mode/xml/xml.min.js'),
      loadScriptOnce(base + 'mode/javascript/javascript.min.js'),
      loadScriptOnce(base + 'mode/css/css.min.js'),
      loadScriptOnce(base + 'mode/htmlmixed/htmlmixed.min.js'),
      loadScriptOnce(base + 'mode/clike/clike.min.js'),
      loadScriptOnce(base + 'mode/sql/sql.min.js'),
      loadScriptOnce(base + 'addon/edit/closebrackets.min.js')
    ]);
    cmLoaded = true;
    return window.CodeMirror;
  }

  function getCmModeName() {
    const extSel = document.getElementById('extLangSel');
    const extVal = extSel ? extSel.value : 'python';
    if (extVal === 'c' || extVal === 'cpp') return 'text/x-c++src';
    if (extVal === 'java') return 'text/x-java';
    if (extVal === 'csharp') return 'text/x-csharp';
    if (extVal === 'sql') return 'text/x-sql';
    return (typeof codeMode !== 'undefined' && codeMode === 'html') ? 'htmlmixed' : 'python';
  }

  window.pyjSyncEditorToCm = function () {
    const ed = document.getElementById('codeEditor');
    if (cmInstance && cmEnabled && ed && cmInstance.getValue() !== ed.value) {
      cmInstance.setValue(ed.value);
    }
  };

  window.toggleCodeMirrorEditor = async function () {
    const ed = document.getElementById('codeEditor');
    const btn = document.getElementById('btnToggleCM');
    if (!ed) return;

    if (cmEnabled && cmInstance) {
      ed.value = cmInstance.getValue();
      cmInstance.toTextArea();
      cmInstance = null;
      cmEnabled = false;
      if (btn) { btn.textContent = '✨ Bật CodeMirror 5'; btn.classList.remove('active'); }
      updateEditorStats();
      showToast('Đã chuyển về Textarea thuần (nhẹ nhất)');
      return;
    }

    if (btn) { btn.disabled = true; btn.textContent = 'Đang tải CodeMirror...'; }
    try {
      const CM = await ensureCodeMirror();
      cmInstance = CM.fromTextArea(ed, {
        mode: getCmModeName(),
        theme: 'material-darker',
        lineNumbers: true,
        autoCloseBrackets: true,
        indentUnit: 4,
        tabSize: 4,
        extraKeys: {
          'Ctrl-Enter': function () { runStudioOrExternal(); },
          'Ctrl-S': function () { saveEditorToDrive(); }
        }
      });
      cmInstance.on('change', function () {
        ed.value = cmInstance.getValue();
        updateEditorStats();
      });
      cmEnabled = true;
      if (btn) { btn.textContent = '📝 Textarea thuần'; btn.classList.add('active'); }
      showToast('Đã bật CodeMirror 5 (tô màu cú pháp, số dòng, tự đóng ngoặc)!');
    } catch (err) {
      showToast('Không tải được CodeMirror: ' + (err && err.message ? err.message : err));
      if (btn) btn.textContent = '✨ Bật CodeMirror 5';
    } finally {
      if (btn) btn.disabled = false;
    }
  };

  // --- #43 External Multi-Language Runner (C, C++, Java, C#, SQL via Piston API) ---
  window.onExtLangChange = function () {
    const sel = document.getElementById('extLangSel');
    if (!sel) return;
    const val = sel.value;
    const stdinWrap = document.getElementById('extStdinWrap');
    if (stdinWrap) stdinWrap.style.display = (val === 'python' || val === 'html') ? 'none' : 'flex';
    if (val === 'python') {
      setCodeMode('python');
    } else if (val === 'html') {
      setCodeMode('html');
    } else {
      document.getElementById('consoleOut').style.display = 'block';
      document.getElementById('htmlPreviewFrame').style.display = 'none';
      document.getElementById('editorTitle').textContent = 'Trình soạn thảo ' + val.toUpperCase() + ' (Piston API)';
      document.getElementById('outputTitle').textContent = 'Terminal Output (' + val.toUpperCase() + ')';
      document.getElementById('pyStatusBadge').textContent = 'Piston Cloud';
      if (EXT_TEMPLATES[val]) {
        document.getElementById('codeEditor').value = EXT_TEMPLATES[val];
        window.pyjSyncEditorToCm();
        updateEditorStats();
      }
    }
    if (cmInstance && cmEnabled) cmInstance.setOption('mode', getCmModeName());
  };

  window.runStudioOrExternal = function () {
    const sel = document.getElementById('extLangSel');
    const lang = sel ? sel.value : 'python';
    if (lang === 'python' || lang === 'html') {
      runCurrentCode();
      return;
    }
    const out = document.getElementById('consoleOut');
    const code = document.getElementById('codeEditor').value;
    const stdin = document.getElementById('extStdinInp') ? document.getElementById('extStdinInp').value : '';
    if (typeof google === 'undefined' || !google.script || !google.script.run) {
      out.textContent = '[Thông báo] Chạy C/C++/Java/C#/SQL qua Piston API cần chạy trên Google Apps Script Web App.';
      return;
    }
    out.textContent = 'Đang gửi mã ' + lang.toUpperCase() + ' tới Piston API qua Apps Script...\n';
    google.script.run
      .withSuccessHandler((res) => {
        if (!res) { out.textContent = '[Lỗi] Không nhận được phản hồi.'; return; }
        const parts = [];
        if (res.language) parts.push('=== ' + res.language.toUpperCase() + ' ' + (res.version || '') + ' (exit ' + (res.code || 0) + ') ===');
        if (res.stdout) parts.push(res.stdout);
        if (res.stderr) parts.push('[STDERR]\n' + res.stderr);
        out.textContent = parts.join('\n') || '(Chạy xong — không có output)';
        PYJ.emit('codeRun', { mode: lang });
      })
      .withFailureHandler((err) => {
        out.textContent = '[LỖI PISTON API] ' + (err && err.message ? err.message : err);
      })
      .runExternalCode(lang, code, stdin);
  };

  // --- #42 Mini AutoGrade in Browser (Pyodide Test Cases Runner) ---
  window.toggleMiniAutoGrade = function () {
    const panel = document.getElementById('miniAutoGradePanel');
    if (panel) panel.classList.toggle('open');
  };

  window.loadMiniAutoGradeSample = function () {
    const ed = document.getElementById('codeEditor');
    const tc = document.getElementById('agTestCasesInp');
    if (ed) {
      ed.value = 'a = int(input())\nb = int(input())\nprint(a + b)\n';
      window.pyjSyncEditorToCm();
      updateEditorStats();
    }
    if (tc) {
      tc.value = JSON.stringify([
        { input: '3\n4', expected: '7' },
        { input: '-5\n10', expected: '5' },
        { input: '0\n0', expected: '0' }
      ], null, 2);
    }
    showToast('Đã nạp bài mẫu + 3 test cases Mini AutoGrade');
  };

  window.runMiniAutoGrade = async function () {
    const rawJson = (document.getElementById('agTestCasesInp').value || '').trim();
    const outBox = document.getElementById('agResultArea');
    const code = document.getElementById('codeEditor').value;
    if (!rawJson) { showToast('Hãy nhập danh sách JSON test cases trước'); return; }
    let cases;
    try {
      cases = JSON.parse(rawJson);
      if (!Array.isArray(cases) || !cases.length) throw new Error('JSON phải là mảng các object {input, expected}.');
    } catch (err) {
      outBox.innerHTML = '<div class="state-box error" style="padding:14px">Lỗi định dạng JSON test case: ' + esc(err.message) + '</div>';
      return;
    }

    outBox.innerHTML = '<div class="state-box" style="padding:14px">Đang chạy ' + cases.length + ' test case trên Pyodide...</div>';
    try {
      const py = await ensurePyodide();
      const results = [];
      for (let i = 0; i < cases.length; i++) {
        const tc = cases[i] || {};
        const inLines = String(tc.input || '').split(/\r?\n/);
        let ptr = 0;
        let captured = '';
        let errTxt = '';
        py.setStdout({ batched: (msg) => { captured += (captured ? '\n' : '') + msg; } });
        py.setStderr({ batched: (msg) => { errTxt += (errTxt ? '\n' : '') + msg; } });
        py.globals.set('_ag_in', () => (ptr < inLines.length ? inLines[ptr++] : ''));
        await py.runPythonAsync('import builtins\nbuiltins.input = lambda prompt="": _ag_in()');
        try {
          await py.runPythonAsync(code);
        } catch (runErr) {
          errTxt = runErr && runErr.message ? runErr.message : String(runErr);
        }
        const expected = String(tc.expected || '').trim();
        const actual = (errTxt ? '[ERR] ' + errTxt : captured).trim();
        const passed = !errTxt && actual === expected;
        results.push({ idx: i + 1, input: String(tc.input || ''), expected: expected, actual: actual, passed: passed });
      }
      const passCnt = results.filter((r) => r.passed).length;
      outBox.innerHTML =
        '<div style="margin-bottom:8px;font-weight:800;font-size:0.86rem">Kết quả tự chấm: <span class="' + (passCnt === results.length ? 'ag-pass' : 'ag-fail') + '">' + passCnt + ' / ' + results.length + ' PASS</span></div>' +
        '<div class="table-card" style="padding:10px"><table><thead><tr><th>#</th><th>Input</th><th>Expected</th><th>Actual</th><th>Kết quả</th></tr></thead><tbody>' +
        results.map((r) => (
          '<tr><td>' + r.idx + '</td>' +
          '<td style="font-family:var(--mono);font-size:0.74rem;white-space:pre-wrap">' + esc(r.input) + '</td>' +
          '<td style="font-family:var(--mono);font-size:0.74rem;white-space:pre-wrap">' + esc(r.expected) + '</td>' +
          '<td style="font-family:var(--mono);font-size:0.74rem;white-space:pre-wrap">' + esc(r.actual) + '</td>' +
          '<td class="' + (r.passed ? 'ag-pass' : 'ag-fail') + '">' + (r.passed ? '✓ PASS' : '✕ FAIL') + '</td></tr>'
        )).join('') + '</tbody></table></div>';
      PYJ.emit('codeRun', { mode: 'autograde' });
    } catch (err) {
      outBox.innerHTML = '<div class="state-box error" style="padding:14px">Lỗi Pyodide: ' + esc(err && err.message ? err.message : err) + '</div>';
    }
  };

  // --- #44 Download Week ZIP (JSZip Lazy-load) ---
  async function ensureJsZip() {
    if (typeof window.JSZip !== 'undefined') return window.JSZip;
    await loadScriptOnce('https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js');
    return window.JSZip;
  }

  window.downloadWeekZip = async function (weekNum) {
    const pad = String(weekNum || '01').padStart(2, '0');
    if (typeof google === 'undefined' || !google.script || !google.script.run) {
      showToast('Tải gói ZIP thư mục tuần cần chạy trên Google Apps Script Web App');
      return;
    }
    showToast('Đang gom file Week ' + pad + ' từ Drive để nén ZIP...');
    google.script.run
      .withSuccessHandler(async (res) => {
        try {
          if (!res || !Array.isArray(res.files) || !res.files.length) {
            showToast('Week ' + pad + ' chưa có file mã nguồn để nén ZIP');
            return;
          }
          const JSZipLib = await ensureJsZip();
          const zip = new JSZipLib();
          res.files.forEach((f) => zip.file(f.path, f.content || ''));
          const blob = await zip.generateAsync({ type: 'blob' });
          triggerFileDownload(blob, 'week-' + pad + '.zip');
          showToast('Đã tải week-' + pad + '.zip (' + res.files.length + ' tệp)!');
        } catch (err) {
          showToast('Lỗi nén ZIP: ' + (err && err.message ? err.message : err));
        }
      })
      .withFailureHandler((err) => showToast('Lỗi tải tuần ZIP: ' + (err && err.message ? err.message : err)))
      .getWeekBundleForZip(pad);
  };

  // --- #45 Live GitHub Activity (5-min cache) + #46 GitHub File Browser -> Code Studio ---
  let ghCurrentPath = '';

  function decodeBase64Utf8(b64) {
    const bin = atob(String(b64 || '').replace(/\s/g, ''));
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    if (typeof TextDecoder !== 'undefined') return new TextDecoder('utf-8').decode(bytes);
    return decodeURIComponent(escape(bin));
  }

  window.loadGitHubLiveActivity = async function (forceRefresh) {
    const statsEl = document.getElementById('ghStatsRow');
    const commitsEl = document.getElementById('ghCommitsList');
    if (!statsEl || !commitsEl) return;

    if (!forceRefresh) {
      try {
        const cached = JSON.parse(safeLocalGet(GH_CACHE_KEY, 'null') || 'null');
        if (cached && cached.ts && (Date.now() - cached.ts) < GH_CACHE_TTL) {
          renderGitHubData(cached.repo, cached.branchesCount, cached.commits, true);
          return;
        }
      } catch (_e) {}
    }

    commitsEl.innerHTML = '<div class="state-box" style="padding:18px">Đang gọi GitHub REST API công khai...</div>';
    try {
      const base = 'https://api.github.com/repos/' + GH_OWNER + '/' + GH_REPO;
      const [repoResp, brResp, cmResp] = await Promise.all([
        fetch(base),
        fetch(base + '/branches'),
        fetch(base + '/commits?per_page=10')
      ]);
      if (!repoResp.ok) throw new Error('GitHub API HTTP ' + repoResp.status);
      const repo = await repoResp.json();
      const branches = brResp.ok ? await brResp.json() : [];
      const commits = cmResp.ok ? await cmResp.json() : [];
      const brCount = Array.isArray(branches) ? branches.length : 1;
      safeLocalSet(GH_CACHE_KEY, JSON.stringify({ ts: Date.now(), repo: repo, branchesCount: brCount, commits: commits }));
      renderGitHubData(repo, brCount, commits, false);
    } catch (err) {
      commitsEl.innerHTML = '<div class="state-box error" style="padding:16px">Không gọi được GitHub API: ' + esc(err && err.message ? err.message : err) + '</div>';
    }
  };

  function renderGitHubData(repo, brCount, commits, fromCache) {
    const statsEl = document.getElementById('ghStatsRow');
    const commitsEl = document.getElementById('ghCommitsList');
    const pushed = repo && repo.pushed_at ? new Date(repo.pushed_at).toLocaleString('vi-VN') : '-';
    statsEl.innerHTML =
      '<div class="health-tile"><small style="color:var(--muted)">Repository</small><strong>' + esc((repo && repo.full_name) || (GH_OWNER + '/' + GH_REPO)) + '</strong></div>' +
      '<div class="health-tile"><small style="color:var(--muted)">Stars / Forks</small><strong>★ ' + ((repo && repo.stargazers_count) || 0) + ' · ⑂ ' + ((repo && repo.forks_count) || 0) + '</strong></div>' +
      '<div class="health-tile"><small style="color:var(--muted)">Số nhánh (Branches)</small><strong>' + brCount + ' nhánh (' + esc((repo && repo.default_branch) || 'main') + ')</strong></div>' +
      '<div class="health-tile"><small style="color:var(--muted)">Push gần nhất ' + (fromCache ? '(Cache 5p)' : '(Live)') + '</small><strong>' + esc(pushed) + '</strong></div>';

    if (!Array.isArray(commits) || !commits.length) {
      commitsEl.innerHTML = '<div class="state-box" style="padding:14px">Không có commit nào.</div>';
      return;
    }
    commitsEl.innerHTML = commits.map((c) => {
      const sha = String(c.sha || '').slice(0, 7);
      const msg = (c.commit && c.commit.message) ? c.commit.message.split('\n')[0] : '';
      const dt = (c.commit && c.commit.author && c.commit.author.date) ? new Date(c.commit.author.date).toLocaleString('vi-VN') : '';
      return (
        '<div class="gh-commit-row">' +
          '<div style="min-width:0"><strong>' + esc(msg) + '</strong><br><small style="color:var(--muted)">' + esc(dt) + '</small></div>' +
          '<a href="' + esc(c.html_url || '#') + '" target="_blank" rel="noopener">' + esc(sha) + ' ↗</a>' +
        '</div>'
      );
    }).join('');
  }

  window.browseGitHubPath = async function (subPath) {
    ghCurrentPath = String(subPath || '').replace(/^\/+|\/+$/g, '');
    const listEl = document.getElementById('ghTreeList');
    const pathLbl = document.getElementById('ghCurPathLbl');
    if (pathLbl) pathLbl.textContent = '/' + ghCurrentPath;
    if (!listEl) return;
    listEl.innerHTML = '<div class="state-box" style="padding:14px">Đang đọc cây thư mục GitHub...</div>';
    try {
      const url = 'https://api.github.com/repos/' + GH_OWNER + '/' + GH_REPO + '/contents/' + ghCurrentPath;
      const resp = await fetch(url);
      if (!resp.ok) throw new Error('HTTP ' + resp.status);
      const items = await resp.json();
      if (!Array.isArray(items)) throw new Error('Không phải thư mục');
      items.sort((a, b) => (a.type === b.type ? a.name.localeCompare(b.name) : (a.type === 'dir' ? -1 : 1)));

      const rows = [];
      if (ghCurrentPath) {
        const parent = ghCurrentPath.split('/').slice(0, -1).join('/');
        rows.push('<button type="button" class="gh-tree-item" onclick="browseGitHubPath(\'' + esc(parent) + '\')"><span>⬆ .. (Quay lên)</span><small>DIR</small></button>');
      }
      items.forEach((it) => {
        if (it.type === 'dir') {
          rows.push('<button type="button" class="gh-tree-item" onclick="browseGitHubPath(\'' + esc(it.path) + '\')"><span>📁 ' + esc(it.name) + '</span><small>Mở →</small></button>');
        } else if (/\.(py|md|html|htm|css|js|json|txt|gs)$/i.test(it.name)) {
          rows.push('<button type="button" class="gh-tree-item" onclick="loadGitHubFileToStudio(\'' + esc(it.path) + '\')"><span>📄 ' + esc(it.name) + '</span><small>Nạp vào Studio ▶</small></button>');
        }
      });
      listEl.innerHTML = rows.join('') || '<div class="state-box" style="padding:14px">Không có file mã nguồn trong thư mục này.</div>';
    } catch (err) {
      listEl.innerHTML = '<div class="state-box error" style="padding:14px">Lỗi đọc GitHub Contents API: ' + esc(err && err.message ? err.message : err) + '</div>';
    }
  };

  window.loadGitHubFileToStudio = async function (filePath) {
    showToast('Đang tải ' + filePath + ' từ GitHub...');
    try {
      const url = 'https://api.github.com/repos/' + GH_OWNER + '/' + GH_REPO + '/contents/' + filePath;
      const resp = await fetch(url);
      if (!resp.ok) throw new Error('HTTP ' + resp.status);
      const data = await resp.json();
      const content = data.encoding === 'base64' ? decodeBase64Utf8(data.content) : (data.content || '');
      const ed = document.getElementById('codeEditor');
      const fn = document.getElementById('csFileName');
      if (ed) ed.value = content;
      if (fn) fn.value = data.name || 'github_file.py';
      PYJ_LAST_DRIVE_CODE = content;
      PYJ_LAST_DRIVE_FILE = data.name || '';
      if (/\.html?$/i.test(data.name || '')) setCodeMode('html');
      else setCodeMode('python');
      window.pyjSyncEditorToCm();
      updateEditorStats();
      switchView('code', true);
      showToast('Đã nạp ' + data.name + ' từ GitHub vào Code Studio!');
    } catch (err) {
      showToast('Lỗi nạp file GitHub: ' + (err && err.message ? err.message : err));
    }
  };

  // --- #47 Drive Repo Auditor ---
  window.runDriveAudit = function () {
    const out = document.getElementById('driveAuditOut');
    if (!out) return;
    if (typeof google === 'undefined' || !google.script || !google.script.run) {
      out.innerHTML = '<div class="state-box">Repo Auditor quét Google Drive trực tiếp trên Google Apps Script Web App.</div>';
      return;
    }
    out.innerHTML = '<div class="state-box">Đang kiểm tra 15 thư mục tuần trên Google Drive...</div>';
    google.script.run
      .withSuccessHandler((res) => {
        if (!res || !Array.isArray(res.items)) return;
        out.innerHTML =
          '<div style="margin-bottom:10px;display:flex;justify-content:space-between;align-items:center">' +
            '<strong>Đạt chuẩn: ' + res.healthyCount + ' / ' + res.total + ' tuần</strong>' +
            '<small style="color:var(--muted)">Kiểm tra lúc: ' + esc(res.checkedAt) + '</small>' +
          '</div>' +
          '<div class="table-card"><table><thead><tr><th>Tuần</th><th>Chủ đề</th><th>Số file .py</th><th>Cảnh báo</th><th>Trạng thái</th></tr></thead><tbody>' +
          res.items.map((r) => (
            '<tr><td><strong>Week ' + esc(r.week) + '</strong></td><td>' + esc(r.title) + '</td><td>' + (r.pyCount || 0) + '</td>' +
            '<td>' + (r.issues && r.issues.length ? esc(r.issues.join(' · ')) : 'Đầy đủ chuẩn') + '</td>' +
            '<td><span class="tag ' + (r.ok ? 'tag-done' : 'tag-next') + '">' + (r.ok ? '✓ KHỎE' : '⚠ THIẾU') + '</span></td></tr>'
          )).join('') + '</tbody></table></div>';
      })
      .withFailureHandler((err) => {
        out.innerHTML = '<div class="state-box error">Lỗi kiểm tra Drive: ' + esc(err && err.message ? err.message : err) + '</div>';
      })
      .auditDriveRepository();
  };

  // --- #49 System Health Panel (Admin) & #50 Audit Logs (Admin) ---
  window.loadSystemHealthPanel = function () {
    const out = document.getElementById('sysHealthOut');
    if (!out) return;
    if (typeof google === 'undefined' || !google.script || !google.script.run) {
      out.innerHTML = '<div class="state-box">Bảng Sức khỏe hệ thống chạy trên Apps Script Web App.</div>';
      return;
    }
    if (!ensureAdminOrPrompt('Đăng nhập Admin để kiểm tra Sức khỏe hệ thống & trạng thái Script Properties.')) return;
    out.innerHTML = '<div class="state-box">Đang kiểm tra Drive, DB Sheets, MailApp quota &amp; Script Properties...</div>';
    google.script.run
      .withSuccessHandler((res) => {
        const props = (res && res.properties) || {};
        const propTiles = Object.keys(props).map((k) => (
          '<div class="health-tile"><small style="color:var(--muted)">Property: <code>' + esc(k) + '</code></small>' +
          '<strong style="color:' + (props[k] ? 'var(--ok)' : 'var(--muted)') + '">' + (props[k] ? '✓ Đã cấu hình' : '○ Chưa có') + '</strong></div>'
        )).join('');
        out.innerHTML =
          '<div class="health-grid" style="margin-bottom:12px">' +
            '<div class="health-tile"><small style="color:var(--muted)">Kết nối Google Drive</small><strong style="color:' + (res.driveOk ? 'var(--ok)' : '#dc2626') + '">' + (res.driveOk ? '✓ Kết nối OK (' + esc(res.rootName) + ')' : '✕ Lỗi: ' + esc(res.rootName)) + '</strong></div>' +
            '<div class="health-tile"><small style="color:var(--muted)">App Database Sheets</small><strong>' + esc(res.dbName) + ' (' + res.dbSheetsCount + ' sheets)</strong>' + (res.dbUrl ? '<a href="' + esc(res.dbUrl) + '" target="_blank" style="color:var(--primary);font-size:0.74rem">Mở DB Sheet ↗</a>' : '') + '</div>' +
            '<div class="health-tile"><small style="color:var(--muted)">Hạn mức Gmail hôm nay</small><strong>' + (res.mailQuota >= 0 ? res.mailQuota + ' thư còn lại' : 'N/A') + '</strong></div>' +
            '<div class="health-tile"><small style="color:var(--muted)">Model Gemini mặc định</small><strong>' + esc(res.geminiModel) + '</strong></div>' +
          '</div>' +
          '<div style="font-size:0.8rem;font-weight:800;margin-bottom:8px">Trạng thái khóa bí mật trong Script Properties (không hiển thị giá trị thật):</div>' +
          '<div class="health-grid">' + propTiles + '</div>';
      })
      .withFailureHandler((err) => {
        if (handleAdminErrorIfNeeded(err)) return;
        out.innerHTML = '<div class="state-box error">Lỗi kiểm tra hệ thống: ' + esc(err && err.message ? err.message : err) + '</div>';
      })
      .getSystemHealth(adminSession.token);
  };

  let cachedSysLogs = [];
  window.loadSystemLogsPanel = function () {
    const out = document.getElementById('sysLogsOut');
    if (!out) return;
    if (typeof google === 'undefined' || !google.script || !google.script.run) {
      out.innerHTML = '<div class="state-box">Nhật ký hệ thống (System_Logs) chạy trên Apps Script Web App.</div>';
      return;
    }
    if (!ensureAdminOrPrompt('Đăng nhập Admin để xem 50 dòng Nhật ký hệ thống (System_Logs).')) return;
    out.innerHTML = '<div class="state-box">Đang tải 50 dòng Audit Log gần nhất...</div>';
    google.script.run
      .withSuccessHandler((res) => {
        cachedSysLogs = (res && res.logs) || [];
        renderSystemLogsTable();
      })
      .withFailureHandler((err) => {
        if (handleAdminErrorIfNeeded(err)) return;
        out.innerHTML = '<div class="state-box error">Lỗi tải Nhật ký hệ thống: ' + esc(err && err.message ? err.message : err) + '</div>';
      })
      .getSystemLogs(adminSession.token);
  };

  window.renderSystemLogsTable = function () {
    const out = document.getElementById('sysLogsOut');
    if (!out) return;
    const q = (document.getElementById('sysLogSearchInp') ? document.getElementById('sysLogSearchInp').value : '').trim().toLowerCase();
    const list = cachedSysLogs.filter((r) => !q || (r.Timestamp + ' ' + r.Action + ' ' + r.Actor + ' ' + r.Detail).toLowerCase().includes(q));
    if (!list.length) {
      out.innerHTML = '<div class="state-box" style="padding:16px">Chưa có dòng nhật ký phù hợp.</div>';
      return;
    }
    out.innerHTML = '<div class="table-card"><table><thead><tr><th>Thời gian</th><th>Hành động</th><th>Người thực hiện</th><th>Chi tiết</th></tr></thead><tbody>' +
      list.map((r) => '<tr><td style="font-family:var(--mono);font-size:0.75rem">' + esc(r.Timestamp) + '</td><td><span class="badge-chip">' + esc(r.Action) + '</span></td><td>' + esc(r.Actor) + '</td><td>' + esc(r.Detail) + '</td></tr>').join('') +
      '</tbody></table></div>';
  };

  window.switchDevOpsSubtab = function (key) {
    document.querySelectorAll('#viewDevOps .devops-subtabs .pill-btn').forEach((b) => b.classList.toggle('active', b.dataset.sub === key));
    document.querySelectorAll('#viewDevOps .devops-pane').forEach((p) => p.classList.toggle('active', p.id === 'devopsPane_' + key));
    if (key === 'github') { loadGitHubLiveActivity(false); browseGitHubPath(ghCurrentPath); }
    if (key === 'auditor') runDriveAudit();
    if (key === 'health') loadSystemHealthPanel();
    if (key === 'logs') loadSystemLogsPanel();
  };

  function mountStage2A() {
    // 1. Enhance Code Studio: CodeMirror toggle, External Lang bar (#43), Mini AutoGrade (#42)
    const driveBar = document.querySelector('#viewCode .drive-code-bar');
    if (driveBar && !document.getElementById('extLangBar')) {
      const bar = document.createElement('div');
      bar.id = 'extLangBar';
      bar.className = 'ext-lang-bar';
      bar.innerHTML =
        '<strong style="font-size:0.78rem">Ngôn ngữ:</strong>' +
        '<select id="extLangSel" class="mf-sort" onchange="onExtLangChange()">' +
          '<option value="python">Python 3 (Pyodide Offline)</option>' +
          '<option value="html">HTML / CSS / JS Live</option>' +
          '<option value="c">C (Piston API)</option>' +
          '<option value="cpp">C++ (Piston API)</option>' +
          '<option value="java">Java (Piston API)</option>' +
          '<option value="csharp">C# (Piston API)</option>' +
          '<option value="sql">SQLite / SQL (Piston API)</option>' +
        '</select>' +
        '<button type="button" class="btn" id="btnToggleCM" onclick="toggleCodeMirrorEditor()">✨ Bật CodeMirror 5</button>' +
        '<button type="button" class="btn" onclick="toggleMiniAutoGrade()">🧪 Mini AutoGrade</button>' +
        '<button type="button" class="btn" onclick="switchView(\'devops\', true); switchDevOpsSubtab(\'github\');">⌘ Mở file từ GitHub</button>' +
        '<div id="extStdinWrap" style="display:none;align-items:center;gap:6px;flex:1;min-width:180px">' +
          '<input id="extStdinInp" type="text" placeholder="stdin tùy chọn cho C/C++/Java..." style="flex:1;padding:6px 10px;border-radius:999px;border:1px solid var(--border);background:var(--surface-soft);color:var(--ink);font-size:0.76rem">' +
        '</div>';
      driveBar.parentNode.insertBefore(bar, driveBar.nextSibling);
    }

    const runBtn = document.getElementById('btnRunCode');
    if (runBtn) runBtn.setAttribute('onclick', 'runStudioOrExternal()');

    const viewCode = document.getElementById('viewCode');
    if (viewCode && !document.getElementById('miniAutoGradePanel')) {
      const ag = document.createElement('div');
      ag.id = 'miniAutoGradePanel';
      ag.className = 'autograde-panel';
      ag.innerHTML =
        '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">' +
          '<strong>🧪 Mini AutoGrade — Tự chấm nhiều Test Cases trên Pyodide</strong>' +
          '<div class="btn-bar">' +
            '<button type="button" class="btn" onclick="loadMiniAutoGradeSample()">Nạp bài &amp; Test mẫu</button>' +
            '<button type="button" class="btn btn-primary" onclick="runMiniAutoGrade()">▶ Chạy chấm điểm</button>' +
          '</div>' +
        '</div>' +
        '<div class="form-field"><label for="agTestCasesInp">Danh sách Test Cases (JSON mảng {"input": "...", "expected": "..."})</label>' +
        '<textarea id="agTestCasesInp" style="min-height:90px">[{"input": "3\\n4", "expected": "7"}, {"input": "10\\n5", "expected": "15"}]</textarea></div>' +
        '<div id="agResultArea"></div>';
      viewCode.appendChild(ag);
    }

    // 2. Sidebar nav button + #viewDevOps (#45, #46, #47, #49, #50)
    const navGroup = document.querySelector('#sidebar .nav-group');
    if (navGroup && !document.getElementById('navDevOps')) {
      const btn = document.createElement('button');
      btn.className = 'nav-btn';
      btn.id = 'navDevOps';
      btn.setAttribute('onclick', "switchView('devops')");
      btn.innerHTML = '<span class="nav-left"><span class="nav-dot"></span>GitHub &amp; Hệ thống</span><span class="nav-count">2A</span>';
      navGroup.appendChild(btn);
    }

    const main = document.getElementById('mainWorkspace');
    if (main && !document.getElementById('viewDevOps')) {
      const sec = document.createElement('section');
      sec.id = 'viewDevOps';
      sec.className = 'view';
      sec.innerHTML =
        '<div class="sec-head" style="margin-bottom:12px">' +
          '<h2>GitHub Trực tiếp, Kiểm toán Drive &amp; Quản trị Hệ thống</h2>' +
          '<button type="button" class="pill-btn" onclick="switchView(\'catalog\')">← Danh mục</button>' +
        '</div>' +
        '<div class="devops-subtabs">' +
          '<button type="button" class="pill-btn active" data-sub="github" onclick="switchDevOpsSubtab(\'github\')">⌘ GitHub Live &amp; Cây file</button>' +
          '<button type="button" class="pill-btn" data-sub="auditor" onclick="switchDevOpsSubtab(\'auditor\')">🔎 Kiểm toán Drive</button>' +
          '<button type="button" class="pill-btn" data-sub="health" onclick="switchDevOpsSubtab(\'health\')">🩺 Sức khỏe Hệ thống (Admin)</button>' +
          '<button type="button" class="pill-btn" data-sub="logs" onclick="switchDevOpsSubtab(\'logs\')">📜 Nhật ký Audit Log (Admin)</button>' +
        '</div>' +

        // Sub-pane GitHub (#45 + #46)
        '<div id="devopsPane_github" class="devops-pane active">' +
          '<div class="health-grid" id="ghStatsRow" style="margin-bottom:14px"></div>' +
          '<div class="study-grid">' +
            '<div class="card-panel">' +
              '<h3><span>10 Commit mới nhất</span><button type="button" class="btn" onclick="loadGitHubLiveActivity(true)">↻ Làm mới</button></h3>' +
              '<div id="ghCommitsList" style="display:flex;flex-direction:column;gap:8px;max-height:420px;overflow-y:auto"></div>' +
            '</div>' +
            '<div class="card-panel">' +
              '<h3><span>Duyệt file GitHub → Code Studio</span><small id="ghCurPathLbl" style="font-family:var(--mono);color:var(--muted)">/</small></h3>' +
              '<div id="ghTreeList" style="display:flex;flex-direction:column;gap:6px;max-height:420px;overflow-y:auto"></div>' +
            '</div>' +
          '</div>' +
        '</div>' +

        // Sub-pane Drive Auditor (#47)
        '<div id="devopsPane_auditor" class="devops-pane"><div class="card-panel">' +
          '<h3><span>🔎 Kiểm tra sức khỏe 15 thư mục tuần trên Drive</span><button type="button" class="btn btn-primary" onclick="runDriveAudit()">Quét ngay</button></h3>' +
          '<div id="driveAuditOut">Bấm "Quét ngay" để kiểm tra thiếu README.md, exercises/, checks/ hoặc file .py.</div>' +
        '</div></div>' +

        // Sub-pane System Health (#49)
        '<div id="devopsPane_health" class="devops-pane"><div class="card-panel">' +
          '<h3><span>🩺 Bảng sức khỏe hệ thống (Admin)</span><button type="button" class="btn btn-primary" onclick="loadSystemHealthPanel()">↻ Kiểm tra ngay</button></h3>' +
          '<div id="sysHealthOut"></div>' +
        '</div></div>' +

        // Sub-pane System Logs (#50)
        '<div id="devopsPane_logs" class="devops-pane"><div class="card-panel">' +
          '<h3><span>📜 Nhật ký hệ thống — 50 dòng mới nhất (System_Logs)</span><button type="button" class="btn btn-primary" onclick="loadSystemLogsPanel()">↻ Tải lại</button></h3>' +
          '<div class="form-field"><input id="sysLogSearchInp" type="search" placeholder="Lọc theo hành động (ADMIN_LOGIN, SAVE_CODE, EXPORT...)..." oninput="renderSystemLogsTable()"></div>' +
          '<div id="sysLogsOut"></div>' +
        '</div></div>';
      main.appendChild(sec);
    }
  }

  PYJ.registerView('devops', 'viewDevOps', 'navDevOps');
  PYJ.cardActions.push(function (w) {
    return '<button type="button" class="btn" onclick="downloadWeekZip(\'' + esc(w.num) + '\')" title="Tải trọn bộ bài tập tuần dạng .zip">📦 ZIP</button>';
  });
  PYJ.on('viewSwitched', function (ev) {
    if (ev.name === 'devops') {
      loadGitHubLiveActivity(false);
      browseGitHubPath(ghCurrentPath);
    }
  });
  PYJ.on('afterBoot', mountStage2A);

  PYJ.cmdProviders.push(function () {
    return [
      { title: 'Mở GitHub Live & Duyệt file GitHub → Code Studio', tag: 'GH', run: () => { switchView('devops', true); switchDevOpsSubtab('github'); } },
      { title: 'Bật / Tắt CodeMirror 5 trong Code Studio', tag: 'CODE', run: () => { switchView('code', true); toggleCodeMirrorEditor(); } },
      { title: 'Mở Mini AutoGrade tự chấm Test Cases', tag: 'TEST', run: () => { switchView('code', true); toggleMiniAutoGrade(); } },
      { title: 'Chạy Kiểm toán kho Google Drive (Repo Auditor)', tag: 'AUDIT', run: () => { switchView('devops', true); switchDevOpsSubtab('auditor'); } },
      { title: 'Xem Sức khỏe Hệ thống & Trạng thái Keys (Admin)', tag: 'ADMIN', run: () => { switchView('devops', true); switchDevOpsSubtab('health'); } },
      { title: 'Xem Nhật ký Audit Log — System_Logs (Admin)', tag: 'LOG', run: () => { switchView('devops', true); switchDevOpsSubtab('logs'); } }
    ];
  });
})();
