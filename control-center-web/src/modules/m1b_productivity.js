// =============================================================================
// STAGE 1B — 10 TÍNH NĂNG QUẢN LÝ HỌC TẬP & GHI CHÚ CÁ NHÂN (#11 - #20)
// =============================================================================
(function () {
  const PIN_KEY = 'pyj_m1b_pins';
  const NOTE_KEY = 'pyj_m1b_notes';
  const POMO_KEY = 'pyj_m1b_pomodoro';
  const DEADLINE_KEY = 'pyj_m1b_deadlines';
  const GOAL_KEY = 'pyj_m1b_goals';
  const BUG_KEY = 'pyj_m1b_bugs';

  let pins = {};
  let notes = {};
  let pomo = { workMin: 25, breakMin: 5, mode: 'work', remainingSec: 1500, running: false, todayDate: '', todayCount: 0, totalCount: 0 };
  let pomoTimer = null;
  let deadlines = [];
  let goals = { targetWeeks: 15, targetPomo: 20, targetQuiz8: 10 };
  let bugs = [];

  // Multi-filter state (#16)
  let mfState = { pinnedOnly: false, hasNoteOnly: false, recent7dOnly: false, sortBy: 'week-asc' };
  let activeNoteWeek = '01';
  let noteSaveTimer = null;

  // Web Audio state (#15)
  let audioCtx = null;
  let noiseSource = null;
  let noiseGain = null;
  let activeSoundType = 'off';
  let soundVolume = 0.25;

  function todayIso() {
    const d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  function loadJson(key, fallback) {
    try {
      const raw = safeLocalGet(key, '');
      return raw ? JSON.parse(raw) : fallback;
    } catch (_e) { return fallback; }
  }

  function loadAll1B() {
    pins = loadJson(PIN_KEY, {}) || {};
    notes = loadJson(NOTE_KEY, {}) || {};
    const sp = loadJson(POMO_KEY, null);
    if (sp && typeof sp === 'object') {
      pomo.workMin = Math.max(1, Math.min(90, parseInt(sp.workMin, 10) || 25));
      pomo.breakMin = Math.max(1, Math.min(30, parseInt(sp.breakMin, 10) || 5));
      pomo.totalCount = parseInt(sp.totalCount, 10) || 0;
      pomo.todayDate = sp.todayDate || todayIso();
      pomo.todayCount = pomo.todayDate === todayIso() ? (parseInt(sp.todayCount, 10) || 0) : 0;
      pomo.remainingSec = pomo.workMin * 60;
    } else {
      pomo.todayDate = todayIso();
    }
    const sd = loadJson(DEADLINE_KEY, null);
    if (Array.isArray(sd)) {
      deadlines = sd;
    } else {
      const nextWeek = new Date(Date.now() + 7 * 24 * 3600 * 1000);
      const iso = nextWeek.toISOString().slice(0, 16);
      deadlines = [{ id: 'dl-capstone', title: 'Nộp bản nháp Capstone Project (Week 15)', due: iso, week: '15' }];
    }
    const sg = loadJson(GOAL_KEY, null);
    if (sg && typeof sg === 'object') goals = Object.assign({}, goals, sg);
    const sb = loadJson(BUG_KEY, null);
    if (Array.isArray(sb)) bugs = sb;
  }

  function savePomoState() {
    safeLocalSet(POMO_KEY, JSON.stringify({
      workMin: pomo.workMin,
      breakMin: pomo.breakMin,
      todayDate: pomo.todayDate,
      todayCount: pomo.todayCount,
      totalCount: pomo.totalCount
    }));
  }

  // --- #11 Pomodoro + Web Audio Chime ---
  function playChime() {
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      const ctx = new Ctx();
      const notesFreq = [523.25, 659.25, 783.99];
      notesFreq.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = freq;
        const start = ctx.currentTime + idx * 0.16;
        gain.gain.setValueAtTime(0.001, start);
        gain.gain.exponentialRampToValueAtTime(0.22, start + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.001, start + 0.45);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(start);
        osc.stop(start + 0.48);
      });
    } catch (_e) {}
  }

  function formatMmSs(sec) {
    const s = Math.max(0, sec | 0);
    return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
  }

  function renderPomoUI() {
    const text = formatMmSs(pomo.remainingSec);
    const label = pomo.mode === 'work' ? 'Tập trung' : 'Nghỉ ngắn';
    const stat = 'Hôm nay: ' + pomo.todayCount + ' · Tổng: ' + pomo.totalCount;
    ['pomoMiniTime', 'pomoMainTime'].forEach((id) => { const el = document.getElementById(id); if (el) el.textContent = text; });
    ['pomoMiniMeta', 'pomoMainMeta'].forEach((id) => { const el = document.getElementById(id); if (el) el.textContent = label + ' · ' + stat; });
    ['pomoMiniToggle', 'pomoMainToggle'].forEach((id) => { const el = document.getElementById(id); if (el) el.textContent = pomo.running ? '⏸ Tạm dừng' : '▶ Bắt đầu'; });
  }

  window.togglePomodoro = function () {
    if (pomo.running) {
      pomo.running = false;
      clearInterval(pomoTimer);
      pomoTimer = null;
      renderPomoUI();
      return;
    }
    pomo.running = true;
    renderPomoUI();
    pomoTimer = setInterval(function () {
      pomo.remainingSec--;
      if (pomo.remainingSec <= 0) {
        clearInterval(pomoTimer);
        pomoTimer = null;
        pomo.running = false;
        playChime();
        if (pomo.mode === 'work') {
          if (pomo.todayDate !== todayIso()) {
            pomo.todayDate = todayIso();
            pomo.todayCount = 0;
          }
          pomo.todayCount++;
          pomo.totalCount++;
          savePomoState();
          pomo.mode = 'break';
          pomo.remainingSec = pomo.breakMin * 60;
          showToast('Hoàn thành 1 phiên Pomodoro! Nghỉ ' + pomo.breakMin + ' phút nhé.');
          if (typeof pyjNotify === 'function') pyjNotify('ok', 'Hoàn thành phiên Pomodoro #' + pomo.todayCount, 'Tổng tích lũy: ' + pomo.totalCount + ' phiên.');
          PYJ.emit('pomodoroDone', { todayCount: pomo.todayCount, totalCount: pomo.totalCount });
          renderGoalsUI();
        } else {
          pomo.mode = 'work';
          pomo.remainingSec = pomo.workMin * 60;
          showToast('Hết giờ nghỉ! Sẵn sàng phiên học tiếp theo.');
        }
      }
      renderPomoUI();
    }, 1000);
  };

  window.resetPomodoro = function (switchMode) {
    clearInterval(pomoTimer);
    pomoTimer = null;
    pomo.running = false;
    if (switchMode) pomo.mode = pomo.mode === 'work' ? 'break' : 'work';
    pomo.remainingSec = (pomo.mode === 'work' ? pomo.workMin : pomo.breakMin) * 60;
    renderPomoUI();
  };

  window.applyPomodoroConfig = function () {
    const w = document.getElementById('pomoWorkInp');
    const b = document.getElementById('pomoBreakInp');
    if (w) pomo.workMin = Math.max(1, Math.min(90, parseInt(w.value, 10) || 25));
    if (b) pomo.breakMin = Math.max(1, Math.min(30, parseInt(b.value, 10) || 5));
    savePomoState();
    resetPomodoro(false);
    showToast('Đã lưu Pomodoro: ' + pomo.workMin + 'p học / ' + pomo.breakMin + 'p nghỉ');
  };

  // --- #12 Sticky Notes (Autosave debounce 500ms) ---
  window.openWeekNoteModal = function (weekNum) {
    activeNoteWeek = String(weekNum || '01').padStart(2, '0');
    const w = getActiveWeeks().find((x) => x.num === activeNoteWeek);
    document.getElementById('noteModalTitle').textContent = 'Ghi chú Week ' + activeNoteWeek + (w ? ' — ' + w.title : '');
    document.getElementById('weekNoteArea').value = notes[activeNoteWeek] || '';
    document.getElementById('noteSaveStatus').textContent = notes[activeNoteWeek] ? 'Đã nạp ghi chú đã lưu' : 'Sẵn sàng ghi chú (tự động lưu sau 0.5s)';
    document.getElementById('noteModalBackdrop').classList.add('open');
    setTimeout(() => document.getElementById('weekNoteArea').focus(), 80);
  };

  window.closeWeekNoteModal = function () {
    document.getElementById('noteModalBackdrop').classList.remove('open');
  };

  window.onWeekNoteInput = function () {
    document.getElementById('noteSaveStatus').textContent = 'Đang lưu nháp...';
    clearTimeout(noteSaveTimer);
    noteSaveTimer = setTimeout(function () {
      const val = document.getElementById('weekNoteArea').value;
      if (val.trim()) notes[activeNoteWeek] = val;
      else delete notes[activeNoteWeek];
      safeLocalSet(NOTE_KEY, JSON.stringify(notes));
      document.getElementById('noteSaveStatus').textContent = 'Đã tự động lưu lúc ' + new Date().toLocaleTimeString('vi-VN');
      renderGrid();
    }, 500);
  };

  window.clearActiveWeekNote = function () {
    document.getElementById('weekNoteArea').value = '';
    delete notes[activeNoteWeek];
    safeLocalSet(NOTE_KEY, JSON.stringify(notes));
    document.getElementById('noteSaveStatus').textContent = 'Đã xóa ghi chú tuần này';
    renderGrid();
  };

  // --- #13 Pin / Bookmark ---
  window.togglePinWeek = function (weekNum) {
    const pad = String(weekNum || '').padStart(2, '0');
    if (pins[pad]) delete pins[pad];
    else pins[pad] = true;
    safeLocalSet(PIN_KEY, JSON.stringify(pins));
    renderGrid();
    showToast(pins[pad] ? 'Đã ghim Week ' + pad + ' lên đầu danh sách' : 'Đã bỏ ghim Week ' + pad);
  };

  // --- #16 Multi-Filter & Sort ---
  function parseVnDate(str) {
    const m = String(str || '').match(/^(\d{2})\/(\d{2})\/(\d{4})(?:\s+(\d{2}):(\d{2}))?/);
    if (!m) return 0;
    return new Date(parseInt(m[3], 10), parseInt(m[2], 10) - 1, parseInt(m[1], 10), parseInt(m[4] || '0', 10), parseInt(m[5] || '0', 10)).getTime();
  }

  window.toggleMultiFilter = function (key) {
    mfState[key] = !mfState[key];
    const map = { pinnedOnly: 'mfPinBtn', hasNoteOnly: 'mfNoteBtn', recent7dOnly: 'mfRecentBtn' };
    const el = document.getElementById(map[key]);
    if (el) el.classList.toggle('active', mfState[key]);
    switchView('catalog');
    renderGrid();
  };

  window.setMultiSort = function (val) {
    mfState.sortBy = val || 'week-asc';
    renderGrid();
  };

  // --- #14 Deadline Countdown ---
  function formatCountdown(dueIso) {
    const t = new Date(dueIso).getTime();
    if (isNaN(t)) return { text: 'Chưa rõ ngày', overdue: false };
    const diff = t - Date.now();
    if (diff <= 0) return { text: 'Đã quá hạn', overdue: true };
    const mins = Math.floor(diff / 60000);
    const d = Math.floor(mins / 1440);
    const h = Math.floor((mins % 1440) / 60);
    const m = mins % 60;
    return { text: (d > 0 ? d + ' ngày ' : '') + h + 'g ' + m + 'p', overdue: false };
  }

  function renderDeadlinesUI() {
    deadlines.sort((a, b) => new Date(a.due).getTime() - new Date(b.due).getTime());
    const box = document.getElementById('deadlineList');
    if (box) {
      if (!deadlines.length) {
        box.innerHTML = '<div class="state-box" style="padding:18px">Chưa có mốc hạn nộp bài nào. Thêm mốc mới ở form bên trái nhé!</div>';
      } else {
        box.innerHTML = deadlines.map((dl) => {
          const cd = formatCountdown(dl.due);
          return (
            '<div class="deadline-item">' +
              '<div class="deadline-top">' +
                '<strong>' + esc(dl.title) + '</strong>' +
                '<span class="deadline-countdown ' + (cd.overdue ? 'overdue' : '') + '">' + esc(cd.text) + '</span>' +
              '</div>' +
              '<div style="display:flex;justify-content:space-between;align-items:center;font-size:0.75rem;color:var(--muted)">' +
                '<span>Week ' + esc(dl.week || '--') + ' · Hạn: ' + esc(String(dl.due || '').replace('T', ' ')) + '</span>' +
                '<div class="btn-bar">' +
                  '<button type="button" class="btn" onclick="editDeadlineItem(\'' + esc(dl.id) + '\')">Sửa</button>' +
                  '<button type="button" class="btn" onclick="deleteDeadlineItem(\'' + esc(dl.id) + '\')">Xóa</button>' +
                '</div>' +
              '</div>' +
            '</div>'
          );
        }).join('');
      }
    }
    const mini = document.getElementById('miniDeadlineBox');
    if (mini) {
      const next = deadlines.find((d) => new Date(d.due).getTime() > Date.now()) || deadlines[0];
      if (!next) {
        mini.innerHTML = '<span style="font-size:0.76rem;color:var(--muted)">Chưa đặt mốc hạn nộp bài.</span>';
      } else {
        const cd = formatCountdown(next.due);
        mini.innerHTML =
          '<div style="font-size:0.8rem;font-weight:700">' + esc(next.title) + '</div>' +
          '<div style="display:flex;justify-content:space-between;align-items:center;margin-top:4px">' +
            '<span style="font-size:0.71rem;color:var(--muted)">Week ' + esc(next.week || '--') + '</span>' +
            '<span class="deadline-countdown ' + (cd.overdue ? 'overdue' : '') + '">' + esc(cd.text) + '</span>' +
          '</div>';
      }
    }
  }

  window.saveDeadlineForm = function () {
    const idEl = document.getElementById('dlEditId');
    const title = document.getElementById('dlTitleInp').value.trim();
    const due = document.getElementById('dlDueInp').value;
    const week = document.getElementById('dlWeekInp').value;
    if (!title || !due) { showToast('Nhập tiêu đề và thời hạn trước nhé'); return; }
    const editId = idEl.value.trim();
    if (editId) {
      const found = deadlines.find((d) => d.id === editId);
      if (found) { found.title = title; found.due = due; found.week = week; }
      idEl.value = '';
    } else {
      deadlines.push({ id: 'dl-' + Date.now(), title: title, due: due, week: week });
    }
    safeLocalSet(DEADLINE_KEY, JSON.stringify(deadlines));
    document.getElementById('dlTitleInp').value = '';
    renderDeadlinesUI();
    showToast('Đã lưu mốc đếm ngược!');
  };

  window.editDeadlineItem = function (id) {
    const found = deadlines.find((d) => d.id === id);
    if (!found) return;
    document.getElementById('dlEditId').value = found.id;
    document.getElementById('dlTitleInp').value = found.title;
    document.getElementById('dlDueInp').value = found.due;
    document.getElementById('dlWeekInp').value = found.week || '15';
    document.getElementById('dlTitleInp').focus();
  };

  window.deleteDeadlineItem = function (id) {
    deadlines = deadlines.filter((d) => d.id !== id);
    safeLocalSet(DEADLINE_KEY, JSON.stringify(deadlines));
    renderDeadlinesUI();
    showToast('Đã xóa mốc hạn nộp bài');
  };

  // --- #15 Focus Ambient Audio (Web Audio API Offline + Optional YouTube Lo-fi) ---
  function stopAmbientAudio() {
    try { if (noiseSource) { noiseSource.stop(); noiseSource.disconnect(); } } catch (_e) {}
    noiseSource = null;
    activeSoundType = 'off';
    const st = document.getElementById('audioStatusBadge');
    if (st) st.textContent = 'Đang tắt';
    document.querySelectorAll('[data-sound]').forEach((b) => b.classList.toggle('btn-primary', b.dataset.sound === 'off'));
  }

  window.playAmbientSound = function (type) {
    stopAmbientAudio();
    if (type === 'off') return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) { showToast('Trình duyệt không hỗ trợ Web Audio API'); return; }
      if (!audioCtx) audioCtx = new Ctx();
      if (audioCtx.state === 'suspended') audioCtx.resume();

      const bufferSize = audioCtx.sampleRate * 3;
      const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
      const data = buffer.getChannelData(0);

      if (type === 'white') {
        for (let i = 0; i < bufferSize; i++) data[i] = (Math.random() * 2 - 1) * 0.45;
      } else {
        let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
        for (let i = 0; i < bufferSize; i++) {
          const white = Math.random() * 2 - 1;
          b0 = 0.99886 * b0 + white * 0.0555179;
          b1 = 0.99332 * b1 + white * 0.0750759;
          b2 = 0.96900 * b2 + white * 0.1538520;
          b3 = 0.86650 * b3 + white * 0.3104856;
          b4 = 0.55000 * b4 + white * 0.5329522;
          b5 = -0.7616 * b5 - white * 0.0168980;
          data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.08;
          b6 = white * 0.115926;
        }
      }

      const src = audioCtx.createBufferSource();
      src.buffer = buffer;
      src.loop = true;

      const gain = audioCtx.createGain();
      gain.gain.value = soundVolume;

      if (type === 'rain') {
        const filter = audioCtx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 950;
        src.connect(filter);
        filter.connect(gain);
      } else {
        src.connect(gain);
      }
      gain.connect(audioCtx.destination);
      src.start();

      noiseSource = src;
      noiseGain = gain;
      activeSoundType = type;
      const labels = { white: 'White Noise', pink: 'Pink Noise', rain: 'Tiếng mưa mềm' };
      const st = document.getElementById('audioStatusBadge');
      if (st) st.textContent = 'Đang phát: ' + (labels[type] || type);
      document.querySelectorAll('[data-sound]').forEach((b) => b.classList.toggle('btn-primary', b.dataset.sound === type));
    } catch (err) {
      showToast('Không thể phát âm thanh: ' + (err && err.message ? err.message : err));
    }
  };

  window.setAmbientVolume = function (val) {
    soundVolume = Math.max(0, Math.min(1, parseFloat(val) || 0.25));
    if (noiseGain) noiseGain.gain.value = soundVolume;
    const lbl = document.getElementById('audioVolVal');
    if (lbl) lbl.textContent = Math.round(soundVolume * 100) + '%';
  };

  window.embedYoutubeLofi = function () {
    const raw = (document.getElementById('lofiUrlInp').value || '').trim();
    const frame = document.getElementById('lofiFrame');
    if (!raw) { frame.style.display = 'none'; frame.src = ''; return; }
    const m = raw.match(/(?:v=|youtu\.be\/|embed\/)([A-Za-z0-9_-]{11})/);
    if (!m) { showToast('Link YouTube chưa hợp lệ (vd: https://youtu.be/jfKfPfyJRdk)'); return; }
    frame.src = 'https://www.youtube.com/embed/' + m[1];
    frame.style.display = 'block';
    showToast('Đã nhúng trình phát YouTube Lo-fi');
  };

  // --- #17 Goal Tracker ---
  function renderGoalsUI() {
    const weeks = getActiveWeeks();
    const doneWeeks = weeks.filter((w) => w.status === 'Hoàn thành').length;
    const scores = typeof getSavedQuizScores === 'function' ? getSavedQuizScores() : {};
    const quiz8Count = Object.values(scores).filter((s) => typeof s === 'number' && s >= 8).length;

    const rows = [
      { label: 'Tuần hoàn thành', cur: doneWeeks, target: goals.targetWeeks },
      { label: 'Phiên Pomodoro tích lũy', cur: pomo.totalCount, target: goals.targetPomo },
      { label: 'Bài trắc nghiệm đạt >= 8.0đ', cur: quiz8Count, target: goals.targetQuiz8 }
    ];
    const box = document.getElementById('goalProgressBox');
    if (box) {
      box.innerHTML = rows.map((r) => {
        const pct = r.target > 0 ? Math.min(100, Math.round((r.cur / r.target) * 100)) : 0;
        return (
          '<div class="goal-bar-wrap">' +
            '<div class="goal-bar-head"><span>' + esc(r.label) + '</span><span>' + r.cur + ' / ' + r.target + ' (' + pct + '%)</span></div>' +
            '<div class="goal-track"><div class="goal-fill" style="width:' + pct + '%"></div></div>' +
          '</div>'
        );
      }).join('');
    }
    const gw = document.getElementById('goalWeeksInp');
    const gp = document.getElementById('goalPomoInp');
    const gq = document.getElementById('goalQuizInp');
    if (gw) gw.value = goals.targetWeeks;
    if (gp) gp.value = goals.targetPomo;
    if (gq) gq.value = goals.targetQuiz8;
  }

  window.saveGoalTargets = function () {
    goals.targetWeeks = Math.max(1, parseInt(document.getElementById('goalWeeksInp').value, 10) || 15);
    goals.targetPomo = Math.max(1, parseInt(document.getElementById('goalPomoInp').value, 10) || 20);
    goals.targetQuiz8 = Math.max(1, parseInt(document.getElementById('goalQuizInp').value, 10) || 10);
    safeLocalSet(GOAL_KEY, JSON.stringify(goals));
    renderGoalsUI();
    showToast('Đã cập nhật mục tiêu học tập!');
  };

  // --- #18 Bug Journal ---
  function renderBugJournal() {
    const box = document.getElementById('bugListArea');
    if (!box) return;
    const q = (document.getElementById('bugSearchInp') ? document.getElementById('bugSearchInp').value : '').trim().toLowerCase();
    const list = bugs.filter((b) => !q || (b.week + ' ' + b.errorName + ' ' + b.cause + ' ' + b.before + ' ' + b.after).toLowerCase().includes(q));
    if (!list.length) {
      box.innerHTML = '<div class="state-box" style="padding:18px">Chưa có ghi chép lỗi nào phù hợp. Ghi lại mỗi lần debug để nhớ lâu hơn!</div>';
      return;
    }
    box.innerHTML = list.map((b) => (
      '<div class="bug-item">' +
        '<div class="bug-top">' +
          '<strong>[' + esc('Week ' + b.week) + '] ' + esc(b.errorName) + '</strong>' +
          '<div class="btn-bar"><small style="color:var(--muted);font-family:var(--mono)">' + esc(b.date) + '</small>' +
          '<button type="button" class="btn" onclick="deleteBugEntry(\'' + esc(b.id) + '\')">Xóa</button></div>' +
        '</div>' +
        '<div style="font-size:0.8rem;color:var(--muted)"><strong>Nguyên nhân:</strong> ' + esc(b.cause) + '</div>' +
        '<div class="bug-code-pair">' +
          '<div><small style="color:#dc2626;font-weight:700">Trước khi sửa</small><div class="bug-code-box">' + esc(b.before || '(trống)') + '</div></div>' +
          '<div><small style="color:var(--ok);font-weight:700">Sau khi sửa</small><div class="bug-code-box">' + esc(b.after || '(trống)') + '</div></div>' +
        '</div>' +
      '</div>'
    )).join('');
  }

  window.addBugEntry = function () {
    const week = document.getElementById('bugWeekInp').value || '01';
    const errorName = document.getElementById('bugNameInp').value.trim();
    const cause = document.getElementById('bugCauseInp').value.trim();
    const before = document.getElementById('bugBeforeInp').value.trim();
    const after = document.getElementById('bugAfterInp').value.trim();
    if (!errorName || !cause) { showToast('Nhập tên lỗi và nguyên nhân trước khi lưu'); return; }
    bugs.unshift({ id: 'bug-' + Date.now(), week: week, errorName: errorName, cause: cause, before: before, after: after, date: todayIso() });
    safeLocalSet(BUG_KEY, JSON.stringify(bugs));
    document.getElementById('bugNameInp').value = '';
    document.getElementById('bugCauseInp').value = '';
    document.getElementById('bugBeforeInp').value = '';
    document.getElementById('bugAfterInp').value = '';
    renderBugJournal();
    showToast('Đã lưu vào Nhật ký sửa lỗi!');
  };

  window.deleteBugEntry = function (id) {
    bugs = bugs.filter((b) => b.id !== id);
    safeLocalSet(BUG_KEY, JSON.stringify(bugs));
    renderBugJournal();
  };

  window.exportBugJournalMd = function () {
    const lines = ['# Nhật ký sửa lỗi Python Journey 2026', ''];
    bugs.forEach((b, idx) => {
      lines.push('## ' + (idx + 1) + '. [Week ' + b.week + '] ' + b.errorName + ' (' + b.date + ')');
      lines.push('- **Nguyên nhân:** ' + b.cause);
      if (b.before) lines.push('- **Trước khi sửa:**\n```python\n' + b.before + '\n```');
      if (b.after) lines.push('- **Sau khi sửa:**\n```python\n' + b.after + '\n```');
      lines.push('');
    });
    const blob = new Blob([lines.join('\n')], { type: 'text/markdown;charset=utf-8;' });
    triggerFileDownload(blob, 'Python_Bug_Journal.md');
    showToast('Đã xuất Python_Bug_Journal.md!');
  };

  window.filterBugJournal = renderBugJournal;

  // --- #19 QR Code Sharing (Lazy-load QRCode.js) ---
  async function ensureQrLib() {
    if (typeof window.QRCode !== 'undefined') return window.QRCode;
    await new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = 'https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js';
      s.onload = resolve;
      s.onerror = () => reject(new Error('Không tải được thư viện QRCode.js'));
      document.head.appendChild(s);
    });
    return window.QRCode;
  }

  window.openQrModal = function (presetUrl, presetLabel) {
    const bd = document.getElementById('qrModalBackdrop');
    if (bd) bd.classList.add('open');
    const url = presetUrl || 'https://github.com/BariOxit1999/du-an-python-2026';
    document.getElementById('qrTargetUrl').value = url;
    document.getElementById('qrTitleLabel').textContent = presetLabel || 'Chia sẻ mã QR';
    generateQrPreview();
  };

  window.closeQrModal = function () {
    const bd = document.getElementById('qrModalBackdrop');
    if (bd) bd.classList.remove('open');
  };

  window.generateQrPreview = async function () {
    const url = (document.getElementById('qrTargetUrl').value || '').trim();
    const stage = document.getElementById('qrStage');
    if (!url || !stage) return;
    stage.innerHTML = '<span style="color:#475569;font-size:0.8rem">Đang tạo mã QR...</span>';
    try {
      const QRLib = await ensureQrLib();
      stage.innerHTML = '';
      new QRLib(stage, { text: url, width: 200, height: 200, colorDark: '#0f172a', colorLight: '#ffffff' });
    } catch (err) {
      stage.innerHTML = '<span style="color:#dc2626;font-size:0.8rem">' + esc(err && err.message ? err.message : err) + '</span>';
    }
  };

  window.downloadQrPng = function () {
    const stage = document.getElementById('qrStage');
    const canvas = stage ? stage.querySelector('canvas') : null;
    const img = stage ? stage.querySelector('img') : null;
    const dataUrl = canvas ? canvas.toDataURL('image/png') : (img ? img.src : '');
    if (!dataUrl) { showToast('Hãy tạo mã QR trước khi tải PNG'); return; }
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = 'python-journey-qr.png';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    showToast('Đã tải ảnh QR PNG!');
  };

  // --- #20 Auto-generate GitHub PROGRESS.md ---
  window.buildProgressMarkdown = function () {
    const weeks = getActiveWeeks();
    const done = weeks.filter((w) => w.status === 'Hoàn thành').length;
    const pct = weeks.length ? Math.round((done / weeks.length) * 100) : 0;
    const lines = [
      '# Bảng Tiến Độ Python Journey 2026 — Trần Ngọc Bảo',
      '',
      '![Progress](https://img.shields.io/badge/Tiến%20độ-' + done + '%2F' + weeks.length + '%20tuần%20(' + pct + '%25)-16a34a?style=flat-square)',
      '',
      '> Cập nhật tự động từ Single Control Center lúc: `' + (STATE && STATE.checkedAt ? STATE.checkedAt : new Date().toLocaleString('vi-VN')) + '`',
      '',
      '| Tuần | Giai đoạn | Chủ đề | Trạng thái | Ghi chú kiểm chứng | Cập nhật |',
      '|:---:|---|---|:---:|---|:---:|'
    ];
    weeks.forEach((w) => {
      const badge = w.status === 'Hoàn thành' ? '✅ Hoàn thành' : '🔜 ' + w.status;
      lines.push('| **Week ' + w.num + '** | ' + w.phase + ' | ' + w.title + ' | ' + badge + ' | ' + w.note + ' | ' + (w.updatedAt || '-') + ' |');
    });
    const md = lines.join('\n');
    const out = document.getElementById('progressMdPreview');
    if (out) out.textContent = md;
    return md;
  };

  window.copyProgressMd = function () {
    const txt = buildProgressMarkdown();
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(txt).then(() => showToast('Đã sao chép PROGRESS.md chuẩn GitHub!')).catch(() => fallbackCopy(txt));
    } else {
      fallbackCopy(txt);
    }
  };

  window.downloadProgressMd = function () {
    const txt = buildProgressMarkdown();
    triggerFileDownload(new Blob([txt], { type: 'text/markdown;charset=utf-8;' }), 'PROGRESS.md');
    showToast('Đã tải tệp PROGRESS.md!');
  };

  window.switchStudySubtab = function (key) {
    document.querySelectorAll('#viewStudy .study-subtabs .pill-btn').forEach((b) => b.classList.toggle('active', b.dataset.sub === key));
    document.querySelectorAll('#viewStudy .study-pane').forEach((p) => p.classList.toggle('active', p.id === 'studyPane_' + key));
    if (key === 'progressmd') buildProgressMarkdown();
    if (key === 'goals') renderGoalsUI();
    if (key === 'deadlines') renderDeadlinesUI();
    if (key === 'bugs') renderBugJournal();
  };

  // --- Mount Stage 1B UI ---
  function mountStage1B() {
    loadAll1B();

    // 1. Add navStudy in Sidebar
    const navGroup = document.querySelector('#sidebar .nav-group');
    if (navGroup && !document.getElementById('navStudy')) {
      const btn = document.createElement('button');
      btn.className = 'nav-btn';
      btn.id = 'navStudy';
      btn.setAttribute('onclick', "switchView('study')");
      btn.innerHTML = '<span class="nav-left"><span class="nav-dot"></span>Quản lý học tập</span>';
      navGroup.appendChild(btn);
    }

    // 2. Add Multi-filter bar inside #viewCatalog right above #weekGrid
    const weekGrid = document.getElementById('weekGrid');
    if (weekGrid && !document.getElementById('multiFilterBar')) {
      const bar = document.createElement('div');
      bar.id = 'multiFilterBar';
      bar.className = 'multi-filter-bar';
      bar.innerHTML =
        '<div class="mf-chips">' +
          '<button type="button" class="pill-btn" id="mfPinBtn" onclick="toggleMultiFilter(\'pinnedOnly\')">★ Đã ghim</button>' +
          '<button type="button" class="pill-btn" id="mfNoteBtn" onclick="toggleMultiFilter(\'hasNoteOnly\')">📝 Có ghi chú</button>' +
          '<button type="button" class="pill-btn" id="mfRecentBtn" onclick="toggleMultiFilter(\'recent7dOnly\')">🕒 Cập nhật 7 ngày</button>' +
        '</div>' +
        '<select class="mf-sort" id="mfSortSelect" onchange="setMultiSort(this.value)" aria-label="Sắp xếp tuần">' +
          '<option value="week-asc">Sắp xếp: Tuần 01 → 15</option>' +
          '<option value="week-desc">Sắp xếp: Tuần 15 → 01</option>' +
          '<option value="updated-desc">Sắp xếp: Cập nhật mới nhất</option>' +
        '</select>';
      weekGrid.parentNode.insertBefore(bar, weekGrid);
    }

    // 3. Right Panel Mini Pomodoro + Mini Deadline widgets
    const rightPanel = document.querySelector('.right-panel');
    if (rightPanel && !document.getElementById('miniPomoCard')) {
      const pomoCard = document.createElement('div');
      pomoCard.id = 'miniPomoCard';
      pomoCard.className = 'mini-widget-card';
      pomoCard.innerHTML =
        '<div class="mini-widget-head"><span>🍅 Pomodoro</span><button type="button" class="btn" onclick="switchView(\'study\', true)">Mở rộng</button></div>' +
        '<div class="pomo-display" id="pomoMiniTime">25:00</div>' +
        '<div id="pomoMiniMeta" style="text-align:center;font-size:0.71rem;color:var(--muted)">Tập trung · Hôm nay: 0</div>' +
        '<div class="pomo-mini-btns">' +
          '<button type="button" class="btn btn-primary" id="pomoMiniToggle" onclick="togglePomodoro()">▶ Bắt đầu</button>' +
          '<button type="button" class="btn" onclick="resetPomodoro(false)">↺</button>' +
          '<button type="button" class="btn" onclick="resetPomodoro(true)">⇄</button>' +
        '</div>';

      const dlCard = document.createElement('div');
      dlCard.id = 'miniDlCard';
      dlCard.className = 'mini-widget-card';
      dlCard.innerHTML =
        '<div class="mini-widget-head"><span>⏳ Hạn nộp gần nhất</span><button type="button" class="btn" onclick="switchView(\'study\', true); switchStudySubtab(\'deadlines\')">Quản lý</button></div>' +
        '<div id="miniDeadlineBox"></div>';

      const pomoSlot = document.getElementById('rpQuickPomoSlot');
      const dlSlot = document.getElementById('rpQuickDlSlot');
      if (pomoSlot && dlSlot) {
        pomoSlot.appendChild(pomoCard);
        dlSlot.appendChild(dlCard);
      } else {
        const chartCard = rightPanel.querySelector('.chart-card');
        if (chartCard && chartCard.nextSibling) {
          rightPanel.insertBefore(pomoCard, chartCard.nextSibling);
          rightPanel.insertBefore(dlCard, pomoCard.nextSibling);
        } else {
          rightPanel.appendChild(pomoCard);
          rightPanel.appendChild(dlCard);
        }
      }
    }

    // 4. Add #viewStudy section inside #mainWorkspace
    const main = document.getElementById('mainWorkspace');
    if (main && !document.getElementById('viewStudy')) {
      const weekOpts = getActiveWeeks().map((w) => '<option value="' + esc(w.num) + '">Week ' + esc(w.num) + ' — ' + esc(w.title) + '</option>').join('');
      const sec = document.createElement('section');
      sec.id = 'viewStudy';
      sec.className = 'view';
      sec.innerHTML =
        '<div class="sec-head" style="margin-bottom:12px">' +
          '<h2>Quản lý học tập — Pomodoro · Hạn nộp · Âm thanh · Mục tiêu · Nhật ký lỗi</h2>' +
          '<div class="btn-bar">' +
            '<button type="button" class="pill-btn" onclick="openQrModal(window.location.href, \'QR Link Web App hiện tại\')">📱 Tạo mã QR</button>' +
            '<button type="button" class="pill-btn" onclick="switchView(\'catalog\')">← Danh mục</button>' +
          '</div>' +
        '</div>' +
        '<div class="study-subtabs">' +
          '<button type="button" class="pill-btn active" data-sub="focus" onclick="switchStudySubtab(\'focus\')">🍅 Pomodoro &amp; Âm thanh</button>' +
          '<button type="button" class="pill-btn" data-sub="deadlines" onclick="switchStudySubtab(\'deadlines\')">⏳ Hạn nộp bài</button>' +
          '<button type="button" class="pill-btn" data-sub="goals" onclick="switchStudySubtab(\'goals\')">🎯 Mục tiêu học tập</button>' +
          '<button type="button" class="pill-btn" data-sub="bugs" onclick="switchStudySubtab(\'bugs\')">🐞 Nhật ký sửa lỗi</button>' +
          '<button type="button" class="pill-btn" data-sub="progressmd" onclick="switchStudySubtab(\'progressmd\')">📄 Sinh PROGRESS.md</button>' +
        '</div>' +

        // Sub-pane 1: Pomodoro + Focus Audio
        '<div id="studyPane_focus" class="study-pane active"><div class="study-grid">' +
          '<div class="card-panel">' +
            '<h3><span>🍅 Đồng hồ Pomodoro (Web Audio Chime)</span></h3>' +
            '<div class="pomo-display" id="pomoMainTime" style="font-size:2.4rem">25:00</div>' +
            '<div id="pomoMainMeta" style="text-align:center;font-size:0.8rem;color:var(--muted)"></div>' +
            '<div class="btn-bar" style="justify-content:center">' +
              '<button type="button" class="btn btn-primary btn-lg" id="pomoMainToggle" onclick="togglePomodoro()">▶ Bắt đầu</button>' +
              '<button type="button" class="btn btn-lg" onclick="resetPomodoro(false)">↺ Đặt lại</button>' +
              '<button type="button" class="btn btn-lg" onclick="resetPomodoro(true)">⇄ Học / Nghỉ</button>' +
            '</div>' +
            '<div class="form-grid">' +
              '<div class="form-field"><label for="pomoWorkInp">Phút tập trung</label><input id="pomoWorkInp" type="number" min="1" max="90" value="' + pomo.workMin + '"></div>' +
              '<div class="form-field"><label for="pomoBreakInp">Phút nghỉ ngắn</label><input id="pomoBreakInp" type="number" min="1" max="30" value="' + pomo.breakMin + '"></div>' +
            '</div>' +
            '<button type="button" class="btn" onclick="applyPomodoroConfig()">Lưu cấu hình phút</button>' +
          '</div>' +
          '<div class="card-panel">' +
            '<h3><span>🎧 Âm thanh tập trung (Offline Web Audio + Lo-fi)</span><span class="badge-chip" id="audioStatusBadge">Đang tắt</span></h3>' +
            '<div class="btn-bar">' +
              '<button type="button" class="btn btn-primary" data-sound="off" onclick="playAmbientSound(\'off\')">Tắt</button>' +
              '<button type="button" class="btn" data-sound="white" onclick="playAmbientSound(\'white\')">White Noise</button>' +
              '<button type="button" class="btn" data-sound="pink" onclick="playAmbientSound(\'pink\')">Pink Noise</button>' +
              '<button type="button" class="btn" data-sound="rain" onclick="playAmbientSound(\'rain\')">🌧 Tiếng mưa mềm</button>' +
            '</div>' +
            '<div class="form-field"><label>Âm lượng: <strong id="audioVolVal">25%</strong></label>' +
            '<input type="range" min="0" max="1" step="0.05" value="0.25" oninput="setAmbientVolume(this.value)"></div>' +
            '<div class="form-field"><label for="lofiUrlInp">Nhúng YouTube Lo-fi (tùy chọn)</label>' +
            '<div style="display:flex;gap:6px"><input id="lofiUrlInp" type="url" placeholder="https://youtu.be/jfKfPfyJRdk"><button type="button" class="btn" onclick="embedYoutubeLofi()">Nhúng</button></div></div>' +
            '<iframe id="lofiFrame" class="lofi-frame" allow="autoplay; encrypted-media" allowfullscreen></iframe>' +
          '</div>' +
        '</div></div>' +

        // Sub-pane 2: Deadlines
        '<div id="studyPane_deadlines" class="study-pane"><div class="study-grid">' +
          '<div class="card-panel">' +
            '<h3><span>Thêm / Sửa mốc nộp bài</span></h3>' +
            '<input type="hidden" id="dlEditId">' +
            '<div class="form-field"><label for="dlTitleInp">Tên mốc kiểm tra / nộp bài</label><input id="dlTitleInp" type="text" placeholder="VD: Nộp bài tập Week 15 Capstone"></div>' +
            '<div class="form-grid">' +
              '<div class="form-field"><label for="dlDueInp">Ngày giờ hạn nộp</label><input id="dlDueInp" type="datetime-local"></div>' +
              '<div class="form-field"><label for="dlWeekInp">Tuần liên quan</label><select id="dlWeekInp">' + weekOpts + '</select></div>' +
            '</div>' +
            '<button type="button" class="btn btn-primary btn-lg" onclick="saveDeadlineForm()">💾 Lưu mốc đếm ngược</button>' +
          '</div>' +
          '<div class="card-panel"><h3><span>Danh sách mốc đếm ngược</span></h3><div id="deadlineList" style="display:flex;flex-direction:column;gap:8px"></div></div>' +
        '</div></div>' +

        // Sub-pane 3: Goal Tracker
        '<div id="studyPane_goals" class="study-pane"><div class="study-grid">' +
          '<div class="card-panel"><h3><span>🎯 Tiến độ mục tiêu dài hạn</span></h3><div id="goalProgressBox" style="display:flex;flex-direction:column;gap:14px"></div></div>' +
          '<div class="card-panel">' +
            '<h3><span>Thiết lập chỉ tiêu</span></h3>' +
            '<div class="form-field"><label for="goalWeeksInp">Mục tiêu số tuần hoàn thành</label><input id="goalWeeksInp" type="number" min="1" max="30"></div>' +
            '<div class="form-field"><label for="goalPomoInp">Mục tiêu tổng phiên Pomodoro</label><input id="goalPomoInp" type="number" min="1" max="500"></div>' +
            '<div class="form-field"><label for="goalQuizInp">Mục tiêu số tuần Quiz đạt >= 8 điểm</label><input id="goalQuizInp" type="number" min="1" max="30"></div>' +
            '<button type="button" class="btn btn-primary btn-lg" onclick="saveGoalTargets()">Lưu mục tiêu</button>' +
          '</div>' +
        '</div></div>' +

        // Sub-pane 4: Bug Journal
        '<div id="studyPane_bugs" class="study-pane"><div class="study-grid">' +
          '<div class="card-panel">' +
            '<h3><span>🐞 Ghi nhận lỗi Traceback mới</span></h3>' +
            '<div class="form-grid">' +
              '<div class="form-field"><label for="bugWeekInp">Tuần học</label><select id="bugWeekInp">' + weekOpts + '</select></div>' +
              '<div class="form-field"><label for="bugNameInp">Tên lỗi / Traceback *</label><input id="bugNameInp" type="text" placeholder="VD: ValueError, KeyError..."></div>' +
            '</div>' +
            '<div class="form-field"><label for="bugCauseInp">Nguyên nhân gốc rễ *</label><input id="bugCauseInp" type="text" placeholder="VD: Quên ép kiểu int() trước khi so sánh"></div>' +
            '<div class="form-field"><label for="bugBeforeInp">Code trước khi sửa</label><textarea id="bugBeforeInp" style="min-height:66px"></textarea></div>' +
            '<div class="form-field"><label for="bugAfterInp">Code sau khi sửa</label><textarea id="bugAfterInp" style="min-height:66px"></textarea></div>' +
            '<button type="button" class="btn btn-primary btn-lg" onclick="addBugEntry()">+ Lưu vào Nhật ký lỗi</button>' +
          '</div>' +
          '<div class="card-panel">' +
            '<h3><span>Lịch sử lỗi đã sửa</span><button type="button" class="btn" onclick="exportBugJournalMd()">⬇ Xuất Markdown</button></h3>' +
            '<div class="form-field"><input id="bugSearchInp" type="search" placeholder="Tìm tên lỗi, tuần, nguyên nhân..." oninput="filterBugJournal()"></div>' +
            '<div id="bugListArea" style="display:flex;flex-direction:column;gap:10px;max-height:460px;overflow-y:auto"></div>' +
          '</div>' +
        '</div></div>' +

        // Sub-pane 5: PROGRESS.md Generator
        '<div id="studyPane_progressmd" class="study-pane"><div class="card-panel">' +
          '<h3><span>📄 Tự sinh PROGRESS.md chuẩn GitHub</span><div class="btn-bar">' +
            '<button type="button" class="btn btn-primary" onclick="copyProgressMd()">📋 Copy 1 chạm</button>' +
            '<button type="button" class="btn" onclick="downloadProgressMd()">⬇ Tải PROGRESS.md</button>' +
          '</div></h3>' +
          '<div id="progressMdPreview" class="prompt-preview"></div>' +
        '</div></div>';

      main.appendChild(sec);
    }

    // 5. Sticky Note Modal & QR Code Modal
    if (!document.getElementById('noteModalBackdrop')) {
      const mWrap = document.createElement('div');
      mWrap.innerHTML =
        '<div class="modal-backdrop" id="noteModalBackdrop" onclick="if(event.target===this) closeWeekNoteModal()">' +
          '<div class="modal-box" role="dialog" aria-label="Ghi chú nhanh tuần học">' +
            '<div class="modal-head"><div><h3 id="noteModalTitle">Ghi chú nhanh</h3><small id="noteSaveStatus">Tự động lưu nháp (500ms)</small></div>' +
            '<button type="button" class="chat-icon-btn" onclick="closeWeekNoteModal()">✕</button></div>' +
            '<div class="modal-body">' +
              '<textarea id="weekNoteArea" class="code-editor" style="min-height:220px;font-family:inherit" placeholder="Viết ghi chú bài học, mẹo nhớ, hoặc phần cần hỏi thầy..." oninput="onWeekNoteInput()"></textarea>' +
              '<div class="btn-bar" style="justify-content:space-between">' +
                '<button type="button" class="btn" onclick="clearActiveWeekNote()">Xóa ghi chú</button>' +
                '<button type="button" class="btn btn-primary" onclick="closeWeekNoteModal()">Đóng</button>' +
              '</div>' +
            '</div>' +
          '</div>' +
        '</div>' +
        '<div class="modal-backdrop" id="qrModalBackdrop" onclick="if(event.target===this) closeQrModal()">' +
          '<div class="modal-box" role="dialog" aria-label="Tạo mã QR chia sẻ nhanh">' +
            '<div class="modal-head"><div><h3 id="qrTitleLabel">Mã QR chia sẻ nhanh</h3><small>Quét bằng điện thoại để mở ngay liên kết</small></div>' +
            '<button type="button" class="chat-icon-btn" onclick="closeQrModal()">✕</button></div>' +
            '<div class="modal-body">' +
              '<div class="btn-bar">' +
                '<button type="button" class="btn" onclick="openQrModal(window.location.href, \'QR Link Web App\')">Web App</button>' +
                '<button type="button" class="btn" onclick="openQrModal(\'https://github.com/BariOxit1999/du-an-python-2026\', \'QR GitHub Repo\')">GitHub Repo</button>' +
              '</div>' +
              '<div class="form-field"><label for="qrTargetUrl">Đường dẫn cần tạo QR</label>' +
              '<div style="display:flex;gap:6px"><input id="qrTargetUrl" type="url"><button type="button" class="btn btn-primary" onclick="generateQrPreview()">Tạo QR</button></div></div>' +
              '<div class="qr-stage" id="qrStage"></div>' +
              '<div class="btn-bar" style="justify-content:flex-end"><button type="button" class="btn btn-primary btn-lg" onclick="downloadQrPng()">⬇ Tải ảnh PNG</button></div>' +
            '</div>' +
          '</div>' +
        '</div>';
      document.body.appendChild(mWrap);
    }

    renderPomoUI();
    renderDeadlinesUI();
    renderGoalsUI();
    renderBugJournal();
    buildProgressMarkdown();
    setInterval(renderDeadlinesUI, 60000);

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        closeWeekNoteModal();
        closeQrModal();
      }
    });
  }

  // Register Stage 1B hooks
  PYJ.registerView('study', 'viewStudy', 'navStudy');

  PYJ.weekFilters.push(function (w) {
    if (mfState.pinnedOnly && !pins[w.num]) return false;
    if (mfState.hasNoteOnly && !(notes[w.num] && notes[w.num].trim())) return false;
    if (mfState.recent7dOnly) {
      const ts = parseVnDate(w.updatedAt);
      if (!ts || (Date.now() - ts) > 7 * 24 * 3600 * 1000) return false;
    }
    return true;
  });

  PYJ.weekSorter = function (list) {
    return list.sort(function (a, b) {
      const pa = pins[a.num] ? 1 : 0;
      const pb = pins[b.num] ? 1 : 0;
      if (pa !== pb) return pb - pa;
      if (mfState.sortBy === 'week-desc') return b.num.localeCompare(a.num);
      if (mfState.sortBy === 'updated-desc') return parseVnDate(b.updatedAt) - parseVnDate(a.updatedAt);
      return a.num.localeCompare(b.num);
    });
  };

  PYJ.cardBadges.push(function (w) {
    const out = [];
    if (pins[w.num]) out.push('<span class="note-dot-badge">★ Ghim</span>');
    if (notes[w.num] && notes[w.num].trim()) out.push('<span class="note-dot-badge">● Note</span>');
    return out.join('');
  });

  PYJ.cardActions.push(function (w) {
    const isPin = Boolean(pins[w.num]);
    const hasNote = Boolean(notes[w.num] && notes[w.num].trim());
    const driveUrl = (w.links && w.links.folder) ? w.links.folder : 'https://github.com/BariOxit1999/du-an-python-2026';
    return (
      '<button type="button" class="btn ' + (isPin ? 'pin-active' : '') + '" onclick="togglePinWeek(\'' + esc(w.num) + '\')" title="Ghim tuần yêu thích">' + (isPin ? '★ Đã ghim' : '☆ Ghim') + '</button>' +
      '<button type="button" class="btn ' + (hasNote ? 'note-has' : '') + '" onclick="openWeekNoteModal(\'' + esc(w.num) + '\')" title="Ghi chú nhanh tuần học">📝 Note</button>' +
      '<button type="button" class="btn" onclick="openQrModal(\'' + esc(driveUrl) + '\', \'QR Week ' + esc(w.num) + '\')" title="Tạo mã QR chia sẻ tuần">QR</button>'
    );
  });

  PYJ.on('dataLoaded', function () {
    renderGoalsUI();
    buildProgressMarkdown();
  });
  PYJ.on('quizSubmitted', renderGoalsUI);
  PYJ.on('afterBoot', mountStage1B);

  PYJ.cmdProviders.push(function () {
    return [
      { title: 'Mở Quản lý học tập (Pomodoro · Hạn nộp · Âm thanh · Mục tiêu)', tag: 'STUDY', run: () => switchView('study', true) },
      { title: 'Mở Nhật ký sửa lỗi (Bug Journal)', tag: 'BUGS', run: () => { switchView('study', true); switchStudySubtab('bugs'); } },
      { title: 'Sinh nội dung PROGRESS.md chuẩn GitHub', tag: 'MD', run: () => { switchView('study', true); switchStudySubtab('progressmd'); } },
      { title: 'Tạo mã QR chia sẻ nhanh (Web App / GitHub / Drive)', tag: 'QR', run: () => openQrModal() },
      { title: 'Lọc nhanh các tuần Đã ghim (★)', tag: 'FILTER', run: () => toggleMultiFilter('pinnedOnly') }
    ];
  });

  // Expose helper getter for Stage 1C/1D analytics
  window.PYJ_1B_STATS = function () {
    return { pomoTotal: pomo.totalCount, pomoToday: pomo.todayCount, bugsCount: bugs.length, pinsCount: Object.keys(pins).length, notesCount: Object.keys(notes).length };
  };
})();
