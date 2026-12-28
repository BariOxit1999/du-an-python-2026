// =============================================================================
// B-TECH HUB BRAND FAVICON + STREAMLINED CODE STUDIO, PRACTICE & CHAT-FIRST AI
// Chạy sau toàn bộ module m1/m2/z1/z2 để tái cấu trúc gọn đẹp mà không mất 1 tính năng nào
// =============================================================================
(function () {
  const GH_OWNER = 'BariOxit1999';
  const GH_REPO = 'du-an-python-2026';

  // ===========================================================================
  // PART 1: DYNAMIC THEME-ADAPTIVE B-TECH HUB FAVICON
  // ===========================================================================
  window.updateBTechFavicon = function (themeObj) {
    try {
      const link = document.getElementById('pyjDynamicFavicon');
      if (!link) return;
      const cs = getComputedStyle(document.documentElement);
      const p1 = (themeObj && themeObj.primary) || cs.getPropertyValue('--primary').trim() || '#6c47ff';
      const p2 = (themeObj && themeObj.primary_2) || cs.getPropertyValue('--primary-2').trim() || '#8b6dff';
      const fg = (themeObj && themeObj.primary_fg) || cs.getPropertyValue('--primary-fg').trim() || '#ffffff';

      const svg =
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none">' +
          '<defs><linearGradient id="g" x1="4" y1="4" x2="60" y2="60" gradientUnits="userSpaceOnUse">' +
            '<stop offset="0%" stop-color="' + p1 + '"/>' +
            '<stop offset="100%" stop-color="' + p2 + '"/>' +
          '</linearGradient></defs>' +
          '<rect x="2" y="2" width="60" height="60" rx="16" fill="url(#g)"/>' +
          '<path d="M21 14H40.5C47.8 14 51.8 18.2 50.6 24.1C49.9 27.6 47.6 29.9 44.6 31.1C49.0 32.4 51.8 36.4 50.4 42.3C48.9 48.2 44.0 51.5 36.5 51.5H14.5L19.8 44.3H36.3C40.1 44.3 42.2 42.6 42.7 40.0C43.2 37.4 41.3 35.8 37.6 35.8H37.0V29.6H38.5C41.5 29.6 43.1 28.2 43.5 25.8C43.9 23.5 42.3 21.8 39.0 21.8H24.6L21 14Z" fill="' + fg + '"/>' +
          '<path d="M21.4 23.6H27.8L22.6 34.4L16.2 36.8L21.4 23.6Z" fill="' + fg + '"/>' +
          '<path d="M15.6 41.8L27.8 29.8H32.6" stroke="' + fg + '" stroke-width="2.6" stroke-linecap="round"/>' +
          '<circle cx="35.8" cy="29.8" r="3.1" stroke="' + fg + '" stroke-width="2.3"/>' +
          '<path d="M15.2 48.0L25.0 38.4H29.4" stroke="' + fg + '" stroke-width="2.6" stroke-linecap="round"/>' +
          '<circle cx="32.6" cy="38.4" r="3.1" stroke="' + fg + '" stroke-width="2.3"/>' +
        '</svg>';
      link.href = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    } catch (_e) {}
  };

  // ===========================================================================
  // PART 2: STREAMLINED CODE STUDIO (REPLIT / LEETCODE / COLAB)
  // ===========================================================================
  let studioDrawerTab = 'drive';
  let studioGhPath = '';
  let studioActiveFileId = '';
  let lastScannedDriveFiles = [];

  window.toggleStudioFileDrawer = function (force) {
    const dr = document.getElementById('studioFileDrawer');
    const btn = document.getElementById('btnStudioFileDrawer');
    if (!dr) return;
    const next = typeof force === 'boolean' ? force : !dr.classList.contains('open');
    dr.classList.toggle('open', next);
    if (btn) btn.classList.toggle('active', next);
    if (next && studioDrawerTab === 'github') {
      const ghList = document.getElementById('studioGhTreeList');
      if (ghList && !ghList.dataset.loaded) loadStudioGitHubTree('');
    }
  };

  window.switchStudioDrawerTab = function (tab) {
    studioDrawerTab = tab === 'github' ? 'github' : 'drive';
    document.querySelectorAll('#studioFileDrawer .sfd-tab').forEach((b) => {
      b.classList.toggle('active', b.dataset.sfdtab === studioDrawerTab);
    });
    document.querySelectorAll('#studioFileDrawer .sfd-pane').forEach((p) => {
      p.classList.toggle('active', p.id === 'sfdPane_' + studioDrawerTab);
    });
    if (studioDrawerTab === 'github') {
      const ghList = document.getElementById('studioGhTreeList');
      if (ghList && !ghList.dataset.loaded) loadStudioGitHubTree(studioGhPath);
    }
  };

  window.toggleStudioDropdown = function (ev, which) {
    if (ev) { ev.stopPropagation(); }
    const aiMenu = document.getElementById('studioAiMenu');
    const toolsMenu = document.getElementById('studioToolsMenu');
    const target = which === 'ai' ? aiMenu : toolsMenu;
    const other = which === 'ai' ? toolsMenu : aiMenu;
    if (other) other.classList.remove('open');
    if (target) target.classList.toggle('open');
  };

  window.closeStudioDropdowns = function () {
    const aiMenu = document.getElementById('studioAiMenu');
    const toolsMenu = document.getElementById('studioToolsMenu');
    if (aiMenu) aiMenu.classList.remove('open');
    if (toolsMenu) toolsMenu.classList.remove('open');
  };

  window.renderStudioDriveFileList = function (files, errMsg) {
    const host = document.getElementById('studioDriveFileList');
    if (!host) return;
    lastScannedDriveFiles = Array.isArray(files) ? files : [];
    if (errMsg) {
      host.innerHTML = '<div class="state-box error" style="padding:12px;font-size:0.76rem">Lỗi quét Drive: ' + esc(errMsg) + '</div>';
      return;
    }
    if (!lastScannedDriveFiles.length) {
      host.innerHTML =
        '<div class="state-box" style="padding:14px 10px;font-size:0.76rem">' +
          'Chưa có tệp nào được quét.<br>Bấm <strong>↻ Quét</strong> để tải tệp của tuần từ Google Drive.' +
        '</div>';
      return;
    }
    host.innerHTML = lastScannedDriveFiles.map((f) => {
      const activeCls = f.id === studioActiveFileId ? ' active' : '';
      return (
        '<button type="button" class="sfd-file-item' + activeCls + '" onclick="openStudioDrawerDriveFile(\'' + esc(f.id) + '\')">' +
          '<span class="sfd-file-name">📄 ' + esc(f.name) + '</span>' +
          '<span class="sfd-file-meta"><span>' + esc(f.folder || '') + '</span><span>' + esc(f.updatedAt || '') + '</span></span>' +
        '</button>'
      );
    }).join('');
  };

  window.openStudioDrawerDriveFile = function (fileId) {
    studioActiveFileId = fileId;
    const sel = document.getElementById('csDriveFile');
    if (sel) sel.value = fileId;
    renderStudioDriveFileList(lastScannedDriveFiles);
    if (typeof openSelectedDriveFile === 'function') openSelectedDriveFile();
    if ((window.innerWidth || 1440) <= 900) toggleStudioFileDrawer(false);
  };

  window.loadStudioGitHubTree = async function (subPath) {
    studioGhPath = String(subPath || '').replace(/^\/+|\/+$/g, '');
    const listEl = document.getElementById('studioGhTreeList');
    const pathEl = document.getElementById('studioGhPath');
    if (pathEl) pathEl.textContent = '/' + (studioGhPath || 'root');
    if (!listEl) return;
    listEl.innerHTML = '<div class="state-box" style="padding:12px;font-size:0.76rem">Đang đọc cây thư mục GitHub...</div>';
    try {
      const resp = await fetch('https://api.github.com/repos/' + GH_OWNER + '/' + GH_REPO + '/contents/' + studioGhPath);
      if (!resp.ok) throw new Error('HTTP ' + resp.status);
      const items = await resp.json();
      if (!Array.isArray(items)) throw new Error('Không phải thư mục');
      items.sort((a, b) => (a.type === b.type ? a.name.localeCompare(b.name) : (a.type === 'dir' ? -1 : 1)));
      const rows = [];
      if (studioGhPath) {
        const parent = studioGhPath.split('/').slice(0, -1).join('/');
        rows.push('<button type="button" class="sfd-file-item" onclick="loadStudioGitHubTree(\'' + esc(parent) + '\')"><span class="sfd-file-name">⬆ .. (Quay lên)</span></button>');
      }
      items.forEach((it) => {
        if (it.type === 'dir') {
          rows.push('<button type="button" class="sfd-file-item" onclick="loadStudioGitHubTree(\'' + esc(it.path) + '\')"><span class="sfd-file-name">📁 ' + esc(it.name) + '</span><span class="sfd-file-meta"><span>Thư mục</span><span>→</span></span></button>');
        } else if (/\.(py|md|html|htm|css|js|json|txt|gs)$/i.test(it.name)) {
          rows.push('<button type="button" class="sfd-file-item" onclick="openStudioGhFile(\'' + esc(it.path) + '\')"><span class="sfd-file-name">📄 ' + esc(it.name) + '</span><span class="sfd-file-meta"><span>GitHub</span><span>Mở ▶</span></span></button>');
        }
      });
      listEl.dataset.loaded = '1';
      listEl.innerHTML = rows.join('') || '<div class="state-box" style="padding:12px;font-size:0.76rem">Không có tệp mã nguồn ở đây.</div>';
    } catch (err) {
      listEl.innerHTML = '<div class="state-box error" style="padding:12px;font-size:0.76rem">Không đọc được GitHub: ' + esc(err && err.message ? err.message : err) + '</div>';
    }
  };

  window.refreshStudioGitHubTree = function () {
    loadStudioGitHubTree(studioGhPath);
  };

  window.openStudioGhFile = function (path) {
    if (typeof loadGitHubFileToStudio === 'function') loadGitHubFileToStudio(path);
    if ((window.innerWidth || 1440) <= 900) toggleStudioFileDrawer(false);
  };

  window.openRegexFromStudio = function () {
    closeStudioDropdowns();
    switchView('practice', true);
    if (typeof switchPracticeSubtab === 'function') switchPracticeSubtab('regex');
  };

  function mountCleanCodeStudio() {
    const viewCode = document.getElementById('viewCode');
    if (!viewCode || viewCode.classList.contains('studio-rebuilt')) return;

    // 1. Build Slim 48px Toolbar + Optional Stdin + Collapsible File Drawer + IDE Canvas
    const slimBar = document.createElement('div');
    slimBar.id = 'studioSlimBar';
    slimBar.className = 'studio-slim-bar';
    slimBar.innerHTML =
      '<div class="studio-slim-left">' +
        '<button type="button" class="studio-drawer-btn" id="btnStudioFileDrawer" onclick="toggleStudioFileDrawer()" title="Mở / Đóng danh sách tệp Google Drive &amp; GitHub">📁 Tệp Drive / GitHub</button>' +
        '<div class="studio-filename-wrap" id="studioNameSlot"></div>' +
        '<div class="studio-lang-wrap" id="studioLangSlot"></div>' +
      '</div>' +
      '<div class="studio-slim-right">' +
        '<span id="studioRunSlot"></span>' +
        '<span id="studioSaveSlot"></span>' +
        '<div class="studio-dd-wrap">' +
          '<button type="button" class="btn" onclick="toggleStudioDropdown(event, \'ai\')" title="Trợ giúp AI cho đoạn mã đang mở">✨ Trợ giúp AI ▾</button>' +
          '<div class="studio-dd-menu" id="studioAiMenu">' +
            '<button type="button" class="studio-dd-item" onclick="closeStudioDropdowns(); runAiRubricReview();"><span>📋 AI Review theo Rubric</span></button>' +
            '<button type="button" class="studio-dd-item" onclick="closeStudioDropdowns(); runAiGeneratePytest();"><span>🧪 Sinh file Pytest</span></button>' +
            '<button type="button" class="studio-dd-item" onclick="closeStudioDropdowns(); askAiFixTraceback();"><span>🔧 Sửa lỗi Traceback</span></button>' +
            '<div class="studio-dd-sep"></div>' +
            '<button type="button" class="studio-dd-item" onclick="closeStudioDropdowns(); sendCodeToPrompt();"><span>✦ Đẩy sang Tạo Prompt AI</span></button>' +
          '</div>' +
        '</div>' +
        '<div class="studio-dd-wrap">' +
          '<button type="button" class="btn" onclick="toggleStudioDropdown(event, \'tools\')" title="Công cụ lập trình nâng cao">⚙ Công cụ ▾</button>' +
          '<div class="studio-dd-menu" id="studioToolsMenu">' +
            '<button type="button" class="studio-dd-item" onclick="closeStudioDropdowns(); toggleCodeSplitView();"><span>◫ Chia đôi Đề bài (Split)</span></button>' +
            '<button type="button" class="studio-dd-item" onclick="closeStudioDropdowns(); openDiffFromCodeStudio();"><span>⚖ So sánh Diff</span></button>' +
            '<button type="button" class="studio-dd-item" onclick="closeStudioDropdowns(); toggleMiniAutoGrade();"><span>🧪 Mini AutoGrade</span></button>' +
            '<button type="button" class="studio-dd-item" onclick="closeStudioDropdowns(); toggleCodeMirrorEditor();"><span>✨ Bật / Tắt CodeMirror 5</span></button>' +
            '<button type="button" class="studio-dd-item" onclick="openRegexFromStudio();"><span>🔎 Phòng test Regex</span></button>' +
            '<button type="button" class="studio-dd-item" onclick="closeStudioDropdowns(); formatCodeStudioIndent();"><span>📐 Căn lề chuẩn 4 spaces</span></button>' +
            '<div class="studio-dd-sep"></div>' +
            '<div class="studio-dd-snip-row" id="studioToolsSnipSlot"></div>' +
            '<div class="studio-dd-sep"></div>' +
            '<button type="button" class="studio-dd-item" onclick="closeStudioDropdowns(); loadCodeTemplate();"><span>📄 Nạp code mẫu</span></button>' +
            '<button type="button" class="studio-dd-item" onclick="closeStudioDropdowns(); clearConsole();"><span>🧹 Xóa Output</span></button>' +
          '</div>' +
        '</div>' +
      '</div>';

    const stdinSlot = document.createElement('div');
    stdinSlot.id = 'studioStdinSlot';
    stdinSlot.className = 'studio-stdin-slot';

    const ideBody = document.createElement('div');
    ideBody.id = 'studioIdeBody';
    ideBody.className = 'studio-ide-body';
    ideBody.innerHTML =
      '<aside class="studio-file-drawer" id="studioFileDrawer" aria-label="Tệp Google Drive và GitHub">' +
        '<div class="sfd-head">' +
          '<div class="sfd-tabs">' +
            '<button type="button" class="sfd-tab active" data-sfdtab="drive" onclick="switchStudioDrawerTab(\'drive\')">Google Drive</button>' +
            '<button type="button" class="sfd-tab" data-sfdtab="github" onclick="switchStudioDrawerTab(\'github\')">GitHub</button>' +
          '</div>' +
          '<button type="button" class="sb-collapse-btn" onclick="toggleStudioFileDrawer(false)" title="Đóng ngăn tệp">✕</button>' +
        '</div>' +
        '<div class="sfd-pane active" id="sfdPane_drive">' +
          '<div class="sfd-week-row" id="sfdWeekSlot"></div>' +
          '<div class="sfd-actions">' +
            '<button type="button" class="sfd-act-btn" onclick="scanDriveWeekFiles()" title="Quét lại tệp tuần này">↻ Quét lại</button>' +
            '<button type="button" class="sfd-act-btn" onclick="adminCreateSubFolder()" title="Tạo thư mục con (Admin)">+ Thư mục</button>' +
            '<button type="button" class="sfd-act-btn" onclick="adminRenameDriveFile()" title="Đổi tên tệp đang chọn (Admin)">✏ Đổi tên</button>' +
            '<button type="button" class="sfd-act-btn" onclick="adminTrashDriveFile()" title="Chuyển vào thùng rác (Admin)">🗑 Xóa tệp</button>' +
          '</div>' +
          '<div class="sfd-file-list" id="studioDriveFileList"></div>' +
          '<div class="sfd-foot-row" id="sfdSubSlot"><label for="csSubFolder">Thư mục lưu trên Drive</label></div>' +
        '</div>' +
        '<div class="sfd-pane" id="sfdPane_github">' +
          '<div style="display:flex;align-items:center;justify-content:space-between;gap:6px">' +
            '<code id="studioGhPath" style="font-size:0.74rem;color:var(--primary);overflow:hidden;text-overflow:ellipsis">/root</code>' +
            '<button type="button" class="sfd-act-btn" style="padding:4px 8px" onclick="refreshStudioGitHubTree()">↻</button>' +
          '</div>' +
          '<div class="sfd-file-list" id="studioGhTreeList"></div>' +
        '</div>' +
      '</aside>' +
      '<div class="studio-ide-canvas" id="studioIdeCanvas"></div>';

    // Insert cleanly at top of #viewCode
    viewCode.insertBefore(ideBody, viewCode.firstChild);
    viewCode.insertBefore(stdinSlot, ideBody);
    viewCode.insertBefore(slimBar, stdinSlot);

    // 2. Relocate live interactive nodes without losing any ID or handler
    const fnInp = document.getElementById('csFileName');
    const nameSlot = document.getElementById('studioNameSlot');
    if (fnInp && nameSlot) {
      fnInp.title = 'Bấm vào để sửa tên tệp trực tiếp';
      nameSlot.appendChild(fnInp);
    }

    const langSel = document.getElementById('extLangSel');
    const langSlot = document.getElementById('studioLangSlot');
    if (langSel && langSlot) {
      const shortLabels = {
        python: 'Python 3',
        html: 'HTML Live',
        c: 'C (Piston)',
        cpp: 'C++ (Piston)',
        java: 'Java (Piston)',
        csharp: 'C# (Piston)',
        sql: 'SQL (Piston)'
      };
      Array.prototype.forEach.call(langSel.options, (opt) => {
        if (shortLabels[opt.value]) opt.textContent = shortLabels[opt.value];
      });
      langSlot.appendChild(langSel);
    }

    const runBtn = document.getElementById('btnRunCode');
    const runSlot = document.getElementById('studioRunSlot');
    if (runBtn && runSlot) {
      runBtn.textContent = '▶ Chạy Code';
      runBtn.title = 'Chạy Code (Ctrl + Enter)';
      runSlot.appendChild(runBtn);
    }

    const saveBtn = document.getElementById('btnSaveDrive');
    const saveSlot = document.getElementById('studioSaveSlot');
    if (saveBtn && saveSlot) {
      saveBtn.textContent = '💾 Lưu Drive';
      saveBtn.classList.remove('btn-primary');
      saveBtn.title = 'Lưu tệp thẳng lên Google Drive (Ctrl + S)';
      saveSlot.appendChild(saveBtn);
    }

    const stdinWrap = document.getElementById('extStdinWrap');
    if (stdinWrap) stdinSlot.appendChild(stdinWrap);

    const csWeek = document.getElementById('csWeek');
    const weekSlot = document.getElementById('sfdWeekSlot');
    if (csWeek && weekSlot) weekSlot.appendChild(csWeek);

    const csSub = document.getElementById('csSubFolder');
    const subSlot = document.getElementById('sfdSubSlot');
    if (csSub && subSlot) subSlot.appendChild(csSub);

    const snipSel = document.getElementById('codeSnippetQuickSel');
    const snipSlot = document.getElementById('studioToolsSnipSlot');
    if (snipSel && snipSlot) {
      snipSel.addEventListener('change', () => closeStudioDropdowns());
      snipSlot.appendChild(snipSel);
    }

    const canvas = document.getElementById('studioIdeCanvas');
    const splitWrap = document.getElementById('codeSplitWrap') || viewCode.querySelector('.studio-split');
    if (canvas && splitWrap) canvas.appendChild(splitWrap);

    renderStudioDriveFileList([]);
    viewCode.classList.add('studio-rebuilt');
  }

  // ===========================================================================
  // PART 3: STREAMLINED PRACTICE HUB (3 CLEAN TABS — STUDY4 / QUIZLET / FCC)
  // ===========================================================================
  let activeCleanPracTab = 'exam_hub';
  let activeHandbookChip = 'all';

  const HANDBOOK_CHIP_MAP = {
    all: null,
    basic: ['Print/Types', 'Conditions', 'Loop', 'Function'],
    ds: ['List/Tuple', 'Dict/Set'],
    io: ['Strings/Regex', 'File I/O', 'Exception'],
    oop: ['Pytest', 'OOP']
  };

  function syncFlashcardProgress() {
    const fill = document.getElementById('fcCleanProgFill');
    const txt = document.getElementById('fcStatsBadge');
    if (!fill) return;
    try {
      const saved = JSON.parse(safeLocalGet('pyj_m1c_flashcards', '[]') || '[]');
      const total = Array.isArray(saved) && saved.length ? saved.length : 12;
      const now = Date.now();
      const mastered = Array.isArray(saved) && saved.length
        ? saved.filter((c) => (c.nextDue || 0) > now).length
        : 0;
      const pct = total ? Math.round((mastered / total) * 100) : 0;
      fill.style.width = pct + '%';
      const pctEl = document.getElementById('fcCleanProgPct');
      if (pctEl) pctEl.textContent = mastered + '/' + total + ' thẻ đã nhớ (' + pct + '%)';
      if (txt && !txt.textContent) txt.textContent = 'Cần ôn hôm nay: ' + (total - mastered) + ' / ' + total + ' thẻ';
    } catch (_e) {}
  }

  function syncLobbyVaultCount() {
    const badge = document.getElementById('pracLobbyVaultBadge');
    if (!badge) return;
    try {
      const raw = JSON.parse(safeLocalGet('pyj_m1c_wrong_vault', '[]') || '[]');
      const active = Array.isArray(raw) ? raw.filter((v) => !v.resolved).length : 0;
      badge.textContent = active > 0 ? (active + ' câu cần ôn lại') : '0 câu sai — rất tốt!';
    } catch (_e) {
      badge.textContent = '0 câu cần ôn';
    }
  }

  window.toggleFlashcardAddForm = function () {
    const pane = document.getElementById('pracPane_flashcards');
    const btn = document.getElementById('btnToggleFcAdd');
    if (!pane) return;
    const isOpen = pane.classList.toggle('fc-add-open');
    if (btn) btn.textContent = isOpen ? '✕ Đóng khung thêm thẻ' : '＋ Thêm thẻ mới';
  };

  window.startLobbyWeekQuiz = function () {
    const wk = document.getElementById('pracLobbyQuizWeek') ? document.getElementById('pracLobbyQuizWeek').value : '01';
    const cnt = document.getElementById('pracLobbyQuizCount') ? document.getElementById('pracLobbyQuizCount').value : '5';
    const qCnt = document.getElementById('quizCount');
    if (qCnt) qCnt.value = cnt;
    if (typeof openQuizModal === 'function') openQuizModal(wk);
  };

  window.openLobbySubMode = function (subKey, titleLabel) {
    const lobby = document.getElementById('pracExamLobby');
    const backBar = document.getElementById('pracSubBackBar');
    const backLbl = document.getElementById('pracSubBackTitle');
    if (lobby) lobby.style.display = 'none';
    if (backBar) backBar.classList.add('show');
    if (backLbl) backLbl.textContent = titleLabel || 'Chế độ ôn luyện';
    document.querySelectorAll('#viewPractice .practice-pane').forEach((p) => {
      p.classList.toggle('active', p.id === 'pracPane_' + subKey);
    });
  };

  window.returnToPracticeLobby = function () {
    switchCleanPracticeTab('exam_hub');
  };

  window.setHandbookChip = function (chipKey) {
    activeHandbookChip = chipKey || 'all';
    document.querySelectorAll('#handbookChips .yt-chip').forEach((b) => {
      b.classList.toggle('active', b.dataset.hbchip === activeHandbookChip);
    });
    renderCleanHandbook();
  };

  window.toggleHandbookAddSnippet = function () {
    const wrap = document.getElementById('handbookAddSnipWrap');
    const btn = document.getElementById('btnHbAddSnip');
    if (!wrap) return;
    const open = wrap.classList.toggle('open');
    if (btn) btn.textContent = open ? '✕ Đóng thêm Snippet' : '＋ Thêm Snippet';
  };

  window.renderCleanHandbook = function () {
    const grid = document.getElementById('handbookUnifiedGrid');
    if (!grid) return;
    const q = (document.getElementById('handbookSearchInp') ? document.getElementById('handbookSearchInp').value : '').trim().toLowerCase();

    // Ensure source cheat & snippet panes have rendered so we reuse their exact live cards/handlers
    if (typeof filterCheatSheet === 'function') {
      const csInp = document.getElementById('cheatSearchInp');
      const csCat = document.getElementById('cheatCatSel');
      if (csInp) csInp.value = '';
      if (csCat) csCat.value = 'all';
      filterCheatSheet();
    }

    const cards = [];
    if (activeHandbookChip !== 'snippets') {
      const allowedCats = HANDBOOK_CHIP_MAP[activeHandbookChip] || null;
      const srcCheat = document.getElementById('cheatGridArea');
      if (srcCheat) {
        srcCheat.querySelectorAll('.cheat-card').forEach((node) => {
          const catEl = node.querySelector('.badge-chip');
          const catTxt = catEl ? catEl.textContent.trim() : '';
          if (allowedCats && allowedCats.indexOf(catTxt) === -1) return;
          if (q && node.textContent.toLowerCase().indexOf(q) === -1) return;
          cards.push(node.outerHTML);
        });
      }
    }

    if (activeHandbookChip === 'all' || activeHandbookChip === 'snippets') {
      const srcSnip = document.getElementById('snippetListArea');
      if (srcSnip) {
        srcSnip.querySelectorAll('.cheat-card').forEach((node) => {
          if (q && node.textContent.toLowerCase().indexOf(q) === -1) return;
          cards.push(node.outerHTML);
        });
      }
    }

    grid.innerHTML = cards.length
      ? cards.join('')
      : '<div class="state-box" style="grid-column:1/-1">Không tìm thấy cú pháp hoặc đoạn mã mẫu phù hợp.</div>';
  };

  window.switchCleanPracticeTab = function (tabKey) {
    activeCleanPracTab = tabKey || 'exam_hub';
    const header = document.getElementById('pracCleanHeader');
    const lobby = document.getElementById('pracExamLobby');
    const handbook = document.getElementById('pracCleanHandbook');
    const backBar = document.getElementById('pracSubBackBar');

    if (header) header.style.display = 'flex';
    if (backBar) backBar.classList.remove('show');
    document.querySelectorAll('#pracCleanTabs .prac-ctab').forEach((b) => {
      b.classList.toggle('active', b.dataset.ctab === activeCleanPracTab);
    });
    document.querySelectorAll('#viewPractice .practice-pane').forEach((p) => p.classList.remove('active'));
    if (lobby) lobby.style.display = 'none';
    if (handbook) handbook.style.display = 'none';

    if (activeCleanPracTab === 'exam_hub') {
      syncLobbyVaultCount();
      if (lobby) lobby.style.display = 'block';
    } else if (activeCleanPracTab === 'flashcards') {
      const fcPane = document.getElementById('pracPane_flashcards');
      if (fcPane) fcPane.classList.add('active');
      syncFlashcardProgress();
    } else if (activeCleanPracTab === 'handbook') {
      if (handbook) handbook.style.display = 'block';
      renderCleanHandbook();
    }
  };

  function mountCleanPracticeHub() {
    const viewPrac = document.getElementById('viewPractice');
    if (!viewPrac || viewPrac.classList.contains('prac-rebuilt')) return;

    const weekOpts = getActiveWeeks().map((w) => '<option value="' + esc(w.num) + '">Tuần ' + esc(w.num) + ' — ' + esc(w.title) + '</option>').join('');

    // 1. Top 3-tab Navigation Header
    const cleanHead = document.createElement('div');
    cleanHead.id = 'pracCleanHeader';
    cleanHead.className = 'prac-clean-header';
    cleanHead.innerHTML =
      '<div class="prac-clean-tabs" id="pracCleanTabs" role="tablist" aria-label="3 mục ôn luyện chính">' +
        '<button type="button" class="prac-ctab active" data-ctab="exam_hub" onclick="switchCleanPracticeTab(\'exam_hub\')" role="tab">📝 Luyện đề &amp; Kiểm tra</button>' +
        '<button type="button" class="prac-ctab" data-ctab="flashcards" onclick="switchCleanPracticeTab(\'flashcards\')" role="tab">🃏 Thẻ ghi nhớ (Flashcards)</button>' +
        '<button type="button" class="prac-ctab" data-ctab="handbook" onclick="switchCleanPracticeTab(\'handbook\')" role="tab">📘 Sổ tay cú pháp</button>' +
      '</div>';

    // 2. Contextual Back Bar for Sub-views (Exam / Vault / Azota / Focused Tools)
    const backBar = document.createElement('div');
    backBar.id = 'pracSubBackBar';
    backBar.className = 'prac-sub-backbar';
    backBar.innerHTML =
      '<strong id="pracSubBackTitle" style="font-size:0.9rem">Luyện đề &amp; Kiểm tra</strong>' +
      '<button type="button" class="btn" id="btnPracBack" onclick="returnToPracticeLobby()">← Quay lại Luyện đề</button>';

    // 3. Tab 1: Study4 3-Card Mode Lobby
    const lobby = document.createElement('div');
    lobby.id = 'pracExamLobby';
    lobby.innerHTML =
      '<div class="prac-lobby-grid">' +
        '<article class="prac-lobby-card">' +
          '<div class="prac-lobby-ic">✦</div>' +
          '<h3>Trắc nghiệm theo tuần</h3>' +
          '<p>Chọn nhanh 1 tuần học và số câu hỏi (3–10 câu), tạo đề bằng AI Gemini hoặc kho Offline, chấm điểm thang 10 kèm giải thích.</p>' +
          '<div class="prac-lobby-mini-pickers">' +
            '<select id="pracLobbyQuizWeek" aria-label="Chọn tuần kiểm tra">' + weekOpts + '</select>' +
            '<select id="pracLobbyQuizCount" aria-label="Số câu hỏi"><option value="3">3 câu</option><option value="5" selected>5 câu</option><option value="8">8 câu</option><option value="10">10 câu</option></select>' +
          '</div>' +
          '<button type="button" class="btn btn-primary btn-lg" onclick="startLobbyWeekQuiz()">Bắt đầu làm bài ▶</button>' +
        '</article>' +

        '<article class="prac-lobby-card">' +
          '<div class="prac-lobby-ic">⏱</div>' +
          '<h3>Phòng thi bấm giờ</h3>' +
          '<p>Trộn nhiều tuần cùng lúc, đảo ngẫu nhiên thứ tự đáp án A/B/C/D, đếm ngược 10–30 phút và tự nộp bài chấm điểm khi hết giờ.</p>' +
          '<div style="display:flex;gap:6px;flex-wrap:wrap"><span class="badge-chip">Trộn đa tuần</span><span class="badge-chip">Đếm ngược</span></div>' +
          '<button type="button" class="btn btn-primary btn-lg" onclick="openLobbySubMode(\'exam\', \'⏱ Phòng thi bấm giờ\')">Vào phòng thi ▶</button>' +
        '</article>' +

        '<article class="prac-lobby-card">' +
          '<div class="prac-lobby-ic">🧠</div>' +
          '<h3>Kho câu làm sai</h3>' +
          '<p>Tự động gom mọi câu bạn từng trả lời nhầm trong các bài kiểm tra để ôn lại trọng điểm và đánh dấu khi đã nắm vững.</p>' +
          '<div><span class="badge-chip" id="pracLobbyVaultBadge">0 câu cần ôn</span></div>' +
          '<button type="button" class="btn btn-lg" onclick="openLobbySubMode(\'vault\', \'🧠 Kho câu làm sai\')">Ôn lại câu sai ▶</button>' +
        '</article>' +
      '</div>' +
      '<div class="prac-lobby-foot">' +
        '<span>Cần xuất bộ đề sạch để nhập lên hệ thống kiểm tra ngoài?</span>' +
        '<button type="button" class="btn" onclick="openLobbySubMode(\'azota\', \'📄 Xuất bộ đề chuẩn Azota\')">📄 Xuất đề chuẩn Azota (.txt)</button>' +
      '</div>';

    // 4. Tab 3: Unified Handbook (Cheat Sheet + Snippets)
    const handbook = document.createElement('div');
    handbook.id = 'pracCleanHandbook';
    handbook.style.display = 'none';
    handbook.innerHTML =
      '<div class="handbook-toolbar">' +
        '<input id="handbookSearchInp" class="handbook-search" type="search" placeholder="Tìm nhanh cú pháp Python, OOP, Regex, Pytest, CSV/JSON..." oninput="renderCleanHandbook()" autocomplete="off">' +
        '<button type="button" class="btn btn-lg" id="btnHbAddSnip" onclick="toggleHandbookAddSnippet()">＋ Thêm Snippet</button>' +
      '</div>' +
      '<div class="handbook-chips" id="handbookChips" role="tablist" aria-label="Lọc sổ tay cú pháp">' +
        '<button type="button" class="yt-chip active" data-hbchip="all" onclick="setHandbookChip(\'all\')">Tất cả</button>' +
        '<button type="button" class="yt-chip" data-hbchip="basic" onclick="setHandbookChip(\'basic\')">Cơ bản</button>' +
        '<button type="button" class="yt-chip" data-hbchip="ds" onclick="setHandbookChip(\'ds\')">Cấu trúc dữ liệu</button>' +
        '<button type="button" class="yt-chip" data-hbchip="io" onclick="setHandbookChip(\'io\')">Regex &amp; File</button>' +
        '<button type="button" class="yt-chip" data-hbchip="oop" onclick="setHandbookChip(\'oop\')">OOP &amp; Pytest</button>' +
        '<button type="button" class="yt-chip" data-hbchip="snippets" onclick="setHandbookChip(\'snippets\')">Snippets của tôi</button>' +
      '</div>' +
      '<div class="handbook-add-snip" id="handbookAddSnipWrap"></div>' +
      '<div class="handbook-grid" id="handbookUnifiedGrid"></div>';

    // Insert cleanly at top of #viewPractice
    viewPrac.insertBefore(handbook, viewPrac.firstChild);
    viewPrac.insertBefore(lobby, handbook);
    viewPrac.insertBefore(backBar, lobby);
    viewPrac.insertBefore(cleanHead, backBar);

    // Move custom snippet creator panel from #pracPane_snippets into collapsible #handbookAddSnipWrap
    const snipPane = document.getElementById('pracPane_snippets');
    const snipCreator = snipPane ? snipPane.querySelector('.card-panel') : null;
    const addSnipWrap = document.getElementById('handbookAddSnipWrap');
    if (snipCreator && addSnipWrap) {
      addSnipWrap.appendChild(snipCreator);
      const origAddSnip = window.addCustomSnippet;
      if (typeof origAddSnip === 'function') {
        window.addCustomSnippet = function () {
          origAddSnip();
          renderCleanHandbook();
        };
      }
      const origDelSnip = window.deleteCustomSnippet;
      if (typeof origDelSnip === 'function') {
        window.deleteCustomSnippet = function (id) {
          origDelSnip(id);
          renderCleanHandbook();
        };
      }
    }

    // Transform Tab 2 (#pracPane_flashcards) into Quizlet Minimalist Centered Stage
    const fcPane = document.getElementById('pracPane_flashcards');
    if (fcPane) {
      fcPane.classList.add('fc-quizlet-mode');
      const firstCard = fcPane.querySelector('.study-grid > .card-panel:first-child');
      if (firstCard && !document.getElementById('fcCleanTopBar')) {
        const topProg = document.createElement('div');
        topProg.id = 'fcCleanTopBar';
        topProg.className = 'fc-top-prog';
        topProg.innerHTML =
          '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap">' +
            '<span id="fcCleanProgPct" style="font-size:0.78rem;font-weight:700;color:var(--muted)">0/12 thẻ đã nhớ (0%)</span>' +
            '<button type="button" class="btn" id="btnToggleFcAdd" onclick="toggleFlashcardAddForm()">＋ Thêm thẻ mới</button>' +
          '</div>' +
          '<div class="fc-prog-track"><div class="fc-prog-fill" id="fcCleanProgFill"></div></div>';
        firstCard.insertBefore(topProg, firstCard.firstChild);
      }
      const origRate = window.rateFlashcard;
      if (typeof origRate === 'function') {
        window.rateFlashcard = function (lvl) {
          origRate(lvl);
          syncFlashcardProgress();
        };
      }
      const origAddFc = window.addCustomFlashcard;
      if (typeof origAddFc === 'function') {
        window.addCustomFlashcard = function () {
          origAddFc();
          syncFlashcardProgress();
          fcPane.classList.remove('fc-add-open');
          const b = document.getElementById('btnToggleFcAdd');
          if (b) b.textContent = '＋ Thêm thẻ mới';
        };
      }
    }

    // Wrap switchPracticeSubtab so deep links (Regex Lab, Heatmap, Skill Tree, Azota, Vault, Exam, Snippets) all route cleanly!
    const origSwitchPrac = window.switchPracticeSubtab;
    window.switchPracticeSubtab = function (key) {
      if (typeof origSwitchPrac === 'function') origSwitchPrac(key);
      const header = document.getElementById('pracCleanHeader');
      const lobbyEl = document.getElementById('pracExamLobby');
      const hbEl = document.getElementById('pracCleanHandbook');
      const backEl = document.getElementById('pracSubBackBar');
      const backTitle = document.getElementById('pracSubBackTitle');
      const backBtn = document.getElementById('btnPracBack');

      if (key === 'exam_hub') {
        switchCleanPracticeTab('exam_hub');
        return;
      }
      if (key === 'flashcards') {
        switchCleanPracticeTab('flashcards');
        return;
      }
      if (key === 'cheat' || key === 'handbook') {
        switchCleanPracticeTab('handbook');
        setHandbookChip('all');
        return;
      }
      if (key === 'snippets') {
        switchCleanPracticeTab('handbook');
        setHandbookChip('snippets');
        return;
      }
      if (key === 'exam' || key === 'vault' || key === 'azota') {
        if (header) header.style.display = 'flex';
        document.querySelectorAll('#pracCleanTabs .prac-ctab').forEach((b) => b.classList.toggle('active', b.dataset.ctab === 'exam_hub'));
        if (hbEl) hbEl.style.display = 'none';
        const titles = { exam: '⏱ Phòng thi bấm giờ', vault: '🧠 Kho câu làm sai', azota: '📄 Xuất đề chuẩn Azota' };
        if (backBtn) { backBtn.textContent = '← Quay lại Luyện đề'; backBtn.setAttribute('onclick', 'returnToPracticeLobby()'); }
        openLobbySubMode(key, titles[key]);
        return;
      }
      // Separated tools (Regex Lab -> DevTools/Code Studio; Heatmap & Skill Tree -> Analytics)
      if (key === 'regex' || key === 'heatmap' || key === 'skilltree') {
        if (header) header.style.display = 'none';
        if (lobbyEl) lobbyEl.style.display = 'none';
        if (hbEl) hbEl.style.display = 'none';
        const toolTitles = {
          regex: '🔎 Phòng test Regex (Công cụ lập trình nâng cao)',
          heatmap: '🔥 Chuỗi ngày học & Bản đồ nhiệt 365 ngày',
          skilltree: '🌿 Sơ đồ Cây kỹ năng 15 tuần'
        };
        if (backTitle) backTitle.textContent = toolTitles[key] || 'Công cụ mở rộng';
        if (backBtn) {
          if (key === 'regex') {
            backBtn.textContent = '← Quay lại Code Studio';
            backBtn.setAttribute('onclick', "switchView('code', true)");
          } else {
            backBtn.textContent = '← Về Trang chủ';
            backBtn.setAttribute('onclick', "switchView('catalog', true)");
          }
        }
        if (backEl) backEl.classList.add('show');
        document.querySelectorAll('#viewPractice .practice-pane').forEach((p) => {
          p.classList.toggle('active', p.id === 'pracPane_' + key);
        });
      }
    };

    viewPrac.classList.add('prac-rebuilt');
    switchCleanPracticeTab('exam_hub');
  }

  // ===========================================================================
  // PART 4: CHAT-FIRST GIA SƯ AI (CHATGPT / CLAUDE / NOTEBOOKLM)
  // ===========================================================================
  let activeAiHubMode = 'chat';

  function syncAiEmptyState() {
    const cw = document.getElementById('chatWindow');
    if (!cw) return;
    const hasUserOrHistory = (Array.isArray(chatHistory) && chatHistory.length > 0) ||
      Boolean(document.querySelector('#chatMessages .chat-msg.user'));
    cw.classList.toggle('ai-is-empty', !hasUserOrHistory);
  }

  window.mountChatWindowInSlot = function (slot) {
    const cw = document.getElementById('chatWindow');
    const hubMount = document.getElementById('aiHubChatMount');
    const rightMount = document.getElementById('rpPane_copilot');
    if (!cw) return;

    if (slot === 'hub' && hubMount) {
      if (cw.parentNode !== hubMount) hubMount.appendChild(cw);
      cw.classList.add('ai-hub-stage');
      syncAiEmptyState();
    } else if (rightMount) {
      if (cw.parentNode !== rightMount) rightMount.appendChild(cw);
      cw.classList.remove('ai-hub-stage');
      cw.classList.remove('ai-is-empty');
    }
  };

  window.switchAiHubMode = function (mode) {
    activeAiHubMode = mode === 'prompt' ? 'prompt' : 'chat';
    document.querySelectorAll('#viewPrompt .ai-seg-btn').forEach((b) => {
      b.classList.toggle('active', b.dataset.aimode === activeAiHubMode);
    });
    const paneChat = document.getElementById('aiModeChat');
    const panePrompt = document.getElementById('aiModePrompt');
    const topActs = document.getElementById('aiHubChatActions');
    if (paneChat) paneChat.classList.toggle('active', activeAiHubMode === 'chat');
    if (panePrompt) panePrompt.classList.toggle('active', activeAiHubMode === 'prompt');
    if (topActs) topActs.style.display = activeAiHubMode === 'chat' ? 'flex' : 'none';

    if (typeof toggleRightPanel === 'function') toggleRightPanel(false);
    if (activeAiHubMode === 'chat') {
      mountChatWindowInSlot('hub');
      syncAiEmptyState();
    } else {
      toggleAiHistoryDrawer(false);
      if (typeof buildAiPrompt === 'function') buildAiPrompt();
    }
  };

  window.startNewAiChatFromHub = function () {
    if (typeof clearChatBot === 'function') clearChatBot();
    const box = document.getElementById('chatMessages');
    if (box) box.innerHTML = '';
    chatHistory = [];
    syncAiEmptyState();
    const inp = document.getElementById('chatInput');
    if (inp) inp.focus();
    showToast('Đã tạo cuộc trò chuyện mới');
  };

  window.sendAiStarter = function (kind) {
    const sel = document.getElementById('chatWeekCtx');
    const wkVal = sel ? sel.value : 'all';
    const wkLabel = (wkVal && wkVal !== 'all') ? ('Tuần ' + wkVal) : 'chương trình Python Journey hiện tại';
    const studioCode = document.getElementById('codeEditor') ? document.getElementById('codeEditor').value.trim() : '';

    let promptText = '';
    if (kind === 'explain') {
      promptText = 'Hãy giải thích ngắn gọn, dễ hiểu các khái niệm trọng tâm của ' + wkLabel + ' kèm 1 ví dụ Python minh họa.';
    } else if (kind === 'debug') {
      promptText = studioCode
        ? ('Hãy kiểm tra giúp mình đoạn code Python đang mở ở Code Studio xem có lỗi logic hay bug nào không:\n\n' + studioCode.slice(0, 1200))
        : ('Mình đang gặp lỗi khi làm bài ' + wkLabel + '. Hãy hướng dẫn mình cách đọc Traceback và 3 lỗi phổ biến nhất cần kiểm tra trước.');
    } else if (kind === 'quiz5') {
      promptText = 'Hãy tạo 5 câu hỏi trắc nghiệm ngắn (A/B/C/D) để kiểm tra kiến thức ' + wkLabel + ', cuối cùng mới hiện đáp án và giải thích ngắn.';
    } else {
      promptText = 'KHÔNG giải hộ ngay. Hãy gợi ý hướng tư duy từng bước để mình tự hoàn thành bài tập ' + wkLabel + '.';
    }
    if (typeof dispatchChatMessage === 'function') dispatchChatMessage(promptText);
  };

  window.toggleAiHistoryDrawer = function (force) {
    const dr = document.getElementById('aiHistoryDrawer');
    const btn = document.getElementById('btnToggleAiHistory');
    if (!dr) return;
    const next = typeof force === 'boolean' ? force : !dr.classList.contains('open');
    dr.classList.toggle('open', next);
    if (btn) btn.classList.toggle('active', next);
    if (next) refreshAiHubHistory();
  };

  window.refreshAiHubHistory = function () {
    const listEl = document.getElementById('aiHubHistoryList');
    if (!listEl) return;
    if (typeof google === 'undefined' || !google.script || !google.script.run) {
      listEl.innerHTML =
        '<div class="state-box" style="padding:14px;font-size:0.77rem">' +
          'Lịch sử chat nhiều phiên đồng bộ với Google Sheets (<code>AI_Chats</code>) khi chạy trên Web App Google Apps Script.' +
        '</div>';
      return;
    }
    listEl.innerHTML = '<div class="state-box" style="padding:12px;font-size:0.77rem">Đang tải lịch sử trò chuyện...</div>';
    if (typeof loadChatSessionsList === 'function') loadChatSessionsList();
    google.script.run
      .withSuccessHandler((res) => {
        const list = (res && Array.isArray(res.sessions)) ? res.sessions : (Array.isArray(res) ? res : []);
        if (!list.length) {
          listEl.innerHTML = '<div class="state-box" style="padding:14px;font-size:0.77rem">Chưa có phiên chat nào được lưu. Bấm nút <strong>💾 Lưu</strong> ở trên để lưu lại cuộc trò chuyện này.</div>';
          return;
        }
        listEl.innerHTML = list.map((s) => (
          '<div class="ai-hist-item">' +
            '<strong title="' + esc(s.title) + '">' + esc(s.title) + '</strong>' +
            '<small>' + esc(s.updatedAt || '') + (s.count ? (' · ' + s.count + ' tin') : '') + '</small>' +
            '<div class="btn-bar" style="gap:4px;margin-top:2px">' +
              '<button type="button" class="btn btn-primary" style="padding:3px 9px;font-size:0.72rem" onclick="openSavedChatSession(\'' + esc(s.id) + '\')">Mở</button>' +
              '<button type="button" class="btn" style="padding:3px 8px;font-size:0.72rem" onclick="renameSavedChatSession(\'' + esc(s.id) + '\')">Đổi tên</button>' +
              '<button type="button" class="btn" style="padding:3px 8px;font-size:0.72rem" onclick="deleteSavedChatSession(\'' + esc(s.id) + '\')">Xóa</button>' +
            '</div>' +
          '</div>'
        )).join('');
      })
      .withFailureHandler((err) => {
        listEl.innerHTML = '<div class="state-box error" style="padding:12px;font-size:0.76rem">Lỗi tải lịch sử: ' + esc(err && err.message ? err.message : err) + '</div>';
      })
      .listAiChatSessions();
  };

  function mountCleanAiHub() {
    const msgBox = document.getElementById('chatMessages');
    if (msgBox && typeof MutationObserver !== 'undefined') {
      const obs = new MutationObserver(() => syncAiEmptyState());
      obs.observe(msgBox, { childList: true });
    }

    const origClear = window.clearChatBot;
    if (typeof origClear === 'function') {
      window.clearChatBot = function () {
        origClear();
        if (document.body.dataset.view === 'prompt') {
          const box = document.getElementById('chatMessages');
          if (box) box.innerHTML = '';
        }
        syncAiEmptyState();
      };
    }

    // Outside click & Escape handler for Studio dropdowns
    document.addEventListener('click', function (e) {
      const slim = document.getElementById('studioSlimBar');
      if (slim && !slim.contains(e.target)) closeStudioDropdowns();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        closeStudioDropdowns();
        toggleAiHistoryDrawer(false);
      }
    });
  }

  // ===========================================================================
  // BOOT & EVENT WIRING
  // ===========================================================================
  PYJ.on('driveFilesScanned', function (info) {
    renderStudioDriveFileList((info && info.files) || [], info && info.error);
  });

  PYJ.on('dataLoaded', function () {
    const sel = document.getElementById('pracLobbyQuizWeek');
    if (sel) {
      const prev = sel.value || '01';
      sel.innerHTML = getActiveWeeks().map((w) => '<option value="' + esc(w.num) + '">Tuần ' + esc(w.num) + ' — ' + esc(w.title) + '</option>').join('');
      sel.value = prev;
    }
    syncLobbyVaultCount();
  });

  PYJ.on('quizSubmitted', function () {
    syncLobbyVaultCount();
  });

  PYJ.on('themeApplied', function (ev) {
    updateBTechFavicon(ev && ev.theme);
  });

  PYJ.on('afterBoot', function () {
    updateBTechFavicon();
    mountCleanCodeStudio();
    mountCleanPracticeHub();
    mountCleanAiHub();
  });
})();
