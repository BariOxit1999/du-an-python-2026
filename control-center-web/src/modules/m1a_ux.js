// =============================================================================
// STAGE 1A — 10 TÍNH NĂNG UX, GIAO DIỆN, I18N, TOUR, THÔNG BÁO & CACHE
// =============================================================================
(function () {
  const TYPO_KEY = 'pyj_m1a_typo';
  const AUTO_THEME_KEY = 'pyj_m1a_auto_theme';
  const LANG_KEY = 'pyj_m1a_lang';
  const TOUR_KEY = 'pyj_m1a_tour_done';
  const SNAPSHOT_KEY = 'pyj_m1a_drive_snapshot';
  const DOCK_KEY = 'pyj_m1a_contact_dock';
  const NOTIF_LOG_KEY = 'pyj_m1a_notif_log';

  const DEFAULT_TYPO = { fontSize: 15, lineHeight: 1.55, monoFont: "'Cascadia Code', Consolas, ui-monospace, monospace" };
  let typoCfg = Object.assign({}, DEFAULT_TYPO);
  let autoThemeMode = 'off';
  let currentLang = 'vi';
  let notifLogs = [];
  let notifUnread = 0;
  let tourStep = 0;
  let tourActiveEl = null;

  const DEFAULT_DOCK = {
    visible: true,
    collapsed: true,
    github: 'https://github.com/BariOxit1999',
    repo: 'https://github.com/BariOxit1999/du-an-python-2026',
    gmail: '',
    zalo: '',
    youtube: '',
    facebook: '',
    messenger: ''
  };
  let dockCfg = Object.assign({}, DEFAULT_DOCK);

  const I18N = {
    vi: {
      navCatalog: 'Danh mục tuần',
      navEvidence: 'Evidence Desk',
      navCode: 'Code Studio',
      navPrompt: 'Tạo Prompt AI',
      navReport: 'Báo cáo & Xuất',
      navContact: 'Liên hệ Gmail',
      searchPh: 'Tìm tuần học, chủ đề (vd: 04, strings, loops, OOP, pytest...)',
      syncBtn: '↻ Đồng bộ',
      zenBtn: '⛶ Zen',
      zenExit: '⤢ Thoát Zen',
      heroCtaDrive: 'Mở Drive điều hành',
      heroCtaCode: 'Mở Code Studio',
      heroCtaPrompt: 'Tạo Prompt hỏi AI',
      statDone: 'Đã hoàn thành',
      statFolders: 'Thư mục gốc Drive',
      statSync: 'Đồng bộ gần nhất',
      filterAll: 'Tất cả',
      filterDone: 'Hoàn thành',
      filterOther: 'Khác'
    },
    en: {
      navCatalog: 'Weekly Catalog',
      navEvidence: 'Evidence Desk',
      navCode: 'Code Studio',
      navPrompt: 'AI Prompt Builder',
      navReport: 'Reports & Export',
      navContact: 'Contact Gmail',
      searchPh: 'Search week, topic (e.g. 04, strings, loops, OOP, pytest...)',
      syncBtn: '↻ Sync Drive',
      zenBtn: '⛶ Focus',
      zenExit: '⤢ Exit Focus',
      heroCtaDrive: 'Open Drive Root',
      heroCtaCode: 'Open Code Studio',
      heroCtaPrompt: 'Build AI Prompt',
      statDone: 'Completed',
      statFolders: 'Drive Subfolders',
      statSync: 'Last Synced',
      filterAll: 'All',
      filterDone: 'Done',
      filterOther: 'Upcoming'
    }
  };

  // --- #8 Notification Logger ---
  function loadNotifLogs() {
    try {
      const parsed = JSON.parse(safeLocalGet(NOTIF_LOG_KEY, '[]') || '[]');
      if (Array.isArray(parsed)) notifLogs = parsed.slice(0, 25);
    } catch (_e) { notifLogs = []; }
  }

  function addNotifLog(level, title, detail) {
    const now = new Date();
    const ts = now.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    notifLogs.unshift({ level: level || 'info', title: title, detail: detail || '', time: ts });
    if (notifLogs.length > 25) notifLogs = notifLogs.slice(0, 25);
    notifUnread++;
    safeLocalSet(NOTIF_LOG_KEY, JSON.stringify(notifLogs));
    renderNotifBadge();
    if (document.getElementById('notifPanel') && document.getElementById('notifPanel').classList.contains('open')) {
      renderNotifPanel();
    }
  }
  window.pyjNotify = addNotifLog;

  function getSystemAlerts() {
    const alerts = [];
    if (!adminSession || !adminSession.authenticated) {
      alerts.push({ level: 'warn', title: 'Đang dùng chế độ Khách', detail: 'Đăng nhập Admin để mở khóa Lưu Drive & Xuất Google Sheets.', time: 'Trạng thái' });
    }
    if (!STATE || STATE._fromCache) {
      alerts.push({ level: 'info', title: STATE && STATE._fromCache ? 'Đang xem Snapshot Cache' : 'Chưa đồng bộ Google Drive', detail: 'Bấm "↻ Đồng bộ" khi chạy trên Web App để cập nhật dữ liệu mới nhất.', time: 'Đồng bộ' });
    }
    const weeks = getActiveWeeks();
    const done = weeks.filter((w) => w.status === 'Hoàn thành').length;
    if (done < weeks.length) {
      alerts.push({ level: 'ok', title: 'Nhắc tiến độ học tập: ' + done + '/' + weeks.length + ' tuần', detail: 'Còn ' + (weeks.length - done) + ' tuần kế tiếp — nhớ rà soát Capstone Week 15.', time: 'Lộ trình' });
    }
    return alerts;
  }

  function renderNotifBadge() {
    const badge = document.getElementById('notifBadge');
    if (!badge) return;
    const total = getSystemAlerts().length + notifUnread;
    badge.textContent = total > 99 ? '99+' : String(total);
    badge.classList.toggle('hidden', total <= 0);
  }

  function renderNotifPanel() {
    const list = document.getElementById('notifList');
    if (!list) return;
    const alerts = getSystemAlerts();
    const combined = alerts.concat(notifLogs);
    if (!combined.length) {
      list.innerHTML = '<div style="text-align:center;padding:18px;color:var(--muted);font-size:0.8rem">Không có thông báo nào.</div>';
      return;
    }
    list.innerHTML = combined.map((it) => (
      '<div class="notif-item ' + esc(it.level || 'info') + '">' +
        '<strong>' + esc(it.title) + '</strong>' +
        '<span>' + esc(it.detail) + '</span>' +
        '<small>' + esc(it.time) + '</small>' +
      '</div>'
    )).join('');
  }

  window.toggleNotifPanel = function (force) {
    const panel = document.getElementById('notifPanel');
    if (!panel) return;
    const next = typeof force === 'boolean' ? force : !panel.classList.contains('open');
    panel.classList.toggle('open', next);
    if (next) {
      notifUnread = 0;
      renderNotifPanel();
      renderNotifBadge();
    }
  };

  window.clearNotifLogs = function () {
    notifLogs = [];
    notifUnread = 0;
    safeLocalSet(NOTIF_LOG_KEY, '[]');
    renderNotifPanel();
    renderNotifBadge();
    showToast('Đã xóa lịch sử thông báo');
  };

  // --- #1 Typography & Font Customization ---
  function applyTypography() {
    const size = Math.max(13, Math.min(18, parseInt(typoCfg.fontSize, 10) || 15));
    const lh = Math.max(1.3, Math.min(2.0, parseFloat(typoCfg.lineHeight) || 1.55));
    document.documentElement.style.fontSize = size + 'px';
    document.body.style.lineHeight = String(lh);
    document.documentElement.style.setProperty('--mono', typoCfg.monoFont || DEFAULT_TYPO.monoFont);
    const szEl = document.getElementById('typoFontSize');
    const szLbl = document.getElementById('typoFontSizeVal');
    const lhEl = document.getElementById('typoLineHeight');
    const mfEl = document.getElementById('typoMonoFont');
    if (szEl) szEl.value = String(size);
    if (szLbl) szLbl.textContent = size + 'px';
    if (lhEl) lhEl.value = String(lh);
    if (mfEl) mfEl.value = typoCfg.monoFont;
  }

  function loadTypography() {
    try {
      const saved = JSON.parse(safeLocalGet(TYPO_KEY, 'null') || 'null');
      if (saved && typeof saved === 'object') typoCfg = Object.assign({}, DEFAULT_TYPO, saved);
    } catch (_e) {}
    applyTypography();
  }

  window.updateTypographySetting = function () {
    const szEl = document.getElementById('typoFontSize');
    const lhEl = document.getElementById('typoLineHeight');
    const mfEl = document.getElementById('typoMonoFont');
    if (szEl) typoCfg.fontSize = parseInt(szEl.value, 10) || 15;
    if (lhEl) typoCfg.lineHeight = parseFloat(lhEl.value) || 1.55;
    if (mfEl) typoCfg.monoFont = mfEl.value || DEFAULT_TYPO.monoFont;
    safeLocalSet(TYPO_KEY, JSON.stringify(typoCfg));
    applyTypography();
  };

  window.resetTypography = function () {
    typoCfg = Object.assign({}, DEFAULT_TYPO);
    safeLocalSet(TYPO_KEY, JSON.stringify(typoCfg));
    applyTypography();
    showToast('Đã khôi phục phông chữ & cỡ chữ mặc định');
  };

  window.openDisplayModal = function () {
    applyTypography();
    if (typeof window.openSettingsModal === 'function') {
      window.openSettingsModal();
      return;
    }
    const bd = document.getElementById('settingsModalBackdrop') || document.getElementById('displayModalBackdrop');
    if (bd) bd.classList.add('open');
  };
  window.closeDisplayModal = function () {
    if (typeof window.closeSettingsModal === 'function') window.closeSettingsModal();
    const bd = document.getElementById('displayModalBackdrop');
    if (bd) bd.classList.remove('open');
  };

  // --- #2 Auto Theme (By Time / OS prefers-color-scheme) ---
  function evaluateAutoTheme() {
    if (autoThemeMode === 'off') return;
    let shouldDark = false;
    if (autoThemeMode === 'time') {
      const h = new Date().getHours();
      shouldDark = (h < 6 || h >= 18);
    } else if (autoThemeMode === 'os') {
      shouldDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    }
    const target = shouldDark ? 'Slate Dark' : 'Light (Mặc định)';
    const sel = document.getElementById('themeSelect');
    if (sel) sel.value = target;
    applyTheme(target);
  }

  window.setAutoThemeMode = function (mode) {
    autoThemeMode = (mode === 'time' || mode === 'os') ? mode : 'off';
    safeLocalSet(AUTO_THEME_KEY, autoThemeMode);
    const sel = document.getElementById('autoThemeSelect');
    if (sel) sel.value = autoThemeMode;
    if (autoThemeMode !== 'off') {
      evaluateAutoTheme();
      showToast(autoThemeMode === 'time' ? 'Auto Theme theo giờ (6h–18h Sáng / 18h–6h Tối)' : 'Auto Theme theo Hệ điều hành');
    } else {
      showToast('Đã tắt Auto Theme (chọn thủ công)');
    }
  };

  // --- #3 Share / Import My Custom Theme Code ---
  window.exportCustomThemeCode = function () {
    try {
      const raw = JSON.stringify({ bg: customColors.bg, surface: customColors.surface, accent: customColors.accent, text: customColors.text });
      const code = 'PYJ-THEME:' + btoa(raw);
      const inp = document.getElementById('customThemeShareInput');
      if (inp) { inp.value = code; inp.select(); }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(code).then(() => showToast('Đã sao chép mã màu Custom Theme!')).catch(() => showToast('Đã tạo mã màu ở ô bên dưới'));
      } else {
        showToast('Đã tạo mã màu Custom Theme!');
      }
    } catch (err) {
      showToast('Không thể xuất mã màu: ' + (err && err.message ? err.message : err));
    }
  };

  window.importCustomThemeCode = function () {
    const inp = document.getElementById('customThemeShareInput');
    const raw = inp ? inp.value.trim() : '';
    if (!raw) { showToast('Hãy dán mã màu (PYJ-THEME:... hoặc JSON) trước'); return; }
    try {
      let jsonStr = raw;
      if (raw.startsWith('PYJ-THEME:')) {
        jsonStr = atob(raw.slice('PYJ-THEME:'.length).trim());
      } else if (!raw.startsWith('{')) {
        jsonStr = atob(raw);
      }
      const parsed = JSON.parse(jsonStr);
      const keys = ['bg', 'surface', 'accent', 'text'];
      const valid = keys.every((k) => /^#[0-9a-fA-F]{6}$/.test(parsed[k] || ''));
      if (!valid) throw new Error('Thiếu mã màu hex hợp lệ (bg, surface, accent, text).');
      keys.forEach((k) => { customColors[k] = parsed[k]; });
      safeLocalSet('pyj_cc_custom_theme', JSON.stringify(customColors));
      syncCustomInputs();
      const sel = document.getElementById('themeSelect');
      if (sel) sel.value = 'My Custom Theme';
      applyTheme('My Custom Theme');
      showToast('Đã áp dụng bảng màu Custom thành công!');
      addNotifLog('ok', 'Nhập bảng màu Custom Theme', customColors.bg + ' / ' + customColors.accent);
    } catch (err) {
      showToast('Mã màu không hợp lệ: ' + (err && err.message ? err.message : err));
    }
  };

  // --- #4 Zen / Focus Mode (Alt + Z) ---
  window.toggleZenMode = function (force) {
    const next = typeof force === 'boolean' ? force : !document.body.classList.contains('zen-mode');
    document.body.classList.toggle('zen-mode', next);
    const btn = document.getElementById('zenModeBtn');
    if (btn) {
      btn.classList.toggle('active', next);
      const dict = I18N[currentLang] || I18N.vi;
      btn.textContent = next ? dict.zenExit : dict.zenBtn;
    }
    showToast(next ? 'Đã bật Chế độ Tập trung (Alt + Z để thoát)' : 'Đã thoát Chế độ Tập trung');
  };

  // --- #5 Shortcuts Modal (?) ---
  window.openShortcutsModal = function () {
    const bd = document.getElementById('shortcutsBackdrop');
    if (bd) bd.classList.add('open');
  };
  window.closeShortcutsModal = function () {
    const bd = document.getElementById('shortcutsBackdrop');
    if (bd) bd.classList.remove('open');
  };

  // --- #6 Bilingual VI / EN ---
  function setNavLabel(id, text) {
    const el = document.getElementById(id);
    if (!el) return;
    const left = el.querySelector('.nav-left');
    if (!left) return;
    const dot = left.querySelector('.nav-dot');
    left.textContent = '';
    if (dot) left.appendChild(dot);
    left.appendChild(document.createTextNode(text));
  }

  function applyLanguage(lang, silent) {
    currentLang = lang === 'en' ? 'en' : 'vi';
    safeLocalSet(LANG_KEY, currentLang);
    const d = I18N[currentLang];

    setNavLabel('navCatalog', d.navCatalog);
    setNavLabel('navEvidence', d.navEvidence);
    setNavLabel('navCode', d.navCode);
    setNavLabel('navPrompt', d.navPrompt);
    setNavLabel('navReport', d.navReport);
    setNavLabel('navContact', d.navContact);

    const srch = document.getElementById('searchInput');
    if (srch) srch.placeholder = d.searchPh;
    const cmdTxt = document.getElementById('cmdTriggerText');
    if (cmdTxt) cmdTxt.textContent = currentLang === 'en' ? 'Search weeks, tools, or commands...' : 'Tìm tuần, tính năng hoặc lệnh...';
    const langBtn = document.getElementById('langToggleBtn');
    if (langBtn) langBtn.textContent = currentLang === 'vi' ? 'Ngôn ngữ: VI' : 'Language: EN';
    const zenBtn = document.getElementById('zenModeBtn');
    if (zenBtn) zenBtn.textContent = document.body.classList.contains('zen-mode') ? d.zenExit : (d.zenBtn + ' (Alt+Z)');

    const syncLbl = document.getElementById('syncBtnLabel');
    if (syncLbl) syncLbl.textContent = currentLang === 'en' ? 'Sync' : 'Đồng bộ';

    const heroBtns = document.querySelectorAll('.hero-actions .hero-cta span:first-child');
    if (heroBtns[0]) heroBtns[0].textContent = d.heroCtaDrive;
    if (heroBtns[1]) heroBtns[1].textContent = d.heroCtaCode;
    if (heroBtns[2]) heroBtns[2].textContent = d.heroCtaPrompt;

    const statSmalls = document.querySelectorAll('.stat-pills .stat-pill small');
    if (statSmalls[0]) statSmalls[0].textContent = d.statDone;
    if (statSmalls[1]) statSmalls[1].textContent = d.statFolders;
    if (statSmalls[2]) statSmalls[2].textContent = d.statSync;

    document.querySelectorAll('#viewCatalog .filter-pills .pill-btn').forEach((btn) => {
      if (btn.dataset.filter === 'all') btn.textContent = d.filterAll;
      if (btn.dataset.filter === 'done') btn.textContent = d.filterDone;
      if (btn.dataset.filter === 'other') btn.textContent = d.filterOther;
    });

    if (!silent) showToast(currentLang === 'en' ? 'Switched UI language to English' : 'Đã chuyển giao diện sang Tiếng Việt');
  }

  window.toggleLanguage = function () {
    applyLanguage(currentLang === 'vi' ? 'en' : 'vi', false);
  };

  // --- #7 Interactive Onboarding Tour (5 steps — Friendly Learning Hub) ---
  const TOUR_STEPS = [
    { selector: '#wsTopBar', title: '1. Thanh tìm kiếm thông minh & 4 nút gọn nhẹ', text: 'Gõ thẳng vào thanh tìm kiếm để lọc bài học, hoặc nhấn Ctrl+K tìm bất kỳ công cụ nào. Bên phải chỉ giữ đúng 4 nút: Gia sư AI, Tiện ích, Cài đặt và Tài khoản.' },
    { selector: '#sidebar', title: '2. Menu 4 mục học tập cốt lõi', text: 'Truy cập nhanh Trang chủ & Bài học, Thực hành Code, Luyện tập & Kiểm tra và Gia sư AI. Bấm "Thêm / Ẩn tiện ích" để bật thêm các công cụ nâng cao khi cần.' },
    { selector: '#continueStudyCard', title: '3. Thẻ Tiếp tục hành trình', text: 'Xem tiến độ tổng quát và bấm 1 chạm "Vào học tiếp" hoặc "Làm bài kiểm tra nhanh" ngay khi vừa mở trang.' },
    { selector: '#ytChipBar', title: '4. Lọc bài học nhanh kiểu YouTube', text: 'Chọn Giai đoạn 1–4, Chưa học xong hoặc Đã ghim trên 1 dải chip ngang duy nhất. Bấm vào bất kỳ thẻ tuần nào để mở Ngăn Chi tiết đầy đủ tài liệu & ghi chú.' },
    { selector: '#btnOpenCustomizer', title: '5. Tùy chỉnh Ẩn / Hiện chức năng linh hoạt', text: 'Đang dùng chế độ Học tập Gọn nhẹ dễ thở cho mọi lứa tuổi. Bạn có thể chuyển sang Chế độ Đầy đủ (Pro) hoặc bật riêng từng nhóm tiện ích bất cứ lúc nào!' }
  ];

  function clearTourHighlight() {
    if (tourActiveEl) {
      tourActiveEl.classList.remove('tour-highlight');
      tourActiveEl = null;
    }
  }

  function renderTourStep() {
    clearTourHighlight();
    const s = TOUR_STEPS[tourStep];
    if (!s) return;
    const target = document.querySelector(s.selector);
    if (target) {
      target.classList.add('tour-highlight');
      tourActiveEl = target;
      try { smoothScrollToEl(target, 70); } catch (_e) {}
    }
    document.getElementById('tourStepTag').textContent = 'HƯỚNG DẪN NHANH · BƯỚC ' + (tourStep + 1) + ' / ' + TOUR_STEPS.length;
    document.getElementById('tourTitle').textContent = s.title;
    document.getElementById('tourText').textContent = s.text;
    document.getElementById('tourPrevBtn').disabled = tourStep === 0;
    document.getElementById('tourNextBtn').textContent = tourStep === TOUR_STEPS.length - 1 ? 'Hoàn tất ✓' : 'Tiếp theo →';
  }

  window.startOnboardingTour = function () {
    tourStep = 0;
    const ov = document.getElementById('tourOverlay');
    if (ov) ov.classList.add('open');
    renderTourStep();
  };

  window.closeOnboardingTour = function () {
    clearTourHighlight();
    const ov = document.getElementById('tourOverlay');
    if (ov) ov.classList.remove('open');
    safeLocalSet(TOUR_KEY, '1');
  };

  window.stepOnboardingTour = function (delta) {
    const next = tourStep + delta;
    if (next >= TOUR_STEPS.length) {
      closeOnboardingTour();
      showToast('Đã hoàn thành hướng dẫn! Nhấn ? bất cứ lúc nào để xem phím tắt.');
      return;
    }
    if (next >= 0) {
      tourStep = next;
      renderTourStep();
    }
  };

  // --- #9 Offline Snapshot Cache ---
  function hydrateFromSnapshot() {
    try {
      const raw = safeLocalGet(SNAPSHOT_KEY, '');
      if (!raw) return;
      const snap = JSON.parse(raw);
      if (snap && Array.isArray(snap.weeks) && snap.weeks.length) {
        snap._fromCache = true;
        onLoaded(snap);
        const pill = document.getElementById('pillSync');
        if (pill) pill.textContent = 'Cache (' + (snap.checkedAt || 'gần nhất') + ')';
      }
    } catch (_e) {}
  }

  function saveSnapshot(data) {
    if (!data || data._fromCache || !Array.isArray(data.weeks) || !data.weeks.length) return;
    try {
      const clean = Object.assign({}, data);
      delete clean._fromCache;
      safeLocalSet(SNAPSHOT_KEY, JSON.stringify(clean));
    } catch (_e) {}
  }

  // --- #10 Floating Multi-Channel Contact Dock ---
  function loadDockCfg() {
    try {
      const saved = JSON.parse(safeLocalGet(DOCK_KEY, 'null') || 'null');
      if (saved && typeof saved === 'object') dockCfg = Object.assign({}, DEFAULT_DOCK, saved);
    } catch (_e) {}
  }

  function renderContactDock() {
    // Render liên kết hoạt động vào Profile Panel phải & tab Liên hệ Gmail
    const gmailHref = dockCfg.gmail
      ? (dockCfg.gmail.startsWith('mailto:') ? dockCfg.gmail : ('mailto:' + dockCfg.gmail))
      : '';

    const activeChips = [
      dockCfg.github ? '<a class="social-chip" href="' + esc(dockCfg.github) + '" target="_blank" rel="noopener"><span>⌘</span><span>GitHub</span></a>' : '',
      dockCfg.repo ? '<a class="social-chip" href="' + esc(dockCfg.repo) + '" target="_blank" rel="noopener"><span>★</span><span>Repo 2026</span></a>' : '',
      gmailHref
        ? '<a class="social-chip" href="' + esc(gmailHref) + '"><span>✉</span><span>Gmail</span></a>'
        : '<button type="button" class="social-chip" onclick="switchView(\'contact\', true)" style="cursor:pointer"><span>✉</span><span>Liên hệ Gmail</span></button>',
      dockCfg.zalo ? '<a class="social-chip" href="' + esc(dockCfg.zalo) + '" target="_blank" rel="noopener"><span>Z</span><span>Zalo</span></a>' : '',
      dockCfg.youtube ? '<a class="social-chip" href="' + esc(dockCfg.youtube) + '" target="_blank" rel="noopener"><span>▶</span><span>YouTube</span></a>' : '',
      dockCfg.facebook ? '<a class="social-chip" href="' + esc(dockCfg.facebook) + '" target="_blank" rel="noopener"><span>f</span><span>Facebook</span></a>' : '',
      dockCfg.messenger ? '<a class="social-chip" href="' + esc(dockCfg.messenger) + '" target="_blank" rel="noopener"><span>⚡</span><span>Messenger</span></a>' : ''
    ].filter(Boolean).join('');

    const prof = document.getElementById('profileContactLinks');
    if (prof) prof.innerHTML = activeChips;
    const ct = document.getElementById('contactSocialLinks');
    if (ct) ct.innerHTML = activeChips;

    // Render đầy đủ 6 kênh Credit riêng (GitHub, Gmail, Zalo, YouTube, Facebook, Messenger)
    const creditBox = document.getElementById('authorCreditChannels');
    if (creditBox) {
      const channels = [
        { key: 'github',    label: 'GitHub',    icon: '⌘', url: dockCfg.github || 'https://github.com/BariOxit1999', fallbackAction: '' },
        { key: 'gmail',     label: 'Gmail',     icon: '✉', url: gmailHref, fallbackAction: "switchView('contact', true)" },
        { key: 'zalo',      label: 'Zalo',      icon: 'Z', url: dockCfg.zalo, fallbackAction: 'openCreditLinkEditor()' },
        { key: 'youtube',   label: 'YouTube',   icon: '▶', url: dockCfg.youtube, fallbackAction: 'openCreditLinkEditor()' },
        { key: 'facebook',  label: 'Facebook',  icon: 'f', url: dockCfg.facebook, fallbackAction: 'openCreditLinkEditor()' },
        { key: 'messenger', label: 'Messenger', icon: '⚡', url: dockCfg.messenger, fallbackAction: 'openCreditLinkEditor()' }
      ];
      creditBox.innerHTML = channels.map((ch) => {
        if (ch.url) {
          const tgt = ch.url.startsWith('mailto:') ? '' : ' target="_blank" rel="noopener"';
          return '<a class="credit-pill active" href="' + esc(ch.url) + '"' + tgt + '><span class="cp-ic">' + ch.icon + '</span><span>' + esc(ch.label) + '</span></a>';
        }
        if (ch.key === 'gmail') {
          return '<button type="button" class="credit-pill active" onclick="' + ch.fallbackAction + '"><span class="cp-ic">' + ch.icon + '</span><span>' + esc(ch.label) + ' (Form)</span></button>';
        }
        return '<button type="button" class="credit-pill pending" onclick="' + ch.fallbackAction + '" title="Bấm để điền link ' + esc(ch.label) + ' của bạn"><span class="cp-ic">' + ch.icon + '</span><span>' + esc(ch.label) + '</span></button>';
      }).join('');
    }
  }

  window.openCreditLinkEditor = function () {
    if (typeof window.openSettingsModal === 'function') window.openSettingsModal();
    const det = document.getElementById('settingsCreditDetails');
    if (det) {
      det.open = true;
      setTimeout(() => { try { det.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (_e) {} }, 80);
    }
  };

  window.toggleContactDockCollapse = function () {
    switchView('contact', true);
  };

  window.saveContactDockSettings = function () {
    const gh = document.getElementById('dockGithubInp');
    const gm = document.getElementById('dockGmailInp');
    const zalo = document.getElementById('dockZaloInp');
    const yt = document.getElementById('dockYoutubeInp');
    const fb = document.getElementById('dockFbInp');
    const msg = document.getElementById('dockMsgInp');
    if (gh && gh.value.trim()) dockCfg.github = gh.value.trim();
    if (gm) dockCfg.gmail = gm.value.trim();
    if (zalo) dockCfg.zalo = zalo.value.trim();
    if (yt) dockCfg.youtube = yt.value.trim();
    if (fb) dockCfg.facebook = fb.value.trim();
    if (msg) dockCfg.messenger = msg.value.trim();
    safeLocalSet(DOCK_KEY, JSON.stringify(dockCfg));
    renderContactDock();
    showToast('Đã lưu Credit & các kênh liên kết của bạn!');
  };

  // --- Mount Stage 1A UI into existing DOM ---
  function mountStage1A() {
    // 1. Shortcuts Modal, Notification Center Drawer & Onboarding Tour (Top-bar & Settings Modal đã có sẵn trong Index.html)
    if (!document.getElementById('shortcutsBackdrop')) {
      const wrap = document.createElement('div');
      wrap.innerHTML =
        // Shortcuts Modal (?)
        '<div class="modal-backdrop" id="shortcutsBackdrop" onclick="if(event.target===this) closeShortcutsModal()">' +
          '<div class="modal-box" role="dialog" aria-label="Bảng tra cứu phím tắt">' +
            '<div class="modal-head"><div><h3>Bảng tra cứu phím tắt</h3><small>Điều khiển nhanh toàn bộ Single Control Center</small></div>' +
            '<button type="button" class="chat-icon-btn" onclick="closeShortcutsModal()">✕</button></div>' +
            '<div class="modal-body"><div class="kbd-grid">' +
              '<div class="kbd-row"><span>Mở Command Palette (tìm lệnh, tuần, theme)</span><span class="kbd-keys"><span class="kbd-cap">Ctrl</span>+<span class="kbd-cap">K</span></span></div>' +
              '<div class="kbd-row"><span>Bật / tắt Chế độ Tập trung (Zen Mode)</span><span class="kbd-keys"><span class="kbd-cap">Alt</span>+<span class="kbd-cap">Z</span></span></div>' +
              '<div class="kbd-row"><span>Mở bảng tra cứu phím tắt này</span><span class="kbd-keys"><span class="kbd-cap">?</span></span></div>' +
              '<div class="kbd-row"><span>Chạy code ngay trong Code Studio</span><span class="kbd-keys"><span class="kbd-cap">Ctrl</span>+<span class="kbd-cap">Enter</span></span></div>' +
              '<div class="kbd-row"><span>Lưu code lên Google Drive (Code Studio)</span><span class="kbd-keys"><span class="kbd-cap">Ctrl</span>+<span class="kbd-cap">S</span></span></div>' +
              '<div class="kbd-row"><span>Thụt lề 4 dấu cách trong Editor</span><span class="kbd-keys"><span class="kbd-cap">Tab</span></span></div>' +
              '<div class="kbd-row"><span>Chuyển Slide trong Chế độ Trình chiếu</span><span class="kbd-keys"><span class="kbd-cap">←</span><span class="kbd-cap">→</span></span></div>' +
              '<div class="kbd-row"><span>Đóng mọi hộp thoại / Menu</span><span class="kbd-keys"><span class="kbd-cap">ESC</span></span></div>' +
            '</div></div>' +
          '</div>' +
        '</div>' +

        // Notification Center Drawer
        '<section class="notif-panel" id="notifPanel" aria-label="Trung tâm thông báo">' +
          '<div class="notif-head"><span>🔔 Trung tâm thông báo</span><button type="button" class="btn" onclick="toggleNotifPanel(false)">✕</button></div>' +
          '<div class="notif-list" id="notifList"></div>' +
          '<div class="notif-foot">' +
            '<button type="button" class="btn" onclick="clearNotifLogs()">Xóa log gần đây</button>' +
            '<button type="button" class="btn btn-primary" onclick="toggleNotifPanel(false); openAdminModal();">Quản trị Admin</button>' +
          '</div>' +
        '</section>' +

        // Onboarding Tour Overlay
        '<div class="tour-overlay" id="tourOverlay">' +
          '<div class="tour-card" role="dialog" aria-label="Hướng dẫn tương tác lần đầu">' +
            '<div class="tour-step-tag" id="tourStepTag">BƯỚC 1 / 5</div>' +
            '<h4 id="tourTitle">Chào mừng!</h4>' +
            '<p id="tourText"></p>' +
            '<div class="tour-actions">' +
              '<button type="button" class="btn" onclick="closeOnboardingTour()">Bỏ qua</button>' +
              '<div class="btn-bar">' +
                '<button type="button" class="btn" id="tourPrevBtn" onclick="stepOnboardingTour(-1)">← Trước</button>' +
                '<button type="button" class="btn btn-primary" id="tourNextBtn" onclick="stepOnboardingTour(1)">Tiếp theo →</button>' +
              '</div>' +
            '</div>' +
          '</div>' +
        '</div>';
      document.body.appendChild(wrap);
    }

    // Hydrate saved settings
    loadTypography();
    loadNotifLogs();
    loadDockCfg();

    const gh = document.getElementById('dockGithubInp');
    const gm = document.getElementById('dockGmailInp');
    const zalo = document.getElementById('dockZaloInp');
    const yt = document.getElementById('dockYoutubeInp');
    const msg = document.getElementById('dockMsgInp');
    const fb = document.getElementById('dockFbInp');
    if (gh) gh.value = dockCfg.github || 'https://github.com/BariOxit1999';
    if (gm) gm.value = dockCfg.gmail || '';
    if (zalo) zalo.value = dockCfg.zalo || '';
    if (yt) yt.value = dockCfg.youtube || '';
    if (msg) msg.value = dockCfg.messenger || '';
    if (fb) fb.value = dockCfg.facebook || '';
    renderContactDock();

    const savedAuto = safeLocalGet(AUTO_THEME_KEY, 'off');
    autoThemeMode = (savedAuto === 'time' || savedAuto === 'os') ? savedAuto : 'off';
    const autoSel = document.getElementById('autoThemeSelect');
    if (autoSel) autoSel.value = autoThemeMode;
    if (autoThemeMode !== 'off') evaluateAutoTheme();
    if (window.matchMedia) {
      try {
        const mq = window.matchMedia('(prefers-color-scheme: dark)');
        if (mq.addEventListener) mq.addEventListener('change', () => { if (autoThemeMode === 'os') evaluateAutoTheme(); });
      } catch (_e) {}
    }

    const savedLang = safeLocalGet(LANG_KEY, 'vi');
    if (savedLang === 'en') applyLanguage('en', true);

    renderNotifBadge();

    // Global keyboard shortcuts for Stage 1A (Alt+Z, ?, ESC)
    document.addEventListener('keydown', function (e) {
      const tag = (e.target && e.target.tagName) ? e.target.tagName.toUpperCase() : '';
      const typing = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (e.target && e.target.isContentEditable);
      if (e.altKey && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        toggleZenMode();
      } else if (!typing && e.key === '?' && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        openShortcutsModal();
      } else if (e.key === 'Escape') {
        closeDisplayModal();
        closeShortcutsModal();
        toggleNotifPanel(false);
        const ov = document.getElementById('tourOverlay');
        if (ov && ov.classList.contains('open')) closeOnboardingTour();
      }
    });

    // First-visit onboarding tour (gentle delay)
    if (!safeLocalGet(TOUR_KEY, '')) {
      setTimeout(function () {
        if (!safeLocalGet(TOUR_KEY, '')) startOnboardingTour();
      }, 900);
    }
  }

  // Register hooks with PYJ core
  PYJ.on('beforeLoadData', hydrateFromSnapshot);
  PYJ.on('dataLoaded', function (data) {
    if (data && !data._fromCache) {
      saveSnapshot(data);
      addNotifLog('ok', 'Đồng bộ Google Drive thành công', (data.doneCount || 0) + '/' + (data.totalWeeks || 0) + ' tuần · ' + (data.checkedAt || ''));
    }
    renderNotifBadge();
  });
  PYJ.on('quizSubmitted', function (info) {
    addNotifLog('ok', 'Hoàn thành Trắc nghiệm Week ' + info.weekNum, 'Điểm: ' + info.score10 + '/10 (' + info.correct + '/' + info.total + ' câu đúng)');
  });
  PYJ.on('afterBoot', mountStage1A);

  PYJ.cmdProviders.push(function () {
    return [
      { title: 'Bật / Tắt Chế độ Tập trung (Zen Mode · Alt+Z)', tag: 'UX', run: () => toggleZenMode() },
      { title: 'Chuyển đổi song ngữ Việt / Anh (VI / EN)', tag: 'I18N', run: () => toggleLanguage() },
      { title: 'Mở Cài đặt Phông chữ, Cỡ chữ & Thanh liên hệ', tag: 'UX', run: () => openDisplayModal() },
      { title: 'Mở Bảng tra cứu phím tắt (?)', tag: 'HELP', run: () => openShortcutsModal() },
      { title: 'Mở Trung tâm Thông báo', tag: 'NOTIF', run: () => toggleNotifPanel(true) },
      { title: 'Xem lại Hướng dẫn tương tác (Onboarding Tour)', tag: 'TOUR', run: () => startOnboardingTour() },
      { title: 'Auto Theme: Theo giờ (Sáng/Tối)', tag: 'THEME', run: () => setAutoThemeMode('time') },
      { title: 'Auto Theme: Theo Hệ điều hành', tag: 'THEME', run: () => setAutoThemeMode('os') }
    ];
  });
})();
