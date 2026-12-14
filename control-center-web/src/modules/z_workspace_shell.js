// =============================================================================
// VS CODE + NOTION + LINEAR WORKSPACE SHELL CONTROLLER
// Điều phối Activity Bar 5 không gian, Sidebar thu gọn, Breadcrumb,
// Panel phải 3 tab (Tiến độ / AI Copilot / Nhanh) & Modal Cài đặt tập trung
// =============================================================================
(function () {
  const SB_OPEN_KEY = 'pyj_ws_sb_open';
  const RP_PREF_KEY = 'pyj_ws_rp_pref';
  const HERO_MIN_KEY = 'pyj_ws_hero_min';
  const NOTE_KEY = 'pyj_m1b_notes';

  let activeWorkspace = 'roadmap';
  let activeRightTab = 'progress';
  let activeNavItemKey = 'catalog';
  let quickNoteTimer = null;

  // 5 Không gian làm việc chính (KHÔNG hiển thị mã nội bộ 1B/1C/1D/2A-2D)
  const WORKSPACES = {
    roadmap: {
      title: 'Lộ trình',
      showStatus: true,
      showSources: true,
      groups: [
        {
          label: 'Lộ trình 15 tuần',
          items: [
            { key: 'catalog', label: 'Danh mục 15 tuần', run: () => switchView('catalog') },
            { key: 'evidence', label: 'Evidence Desk', run: () => switchView('evidence') },
            { key: 'skilltree', label: 'Cây kỹ năng (Skill Tree)', run: () => { switchView('practice'); if (typeof switchPracticeSubtab === 'function') switchPracticeSubtab('skilltree'); } },
            { key: 'planned', label: 'Kế hoạch vs Thực tế', run: () => { switchView('analytics'); if (typeof switchAnalyticsSubtab === 'function') switchAnalyticsSubtab('planned'); } }
          ]
        },
        {
          label: 'Cộng đồng & Tài nguyên',
          items: [
            { key: 'community', label: 'Cộng đồng & Blog', run: () => switchView('community') },
            { key: 'shop', label: 'Tài nguyên & Sản phẩm', run: () => switchView('shop') }
          ]
        }
      ]
    },
    ide: {
      title: 'Code Studio',
      showStatus: false,
      showSources: false,
      groups: [
        {
          label: 'Môi trường lập trình',
          items: [
            { key: 'code', label: 'Python & HTML Studio', run: () => switchView('code') },
            { key: 'split', label: 'Chia đôi Đề bài & Code', run: () => { switchView('code'); if (typeof toggleStudioSplitView === 'function') toggleStudioSplitView(true); } },
            { key: 'diff', label: 'So sánh phiên bản (Diff)', run: () => { if (typeof openDiffViewerModal === 'function') openDiffViewerModal(); else switchView('code'); } }
          ]
        },
        {
          label: 'Công cụ & GitHub',
          items: [
            { key: 'regex', label: 'Phòng test Regex', run: () => { switchView('practice'); if (typeof switchPracticeSubtab === 'function') switchPracticeSubtab('regex'); } },
            { key: 'snippets', label: 'Kho đoạn mã mẫu', run: () => { switchView('practice'); if (typeof switchPracticeSubtab === 'function') switchPracticeSubtab('snippets'); } },
            { key: 'devops', label: 'GitHub Live & Drive Audit', run: () => switchView('devops') }
          ]
        }
      ]
    },
    study: {
      title: 'Ôn luyện',
      showStatus: false,
      showSources: false,
      groups: [
        {
          label: 'Kiểm tra & Luyện tập',
          items: [
            { key: 'quiz_modal', label: 'Trắc nghiệm từng tuần', run: () => openQuizModal() },
            { key: 'exam', label: 'Phòng thi bấm giờ', run: () => { switchView('practice'); if (typeof switchPracticeSubtab === 'function') switchPracticeSubtab('exam'); } },
            { key: 'flashcards', label: 'Flashcards (SM-2)', run: () => { switchView('practice'); if (typeof switchPracticeSubtab === 'function') switchPracticeSubtab('flashcards'); } },
            { key: 'vault', label: 'Kho câu làm sai', run: () => { switchView('practice'); if (typeof switchPracticeSubtab === 'function') switchPracticeSubtab('vault'); } },
            { key: 'cheat', label: 'Tra cứu Cheat Sheet', run: () => { switchView('practice'); if (typeof switchPracticeSubtab === 'function') switchPracticeSubtab('cheat'); } },
            { key: 'azota', label: 'Xuất đề chuẩn Azota', run: () => { switchView('practice'); if (typeof switchPracticeSubtab === 'function') switchPracticeSubtab('azota'); } }
          ]
        }
      ]
    },
    ai: {
      title: 'Trợ lý AI',
      showStatus: false,
      showSources: false,
      groups: [
        {
          label: 'Không gian AI',
          items: [
            { key: 'copilot_open', label: 'Mở AI Copilot (Panel phải)', run: () => openRightPanelTab('copilot', true) },
            { key: 'prompt', label: 'Tạo Prompt AI (Copy 1 chạm)', run: () => switchView('prompt') },
            { key: 'ailab', label: 'AI Studio nâng cao', run: () => switchView('ailab') },
            { key: 'socratic', label: 'Gia sư Socratic 3 cấp độ', run: () => { switchView('ailab'); if (typeof switchAiLabSubtab === 'function') switchAiLabSubtab('socratic'); } },
            { key: 'ai_history', label: 'Lịch sử phiên Chat AI', run: () => { switchView('ailab'); if (typeof switchAiLabSubtab === 'function') switchAiLabSubtab('history'); } }
          ]
        }
      ]
    },
    workspace: {
      title: 'Năng suất & Báo cáo',
      showStatus: false,
      showSources: false,
      groups: [
        {
          label: 'Học tập & Tự động',
          items: [
            { key: 'study_focus', label: 'Pomodoro & Âm thanh', run: () => { switchView('study'); if (typeof switchStudySubtab === 'function') switchStudySubtab('focus'); } },
            { key: 'study_deadlines', label: 'Hạn nộp & Mục tiêu', run: () => { switchView('study'); if (typeof switchStudySubtab === 'function') switchStudySubtab('deadlines'); } },
            { key: 'study_bugs', label: 'Nhật ký sửa lỗi', run: () => { switchView('study'); if (typeof switchStudySubtab === 'function') switchStudySubtab('bugs'); } },
            { key: 'workspace', label: 'Kanban · Calendar · Docs', run: () => switchView('workspace') }
          ]
        },
        {
          label: 'Thống kê & Xuất',
          items: [
            { key: 'analytics', label: 'Biểu đồ & Radar kỹ năng', run: () => { switchView('analytics'); if (typeof switchAnalyticsSubtab === 'function') switchAnalyticsSubtab('charts'); } },
            { key: 'heatmap', label: 'Chuỗi ngày & Heatmap', run: () => { switchView('practice'); if (typeof switchPracticeSubtab === 'function') switchPracticeSubtab('heatmap'); } },
            { key: 'report', label: 'Báo cáo & Xuất (XLSX/PDF)', run: () => switchView('report') },
            { key: 'progressmd', label: 'Tạo mã QR & PROGRESS.md', run: () => { switchView('study'); if (typeof switchStudySubtab === 'function') switchStudySubtab('progressmd'); } },
            { key: 'visualizer', label: 'Trực quan hóa thuật toán', run: () => { switchView('analytics'); if (typeof switchAnalyticsSubtab === 'function') switchAnalyticsSubtab('visualizer'); } },
            { key: 'slides', label: 'Chế độ Trình chiếu', run: () => { if (typeof startPresentationMode === 'function') startPresentationMode(); } },
            { key: 'portfolio', label: 'Hồ sơ năng lực (Portfolio)', run: () => { if (typeof openPortfolioView === 'function') openPortfolioView(); else switchView('portfolio'); } },
            { key: 'contact', label: 'Liên hệ Gmail', run: () => switchView('contact') }
          ]
        }
      ]
    }
  };

  const VIEW_META = {
    catalog:   { ws: 'roadmap',   label: 'Danh mục tuần', key: 'catalog' },
    evidence:  { ws: 'roadmap',   label: 'Evidence Desk', key: 'evidence' },
    community: { ws: 'roadmap',   label: 'Cộng đồng & Blog', key: 'community' },
    shop:      { ws: 'roadmap',   label: 'Tài nguyên & Sản phẩm', key: 'shop' },
    code:      { ws: 'ide',       label: 'Code Studio', key: 'code' },
    devops:    { ws: 'ide',       label: 'GitHub Live & Drive Audit', key: 'devops' },
    practice:  { ws: 'study',     label: 'Ôn luyện & Công cụ', key: 'cheat' },
    prompt:    { ws: 'ai',        label: 'Tạo Prompt AI', key: 'prompt' },
    ailab:     { ws: 'ai',        label: 'AI Studio nâng cao', key: 'ailab' },
    study:     { ws: 'workspace', label: 'Quản lý học tập', key: 'study_focus' },
    workspace: { ws: 'workspace', label: 'Kanban & Google Workspace', key: 'workspace' },
    analytics: { ws: 'workspace', label: 'Biểu đồ & Trưng bày', key: 'analytics' },
    report:    { ws: 'workspace', label: 'Báo cáo & Xuất dữ liệu', key: 'report' },
    portfolio: { ws: 'workspace', label: 'Hồ sơ năng lực', key: 'portfolio' },
    contact:   { ws: 'workspace', label: 'Liên hệ Gmail', key: 'contact' }
  };

  function isNarrowScreen() {
    return (window.innerWidth || 1440) < 1366;
  }
  function isMobileScreen() {
    return (window.innerWidth || 1440) <= 960;
  }

  function updateBackdrop() {
    const bd = document.getElementById('wsDrawerBackdrop');
    if (!bd) return;
    const sbOpen = !document.body.classList.contains('sb-collapsed');
    const rpOpen = !document.body.classList.contains('rp-collapsed');
    const show = (isMobileScreen() && sbOpen) || (isNarrowScreen() && rpOpen);
    bd.classList.toggle('open', show);
  }

  window.closeMobileDrawers = function () {
    if (isMobileScreen()) toggleLeftSidebar(false, true);
    if (isNarrowScreen()) toggleRightPanel(false, true);
  };

  // --- Left Sidebar Collapse / Expand (Ctrl + B) ---
  window.toggleLeftSidebar = function (force, silent) {
    const currentlyOpen = !document.body.classList.contains('sb-collapsed');
    const nextOpen = typeof force === 'boolean' ? force : !currentlyOpen;
    document.body.classList.toggle('sb-collapsed', !nextOpen);
    if (!isMobileScreen()) {
      safeLocalSet(SB_OPEN_KEY, nextOpen ? '1' : '0');
    }
    const topBtn = document.getElementById('btnToggleLeftSidebar');
    if (topBtn) topBtn.classList.toggle('active', nextOpen);
    updateBackdrop();
    if (!silent) {
      // Smoothly notify CodeMirror / charts if visible
      try { window.dispatchEvent(new Event('resize')); } catch (_e) {}
    }
  };

  // --- Right Secondary Side Bar (Alt + R) + 3 Tabs ---
  window.toggleRightPanel = function (force, skipSave) {
    const currentlyOpen = !document.body.classList.contains('rp-collapsed');
    const nextOpen = typeof force === 'boolean' ? force : !currentlyOpen;
    document.body.classList.toggle('rp-collapsed', !nextOpen);
    if (!skipSave && !isNarrowScreen()) {
      safeLocalSet(RP_PREF_KEY, nextOpen ? 'open' : 'closed');
    }
    const btn = document.getElementById('btnToggleRightPanel');
    if (btn) btn.classList.toggle('active', nextOpen);
    updateBackdrop();
    try { window.dispatchEvent(new Event('resize')); } catch (_e) {}
  };

  window.openRightPanelTab = function (tabKey, ensureOpen) {
    activeRightTab = (tabKey === 'copilot' || tabKey === 'quick') ? tabKey : 'progress';
    document.querySelectorAll('#rightPanel .rp-tab').forEach((t) => {
      t.classList.toggle('active', t.dataset.rptab === activeRightTab);
    });
    document.querySelectorAll('#rightPanel .rp-pane').forEach((p) => {
      p.classList.toggle('active', p.id === 'rpPane_' + activeRightTab);
    });
    if (ensureOpen) {
      toggleRightPanel(true, false);
    }
    if (activeRightTab === 'copilot') {
      const box = document.getElementById('chatMessages');
      if (box && !box.children.length && typeof initChatGreeting === 'function') initChatGreeting();
    }
    if (activeRightTab === 'quick') {
      loadQuickPanelNote();
    }
  };

  // --- Activity Bar Workspace Selector ---
  window.selectActivityWorkspace = function (wsKey, skipNavigate) {
    if (!WORKSPACES[wsKey]) return;
    const changed = activeWorkspace !== wsKey;
    activeWorkspace = wsKey;

    document.querySelectorAll('#activityBar .ab-btn[data-ws]').forEach((b) => {
      b.classList.toggle('active', b.dataset.ws === wsKey);
    });
    renderWorkspaceSidebar();

    // Open sidebar if collapsed when user clicks an Activity Bar icon
    if (!skipNavigate && document.body.classList.contains('sb-collapsed')) {
      toggleLeftSidebar(true, true);
    }

    // Navigate to default primary view of that workspace when switching via icon click
    if (!skipNavigate && changed) {
      if (wsKey === 'roadmap') switchView('catalog');
      else if (wsKey === 'ide') switchView('code');
      else if (wsKey === 'study') { switchView('practice'); if (typeof switchPracticeSubtab === 'function') switchPracticeSubtab('cheat'); }
      else if (wsKey === 'ai') { switchView('prompt'); openRightPanelTab('copilot', !isNarrowScreen()); }
      else if (wsKey === 'workspace') { switchView('study'); if (typeof switchStudySubtab === 'function') switchStudySubtab('focus'); }
    }
  };

  function renderWorkspaceSidebar() {
    const ws = WORKSPACES[activeWorkspace] || WORKSPACES.roadmap;
    const titleEl = document.getElementById('sbWorkspaceTitle');
    const navEl = document.getElementById('sbDynamicNav');
    const stSec = document.getElementById('sbStatusSection');
    const srcSec = document.getElementById('sbSourceLinks');
    if (titleEl) titleEl.textContent = ws.title;
    if (stSec) stSec.style.display = ws.showStatus ? 'block' : 'none';
    if (srcSec) srcSec.style.display = ws.showSources ? 'block' : 'none';
    if (!navEl) return;

    navEl.innerHTML = ws.groups.map((grp) => (
      '<div class="sb-section">' +
        '<div class="sb-group-label">' + esc(grp.label) + '</div>' +
        '<div class="sb-link-list">' +
          grp.items.map((it) => (
            '<button type="button" class="nav-btn' + (activeNavItemKey === it.key ? ' active' : '') + '" data-wsitem="' + esc(it.key) + '" onclick="runWorkspaceItem(\'' + esc(activeWorkspace) + '\',\'' + esc(it.key) + '\')">' +
              '<span class="nav-left"><span class="nav-dot"></span>' + esc(it.label) + '</span>' +
            '</button>'
          )).join('') +
        '</div>' +
      '</div>'
    )).join('');
  }

  window.runWorkspaceItem = function (wsKey, itemKey) {
    const ws = WORKSPACES[wsKey];
    if (!ws) return;
    let found = null;
    ws.groups.forEach((g) => {
      g.items.forEach((it) => { if (it.key === itemKey) found = it; });
    });
    if (!found) return;
    activeNavItemKey = itemKey;
    updateBreadcrumb(ws.title, found.label);
    renderWorkspaceSidebar();
    if (isMobileScreen()) toggleLeftSidebar(false, true);
    try { found.run(); } catch (e) { reportRuntimeError('workspaceItem', e); }
  };

  function updateBreadcrumb(wsLabel, viewLabel) {
    const wsEl = document.getElementById('bcWorkspace');
    const vwEl = document.getElementById('bcView');
    if (wsEl && wsLabel) wsEl.textContent = wsLabel;
    if (vwEl && viewLabel) vwEl.textContent = viewLabel;
  }

  // --- Contextual Hero Banner Collapse Toggle ---
  window.toggleHeroBanner = function (minimize) {
    const zone = document.getElementById('catalogHeroZone');
    if (!zone) return;
    const next = typeof minimize === 'boolean' ? minimize : !zone.classList.contains('hero-minimized');
    zone.classList.toggle('hero-minimized', next);
    safeLocalSet(HERO_MIN_KEY, next ? '1' : '0');
  };

  // --- Unified Settings Modal ---
  window.openSettingsModal = function () {
    if (typeof applyTypography === 'function') {
      try { applyTypography(); } catch (_e) {}
    }
    const bd = document.getElementById('settingsModalBackdrop');
    if (bd) bd.classList.add('open');
  };
  window.closeSettingsModal = function () {
    const bd = document.getElementById('settingsModalBackdrop');
    if (bd) bd.classList.remove('open');
  };

  // --- Right Panel Quick Tab: Week Sticky Note synced with Stage 1B ---
  function readAllNotes() {
    try { return JSON.parse(safeLocalGet(NOTE_KEY, '{}') || '{}') || {}; } catch (_e) { return {}; }
  }
  function populateQuickNoteWeeks() {
    const sel = document.getElementById('rpQuickNoteWeek');
    if (!sel) return;
    const prev = sel.value || '01';
    const weeks = getActiveWeeks();
    sel.innerHTML = weeks.map((w) => '<option value="' + esc(w.num) + '">Week ' + esc(w.num) + ' — ' + esc(w.title) + '</option>').join('');
    sel.value = weeks.some((w) => w.num === prev) ? prev : (weeks[0] ? weeks[0].num : '01');
  }

  window.loadQuickPanelNote = function () {
    const sel = document.getElementById('rpQuickNoteWeek');
    const ta = document.getElementById('rpQuickNoteArea');
    const lbl = document.getElementById('rpQuickNoteSaved');
    if (!sel || !ta) return;
    if (!sel.options.length) populateQuickNoteWeeks();
    const map = readAllNotes();
    ta.value = map[sel.value] || '';
    if (lbl) lbl.textContent = ta.value ? 'Đã lưu' : 'Trống';
  };

  window.onQuickPanelNoteInput = function () {
    const sel = document.getElementById('rpQuickNoteWeek');
    const ta = document.getElementById('rpQuickNoteArea');
    const lbl = document.getElementById('rpQuickNoteSaved');
    if (!sel || !ta) return;
    if (lbl) lbl.textContent = 'Đang lưu...';
    clearTimeout(quickNoteTimer);
    quickNoteTimer = setTimeout(() => {
      const map = readAllNotes();
      const val = ta.value.trim();
      if (val) map[sel.value] = val; else delete map[sel.value];
      safeLocalSet(NOTE_KEY, JSON.stringify(map));
      if (lbl) lbl.textContent = val ? 'Đã lưu ✓' : 'Đã xóa';
      if (typeof renderGrid === 'function') renderGrid();
    }, 450);
  };

  // --- Dock Stage 1B Mini Pomodoro & Mini Deadline into Right Panel "Nhanh" Tab ---
  function dockQuickWidgets() {
    const pomoCard = document.getElementById('miniPomoCard');
    const dlCard = document.getElementById('miniDlCard');
    const pomoSlot = document.getElementById('rpQuickPomoSlot');
    const dlSlot = document.getElementById('rpQuickDlSlot');
    if (pomoCard && pomoSlot && pomoCard.parentNode !== pomoSlot) pomoSlot.appendChild(pomoCard);
    if (dlCard && dlSlot && dlCard.parentNode !== dlSlot) dlSlot.appendChild(dlCard);
  }

  // --- Boot Workspace Shell ---
  function mountWorkspaceShell() {
    document.body.dataset.view = 'catalog';

    // Restore Hero minimized preference
    if (safeLocalGet(HERO_MIN_KEY, '0') === '1') {
      const zone = document.getElementById('catalogHeroZone');
      if (zone) zone.classList.add('hero-minimized');
    }

    // Restore Left Sidebar state (mobile defaults collapsed; desktop remembers preference)
    const savedSb = safeLocalGet(SB_OPEN_KEY, '1');
    const initSbOpen = isMobileScreen() ? false : (savedSb !== '0');
    toggleLeftSidebar(initSbOpen, true);

    // Smart Right Panel default: open on catalog at >= 1366px (unless manually closed), collapsed on < 1366px
    const savedRp = safeLocalGet(RP_PREF_KEY, '');
    const initRpOpen = isNarrowScreen() ? false : (savedRp !== 'closed');
    toggleRightPanel(initRpOpen, true);

    renderWorkspaceSidebar();
    populateQuickNoteWeeks();
    loadQuickPanelNote();
    dockQuickWidgets();

    // Update Mini Sound badge in Right Panel when sound buttons clicked
    const origPlay = window.playAmbientSound;
    if (typeof origPlay === 'function') {
      window.playAmbientSound = function (type) {
        origPlay(type);
        const lbl = document.getElementById('rpSoundLbl');
        const map = { white: 'White Noise', pink: 'Pink Noise', rain: 'Tiếng mưa', off: 'Tắt' };
        if (lbl) lbl.textContent = map[type] || 'Tắt';
      };
    }

    // Keyboard shortcuts: Ctrl + B (Left Sidebar), Alt + R (Right Panel)
    document.addEventListener('keydown', function (e) {
      if ((e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey && e.key.toLowerCase() === 'b') {
        e.preventDefault();
        toggleLeftSidebar();
      } else if (e.altKey && !e.ctrlKey && e.key.toLowerCase() === 'r') {
        e.preventDefault();
        toggleRightPanel();
      }
    });

    // Keep drawers & backdrop sane on viewport resize
    window.addEventListener('resize', function () {
      updateBackdrop();
    });

    // Enhance Shortcuts Modal with new workspace shortcuts
    const kbdGrid = document.querySelector('#shortcutsBackdrop .kbd-grid');
    if (kbdGrid && !document.getElementById('kbdCtrlB')) {
      kbdGrid.insertAdjacentHTML('afterbegin',
        '<div class="kbd-row" id="kbdCtrlB"><span>Thu gọn / Mở rộng Sidebar trái</span><span class="kbd-keys"><span class="kbd-cap">Ctrl</span>+<span class="kbd-cap">B</span></span></div>' +
        '<div class="kbd-row"><span>Đóng / Mở Panel phải &amp; AI Copilot</span><span class="kbd-keys"><span class="kbd-cap">Alt</span>+<span class="kbd-cap">R</span></span></div>'
      );
    }
  }

  // React to every view switch (from Sidebar, Ctrl+K, Hero CTA, Card buttons, etc.)
  PYJ.on('viewSwitched', function (ev) {
    const name = (ev && ev.name) || 'catalog';
    document.body.dataset.view = name;
    const meta = VIEW_META[name];
    if (meta) {
      activeWorkspace = meta.ws;
      activeNavItemKey = meta.key;
      selectActivityWorkspace(meta.ws, true);
      updateBreadcrumb((WORKSPACES[meta.ws] && WORKSPACES[meta.ws].title) || 'Lộ trình', meta.label);
    }

    // Auto-collapse Right Panel on Code Studio so IDE gets full width; restore on Catalog if preferred
    if (name === 'code') {
      toggleRightPanel(false, true);
    } else if (name === 'catalog' && !isNarrowScreen() && safeLocalGet(RP_PREF_KEY, '') !== 'closed') {
      toggleRightPanel(true, true);
    }
  });

  PYJ.on('dataLoaded', function () {
    populateQuickNoteWeeks();
    loadQuickPanelNote();
  });

  PYJ.on('afterBoot', function () {
    mountWorkspaceShell();
    // Ensure Stage 1B widgets mounted before/after are docked cleanly
    setTimeout(dockQuickWidgets, 60);
  });

  PYJ.cmdProviders.push(function () {
    return [
      { title: 'Thu gọn / Mở rộng Sidebar trái (Ctrl + B)', tag: 'UI', run: () => toggleLeftSidebar() },
      { title: 'Mở / Đóng Panel phải — Tiến độ, AI Copilot & Nhanh (Alt + R)', tag: 'UI', run: () => toggleRightPanel() },
      { title: 'Mở thẳng AI Copilot ở Panel phải', tag: 'AI', run: () => openRightPanelTab('copilot', true) },
      { title: 'Mở tab Nhanh (Pomodoro · Ghi chú · Âm thanh tập trung)', tag: 'QUICK', run: () => openRightPanelTab('quick', true) },
      { title: 'Mở Cài đặt hiển thị (26+ Theme, Custom, Auto Theme, Cỡ chữ, VI/EN)', tag: 'SET', run: () => openSettingsModal() },
      { title: 'Thu gọn / Hiện lại Banner giới thiệu Danh mục tuần', tag: 'UI', run: () => toggleHeroBanner() }
    ];
  });
})();
