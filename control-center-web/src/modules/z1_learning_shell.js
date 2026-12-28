// =============================================================================
// FRIENDLY LEARNING HUB CONTROLLER — CANVA + STUDY4 + PARROTO + YOUTUBE + PINTEREST
// =============================================================================
(function () {
  const SB_OPEN_KEY = 'pyj_learn_sb_open';
  const HERO_MIN_KEY = 'pyj_ws_hero_min';
  const NOTE_KEY = 'pyj_m1b_notes';
  const PIN_KEY = 'pyj_m1b_pins';

  let activeChip = 'all';
  let activeDetailWeek = '01';
  let activeDetailTab = 'overview';
  let detailNoteTimer = null;
  let quickNoteTimer = null;
  let continueWeekNum = '15';

  function isSmallScreen() {
    return (window.innerWidth || 1440) <= 1080;
  }
  function isPhoneScreen() {
    return (window.innerWidth || 1440) <= 640;
  }
  function isMediumScreen() {
    return (window.innerWidth || 1440) <= 1260;
  }

  function updateBackdrop() {
    const bd = document.getElementById('wsDrawerBackdrop');
    if (!bd) return;
    const sbOpen = !document.body.classList.contains('sb-collapsed');
    const rpOpen = !document.body.classList.contains('rp-collapsed');
    bd.classList.toggle('open', (isPhoneScreen() && sbOpen) || (isMediumScreen() && rpOpen));
  }

  window.closeMobileDrawers = function () {
    if (isPhoneScreen()) toggleLeftSidebar(false, true);
    if (isMediumScreen()) toggleRightPanel(false, true);
    toggleCatalogFilterPopover(false);
    closeCardActionMenu();
  };

  // --- Friendly Canva/Azota Left Sidebar (232px ↔ 68px Icon Rail, Ctrl + B) ---
  window.toggleLeftSidebar = function (force, silent) {
    const openNow = !document.body.classList.contains('sb-collapsed');
    const nextOpen = typeof force === 'boolean' ? force : !openNow;
    document.body.classList.toggle('sb-collapsed', !nextOpen);
    if (!isSmallScreen()) {
      safeLocalSet(SB_OPEN_KEY, nextOpen ? '1' : '0');
    }
    const btn = document.getElementById('btnToggleLeftSidebar');
    if (btn) btn.classList.toggle('active', nextOpen);
    updateBackdrop();
    if (!silent) {
      try { window.dispatchEvent(new Event('resize')); } catch (_e) {}
    }
  };

  window.openCorePracticeHub = function () {
    switchView('practice');
    if (typeof window.switchCleanPracticeTab === 'function') {
      window.switchCleanPracticeTab('exam_hub');
    } else if (typeof switchPracticeSubtab === 'function') {
      switchPracticeSubtab('cheat');
    }
  };

  window.openCoreAiHub = function () {
    toggleRightPanel(false);
    switchView('prompt');
    if (typeof window.switchAiHubMode === 'function') window.switchAiHubMode('chat');
  };

  // --- Single Smart Search Input (Top Bar) ---
  window.onSmartSearchInput = function () {
    if (document.body.dataset.view !== 'catalog') {
      switchView('catalog');
    }
    if (typeof renderGrid === 'function') renderGrid();
  };

  // --- Right Panel (Gia sư AI · Tiến độ · Nhanh — mặc định ẨN để trang thoáng) ---
  window.toggleRightPanel = function (force) {
    const openNow = !document.body.classList.contains('rp-collapsed');
    const nextOpen = typeof force === 'boolean' ? force : !openNow;
    document.body.classList.toggle('rp-collapsed', !nextOpen);
    const btn = document.getElementById('btnToggleRightPanel');
    if (btn) btn.classList.toggle('active', nextOpen);
    updateBackdrop();
    try { window.dispatchEvent(new Event('resize')); } catch (_e) {}
  };

  window.toggleAiTutorPanel = function () {
    // Nếu đang ở màn Gia sư AI (Chat-First) thì KHÔNG mở trùng panel AI thứ 2 bên phải
    if (document.body.dataset.view === 'prompt') {
      toggleRightPanel(false);
      if (typeof window.switchAiHubMode === 'function') window.switchAiHubMode('chat');
      const inp = document.getElementById('chatInput');
      if (inp) inp.focus();
      return;
    }
    if (typeof window.mountChatWindowInSlot === 'function') window.mountChatWindowInSlot('right');
    const openNow = !document.body.classList.contains('rp-collapsed');
    const copilotActive = document.getElementById('rpPane_copilot') && document.getElementById('rpPane_copilot').classList.contains('active');
    if (openNow && copilotActive) {
      toggleRightPanel(false);
    } else {
      openRightPanelTab('copilot', true);
    }
  };

  window.openRightPanelTab = function (tabKey, ensureOpen) {
    const key = (tabKey === 'copilot' || tabKey === 'quick') ? tabKey : 'progress';
    // Nếu đang ở tab Gia sư AI và gọi mở copilot thì đưa về khung Chat-First chính thay vì nhân đôi
    if (key === 'copilot' && document.body.dataset.view === 'prompt') {
      toggleRightPanel(false);
      if (typeof window.switchAiHubMode === 'function') window.switchAiHubMode('chat');
      setTimeout(() => { const inp = document.getElementById('chatInput'); if (inp) inp.focus(); }, 90);
      return;
    }
    if (key === 'copilot' && typeof window.mountChatWindowInSlot === 'function') {
      window.mountChatWindowInSlot('right');
    }
    document.querySelectorAll('#rightPanel .rp-tab').forEach((t) => {
      t.classList.toggle('active', t.dataset.rptab === key);
    });
    document.querySelectorAll('#rightPanel .rp-pane').forEach((p) => {
      p.classList.toggle('active', p.id === 'rpPane_' + key);
    });
    if (ensureOpen) toggleRightPanel(true);
    if (key === 'copilot') {
      const box = document.getElementById('chatMessages');
      if (box && !box.children.length && typeof initChatGreeting === 'function') initChatGreeting();
      setTimeout(() => { const inp = document.getElementById('chatInput'); if (inp) inp.focus(); }, 100);
    }
    if (key === 'quick') loadQuickPanelNote();
  };

  // --- Study4 / Parroto "Tiếp tục hành trình" Card ---
  window.updateContinueStudyCard = function (data) {
    const weeks = (data && Array.isArray(data.weeks) && data.weeks.length) ? data.weeks : getActiveWeeks();
    const total = weeks.length || 15;
    const done = weeks.filter((w) => w.status === 'Hoàn thành').length;
    const pct = total ? Math.round((done / total) * 100) : 0;
    const nextWk = weeks.find((w) => w.status !== 'Hoàn thành') || weeks[weeks.length - 1];
    continueWeekNum = nextWk ? nextWk.num : '15';

    const titleEl = document.getElementById('continueWeekTitle');
    const fillEl = document.getElementById('continueProgFill');
    const progEl = document.getElementById('continueProgText');
    const miniEl = document.getElementById('continueMiniProg');
    const syncEl = document.getElementById('continueSyncMeta');

    if (titleEl && nextWk) {
      titleEl.textContent = 'Tuần ' + nextWk.num + ': ' + nextWk.title;
    }
    if (fillEl) fillEl.style.width = pct + '%';
    if (progEl) progEl.textContent = done + ' / ' + total + ' tuần (' + pct + '%)';
    if (miniEl) miniEl.textContent = done + '/' + total + ' tuần (' + pct + '%)';
    if (syncEl && data && data.checkedAt) {
      syncEl.textContent = 'Đồng bộ Drive: ' + data.checkedAt;
    }
  };

  window.openContinueLesson = function () {
    openWeekDetailDrawer(continueWeekNum);
  };
  window.openContinueQuiz = function () {
    openQuizModal(continueWeekNum);
  };

  window.toggleHeroBanner = function (minimize) {
    const zone = document.getElementById('catalogHeroZone');
    if (!zone) return;
    const next = typeof minimize === 'boolean' ? minimize : !zone.classList.contains('hero-minimized');
    zone.classList.toggle('hero-minimized', next);
    safeLocalSet(HERO_MIN_KEY, next ? '1' : '0');
  };

  // --- Single YouTube Horizontal Chip Strip + Filter Popover ---
  const CHIP_TO_PHASE = {
    phase1: 'Giai đoạn 1 · Nền tảng',
    phase2: 'Giai đoạn 2 · Cấu trúc dữ liệu',
    phase3: 'Giai đoạn 3 · Dữ liệu & Hệ thống',
    phase4: 'Giai đoạn 4 · Kiến trúc & OOP'
  };

  function setHiddenPinFilter(wantPinned) {
    const mfPin = document.getElementById('mfPinBtn');
    const currentlyActive = mfPin ? mfPin.classList.contains('active') : false;
    if (currentlyActive !== wantPinned && typeof toggleMultiFilter === 'function') {
      toggleMultiFilter('pinnedOnly');
    }
  }

  window.applyQuickChip = function (chipKey) {
    activeChip = chipKey || 'all';
    document.querySelectorAll('#ytChipBar .yt-chip[data-chip]').forEach((b) => {
      b.classList.toggle('active', b.dataset.chip === activeChip);
    });

    const phaseSel = document.getElementById('phaseSelect');
    const doneChk = document.getElementById('cfpDoneOnly');
    if (doneChk) doneChk.checked = false;

    if (CHIP_TO_PHASE[activeChip]) {
      if (phaseSel) phaseSel.value = CHIP_TO_PHASE[activeChip];
      statusFilter = 'all';
      setHiddenPinFilter(false);
    } else if (activeChip === 'unfinished') {
      if (phaseSel) phaseSel.value = 'all';
      statusFilter = 'other';
      setHiddenPinFilter(false);
    } else if (activeChip === 'pinned') {
      if (phaseSel) phaseSel.value = 'all';
      statusFilter = 'all';
      setHiddenPinFilter(true);
    } else {
      if (phaseSel) phaseSel.value = 'all';
      statusFilter = 'all';
      setHiddenPinFilter(false);
    }
    if (typeof renderGrid === 'function') renderGrid();
  };

  window.toggleCatalogFilterPopover = function (force) {
    const pop = document.getElementById('catalogFilterPopover');
    if (!pop) return;
    const next = typeof force === 'boolean' ? force : !pop.classList.contains('open');
    pop.classList.toggle('open', next);
  };

  window.onPopoverSortChange = function (val) {
    if (typeof setMultiSort === 'function') setMultiSort(val);
    updateFilterTriggerBadge();
  };

  window.onPopoverExtraFilter = function () {
    const doneChk = document.getElementById('cfpDoneOnly');
    const noteChk = document.getElementById('cfpHasNote');
    const recChk = document.getElementById('cfpRecent7d');
    if (doneChk) {
      statusFilter = doneChk.checked ? 'done' : (activeChip === 'unfinished' ? 'other' : 'all');
    }
    const mfNote = document.getElementById('mfNoteBtn');
    if (noteChk && mfNote && mfNote.classList.contains('active') !== noteChk.checked && typeof toggleMultiFilter === 'function') {
      toggleMultiFilter('hasNoteOnly');
    }
    const mfRec = document.getElementById('mfRecentBtn');
    if (recChk && mfRec && mfRec.classList.contains('active') !== recChk.checked && typeof toggleMultiFilter === 'function') {
      toggleMultiFilter('recent7dOnly');
    }
    updateFilterTriggerBadge();
    if (typeof renderGrid === 'function') renderGrid();
  };

  function updateFilterTriggerBadge() {
    const trig = document.getElementById('btnFilterPopover');
    if (!trig) return;
    const sortVal = document.getElementById('cfpSortSelect') ? document.getElementById('cfpSortSelect').value : 'week-asc';
    const anyOn = sortVal !== 'week-asc' ||
      (document.getElementById('cfpDoneOnly') && document.getElementById('cfpDoneOnly').checked) ||
      (document.getElementById('cfpHasNote') && document.getElementById('cfpHasNote').checked) ||
      (document.getElementById('cfpRecent7d') && document.getElementById('cfpRecent7d').checked);
    trig.classList.toggle('has-extra', Boolean(anyOn));
  }

  window.resetAllCatalogFilters = function () {
    const srch = document.getElementById('searchInput');
    if (srch) srch.value = '';
    const sortSel = document.getElementById('cfpSortSelect');
    if (sortSel) sortSel.value = 'week-asc';
    if (typeof setMultiSort === 'function') setMultiSort('week-asc');
    ['cfpDoneOnly', 'cfpHasNote', 'cfpRecent7d'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.checked = false;
    });
    onPopoverExtraFilter();
    applyQuickChip('all');
    toggleCatalogFilterPopover(false);
  };

  // --- 3-Dot Kebab Menu on Clean Week Cards ---
  window.openCardActionMenu = function (ev, weekNum) {
    if (ev) { ev.stopPropagation(); ev.preventDefault(); }
    const menu = document.getElementById('cardKebabMenu');
    if (!menu) return;
    const pad = String(weekNum || '01').padStart(2, '0');
    const w = getActiveWeeks().find((x) => x.num === pad) || {};
    const driveUrl = (w.links && w.links.folder) ? w.links.folder : 'https://github.com/BariOxit1999/du-an-python-2026';

    menu.innerHTML =
      '<a class="kebab-item" href="' + esc(driveUrl) + '" target="_blank" rel="noopener" onclick="closeCardActionMenu()">📂 Mở thư mục Drive ↗</a>' +
      '<button type="button" class="kebab-item" onclick="closeCardActionMenu(); openDocReaderModal(\'' + esc(pad) + '\')">📖 Đọc nhanh README</button>' +
      '<button type="button" class="kebab-item" onclick="closeCardActionMenu(); openWeekDetailDrawer(\'' + esc(pad) + '\', \'notes\')">📝 Ghi chú tuần này</button>' +
      '<button type="button" class="kebab-item" onclick="closeCardActionMenu(); openQrModal(\'' + esc(driveUrl) + '\', \'QR Tuần ' + esc(pad) + '\')">📱 Mã QR chia sẻ</button>' +
      '<button type="button" class="kebab-item" onclick="closeCardActionMenu(); downloadWeekZip(\'' + esc(pad) + '\')">📦 Tải trọn bộ ZIP</button>';

    menu.classList.add('open');
    const rect = ev && ev.currentTarget ? ev.currentTarget.getBoundingClientRect() : { right: 260, bottom: 180 };
    const mw = 210;
    const mh = 215;
    const left = Math.max(10, Math.min((window.innerWidth || 1200) - mw - 10, rect.right - mw));
    const top = Math.max(60, Math.min((window.innerHeight || 800) - mh - 10, rect.bottom + 6));
    menu.style.left = left + 'px';
    menu.style.top = top + 'px';
  };

  window.closeCardActionMenu = function () {
    const menu = document.getElementById('cardKebabMenu');
    if (menu) menu.classList.remove('open');
  };

  // --- Lesson Detail Drawer / Modal (4 Clean Study4/Parroto Tabs) ---
  function readNotesMap() {
    try { return JSON.parse(safeLocalGet(NOTE_KEY, '{}') || '{}') || {}; } catch (_e) { return {}; }
  }
  function readPinsMap() {
    try { return JSON.parse(safeLocalGet(PIN_KEY, '{}') || '{}') || {}; } catch (_e) { return {}; }
  }

  window.openWeekDetailDrawer = function (weekNum, initialTab) {
    activeDetailWeek = String(weekNum || '01').padStart(2, '0');
    activeDetailTab = initialTab || 'overview';
    if (typeof window.trackPageViewOnce === 'function') window.trackPageViewOnce('week-' + activeDetailWeek);

    const w = getActiveWeeks().find((x) => x.num === activeDetailWeek) || getActiveWeeks()[0];
    if (!w) return;
    const badge = document.getElementById('ldWeekBadge');
    const title = document.getElementById('ldTitle');
    const pinBtn = document.getElementById('ldPinBtn');
    if (badge) badge.textContent = 'Tuần ' + w.num + ' · ' + w.phase + ' · ' + w.status;
    if (title) title.textContent = w.title;
    const pinned = Boolean(readPinsMap()[w.num]);
    if (pinBtn) {
      pinBtn.textContent = pinned ? '★' : '☆';
      pinBtn.title = pinned ? 'Bỏ ghim tuần này' : 'Ghim bài học yêu thích';
    }

    const bd = document.getElementById('weekDetailBackdrop');
    if (bd) bd.classList.add('open');
    switchLessonDetailTab(activeDetailTab);
  };

  window.closeWeekDetailDrawer = function () {
    const bd = document.getElementById('weekDetailBackdrop');
    if (bd) bd.classList.remove('open');
  };

  window.togglePinFromDetail = function () {
    if (typeof togglePinWeek === 'function') togglePinWeek(activeDetailWeek);
    const pinBtn = document.getElementById('ldPinBtn');
    const pinned = Boolean(readPinsMap()[activeDetailWeek]);
    if (pinBtn) pinBtn.textContent = pinned ? '★' : '☆';
  };

  window.switchLessonDetailTab = function (tabKey) {
    activeDetailTab = tabKey || 'overview';
    document.querySelectorAll('#weekDetailBackdrop .ld-tab').forEach((b) => {
      b.classList.toggle('active', b.dataset.ldtab === activeDetailTab);
    });
    renderLessonDetailBody();
  };

  function renderLessonDetailBody() {
    const body = document.getElementById('ldBodyArea');
    if (!body) return;
    const w = getActiveWeeks().find((x) => x.num === activeDetailWeek);
    if (!w) return;
    const links = w.links || {};
    const folderUrl = links.folder || 'https://github.com/BariOxit1999/du-an-python-2026';

    if (activeDetailTab === 'overview') {
      const w09LabTile = (w.num === '09' || w.num === '15')
        ? '<button type="button" class="ld-tile ld-tile-lab" onclick="openW09CommerceLab(\'catalog\')"><strong>🧪 Phòng Lab 13 đề tài Commerce &amp; Marketing</strong><small>Phụ lục C01–C06 &amp; M01–M07 · Code mẫu Python Pyodide · Sandbox công thức &amp; Lộ trình W09→W15</small></button>'
        : '';
      const linkCards = [
        w09LabTile,
        '<a class="ld-tile" href="' + esc(folderUrl) + '" target="_blank" rel="noopener"><strong>📂 Mở thư mục Google Drive ↗</strong><small>Xem toàn bộ tệp gốc của Tuần ' + esc(w.num) + '</small></a>',
        '<button type="button" class="ld-tile" onclick="closeWeekDetailDrawer(); openDocReaderModal(\'' + esc(w.num) + '\')"><strong>📖 Đọc nhanh README / Tài liệu</strong><small>Xem trực tiếp Markdown &amp; PDF ngay trong trang</small></button>',
        links.exercises ? '<a class="ld-tile" href="' + esc(links.exercises) + '" target="_blank" rel="noopener"><strong>✏ Thư mục Bài tập (Exercises) ↗</strong><small>Mở danh sách bài tập thực hành</small></a>' : '',
        links.practice ? '<a class="ld-tile" href="' + esc(links.practice) + '" target="_blank" rel="noopener"><strong>🎯 Thực hành (Practice) ↗</strong><small>Bài luyện tập mở rộng</small></a>' : '',
        links.checks ? '<a class="ld-tile" href="' + esc(links.checks) + '" target="_blank" rel="noopener"><strong>✅ Bộ kiểm thử (Checks / Pytest) ↗</strong><small>Đối chiếu tiêu chí tự chấm điểm</small></a>' : ''
      ].filter(Boolean).join('');

      body.innerHTML =
        '<div class="info-list" style="margin-bottom:14px">' +
          '<div class="info-row"><strong>Tóm tắt nội dung &amp; kết quả</strong><span>' + esc(w.note) + '</span></div>' +
          '<div class="info-row"><strong>Luồng học tập &amp; kiểm chứng</strong><span style="font-family:var(--mono);font-size:0.79rem">' + esc(w.flow) + '</span></div>' +
          '<div class="info-row"><strong>Cập nhật gần nhất trên Drive</strong><span>' + esc(w.updatedAt) + '</span></div>' +
        '</div>' +
        '<div class="ld-action-grid">' + linkCards + '</div>';
      return;
    }

    if (activeDetailTab === 'notes') {
      const savedText = readNotesMap()[w.num] || '';
      body.innerHTML =
        '<div class="form-field">' +
          '<label for="ldNoteTextarea" style="display:flex;justify-content:space-between"><span>Ghi chú cá nhân cho Tuần ' + esc(w.num) + '</span><span id="ldNoteStatus" style="color:var(--primary)">Tự động lưu</span></label>' +
          '<textarea id="ldNoteTextarea" rows="8" style="min-height:190px;font-family:inherit;font-size:0.88rem" placeholder="Ghi lại ý trọng tâm, lỗi hay gặp hoặc câu hỏi muốn hỏi thầy..." oninput="onLessonDetailNoteInput()">' + esc(savedText) + '</textarea>' +
        '</div>' +
        '<div class="btn-bar" style="margin-top:10px">' +
          '<button type="button" class="btn" onclick="clearLessonDetailNote()">Xóa ghi chú tuần này</button>' +
        '</div>';
      return;
    }

    if (activeDetailTab === 'practice') {
      const w09LabPracticeTile = (w.num === '09' || w.num === '15')
        ? '<button type="button" class="ld-tile ld-tile-lab" onclick="openW09CommerceLab(\'catalog\')"><strong>🧪 Phòng Lab 13 đề tài Commerce &amp; Marketing</strong><small>Chọn đề tài C01–C06 / M01–M07, nạp code mẫu Python &amp; thử Sandbox công thức offline</small></button>'
        : '';
      body.innerHTML =
        '<div class="ld-action-grid">' +
          w09LabPracticeTile +
          '<button type="button" class="ld-tile" onclick="closeWeekDetailDrawer(); openCodeForWeek(\'' + esc(w.num) + '\')"><strong>▶ Mở trong Thực hành Code</strong><small>Chạy Python 3 ngay trên trình duyệt &amp; đọc/lưu file Tuần ' + esc(w.num) + '</small></button>' +
          '<button type="button" class="ld-tile" onclick="closeWeekDetailDrawer(); openQuizModal(\'' + esc(w.num) + '\')"><strong>✓ Làm Trắc nghiệm Tuần ' + esc(w.num) + '</strong><small>Chọn 3–10 câu hỏi (AI Gemini hoặc Offline), chấm điểm thang 10</small></button>' +
          '<button type="button" class="ld-tile" onclick="askAiAboutDetailWeek()"><strong>✦ Hỏi Gia sư AI về tuần này</strong><small>Mở ngay AI Copilot với ngữ cảnh Tuần ' + esc(w.num) + '</small></button>' +
          '<button type="button" class="ld-tile" onclick="closeWeekDetailDrawer(); openPromptForWeek(\'' + esc(w.num) + '\')"><strong>📋 Tạo Prompt hỏi AI (Copy 1 chạm)</strong><small>Tự gắn ngữ cảnh Tuần ' + esc(w.num) + ' để dán sang Gemini / ChatGPT</small></button>' +
        '</div>';
      return;
    }

    // Tab 4: Extras (ZIP, QR, Pin, + Community only when enabled)
    const commOn = typeof window.isFeatureEnabled === 'function' && window.isFeatureEnabled('community');
    const commSection = commOn && typeof window.renderWeekCommunityStrip === 'function'
      ? ('<div class="info-row" style="margin-top:12px"><strong>Cộng đồng · Đánh giá &amp; Bình luận Tuần ' + esc(w.num) + '</strong><div style="margin-top:6px">' + window.renderWeekCommunityStrip(w.num) + '</div></div>')
      : '<div class="info-row" style="margin-top:12px"><strong>Đánh giá &amp; Bình luận cộng đồng đang ẩn (Chế độ Gọn nhẹ)</strong><div class="btn-bar" style="margin-top:6px"><button type="button" class="btn" onclick="closeWeekDetailDrawer(); openFeatureCustomizer();">🧩 Bật tiện ích Cộng đồng</button></div></div>';

    body.innerHTML =
      '<div class="ld-action-grid">' +
        '<button type="button" class="ld-tile" onclick="downloadWeekZip(\'' + esc(w.num) + '\')"><strong>📦 Tải trọn bộ bài tập (.zip)</strong><small>Nén toàn bộ file văn bản/code của Tuần ' + esc(w.num) + '</small></button>' +
        '<button type="button" class="ld-tile" onclick="openQrModal(\'' + esc(folderUrl) + '\', \'QR Tuần ' + esc(w.num) + '\')"><strong>📱 Tạo mã QR chia sẻ</strong><small>Sinh mã QR tải ảnh PNG cho thư mục Tuần ' + esc(w.num) + '</small></button>' +
        '<button type="button" class="ld-tile" onclick="togglePinFromDetail()"><strong>★ Ghim / Bỏ ghim bài học</strong><small>Đưa Tuần ' + esc(w.num) + ' lên đầu danh sách</small></button>' +
      '</div>' + commSection;
  }

  window.askAiAboutDetailWeek = function () {
    const sel = document.getElementById('chatWeekCtx');
    if (sel) sel.value = activeDetailWeek;
    closeWeekDetailDrawer();
    openRightPanelTab('copilot', true);
  };

  window.onLessonDetailNoteInput = function () {
    const ta = document.getElementById('ldNoteTextarea');
    const st = document.getElementById('ldNoteStatus');
    if (!ta) return;
    if (st) st.textContent = 'Đang lưu...';
    clearTimeout(detailNoteTimer);
    detailNoteTimer = setTimeout(() => {
      const map = readNotesMap();
      const val = ta.value.trim();
      if (val) map[activeDetailWeek] = val; else delete map[activeDetailWeek];
      safeLocalSet(NOTE_KEY, JSON.stringify(map));
      if (st) st.textContent = val ? 'Đã lưu ✓' : 'Đã xóa';
      if (typeof renderGrid === 'function') renderGrid();
      loadQuickPanelNote();
    }, 400);
  };

  window.clearLessonDetailNote = function () {
    const ta = document.getElementById('ldNoteTextarea');
    if (ta) ta.value = '';
    onLessonDetailNoteInput();
  };

  // --- Unified Settings Modal ---
  window.openSettingsModal = function () {
    if (typeof applyTypography === 'function') { try { applyTypography(); } catch (_e) {} }
    const bd = document.getElementById('settingsModalBackdrop');
    if (bd) bd.classList.add('open');
  };
  window.closeSettingsModal = function () {
    const bd = document.getElementById('settingsModalBackdrop');
    if (bd) bd.classList.remove('open');
  };

  window.scrollToAuthorCredit = function () {
    const el = document.getElementById('authorCreditSection');
    if (el) smoothScrollToEl(el, 70);
  };

  // --- Right Panel Quick Tab Notes ---
  function populateQuickNoteWeeks() {
    const sel = document.getElementById('rpQuickNoteWeek');
    if (!sel) return;
    const prev = sel.value || '01';
    const weeks = getActiveWeeks();
    sel.innerHTML = weeks.map((w) => '<option value="' + esc(w.num) + '">Tuần ' + esc(w.num) + ' — ' + esc(w.title) + '</option>').join('');
    sel.value = weeks.some((w) => w.num === prev) ? prev : (weeks[0] ? weeks[0].num : '01');
  }
  window.loadQuickPanelNote = function () {
    const sel = document.getElementById('rpQuickNoteWeek');
    const ta = document.getElementById('rpQuickNoteArea');
    const lbl = document.getElementById('rpQuickNoteSaved');
    if (!sel || !ta) return;
    if (!sel.options.length) populateQuickNoteWeeks();
    const map = readNotesMap();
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
      const map = readNotesMap();
      const val = ta.value.trim();
      if (val) map[sel.value] = val; else delete map[sel.value];
      safeLocalSet(NOTE_KEY, JSON.stringify(map));
      if (lbl) lbl.textContent = val ? 'Đã lưu ✓' : 'Đã xóa';
      if (typeof renderGrid === 'function') renderGrid();
    }, 450);
  };

  function dockQuickWidgets() {
    const pomoCard = document.getElementById('miniPomoCard');
    const dlCard = document.getElementById('miniDlCard');
    const pomoSlot = document.getElementById('rpQuickPomoSlot');
    const dlSlot = document.getElementById('rpQuickDlSlot');
    if (pomoCard && pomoSlot && pomoCard.parentNode !== pomoSlot) pomoSlot.appendChild(pomoCard);
    if (dlCard && dlSlot && dlCard.parentNode !== dlSlot) dlSlot.appendChild(dlCard);
  }

  function highlightCoreNav(viewName) {
    const map = { catalog: 'catalog', code: 'code', practice: 'practice', prompt: 'ai', ailab: 'ai' };
    const coreKey = map[viewName] || '';
    document.querySelectorAll('#sbCoreNav .sb-item').forEach((b) => {
      b.classList.toggle('active', b.dataset.core === coreKey);
    });
  }

  function mountLearningShell() {
    document.body.dataset.view = 'catalog';
    if (safeLocalGet(HERO_MIN_KEY, '0') === '1') {
      const zone = document.getElementById('catalogHeroZone');
      if (zone) zone.classList.add('hero-minimized');
    }

    // Default friendly Sidebar: expanded on wide desktop, compact icon rail on <= 1080px
    const savedSb = safeLocalGet(SB_OPEN_KEY, '');
    const initSbOpen = isSmallScreen() ? false : (savedSb !== '0');
    toggleLeftSidebar(initSbOpen, true);

    // Default Right Panel CLOSED so learning grid is super open & breathable!
    toggleRightPanel(false);
    populateQuickNoteWeeks();
    loadQuickPanelNote();
    dockQuickWidgets();
    updateContinueStudyCard(STATE);
    setTimeout(() => document.body.classList.add('ws-ready'), 80);

    const origPlay = window.playAmbientSound;
    if (typeof origPlay === 'function') {
      window.playAmbientSound = function (type) {
        origPlay(type);
        const lbl = document.getElementById('rpSoundLbl');
        const map = { white: 'White Noise', pink: 'Pink Noise', rain: 'Tiếng mưa', off: 'Tắt' };
        if (lbl) lbl.textContent = map[type] || 'Tắt';
      };
    }

    // Close kebab menu & filter popover on outside click
    document.addEventListener('click', function (e) {
      const menu = document.getElementById('cardKebabMenu');
      if (menu && menu.classList.contains('open') && !menu.contains(e.target)) {
        closeCardActionMenu();
      }
      const pop = document.getElementById('catalogFilterPopover');
      const trig = document.getElementById('btnFilterPopover');
      if (pop && pop.classList.contains('open') && !pop.contains(e.target) && (!trig || !trig.contains(e.target))) {
        toggleCatalogFilterPopover(false);
      }
    });

    // Global shortcuts Ctrl+B, Alt+R, ESC
    document.addEventListener('keydown', function (e) {
      if ((e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey && e.key.toLowerCase() === 'b') {
        e.preventDefault();
        toggleLeftSidebar();
      } else if (e.altKey && !e.ctrlKey && e.key.toLowerCase() === 'r') {
        e.preventDefault();
        toggleRightPanel();
      } else if (e.key === 'Escape') {
        closeWeekDetailDrawer();
        closeCardActionMenu();
        toggleCatalogFilterPopover(false);
        if (typeof closeFeatureCustomizer === 'function') closeFeatureCustomizer();
      }
    });
    window.addEventListener('resize', updateBackdrop);
  }

  PYJ.on('viewSwitched', function (ev) {
    const name = (ev && ev.name) || 'catalog';
    document.body.dataset.view = name;
    highlightCoreNav(name);
    // Tự động đóng Right Panel khi sang Gia sư AI (tránh 2 khung AI trùng nhau) hoặc Code Studio
    if (name === 'code') {
      toggleLeftSidebar(false, true);
      toggleRightPanel(false);
    } else if (name === 'prompt' || name === 'ailab') {
      toggleRightPanel(false);
      if (name === 'prompt' && typeof window.mountChatWindowInSlot === 'function') {
        window.mountChatWindowInSlot('hub');
      }
      if (isPhoneScreen()) toggleLeftSidebar(false, true);
    } else {
      if (typeof window.mountChatWindowInSlot === 'function') window.mountChatWindowInSlot('right');
      if (isPhoneScreen()) toggleLeftSidebar(false, true);
    }
  });

  PYJ.on('dataLoaded', function (data) {
    updateContinueStudyCard(data);
    populateQuickNoteWeeks();
    loadQuickPanelNote();
  });

  PYJ.on('afterBoot', function () {
    mountLearningShell();
    setTimeout(dockQuickWidgets, 60);
  });

  PYJ.cmdProviders.push(function () {
    return [
      { title: 'Thu gọn / Mở rộng Menu trái (Ctrl + B)', tag: 'UI', run: () => toggleLeftSidebar() },
      { title: 'Mở Gia sư AI (AI Copilot ở Panel phải · Alt + R)', tag: 'AI', run: () => openRightPanelTab('copilot', true) },
      { title: 'Xem bảng Tiến độ 4 giai đoạn (Panel phải)', tag: 'STAT', run: () => openRightPanelTab('progress', true) },
      { title: 'Mở Cài đặt hiển thị, Theme 26+, Cỡ chữ & Credit tác giả', tag: 'SET', run: () => openSettingsModal() },
      { title: 'Đi tới khu vực Credit & Kênh liên hệ tác giả', tag: 'INFO', run: () => scrollToAuthorCredit() }
    ];
  });
})();
