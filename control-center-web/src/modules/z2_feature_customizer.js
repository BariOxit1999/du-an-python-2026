// =============================================================================
// HỆ THỐNG BẬT / TẮT CHỨC NĂNG (SHOW / HIDE WORKSPACE CUSTOMIZER)
// Lưu cấu hình vào khóa pyj_feature_visibility (bọc try/catch qua safeLocalGet/Set)
// Mặc định: Chế độ Học tập Gọn nhẹ (ẩn 6 nhóm mở rộng để trang siêu thoáng)
// =============================================================================
(function () {
  const VIS_KEY = 'pyj_feature_visibility';

  const LITE_PRESET = {
    reports: false,
    analytics: false,
    focus: false,
    devTools: false,
    community: false,
    adminTools: false,
    w09Lab: false
  };

  const PRO_PRESET = {
    reports: true,
    analytics: true,
    focus: true,
    devTools: true,
    community: true,
    adminTools: true,
    w09Lab: true
  };

  const FEATURE_GROUPS = [
    {
      key: 'reports',
      title: 'Báo cáo & Xuất file',
      desc: 'Google Sheets, Excel (.xlsx), CSV UTF-8, Backup JSON, PDF A4/A5, Evidence Desk, PROGRESS.md.',
      items: [
        { label: 'Báo cáo & Xuất file', icon: '📊', run: () => switchView('report') },
        { label: 'Bảng kiểm chứng (Evidence)', icon: '📋', run: () => switchView('evidence') },
        { label: 'Tạo PROGRESS.md & QR', icon: '📄', run: () => { switchView('study'); if (typeof switchStudySubtab === 'function') switchStudySubtab('progressmd'); } }
      ]
    },
    {
      key: 'analytics',
      title: 'Biểu đồ & Tiến độ nâng cao',
      desc: 'Biểu đồ Chart.js, Radar 5 trụ cột kỹ năng, Bản đồ nhiệt Streak 365 ngày, Cây kỹ năng, Kế hoạch vs Thực tế.',
      items: [
        { label: 'Biểu đồ & Radar kỹ năng', icon: '📈', run: () => { switchView('analytics'); if (typeof switchAnalyticsSubtab === 'function') switchAnalyticsSubtab('charts'); } },
        { label: 'Chuỗi ngày & Heatmap', icon: '🔥', run: () => { switchView('practice'); if (typeof switchPracticeSubtab === 'function') switchPracticeSubtab('heatmap'); } },
        { label: 'Cây kỹ năng 15 tuần', icon: '🌿', run: () => { switchView('practice'); if (typeof switchPracticeSubtab === 'function') switchPracticeSubtab('skilltree'); } },
        { label: 'Kế hoạch vs Thực tế', icon: '🗓', run: () => { switchView('analytics'); if (typeof switchAnalyticsSubtab === 'function') switchAnalyticsSubtab('planned'); } }
      ]
    },
    {
      key: 'focus',
      title: 'Đồng hồ & Tập trung',
      desc: 'Đồng hồ Pomodoro, Âm thanh tập trung (White/Pink/Mưa), Đếm ngược hạn nộp, Mục tiêu & Nhật ký sửa lỗi.',
      items: [
        { label: 'Pomodoro & Âm thanh', icon: '🍅', run: () => { switchView('study'); if (typeof switchStudySubtab === 'function') switchStudySubtab('focus'); } },
        { label: 'Hạn nộp & Mục tiêu', icon: '⏳', run: () => { switchView('study'); if (typeof switchStudySubtab === 'function') switchStudySubtab('deadlines'); } },
        { label: 'Nhật ký sửa lỗi', icon: '🐞', run: () => { switchView('study'); if (typeof switchStudySubtab === 'function') switchStudySubtab('bugs'); } }
      ]
    },
    {
      key: 'devTools',
      title: 'Công cụ lập trình nâng cao',
      desc: 'So sánh phiên bản Diff, Phòng test Regex, Trực quan thuật toán, Kho đoạn mã mẫu, GitHub Browser & Drive Auditor.',
      items: [
        { label: 'Phòng test Regex', icon: '🔎', run: () => { switchView('practice'); if (typeof switchPracticeSubtab === 'function') switchPracticeSubtab('regex'); } },
        { label: 'Kho đoạn mã mẫu', icon: '🧩', run: () => { switchView('practice'); if (typeof switchPracticeSubtab === 'function') switchPracticeSubtab('snippets'); } },
        { label: 'Trực quan thuật toán', icon: '⚡', run: () => { switchView('analytics'); if (typeof switchAnalyticsSubtab === 'function') switchAnalyticsSubtab('visualizer'); } },
        { label: 'So sánh code (Diff)', icon: '⇄', run: () => { if (typeof openDiffViewerModal === 'function') openDiffViewerModal(); } },
        { label: 'GitHub & Kiểm tra Drive', icon: '🛠', run: () => switchView('devops') }
      ]
    },
    {
      key: 'community',
      title: 'Cộng đồng, Blog & Tài nguyên',
      desc: 'Blog kỹ thuật Markdown, Đánh giá ♥/★ & Bình luận trên thẻ tuần, Cửa hàng/Giỏ hàng/VietQR, Portfolio & Trình chiếu.',
      items: [
        { label: 'Cộng đồng & Blog', icon: '✍', run: () => switchView('community') },
        { label: 'Tài nguyên & Cửa hàng', icon: '🛍', run: () => switchView('shop') },
        { label: 'Hồ sơ năng lực (Portfolio)', icon: '🎓', run: () => { if (typeof openPortfolioView === 'function') openPortfolioView(); else switchView('portfolio'); } },
        { label: 'Trình chiếu Slide', icon: '📽', run: () => { if (typeof startPresentationMode === 'function') startPresentationMode(); } }
      ]
    },
    {
      key: 'adminTools',
      title: 'Quản trị & Tích hợp',
      desc: 'Liên hệ Gmail, Bảng Kanban, Google Calendar, Upload Drive, Google Docs, Webhook Discord/Telegram, Sức khỏe & Nhật ký hệ thống.',
      items: [
        { label: 'Liên hệ Gmail', icon: '✉', run: () => switchView('contact') },
        { label: 'Kanban · Calendar · Docs', icon: '🗂', run: () => switchView('workspace') },
        { label: 'AI Studio nâng cao', icon: '✦', run: () => switchView('ailab') },
        { label: 'Sức khỏe & Nhật ký Admin', icon: '🛡', run: () => { switchView('devops'); if (typeof switchDevOpsSubtab === 'function') switchDevOpsSubtab('health'); } }
      ]
    },
    {
      key: 'w09Lab',
      title: 'Lab Dự án W09-W15 (Commerce & Marketing)',
      desc: 'Phụ lục 13 đề tài nguồn mở C01–C06 & M01–M07, code mẫu Python Pyodide, Sandbox công thức Marketing/Đơn hàng và lộ trình W09→W15.',
      items: [
        { label: 'Lab 13 đề tài W09–W15', icon: '🧪', run: () => { if (typeof openW09CommerceLab === 'function') openW09CommerceLab('catalog'); else switchView('w09lab'); } },
        { label: 'Sandbox Marketing & Đơn hàng', icon: '⚖', run: () => { if (typeof openW09CommerceLab === 'function') openW09CommerceLab('sandbox'); } },
        { label: 'Lộ trình W09→W15 & Đạo đức', icon: '🗺', run: () => { if (typeof openW09CommerceLab === 'function') openW09CommerceLab('roadmap'); } }
      ]
    }
  ];

  let visibility = Object.assign({}, LITE_PRESET);

  function loadVisibility() {
    try {
      const raw = safeLocalGet(VIS_KEY, '');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          visibility = Object.assign({}, LITE_PRESET, parsed);
          return;
        }
      }
    } catch (_e) {}
    visibility = Object.assign({}, LITE_PRESET);
  }

  function saveVisibility() {
    safeLocalSet(VIS_KEY, JSON.stringify(visibility));
  }

  window.isFeatureEnabled = function (key) {
    return Boolean(visibility[key]);
  };

  function isAllLite() {
    return FEATURE_GROUPS.every((g) => !visibility[g.key]);
  }
  function isAllPro() {
    return FEATURE_GROUPS.every((g) => Boolean(visibility[g.key]));
  }

  function applyVisibilityToUI() {
    // 1. Update body dataset attributes for instant CSS reactivity
    FEATURE_GROUPS.forEach((g) => {
      document.body.dataset['feat_' + g.key] = visibility[g.key] ? '1' : '0';
    });

    // 2. Render enabled add-ons inside Left Sidebar (#sbEnabledAddons)
    const host = document.getElementById('sbEnabledAddons');
    if (host) {
      const enabledGroups = FEATURE_GROUPS.filter((g) => Boolean(visibility[g.key]));
      if (!enabledGroups.length) {
        host.innerHTML = '';
      } else {
        host.innerHTML = enabledGroups.map((g, gIdx) => (
          '<div class="sb-addon-block">' +
            '<div class="sb-group-label">' + esc(g.title) + '</div>' +
            g.items.map((it, iIdx) => (
              '<button type="button" class="sb-item sb-sub" data-tip="' + esc(it.label) + '" onclick="runSidebarAddonItem(' + gIdx + ',' + iIdx + ',\'' + esc(g.key) + '\')">' +
                '<span class="sb-ic">' + it.icon + '</span>' +
                '<span class="sb-txt">' + esc(it.label) + '</span>' +
              '</button>'
            )).join('') +
          '</div>'
        )).join('');
      }
    }

    // 3. Toggle Right Panel "Nhanh" tab (Pomodoro/Focus) gracefully
    const quickTab = document.querySelector('#rightPanel .rp-tab[data-rptab="quick"]');
    if (quickTab) {
      quickTab.style.display = visibility.focus ? '' : 'none';
      if (!visibility.focus && quickTab.classList.contains('active') && typeof openRightPanelTab === 'function') {
        openRightPanelTab('copilot', false);
      }
    }

    // 4. Update Top Bar Customizer button subtle active state when extra groups are on
    const enabledCount = FEATURE_GROUPS.filter((g) => Boolean(visibility[g.key])).length;
    const topBtn = document.getElementById('btnOpenCustomizer');
    if (topBtn) {
      topBtn.title = enabledCount > 0
        ? ('Tùy chỉnh tiện ích (đang bật ' + enabledCount + '/' + FEATURE_GROUPS.length + ' nhóm mở rộng)')
        : 'Tùy chỉnh tiện ích (Chế độ Học tập Gọn nhẹ)';
    }

    // 5. Re-render week cards so Community reactions row shows/hides immediately
    if (typeof renderGrid === 'function' && STATE) {
      renderGrid();
    }
  }

  window.runSidebarAddonItem = function (_gIdx, iIdx, groupKey) {
    const grp = FEATURE_GROUPS.find((g) => g.key === groupKey);
    if (!grp || !grp.items[iIdx]) return;
    try {
      grp.items[iIdx].run();
    } catch (e) {
      reportRuntimeError('addonItem', e);
    }
  };

  function renderCustomizerModal() {
    const body = document.getElementById('customizerBody');
    if (!body) return;
    const liteActive = isAllLite();
    const proActive = isAllPro();

    const togglesHtml = FEATURE_GROUPS.map((g) => (
      '<div class="feat-toggle-row">' +
        '<div class="feat-toggle-info">' +
          '<strong>' + esc(g.title) + '</strong>' +
          '<small>' + esc(g.desc) + '</small>' +
        '</div>' +
        '<label class="feat-switch" aria-label="Bật hoặc tắt ' + esc(g.title) + '">' +
          '<input type="checkbox" ' + (visibility[g.key] ? 'checked' : '') + ' onchange="toggleFeatureGroup(\'' + esc(g.key) + '\', this.checked)">' +
          '<span class="feat-slider"></span>' +
        '</label>' +
      '</div>'
    )).join('');

    body.innerHTML =
      '<div class="preset-grid">' +
        '<button type="button" class="preset-card ' + (liteActive ? 'active' : '') + '" onclick="applyFeaturePreset(\'lite\')">' +
          '<strong>🌱 Học tập Gọn nhẹ (Mặc định)</strong>' +
          '<small>Chỉ hiện 4 mục học cốt lõi &amp; thẻ tuần siêu thoáng — khuyên dùng cho mọi lứa tuổi.</small>' +
        '</button>' +
        '<button type="button" class="preset-card ' + (proActive ? 'active' : '') + '" onclick="applyFeaturePreset(\'pro\')">' +
          '<strong>🚀 Đầy đủ (Pro / Tất cả 80+ tính năng)</strong>' +
          '<small>Bật ngay toàn bộ ' + FEATURE_GROUPS.length + ' nhóm mở rộng: Báo cáo, Biểu đồ, Tập trung, DevTools, Cộng đồng, Quản trị &amp; Lab W09–W15.</small>' +
        '</button>' +
      '</div>' +
      '<div class="feat-toggle-list">' + togglesHtml + '</div>' +
      '<div class="btn-bar" style="justify-content:space-between;padding-top:6px;border-top:1px solid var(--border)">' +
        '<button type="button" class="btn" onclick="applyFeaturePreset(\'lite\')">↺ Khôi phục mặc định gọn nhẹ</button>' +
        '<button type="button" class="btn btn-primary" onclick="closeFeatureCustomizer()">Xong</button>' +
      '</div>' +
      '<small style="color:var(--muted);font-size:0.74rem">Mẹo: Mọi tính năng đang ẩn KHÔNG bị xóa — bạn vẫn có thể gọi nhanh bất cứ lúc nào bằng phím tắt <code>Ctrl + K</code>.</small>';
  }

  window.openFeatureCustomizer = function () {
    renderCustomizerModal();
    const bd = document.getElementById('customizerBackdrop');
    if (bd) bd.classList.add('open');
  };

  window.closeFeatureCustomizer = function () {
    const bd = document.getElementById('customizerBackdrop');
    if (bd) bd.classList.remove('open');
  };

  window.applyFeaturePreset = function (preset) {
    visibility = Object.assign({}, preset === 'pro' ? PRO_PRESET : LITE_PRESET);
    saveVisibility();
    applyVisibilityToUI();
    renderCustomizerModal();
    showToast(preset === 'pro' ? ('Đã bật Chế độ Đầy đủ (Pro — toàn bộ ' + FEATURE_GROUPS.length + ' nhóm tiện ích)!') : 'Đã chuyển về Chế độ Học tập Gọn nhẹ!');
  };

  window.toggleFeatureGroup = function (key, checked) {
    if (!(key in LITE_PRESET)) return;
    visibility[key] = Boolean(checked);
    saveVisibility();
    applyVisibilityToUI();
    renderCustomizerModal();
    const grp = FEATURE_GROUPS.find((g) => g.key === key);
    showToast((checked ? 'Đã hiện nhóm: ' : 'Đã ẩn nhóm: ') + (grp ? grp.title : key));
  };

  function bootFeatureCustomizer() {
    loadVisibility();
    applyVisibilityToUI();
  }

  PYJ.on('afterBoot', bootFeatureCustomizer);
  PYJ.on('dataLoaded', function () { applyVisibilityToUI(); });

  PYJ.cmdProviders.push(function () {
    return [
      { title: 'Mở Tùy chỉnh tiện ích (Ẩn / Hiện ' + FEATURE_GROUPS.length + ' nhóm tính năng)', tag: 'UI', run: () => openFeatureCustomizer() },
      { title: 'Chuyển nhanh sang Chế độ Học tập Gọn nhẹ (Mặc định)', tag: 'LITE', run: () => applyFeaturePreset('lite') },
      { title: 'Chuyển nhanh sang Chế độ Đầy đủ Pro (Bật tất cả 80+ tính năng)', tag: 'PRO', run: () => applyFeaturePreset('pro') }
    ];
  });
})();
