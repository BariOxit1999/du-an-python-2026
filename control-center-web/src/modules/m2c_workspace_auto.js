// =============================================================================
// STAGE 2C — GOOGLE WORKSPACE & TỰ ĐỘNG HÓA (#61 - #70)
// =============================================================================
(function () {
  const AI_CFG_KEY = 'pyj_m2c_ai_cfg';
  let kanbanTasks = [];
  let draggedTaskId = null;
  let resourceItems = [];

  // --- #61 AI Model / Temperature / Length Config Panel ---
  function loadAiConfig() {
    try {
      const saved = JSON.parse(safeLocalGet(AI_CFG_KEY, 'null') || 'null');
      if (saved && typeof saved === 'object') {
        window.PYJ_AI_CONFIG = Object.assign({ model: 'gemini-3.5-flash-lite', temperature: 0.45, lengthMode: 'vừa' }, saved);
      }
    } catch (_e) {}
  }

  window.updateAiConfigUI = function () {
    const m = document.getElementById('aiCfgModelSel');
    const t = document.getElementById('aiCfgTempRange');
    const l = document.getElementById('aiCfgLenSel');
    const tv = document.getElementById('aiCfgTempVal');
    if (m) window.PYJ_AI_CONFIG.model = m.value;
    if (t) window.PYJ_AI_CONFIG.temperature = parseFloat(t.value) || 0.45;
    if (l) window.PYJ_AI_CONFIG.lengthMode = l.value;
    if (tv) tv.textContent = Number(window.PYJ_AI_CONFIG.temperature).toFixed(2);
    safeLocalSet(AI_CFG_KEY, JSON.stringify(window.PYJ_AI_CONFIG));
    const sub = document.getElementById('chatHeaderSub');
    if (sub && chatMode === 'gemini') {
      sub.textContent = 'AI Studio (' + window.PYJ_AI_CONFIG.model + ') · T=' + window.PYJ_AI_CONFIG.temperature;
    }
  };

  // --- #62 Drag & Drop Kanban Board (Kanban_Tasks Sheet) ---
  window.loadKanbanBoard = function () {
    if (typeof google === 'undefined' || !google.script || !google.script.run) {
      if (!kanbanTasks.length) {
        kanbanTasks = [
          { TaskId: 'kb-local-1', Title: 'Hoàn thiện bài tập Week 14 OOP', Status: 'done', Week: '14', Note: 'PASS pytest' },
          { TaskId: 'kb-local-2', Title: 'Thiết kế kiến trúc Capstone Week 15', Status: 'doing', Week: '15', Note: 'Bám sát FINAL_PROJECT.md' },
          { TaskId: 'kb-local-3', Title: 'Chuẩn bị demo & AI_USAGE.md', Status: 'todo', Week: '15', Note: 'Demo 5–8 phút' }
        ];
      }
      renderKanbanBoard();
      return;
    }
    google.script.run
      .withSuccessHandler((res) => {
        kanbanTasks = (res && res.tasks) || [];
        renderKanbanBoard();
      })
      .withFailureHandler((err) => showToast('Lỗi tải Kanban: ' + (err && err.message ? err.message : err)))
      .getKanbanTasks();
  };

  function renderKanbanBoard() {
    const cols = { todo: document.getElementById('kbCol_todo'), doing: document.getElementById('kbCol_doing'), done: document.getElementById('kbCol_done') };
    ['todo', 'doing', 'done'].forEach((st) => {
      const box = cols[st];
      if (!box) return;
      const items = kanbanTasks.filter((t) => (t.Status || 'todo') === st);
      const cnt = document.getElementById('kbCnt_' + st);
      if (cnt) cnt.textContent = String(items.length);
      box.innerHTML = items.map((t) => (
        '<div class="kanban-card" draggable="true" ondragstart="onKanbanDragStart(event,\'' + esc(t.TaskId) + '\')">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px">' +
            '<span class="badge-chip">W' + esc(t.Week || '15') + '</span>' +
            '<div class="btn-bar">' +
              (st !== 'todo' ? '<button type="button" class="btn" onclick="moveKanbanStatus(\'' + esc(t.TaskId) + '\',\'' + (st === 'done' ? 'doing' : 'todo') + '\')">←</button>' : '') +
              (st !== 'done' ? '<button type="button" class="btn" onclick="moveKanbanStatus(\'' + esc(t.TaskId) + '\',\'' + (st === 'todo' ? 'doing' : 'done') + '\')">→</button>' : '') +
              '<button type="button" class="btn" onclick="deleteKanbanCard(\'' + esc(t.TaskId) + '\')">✕</button>' +
            '</div>' +
          '</div>' +
          '<strong>' + esc(t.Title) + '</strong>' +
          (t.Note ? '<small style="color:var(--muted)">' + esc(t.Note) + '</small>' : '') +
        '</div>'
      )).join('') || '<div style="font-size:0.76rem;color:var(--muted);text-align:center;padding:18px">Kéo thả thẻ vào đây</div>';
    });
  }

  window.onKanbanDragStart = function (ev, id) {
    draggedTaskId = id;
    if (ev && ev.dataTransfer) ev.dataTransfer.setData('text/plain', id);
  };

  window.onKanbanDragOver = function (ev) {
    ev.preventDefault();
    if (ev.currentTarget) ev.currentTarget.classList.add('drag-over');
  };

  window.onKanbanDragLeave = function (ev) {
    if (ev.currentTarget) ev.currentTarget.classList.remove('drag-over');
  };

  window.onKanbanDrop = function (ev, newStatus) {
    ev.preventDefault();
    if (ev.currentTarget) ev.currentTarget.classList.remove('drag-over');
    const id = draggedTaskId || (ev.dataTransfer ? ev.dataTransfer.getData('text/plain') : '');
    if (id) moveKanbanStatus(id, newStatus);
  };

  window.moveKanbanStatus = function (id, newStatus) {
    const task = kanbanTasks.find((t) => t.TaskId === id);
    if (!task) return;
    task.Status = newStatus;
    renderKanbanBoard();
    if (typeof google === 'undefined' || !google.script || !google.script.run) return;
    if (!ensureAdminOrPrompt('Đăng nhập Admin để đồng bộ trạng thái Kanban lên Google Sheets.')) return;
    google.script.run
      .withSuccessHandler(() => showToast('Đã đồng bộ Kanban lên Google Sheets!'))
      .withFailureHandler((err) => { if (!handleAdminErrorIfNeeded(err)) showToast('Lỗi Kanban: ' + (err && err.message ? err.message : err)); })
      .saveKanbanTask(task, adminSession.token);
  };

  window.addKanbanCard = function () {
    const title = (document.getElementById('kbTitleInp').value || '').trim();
    const week = document.getElementById('kbWeekInp').value || '15';
    const status = document.getElementById('kbStatusInp').value || 'todo';
    const note = (document.getElementById('kbNoteInp').value || '').trim();
    if (!title) { showToast('Nhập tiêu đề công việc trước nhé'); return; }
    const obj = { TaskId: 'kb-' + Date.now(), Title: title, Status: status, Week: week, Note: note };
    if (typeof google === 'undefined' || !google.script || !google.script.run) {
      kanbanTasks.push(obj);
      renderKanbanBoard();
      document.getElementById('kbTitleInp').value = '';
      document.getElementById('kbNoteInp').value = '';
      return;
    }
    if (!ensureAdminOrPrompt('Đăng nhập Admin để thêm thẻ Kanban vào Google Sheets.')) return;
    google.script.run
      .withSuccessHandler(() => {
        document.getElementById('kbTitleInp').value = '';
        document.getElementById('kbNoteInp').value = '';
        showToast('Đã lưu thẻ Kanban lên Google Sheets!');
        loadKanbanBoard();
      })
      .withFailureHandler((err) => { if (!handleAdminErrorIfNeeded(err)) showToast('Lỗi thêm thẻ: ' + (err && err.message ? err.message : err)); })
      .saveKanbanTask(obj, adminSession.token);
  };

  window.deleteKanbanCard = function (id) {
    if (typeof google === 'undefined' || !google.script || !google.script.run) {
      kanbanTasks = kanbanTasks.filter((t) => t.TaskId !== id);
      renderKanbanBoard();
      return;
    }
    if (!ensureAdminOrPrompt('Đăng nhập Admin để xóa thẻ Kanban.')) return;
    google.script.run
      .withSuccessHandler(() => { showToast('Đã xóa thẻ Kanban'); loadKanbanBoard(); })
      .withFailureHandler((err) => { if (!handleAdminErrorIfNeeded(err)) showToast('Lỗi xóa: ' + (err && err.message ? err.message : err)); })
      .deleteKanbanTask(id, adminSession.token);
  };

  // --- #63 Google Calendar Study Event ---
  window.submitCalendarEvent = function () {
    const title = (document.getElementById('calTitleInp').value || '').trim();
    const startIso = document.getElementById('calStartInp').value;
    const dur = parseInt(document.getElementById('calDurInp').value, 10) || 60;
    const note = (document.getElementById('calNoteInp').value || '').trim();
    if (!title || !startIso) { showToast('Nhập tiêu đề và thời gian bắt đầu'); return; }
    if (typeof google === 'undefined' || !google.script || !google.script.run) { showToast('Tạo sự kiện Google Calendar chạy trên Apps Script Web App'); return; }
    if (!ensureAdminOrPrompt('Đăng nhập Admin để thêm sự kiện ôn bài vào Google Calendar.')) return;
    showBanner('wsAutoBanner', '', 'Đang tạo sự kiện trên Google Calendar...');
    google.script.run
      .withSuccessHandler((res) => {
        showBanner('wsAutoBanner', 'ok', 'Đã tạo lịch <strong>' + esc(res.title) + '</strong> lúc ' + esc(res.startStr) + '. <a href="' + esc(res.calendarUrl) + '" target="_blank">Mở Google Calendar ↗</a>');
        showToast('Đã thêm lịch ôn bài vào Google Calendar!');
      })
      .withFailureHandler((err) => {
        if (handleAdminErrorIfNeeded(err)) return;
        showBanner('wsAutoBanner', 'err', 'Lỗi Google Calendar: ' + esc(err && err.message ? err.message : err));
      })
      .createStudyCalendarEvent(title, startIso, dur, note, adminSession.token);
  };

  // --- #64 Drag & Drop File Upload to Drive (< 8MB) ---
  function processUploadFile(file) {
    if (!file) return;
    if (file.size > 8 * 1024 * 1024) { showToast('Tệp vượt quá 8MB! Hãy chọn tệp nhỏ hơn.'); return; }
    if (typeof google === 'undefined' || !google.script || !google.script.run) { showToast('Upload lên Google Drive chạy trên Apps Script Web App'); return; }
    if (!ensureAdminOrPrompt('Đăng nhập Admin để tải file từ máy lên Google Drive.')) return;

    const wk = document.getElementById('upWeekSel').value || '01';
    const sub = document.getElementById('upSubFolderInp').value.trim() || 'uploads';
    showBanner('wsUploadBanner', '', 'Đang tải lên ' + esc(file.name) + ' (' + Math.round(file.size / 1024) + ' KB)...');
    const reader = new FileReader();
    reader.onload = function () {
      const b64 = String(reader.result || '').split(',')[1] || '';
      google.script.run
        .withSuccessHandler((res) => {
          showBanner('wsUploadBanner', 'ok', 'Đã tải lên thành công <strong>' + esc(res.name) + '</strong>! <a href="' + esc(res.url) + '" target="_blank">Mở file trên Drive ↗</a>');
          showToast('Upload thành công: ' + res.name);
        })
        .withFailureHandler((err) => {
          if (handleAdminErrorIfNeeded(err)) return;
          showBanner('wsUploadBanner', 'err', 'Lỗi upload: ' + esc(err && err.message ? err.message : err));
        })
        .uploadFileToWeekDrive(wk, sub, file.name, file.type || 'application/octet-stream', b64, adminSession.token);
    };
    reader.readAsDataURL(file);
  }

  window.onUploadDrop = function (ev) {
    ev.preventDefault();
    if (ev.currentTarget) ev.currentTarget.classList.remove('drag-over');
    const f = ev.dataTransfer && ev.dataTransfer.files ? ev.dataTransfer.files[0] : null;
    processUploadFile(f);
  };
  window.onUploadFilePick = function (ev) {
    const f = ev && ev.target && ev.target.files ? ev.target.files[0] : null;
    processUploadFile(f);
    if (ev && ev.target) ev.target.value = '';
  };

  // --- #65 Admin Drive File Operations in Code Studio ---
  window.adminRenameDriveFile = function () {
    const fileId = document.getElementById('csDriveFile') ? document.getElementById('csDriveFile').value : '';
    if (!fileId) { showToast('Hãy chọn 1 file từ danh sách Drive trước'); return; }
    if (!ensureAdminOrPrompt('Đăng nhập Admin để đổi tên file trên Drive.')) return;
    const nextName = window.prompt('Nhập tên mới cho file:', document.getElementById('csFileName').value || '');
    if (!nextName || !nextName.trim()) return;
    google.script.run
      .withSuccessHandler((res) => {
        document.getElementById('csFileName').value = res.name;
        showToast('Đã đổi tên thành ' + res.name);
        scanDriveWeekFiles();
      })
      .withFailureHandler((err) => { if (!handleAdminErrorIfNeeded(err)) showToast('Lỗi đổi tên: ' + (err && err.message ? err.message : err)); })
      .renameDriveFile(fileId, nextName.trim(), adminSession.token);
  };

  window.adminCreateSubFolder = function () {
    const wk = document.getElementById('csWeek') ? document.getElementById('csWeek').value : '01';
    if (!ensureAdminOrPrompt('Đăng nhập Admin để tạo thư mục con trong Week ' + wk + '.')) return;
    const name = window.prompt('Nhập tên thư mục con muốn tạo trong Week ' + wk + ':', 'notes-extra');
    if (!name || !name.trim()) return;
    google.script.run
      .withSuccessHandler((res) => {
        showToast('Đã tạo thư mục ' + res.name + ' trong Week ' + wk + '!');
        const subSel = document.getElementById('csSubFolder');
        if (subSel && ![...subSel.options].some((o) => o.value === res.name)) {
          const opt = document.createElement('option');
          opt.value = res.name;
          opt.textContent = res.name;
          subSel.appendChild(opt);
          subSel.value = res.name;
        }
      })
      .withFailureHandler((err) => { if (!handleAdminErrorIfNeeded(err)) showToast('Lỗi tạo thư mục: ' + (err && err.message ? err.message : err)); })
      .createWeekSubFolder(wk, name.trim(), adminSession.token);
  };

  window.adminTrashDriveFile = function () {
    const sel = document.getElementById('csDriveFile');
    const fileId = sel ? sel.value : '';
    if (!fileId) { showToast('Hãy chọn 1 file từ danh sách Drive trước'); return; }
    if (!ensureAdminOrPrompt('Đăng nhập Admin để chuyển file vào thùng rác Drive.')) return;
    const label = sel.options[sel.selectedIndex] ? sel.options[sel.selectedIndex].text : fileId;
    if (!window.confirm('Chắc chắn chuyển file "' + label + '" vào thùng rác Google Drive?')) return;
    google.script.run
      .withSuccessHandler((res) => {
        showToast('Đã chuyển ' + res.name + ' vào thùng rác!');
        scanDriveWeekFiles();
      })
      .withFailureHandler((err) => { if (!handleAdminErrorIfNeeded(err)) showToast('Lỗi xóa file: ' + (err && err.message ? err.message : err)); })
      .trashDriveFile(fileId, adminSession.token);
  };

  // --- #66 Google Docs Report, #67 Webhook Test, #68 Weekly Trigger, #70 Drive Backup ---
  window.runExportGoogleDocs = function () {
    if (typeof google === 'undefined' || !google.script || !google.script.run) { showToast('Cần chạy trên Apps Script Web App'); return; }
    if (!ensureAdminOrPrompt('Đăng nhập Admin để tạo phiếu báo cáo Google Docs.')) return;
    showBanner('wsAutoBanner', '', 'Đang sinh phiếu báo cáo Google Docs...');
    google.script.run
      .withSuccessHandler((res) => {
        showBanner('wsAutoBanner', 'ok', 'Đã tạo Google Docs <strong>' + esc(res.name) + '</strong>! <a href="' + esc(res.url) + '" target="_blank">Mở Google Docs ngay ↗</a>');
        showToast('Đã xuất báo cáo Google Docs!');
      })
      .withFailureHandler((err) => { if (!handleAdminErrorIfNeeded(err)) showBanner('wsAutoBanner', 'err', 'Lỗi tạo Docs: ' + esc(err && err.message ? err.message : err)); })
      .exportGoogleDocsReport(adminSession.token);
  };

  window.runTestWebhook = function () {
    if (typeof google === 'undefined' || !google.script || !google.script.run) { showToast('Cần chạy trên Apps Script Web App'); return; }
    if (!ensureAdminOrPrompt('Đăng nhập Admin để gửi thông báo Test Webhook.')) return;
    showBanner('wsAutoBanner', '', 'Đang gửi Test Webhook tới Discord / Telegram...');
    google.script.run
      .withSuccessHandler((res) => {
        const r = (res && res.results) || {};
        showBanner('wsAutoBanner', 'ok', 'Kết quả Test Webhook — Discord: <strong>' + esc(r.discord) + '</strong> · Telegram: <strong>' + esc(r.telegram) + '</strong>');
      })
      .withFailureHandler((err) => { if (!handleAdminErrorIfNeeded(err)) showBanner('wsAutoBanner', 'err', 'Lỗi Webhook: ' + esc(err && err.message ? err.message : err)); })
      .testWebhookNotice(adminSession.token);
  };

  window.setWeeklyTrigger = function (enable) {
    if (typeof google === 'undefined' || !google.script || !google.script.run) { showToast('Cần chạy trên Apps Script Web App'); return; }
    if (!ensureAdminOrPrompt('Đăng nhập Admin để bật/tắt lịch gửi báo cáo định kỳ Chủ nhật.')) return;
    google.script.run
      .withSuccessHandler((res) => {
        showBanner('wsAutoBanner', 'ok', esc(res.message));
        const st = document.getElementById('triggerStatusLbl');
        if (st) st.textContent = res.enabled ? 'Đang BẬT (Chủ nhật 20:00)' : 'Đang TẮT';
      })
      .withFailureHandler((err) => { if (!handleAdminErrorIfNeeded(err)) showBanner('wsAutoBanner', 'err', 'Lỗi Trigger: ' + esc(err && err.message ? err.message : err)); })
      .toggleWeeklyEmailTrigger(enable, adminSession.token);
  };

  window.sendWeeklyDigestTestNow = function () {
    if (typeof google === 'undefined' || !google.script || !google.script.run) return;
    if (!ensureAdminOrPrompt('Đăng nhập Admin để gửi thử báo cáo Gmail ngay.')) return;
    google.script.run
      .withSuccessHandler((res) => showBanner('wsAutoBanner', 'ok', 'Đã gửi báo cáo định kỳ tới <strong>' + esc(res.toMasked) + '</strong> lúc ' + esc(res.sentAt)))
      .withFailureHandler((err) => { if (!handleAdminErrorIfNeeded(err)) showBanner('wsAutoBanner', 'err', 'Lỗi gửi digest: ' + esc(err && err.message ? err.message : err)); })
      .runWeeklyDigestNow(adminSession.token);
  };

  window.runDriveBackupSnapshot = function () {
    if (typeof google === 'undefined' || !google.script || !google.script.run) { showToast('Cần chạy trên Apps Script Web App'); return; }
    if (!ensureAdminOrPrompt('Đăng nhập Admin để tạo bản sao lưu JSON vào thư mục _backups/ trên Drive.')) return;
    showBanner('wsAutoBanner', '', 'Đang sao lưu toàn bộ tiến độ & App DB Sheets vào _backups/...');
    google.script.run
      .withSuccessHandler((res) => {
        showBanner('wsAutoBanner', 'ok', 'Đã sao lưu <strong>_backups/' + esc(res.name) + '</strong> (' + Math.round((res.sizeBytes || 0) / 1024) + ' KB). <a href="' + esc(res.url) + '" target="_blank">Xem tệp Backup ↗</a>');
        showToast('Đã sao lưu Snapshot lên Google Drive!');
      })
      .withFailureHandler((err) => { if (!handleAdminErrorIfNeeded(err)) showBanner('wsAutoBanner', 'err', 'Lỗi Backup Drive: ' + esc(err && err.message ? err.message : err)); })
      .backupSnapshotToDrive(adminSession.token);
  };

  // --- #69 Resource Hub (Sheet Resource_Hub) ---
  window.loadResourceHub = function () {
    if (typeof google === 'undefined' || !google.script || !google.script.run) {
      if (!resourceItems.length) {
        resourceItems = [
          { Id: 'r1', Title: 'Python 3.12 Official Docs', Url: 'https://docs.python.org/3/', Tag: 'Docs', Week: '01', Note: 'Tài liệu chuẩn Python' },
          { Id: 'r2', Title: 'Pytest Documentation', Url: 'https://docs.pytest.org/', Tag: 'Testing', Week: '12', Note: 'Hướng dẫn viết unit test' }
        ];
      }
      renderResourceHub();
      return;
    }
    google.script.run
      .withSuccessHandler((res) => {
        resourceItems = (res && res.items) || [];
        renderResourceHub();
      })
      .withFailureHandler((err) => showToast('Lỗi tải Resource Hub: ' + (err && err.message ? err.message : err)))
      .getResources();
  };

  window.renderResourceHub = function () {
    const box = document.getElementById('resourceGridArea');
    const tagSel = document.getElementById('resTagFilter');
    if (!box) return;
    const tags = [...new Set(resourceItems.map((x) => x.Tag).filter(Boolean))];
    if (tagSel) {
      const prev = tagSel.value || 'all';
      tagSel.innerHTML = '<option value="all">Tất cả thẻ (' + resourceItems.length + ')</option>' +
        tags.map((t) => '<option value="' + esc(t) + '">' + esc(t) + '</option>').join('');
      tagSel.value = tags.includes(prev) ? prev : 'all';
    }
    const q = (document.getElementById('resSearchInp') ? document.getElementById('resSearchInp').value : '').trim().toLowerCase();
    const chosenTag = tagSel ? tagSel.value : 'all';
    const list = resourceItems.filter((r) => {
      if (chosenTag !== 'all' && r.Tag !== chosenTag) return false;
      if (!q) return true;
      return (r.Title + ' ' + r.Tag + ' ' + r.Note + ' ' + r.Week).toLowerCase().includes(q);
    });
    if (!list.length) {
      box.innerHTML = '<div class="state-box">Chưa có tài liệu phù hợp bộ lọc.</div>';
      return;
    }
    box.innerHTML = list.map((r) => (
      '<article class="res-card">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px"><span class="badge-chip">' + esc(r.Tag || 'Link') + ' · W' + esc(r.Week || '--') + '</span>' +
        '<button type="button" class="btn" onclick="deleteResourceCard(\'' + esc(r.Id) + '\')" title="Xóa (Admin)">✕</button></div>' +
        '<strong>' + esc(r.Title) + '</strong>' +
        '<small style="color:var(--muted)">' + esc(r.Note || '') + '</small>' +
        '<a class="btn btn-primary" href="' + esc(r.Url) + '" target="_blank" rel="noopener" style="margin-top:auto">Mở tài liệu ↗</a>' +
      '</article>'
    )).join('');
  };

  window.addResourceCard = function () {
    const obj = {
      Title: (document.getElementById('resTitleInp').value || '').trim(),
      Url: (document.getElementById('resUrlInp').value || '').trim(),
      Tag: (document.getElementById('resTagInp').value || 'Tài liệu').trim(),
      Week: document.getElementById('resWeekInp').value || '01',
      Note: (document.getElementById('resNoteInp').value || '').trim()
    };
    if (!obj.Title || !obj.Url) { showToast('Nhập Tiêu đề và URL tài liệu'); return; }
    if (typeof google === 'undefined' || !google.script || !google.script.run) {
      obj.Id = 'r-' + Date.now();
      resourceItems.unshift(obj);
      renderResourceHub();
      return;
    }
    if (!ensureAdminOrPrompt('Đăng nhập Admin để thêm link vào Kho tài liệu (Resource_Hub).')) return;
    google.script.run
      .withSuccessHandler(() => {
        document.getElementById('resTitleInp').value = '';
        document.getElementById('resUrlInp').value = '';
        document.getElementById('resNoteInp').value = '';
        showToast('Đã lưu vào Kho tài liệu!');
        loadResourceHub();
      })
      .withFailureHandler((err) => { if (!handleAdminErrorIfNeeded(err)) showToast('Lỗi lưu tài liệu: ' + (err && err.message ? err.message : err)); })
      .saveResourceItem(obj, adminSession.token);
  };

  window.deleteResourceCard = function (id) {
    if (typeof google === 'undefined' || !google.script || !google.script.run) {
      resourceItems = resourceItems.filter((r) => r.Id !== id);
      renderResourceHub();
      return;
    }
    if (!ensureAdminOrPrompt('Đăng nhập Admin để xóa tài liệu khỏi Resource_Hub.')) return;
    google.script.run
      .withSuccessHandler(() => { showToast('Đã xóa tài liệu'); loadResourceHub(); })
      .withFailureHandler((err) => { if (!handleAdminErrorIfNeeded(err)) showToast('Lỗi xóa: ' + (err && err.message ? err.message : err)); })
      .deleteResourceItem(id, adminSession.token);
  };

  window.refreshWeeklyTriggerStatus = function () {
    const st = document.getElementById('triggerStatusLbl');
    if (typeof google === 'undefined' || !google.script || !google.script.run || !adminSession.loggedIn) return;
    google.script.run
      .withSuccessHandler((res) => {
        if (st) st.textContent = (res && res.enabled) ? 'Đang BẬT (Chủ nhật 20:00)' : 'Đang TẮT';
      })
      .withFailureHandler(() => {})
      .getWeeklyTriggerStatus(adminSession.token);
  };

  window.switchWsSubtab = function (key) {
    document.querySelectorAll('#viewWorkspace .ws-subtabs .pill-btn').forEach((b) => b.classList.toggle('active', b.dataset.sub === key));
    document.querySelectorAll('#viewWorkspace .ws-pane').forEach((p) => p.classList.toggle('active', p.id === 'wsPane_' + key));
    if (key === 'kanban') loadKanbanBoard();
    if (key === 'resources') loadResourceHub();
    if (key === 'auto') refreshWeeklyTriggerStatus();
  };

  function mountStage2C() {
    loadAiConfig();

    // 1. Mount #61 AI Config Strip at the top of #viewAiLab
    const aiLab = document.getElementById('viewAiLab');
    const aiTabs = aiLab ? aiLab.querySelector('.ailab-subtabs') : null;
    if (aiLab && aiTabs && !document.getElementById('aiCfgStrip')) {
      const strip = document.createElement('div');
      strip.id = 'aiCfgStrip';
      strip.className = 'ai-cfg-strip';
      strip.innerHTML =
        '<strong>⚙ Cấu hình AI:</strong>' +
        '<select id="aiCfgModelSel" class="mf-sort" onchange="updateAiConfigUI()">' +
          '<option value="gemini-3.5-flash-lite">gemini-3.5-flash-lite (Khuyên dùng)</option>' +
          '<option value="gemini-3.5-flash">gemini-3.5-flash</option>' +
          '<option value="gemini-2.5-flash">gemini-2.5-flash</option>' +
          '<option value="gemini-2.5-pro">gemini-2.5-pro</option>' +
          '<option value="gemini-2.0-flash">gemini-2.0-flash</option>' +
        '</select>' +
        '<span>Temp: <strong id="aiCfgTempVal">' + Number(window.PYJ_AI_CONFIG.temperature).toFixed(2) + '</strong></span>' +
        '<input id="aiCfgTempRange" type="range" min="0" max="1" step="0.05" value="' + window.PYJ_AI_CONFIG.temperature + '" oninput="updateAiConfigUI()" style="width:90px">' +
        '<select id="aiCfgLenSel" class="mf-sort" onchange="updateAiConfigUI()">' +
          '<option value="ngắn">Độ dài: Ngắn</option><option value="vừa">Độ dài: Vừa</option><option value="chi tiết">Độ dài: Chi tiết</option>' +
        '</select>';
      aiLab.insertBefore(strip, aiTabs);
      document.getElementById('aiCfgModelSel').value = window.PYJ_AI_CONFIG.model;
      document.getElementById('aiCfgLenSel').value = window.PYJ_AI_CONFIG.lengthMode;
    }

    // 2. Add #65 Admin Drive File Manager buttons inside Code Studio
    const saveBtn = document.getElementById('btnSaveDrive');
    if (saveBtn && saveBtn.parentNode && !document.getElementById('btnAdminRename')) {
      saveBtn.parentNode.insertAdjacentHTML('beforeend',
        '<button type="button" class="btn" id="btnAdminRename" onclick="adminRenameDriveFile()" title="Đổi tên file Drive đang chọn (Admin)">✏ Đổi tên</button>' +
        '<button type="button" class="btn" id="btnAdminNewDir" onclick="adminCreateSubFolder()" title="Tạo thư mục con trong tuần (Admin)">📁+ Thư mục</button>' +
        '<button type="button" class="btn" id="btnAdminTrash" onclick="adminTrashDriveFile()" title="Chuyển file Drive vào thùng rác (Admin)">🗑 Xóa file</button>'
      );
    }

    // 3. Sidebar navWorkspace + #viewWorkspace (#62-#64, #66-#70)
    const navGroup = document.querySelector('#sidebar .nav-group');
    if (navGroup && !document.getElementById('navWorkspace')) {
      const btn = document.createElement('button');
      btn.className = 'nav-btn';
      btn.id = 'navWorkspace';
      btn.setAttribute('onclick', "switchView('workspace')");
      btn.innerHTML = '<span class="nav-left"><span class="nav-dot"></span>Workspace &amp; Tự động</span><span class="nav-count">2C</span>';
      navGroup.appendChild(btn);
    }

    const main = document.getElementById('mainWorkspace');
    if (main && !document.getElementById('viewWorkspace')) {
      const weekOpts = getActiveWeeks().map((w) => '<option value="' + esc(w.num) + '">Week ' + esc(w.num) + ' — ' + esc(w.title) + '</option>').join('');
      const sec = document.createElement('section');
      sec.id = 'viewWorkspace';
      sec.className = 'view';
      sec.innerHTML =
        '<div class="sec-head" style="margin-bottom:12px">' +
          '<h2>Google Workspace &amp; Tự động hóa (Kanban · Calendar · Upload · Docs · Webhook)</h2>' +
          '<button type="button" class="pill-btn" onclick="switchView(\'catalog\')">← Danh mục</button>' +
        '</div>' +
        '<div class="ws-subtabs">' +
          '<button type="button" class="pill-btn active" data-sub="kanban" onclick="switchWsSubtab(\'kanban\')">🗂 Bảng Kanban</button>' +
          '<button type="button" class="pill-btn" data-sub="upload" onclick="switchWsSubtab(\'upload\')">⬆ Kéo thả Upload Drive</button>' +
          '<button type="button" class="pill-btn" data-sub="auto" onclick="switchWsSubtab(\'auto\')">⚡ Calendar · Docs · Webhook · Trigger</button>' +
          '<button type="button" class="pill-btn" data-sub="resources" onclick="switchWsSubtab(\'resources\')">📚 Kho liên kết Tài liệu</button>' +
        '</div>' +

        // Pane 62: Kanban
        '<div id="wsPane_kanban" class="ws-pane active">' +
          '<div class="card-panel" style="margin-bottom:14px">' +
            '<h3><span>+ Thêm công việc mới (Đồng bộ 2 chiều Sheet Kanban_Tasks)</span><button type="button" class="btn" onclick="loadKanbanBoard()">↻ Tải từ Sheets</button></h3>' +
            '<div class="form-grid">' +
              '<div class="form-field"><label for="kbTitleInp">Tên công việc</label><input id="kbTitleInp" type="text" placeholder="VD: Viết test edge case Week 15"></div>' +
              '<div class="form-field"><label for="kbWeekInp">Tuần</label><select id="kbWeekInp">' + weekOpts + '</select></div>' +
              '<div class="form-field"><label for="kbStatusInp">Cột ban đầu</label><select id="kbStatusInp"><option value="todo">Cần làm</option><option value="doing">Đang làm</option><option value="done">Đã xong</option></select></div>' +
              '<div class="form-field"><label for="kbNoteInp">Ghi chú ngắn</label><input id="kbNoteInp" type="text" placeholder="Tùy chọn..."></div>' +
            '</div>' +
            '<button type="button" class="btn btn-primary" onclick="addKanbanCard()">+ Thêm thẻ Kanban</button>' +
          '</div>' +
          '<div class="kanban-board">' +
            '<div class="kanban-col" ondragover="onKanbanDragOver(event)" ondragleave="onKanbanDragLeave(event)" ondrop="onKanbanDrop(event,\'todo\')"><div class="kanban-col-head"><span>📋 Cần làm</span><span class="badge-chip" id="kbCnt_todo">0</span></div><div id="kbCol_todo" style="display:flex;flex-direction:column;gap:8px"></div></div>' +
            '<div class="kanban-col" ondragover="onKanbanDragOver(event)" ondragleave="onKanbanDragLeave(event)" ondrop="onKanbanDrop(event,\'doing\')"><div class="kanban-col-head"><span>⚙ Đang làm</span><span class="badge-chip" id="kbCnt_doing">0</span></div><div id="kbCol_doing" style="display:flex;flex-direction:column;gap:8px"></div></div>' +
            '<div class="kanban-col" ondragover="onKanbanDragOver(event)" ondragleave="onKanbanDragLeave(event)" ondrop="onKanbanDrop(event,\'done\')"><div class="kanban-col-head"><span>✅ Đã xong</span><span class="badge-chip ok" id="kbCnt_done">0</span></div><div id="kbCol_done" style="display:flex;flex-direction:column;gap:8px"></div></div>' +
          '</div>' +
        '</div>' +

        // Pane 64: Drag & Drop Upload
        '<div id="wsPane_upload" class="ws-pane"><div class="card-panel">' +
          '<h3><span>⬆ Kéo thả tải file từ máy tính lên thư mục tuần trên Google Drive (< 8MB · Admin)</span></h3>' +
          '<div id="wsUploadBanner" class="status-banner"></div>' +
          '<div class="form-grid">' +
            '<div class="form-field"><label for="upWeekSel">Thư mục tuần đích</label><select id="upWeekSel">' + weekOpts + '</select></div>' +
            '<div class="form-field"><label for="upSubFolderInp">Thư mục con (để trống = gốc tuần)</label><input id="upSubFolderInp" type="text" value="uploads" placeholder="VD: exercises, assets, uploads"></div>' +
          '</div>' +
          '<div class="upload-dropzone" onclick="document.getElementById(\'wsFileInput\').click()" ondragover="event.preventDefault(); this.classList.add(\'drag-over\')" ondragleave="this.classList.remove(\'drag-over\')" ondrop="onUploadDrop(event)">' +
            '<strong>📁 Kéo thả tệp vào đây hoặc bấm để chọn từ máy tính</strong><br><small style="color:var(--muted)">Hỗ trợ .py, .md, .pdf, .png, .csv, .json... (tối đa 8MB)</small>' +
            '<input type="file" id="wsFileInput" style="display:none" onchange="onUploadFilePick(event)">' +
          '</div>' +
        '</div></div>' +

        // Pane 63, 66, 67, 68, 70: Automation Suite
        '<div id="wsPane_auto" class="ws-pane">' +
          '<div id="wsAutoBanner" class="status-banner" style="margin-bottom:12px"></div>' +
          '<div class="study-grid">' +
            '<div class="card-panel">' +
              '<h3><span>📅 Thêm lịch ôn bài vào Google Calendar (Admin)</span></h3>' +
              '<div class="form-field"><label for="calTitleInp">Tiêu đề sự kiện</label><input id="calTitleInp" type="text" value="Ôn tập Python Journey 2026"></div>' +
              '<div class="form-grid">' +
                '<div class="form-field"><label for="calStartInp">Thời gian bắt đầu</label><input id="calStartInp" type="datetime-local"></div>' +
                '<div class="form-field"><label for="calDurInp">Thời lượng (phút)</label><input id="calDurInp" type="number" min="15" max="480" value="60"></div>' +
              '</div>' +
              '<div class="form-field"><label for="calNoteInp">Ghi chú lịch học</label><input id="calNoteInp" type="text" placeholder="VD: Luyện pytest Week 12 + chuẩn bị Capstone"></div>' +
              '<button type="button" class="btn btn-primary" onclick="submitCalendarEvent()">📅 Tạo lịch trên Google Calendar</button>' +
            '</div>' +
            '<div class="card-panel">' +
              '<h3><span>⚡ Tự động hóa Docs · Webhook · Trigger · Backup (Admin)</span></h3>' +
              '<div class="info-list">' +
                '<div class="info-row"><strong>📄 Phiếu báo cáo Google Docs</strong><span>Tự động tạo Google Docs trình bày bảng tiến độ 15 tuần trang trọng.</span><div class="btn-bar" style="margin-top:6px"><button type="button" class="btn btn-primary" onclick="runExportGoogleDocs()">Tạo Google Docs Report</button></div></div>' +
                '<div class="info-row"><strong>🔔 Webhook Discord / Telegram</strong><span>Đọc <code>DISCORD_WEBHOOK_URL</code> hoặc <code>TELEGRAM_BOT_TOKEN</code> + <code>TELEGRAM_CHAT_ID</code> từ Script Properties.</span><div class="btn-bar" style="margin-top:6px"><button type="button" class="btn" onclick="runTestWebhook()">🔔 Test Webhook ngay</button></div></div>' +
                '<div class="info-row"><strong>✉ Báo cáo định kỳ Chủ nhật (Trigger): <span id="triggerStatusLbl">Chưa kiểm tra</span></strong><div class="btn-bar" style="margin-top:6px"><button type="button" class="btn btn-primary" onclick="setWeeklyTrigger(true)">Bật Trigger CN</button><button type="button" class="btn" onclick="setWeeklyTrigger(false)">Tắt Trigger</button><button type="button" class="btn" onclick="sendWeeklyDigestTestNow()">Gửi thử ngay</button></div></div>' +
                '<div class="info-row"><strong>💾 Sao lưu toàn bộ Snapshot vào Drive (<code>_backups/</code>)</strong><div class="btn-bar" style="margin-top:6px"><button type="button" class="btn btn-primary" onclick="runDriveBackupSnapshot()">💾 Backup lên Drive ngay</button></div></div>' +
              '</div>' +
            '</div>' +
          '</div>' +
        '</div>' +

        // Pane 69: Resource Hub
        '<div id="wsPane_resources" class="ws-pane">' +
          '<div class="card-panel" style="margin-bottom:14px">' +
            '<h3><span>📚 Thêm liên kết vào Kho tài liệu (Resource_Hub · Admin)</span><button type="button" class="btn" onclick="loadResourceHub()">↻ Tải lại</button></h3>' +
            '<div class="form-grid">' +
              '<div class="form-field"><label for="resTitleInp">Tiêu đề tài liệu</label><input id="resTitleInp" type="text" placeholder="VD: Video hướng dẫn OOP Python"></div>' +
              '<div class="form-field"><label for="resUrlInp">Đường dẫn (URL)</label><input id="resUrlInp" type="url" placeholder="https://..."></div>' +
              '<div class="form-field"><label for="resTagInp">Thẻ phân loại</label><input id="resTagInp" type="text" placeholder="VD: Video, Docs, Pytest, AI"></div>' +
              '<div class="form-field"><label for="resWeekInp">Tuần liên quan</label><select id="resWeekInp">' + weekOpts + '</select></div>' +
            '</div>' +
            '<div class="form-field"><label for="resNoteInp">Ghi chú ngắn</label><input id="resNoteInp" type="text" placeholder="Nội dung nổi bật..."></div>' +
            '<button type="button" class="btn btn-primary" onclick="addResourceCard()">+ Thêm tài liệu</button>' +
          '</div>' +
          '<div class="multi-filter-bar">' +
            '<input id="resSearchInp" type="search" placeholder="Tìm tài liệu, video, thẻ..." oninput="renderResourceHub()" style="flex:1;min-width:180px;padding:7px 12px;border-radius:999px;border:1px solid var(--border);background:var(--surface-soft);color:var(--ink)">' +
            '<select id="resTagFilter" class="mf-sort" onchange="renderResourceHub()"><option value="all">Tất cả thẻ</option></select>' +
          '</div>' +
          '<div id="resourceGridArea" class="res-grid"></div>' +
        '</div>';

      main.appendChild(sec);
      const calInp = document.getElementById('calStartInp');
      if (calInp && !calInp.value) {
        const tm = new Date(Date.now() + 86400000);
        const pad2 = (n) => String(n).padStart(2, '0');
        calInp.value = tm.getFullYear() + '-' + pad2(tm.getMonth() + 1) + '-' + pad2(tm.getDate()) + 'T20:00';
      }
    }
  }

  PYJ.registerView('workspace', 'viewWorkspace', 'navWorkspace');
  PYJ.on('viewSwitched', function (ev) {
    if (ev.name === 'workspace') { loadKanbanBoard(); loadResourceHub(); }
  });
  PYJ.on('afterBoot', mountStage2C);

  PYJ.cmdProviders.push(function () {
    return [
      { title: 'Mở Bảng kéo thả Kanban (Google Sheets 2 chiều)', tag: 'WORK', run: () => { switchView('workspace', true); switchWsSubtab('kanban'); } },
      { title: 'Kéo thả Upload file lên Google Drive (Admin)', tag: 'UPLOAD', run: () => { switchView('workspace', true); switchWsSubtab('upload'); } },
      { title: 'Thêm lịch ôn bài Google Calendar / Tạo Docs / Webhook / Backup', tag: 'AUTO', run: () => { switchView('workspace', true); switchWsSubtab('auto'); } },
      { title: 'Mở Kho liên kết Tài liệu học tập (Resource Hub)', tag: 'DOCS', run: () => { switchView('workspace', true); switchWsSubtab('resources'); } }
    ];
  });
})();
