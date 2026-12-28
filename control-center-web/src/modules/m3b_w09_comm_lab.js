// =============================================================================
// PHÒNG LAB DỰ ÁN W09-W15: 13 ĐỀ TÀI THƯƠNG MẠI & MARKETING + SANDBOX OFFLINE
// Không thêm nút lên Trang chủ hay Top Bar — mở từ Ngăn Chi tiết W09/W15,
// Ctrl+K, hoặc công tắc Tùy chỉnh tiện ích (mặc định Ẩn ở chế độ Gọn nhẹ)
// =============================================================================
(function () {
  const STATE_KEY = 'pyj_w09_lab_state';

  let activeTab = 'catalog';
  let activeFilter = 'all';
  let activeDetailId = '';
  let labState = { selectedId: '', roadmap: {}, ethics: {} };

  // Synthetic mock inventory (VND integer only)
  const INIT_MOCK_SKUS = [
    { sku: 'BOOK-PY', name: 'Sách Python 3.12+ (giả lập)', price: 120000, stock: 5 },
    { sku: 'MUG-DEV', name: 'Cốc B-Tech Hub (giả lập)', price: 85000, stock: 2 },
    { sku: 'BAG-TECH', name: 'Túi Laptop (giả lập)', price: 240000, stock: 3 }
  ];
  const MOCK_PROMO_RULES = {
    '': { label: 'Không dùng mã', disc: 0, min: 0, active: true },
    GIAM20K: { label: 'GIAM20K (-20.000đ, đơn >= 100.000đ)', disc: 20000, min: 100000, active: true },
    GIAM500K: { label: 'GIAM500K (-500.000đ — thử giảm vượt tiền hàng)', disc: 500000, min: 50000, active: true },
    HETHAN: { label: 'HETHAN (Mã hết hạn — thử ca lỗi)', disc: 30000, min: 50000, active: false },
    KHONGTONTAI: null
  };
  const ORDER_FSM = {
    new: ['paid', 'cancelled'],
    paid: ['packed', 'cancelled'],
    packed: ['shipped', 'cancelled'],
    shipped: [],
    cancelled: []
  };

  let simSkus = [];
  let cartLogs = [];
  let orderState = 'new';
  let fsmLogs = [];

  function getData() {
    return window.PYJ_W09_DATA || { topics: [], roadmap: [], ethics: [] };
  }

  function loadLabState() {
    try {
      const raw = safeLocalGet(STATE_KEY, '');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          labState = {
            selectedId: String(parsed.selectedId || ''),
            roadmap: (parsed.roadmap && typeof parsed.roadmap === 'object') ? parsed.roadmap : {},
            ethics: (parsed.ethics && typeof parsed.ethics === 'object') ? parsed.ethics : {}
          };
          return;
        }
      }
    } catch (_e) {}
    labState = { selectedId: '', roadmap: {}, ethics: {} };
  }

  function saveLabState() {
    safeLocalSet(STATE_KEY, JSON.stringify(labState));
  }

  function fmtVnd(n) {
    return Math.trunc(Number(n) || 0).toLocaleString('vi-VN') + ' VND';
  }

  function findTopic(id) {
    return getData().topics.find((t) => t.id === id) || null;
  }

  function updateSelectedPill() {
    const pill = document.getElementById('w09SelectedPill');
    if (!pill) return;
    const t = findTopic(labState.selectedId);
    pill.innerHTML = t
      ? ('Đang theo dõi: <strong>' + esc(t.id) + ' · ' + esc(t.name) + '</strong>')
      : 'Chưa chọn đề tài theo dõi';
  }

  // ===========================================================================
  // PUBLIC NAVIGATION & TAB SWITCHER
  // ===========================================================================
  window.openW09CommerceLab = function (tabKey) {
    if (typeof closeWeekDetailDrawer === 'function') closeWeekDetailDrawer();
    switchView('w09lab', true);
    switchW09LabTab(tabKey || activeTab || 'catalog');
  };

  window.switchW09LabTab = function (tabKey) {
    activeTab = (tabKey === 'sandbox' || tabKey === 'roadmap') ? tabKey : 'catalog';
    document.querySelectorAll('#w09LabTabs .w09-tab-btn').forEach((b) => {
      b.classList.toggle('active', b.dataset.w09tab === activeTab);
    });
    document.querySelectorAll('#viewW09Lab .w09-pane').forEach((p) => {
      p.classList.toggle('active', p.id === 'w09Pane_' + activeTab);
    });
    if (activeTab === 'catalog') renderW09TopicGrid();
    if (activeTab === 'sandbox') {
      recalcW09Marketing();
      renderW09CartTable();
      renderW09OrderFsm();
    }
    if (activeTab === 'roadmap') renderW09RoadmapTab();
  };

  // ===========================================================================
  // TAB 1: DANH MỤC 13 ĐỀ TÀI (C01-C06 & M01-M07) + NGĂN CHI TIẾT
  // ===========================================================================
  window.setW09Filter = function (chipKey) {
    activeFilter = chipKey || 'all';
    document.querySelectorAll('#w09ChipStrip .yt-chip').forEach((b) => {
      b.classList.toggle('active', b.dataset.w09chip === activeFilter);
    });
    renderW09TopicGrid();
  };

  window.renderW09TopicGrid = function () {
    const grid = document.getElementById('w09TopicGrid');
    if (!grid) return;
    const q = (document.getElementById('w09SearchInp') ? document.getElementById('w09SearchInp').value : '').trim().toLowerCase();
    const list = getData().topics.filter((t) => {
      if (activeFilter === 'commerce' && t.domain !== 'commerce') return false;
      if (activeFilter === 'marketing' && t.domain !== 'marketing') return false;
      if (activeFilter === 'trackB' && t.track !== 'B') return false;
      if (activeFilter === 'trackC' && t.track !== 'C') return false;
      if (!q) return true;
      const hay = (t.id + ' ' + t.name + ' ' + t.topic + ' ' + t.lang + ' ' + t.mvp + ' ' + t.edges.join(' ')).toLowerCase();
      return hay.indexOf(q) !== -1;
    });

    if (!list.length) {
      grid.innerHTML = '<div class="state-box" style="grid-column:1/-1">Không có đề tài phù hợp với bộ lọc hoặc từ khóa vừa nhập.</div>';
      return;
    }

    grid.innerHTML = list.map((t) => {
      const picked = labState.selectedId === t.id;
      const domainLabel = t.domain === 'commerce' ? 'Thương mại' : 'Marketing';
      const trackCls = t.track === 'B' ? 'track-b' : 'track-c';
      return (
        '<article class="w09-card' + (picked ? ' is-picked' : '') + '" onclick="openW09TopicDetail(\'' + esc(t.id) + '\')">' +
          '<div class="w09-card-top">' +
            '<span class="w09-code-pill">' + esc(t.id) + '</span>' +
            '<div class="w09-badges">' +
              '<span class="w09-badge">' + esc(domainLabel) + '</span>' +
              '<span class="w09-badge ' + trackCls + '">Hướng ' + esc(t.track) + '</span>' +
            '</div>' +
          '</div>' +
          '<h3 class="w09-card-repo">' + esc(t.name) + '</h3>' +
          '<p class="w09-card-mvp">' + esc(t.mvp) + '</p>' +
          '<div class="w09-card-foot">' +
            '<button type="button" class="btn btn-primary" onclick="event.stopPropagation(); openW09TopicDetail(\'' + esc(t.id) + '\')">Xem chi tiết</button>' +
            '<button type="button" class="btn" onclick="event.stopPropagation(); selectW09TrackedTopic(\'' + esc(t.id) + '\')" title="' + (picked ? 'Đang theo dõi đề tài này' : 'Chọn làm dự án theo dõi sang Tab 3') + '">' + (picked ? '📌 Đang chọn' : '📌') + '</button>' +
          '</div>' +
        '</article>'
      );
    }).join('');
  };

  window.openW09TopicDetail = function (topicId) {
    const t = findTopic(topicId);
    if (!t) return;
    activeDetailId = t.id;
    const titleEl = document.getElementById('w09DetailTitle');
    const subEl = document.getElementById('w09DetailSub');
    const bodyEl = document.getElementById('w09DetailBody');
    if (titleEl) titleEl.textContent = t.id + ' · ' + t.name + ' — ' + t.mvp;
    if (subEl) subEl.textContent = (t.domain === 'commerce' ? 'Thương mại (Commerce)' : 'Marketing (MarTech)') + ' · Hệ sinh thái gốc: ' + t.lang + ' · Hướng ' + t.track;

    const picked = labState.selectedId === t.id;
    const trackExplain = t.track === 'B'
      ? 'Hướng B: Dễ nối sang công nghệ gốc sau W10–W15 nếu muốn (vẫn làm MVP bằng Python thuần ở W09).'
      : 'Hướng C: Nền tảng lớn hoặc khác ngôn ngữ — chỉ nghiên cứu kiến trúc và làm MVP bằng Python 3.12+ thuần.';

    if (bodyEl) {
      bodyEl.innerHTML =
        '<div class="w09-detail-meta">' +
          '<span class="w09-code-pill">' + esc(t.id) + '</span>' +
          '<span class="w09-badge">' + esc(t.topic) + '</span>' +
          '<span class="w09-badge">Ngôn ngữ gốc: ' + esc(t.lang) + '</span>' +
          '<span class="w09-badge ' + (t.track === 'B' ? 'track-b' : 'track-c') + '">Hướng ' + esc(t.track) + '</span>' +
        '</div>' +
        '<p style="margin:0;font-size:0.8rem;color:var(--muted)">' + esc(trackExplain) + '</p>' +

        '<div class="w09-detail-grid">' +
          '<div class="info-row"><strong>Đầu vào (Input — dữ liệu giả lập)</strong><span>' + esc(t.input) + '</span></div>' +
          '<div class="info-row"><strong>Đầu ra (Output kỳ vọng)</strong><span>' + esc(t.output) + '</span></div>' +
        '</div>' +

        '<div class="info-row">' +
          '<strong>Danh sách ca biên &amp; ca sai cần chứng minh</strong>' +
          '<ul class="w09-edge-list">' + t.edges.map((e) => '<li>' + esc(e) + '</li>').join('') + '</ul>' +
        '</div>' +

        '<div class="info-row">' +
          '<strong>Gợi ý mở rộng sau Week 09 (tùy chọn)</strong>' +
          '<span>' + esc(t.afterW09) + '</span>' +
        '</div>' +

        '<div class="w09-license-warn">' +
          '<strong>Kho mã nguồn mở tham khảo:</strong> ' +
          '<a href="' + esc(t.repoUrl) + '" target="_blank" rel="noopener">' + esc(t.repoUrl) + ' ↗</a><br>' +
          '<strong>Lưu ý giấy phép:</strong> Luôn đọc kỹ tệp <code>LICENSE</code>, dependency licenses và notices đúng phiên bản trước khi fork/dùng lại mã nguồn. Metadata <code>NOASSERTION</code> trên GitHub <strong>không</strong> có nghĩa là miễn giấy phép.' +
        '</div>' +

        '<div class="w09-detail-actions">' +
          '<button type="button" class="btn btn-primary btn-lg" onclick="openW09StarterInStudio(\'' + esc(t.id) + '\')">▶ Mở code mẫu Python trong Code Studio</button>' +
          '<button type="button" class="btn btn-lg" onclick="askAiPytestForW09Topic(\'' + esc(t.id) + '\')">✨ Nhờ Gia sư AI sinh bộ test Pytest</button>' +
          '<button type="button" class="btn btn-lg" onclick="selectW09TrackedTopic(\'' + esc(t.id) + '\', true)">' + (picked ? '✓ Đang theo dõi (Xem Tab 3)' : '📌 Chọn làm dự án theo dõi') + '</button>' +
        '</div>';
    }

    const bd = document.getElementById('w09DetailBackdrop');
    if (bd) bd.classList.add('open');
  };

  window.closeW09TopicDetail = function () {
    const bd = document.getElementById('w09DetailBackdrop');
    if (bd) bd.classList.remove('open');
  };

  window.openW09StarterInStudio = function (topicId) {
    const t = findTopic(topicId || activeDetailId);
    if (!t) return;
    closeW09TopicDetail();
    const wkSel = document.getElementById('csWeek');
    const fnInp = document.getElementById('csFileName');
    const ed = document.getElementById('codeEditor');
    const extSel = document.getElementById('extLangSel');
    if (wkSel) wkSel.value = '09';
    if (fnInp) fnInp.value = t.starterFile;
    if (ed) ed.value = t.starterCode;
    if (extSel) extSel.value = 'python';
    if (typeof setCodeMode === 'function') setCodeMode('python');
    if (typeof window.pyjSyncEditorToCm === 'function') window.pyjSyncEditorToCm();
    if (typeof updateEditorStats === 'function') updateEditorStats();
    switchView('code', true);
    showToast('Đã nạp starter ' + t.id + ' (' + t.name + ') vào Code Studio — bấm ▶ Chạy Code!');
  };

  window.askAiPytestForW09Topic = function (topicId) {
    const t = findTopic(topicId || activeDetailId);
    if (!t) return;
    closeW09TopicDetail();
    const promptText = [
      'Hãy viết bộ kiểm thử pytest hoàn chỉnh cho đề tài Week 09 ' + t.id + ' (' + t.name + ' — ' + t.mvp + ').',
      'Yêu cầu bắt buộc theo Rubric 10 điểm (Python 3.12+ offline, dữ liệu giả lập synthetic/mock):',
      '• Viết ít nhất 5 test case có ý nghĩa gồm: Normal case, Edge case và Invalid input (dùng pytest.raises hoặc kiểm tra kết quả từ chối sạch).',
      '• Bắt buộc bao phủ các ca biên: ' + t.edges.join('; ') + '.',
      t.domain === 'commerce'
        ? '• Lưu ý: mọi giá tiền VND phải dùng số nguyên int (không dùng float), không gọi cổng thanh toán thật.'
        : '• Lưu ý: công thức chia 0 phải trả N/A (không ZeroDivisionError), tôn trọng consent/privacy, không theo dõi IP/cookie thật và không kết luận A/B thắng tuyệt đối khi chưa kiểm định.',
      '',
      'Mã starter MVP tham chiếu:',
      t.starterCode
    ].join('\n');

    // Đồng bộ sẵn vào tab Tạo Prompt (Copy 0đ) để học viên copy dùng ngoài web nếu cần
    const prWeek = document.getElementById('prWeek');
    const prGoal = document.getElementById('prGoal');
    const prFile = document.getElementById('prFile');
    const prCode = document.getElementById('prCode');
    const prError = document.getElementById('prError');
    if (prWeek) prWeek.value = '09';
    if (prGoal) prGoal.value = 'pytest';
    if (prFile) prFile.value = t.starterFile;
    if (prCode) prCode.value = t.starterCode;
    if (prError) prError.value = 'Viết tối thiểu 5 test case pytest (normal/edge/invalid) cho ' + t.id + ' bám sát rubric 10 điểm. Ca biên: ' + t.edges.join('; ');
    if (typeof buildAiPrompt === 'function') buildAiPrompt();

    const chatCtx = document.getElementById('chatWeekCtx');
    if (chatCtx) chatCtx.value = '09';
    if (typeof openCoreAiHub === 'function') {
      openCoreAiHub();
    } else {
      switchView('prompt', true);
    }
    if (typeof dispatchChatMessage === 'function') {
      dispatchChatMessage(promptText);
    }
    showToast('Đã gửi yêu cầu sinh bộ test Pytest cho ' + t.id + ' tới Gia sư AI!');
  };

  window.selectW09TrackedTopic = function (topicId, jumpRoadmap) {
    const t = findTopic(topicId);
    if (!t) return;
    labState.selectedId = t.id;
    saveLabState();
    updateSelectedPill();
    renderW09TopicGrid();
    if (jumpRoadmap) {
      closeW09TopicDetail();
      switchW09LabTab('roadmap');
    } else if (document.getElementById('w09DetailBackdrop') && document.getElementById('w09DetailBackdrop').classList.contains('open')) {
      openW09TopicDetail(t.id);
    }
    showToast('Đã chọn theo dõi dự án ' + t.id + ' · ' + t.name + ' xuyên khóa W09–W15!');
  };

  // ===========================================================================
  // TAB 2: PHÒNG THỬ NGHIỆM CÔNG THỨC & CA BIÊN (OFFLINE 100%, SYNTHETIC DATA)
  // ===========================================================================
  window.loadW09MktPreset = function (kind) {
    const vals = kind === 'edge'
      ? { imp: 0, clk: 15, vis: 0, conv: 12, cost: 500000, aN: 0, aC: 0, bN: 50, bC: 65 }
      : { imp: 10000, clk: 420, vis: 400, conv: 32, cost: 1600000, aN: 500, aC: 40, bN: 500, bC: 48 };
    const map = [
      ['w09MktImp', vals.imp], ['w09MktClk', vals.clk], ['w09MktVis', vals.vis],
      ['w09MktConv', vals.conv], ['w09MktCost', vals.cost],
      ['w09AbAN', vals.aN], ['w09AbAC', vals.aC], ['w09AbBN', vals.bN], ['w09AbBC', vals.bC]
    ];
    map.forEach(([id, v]) => { const el = document.getElementById(id); if (el) el.value = String(v); });
    recalcW09Marketing();
    showToast(kind === 'edge' ? 'Đã nạp mẫu ca biên & dữ liệu lỗi (mẫu số 0, conversions > visits)' : 'Đã nạp bộ dữ liệu Marketing giả lập hợp lệ');
  };

  function readIntField(id) {
    const el = document.getElementById(id);
    if (!el) return 0;
    const raw = String(el.value || '').trim();
    if (raw === '') return 0;
    const n = Number(raw);
    return Number.isFinite(n) ? Math.trunc(n) : NaN;
  }

  window.recalcW09Marketing = function () {
    const out = document.getElementById('w09MktOutput');
    if (!out) return;
    const imp = readIntField('w09MktImp');
    const clk = readIntField('w09MktClk');
    const vis = readIntField('w09MktVis');
    const conv = readIntField('w09MktConv');
    const cost = readIntField('w09MktCost');
    const aN = readIntField('w09AbAN');
    const aC = readIntField('w09AbAC');
    const bN = readIntField('w09AbBN');
    const bC = readIntField('w09AbBC');

    // 1. Conversion Rate = conversions / visits * 100
    let crVal = 'N/A';
    let crErr = '';
    if (vis < 0 || conv < 0) crErr = 'Cảnh báo: Visits hoặc Conversions không được âm.';
    else if (vis === 0) {
      crVal = 'N/A';
      if (conv > 0) crErr = 'Cảnh báo: conversions (' + conv + ') > visits (0) — dữ liệu bất hợp lệ, không chia 0.';
    } else if (conv > vis) {
      crVal = 'Cảnh báo lỗi';
      crErr = 'Cảnh báo: conversions (' + conv + ') > visits (' + vis + ') — cần kiểm tra lại dữ liệu nguồn.';
    } else {
      crVal = ((conv / vis) * 100).toFixed(2) + '%';
    }

    // 2. CTR = clicks / impressions * 100
    let ctrVal = 'N/A';
    let ctrErr = '';
    if (imp < 0 || clk < 0) ctrErr = 'Cảnh báo: Impressions hoặc Clicks không được âm.';
    else if (imp === 0) {
      ctrVal = 'N/A';
      if (clk > 0) ctrErr = 'Cảnh báo: clicks (' + clk + ') > impressions (0) — không chia 0.';
    } else if (clk > imp) {
      ctrVal = 'Cảnh báo lỗi';
      ctrErr = 'Cảnh báo: clicks (' + clk + ') > impressions (' + imp + ') — dữ liệu bất hợp lệ.';
    } else {
      ctrVal = ((clk / imp) * 100).toFixed(2) + '%';
    }

    // 3. CPA = campaign_cost / conversions (VND integer)
    let cpaVal = 'N/A';
    let cpaErr = '';
    if (cost < 0 || conv < 0) cpaErr = 'Cảnh báo: Chi phí VND hoặc Conversions không được âm.';
    else if (conv === 0) cpaVal = 'N/A';
    else cpaVal = fmtVnd(Math.round(cost / conv));

    // 4. A/B Test (M07)
    function calcVariant(n, c, label) {
      if (n < 0 || c < 0) return { text: 'Lỗi', num: null, err: 'Biến thể ' + label + ': không nhận số âm.' };
      if (n === 0) return { text: 'N/A', num: null, err: c > 0 ? ('Biến thể ' + label + ': conversions (' + c + ') > sample_size (0).') : '' };
      if (c > n) return { text: 'Lỗi', num: null, err: 'Biến thể ' + label + ': conversions (' + c + ') > sample_size (' + n + ').' };
      const r = (c / n) * 100;
      return { text: r.toFixed(2) + '%', num: r, err: '' };
    }
    const rA = calcVariant(aN, aC, 'A');
    const rB = calcVariant(bN, bC, 'B');
    const abErrs = [rA.err, rB.err].filter(Boolean);
    const diffTxt = (rA.num !== null && rB.num !== null)
      ? ((rB.num - rA.num >= 0 ? '+' : '') + (rB.num - rA.num).toFixed(2) + ' điểm % (pp)')
      : 'N/A';

    out.innerHTML =
      '<div class="w09-metric-card' + (crErr ? ' is-err' : '') + '">' +
        '<div class="w09-metric-top"><strong>Conversion Rate (M02 / M03)</strong><span class="w09-metric-val">' + esc(crVal) + '</span></div>' +
        '<div class="w09-metric-formula">Công thức: conversions (' + conv + ') / visits (' + vis + ') × 100 · Trả N/A khi visits = 0</div>' +
        (crErr ? '<div class="w09-metric-alert">' + esc(crErr) + '</div>' : '') +
      '</div>' +

      '<div class="w09-metric-card' + (ctrErr ? ' is-err' : '') + '">' +
        '<div class="w09-metric-top"><strong>CTR — Tỷ lệ nhấp</strong><span class="w09-metric-val">' + esc(ctrVal) + '</span></div>' +
        '<div class="w09-metric-formula">Công thức: clicks (' + clk + ') / impressions (' + imp + ') × 100 · Không suy từ sessions</div>' +
        (ctrErr ? '<div class="w09-metric-alert">' + esc(ctrErr) + '</div>' : '') +
      '</div>' +

      '<div class="w09-metric-card' + (cpaErr ? ' is-err' : '') + '">' +
        '<div class="w09-metric-top"><strong>CPA — Chi phí mỗi chuyển đổi (VND nguyên)</strong><span class="w09-metric-val">' + esc(cpaVal) + '</span></div>' +
        '<div class="w09-metric-formula">Công thức: campaign_cost (' + fmtVnd(cost) + ') / conversions (' + conv + ') · Làm tròn VND nguyên</div>' +
        (cpaErr ? '<div class="w09-metric-alert">' + esc(cpaErr) + '</div>' : '') +
      '</div>' +

      '<div class="w09-metric-card' + (abErrs.length ? ' is-err' : '') + '">' +
        '<div class="w09-metric-top"><strong>A/B Test giả lập (M07 · GrowthBook)</strong><span class="w09-metric-val">' + esc(diffTxt) + '</span></div>' +
        '<div class="w09-metric-formula">Biến thể A: ' + esc(rA.text) + ' (n=' + aN + ') · Biến thể B: ' + esc(rB.text) + ' (n=' + bN + ')</div>' +
        (abErrs.length ? '<div class="w09-metric-alert">' + esc(abErrs.join(' | ')) + '</div>' : '') +
      '</div>' +

      '<div class="w09-academic-note">' +
        '<strong>Ghi chú học thuật (M07):</strong> Đây là chênh lệch trên <strong>mẫu giả lập</strong>, chưa đủ cơ sở tuyên bố biến thể A hay B "thắng tuyệt đối" nếu chưa chạy kiểm định thống kê thích hợp.' +
      '</div>';
  };

  // --- Commerce Cart & Coupon Simulator (C01 / C02 — VND int, Atomic Stock) ---
  function initCartSimState() {
    simSkus = INIT_MOCK_SKUS.map((x) => Object.assign({}, x));
    cartLogs = ['[Sẵn sàng] Kho giả lập khởi tạo (tiền VND số nguyên, không thanh toán thật).'];
  }

  function renderW09CartTable() {
    const tbody = document.getElementById('w09SimSkuBody');
    const logBox = document.getElementById('w09CartLogBox');
    if (tbody) {
      tbody.innerHTML = simSkus.map((item) => (
        '<tr><td><code>' + esc(item.sku) + '</code></td><td>' + esc(item.name) + '</td><td>' + esc(fmtVnd(item.price)) + '</td><td><strong>' + item.stock + '</strong></td></tr>'
      )).join('');
    }
    if (logBox) {
      logBox.innerHTML = cartLogs.slice(-8).reverse().map((line) => {
        const cls = line.indexOf('[TỪ CHỐI]') === 0 ? 'w09-log-err' : (line.indexOf('[PASS]') === 0 ? 'w09-log-ok' : '');
        return '<div class="' + cls + '">' + esc(line) + '</div>';
      }).join('');
    }
  }

  window.runW09CartSim = function () {
    const skuVal = (document.getElementById('w09CartSkuSel') ? document.getElementById('w09CartSkuSel').value : '').trim();
    const qtyRaw = readIntField('w09CartQtyInp');
    const promoCode = (document.getElementById('w09CartPromoSel') ? document.getElementById('w09CartPromoSel').value : '').trim();

    const item = simSkus.find((x) => x.sku === skuVal);
    if (!item) {
      cartLogs.push('[TỪ CHỐI] SKU lạ "' + skuVal + '" không tồn tại → Giữ nguyên toàn bộ tồn kho.');
      renderW09CartTable();
      return;
    }
    if (!Number.isFinite(qtyRaw) || qtyRaw <= 0) {
      cartLogs.push('[TỪ CHỐI] Số lượng (' + qtyRaw + ') <= 0 cho ' + item.sku + ' → Giữ nguyên tồn (' + item.stock + ').');
      renderW09CartTable();
      return;
    }
    if (qtyRaw > item.stock) {
      cartLogs.push('[TỪ CHỐI] Mua vượt tồn ' + item.sku + ' (đặt ' + qtyRaw + ' > còn ' + item.stock + ') → Không trừ kho.');
      renderW09CartTable();
      return;
    }

    const subtotal = item.price * qtyRaw;
    if (!(promoCode in MOCK_PROMO_RULES) || MOCK_PROMO_RULES[promoCode] === null) {
      cartLogs.push('[TỪ CHỐI] Mã khuyến mãi "' + promoCode + '" không tồn tại → Hủy đơn & giữ nguyên tồn (' + item.stock + ').');
      renderW09CartTable();
      return;
    }
    const promo = MOCK_PROMO_RULES[promoCode];
    if (!promo.active) {
      cartLogs.push('[TỪ CHỐI] Mã "' + promoCode + '" đã hết hạn → Hủy đơn & giữ nguyên tồn (' + item.stock + ').');
      renderW09CartTable();
      return;
    }
    if (subtotal < promo.min) {
      cartLogs.push('[TỪ CHỐI] Đơn ' + fmtVnd(subtotal) + ' chưa đạt ngưỡng tối thiểu ' + fmtVnd(promo.min) + ' của ' + promoCode + ' → Giữ nguyên tồn (' + item.stock + ').');
      renderW09CartTable();
      return;
    }
    if (promo.disc > subtotal) {
      cartLogs.push('[TỪ CHỐI] Mức giảm ' + fmtVnd(promo.disc) + ' (' + promoCode + ') vượt tổng tiền hàng ' + fmtVnd(subtotal) + ' → Chặn âm tiền & giữ nguyên tồn (' + item.stock + ').');
      renderW09CartTable();
      return;
    }

    const payable = subtotal - promo.disc;
    item.stock -= qtyRaw;
    cartLogs.push('[PASS] Mua ' + qtyRaw + '× ' + item.sku + ' = ' + fmtVnd(subtotal) + (promo.disc ? (' − ' + fmtVnd(promo.disc) + ' (' + promoCode + ')') : '') + ' → Trả ' + fmtVnd(payable) + ' · Tồn còn: ' + item.stock);
    renderW09CartTable();
  };

  window.resetW09CartSim = function () {
    initCartSimState();
    renderW09CartTable();
    showToast('Đã đặt lại kho giả lập về trạng thái ban đầu');
  };

  // --- Order State Machine Simulator (C06 Medusa) ---
  function initOrderFsmState() {
    orderState = 'new';
    fsmLogs = ['[Khởi tạo] Đơn hàng mẫu #ORD-MOCK-01 bắt đầu tại trạng thái "new".'];
  }

  function renderW09OrderFsm() {
    const chain = document.getElementById('w09OrderStateChain');
    const logBox = document.getElementById('w09FsmLogBox');
    if (chain) {
      const states = ['new', 'paid', 'packed', 'shipped', 'cancelled'];
      chain.innerHTML = states.map((st) => {
        const cls = 'w09-st-node' + (st === 'cancelled' ? ' is-cancel' : '') + (orderState === st ? ' active' : '');
        return '<span class="' + cls + '">' + esc(st) + '</span>';
      }).join('');
    }
    if (logBox) {
      logBox.innerHTML = fsmLogs.slice(-8).reverse().map((line) => {
        const cls = line.indexOf('[TỪ CHỐI]') === 0 ? 'w09-log-err' : (line.indexOf('[PASS]') === 0 ? 'w09-log-ok' : '');
        return '<div class="' + cls + '">' + esc(line) + '</div>';
      }).join('');
    }
  }

  window.tryW09OrderTransition = function (nextState) {
    const allowed = ORDER_FSM[orderState] || [];
    if (allowed.indexOf(nextState) !== -1) {
      const prev = orderState;
      orderState = nextState;
      fsmLogs.push('[PASS] Chuyển hợp lệ: ' + prev + ' → ' + nextState);
    } else {
      let reason = 'Luồng chuyển không được phép';
      if (orderState === 'shipped' && nextState === 'new') reason = 'Không được quay ngược đơn đã giao (shipped → new)';
      else if (orderState === 'new' && (nextState === 'shipped' || nextState === 'packed')) reason = 'Chưa thanh toán (paid) nên không thể đóng gói/giao hàng';
      else if (orderState === 'cancelled' && nextState === 'cancelled') reason = 'Đơn đã hủy trước đó — chặn hủy trùng 2 lần';
      else if (orderState === 'shipped' && nextState === 'cancelled') reason = 'Đơn đã giao (shipped) không thể hủy';
      else if (orderState === 'cancelled') reason = 'Đơn ở trạng thái cuối cancelled không thể chuyển tiếp';
      fsmLogs.push('[TỪ CHỐI] ' + orderState + ' → ' + nextState + ' · ' + reason);
    }
    renderW09OrderFsm();
  };

  window.resetW09OrderFsm = function () {
    initOrderFsmState();
    renderW09OrderFsm();
    showToast('Đã đặt lại đơn hàng mẫu về trạng thái "new"');
  };

  // ===========================================================================
  // TAB 3: LỘ TRÌNH NÂNG CẤP W09 -> W15 & CHECKLIST 5 QUY TẮC ĐẠO ĐỨC
  // ===========================================================================
  window.onW09RoadTopicChange = function (topicId) {
    labState.selectedId = topicId || '';
    saveLabState();
    updateSelectedPill();
    renderW09TopicGrid();
    renderW09RoadmapTab();
  };

  window.toggleW09RoadStage = function (stageKey, checked) {
    const tid = labState.selectedId || 'DEFAULT';
    if (!labState.roadmap[tid]) labState.roadmap[tid] = {};
    labState.roadmap[tid][stageKey] = Boolean(checked);
    saveLabState();
    renderW09RoadmapTab();
  };

  window.toggleW09EthicRule = function (ruleKey, checked) {
    labState.ethics[ruleKey] = Boolean(checked);
    saveLabState();
    renderW09RoadmapTab();
  };

  function renderW09RoadmapTab() {
    const data = getData();
    const sel = document.getElementById('w09RoadTopicSel');
    const progFill = document.getElementById('w09RoadProgFill');
    const progTxt = document.getElementById('w09RoadProgText');
    const stageHost = document.getElementById('w09RoadStageList');
    const ethicHost = document.getElementById('w09EthicsList');
    const ethicCount = document.getElementById('w09EthicsCount');

    if (sel) {
      sel.innerHTML = '<option value="">-- Chọn 1 đề tài trong 13 đề tài để theo dõi --</option>' +
        data.topics.map((t) => '<option value="' + esc(t.id) + '">' + esc(t.id + ' · ' + t.name + ' — ' + t.mvp) + '</option>').join('');
      sel.value = labState.selectedId || '';
    }

    const tid = labState.selectedId || 'DEFAULT';
    const progressMap = labState.roadmap[tid] || {};
    const doneStages = data.roadmap.filter((s) => Boolean(progressMap[s.key])).length;
    const pct = data.roadmap.length ? Math.round((doneStages / data.roadmap.length) * 100) : 0;

    if (progFill) progFill.style.width = pct + '%';
    if (progTxt) progTxt.textContent = doneStages + ' / ' + data.roadmap.length + ' mốc (' + pct + '%)';

    if (stageHost) {
      stageHost.innerHTML = data.roadmap.map((s) => {
        const isDone = Boolean(progressMap[s.key]);
        return (
          '<label class="w09-stage-item' + (isDone ? ' done' : '') + '">' +
            '<input type="checkbox" ' + (isDone ? 'checked' : '') + ' onchange="toggleW09RoadStage(\'' + esc(s.key) + '\', this.checked)">' +
            '<div class="w09-stage-meta">' +
              '<strong>' + esc(s.stage) + '</strong>' +
              '<span>' + esc(s.desc) + '</span>' +
              '<span class="w09-stage-ev">Minh chứng: ' + esc(s.evidence) + '</span>' +
            '</div>' +
          '</label>'
        );
      }).join('');
    }

    const doneEthics = data.ethics.filter((e) => Boolean(labState.ethics[e.key])).length;
    if (ethicCount) ethicCount.textContent = doneEthics + ' / ' + data.ethics.length + ' quy tắc đã rà soát';
    if (ethicHost) {
      ethicHost.innerHTML = data.ethics.map((r) => {
        const isDone = Boolean(labState.ethics[r.key]);
        return (
          '<label class="w09-ethic-card' + (isDone ? ' done' : '') + '">' +
            '<input type="checkbox" ' + (isDone ? 'checked' : '') + ' onchange="toggleW09EthicRule(\'' + esc(r.key) + '\', this.checked)">' +
            '<div><strong>' + esc(r.title) + '</strong><p>' + esc(r.desc) + '</p></div>' +
          '</label>'
        );
      }).join('');
    }
  }

  // ===========================================================================
  // MOUNT DOM (#viewW09Lab + Detail Modal)
  // ===========================================================================
  function mountW09CommerceLab() {
    loadLabState();
    initCartSimState();
    initOrderFsmState();

    const main = document.getElementById('mainWorkspace');
    if (main && !document.getElementById('viewW09Lab')) {
      const sec = document.createElement('section');
      sec.id = 'viewW09Lab';
      sec.className = 'view';
      sec.innerHTML =
        '<div class="w09-head-bar">' +
          '<div class="w09-head-title">' +
            '<h2>Phòng Lab Dự án W09–W15 · Thương mại &amp; Marketing (13 đề tài)</h2>' +
            '<p>Phụ lục 13 nguồn mở (<code>C01–C06</code> &amp; <code>M01–M07</code>) bổ sung cho danh mục 20 dự án cốt lõi Week 09. Mọi bài làm dùng Python 3.12+ offline, dữ liệu giả lập và chấm chung Rubric 10 điểm.</p>' +
          '</div>' +
          '<button type="button" class="pill-btn" onclick="switchView(\'catalog\')">← Trang chủ &amp; Bài học</button>' +
        '</div>' +

        '<div class="w09-tabs-row">' +
          '<div class="w09-seg-tabs" id="w09LabTabs" role="tablist" aria-label="3 tab Phòng Lab W09-W15">' +
            '<button type="button" class="w09-tab-btn active" data-w09tab="catalog" onclick="switchW09LabTab(\'catalog\')" role="tab">📦 Danh mục 13 đề tài</button>' +
            '<button type="button" class="w09-tab-btn" data-w09tab="sandbox" onclick="switchW09LabTab(\'sandbox\')" role="tab">🧪 Sandbox công thức &amp; Ca biên</button>' +
            '<button type="button" class="w09-tab-btn" data-w09tab="roadmap" onclick="switchW09LabTab(\'roadmap\')" role="tab">🗺 Lộ trình W09→W15 &amp; Đạo đức</button>' +
          '</div>' +
          '<div class="w09-selected-pill" id="w09SelectedPill">Chưa chọn đề tài theo dõi</div>' +
        '</div>' +

        // TAB 1: DANH MỤC 13 ĐỀ TÀI
        '<div id="w09Pane_catalog" class="w09-pane active">' +
          '<div class="w09-notice-strip">' +
            '<span><strong>Nguyên tắc nguồn mở &amp; dữ liệu:</strong> Tiền VND dùng <code>int</code> · Chỉ dùng dữ liệu giả lập (không IP/cookie, không gửi mail hay thanh toán thật) · Luôn đọc kỹ <code>LICENSE</code> (<code>NOASSERTION</code> ≠ miễn giấy phép).</span>' +
          '</div>' +
          '<div class="w09-filter-row">' +
            '<div class="w09-chip-strip" id="w09ChipStrip" role="tablist" aria-label="Lọc nhanh 13 đề tài">' +
              '<button type="button" class="yt-chip active" data-w09chip="all" onclick="setW09Filter(\'all\')">Tất cả (13)</button>' +
              '<button type="button" class="yt-chip" data-w09chip="commerce" onclick="setW09Filter(\'commerce\')">Thương mại (C01–C06)</button>' +
              '<button type="button" class="yt-chip" data-w09chip="marketing" onclick="setW09Filter(\'marketing\')">Marketing (M01–M07)</button>' +
              '<button type="button" class="yt-chip" data-w09chip="trackB" onclick="setW09Filter(\'trackB\')">Hướng B (Dễ nối công nghệ gốc)</button>' +
              '<button type="button" class="yt-chip" data-w09chip="trackC" onclick="setW09Filter(\'trackC\')">Hướng C (Nghiên cứu kiến trúc)</button>' +
            '</div>' +
            '<input type="search" id="w09SearchInp" class="w09-search-inp" placeholder="Lọc theo mã, tên, chủ đề..." oninput="renderW09TopicGrid()" autocomplete="off" aria-label="Lọc đề tài">' +
          '</div>' +
          '<div class="w09-topic-grid" id="w09TopicGrid"></div>' +
        '</div>' +

        // TAB 2: SANDBOX CÔNG THỨC & CA BIÊN (OFFLINE 100%)
        '<div id="w09Pane_sandbox" class="w09-pane">' +
          '<div class="w09-notice-strip">' +
            '<span><strong>Chế độ mô phỏng Offline 100% (Synthetic / Mock Data):</strong> Dùng để đối chiếu nhanh kết quả bài làm Python — không lưu cookie, không gửi thư marketing và không gọi cổng thanh toán thật.</span>' +
          '</div>' +
          '<div class="w09-sandbox-stack">' +
            // Simulator 1: Marketing Metrics Calculator
            '<div class="card-panel">' +
              '<h3><span>1. Máy tính chỉ số Marketing minh bạch (M02 · M03 · M07)</span>' +
                '<div class="btn-bar">' +
                  '<button type="button" class="btn" onclick="loadW09MktPreset(\'normal\')">Nạp mẫu bình thường</button>' +
                  '<button type="button" class="btn" onclick="loadW09MktPreset(\'edge\')">Nạp mẫu biên / lỗi</button>' +
                '</div>' +
              '</h3>' +
              '<div class="w09-sim-grid">' +
                '<div style="display:flex;flex-direction:column;gap:10px">' +
                  '<div class="w09-num-grid">' +
                    '<div class="form-field"><label for="w09MktImp">Impressions</label><input id="w09MktImp" type="number" value="10000" oninput="recalcW09Marketing()"></div>' +
                    '<div class="form-field"><label for="w09MktClk">Clicks</label><input id="w09MktClk" type="number" value="420" oninput="recalcW09Marketing()"></div>' +
                    '<div class="form-field"><label for="w09MktVis">Visits</label><input id="w09MktVis" type="number" value="400" oninput="recalcW09Marketing()"></div>' +
                    '<div class="form-field"><label for="w09MktConv">Conversions</label><input id="w09MktConv" type="number" value="32" oninput="recalcW09Marketing()"></div>' +
                    '<div class="form-field" style="grid-column:span 2"><label for="w09MktCost">Campaign Cost (VND nguyên)</label><input id="w09MktCost" type="number" step="1000" value="1600000" oninput="recalcW09Marketing()"></div>' +
                  '</div>' +
                  '<div class="w09-ab-grid">' +
                    '<div class="w09-ab-box"><strong>Biến thể A (Giả lập)</strong>' +
                      '<div class="form-field"><label for="w09AbAN">Sample size A</label><input id="w09AbAN" type="number" value="500" oninput="recalcW09Marketing()"></div>' +
                      '<div class="form-field"><label for="w09AbAC">Conversions A</label><input id="w09AbAC" type="number" value="40" oninput="recalcW09Marketing()"></div>' +
                    '</div>' +
                    '<div class="w09-ab-box"><strong>Biến thể B (Giả lập)</strong>' +
                      '<div class="form-field"><label for="w09AbBN">Sample size B</label><input id="w09AbBN" type="number" value="500" oninput="recalcW09Marketing()"></div>' +
                      '<div class="form-field"><label for="w09AbBC">Conversions B</label><input id="w09AbBC" type="number" value="48" oninput="recalcW09Marketing()"></div>' +
                    '</div>' +
                  '</div>' +
                '</div>' +
                '<div class="w09-metric-list" id="w09MktOutput"></div>' +
              '</div>' +
            '</div>' +

            // Simulator 2: Commerce Cart/Coupon & Order State Machine
            '<div class="w09-sim-grid">' +
              '<div class="card-panel">' +
                '<h3><span>2A. Giỏ hàng, Tồn kho &amp; Mã giảm giá (C01 · C02 · VND int)</span><button type="button" class="btn" onclick="resetW09CartSim()">↺ Đặt lại kho</button></h3>' +
                '<table class="w09-sku-table"><thead><tr><th>SKU</th><th>Sản phẩm giả lập</th><th>Đơn giá</th><th>Tồn</th></tr></thead><tbody id="w09SimSkuBody"></tbody></table>' +
                '<div class="form-grid">' +
                  '<div class="form-field"><label for="w09CartSkuSel">Chọn SKU (có thể thử SKU lạ)</label>' +
                    '<select id="w09CartSkuSel"><option value="BOOK-PY">BOOK-PY (120.000 VND)</option><option value="MUG-DEV">MUG-DEV (85.000 VND)</option><option value="BAG-TECH">BAG-TECH (240.000 VND)</option><option value="SKU-LA-999">SKU-LA-999 (Thử SKU không tồn tại)</option></select>' +
                  '</div>' +
                  '<div class="form-field"><label for="w09CartQtyInp">Số lượng (thử âm / vượt tồn)</label><input id="w09CartQtyInp" type="number" value="1"></div>' +
                '</div>' +
                '<div class="form-field"><label for="w09CartPromoSel">Mã khuyến mãi giả lập</label>' +
                  '<select id="w09CartPromoSel">' +
                    '<option value="">(Không dùng mã)</option>' +
                    '<option value="GIAM20K">GIAM20K — Giảm 20.000đ (đơn &gt;= 100.000đ)</option>' +
                    '<option value="GIAM500K">GIAM500K — Giảm 500.000đ (thử giảm vượt tiền hàng)</option>' +
                    '<option value="HETHAN">HETHAN — Mã hết hạn (thử ca lỗi)</option>' +
                    '<option value="KHONGTONTAI">KHONGTONTAI — Mã sai (thử ca lỗi)</option>' +
                  '</select>' +
                '</div>' +
                '<div class="btn-bar"><button type="button" class="btn btn-primary" onclick="runW09CartSim()">▶ Kiểm tra &amp; Tạo đơn giả lập</button></div>' +
                '<div class="w09-log-box" id="w09CartLogBox"></div>' +
              '</div>' +

              '<div class="card-panel">' +
                '<h3><span>2B. Bộ máy trạng thái đơn hàng (C06 · Medusa FSM)</span><button type="button" class="btn" onclick="resetW09OrderFsm()">↺ Về new</button></h3>' +
                '<div class="w09-state-chain" id="w09OrderStateChain"></div>' +
                '<div style="font-size:0.78rem;color:var(--muted)">Chuyển hợp lệ theo luồng chuẩn: <code>new → paid → packed → shipped</code> (hoặc <code>cancelled</code> trước khi giao).</div>' +
                '<div class="btn-bar">' +
                  '<button type="button" class="btn btn-primary" onclick="tryW09OrderTransition(\'paid\')">→ paid</button>' +
                  '<button type="button" class="btn btn-primary" onclick="tryW09OrderTransition(\'packed\')">→ packed</button>' +
                  '<button type="button" class="btn btn-primary" onclick="tryW09OrderTransition(\'shipped\')">→ shipped</button>' +
                  '<button type="button" class="btn" onclick="tryW09OrderTransition(\'cancelled\')">✕ cancelled</button>' +
                '</div>' +
                '<div style="font-size:0.75rem;font-weight:700;color:var(--muted);margin-top:2px">Thử nhanh các ca biên / chuyển sai bắt buộc bị chặn:</div>' +
                '<div class="btn-bar">' +
                  '<button type="button" class="btn" onclick="tryW09OrderTransition(\'new\')">Thử quay về new</button>' +
                  '<button type="button" class="btn" onclick="tryW09OrderTransition(\'shipped\')">Thử giao ngay (shipped)</button>' +
                  '<button type="button" class="btn" onclick="tryW09OrderTransition(\'cancelled\')">Thử hủy trùng</button>' +
                '</div>' +
                '<div class="w09-log-box" id="w09FsmLogBox"></div>' +
              '</div>' +
            '</div>' +
          '</div>' +
        '</div>' +

        // TAB 3: LỘ TRÌNH NÂNG CẤP W09 -> W15 & CHECKLIST ĐẠO ĐỨC
        '<div id="w09Pane_roadmap" class="w09-pane">' +
          '<div class="w09-road-layout">' +
            '<div class="card-panel">' +
              '<h3><span>Lộ trình nâng cấp xuyên khóa W09 → W15</span><strong id="w09RoadProgText" style="font-size:0.8rem;color:var(--primary)">0 / 6 mốc (0%)</strong></h3>' +
              '<div class="form-field"><label for="w09RoadTopicSel">Đề tài bạn đang theo dõi (lưu tự động trên trình duyệt)</label><select id="w09RoadTopicSel" onchange="onW09RoadTopicChange(this.value)"></select></div>' +
              '<div class="fc-prog-track"><div class="fc-prog-fill" id="w09RoadProgFill" style="width:0%"></div></div>' +
              '<div class="w09-stage-list" id="w09RoadStageList"></div>' +
            '</div>' +

            '<div class="card-panel">' +
              '<h3><span>Checklist 5 Quy tắc Nguồn mở, Đạo đức &amp; Bảo mật</span><span class="badge-chip" id="w09EthicsCount">0 / 5</span></h3>' +
              '<p style="margin:0;font-size:0.8rem;color:var(--muted)">Rà soát đủ 5 quy tắc trước khi nộp bài giữa kỳ W09 hoặc bảo vệ Capstone W15 theo <code>FINAL_PROJECT.md</code>.</p>' +
              '<div class="w09-ethics-list" id="w09EthicsList"></div>' +
            '</div>' +
          '</div>' +
        '</div>';

      // Insert right before #authorCreditSection so Footer Credit always stays cleanly at the bottom
      const creditFoot = document.getElementById('authorCreditSection');
      if (creditFoot && creditFoot.parentNode === main) {
        main.insertBefore(sec, creditFoot);
      } else {
        main.appendChild(sec);
      }
    }

    // Topic Detail Modal
    if (!document.getElementById('w09DetailBackdrop')) {
      const wrap = document.createElement('div');
      wrap.innerHTML =
        '<div class="modal-backdrop" id="w09DetailBackdrop" onclick="if(event.target===this) closeW09TopicDetail()">' +
          '<div class="modal-box w09-detail-box" role="dialog" aria-label="Chi tiết đề tài Commerce & Marketing">' +
            '<div class="modal-head">' +
              '<div style="min-width:0"><h3 id="w09DetailTitle">Chi tiết đề tài</h3><small id="w09DetailSub">Phụ lục Week 09 · Thương mại &amp; Marketing</small></div>' +
              '<button type="button" class="chat-icon-btn" onclick="closeW09TopicDetail()" title="Đóng">✕</button>' +
            '</div>' +
            '<div class="modal-body" id="w09DetailBody"></div>' +
          '</div>' +
        '</div>';
      document.body.appendChild(wrap);
    }

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeW09TopicDetail();
    });

    updateSelectedPill();
    renderW09TopicGrid();
    recalcW09Marketing();
    renderW09CartTable();
    renderW09OrderFsm();
    renderW09RoadmapTab();
  }

  PYJ.registerView('w09lab', 'viewW09Lab', 'navW09Lab');
  PYJ.on('afterBoot', mountW09CommerceLab);

  PYJ.cmdProviders.push(function () {
    return [
      { title: 'Mở Phòng Lab 13 đề tài Commerce & Marketing (W09–W15)', tag: 'W09', run: () => openW09CommerceLab('catalog') },
      { title: 'Mở Sandbox công thức Marketing & Giỏ hàng VND / State Machine', tag: 'LAB', run: () => openW09CommerceLab('sandbox') },
      { title: 'Mở Lộ trình nâng cấp W09 → W15 & Checklist Đạo đức', tag: 'ROAD', run: () => openW09CommerceLab('roadmap') }
    ];
  });
})();
