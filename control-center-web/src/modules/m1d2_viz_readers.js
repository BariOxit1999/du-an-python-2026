// =============================================================================
// STAGE 1D (PHẦN 2) — ALGO VISUALIZER, MD/PDF READER, DIFF VIEWER, SPLIT SCREEN (#37-#40)
// =============================================================================
(function () {
  // --- #37 Algorithm Visualizer (Bubble, Selection, Quick Sort + Stack & Queue) ---
  let vizArr = [38, 15, 72, 24, 56, 12, 85, 44, 63, 29];
  let vizSteps = [];
  let vizIdx = 0;
  let vizTimer = null;
  let vizSpeed = 240;
  let dsItems = [10, 20, 30];

  function genBubbleSteps(arr) {
    const a = arr.slice();
    const steps = [{ arr: a.slice(), cmp: [], swap: [], sorted: [], msg: 'Bắt đầu Bubble Sort' }];
    const n = a.length;
    const done = [];
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n - i - 1; j++) {
        steps.push({ arr: a.slice(), cmp: [j, j + 1], swap: [], sorted: done.slice(), msg: 'So sánh a[' + j + ']=' + a[j] + ' và a[' + (j + 1) + ']=' + a[j + 1] });
        if (a[j] > a[j + 1]) {
          const t = a[j]; a[j] = a[j + 1]; a[j + 1] = t;
          steps.push({ arr: a.slice(), cmp: [], swap: [j, j + 1], sorted: done.slice(), msg: 'Hoán đổi vị trí ' + j + ' ↔ ' + (j + 1) });
        }
      }
      done.push(n - 1 - i);
    }
    steps.push({ arr: a.slice(), cmp: [], swap: [], sorted: a.map((_, i) => i), msg: 'Hoàn tất Bubble Sort!' });
    return steps;
  }

  function genSelectionSteps(arr) {
    const a = arr.slice();
    const steps = [{ arr: a.slice(), cmp: [], swap: [], sorted: [], msg: 'Bắt đầu Selection Sort' }];
    const done = [];
    for (let i = 0; i < a.length; i++) {
      let minIdx = i;
      for (let j = i + 1; j < a.length; j++) {
        steps.push({ arr: a.slice(), cmp: [minIdx, j], swap: [], sorted: done.slice(), msg: 'Tìm min từ vị trí ' + i + ': so sánh a[' + minIdx + '] và a[' + j + ']' });
        if (a[j] < a[minIdx]) minIdx = j;
      }
      if (minIdx !== i) {
        const t = a[i]; a[i] = a[minIdx]; a[minIdx] = t;
        steps.push({ arr: a.slice(), cmp: [], swap: [i, minIdx], sorted: done.slice(), msg: 'Đưa giá trị nhỏ nhất ' + a[i] + ' về vị trí ' + i });
      }
      done.push(i);
    }
    steps.push({ arr: a.slice(), cmp: [], swap: [], sorted: a.map((_, i) => i), msg: 'Hoàn tất Selection Sort!' });
    return steps;
  }

  function genQuickSteps(arr) {
    const a = arr.slice();
    const steps = [{ arr: a.slice(), cmp: [], swap: [], sorted: [], pivot: -1, msg: 'Bắt đầu Quick Sort' }];
    const sorted = [];
    function qs(lo, hi) {
      if (lo > hi) return;
      if (lo === hi) { sorted.push(lo); return; }
      const pivotVal = a[hi];
      let i = lo;
      for (let j = lo; j < hi; j++) {
        steps.push({ arr: a.slice(), cmp: [j, hi], swap: [], sorted: sorted.slice(), pivot: hi, msg: 'Pivot=' + pivotVal + ', kiểm tra a[' + j + ']=' + a[j] });
        if (a[j] <= pivotVal) {
          if (i !== j) {
            const t = a[i]; a[i] = a[j]; a[j] = t;
            steps.push({ arr: a.slice(), cmp: [], swap: [i, j], sorted: sorted.slice(), pivot: hi, msg: 'Đổi chỗ a[' + i + '] ↔ a[' + j + ']' });
          }
          i++;
        }
      }
      const t = a[i]; a[i] = a[hi]; a[hi] = t;
      sorted.push(i);
      steps.push({ arr: a.slice(), cmp: [], swap: [i, hi], sorted: sorted.slice(), pivot: i, msg: 'Chốt pivot ' + pivotVal + ' tại vị trí ' + i });
      qs(lo, i - 1);
      qs(i + 1, hi);
    }
    qs(0, a.length - 1);
    steps.push({ arr: a.slice(), cmp: [], swap: [], sorted: a.map((_, i) => i), pivot: -1, msg: 'Hoàn tất Quick Sort!' });
    return steps;
  }

  function renderVizFrame() {
    const stage = document.getElementById('vizBarsStage');
    const msgEl = document.getElementById('vizStepCaption');
    if (!stage) return;
    const frame = vizSteps[vizIdx] || { arr: vizArr, cmp: [], swap: [], sorted: [], pivot: -1, msg: 'Sẵn sàng mô phỏng' };
    const maxV = Math.max(10, ...frame.arr);
    stage.innerHTML = frame.arr.map((v, i) => {
      const cls = ['viz-bar'];
      if (frame.sorted && frame.sorted.includes(i)) cls.push('sorted');
      if (frame.pivot === i) cls.push('pivot');
      if (frame.cmp && frame.cmp.includes(i)) cls.push('cmp');
      if (frame.swap && frame.swap.includes(i)) cls.push('swap');
      const h = Math.max(24, Math.round((v / maxV) * 195));
      return '<div class="' + cls.join(' ') + '" style="height:' + h + 'px">' + v + '</div>';
    }).join('');
    if (msgEl) msgEl.textContent = 'Bước ' + Math.min(vizIdx + 1, Math.max(1, vizSteps.length)) + '/' + Math.max(1, vizSteps.length) + ': ' + frame.msg;
  }

  function rebuildVizSteps() {
    stopVizPlay();
    const algo = document.getElementById('vizAlgoSel') ? document.getElementById('vizAlgoSel').value : 'bubble';
    if (algo === 'selection') vizSteps = genSelectionSteps(vizArr);
    else if (algo === 'quick') vizSteps = genQuickSteps(vizArr);
    else vizSteps = genBubbleSteps(vizArr);
    vizIdx = 0;
    renderVizFrame();
  }

  function stopVizPlay() {
    clearInterval(vizTimer);
    vizTimer = null;
    const btn = document.getElementById('vizPlayBtn');
    if (btn) btn.textContent = '▶ Chạy mô phỏng';
  }

  window.toggleVizPlay = function () {
    if (vizTimer) { stopVizPlay(); return; }
    if (!vizSteps.length || vizIdx >= vizSteps.length - 1) rebuildVizSteps();
    const btn = document.getElementById('vizPlayBtn');
    if (btn) btn.textContent = '⏸ Tạm dừng';
    vizTimer = setInterval(function () {
      if (vizIdx < vizSteps.length - 1) {
        vizIdx++;
        renderVizFrame();
      } else {
        stopVizPlay();
      }
    }, vizSpeed);
  };

  window.stepVizOnce = function () {
    stopVizPlay();
    if (!vizSteps.length) rebuildVizSteps();
    if (vizIdx < vizSteps.length - 1) vizIdx++;
    renderVizFrame();
  };

  window.randomizeVizArray = function () {
    vizArr = Array.from({ length: 10 }, () => Math.floor(Math.random() * 88) + 10);
    rebuildVizSteps();
  };

  window.changeVizAlgo = rebuildVizSteps;
  window.setVizSpeed = function (ms) {
    vizSpeed = Math.max(50, Math.min(800, parseInt(ms, 10) || 240));
    const lbl = document.getElementById('vizSpeedVal');
    if (lbl) lbl.textContent = vizSpeed + 'ms';
    if (vizTimer) { stopVizPlay(); toggleVizPlay(); }
  };

  function renderDsStage(msg) {
    const stage = document.getElementById('dsStageBox');
    const cap = document.getElementById('dsCaption');
    if (stage) {
      stage.innerHTML = dsItems.length
        ? dsItems.map((x, idx) => '<div class="ds-node">' + (idx === 0 ? 'Front/Bot: ' : (idx === dsItems.length - 1 ? 'Top/Rear: ' : '')) + esc(x) + '</div>').join('')
        : '<span style="color:var(--muted);font-size:0.8rem">(Rỗng)</span>';
    }
    if (cap && msg) cap.textContent = msg;
  }

  window.dsAction = function (op) {
    const val = (document.getElementById('dsValInp') ? document.getElementById('dsValInp').value : '').trim() || String(Math.floor(Math.random() * 90) + 10);
    if (op === 'push') { dsItems.push(val); renderDsStage('Stack Push / Queue Enqueue: thêm ' + val + ' vào cuối.'); }
    else if (op === 'pop') { const p = dsItems.pop(); renderDsStage(p !== undefined ? 'Stack Pop (LIFO): lấy ra ' + p : 'Stack đang rỗng!'); }
    else if (op === 'dequeue') { const d = dsItems.shift(); renderDsStage(d !== undefined ? 'Queue Dequeue (FIFO): lấy ra ' + d : 'Queue đang rỗng!'); }
    if (document.getElementById('dsValInp')) document.getElementById('dsValInp').value = '';
  };

  // --- #38 Embedded Markdown & PDF Reader (Lazy-load Marked.js) ---
  let activeDocWeekCache = null;

  async function ensureMarkedLib() {
    if (typeof window.marked !== 'undefined') return window.marked;
    await new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = 'https://cdn.jsdelivr.net/npm/marked/marked.min.js';
      s.onload = resolve;
      s.onerror = () => reject(new Error('Không tải được Marked.js'));
      document.head.appendChild(s);
    });
    return window.marked;
  }

  async function renderMarkdownSafe(mdText) {
    try {
      const m = await ensureMarkedLib();
      const rawHtml = typeof m.parse === 'function' ? m.parse(String(mdText || '')) : esc(mdText || '');
      return rawHtml.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '');
    } catch (_e) {
      return '<pre>' + esc(mdText || '') + '</pre>';
    }
  }

  function buildOfflineWeekMarkdown(weekNum) {
    const w = getActiveWeeks().find((x) => x.num === weekNum);
    if (!w) return '# Week ' + weekNum + '\nChưa có dữ liệu nội dung.';
    return [
      '# Week ' + w.num + ' — ' + w.title,
      '',
      '- **Giai đoạn:** ' + w.phase,
      '- **Trạng thái:** ' + w.status,
      '- **Quy trình / Flow:** `' + w.flow + '`',
      '- **Kiểm chứng:** ' + w.note,
      '',
      '> Đang xem bản tóm tắt Markdown cục bộ. Khi mở trên Google Apps Script Web App, hệ thống tự đọc `README.md`, `notes.md` và file `.pdf` trực tiếp từ Google Drive của tuần này!'
    ].join('\n');
  }

  window.openDocReaderModal = async function (weekNum) {
    const pad = String(weekNum || '01').padStart(2, '0');
    const bd = document.getElementById('docReaderBackdrop');
    if (bd) bd.classList.add('open');
    document.getElementById('docReaderTitle').textContent = 'Trình đọc Tài liệu — Week ' + pad;
    document.getElementById('docReaderBody').innerHTML = '<div class="state-box" style="padding:24px">Đang tải danh sách tài liệu Markdown / PDF...</div>';
    document.getElementById('docFileSel').innerHTML = '<option value="">Đang quét...</option>';

    if (typeof google === 'undefined' || !google.script || !google.script.run) {
      document.getElementById('docFileSel').innerHTML = '<option value="__offline__">README.md (Bản tóm tắt Offline)</option>';
      document.getElementById('docReaderBody').innerHTML = '<div class="md-render-box">' + (await renderMarkdownSafe(buildOfflineWeekMarkdown(pad))) + '</div>';
      return;
    }

    google.script.run
      .withSuccessHandler(async (res) => {
        activeDocWeekCache = res;
        const files = (res && res.files) || [];
        const sel = document.getElementById('docFileSel');
        if (!files.length) {
          sel.innerHTML = '<option value="__offline__">Tóm tắt tuần (chưa có .md/.pdf trên Drive)</option>';
          document.getElementById('docReaderBody').innerHTML = '<div class="md-render-box">' + (await renderMarkdownSafe(buildOfflineWeekMarkdown(pad))) + '</div>';
          return;
        }
        sel.innerHTML = files.map((f) => '<option value="' + esc(f.id) + '">' + esc(f.folder) + ' / ' + esc(f.name) + ' [' + esc(f.ext.toUpperCase()) + ']</option>').join('');
        if (res.readme && res.readme.content) {
          sel.value = res.readme.id;
          document.getElementById('docReaderBody').innerHTML = '<div class="md-render-box">' + (await renderMarkdownSafe(res.readme.content)) + '</div>';
        } else {
          loadSelectedDocFile();
        }
      })
      .withFailureHandler(async (err) => {
        document.getElementById('docReaderBody').innerHTML = '<div class="md-render-box">' + (await renderMarkdownSafe(buildOfflineWeekMarkdown(pad) + '\n\n> Lưu ý Drive: ' + (err && err.message ? err.message : err))) + '</div>';
      })
      .getWeekDocs(pad);
  };

  window.loadSelectedDocFile = async function () {
    const id = document.getElementById('docFileSel').value;
    const body = document.getElementById('docReaderBody');
    if (!id || id === '__offline__' || !activeDocWeekCache) return;
    const meta = (activeDocWeekCache.files || []).find((f) => f.id === id);
    if (!meta) return;
    if (meta.ext === 'pdf' && meta.previewUrl) {
      body.innerHTML = '<iframe class="pdf-embed-frame" src="' + esc(meta.previewUrl) + '" allow="autoplay"></iframe>';
      return;
    }
    if (activeDocWeekCache.readme && activeDocWeekCache.readme.id === id) {
      body.innerHTML = '<div class="md-render-box">' + (await renderMarkdownSafe(activeDocWeekCache.readme.content)) + '</div>';
      return;
    }
    if (activeDocWeekCache.notes && activeDocWeekCache.notes.id === id) {
      body.innerHTML = '<div class="md-render-box">' + (await renderMarkdownSafe(activeDocWeekCache.notes.content)) + '</div>';
      return;
    }
    body.innerHTML = '<div class="state-box" style="padding:20px">Đang đọc ' + esc(meta.name) + ' từ Drive...</div>';
    google.script.run
      .withSuccessHandler(async (res) => {
        body.innerHTML = '<div class="md-render-box">' + (await renderMarkdownSafe(res.content || '')) + '</div>';
      })
      .withFailureHandler((err) => {
        body.innerHTML = '<div class="state-box error">Lỗi đọc file: ' + esc(err && err.message ? err.message : err) + '</div>';
      })
      .readDriveFileContent(id);
  };

  window.closeDocReaderModal = function () {
    const bd = document.getElementById('docReaderBackdrop');
    if (bd) bd.classList.remove('open');
  };

  // --- #39 Side-by-Side / Unified Code Diff Viewer ---
  function computeLineDiff(oldText, newText) {
    const a = String(oldText || '').split(/\r?\n/);
    const b = String(newText || '').split(/\r?\n/);
    const m = a.length;
    const n = b.length;
    if (m * n > 250000) {
      // Fallback simple line comparison for huge files
      const out = [];
      const maxL = Math.max(m, n);
      for (let i = 0; i < maxL; i++) {
        if (a[i] === b[i]) out.push({ type: 'eq', text: a[i], oldLn: i + 1, newLn: i + 1 });
        else {
          if (i < m) out.push({ type: 'del', text: a[i], oldLn: i + 1, newLn: '' });
          if (i < n) out.push({ type: 'add', text: b[i], oldLn: '', newLn: i + 1 });
        }
      }
      return out;
    }
    const dp = Array.from({ length: m + 1 }, () => new Uint16Array(n + 1));
    for (let i = m - 1; i >= 0; i--) {
      for (let j = n - 1; j >= 0; j--) {
        dp[i][j] = a[i] === b[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
      }
    }
    const res = [];
    let i = 0, j = 0;
    while (i < m && j < n) {
      if (a[i] === b[j]) {
        res.push({ type: 'eq', text: a[i], oldLn: i + 1, newLn: j + 1 });
        i++; j++;
      } else if (dp[i + 1][j] >= dp[i][j + 1]) {
        res.push({ type: 'del', text: a[i], oldLn: i + 1, newLn: '' });
        i++;
      } else {
        res.push({ type: 'add', text: b[j], oldLn: '', newLn: j + 1 });
        j++;
      }
    }
    while (i < m) { res.push({ type: 'del', text: a[i], oldLn: i + 1, newLn: '' }); i++; }
    while (j < n) { res.push({ type: 'add', text: b[j], oldLn: '', newLn: j + 1 }); j++; }
    return res;
  }

  window.runCodeDiffViewer = function () {
    const left = document.getElementById('diffOldArea') ? document.getElementById('diffOldArea').value : '';
    const right = document.getElementById('diffNewArea') ? document.getElementById('diffNewArea').value : '';
    const mode = document.getElementById('diffModeSel') ? document.getElementById('diffModeSel').value : 'unified';
    const out = document.getElementById('diffResultOut');
    const stat = document.getElementById('diffStatBadge');
    if (!out) return;

    const ops = computeLineDiff(left, right);
    const added = ops.filter((o) => o.type === 'add').length;
    const removed = ops.filter((o) => o.type === 'del').length;
    if (stat) stat.textContent = '+' + added + ' thêm · -' + removed + ' xóa';

    if (mode === 'sbs') {
      const leftLines = ops.filter((o) => o.type !== 'add').map((o) => '<div class="diff-line ' + o.type + '"><span class="diff-ln">' + o.oldLn + '</span><span>' + (o.type === 'del' ? '- ' : '  ') + esc(o.text) + '</span></div>').join('');
      const rightLines = ops.filter((o) => o.type !== 'del').map((o) => '<div class="diff-line ' + o.type + '"><span class="diff-ln">' + o.newLn + '</span><span>' + (o.type === 'add' ? '+ ' : '  ') + esc(o.text) + '</span></div>').join('');
      out.innerHTML = '<div class="diff-sbs"><div>' + leftLines + '</div><div>' + rightLines + '</div></div>';
    } else {
      out.innerHTML = ops.map((o) => {
        const sign = o.type === 'add' ? '+' : (o.type === 'del' ? '-' : ' ');
        return '<div class="diff-line ' + o.type + '"><span class="diff-ln">' + (o.oldLn || '') + '</span><span class="diff-ln">' + (o.newLn || '') + '</span><span>' + sign + ' ' + esc(o.text) + '</span></div>';
      }).join('');
    }
  };

  window.openDiffFromCodeStudio = function () {
    const oldEl = document.getElementById('diffOldArea');
    const newEl = document.getElementById('diffNewArea');
    if (oldEl) oldEl.value = PYJ_LAST_DRIVE_CODE || '# Chưa đọc file gốc từ Drive — hãy dán bản gốc vào đây để so sánh';
    if (newEl) newEl.value = document.getElementById('codeEditor') ? document.getElementById('codeEditor').value : '';
    switchView('analytics', true);
    switchAnalyticsSubtab('diff');
    runCodeDiffViewer();
  };

  // --- #40 Split Screen (README + Code Studio) ---
  let splitScreenOn = false;

  async function loadSplitReadmeForSelectedWeek() {
    const box = document.getElementById('splitReadmeContent');
    if (!box) return;
    const wk = document.getElementById('csWeek') ? document.getElementById('csWeek').value : '01';
    document.getElementById('splitReadmeTitle').textContent = '📖 Đề bài / README — Week ' + wk;
    if (typeof google === 'undefined' || !google.script || !google.script.run) {
      box.innerHTML = await renderMarkdownSafe(buildOfflineWeekMarkdown(wk));
      return;
    }
    box.innerHTML = '<div style="color:var(--muted);font-size:0.8rem">Đang tải README.md của Week ' + esc(wk) + ' từ Drive...</div>';
    google.script.run
      .withSuccessHandler(async (res) => {
        const md = (res && res.readme && res.readme.content) ? res.readme.content : buildOfflineWeekMarkdown(wk);
        box.innerHTML = await renderMarkdownSafe(md);
      })
      .withFailureHandler(async () => {
        box.innerHTML = await renderMarkdownSafe(buildOfflineWeekMarkdown(wk));
      })
      .getWeekDocs(wk);
  }

  window.toggleCodeSplitView = function () {
    splitScreenOn = !splitScreenOn;
    const wrap = document.getElementById('codeSplitWrap');
    const btn = document.getElementById('btnToggleSplit');
    if (wrap) wrap.classList.toggle('split-on', splitScreenOn);
    if (btn) btn.classList.toggle('active', splitScreenOn);
    if (splitScreenOn) loadSplitReadmeForSelectedWeek();
    showToast(splitScreenOn ? 'Đã bật Chế độ chia đôi Đề bài & Code Studio' : 'Đã tắt Chế độ chia đôi');
  };

  function mountStage1D2() {
    // 1. Add AlgoViz & Diff Viewer subtabs to #viewAnalytics
    const tabs = document.getElementById('analyticsSubtabs');
    const viewAna = document.getElementById('viewAnalytics');
    if (tabs && viewAna && !document.getElementById('anaPane_algoviz')) {
      tabs.insertAdjacentHTML('beforeend',
        '<button type="button" class="pill-btn" data-sub="algoviz" onclick="switchAnalyticsSubtab(\'algoviz\')">🧮 Trực quan hóa Thuật toán</button>' +
        '<button type="button" class="pill-btn" data-sub="diff" onclick="switchAnalyticsSubtab(\'diff\')">⚖ So sánh Code (Diff)</button>'
      );

      viewAna.insertAdjacentHTML('beforeend',
        // Pane 37: Algorithm Visualizer
        '<div id="anaPane_algoviz" class="analytics-pane"><div class="study-grid">' +
          '<div class="card-panel">' +
            '<h3><span>🧮 Sorting Visualizer (Bubble · Selection · Quick)</span></h3>' +
            '<div class="btn-bar">' +
              '<select id="vizAlgoSel" class="mf-sort" onchange="changeVizAlgo()"><option value="bubble">Bubble Sort</option><option value="selection">Selection Sort</option><option value="quick">Quick Sort</option></select>' +
              '<button type="button" class="btn btn-primary" id="vizPlayBtn" onclick="toggleVizPlay()">▶ Chạy mô phỏng</button>' +
              '<button type="button" class="btn" onclick="stepVizOnce()">⏭ 1 bước</button>' +
              '<button type="button" class="btn" onclick="randomizeVizArray()">↻ Mảng ngẫu nhiên</button>' +
            '</div>' +
            '<div class="form-field"><label>Tốc độ: <strong id="vizSpeedVal">240ms</strong></label><input type="range" min="50" max="600" step="30" value="240" oninput="setVizSpeed(this.value)"></div>' +
            '<div id="vizBarsStage" class="viz-bars-stage"></div>' +
            '<div id="vizStepCaption" style="font-size:0.8rem;font-family:var(--mono);color:var(--muted)"></div>' +
          '</div>' +
          '<div class="card-panel">' +
            '<h3><span>📚 Mô phỏng Stack (LIFO) &amp; Queue (FIFO)</span></h3>' +
            '<div class="btn-bar">' +
              '<input id="dsValInp" type="text" placeholder="Giá trị (vd: 42)" style="width:120px;padding:6px 10px;border-radius:999px;border:1px solid var(--border);background:var(--surface-soft);color:var(--ink)">' +
              '<button type="button" class="btn btn-primary" onclick="dsAction(\'push\')">+ Push / Enqueue</button>' +
              '<button type="button" class="btn" onclick="dsAction(\'pop\')">↑ Pop (Stack)</button>' +
              '<button type="button" class="btn" onclick="dsAction(\'dequeue\')">← Dequeue (Queue)</button>' +
            '</div>' +
            '<div id="dsStageBox" class="ds-stage"></div>' +
            '<div id="dsCaption" style="font-size:0.8rem;color:var(--muted)">Thử Push / Pop (LIFO) hoặc Dequeue (FIFO) để thấy sự khác biệt trực quan!</div>' +
          '</div>' +
        '</div></div>' +

        // Pane 39: Code Diff Viewer
        '<div id="anaPane_diff" class="analytics-pane"><div class="card-panel">' +
          '<h3><span>⚖ So sánh hai phiên bản Code (Diff Viewer)</span><div class="btn-bar"><span class="badge-chip" id="diffStatBadge">+0 · -0</span>' +
          '<select id="diffModeSel" class="mf-sort" onchange="runCodeDiffViewer()"><option value="unified">Chế độ Unified</option><option value="sbs">Song song (Side-by-Side)</option></select>' +
          '<button type="button" class="btn btn-primary" onclick="runCodeDiffViewer()">So sánh ngay</button></div></h3>' +
          '<div class="study-grid">' +
            '<div class="form-field"><label for="diffOldArea">Bản gốc (Drive / Code A)</label><textarea id="diffOldArea" style="min-height:130px">def greet(name):\n    print("Hello", name)</textarea></div>' +
            '<div class="form-field"><label for="diffNewArea">Bản mới (Editor / Code B)</label><textarea id="diffNewArea" style="min-height:130px">def greet(name: str) -> str:\n    msg = f"Xin chào {name}!"\n    print(msg)\n    return msg</textarea></div>' +
          '</div>' +
          '<div id="diffResultOut" class="diff-out"></div>' +
        '</div></div>'
      );
    }

    // 2. Wrap .studio-split inside #viewCode with Split-Screen README pane (#40) + Diff button
    const studioSplit = document.querySelector('#viewCode .studio-split');
    const codePills = document.querySelector('#viewCode .sec-head .filter-pills');
    if (codePills && !document.getElementById('btnToggleSplit')) {
      codePills.insertAdjacentHTML('afterbegin',
        '<button type="button" class="pill-btn" id="btnToggleSplit" onclick="toggleCodeSplitView()">◫ Chia đôi Đề bài</button>' +
        '<button type="button" class="pill-btn" onclick="openDiffFromCodeStudio()">⚖ So sánh Diff</button>'
      );
    }
    if (studioSplit && !document.getElementById('codeSplitWrap')) {
      const wrap = document.createElement('div');
      wrap.id = 'codeSplitWrap';
      wrap.className = 'code-split-wrap';
      const readmePane = document.createElement('div');
      readmePane.className = 'code-readme-pane';
      readmePane.innerHTML =
        '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px">' +
          '<strong id="splitReadmeTitle" style="font-size:0.86rem">📖 Đề bài tuần</strong>' +
          '<button type="button" class="btn" onclick="toggleCodeSplitView()">✕</button>' +
        '</div>' +
        '<div id="splitReadmeContent" class="md-render-box" style="max-height:none"></div>';
      studioSplit.parentNode.insertBefore(wrap, studioSplit);
      wrap.appendChild(readmePane);
      wrap.appendChild(studioSplit);

      const csWeek = document.getElementById('csWeek');
      if (csWeek) csWeek.addEventListener('change', () => { if (splitScreenOn) loadSplitReadmeForSelectedWeek(); });
    }

    // 3. Markdown & PDF Reader Modal (#38)
    if (!document.getElementById('docReaderBackdrop')) {
      const m = document.createElement('div');
      m.innerHTML =
        '<div class="modal-backdrop" id="docReaderBackdrop" onclick="if(event.target===this) closeDocReaderModal()">' +
          '<div class="modal-box quiz-box" role="dialog" aria-label="Trình đọc Markdown và PDF">' +
            '<div class="modal-head"><div><h3 id="docReaderTitle">Trình đọc Tài liệu</h3><small>Đọc Markdown (Marked.js) &amp; xem trước PDF trực tiếp từ Google Drive</small></div>' +
            '<button type="button" class="chat-icon-btn" onclick="closeDocReaderModal()">✕</button></div>' +
            '<div class="modal-body">' +
              '<div style="display:flex;gap:8px;align-items:center"><select id="docFileSel" class="mf-sort" style="flex:1" onchange="loadSelectedDocFile()"></select></div>' +
              '<div id="docReaderBody"></div>' +
            '</div>' +
          '</div>' +
        '</div>';
      document.body.appendChild(m);
    }

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeDocReaderModal();
    });

    rebuildVizSteps();
    renderDsStage();
    runCodeDiffViewer();
  }

  PYJ.cardActions.push(function (w) {
    return '<button type="button" class="btn" onclick="openDocReaderModal(\'' + esc(w.num) + '\')" title="Đọc nhanh README/Notes/PDF ngay trên trang">📖 Đọc</button>';
  });

  PYJ.on('analyticsTabChanged', function (ev) {
    if (ev.key === 'algoviz') { renderVizFrame(); renderDsStage(); }
    if (ev.key === 'diff') runCodeDiffViewer();
  });
  PYJ.on('afterBoot', mountStage1D2);

  PYJ.cmdProviders.push(function () {
    return [
      { title: 'Mở Trực quan hóa Thuật toán (Bubble/Selection/Quick/Stack/Queue)', tag: 'ALGO', run: () => { switchView('analytics', true); switchAnalyticsSubtab('algoviz'); } },
      { title: 'Mở So sánh hai phiên bản Code (Diff Viewer)', tag: 'DIFF', run: () => openDiffFromCodeStudio() },
      { title: 'Bật / Tắt Chia đôi Đề bài & Code Studio (Split Screen)', tag: 'SPLIT', run: () => { switchView('code', true); toggleCodeSplitView(); } },
      { title: 'Mở Trình đọc Markdown & PDF nhúng (Week 01)', tag: 'DOC', run: () => openDocReaderModal('01') }
    ];
  });
})();
