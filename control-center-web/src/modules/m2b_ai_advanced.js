// =============================================================================
// STAGE 2B — 10 TÍNH NĂNG AI GEMINI NÂNG CAO & MULTIMODAL (#51 - #60)
// =============================================================================
(function () {
  // Shared AI Config hook (also configurable in Stage 2C #61)
  window.PYJ_AI_CONFIG = window.PYJ_AI_CONFIG || {
    model: 'gemini-3.5-flash-lite',
    temperature: 0.45,
    lengthMode: 'vừa'
  };

  let pendingImage = null; // { base64, mimeType, name }
  let activeChatSessionId = 'chat-' + Date.now();
  let activeChatTitle = 'Phiên mới';
  let cachedChatSessions = [];
  let lastGeneratedPytest = { code: '', fileName: 'test_demo.py' };
  let lastEvidenceMd = '';
  let voiceAutoSpeak = false;
  let speechRec = null;

  function requireAppsScriptForAi(outEl) {
    if (typeof google === 'undefined' || !google.script || !google.script.run) {
      if (outEl) outEl.textContent = 'Tính năng AI Studio (Gemini API) cần chạy trên Google Apps Script Web App.';
      showToast('Cần chạy trên Apps Script Web App để gọi Gemini API');
      return false;
    }
    return true;
  }

  // --- #51 1-Click Traceback Analyzer ---
  window.askAiFixTraceback = function () {
    const code = document.getElementById('codeEditor') ? document.getElementById('codeEditor').value : '';
    const tb = document.getElementById('consoleOut') ? document.getElementById('consoleOut').textContent : '';
    const wk = document.getElementById('csWeek') ? document.getElementById('csWeek').value : '01';
    const out = document.getElementById('aiStudioQuickOut');
    if (!requireAppsScriptForAi(out)) return;
    switchView('ailab', true);
    switchAiLabSubtab('review');
    if (out) out.textContent = 'Đang nhờ Gemini phân tích Traceback & đề xuất bản sửa...';
    google.script.run
      .withSuccessHandler((res) => {
        if (out) out.textContent = (res && res.text) || 'Không có phản hồi.';
        showToast('Đã phân tích lỗi Traceback!');
      })
      .withFailureHandler((err) => {
        if (out) out.textContent = 'Lỗi: ' + (err && err.message ? err.message : err);
      })
      .aiAnalyzeTraceback(code, tb, wk, window.PYJ_AI_CONFIG);
  };

  function watchConsoleForErrors() {
    const out = document.getElementById('consoleOut');
    const bar = document.getElementById('tbAiBar');
    if (!out || !bar || typeof MutationObserver === 'undefined') return;
    const check = function () {
      const txt = out.textContent || '';
      const hasErr = /\[LỖI\]|\[STDERR\]|Traceback|SyntaxError|TypeError|ValueError|NameError|KeyError|IndexError|ZeroDivisionError/i.test(txt);
      bar.classList.toggle('show', hasErr);
    };
    const obs = new MutationObserver(check);
    obs.observe(out, { childList: true, characterData: true, subtree: true });
  }

  // --- #52 AI Code Reviewer by 5-Criterion Rubric ---
  window.runAiRubricReview = function () {
    const code = document.getElementById('codeEditor') ? document.getElementById('codeEditor').value : '';
    const wk = document.getElementById('csWeek') ? document.getElementById('csWeek').value : '01';
    const out = document.getElementById('aiStudioQuickOut');
    if (!code.trim()) { showToast('Hãy viết hoặc mở code trong Code Studio trước'); return; }
    if (!requireAppsScriptForAi(out)) return;
    switchView('ailab', true);
    switchAiLabSubtab('review');
    out.textContent = 'Đang chấm code theo 5 tiêu chí Rubric (Tính đúng đắn · PEP 8 · Đặt tên · Xử lý biên · Độ dễ đọc)...';
    google.script.run
      .withSuccessHandler((res) => {
        out.textContent = (res && res.text) || 'Không có phản hồi.';
        showToast('Đã hoàn thành AI Code Review!');
      })
      .withFailureHandler((err) => { out.textContent = 'Lỗi: ' + (err && err.message ? err.message : err); })
      .aiReviewCodeRubric(code, wk, window.PYJ_AI_CONFIG);
  };

  // --- #53 Socratic 3-Level Tutor ---
  window.requestSocraticLevel = function (level) {
    const prob = (document.getElementById('socProblemInp').value || '').trim();
    const code = (document.getElementById('socCodeInp').value || '').trim();
    const wk = document.getElementById('socWeekSel').value || '01';
    const out = document.getElementById('socOutputArea');
    if (!prob && !code) { showToast('Nhập đề bài hoặc đoạn code bạn đang bí trước nhé'); return; }
    if (!requireAppsScriptForAi(out)) return;
    out.textContent = 'Đang soạn gợi ý Socratic Mức ' + level + '...';
    google.script.run
      .withSuccessHandler((res) => {
        out.textContent = '=== GIA SƯ SOCRATIC — MỨC ' + level + ' ===\n\n' + ((res && res.text) || '');
      })
      .withFailureHandler((err) => { out.textContent = 'Lỗi: ' + (err && err.message ? err.message : err); })
      .aiSocraticHint(prob, code, level, wk, window.PYJ_AI_CONFIG);
  };

  // --- #54 Week Document Quick Summarizer ---
  window.runAiWeekSummary = function () {
    const wk = document.getElementById('sumWeekSel').value || '01';
    const out = document.getElementById('sumOutputArea');
    if (!requireAppsScriptForAi(out)) return;
    out.textContent = 'Đang đọc README.md / notes.md của Week ' + wk + ' trên Drive và tóm tắt bằng Gemini...';
    google.script.run
      .withSuccessHandler((res) => {
        const hdr = res && res.sourceName ? ('[Nguồn: ' + res.sourceName + ']\n\n') : '';
        out.textContent = hdr + ((res && res.text) || '');
        showToast('Đã tóm tắt xong Week ' + wk + '!');
      })
      .withFailureHandler((err) => { out.textContent = 'Lỗi: ' + (err && err.message ? err.message : err); })
      .aiSummarizeWeekDoc(wk, window.PYJ_AI_CONFIG);
  };

  // --- #55 Auto-Generate Pytest File ---
  window.runAiGeneratePytest = function () {
    const code = document.getElementById('codeEditor') ? document.getElementById('codeEditor').value : '';
    const fn = document.getElementById('csFileName') ? document.getElementById('csFileName').value : 'module.py';
    const wk = document.getElementById('csWeek') ? document.getElementById('csWeek').value : '01';
    const out = document.getElementById('pytestGenOut');
    if (!code.trim()) { showToast('Code Studio đang trống — hãy mở hoặc nhập hàm Python trước'); return; }
    if (!requireAppsScriptForAi(out)) return;
    switchView('ailab', true);
    switchAiLabSubtab('pytest');
    out.textContent = 'Đang sinh bộ kiểm thử pytest (Normal / Edge / pytest.raises)...';
    google.script.run
      .withSuccessHandler((res) => {
        const generated = (res && (res.cleanCode || res.text)) || '';
        lastGeneratedPytest = { code: generated, fileName: (res && res.testFileName) || 'test_generated.py', week: wk };
        out.textContent = generated;
        const lbl = document.getElementById('pytestFileLbl');
        if (lbl) lbl.textContent = lastGeneratedPytest.fileName;
        showToast('Đã sinh tệp ' + lastGeneratedPytest.fileName + '!');
      })
      .withFailureHandler((err) => { out.textContent = 'Lỗi: ' + (err && err.message ? err.message : err); })
      .aiGeneratePytest(code, fn, wk, window.PYJ_AI_CONFIG);
  };

  window.openGeneratedPytestInStudio = function () {
    if (!lastGeneratedPytest.code) { showToast('Hãy sinh file test trước'); return; }
    runSnippetInStudio(lastGeneratedPytest.code, lastGeneratedPytest.fileName);
    if (typeof pyjSyncEditorToCm === 'function') pyjSyncEditorToCm();
  };

  window.saveGeneratedPytestToDrive = function () {
    if (!lastGeneratedPytest.code) { showToast('Hãy sinh file test trước'); return; }
    if (!ensureAdminOrPrompt('Đăng nhập Admin để lưu file pytest tự sinh lên Google Drive.')) return;
    if (typeof google === 'undefined' || !google.script || !google.script.run) return;
    google.script.run
      .withSuccessHandler((res) => showToast('Đã lưu ' + res.name + ' lên Drive (Week ' + lastGeneratedPytest.week + '/tests)!'))
      .withFailureHandler((err) => { if (!handleAdminErrorIfNeeded(err)) showToast('Lỗi lưu test: ' + (err && err.message ? err.message : err)); })
      .saveCodeToDrive(lastGeneratedPytest.week || '01', 'tests', lastGeneratedPytest.fileName, lastGeneratedPytest.code, adminSession.token);
  };

  // --- #58 Code Translator (Python <-> C++ <-> JavaScript) ---
  window.runAiCodeTranslate = function () {
    const fromL = document.getElementById('trFromSel').value;
    const toL = document.getElementById('trToSel').value;
    const code = (document.getElementById('trInputCode').value || '').trim();
    const out = document.getElementById('trOutputArea');
    if (!code) { showToast('Dán đoạn mã cần chuyển đổi trước nhé'); return; }
    if (!requireAppsScriptForAi(out)) return;
    out.textContent = 'Đang chuyển đổi từ ' + fromL + ' sang ' + toL + '...';
    google.script.run
      .withSuccessHandler((res) => { out.textContent = (res && res.text) || ''; })
      .withFailureHandler((err) => { out.textContent = 'Lỗi: ' + (err && err.message ? err.message : err); })
      .aiTranslateCode(code, fromL, toL, window.PYJ_AI_CONFIG);
  };

  // --- #59 Auto Compose evidence.md ---
  window.runAiGenerateEvidence = function () {
    const out = document.getElementById('evOutputArea');
    if (!requireAppsScriptForAi(out)) return;
    const payload = {
      weekNum: document.getElementById('evWeekSel').value || '01',
      filesDone: document.getElementById('evFilesInp').value.trim(),
      bugsFixed: document.getElementById('evBugsInp').value.trim(),
      commitSha: document.getElementById('evShaInp').value.trim(),
      extraNote: document.getElementById('evNoteInp').value.trim()
    };
    out.textContent = 'Đang soạn phiếu minh chứng evidence.md chuẩn nộp bài...';
    google.script.run
      .withSuccessHandler((res) => {
        lastEvidenceMd = (res && res.text) || '';
        out.textContent = lastEvidenceMd;
        showToast('Đã soạn xong evidence.md!');
      })
      .withFailureHandler((err) => { out.textContent = 'Lỗi: ' + (err && err.message ? err.message : err); })
      .aiGenerateEvidenceMd(payload, window.PYJ_AI_CONFIG);
  };

  window.copyEvidenceMd = function () {
    if (!lastEvidenceMd) { showToast('Hãy tạo evidence.md trước'); return; }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(lastEvidenceMd).then(() => showToast('Đã sao chép evidence.md!')).catch(() => fallbackCopy(lastEvidenceMd));
    } else fallbackCopy(lastEvidenceMd);
  };

  window.saveEvidenceMdToDrive = function () {
    if (!lastEvidenceMd) { showToast('Hãy tạo evidence.md trước'); return; }
    if (!ensureAdminOrPrompt('Đăng nhập Admin để lưu evidence.md lên Google Drive.')) return;
    if (typeof google === 'undefined' || !google.script || !google.script.run) return;
    const wk = document.getElementById('evWeekSel').value || '01';
    google.script.run
      .withSuccessHandler((res) => showToast('Đã lưu ' + res.name + ' vào thư mục Week ' + wk + '!'))
      .withFailureHandler((err) => { if (!handleAdminErrorIfNeeded(err)) showToast('Lỗi lưu: ' + (err && err.message ? err.message : err)); })
      .saveCodeToDrive(wk, '(gốc tuần)', 'evidence.md', lastEvidenceMd, adminSession.token);
  };

  // --- #56 Multi-Session AI Chat History (AI_Chats Sheet) ---
  window.loadChatSessionsList = function () {
    const box = document.getElementById('chatSessionsList');
    if (!box) return;
    if (typeof google === 'undefined' || !google.script || !google.script.run) {
      box.innerHTML = '<div class="state-box" style="padding:14px">Lịch sử nhiều phiên Chat AI đồng bộ với sheet AI_Chats khi chạy trên Apps Script.</div>';
      return;
    }
    box.innerHTML = '<div class="state-box" style="padding:14px">Đang tải danh sách phiên chat từ AI_Chats...</div>';
    google.script.run
      .withSuccessHandler((res) => {
        cachedChatSessions = (res && res.sessions) || [];
        renderChatSessionsList();
      })
      .withFailureHandler((err) => { box.innerHTML = '<div class="state-box error">Lỗi tải AI_Chats: ' + esc(err && err.message ? err.message : err) + '</div>'; })
      .listAiChatSessions();
  };

  window.renderChatSessionsList = function () {
    const box = document.getElementById('chatSessionsList');
    if (!box) return;
    const q = (document.getElementById('chatHistSearchInp') ? document.getElementById('chatHistSearchInp').value : '').trim().toLowerCase();
    const list = cachedChatSessions.filter((s) => !q || (s.title + ' ' + s.messagesJson).toLowerCase().includes(q));
    if (!list.length) {
      box.innerHTML = '<div class="state-box" style="padding:16px">Chưa có phiên chat nào được lưu. Bấm nút 💾 trong khung Chat nổi để lưu cuộc hội thoại hiện tại!</div>';
      return;
    }
    box.innerHTML = list.map((s) => (
      '<div class="chat-session-row">' +
        '<div><strong>' + esc(s.title) + '</strong><br><small style="color:var(--muted)">' + esc(s.updatedAt) + ' · ' + s.count + ' tin nhắn</small></div>' +
        '<div class="btn-bar">' +
          '<button type="button" class="btn btn-primary" onclick="openSavedChatSession(\'' + esc(s.id) + '\')">Mở lại</button>' +
          '<button type="button" class="btn" onclick="renameSavedChatSession(\'' + esc(s.id) + '\')">Đổi tên</button>' +
          '<button type="button" class="btn" onclick="deleteSavedChatSession(\'' + esc(s.id) + '\')">Xóa</button>' +
        '</div>' +
      '</div>'
    )).join('');
  };

  window.saveCurrentChatToSheet = function () {
    if (!chatHistory || !chatHistory.length) { showToast('Cuộc hội thoại hiện đang trống'); return; }
    if (typeof google === 'undefined' || !google.script || !google.script.run) { showToast('Cần chạy trên Apps Script để lưu vào sheet AI_Chats'); return; }
    const defaultTitle = activeChatTitle && activeChatTitle !== 'Phiên mới' ? activeChatTitle : (chatHistory[0].text || 'Phiên chat AI').slice(0, 48);
    const title = window.prompt('Đặt tên cho phiên chat này:', defaultTitle);
    if (!title) return;
    activeChatTitle = title.trim();
    google.script.run
      .withSuccessHandler(() => {
        showToast('Đã lưu phiên chat vào sheet AI_Chats!');
        loadChatSessionsList();
      })
      .withFailureHandler((err) => showToast('Lỗi lưu chat: ' + (err && err.message ? err.message : err)))
      .saveAiChatSession(activeChatSessionId, activeChatTitle, JSON.stringify(chatHistory));
  };

  window.startNewAiChatSession = function () {
    activeChatSessionId = 'chat-' + Date.now();
    activeChatTitle = 'Phiên mới';
    clearChatBot();
    toggleChatBot(true);
    showToast('Đã tạo phiên Chat AI mới');
  };

  window.openSavedChatSession = function (sid) {
    const found = cachedChatSessions.find((s) => s.id === sid);
    if (!found) return;
    try {
      const msgs = JSON.parse(found.messagesJson || '[]');
      activeChatSessionId = found.id;
      activeChatTitle = found.title;
      chatHistory = Array.isArray(msgs) ? msgs : [];
      const box = document.getElementById('chatMessages');
      if (box) {
        box.innerHTML = '';
        chatHistory.forEach((m) => appendChatMsg(m.role === 'user' ? 'user' : 'bot', m.text));
      }
      if (document.body.dataset.view === 'prompt') {
        if (typeof window.switchAiHubMode === 'function') window.switchAiHubMode('chat');
        if (typeof window.toggleAiHistoryDrawer === 'function') window.toggleAiHistoryDrawer(false);
      } else {
        toggleChatBot(true);
      }
      showToast('Đã mở lại phiên: ' + found.title);
    } catch (_e) { showToast('Không đọc được dữ liệu phiên chat này'); }
  };

  window.renameSavedChatSession = function (sid) {
    const found = cachedChatSessions.find((s) => s.id === sid);
    if (!found) return;
    const nextName = window.prompt('Tên mới cho phiên chat:', found.title);
    if (!nextName || !nextName.trim()) return;
    google.script.run
      .withSuccessHandler(() => { showToast('Đã đổi tên phiên chat!'); loadChatSessionsList(); })
      .saveAiChatSession(found.id, nextName.trim(), found.messagesJson);
  };

  window.deleteSavedChatSession = function (sid) {
    if (!window.confirm('Xóa phiên chat này khỏi sheet AI_Chats?')) return;
    google.script.run
      .withSuccessHandler(() => { showToast('Đã xóa phiên chat'); loadChatSessionsList(); })
      .deleteAiChatSession(sid);
  };

  // --- #57 Multimodal Vision Image Paste / Upload (< 3MB) + #60 Voice (Web Speech API) ---
  function attachVisionFile(file) {
    if (!file) return;
    if (!file.type || !file.type.startsWith('image/')) { showToast('Chỉ hỗ trợ tệp ảnh (PNG, JPG, WebP)'); return; }
    if (file.size > 3 * 1024 * 1024) { showToast('Ảnh vượt quá 3MB — hãy cắt nhỏ ảnh chụp lỗi hơn nhé'); return; }
    const reader = new FileReader();
    reader.onload = function () {
      const dataUrl = String(reader.result || '');
      const b64 = dataUrl.split(',')[1] || '';
      pendingImage = { base64: b64, mimeType: file.type, name: file.name || 'screenshot.png', dataUrl: dataUrl };
      const bar = document.getElementById('chatVisionBar');
      const thumb = document.getElementById('chatVisionThumb');
      const lbl = document.getElementById('chatVisionName');
      if (thumb) thumb.src = dataUrl;
      if (lbl) lbl.textContent = pendingImage.name + ' (' + Math.round(file.size / 1024) + ' KB)';
      if (bar) bar.classList.add('show');
      setChatMode('gemini', true);
      showToast('Đã đính kèm ảnh chụp lỗi — bấm Gửi để hỏi Gemini Vision!');
    };
    reader.readAsDataURL(file);
  }

  window.pyjHasPendingVisionImage = function () {
    return Boolean(pendingImage && pendingImage.base64);
  };

  window.clearPendingChatImage = function () {
    pendingImage = null;
    const bar = document.getElementById('chatVisionBar');
    if (bar) bar.classList.remove('show');
    const inp = document.getElementById('chatImgInput');
    if (inp) inp.value = '';
  };

  window.onChatImageSelected = function (ev) {
    const file = ev && ev.target && ev.target.files ? ev.target.files[0] : null;
    attachVisionFile(file);
  };

  function speakTextVi(text) {
    try {
      if (!window.speechSynthesis) return;
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(String(text || '').replace(/[`*#]/g, '').slice(0, 700));
      u.lang = 'vi-VN';
      u.rate = 1.05;
      window.speechSynthesis.speak(u);
    } catch (_e) {}
  }

  window.toggleChatAutoSpeak = function () {
    voiceAutoSpeak = !voiceAutoSpeak;
    const btn = document.getElementById('btnChatSpeak');
    if (btn) btn.classList.toggle('active', voiceAutoSpeak);
    if (!voiceAutoSpeak && window.speechSynthesis) {
      try { window.speechSynthesis.cancel(); } catch (_e) {}
    } else if (voiceAutoSpeak && chatHistory.length) {
      const lastBot = chatHistory.slice().reverse().find((m) => m.role !== 'user');
      if (lastBot) speakTextVi(lastBot.text);
    }
    showToast(voiceAutoSpeak ? 'Đã bật đọc to câu trả lời AI (Web Speech)' : 'Đã tắt đọc to');
  };

  window.startChatVoiceInput = function () {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { showToast('Trình duyệt không hỗ trợ SpeechRecognition (thử Chrome / Edge)'); return; }
    const btn = document.getElementById('btnChatMic');
    if (speechRec) {
      try { speechRec.stop(); } catch (_e) {}
      speechRec = null;
      if (btn) btn.classList.remove('active');
      return;
    }
    speechRec = new SR();
    speechRec.lang = 'vi-VN';
    speechRec.interimResults = false;
    if (btn) btn.classList.add('active');
    showToast('Đang nghe giọng nói tiếng Việt...');
    speechRec.onresult = function (e) {
      const txt = e.results && e.results[0] && e.results[0][0] ? e.results[0][0].transcript : '';
      const inp = document.getElementById('chatInput');
      if (inp && txt) inp.value = (inp.value ? inp.value + ' ' : '') + txt;
    };
    speechRec.onend = function () {
      speechRec = null;
      if (btn) btn.classList.remove('active');
    };
    speechRec.onerror = function () {
      speechRec = null;
      if (btn) btn.classList.remove('active');
      showToast('Không nhận diện được giọng nói (kiểm tra quyền Micro)');
    };
    speechRec.start();
  };

  // Enhance dispatchChatMessage cleanly to pass AI Config (#61), Multimodal Image (#57), and Auto-Speak (#60)
  function upgradeChatDispatcher() {
    window.dispatchChatMessage = function (text) {
      const hasImg = Boolean(pendingImage && pendingImage.base64);
      const q = String(text || '').trim();
      if ((!q && !hasImg) || chatBusy) return;

      const historyBefore = chatHistory.slice(-8);
      const userLabel = (hasImg ? '[🖼 Đính kèm ảnh: ' + pendingImage.name + ']\n' : '') + (q || 'Phân tích ảnh chụp lỗi này giúp mình');
      appendChatMsg('user', userLabel);
      chatHistory.push({ role: 'user', text: userLabel });
      if (chatHistory.length > 16) chatHistory = chatHistory.slice(-16);

      const imgCopy = hasImg ? Object.assign({}, pendingImage) : null;
      if (hasImg) clearPendingChatImage();

      const low = q.toLowerCase();
      const isDirectCommand = !hasImg && /^(mở |mo )?(code studio|tạo prompt|evidence|báo cáo|liên hệ|trắc nghiệm|đầu trang|cuối trang)/i.test(low);

      if (chatMode === 'offline' || isDirectCommand || typeof google === 'undefined' || !google.script || !google.script.run) {
        setTimeout(() => {
          const reply = getBotReply(q || 'tiến độ');
          appendChatMsg('bot', reply);
          chatHistory.push({ role: 'bot', text: reply });
          if (voiceAutoSpeak) speakTextVi(reply);
        }, 160);
        return;
      }

      chatBusy = true;
      const sendBtn = document.getElementById('chatSendBtn');
      if (sendBtn) sendBtn.disabled = true;
      const cfg = Object.assign({}, window.PYJ_AI_CONFIG || {});
      if (imgCopy) { cfg.imageBase64 = imgCopy.base64; cfg.imageMimeType = imgCopy.mimeType; }
      const thinkingEl = appendChatMsg('bot', 'Đang hỏi ' + (cfg.model || 'Gemini') + (imgCopy ? ' Vision' : '') + '...', 'thinking');

      google.script.run
        .withSuccessHandler((res) => {
          chatBusy = false;
          if (sendBtn) sendBtn.disabled = false;
          thinkingEl.classList.remove('thinking');
          const finalReply = (res && res.ok && res.reply)
            ? res.reply
            : (((res && res.reply) || 'Không gọi được AI Studio.') + '\n\n— Trả lời dự phòng (Offline):\n' + getBotReply(q || 'tiến độ'));
          thinkingEl.textContent = finalReply;
          chatHistory.push({ role: 'bot', text: finalReply });
          if (voiceAutoSpeak) speakTextVi(finalReply);
          const box = document.getElementById('chatMessages');
          box.scrollTo({ top: box.scrollHeight, behavior: 'smooth' });
        })
        .withFailureHandler((err) => {
          chatBusy = false;
          if (sendBtn) sendBtn.disabled = false;
          thinkingEl.classList.remove('thinking');
          const msg = 'Lỗi kết nối AI Studio: ' + (err && err.message ? err.message : err);
          thinkingEl.textContent = msg;
          chatHistory.push({ role: 'bot', text: msg });
        })
        .askGeminiStudyAssistant(q, getSelectedChatWeekContext(), historyBefore, cfg);
    };
  }

  window.switchAiLabSubtab = function (key) {
    document.querySelectorAll('#viewAiLab .ailab-subtabs .pill-btn').forEach((b) => b.classList.toggle('active', b.dataset.sub === key));
    document.querySelectorAll('#viewAiLab .ailab-pane').forEach((p) => p.classList.toggle('active', p.id === 'aiPane_' + key));
    if (key === 'history') loadChatSessionsList();
  };

  function mountStage2B() {
    upgradeChatDispatcher();

    // 1. Add Traceback AI bar + Rubric Review + Generate Pytest buttons into Code Studio
    const consoleOut = document.getElementById('consoleOut');
    if (consoleOut && !document.getElementById('tbAiBar')) {
      const bar = document.createElement('div');
      bar.id = 'tbAiBar';
      bar.className = 'tb-ai-bar';
      bar.innerHTML =
        '<span style="font-size:0.78rem;font-weight:700;color:#dc2626">Phát hiện lỗi / Traceback trong kết quả chạy!</span>' +
        '<button type="button" class="btn btn-primary" onclick="askAiFixTraceback()">✨ Hỏi AI sửa lỗi này</button>';
      consoleOut.parentNode.appendChild(bar);
      watchConsoleForErrors();
    }

    const saveDriveBtn = document.getElementById('btnSaveDrive');
    if (saveDriveBtn && saveDriveBtn.parentNode && !document.getElementById('btnAiRubric')) {
      saveDriveBtn.parentNode.insertAdjacentHTML('beforeend',
        '<button type="button" class="btn btn-lg" id="btnAiRubric" onclick="runAiRubricReview()">📋 AI Review (Rubric)</button>' +
        '<button type="button" class="btn btn-lg" id="btnAiPytest" onclick="runAiGeneratePytest()">🧪 Sinh file Pytest</button>'
      );
    }

    // 2. Enhance Floating Chat Window with Vision Upload/Paste, Voice Mic/Speaker, and Save Chat button
    const chatHeadActions = document.querySelector('#chatWindow .chat-head-actions');
    if (chatHeadActions && !document.getElementById('btnChatSaveSession')) {
      chatHeadActions.insertAdjacentHTML('afterbegin',
        '<button type="button" class="chat-icon-btn" id="btnChatSaveSession" onclick="saveCurrentChatToSheet()" title="Lưu phiên chat vào AI_Chats">💾</button>' +
        '<button type="button" class="chat-icon-btn" id="btnChatSpeak" onclick="toggleChatAutoSpeak()" title="Bật/Tắt đọc to câu trả lời (Web Speech)">🔊</button>'
      );
    }

    const chatForm = document.querySelector('#chatWindow .chat-input-bar');
    if (chatForm && !document.getElementById('chatVisionBar')) {
      const vBar = document.createElement('div');
      vBar.id = 'chatVisionBar';
      vBar.className = 'chat-vision-bar';
      vBar.innerHTML =
        '<div style="display:flex;align-items:center;gap:8px"><img id="chatVisionThumb" class="chat-vision-thumb" alt="preview"><span id="chatVisionName"></span></div>' +
        '<button type="button" class="btn" onclick="clearPendingChatImage()">✕ Bỏ ảnh</button>';
      chatForm.parentNode.insertBefore(vBar, chatForm);

      chatForm.insertAdjacentHTML('afterbegin',
        '<input type="file" id="chatImgInput" accept="image/*" style="display:none" onchange="onChatImageSelected(event)">' +
        '<button type="button" class="chat-tool-btn" onclick="document.getElementById(\'chatImgInput\').click()" title="Đính kèm ảnh chụp lỗi (<3MB) hoặc Ctrl+V">🖼</button>' +
        '<button type="button" class="chat-tool-btn" id="btnChatMic" onclick="startChatVoiceInput()" title="Nhập câu hỏi bằng giọng nói tiếng Việt">🎤</button>'
      );

      const chatInp = document.getElementById('chatInput');
      if (chatInp) {
        chatInp.addEventListener('paste', function (e) {
          const items = (e.clipboardData && e.clipboardData.items) || [];
          for (let i = 0; i < items.length; i++) {
            if (items[i].type && items[i].type.startsWith('image/')) {
              attachVisionFile(items[i].getAsFile());
              e.preventDefault();
              break;
            }
          }
        });
      }
    }

    // 3. Sidebar navAiLab + #viewAiLab
    const navGroup = document.querySelector('#sidebar .nav-group');
    if (navGroup && !document.getElementById('navAiLab')) {
      const btn = document.createElement('button');
      btn.className = 'nav-btn';
      btn.id = 'navAiLab';
      btn.setAttribute('onclick', "switchView('ailab')");
      btn.innerHTML = '<span class="nav-left"><span class="nav-dot"></span>AI Studio Nâng cao</span>';
      navGroup.appendChild(btn);
    }

    const main = document.getElementById('mainWorkspace');
    if (main && !document.getElementById('viewAiLab')) {
      const weekOpts = getActiveWeeks().map((w) => '<option value="' + esc(w.num) + '">Week ' + esc(w.num) + ' — ' + esc(w.title) + '</option>').join('');
      const sec = document.createElement('section');
      sec.id = 'viewAiLab';
      sec.className = 'view';
      sec.innerHTML =
        '<div class="sec-head" style="margin-bottom:12px">' +
          '<h2>AI Studio Nâng cao — Rubric · Socratic · Tóm tắt · Pytest · Dịch Code · Evidence</h2>' +
          '<button type="button" class="pill-btn" onclick="switchView(\'catalog\')">← Danh mục</button>' +
        '</div>' +
        '<div class="ailab-subtabs">' +
          '<button type="button" class="pill-btn active" data-sub="review" onclick="switchAiLabSubtab(\'review\')">📋 Review &amp; Debug AI</button>' +
          '<button type="button" class="pill-btn" data-sub="socratic" onclick="switchAiLabSubtab(\'socratic\')">🎓 Gia sư 3 cấp độ</button>' +
          '<button type="button" class="pill-btn" data-sub="summary" onclick="switchAiLabSubtab(\'summary\')">📑 Tóm tắt tuần</button>' +
          '<button type="button" class="pill-btn" data-sub="pytest" onclick="switchAiLabSubtab(\'pytest\')">🧪 Sinh file Pytest</button>' +
          '<button type="button" class="pill-btn" data-sub="translate" onclick="switchAiLabSubtab(\'translate\')">⇄ Dịch ngôn ngữ</button>' +
          '<button type="button" class="pill-btn" data-sub="evidence" onclick="switchAiLabSubtab(\'evidence\')">📝 Soạn evidence.md</button>' +
          '<button type="button" class="pill-btn" data-sub="history" onclick="switchAiLabSubtab(\'history\')">💬 Lịch sử Chat AI</button>' +
        '</div>' +

        // Pane 51 & 52
        '<div id="aiPane_review" class="ailab-pane active"><div class="card-panel">' +
          '<h3><span>📋 Kết quả AI Code Review (Rubric 5 tiêu chí) &amp; Phân tích Traceback</span><div class="btn-bar">' +
            '<button type="button" class="btn btn-primary" onclick="runAiRubricReview()">Chấm Rubric code trong Studio</button>' +
            '<button type="button" class="btn" onclick="askAiFixTraceback()">Phân tích lỗi Studio</button>' +
          '</div></h3>' +
          '<div id="aiStudioQuickOut" class="ai-output-box">Bấm nút ở trên (hoặc nút ngay trong Code Studio) để AI chấm điểm theo 5 tiêu chí Rubric hoặc phân tích Traceback!</div>' +
        '</div></div>' +

        // Pane 53: Socratic Tutor
        '<div id="aiPane_socratic" class="ailab-pane"><div class="study-grid">' +
          '<div class="card-panel">' +
            '<h3><span>🎓 Gia sư gợi ý 3 cấp độ (Không giải hộ ngay)</span></h3>' +
            '<div class="form-field"><label for="socWeekSel">Tuần học</label><select id="socWeekSel">' + weekOpts + '</select></div>' +
            '<div class="form-field"><label for="socProblemInp">Mô tả đề bài / phần đang vướng</label><textarea id="socProblemInp" style="min-height:76px;font-family:inherit" placeholder="VD: Làm sao lọc từ trùng lặp và đếm tần suất trong câu?"></textarea></div>' +
            '<div class="form-field"><label for="socCodeInp">Đoạn code bạn đã thử (tùy chọn)</label><textarea id="socCodeInp" style="min-height:76px"></textarea></div>' +
            '<div class="btn-bar">' +
              '<button type="button" class="btn btn-primary" onclick="requestSocraticLevel(1)">Mức 1: Tư duy</button>' +
              '<button type="button" class="btn" onclick="requestSocraticLevel(2)">Mức 2: Khung hàm</button>' +
              '<button type="button" class="btn" onclick="requestSocraticLevel(3)">Mức 3: Từng bước</button>' +
            '</div>' +
          '</div>' +
          '<div class="card-panel"><h3><span>Gợi ý từ Gia sư AI</span></h3><div id="socOutputArea" class="ai-output-box">Chọn Mức 1 → 2 → 3 để tự tháo gỡ bài tập từng bước!</div></div>' +
        '</div></div>' +

        // Pane 54: Week Summarizer
        '<div id="aiPane_summary" class="ailab-pane"><div class="card-panel">' +
          '<h3><span>📑 Tóm tắt nhanh tài liệu tuần (5 ý · 3 lỗi hay mắc · 2 bài luyện)</span><div class="btn-bar"><select id="sumWeekSel" class="mf-sort">' + weekOpts + '</select><button type="button" class="btn btn-primary" onclick="runAiWeekSummary()">✦ Tóm tắt ngay</button></div></h3>' +
          '<div id="sumOutputArea" class="ai-output-box">Chọn tuần và bấm "✦ Tóm tắt ngay" để Gemini đọc README.md / notes.md trên Drive và tóm lược trọng tâm.</div>' +
        '</div></div>' +

        // Pane 55: Pytest Generator
        '<div id="aiPane_pytest" class="ailab-pane"><div class="card-panel">' +
          '<h3><span>🧪 File Pytest tự sinh: <code id="pytestFileLbl">test_module.py</code></span><div class="btn-bar">' +
            '<button type="button" class="btn btn-primary" onclick="runAiGeneratePytest()">✦ Sinh từ Code Studio</button>' +
            '<button type="button" class="btn" onclick="openGeneratedPytestInStudio()">Mở vào Studio</button>' +
            '<button type="button" class="btn" onclick="saveGeneratedPytestToDrive()">💾 Lưu vào Drive (Admin)</button>' +
          '</div></h3>' +
          '<div id="pytestGenOut" class="ai-output-box" style="font-family:var(--mono)">Bấm "✦ Sinh từ Code Studio" để tự động tạo normal cases, edge cases và pytest.raises.</div>' +
        '</div></div>' +

        // Pane 58: Code Translator
        '<div id="aiPane_translate" class="ailab-pane"><div class="study-grid">' +
          '<div class="card-panel">' +
            '<h3><span>⇄ Chuyển đổi ngôn ngữ (Python ↔ C++ ↔ JavaScript)</span></h3>' +
            '<div class="form-grid">' +
              '<div class="form-field"><label for="trFromSel">Từ ngôn ngữ</label><select id="trFromSel"><option value="Python">Python</option><option value="C++">C++</option><option value="JavaScript">JavaScript</option></select></div>' +
              '<div class="form-field"><label for="trToSel">Sang ngôn ngữ</label><select id="trToSel"><option value="JavaScript">JavaScript</option><option value="C++">C++</option><option value="Python">Python</option></select></div>' +
            '</div>' +
            '<div class="form-field"><label for="trInputCode">Mã nguồn đầu vào</label><textarea id="trInputCode" style="min-height:130px">def is_even(n: int) -> bool:\n    return n % 2 == 0\n\nprint([x for x in range(10) if is_even(x)])</textarea></div>' +
            '<div class="btn-bar">' +
              '<button type="button" class="btn btn-primary" onclick="runAiCodeTranslate()">⇄ Dịch mã ngay</button>' +
              '<button type="button" class="btn" onclick="document.getElementById(\'trInputCode\').value = document.getElementById(\'codeEditor\').value">Lấy từ Code Studio</button>' +
            '</div>' +
          '</div>' +
          '<div class="card-panel"><h3><span>Kết quả dịch &amp; Lưu ý khác biệt</span></h3><div id="trOutputArea" class="ai-output-box">Chọn ngôn ngữ nguồn/đích và bấm Dịch mã.</div></div>' +
        '</div></div>' +

        // Pane 59: Auto evidence.md
        '<div id="aiPane_evidence" class="ailab-pane"><div class="study-grid">' +
          '<div class="card-panel">' +
            '<h3><span>📝 Tự soạn phiếu minh chứng evidence.md</span></h3>' +
            '<div class="form-grid">' +
              '<div class="form-field"><label for="evWeekSel">Tuần học</label><select id="evWeekSel">' + weekOpts + '</select></div>' +
              '<div class="form-field"><label for="evShaInp">Commit SHA / Link GitHub</label><input id="evShaInp" type="text" placeholder="VD: dba6d8f"></div>' +
            '</div>' +
            '<div class="form-field"><label for="evFilesInp">Các file đã hoàn thành</label><input id="evFilesInp" type="text" placeholder="VD: exercises/ex01.py, mini-project/main.py"></div>' +
            '<div class="form-field"><label for="evBugsInp">Lỗi đã sửa &amp; kinh nghiệm rút ra</label><textarea id="evBugsInp" style="min-height:66px;font-family:inherit" placeholder="VD: Sửa lỗi ValueError khi nhập chuỗi rỗng"></textarea></div>' +
            '<div class="form-field"><label for="evNoteInp">Ghi chú bổ sung</label><input id="evNoteInp" type="text" placeholder="VD: Chạy pytest 16/16 PASS"></div>' +
            '<button type="button" class="btn btn-primary btn-lg" onclick="runAiGenerateEvidence()">✦ Soạn evidence.md bằng AI</button>' +
          '</div>' +
          '<div class="card-panel">' +
            '<h3><span>Nội dung evidence.md</span><div class="btn-bar"><button type="button" class="btn" onclick="copyEvidenceMd()">📋 Copy</button><button type="button" class="btn btn-primary" onclick="saveEvidenceMdToDrive()">💾 Lưu lên Drive</button></div></h3>' +
            '<div id="evOutputArea" class="ai-output-box" style="font-family:var(--mono)">Điền thông tin bên trái để AI soạn sẵn phiếu minh chứng chuẩn nộp bài.</div>' +
          '</div>' +
        '</div></div>' +

        // Pane 56: Chat History
        '<div id="aiPane_history" class="ailab-pane"><div class="card-panel">' +
          '<h3><span>💬 Quản lý nhiều phiên Chat AI (Sheet AI_Chats)</span><div class="btn-bar">' +
            '<button type="button" class="btn btn-primary" onclick="startNewAiChatSession()">+ Phiên mới</button>' +
            '<button type="button" class="btn" onclick="saveCurrentChatToSheet()">💾 Lưu chat hiện tại</button>' +
            '<button type="button" class="btn" onclick="loadChatSessionsList()">↻ Tải lại</button>' +
          '</div></h3>' +
          '<div class="form-field"><input id="chatHistSearchInp" type="search" placeholder="Tìm theo tiêu đề hoặc nội dung cuộc hội thoại..." oninput="renderChatSessionsList()"></div>' +
          '<div id="chatSessionsList" style="display:flex;flex-direction:column;gap:8px"></div>' +
        '</div></div>';

      main.appendChild(sec);
    }
  }

  PYJ.registerView('ailab', 'viewAiLab', 'navAiLab');
  PYJ.on('afterBoot', mountStage2B);

  PYJ.cmdProviders.push(function () {
    return [
      { title: 'Mở AI Studio Nâng cao (Rubric · Socratic · Pytest · Dịch code)', tag: 'AI', run: () => switchView('ailab', true) },
      { title: 'Chấm Code Studio theo Rubric 5 tiêu chí (AI Reviewer)', tag: 'AI', run: () => runAiRubricReview() },
      { title: 'Sinh tự động file kiểm thử Pytest từ Code Studio', tag: 'TEST', run: () => runAiGeneratePytest() },
      { title: 'Mở Gia sư Socratic gợi ý 3 cấp độ', tag: 'AI', run: () => { switchView('ailab', true); switchAiLabSubtab('socratic'); } },
      { title: 'Tóm tắt nhanh tài liệu tuần học (5 ý · 3 lỗi · 2 bài)', tag: 'AI', run: () => { switchView('ailab', true); switchAiLabSubtab('summary'); } },
      { title: 'Chuyển đổi code Python ↔ C++ ↔ JavaScript', tag: 'AI', run: () => { switchView('ailab', true); switchAiLabSubtab('translate'); } },
      { title: 'Tự soạn phiếu minh chứng evidence.md', tag: 'MD', run: () => { switchView('ailab', true); switchAiLabSubtab('evidence'); } },
      { title: 'Mở Lịch sử nhiều phiên Chat AI (AI_Chats)', tag: 'CHAT', run: () => { switchView('ailab', true); switchAiLabSubtab('history'); } }
    ];
  });
})();
