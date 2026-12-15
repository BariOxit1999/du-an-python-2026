// =============================================================================
// STAGE 1D (PHẦN 1) — CHART.JS, RADAR, PDF A4/A5, PRESENTATION, PLANNED VS ACTUAL, PORTFOLIO (#31-#36)
// =============================================================================
(function () {
  const PLANNED_KEY = 'pyj_m1d_planned_dates';
  let plannedDates = {};
  let chartInstances = {};
  let presSlides = [];
  let presIdx = 0;

  function loadPlannedDates() {
    try {
      const raw = JSON.parse(safeLocalGet(PLANNED_KEY, '{}') || '{}');
      plannedDates = (raw && typeof raw === 'object') ? raw : {};
    } catch (_e) { plannedDates = {}; }
  }

  function cssVar(name, fallback) {
    try {
      const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
      return v || fallback;
    } catch (_e) { return fallback; }
  }

  // --- #31 & #32 Lazy-load Chart.js + 4 Visual Charts (Bar, Doughnut, Line, Radar) ---
  async function ensureChartJs() {
    if (typeof window.Chart !== 'undefined') return window.Chart;
    await new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = 'https://cdn.jsdelivr.net/npm/chart.js@4.4.4/dist/chart.umd.min.js';
      s.onload = resolve;
      s.onerror = () => reject(new Error('Không tải được Chart.js từ CDN.'));
      document.head.appendChild(s);
    });
    return window.Chart;
  }

  function computeRadarScores(weeks) {
    const scores = typeof getSavedQuizScores === 'function' ? getSavedQuizScores() : {};
    const pillars = [
      { name: 'Nền tảng (W01–04)', nums: ['01', '02', '03', '04'] },
      { name: 'Cấu trúc DL (W05–09)', nums: ['05', '06', '07', '08', '09'] },
      { name: 'File & Lỗi (W10–11)', nums: ['10', '11'] },
      { name: 'Testing Pytest (W12)', nums: ['12'] },
      { name: 'OOP & Kiến trúc (W13–15)', nums: ['13', '14', '15'] }
    ];
    return pillars.map((p) => {
      const matched = weeks.filter((w) => p.nums.includes(w.num));
      const donePct = matched.length ? (matched.filter((w) => w.status === 'Hoàn thành').length / matched.length) * 100 : 0;
      const qVals = p.nums.map((n) => scores[n]).filter((v) => typeof v === 'number');
      const quizPct = qVals.length ? (qVals.reduce((a, b) => a + b, 0) / qVals.length) * 10 : null;
      const finalPct = quizPct !== null ? Math.round(donePct * 0.65 + quizPct * 0.35) : Math.round(donePct);
      return { name: p.name, pct: Math.max(0, Math.min(100, finalPct)) };
    });
  }

  window.renderAllAnalyticsCharts = async function () {
    const statusEl = document.getElementById('chartsLoadStatus');
    if (statusEl) statusEl.textContent = 'Đang tải Chart.js...';
    try {
      const ChartLib = await ensureChartJs();
      if (statusEl) statusEl.textContent = 'Chart.js sẵn sàng ✓';

      const weeks = getActiveWeeks();
      const phases = computePhaseStats(weeks);
      const done = weeks.filter((w) => w.status === 'Hoàn thành').length;
      const remain = Math.max(0, weeks.length - done);
      const radarData = computeRadarScores(weeks);

      const primary = cssVar('--primary', '#6c47ff');
      const primary2 = cssVar('--primary-2', '#8b6dff');
      const okCol = cssVar('--ok', '#16a34a');
      const muted = cssVar('--muted', '#7c8299');
      const ink = cssVar('--ink', '#1e2235');
      const border = cssVar('--border', '#cbd5e1');

      Object.keys(chartInstances).forEach((k) => {
        try { chartInstances[k].destroy(); } catch (_e) {}
      });
      chartInstances = {};

      // 1. Bar chart: 4 phases
      const cBar = document.getElementById('chartPhaseBar');
      if (cBar) {
        chartInstances.bar = new ChartLib(cBar.getContext('2d'), {
          type: 'bar',
          data: {
            labels: phases.map((p, i) => 'GĐ ' + (i + 1)),
            datasets: [
              { label: 'Hoàn thành', data: phases.map((p) => p.done), backgroundColor: primary, borderRadius: 8 },
              { label: 'Còn lại', data: phases.map((p) => p.remain), backgroundColor: border, borderRadius: 8 }
            ]
          },
          options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { labels: { color: ink } } }, scales: { x: { ticks: { color: muted } }, y: { beginAtZero: true, ticks: { stepSize: 1, color: muted } } } }
        });
      }

      // 2. Doughnut chart: Completion ratio
      const cPie = document.getElementById('chartCompletionDoughnut');
      if (cPie) {
        chartInstances.pie = new ChartLib(cPie.getContext('2d'), {
          type: 'doughnut',
          data: {
            labels: ['Hoàn thành (' + done + ')', 'Kế tiếp (' + remain + ')'],
            datasets: [{ data: [done, remain], backgroundColor: [okCol, border], borderWidth: 0 }]
          },
          options: { responsive: true, maintainAspectRatio: false, cutout: '64%', plugins: { legend: { position: 'bottom', labels: { color: ink } } } }
        });
      }

      // 3. Line chart: Cumulative completed weeks across W01..W15
      const cLine = document.getElementById('chartProgressLine');
      if (cLine) {
        let acc = 0;
        const cum = weeks.map((w) => { if (w.status === 'Hoàn thành') acc++; return acc; });
        chartInstances.line = new ChartLib(cLine.getContext('2d'), {
          type: 'line',
          data: {
            labels: weeks.map((w) => 'W' + w.num),
            datasets: [{ label: 'Số tuần tích lũy', data: cum, borderColor: primary, backgroundColor: primary2, tension: 0.3, fill: false, pointRadius: 4 }]
          },
          options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { labels: { color: ink } } }, scales: { x: { ticks: { color: muted } }, y: { beginAtZero: true, max: Math.max(15, weeks.length), ticks: { color: muted } } } }
        });
      }

      // 4. Radar chart: 5 Skill Pillars (#32)
      const cRadar = document.getElementById('chartSkillRadar');
      if (cRadar) {
        chartInstances.radar = new ChartLib(cRadar.getContext('2d'), {
          type: 'radar',
          data: {
            labels: radarData.map((r) => r.name),
            datasets: [{ label: 'Mức độ thành thạo (%)', data: radarData.map((r) => r.pct), borderColor: primary, backgroundColor: 'rgba(108, 71, 255, 0.22)', pointBackgroundColor: primary }]
          },
          options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { labels: { color: ink } } }, scales: { r: { min: 0, max: 100, ticks: { stepSize: 25, color: muted, backdropColor: 'transparent' }, pointLabels: { color: ink, font: { size: 11 } }, grid: { color: border } } } }
        });
      }
    } catch (err) {
      if (statusEl) statusEl.textContent = 'Lỗi tải Chart.js';
      showToast('Lỗi Chart.js: ' + (err && err.message ? err.message : err));
    }
  };

  // --- #33 Export PDF A4 / A5 (Lazy-load html2pdf.js + window.print) ---
  async function ensureHtml2Pdf() {
    if (typeof window.html2pdf !== 'undefined') return window.html2pdf;
    await new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = 'https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js';
      s.onload = resolve;
      s.onerror = () => reject(new Error('Không tải được html2pdf.js từ CDN.'));
      document.head.appendChild(s);
    });
    return window.html2pdf;
  }

  function buildPrintableHtml(docType) {
    const weeks = getActiveWeeks();
    const done = weeks.filter((w) => w.status === 'Hoàn thành').length;
    if (docType === 'bugs') {
      let bugsList = [];
      try { bugsList = JSON.parse(safeLocalGet('pyj_m1b_bugs', '[]') || '[]'); } catch (_e) {}
      return (
        '<div style="font-family:Segoe UI,Arial,sans-serif;color:#111;padding:12px">' +
          '<h2 style="margin:0 0 6px;color:#12314d">NHẬT KÝ SỬA LỖI — PYTHON JOURNEY 2026</h2>' +
          '<p style="margin:0 0 14px;font-size:12px;color:#475569">Sinh viên: Trần Ngọc Bảo · Tổng số bản ghi: ' + bugsList.length + '</p>' +
          (bugsList.length ? bugsList.map((b, i) => (
            '<div style="border:1px solid #cbd5e1;border-radius:8px;padding:10px;margin-bottom:10px;font-size:12px">' +
              '<strong>' + (i + 1) + '. [Week ' + esc(b.week) + '] ' + esc(b.errorName) + ' (' + esc(b.date) + ')</strong><br>' +
              '<em>Nguyên nhân:</em> ' + esc(b.cause) +
              (b.after ? '<pre style="background:#f8fafc;padding:6px;border-radius:6px;margin:6px 0 0;white-space:pre-wrap">' + esc(b.after) + '</pre>' : '') +
            '</div>'
          )).join('') : '<p>Chưa có bản ghi lỗi nào trong Nhật ký.</p>') +
        '</div>'
      );
    }
    if (docType === 'quiz') {
      const qs = (typeof quizState !== 'undefined' && quizState.questions && quizState.questions.length)
        ? quizState.questions
        : (typeof buildOfflineQuizQuestions === 'function' ? buildOfflineQuizQuestions('01', 5) : []);
      const letters = ['A', 'B', 'C', 'D'];
      return (
        '<div style="font-family:Segoe UI,Arial,sans-serif;color:#111;padding:12px">' +
          '<h2 style="margin:0 0 6px;color:#12314d">ĐỀ TRẮC NGHIỆM ÔN TẬP PYTHON JOURNEY 2026</h2>' +
          '<p style="margin:0 0 14px;font-size:12px;color:#475569">Tổng số câu: ' + qs.length + '</p>' +
          qs.map((q, i) => (
            '<div style="margin-bottom:10px;font-size:12px;border-bottom:1px solid #e2e8f0;padding-bottom:8px">' +
              '<strong>Câu ' + (i + 1) + '. ' + esc(q.q) + '</strong><br>' +
              q.options.map((o, oi) => '<div>' + letters[oi] + '. ' + esc(o) + '</div>').join('') +
              '<div style="color:#15803d;margin-top:4px"><em>Đáp án: ' + letters[q.answer] + ' — ' + esc(q.explanation || '') + '</em></div>' +
            '</div>'
          )).join('') +
        '</div>'
      );
    }
    return (
      '<div style="font-family:Segoe UI,Arial,sans-serif;color:#111;padding:12px">' +
        '<h2 style="margin:0 0 6px;color:#12314d">BÁO CÁO TIẾN ĐỘ PYTHON JOURNEY 2026</h2>' +
        '<p style="margin:0 0 12px;font-size:12px;color:#475569">Sinh viên: Trần Ngọc Bảo · Hoàn thành: ' + done + '/' + weeks.length + ' tuần · GitHub: github.com/BariOxit1999/du-an-python-2026</p>' +
        '<table style="width:100%;border-collapse:collapse;font-size:11px">' +
          '<thead><tr style="background:#1e293b;color:#fff"><th style="padding:6px;border:1px solid #cbd5e1">Tuần</th><th style="padding:6px;border:1px solid #cbd5e1">Chủ đề</th><th style="padding:6px;border:1px solid #cbd5e1">Trạng thái</th><th style="padding:6px;border:1px solid #cbd5e1">Ghi chú kiểm chứng</th></tr></thead>' +
          '<tbody>' + weeks.map((w) => (
            '<tr><td style="padding:5px;border:1px solid #cbd5e1;font-weight:700">Week ' + esc(w.num) + '</td>' +
            '<td style="padding:5px;border:1px solid #cbd5e1">' + esc(w.title) + '</td>' +
            '<td style="padding:5px;border:1px solid #cbd5e1">' + esc(w.status) + '</td>' +
            '<td style="padding:5px;border:1px solid #cbd5e1">' + esc(w.note) + '</td></tr>'
          )).join('') + '</tbody></table>' +
      '</div>'
    );
  }

  window.exportPdfDocument = async function (docType, paperSize) {
    const fmt = (paperSize || (document.getElementById('pdfPaperSel') ? document.getElementById('pdfPaperSel').value : 'a4')).toLowerCase();
    const kind = docType || (document.getElementById('pdfDocSel') ? document.getElementById('pdfDocSel').value : 'progress');
    showToast('Đang tạo tệp PDF khổ ' + fmt.toUpperCase() + '...');
    try {
      const h2p = await ensureHtml2Pdf();
      const holder = document.createElement('div');
      holder.innerHTML = buildPrintableHtml(kind);
      await h2p().set({
        margin: 10,
        filename: 'Python_Journey_' + kind + '_' + fmt.toUpperCase() + '.pdf',
        image: { type: 'jpeg', quality: 0.95 },
        html2canvas: { scale: 2 },
        jsPDF: { unit: 'mm', format: fmt, orientation: 'portrait' }
      }).from(holder).save();
      showToast('Đã tải xuống file PDF khổ ' + fmt.toUpperCase() + '!');
    } catch (err) {
      showToast('Lỗi html2pdf — mở hộp thoại in trình duyệt thay thế');
      window.print();
    }
  };

  // --- #34 Presentation Mode (Fullscreen Slide Deck) ---
  function buildPresentationSlides() {
    const weeks = getActiveWeeks();
    const done = weeks.filter((w) => w.status === 'Hoàn thành').length;
    const pct = weeks.length ? Math.round((done / weeks.length) * 100) : 0;
    const slides = [
      {
        kicker: 'PYTHON JOURNEY 2026 · TRẦN NGỌC BẢO',
        title: 'Tổng quan Hành trình 15 tuần Python',
        body: 'Hoàn thành ' + done + '/' + weeks.length + ' tuần (' + pct + '%). Học qua làm: Learn → Build → Test → Debug → Improve → Commit → Prove.\nKho mã nguồn Public: github.com/BariOxit1999/du-an-python-2026'
      }
    ];
    weeks.forEach((w) => {
      slides.push({
        kicker: 'WEEK ' + w.num + ' · ' + w.phase.toUpperCase() + ' · ' + w.status.toUpperCase(),
        title: w.title,
        body: 'Quy trình học & kiểm chứng:\n' + w.flow + '\n\nGhi chú:\n' + w.note + '\n\nCập nhật Drive: ' + (w.updatedAt || 'Đã kiểm kê')
      });
    });
    slides.push({
      kicker: 'KẾT LUẬN & BƯỚC TIẾP THEO',
      title: 'Sẵn sàng cho Capstone Project (Week 15)',
      body: 'Toàn bộ nền tảng Python 3.12+, cấu trúc dữ liệu, File I/O, Exceptions, Pytest, CLI/HTTP và OOP đã được kiểm chứng. Cảm ơn thầy/cô và các bạn đã theo dõi!'
    });
    return slides;
  }

  function renderPresentationSlide() {
    const s = presSlides[presIdx];
    if (!s) return;
    document.getElementById('presKicker').textContent = s.kicker;
    document.getElementById('presTitle').textContent = s.title;
    document.getElementById('presBody').textContent = s.body;
    document.getElementById('presCounter').textContent = 'Slide ' + (presIdx + 1) + ' / ' + presSlides.length;
    document.getElementById('presPrevBtn').disabled = presIdx === 0;
    document.getElementById('presNextBtn').disabled = presIdx >= presSlides.length - 1;
  }

  window.openPresentationMode = function () {
    presSlides = buildPresentationSlides();
    presIdx = 0;
    document.getElementById('presOverlay').classList.add('open');
    renderPresentationSlide();
  };

  window.closePresentationMode = function () {
    document.getElementById('presOverlay').classList.remove('open');
  };

  window.stepPresentation = function (delta) {
    const next = presIdx + delta;
    if (next >= 0 && next < presSlides.length) {
      presIdx = next;
      renderPresentationSlide();
    }
  };

  // --- #35 Planned vs Actual Table ---
  function parseDriveDateOnly(vnStr) {
    const m = String(vnStr || '').match(/^(\d{2})\/(\d{2})\/(\d{4})/);
    if (!m) return null;
    return new Date(parseInt(m[3], 10), parseInt(m[2], 10) - 1, parseInt(m[1], 10));
  }

  window.setWeekPlannedDate = function (weekNum, isoDate) {
    if (isoDate) plannedDates[weekNum] = isoDate;
    else delete plannedDates[weekNum];
    safeLocalSet(PLANNED_KEY, JSON.stringify(plannedDates));
    renderPlannedVsActual();
  };

  function renderPlannedVsActual() {
    const tbody = document.getElementById('plannedTableBody');
    if (!tbody) return;
    const weeks = getActiveWeeks();
    tbody.innerHTML = weeks.map((w) => {
      const planned = plannedDates[w.num] || '';
      const actualDt = parseDriveDateOnly(w.updatedAt);
      let badgeHtml = '<span class="tag tag-next">Chưa đặt kế hoạch</span>';
      if (planned) {
        const pDt = new Date(planned + 'T00:00:00');
        const cmpDt = actualDt || new Date();
        const diffDays = Math.round((cmpDt.getTime() - pDt.getTime()) / (24 * 3600 * 1000));
        if (w.status === 'Hoàn thành') {
          if (diffDays <= 0) badgeHtml = diffDays === 0 ? '<span class="tag tag-done">✓ Đúng hạn</span>' : '<span class="tag tag-done">⚡ Sớm ' + Math.abs(diffDays) + ' ngày</span>';
          else badgeHtml = '<span class="tag" style="background:rgba(220,38,38,0.14);color:#dc2626">⚠ Trễ ' + diffDays + ' ngày</span>';
        } else {
          if (diffDays > 0) badgeHtml = '<span class="tag" style="background:rgba(220,38,38,0.14);color:#dc2626">⚠ Quá hạn ' + diffDays + ' ngày</span>';
          else badgeHtml = '<span class="tag tag-ready">Còn ' + Math.abs(diffDays) + ' ngày</span>';
        }
      }
      return (
        '<tr>' +
          '<td><strong>Week ' + esc(w.num) + '</strong></td>' +
          '<td>' + esc(w.title) + '</td>' +
          '<td><input type="date" value="' + esc(planned) + '" onchange="setWeekPlannedDate(\'' + esc(w.num) + '\', this.value)" style="padding:5px 8px;border-radius:8px;border:1px solid var(--border);background:var(--surface-soft);color:var(--ink)"></td>' +
          '<td style="font-family:var(--mono);font-size:0.78rem">' + esc(w.updatedAt || '-') + '</td>' +
          '<td>' + badgeHtml + '</td>' +
        '</tr>'
      );
    }).join('');
  }

  // --- #36 Portfolio View ---
  function renderPortfolioView() {
    const box = document.getElementById('portfolioContent');
    if (!box) return;
    const weeks = getActiveWeeks();
    const done = weeks.filter((w) => w.status === 'Hoàn thành').length;
    const pct = weeks.length ? Math.round((done / weeks.length) * 100) : 0;
    const radar = computeRadarScores(weeks);

    box.innerHTML =
      '<div class="portfolio-hero">' +
        '<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap">' +
          '<div>' +
            '<div class="btech-wordmark btech-wordmark-hero" aria-label="B-Tech Hub">' +
              '<svg width="36" height="36" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
                '<rect x="2" y="2" width="60" height="60" rx="16" fill="rgba(255,255,255,0.18)" stroke="rgba(255,255,255,0.34)" stroke-width="1.5"/>' +
                '<path d="M21 14H40.5C47.8 14 51.8 18.2 50.6 24.1C49.9 27.6 47.6 29.9 44.6 31.1C49.0 32.4 51.8 36.4 50.4 42.3C48.9 48.2 44.0 51.5 36.5 51.5H14.5L19.8 44.3H36.3C40.1 44.3 42.2 42.6 42.7 40.0C43.2 37.4 41.3 35.8 37.6 35.8H37.0V29.6H38.5C41.5 29.6 43.1 28.2 43.5 25.8C43.9 23.5 42.3 21.8 39.0 21.8H24.6L21 14Z" fill="var(--primary-fg)"/>' +
                '<path d="M21.4 23.6H27.8L22.6 34.4L16.2 36.8L21.4 23.6Z" fill="var(--primary-fg)"/>' +
                '<path d="M15.6 41.8L27.8 29.8H32.6" stroke="var(--primary-fg)" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>' +
                '<circle cx="35.8" cy="29.8" r="3.1" stroke="var(--primary-fg)" stroke-width="2.3"/>' +
                '<path d="M15.2 48.0L25.0 38.4H29.4" stroke="var(--primary-fg)" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>' +
                '<circle cx="32.6" cy="38.4" r="3.1" stroke="var(--primary-fg)" stroke-width="2.3"/>' +
              '</svg>' +
              '<span class="btech-wm-text"><span class="btech-wm-b">B-</span><span class="btech-wm-tech">Tech Hub</span></span>' +
              '<span class="btech-hero-sep">· PORTFOLIO</span>' +
            '</div>' +
            '<h1 style="margin:10px 0 6px;font-size:1.9rem">Trần Ngọc Bảo — Python Journey 2026</h1>' +
            '<p style="margin:0;opacity:0.92;max-width:700px">Hồ sơ năng lực lập trình Python 3.12+ (15 tuần thực hành có kiểm thử tự động Pytest/AutoGrade) kết hợp Web App Single Control Center trên Google Apps Script.</p>' +
          '</div>' +
          '<button type="button" class="hero-cta" onclick="togglePortfolioMode(false)">✕ Thoát Portfolio</button>' +
        '</div>' +
        '<div class="btn-bar" style="margin-top:16px">' +
          '<a class="hero-cta" href="https://github.com/BariOxit1999/du-an-python-2026" target="_blank" rel="noopener">⌘ Xem GitHub Repo ↗</a>' +
          '<button type="button" class="hero-cta" onclick="togglePortfolioMode(false); switchView(\'contact\', true);">✉ Liên hệ qua Gmail</button>' +
          '<button type="button" class="hero-cta" onclick="openPresentationMode()">🎞 Trình chiếu Slide</button>' +
        '</div>' +
      '</div>' +
      '<div class="stat-pills" style="margin-bottom:16px">' +
        '<div class="stat-pill"><div class="stat-icon">✓</div><div><small>Tiến độ lộ trình</small><strong>' + done + ' / ' + weeks.length + ' tuần (' + pct + '%)</strong></div></div>' +
        '<div class="stat-pill"><div class="stat-icon">★</div><div><small>Kiểm thử tự động</small><strong>Pytest &amp; AutoGrade PASS</strong></div></div>' +
        '<div class="stat-pill"><div class="stat-icon">✦</div><div><small>Sản phẩm Web App</small><strong>Single Control Center (40+ tính năng)</strong></div></div>' +
      '</div>' +
      '<div class="portfolio-grid">' +
        '<div class="card-panel">' +
          '<h3><span>Dự án &amp; Cột mốc tiêu biểu</span></h3>' +
          '<div class="info-list">' +
            '<div class="info-row"><strong>Single Control Center Web App (Google Apps Script)</strong><span>Dashboard 3 cột, 26+ themes, Code Studio Pyodide, Gemini AI Studio Chat &amp; Quiz, Export Sheets/Excel/PDF, Admin SHA-256.</span></div>' +
            '<div class="info-row"><strong>Midterm Project — 2 Tracks (Week 09)</strong><span>Student Manager Console + VuaCóc Bot V1 (Reference &amp; Catalog 20 nguồn / 10 tiêu chí PASS).</span></div>' +
            '<div class="info-row"><strong>Testing &amp; Architecture Labs (Week 12–14)</strong><span>Mutation Testing Pytest, Ticket Desk CLI/Offline HTTP, OOP Composition Bot Pytest PASS.</span></div>' +
          '</div>' +
        '</div>' +
        '<div class="card-panel">' +
          '<h3><span>5 Trụ cột Kỹ năng Python</span></h3>' +
          radar.map((r) => (
            '<div class="goal-bar-wrap">' +
              '<div class="goal-bar-head"><span>' + esc(r.name) + '</span><span>' + r.pct + '%</span></div>' +
              '<div class="goal-track"><div class="goal-fill" style="width:' + r.pct + '%"></div></div>' +
            '</div>'
          )).join('') +
        '</div>' +
      '</div>';
  }

  window.togglePortfolioMode = function (force) {
    const next = typeof force === 'boolean' ? force : !document.body.classList.contains('portfolio-mode');
    document.body.classList.toggle('portfolio-mode', next);
    if (next) {
      renderPortfolioView();
      switchView('portfolio', true);
      showToast('Đã bật Chế độ Hồ sơ năng lực (Portfolio View)');
    } else {
      switchView('catalog', true);
    }
  };

  window.switchAnalyticsSubtab = function (key) {
    document.querySelectorAll('#viewAnalytics .analytics-subtabs .pill-btn').forEach((b) => b.classList.toggle('active', b.dataset.sub === key));
    document.querySelectorAll('#viewAnalytics .analytics-pane').forEach((p) => p.classList.toggle('active', p.id === 'anaPane_' + key));
    if (key === 'charts') renderAllAnalyticsCharts();
    if (key === 'planned') renderPlannedVsActual();
    PYJ.emit('analyticsTabChanged', { key: key });
  };

  function mountStage1D1() {
    loadPlannedDates();

    // 1. Sidebar nav button
    const navGroup = document.querySelector('#sidebar .nav-group');
    if (navGroup && !document.getElementById('navAnalytics')) {
      const btn = document.createElement('button');
      btn.className = 'nav-btn';
      btn.id = 'navAnalytics';
      btn.setAttribute('onclick', "switchView('analytics')");
      btn.innerHTML = '<span class="nav-left"><span class="nav-dot"></span>Biểu đồ &amp; Trưng bày</span>';
      navGroup.appendChild(btn);
    }

    // 2. Add PDF Export card into #viewReport (Đợt 4) too!
    const repGrid = document.querySelector('#viewReport .report-grid');
    if (repGrid && !document.getElementById('pdfReportCard')) {
      repGrid.insertAdjacentHTML('beforeend',
        '<div class="report-card" id="pdfReportCard">' +
          '<div class="report-card-head"><h3>5. Xuất PDF chuẩn in (A4 / A5)</h3><span class="badge-chip ok">html2pdf.js</span></div>' +
          '<p>Xuất Báo cáo tiến độ, Nhật ký sửa lỗi hoặc Đề trắc nghiệm sang PDF khổ A4/A5 (lazy-load) hoặc dùng hộp thoại in CSS <code>@media print</code> sạch sẽ.</p>' +
          '<div class="form-grid">' +
            '<div class="form-field"><label for="pdfDocSel">Nội dung xuất</label><select id="pdfDocSel"><option value="progress">Báo cáo tiến độ 15 tuần</option><option value="bugs">Nhật ký sửa lỗi</option><option value="quiz">Đề trắc nghiệm</option></select></div>' +
            '<div class="form-field"><label for="pdfPaperSel">Khổ giấy</label><select id="pdfPaperSel"><option value="a4">A4 (Chuẩn nộp bài)</option><option value="a5">A5 (Nhỏ gọn)</option></select></div>' +
          '</div>' +
          '<div class="btn-bar">' +
            '<button type="button" class="btn btn-primary btn-lg" onclick="exportPdfDocument()">⬇ Xuất PDF (A4/A5)</button>' +
            '<button type="button" class="btn btn-lg" onclick="window.print()">🖨 In trực tiếp</button>' +
          '</div>' +
        '</div>'
      );
    }

    // 3. Create #viewAnalytics & #viewPortfolio inside #mainWorkspace
    const main = document.getElementById('mainWorkspace');
    if (main && !document.getElementById('viewAnalytics')) {
      const sec = document.createElement('section');
      sec.id = 'viewAnalytics';
      sec.className = 'view';
      sec.innerHTML =
        '<div class="sec-head" style="margin-bottom:12px">' +
          '<h2>Biểu đồ phân tích, Kế hoạch &amp; Chế độ Trưng bày</h2>' +
          '<div class="btn-bar">' +
            '<button type="button" class="btn btn-primary" onclick="openPresentationMode()">🎞 Trình chiếu Slide</button>' +
            '<button type="button" class="btn" onclick="togglePortfolioMode(true)">👤 Chế độ Portfolio</button>' +
            '<button type="button" class="pill-btn" onclick="switchView(\'catalog\')">← Danh mục</button>' +
          '</div>' +
        '</div>' +
        '<div class="analytics-subtabs" id="analyticsSubtabs">' +
          '<button type="button" class="pill-btn active" data-sub="charts" onclick="switchAnalyticsSubtab(\'charts\')">📊 Biểu đồ &amp; Radar</button>' +
          '<button type="button" class="pill-btn" data-sub="planned" onclick="switchAnalyticsSubtab(\'planned\')">📅 Kế hoạch vs Thực tế</button>' +
        '</div>' +

        // Pane 31 & 32: Charts + Radar
        '<div id="anaPane_charts" class="analytics-pane active">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">' +
            '<span class="badge-chip" id="chartsLoadStatus">Bấm tải biểu đồ (Chart.js lazy-load)</span>' +
            '<button type="button" class="btn" onclick="renderAllAnalyticsCharts()">↻ Làm mới biểu đồ</button>' +
          '</div>' +
          '<div class="charts-grid">' +
            '<div class="card-panel"><h3><span>1. Phân bổ theo 4 giai đoạn (Bar)</span></h3><div class="chart-canvas-wrap"><canvas id="chartPhaseBar"></canvas></div></div>' +
            '<div class="card-panel"><h3><span>2. Tỷ lệ hoàn thành toàn khóa (Doughnut)</span></h3><div class="chart-canvas-wrap"><canvas id="chartCompletionDoughnut"></canvas></div></div>' +
            '<div class="card-panel"><h3><span>3. Đường tiến độ tích lũy 15 tuần (Line)</span></h3><div class="chart-canvas-wrap"><canvas id="chartProgressLine"></canvas></div></div>' +
            '<div class="card-panel"><h3><span>4. Mạng nhện 5 trụ cột kỹ năng (Radar)</span></h3><div class="chart-canvas-wrap"><canvas id="chartSkillRadar"></canvas></div></div>' +
          '</div>' +
        '</div>' +

        // Pane 35: Planned vs Actual
        '<div id="anaPane_planned" class="analytics-pane">' +
          '<div class="table-card">' +
            '<table><thead><tr><th>Tuần</th><th>Chủ đề</th><th>Ngày dự kiến (Planned)</th><th>Cập nhật thực tế (Drive)</th><th>Đánh giá tiến độ</th></tr></thead>' +
            '<tbody id="plannedTableBody"></tbody></table>' +
          '</div>' +
        '</div>';
      main.appendChild(sec);

      const pf = document.createElement('section');
      pf.id = 'viewPortfolio';
      pf.className = 'view';
      pf.innerHTML = '<div id="portfolioContent"></div>';
      main.appendChild(pf);
    }

    // 4. Presentation Fullscreen Overlay
    if (!document.getElementById('presOverlay')) {
      const ov = document.createElement('div');
      ov.id = 'presOverlay';
      ov.className = 'pres-overlay';
      ov.innerHTML =
        '<div class="pres-topbar">' +
          '<strong style="font-size:0.9rem">🎞 CHẾ ĐỘ TRÌNH CHIẾU — PYTHON JOURNEY 2026</strong>' +
          '<div class="btn-bar"><span class="badge-chip" id="presCounter">Slide 1/1</span><button type="button" class="btn" onclick="closePresentationMode()">✕ Thoát (ESC)</button></div>' +
        '</div>' +
        '<div class="pres-slide-stage">' +
          '<div class="pres-kicker" id="presKicker"></div>' +
          '<h1 class="pres-title" id="presTitle"></h1>' +
          '<div class="pres-body" id="presBody" style="white-space:pre-wrap"></div>' +
        '</div>' +
        '<div class="pres-foot">' +
          '<span style="font-size:0.78rem;color:var(--muted)">Dùng phím mũi tên ← / → để chuyển trang · ESC để thoát</span>' +
          '<div class="btn-bar">' +
            '<button type="button" class="btn btn-lg" id="presPrevBtn" onclick="stepPresentation(-1)">← Slide trước</button>' +
            '<button type="button" class="btn btn-primary btn-lg" id="presNextBtn" onclick="stepPresentation(1)">Slide tiếp →</button>' +
          '</div>' +
        '</div>';
      document.body.appendChild(ov);
    }

    document.addEventListener('keydown', function (e) {
      const ov = document.getElementById('presOverlay');
      if (!ov || !ov.classList.contains('open')) return;
      if (e.key === 'ArrowRight' || e.key === ' ') { e.preventDefault(); stepPresentation(1); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); stepPresentation(-1); }
      else if (e.key === 'Escape') { e.preventDefault(); closePresentationMode(); }
    });

    renderPlannedVsActual();
  }

  PYJ.registerView('analytics', 'viewAnalytics', 'navAnalytics');
  PYJ.registerView('portfolio', 'viewPortfolio', null);
  PYJ.on('viewSwitched', function (ev) {
    if (ev.name === 'analytics') renderAllAnalyticsCharts();
    if (ev.name === 'portfolio') renderPortfolioView();
    if (ev.name !== 'portfolio' && document.body.classList.contains('portfolio-mode')) {
      document.body.classList.remove('portfolio-mode');
    }
  });
  PYJ.on('dataLoaded', function () {
    renderPlannedVsActual();
    const v = document.getElementById('viewAnalytics');
    if (v && v.classList.contains('active')) renderAllAnalyticsCharts();
  });
  PYJ.on('afterBoot', mountStage1D1);

  PYJ.cmdProviders.push(function () {
    return [
      { title: 'Mở Biểu đồ trực quan & Radar 5 kỹ năng (Chart.js)', tag: 'CHART', run: () => { switchView('analytics', true); switchAnalyticsSubtab('charts'); } },
      { title: 'Mở Bảng so sánh Kế hoạch vs Thực tế', tag: 'PLAN', run: () => { switchView('analytics', true); switchAnalyticsSubtab('planned'); } },
      { title: 'Bật Chế độ Trình chiếu toàn màn hình (Slides)', tag: 'SLIDE', run: () => openPresentationMode() },
      { title: 'Bật / Tắt Chế độ Hồ sơ năng lực (Portfolio View)', tag: 'PRO', run: () => togglePortfolioMode() },
      { title: 'Xuất Báo cáo Tiến độ ra PDF (A4)', tag: 'PDF', run: () => exportPdfDocument('progress', 'a4') }
    ];
  });
})();
