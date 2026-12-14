// =============================================================================
// STAGE 1C (PHẦN 1) — CHEAT SHEET, FLASHCARDS SM-2, VAULT, EXAM MODE, AZOTA (#21-#25)
// =============================================================================
(function () {
  const FC_KEY = 'pyj_m1c_flashcards';
  const VAULT_KEY = 'pyj_m1c_wrong_vault';

  // --- #21 Interactive Python Cheat Sheet ---
  const CHEAT_ITEMS = [
    { cat: 'Print/Types', title: 'Biến, ép kiểu & f-string', desc: 'Định dạng số thực, kiểm tra kiểu dữ liệu', code: 'name = "Bao"\nscore = 9.256\nprint(f"{name}: {score:.2f} ({type(score).__name__})")' },
    { cat: 'Conditions', title: 'Guard Clause & Boolean', desc: 'Chặn đầu vào không hợp lệ và trả sớm', code: 'def grade(score: float) -> str:\n    if not (0 <= score <= 10):\n        return "Invalid"\n    return "Gioi" if score >= 8 else "Dat"\nprint(grade(8.5), grade(-1))' },
    { cat: 'Strings/Regex', title: 'Regex fullmatch với re.ASCII', desc: 'Khớp toàn bộ chuỗi mã vé chỉ nhận số ASCII 0-9', code: 'import re\npat = re.compile(r"EV-\\d{3}", re.ASCII)\nfor s in ["EV-123", "EV-123X", "EV-99"]:\n    print(s, "->", bool(pat.fullmatch(s)))' },
    { cat: 'List/Tuple', title: 'Slicing, Copy & Star-Unpacking', desc: 'Tránh lỗi alias và tách phần tử gọn', code: 'nums = [10, 20, 30, 40]\ncopy_nums = nums.copy()\nfirst, *middle, last = copy_nums\nprint(first, middle, last)' },
    { cat: 'Loop', title: 'enumerate, zip & Comprehension', desc: 'Duyệt song song kèm chỉ số sạch sẽ', code: 'names = ["An", "Binh", "Chi"]\nscores = [8.5, 9.0, 7.5]\nfor i, (n, s) in enumerate(zip(names, scores), 1):\n    print(f"{i}. {n}: {s}")\npassed = [n for n, s in zip(names, scores) if s >= 8]\nprint("Dat >=8:", passed)' },
    { cat: 'Function', title: 'Hàm sạch & Default None an toàn', desc: 'Tránh lỗi mutable default argument []', code: 'def append_tag(tag: str, tags: list[str] | None = None) -> list[str]:\n    result = list(tags) if tags is not None else []\n    result.append(tag)\n    return result\nprint(append_tag("python"), append_tag("pytest"))' },
    { cat: 'Dict/Set', title: 'Đếm tần suất & Phép toán tập hợp', desc: 'Dùng dict.get() và toán tử &, |, - của set', code: 'words = ["py", "ai", "py", "test"]\nfreq = {}\nfor w in words:\n    freq[w] = freq.get(w, 0) + 1\nprint("Freq:", freq)\nprint("Chung:", {"py", "git"} & {"py", "sql"})' },
    { cat: 'File I/O', title: 'pathlib + JSON UTF-8 (mô phỏng)', desc: 'Đọc/ghi JSON tiếng Việt với ensure_ascii=False', code: 'import json\ndata = {"hoc_vien": "Trần Ngọc Bảo", "tuan": 14}\nraw = json.dumps(data, ensure_ascii=False, indent=2)\nprint(raw)\nprint("Parsed:", json.loads(raw)["hoc_vien"])' },
    { cat: 'Exception', title: 'try / except / else / finally', desc: 'Bắt ngoại lệ cụ thể, không dùng bare except', code: 'def safe_div(a: float, b: float) -> float:\n    try:\n        res = a / b\n    except ZeroDivisionError:\n        print("Khong the chia cho 0")\n        return 0.0\n    else:\n        return round(res, 2)\n    finally:\n        print("Hoan tat phep chia")\nprint(safe_div(10, 4), safe_div(10, 0))' },
    { cat: 'Pytest', title: 'Arrange -> Act -> Assert', desc: 'Kiểm thử normal case, edge case & invalid input', code: 'def avg(xs):\n    if not xs:\n        raise ValueError("Danh sach rong")\n    return sum(xs) / len(xs)\nassert avg([8, 10]) == 9.0\ntry:\n    avg([])\n    assert False, "Phai nem ValueError"\nexcept ValueError:\n    print("Edge test PASS!")' },
    { cat: 'OOP', title: 'Class, __init__, __str__ & Composition', desc: 'Ghép đối tượng nhỏ thay vì kế thừa phức tạp', code: 'class Engine:\n    def __init__(self, hp: int): self.hp = hp\nclass Car:\n    def __init__(self, name: str, engine: Engine):\n        self.name = name\n        self.engine = engine\n    def __str__(self): return f"{self.name} ({self.engine.hp} HP)"\nprint(Car("PyCar", Engine(150)))' }
  ];

  window.runSnippetInStudio = function (code, fileName) {
    const ed = document.getElementById('codeEditor');
    const fn = document.getElementById('csFileName');
    if (ed) ed.value = code;
    if (fn && fileName) fn.value = fileName;
    if (typeof setCodeMode === 'function') setCodeMode('python');
    if (typeof updateEditorStats === 'function') updateEditorStats();
    switchView('code', true);
    showToast('Đã nạp mã vào Code Studio — bấm ▶ Chạy Code (Ctrl+Enter)!');
  };

  function renderCheatSheet() {
    const grid = document.getElementById('cheatGridArea');
    if (!grid) return;
    const q = (document.getElementById('cheatSearchInp') ? document.getElementById('cheatSearchInp').value : '').trim().toLowerCase();
    const cat = document.getElementById('cheatCatSel') ? document.getElementById('cheatCatSel').value : 'all';
    const list = CHEAT_ITEMS.filter((it) => {
      if (cat !== 'all' && it.cat !== cat) return false;
      if (!q) return true;
      return (it.cat + ' ' + it.title + ' ' + it.desc + ' ' + it.code).toLowerCase().includes(q);
    });
    if (!list.length) {
      grid.innerHTML = '<div class="state-box">Không tìm thấy mẫu cú pháp phù hợp.</div>';
      return;
    }
    grid.innerHTML = list.map((it, idx) => (
      '<article class="cheat-card">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px">' +
          '<strong>' + esc(it.title) + '</strong>' +
          '<span class="badge-chip">' + esc(it.cat) + '</span>' +
        '</div>' +
        '<small style="color:var(--muted)">' + esc(it.desc) + '</small>' +
        '<pre>' + esc(it.code) + '</pre>' +
        '<div class="btn-bar">' +
          '<button type="button" class="btn btn-primary" onclick="runCheatItem(' + CHEAT_ITEMS.indexOf(it) + ')">▶ Chạy thử trong Code Studio</button>' +
          '<button type="button" class="btn" onclick="copyCheatItem(' + CHEAT_ITEMS.indexOf(it) + ')">Copy</button>' +
        '</div>' +
      '</article>'
    )).join('');
  }

  window.filterCheatSheet = renderCheatSheet;
  window.runCheatItem = function (idx) {
    const it = CHEAT_ITEMS[idx];
    if (it) runSnippetInStudio(it.code, 'cheatsheet_' + (idx + 1) + '.py');
  };
  window.copyCheatItem = function (idx) {
    const it = CHEAT_ITEMS[idx];
    if (!it) return;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(it.code).then(() => showToast('Đã sao chép đoạn mẫu!')).catch(() => fallbackCopy(it.code));
    } else fallbackCopy(it.code);
  };

  // --- #22 Flashcards (SM-2 Spaced Repetition) ---
  const DEFAULT_CARDS = [
    { id: 'fc1', week: '02', front: 'Hàm input() trong Python trả về kiểu dữ liệu gì?', back: 'Luôn trả về chuỗi (str). Cần dùng int() / float() nếu tính toán số.', interval: 0, ease: 2.5, reps: 0, nextDue: 0 },
    { id: 'fc2', week: '03', front: 'Kể tên các giá trị Falsy phổ biến trong Python?', back: 'False, None, 0, 0.0, "", [], (), {}, set().', interval: 0, ease: 2.5, reps: 0, nextDue: 0 },
    { id: 'fc3', week: '04', front: 'Khác nhau giữa re.search() và re.fullmatch()?', back: 're.search() tìm đoạn khớp đầu tiên bên trong chuỗi; re.fullmatch() yêu cầu TOÀN BỘ chuỗi khớp mẫu.', interval: 0, ease: 2.5, reps: 0, nextDue: 0 },
    { id: 'fc4', week: '05', front: 'Lỗi aliasing khi gán b = a với list xảy ra thế nào?', back: 'a và b trỏ cùng 1 list trong bộ nhớ. Sửa b sẽ làm thay đổi a. Muốn tách biệt hãy dùng a.copy() hoặc a[:].', interval: 0, ease: 2.5, reps: 0, nextDue: 0 },
    { id: 'fc5', week: '06', front: 'Khi nào dùng enumerate() và zip()?', back: 'enumerate(xs, start=1) để lấy cả chỉ số lẫn giá trị; zip(a, b) để duyệt song song nhiều chuỗi.', interval: 0, ease: 2.5, reps: 0, nextDue: 0 },
    { id: 'fc6', week: '07', front: 'Tại sao không dùng default argument kiểu list rỗng def f(x=[]):?', back: 'Giá trị mặc định [] chỉ tạo 1 lần khi định nghĩa hàm và bị dùng chung giữa các lần gọi. Dùng None rồi khởi tạo trong thân hàm.', interval: 0, ease: 2.5, reps: 0, nextDue: 0 },
    { id: 'fc7', week: '08', front: 'Khởi tạo set rỗng đúng chuẩn là gì?', back: 'set() — vì {} tạo ra dictionary rỗng.', interval: 0, ease: 2.5, reps: 0, nextDue: 0 },
    { id: 'fc8', week: '10', front: 'Khi ghi JSON tiếng Việt và CSV trên Windows cần tham số nào?', back: 'JSON: ensure_ascii=False, encoding="utf-8". CSV: open(..., newline="", encoding="utf-8").', interval: 0, ease: 2.5, reps: 0, nextDue: 0 },
    { id: 'fc9', week: '11', front: 'Khối else trong try/except/else/finally chạy khi nào?', back: 'Chỉ chạy khi khối try KHÔNG phát sinh bất kỳ ngoại lệ nào. finally luôn chạy dù có lỗi hay không.', interval: 0, ease: 2.5, reps: 0, nextDue: 0 },
    { id: 'fc10', week: '12', front: 'Cách kiểm tra ngoại lệ bắt buộc trong pytest?', back: 'with pytest.raises(ValueError):\n    ham_gay_loi()', interval: 0, ease: 2.5, reps: 0, nextDue: 0 },
    { id: 'fc11', week: '13', front: 'Tác dụng của if __name__ == "__main__": là gì?', back: 'Chỉ chạy đoạn code bên trong khi thực thi trực tiếp file, không chạy khi file bị import làm module.', interval: 0, ease: 2.5, reps: 0, nextDue: 0 },
    { id: 'fc12', week: '14', front: 'Phân biệt Composition (has-a) và Inheritance (is-a)?', back: 'Composition ghép đối tượng thành phần làm thuộc tính (linh hoạt, dễ test); Inheritance chỉ nên dùng khi quan hệ phân loại thực sự phù hợp.', interval: 0, ease: 2.5, reps: 0, nextDue: 0 }
  ];

  let flashcards = [];
  let fcFlipped = false;
  let fcCurrentId = null;

  function loadFlashcards() {
    try {
      const saved = JSON.parse(safeLocalGet(FC_KEY, 'null') || 'null');
      flashcards = Array.isArray(saved) && saved.length ? saved : DEFAULT_CARDS.map((c) => Object.assign({}, c));
    } catch (_e) {
      flashcards = DEFAULT_CARDS.map((c) => Object.assign({}, c));
    }
  }

  function saveFlashcards() {
    safeLocalSet(FC_KEY, JSON.stringify(flashcards));
  }

  function pickNextFlashcard() {
    const now = Date.now();
    const due = flashcards.filter((c) => (c.nextDue || 0) <= now);
    if (due.length) return due[0];
    return flashcards.slice().sort((a, b) => (a.nextDue || 0) - (b.nextDue || 0))[0] || null;
  }

  function renderFlashcardUI() {
    const stage = document.getElementById('flashcardStage');
    const stats = document.getElementById('fcStatsBadge');
    if (!stage) return;
    const now = Date.now();
    const dueCount = flashcards.filter((c) => (c.nextDue || 0) <= now).length;
    if (stats) stats.textContent = 'Cần ôn hôm nay: ' + dueCount + ' / ' + flashcards.length + ' thẻ';

    let card = flashcards.find((c) => c.id === fcCurrentId);
    if (!card) {
      card = pickNextFlashcard();
      fcCurrentId = card ? card.id : null;
      fcFlipped = false;
    }
    if (!card) {
      stage.innerHTML = '<div>Chưa có thẻ Flashcard nào. Hãy thêm thẻ mới bên phải!</div>';
      return;
    }
    const nextStr = card.nextDue && card.nextDue > now
      ? 'Lịch ôn tiếp: ' + new Date(card.nextDue).toLocaleDateString('vi-VN')
      : 'Cần ôn ngay';
    stage.innerHTML =
      '<span class="flashcard-face-tag">WEEK ' + esc(card.week) + ' · ' + (fcFlipped ? 'MẶT SAU (ĐÁP ÁN)' : 'MẶT TRƯỚC (CÂU HỎI)') + '</span>' +
      '<div class="flashcard-body">' + esc(fcFlipped ? card.back : card.front) + '</div>' +
      '<small style="color:var(--muted)">' + (fcFlipped ? 'Đánh giá mức độ nhớ bên dưới (' + nextStr + ')' : 'Bấm vào thẻ để lật xem đáp án · ' + nextStr) + '</small>';
  }

  window.flipFlashcard = function () {
    fcFlipped = !fcFlipped;
    renderFlashcardUI();
  };

  window.rateFlashcard = function (level) {
    const card = flashcards.find((c) => c.id === fcCurrentId);
    if (!card) return;
    const DAY = 24 * 3600 * 1000;
    if (level === 'again') {
      card.reps = 0;
      card.interval = 0;
      card.ease = Math.max(1.3, (card.ease || 2.5) - 0.2);
      card.nextDue = Date.now();
      // Move to end of list so user sees another card first
      flashcards = flashcards.filter((c) => c.id !== card.id).concat([card]);
    } else if (level === 'hard') {
      card.reps = (card.reps || 0) + 1;
      card.interval = Math.max(1, Math.round((card.interval || 1) * 1.2));
      card.ease = Math.max(1.3, (card.ease || 2.5) - 0.1);
      card.nextDue = Date.now() + card.interval * DAY;
    } else {
      card.reps = (card.reps || 0) + 1;
      card.ease = Math.min(3.0, (card.ease || 2.5) + 0.1);
      card.interval = card.reps === 1 ? 1 : (card.reps === 2 ? 4 : Math.round((card.interval || 2) * card.ease));
      card.nextDue = Date.now() + card.interval * DAY;
    }
    saveFlashcards();
    const nextCard = pickNextFlashcard();
    fcCurrentId = nextCard ? nextCard.id : null;
    fcFlipped = false;
    renderFlashcardUI();
    showToast(level === 'again' ? 'Sẽ nhắc lại thẻ này ngay!' : 'Đã lên lịch ôn lại sau ' + card.interval + ' ngày (SM-2)');
  };

  window.addCustomFlashcard = function () {
    const week = document.getElementById('fcWeekInp').value || '01';
    const front = document.getElementById('fcFrontInp').value.trim();
    const back = document.getElementById('fcBackInp').value.trim();
    if (!front || !back) { showToast('Nhập đủ Mặt trước và Mặt sau của thẻ'); return; }
    const newCard = { id: 'fc-' + Date.now(), week: week, front: front, back: back, interval: 0, ease: 2.5, reps: 0, nextDue: 0 };
    flashcards.unshift(newCard);
    saveFlashcards();
    fcCurrentId = newCard.id;
    fcFlipped = false;
    document.getElementById('fcFrontInp').value = '';
    document.getElementById('fcBackInp').value = '';
    renderFlashcardUI();
    showToast('Đã thêm Flashcard mới!');
  };

  // --- #23 Wrong-Answer Vault ---
  let wrongVault = [];

  function loadWrongVault() {
    try {
      const saved = JSON.parse(safeLocalGet(VAULT_KEY, '[]') || '[]');
      wrongVault = Array.isArray(saved) ? saved : [];
    } catch (_e) { wrongVault = []; }
  }

  function saveWrongVault() {
    safeLocalSet(VAULT_KEY, JSON.stringify(wrongVault));
  }

  function recordWrongQuestions(weekNum, questions, answers) {
    if (!Array.isArray(questions)) return;
    let added = 0;
    questions.forEach((q, idx) => {
      if (answers[idx] !== q.answer) {
        const exists = wrongVault.some((v) => v.q === q.q);
        if (!exists) {
          wrongVault.unshift({
            id: 'wv-' + Date.now() + '-' + idx,
            week: q.weekNum || weekNum || '01',
            q: q.q,
            options: q.options,
            answer: q.answer,
            explanation: q.explanation || '',
            fixed: false
          });
          added++;
        }
      }
    });
    if (added > 0) {
      saveWrongVault();
      renderWrongVaultUI();
    }
  }

  function renderWrongVaultUI() {
    const box = document.getElementById('vaultListArea');
    const badge = document.getElementById('vaultCountBadge');
    const active = wrongVault.filter((v) => !v.fixed);
    if (badge) badge.textContent = active.length + ' câu cần ôn';
    if (!box) return;
    if (!active.length) {
      box.innerHTML = '<div class="state-box" style="padding:20px">Tuyệt vời! Hiện không còn câu sai tồn đọng trong kho. Khi làm Quiz hoặc Exam có câu sai, hệ thống sẽ tự lưu tại đây.</div>';
      return;
    }
    const letters = ['A', 'B', 'C', 'D'];
    box.innerHTML = active.map((v) => (
      '<div class="card-panel" style="padding:14px">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px">' +
          '<span class="badge-chip">Week ' + esc(v.week) + '</span>' +
          '<button type="button" class="btn" onclick="markVaultFixed(\'' + esc(v.id) + '\')">✓ Đánh dấu đã khắc phục</button>' +
        '</div>' +
        '<div style="font-weight:800;font-size:0.88rem">' + esc(v.q) + '</div>' +
        '<div class="quiz-options">' +
          v.options.map((opt, oi) => (
            '<button type="button" class="quiz-opt" onclick="checkVaultRetry(\'' + esc(v.id) + '\',' + oi + ',this)">' +
              '<span class="quiz-opt-key">' + letters[oi] + '</span><span>' + esc(opt) + '</span>' +
            '</button>'
          )).join('') +
        '</div>' +
        '<div id="vaultFb_' + esc(v.id) + '" style="font-size:0.79rem;color:var(--muted);display:none"></div>' +
      '</div>'
    )).join('');
  }

  window.checkVaultRetry = function (id, optIdx, btnEl) {
    const v = wrongVault.find((x) => x.id === id);
    if (!v) return;
    const fb = document.getElementById('vaultFb_' + id);
    const parent = btnEl ? btnEl.parentNode : null;
    if (parent) parent.querySelectorAll('.quiz-opt').forEach((b) => b.classList.remove('is-correct', 'is-wrong'));
    if (optIdx === v.answer) {
      if (btnEl) btnEl.classList.add('is-correct');
      if (fb) {
        fb.style.display = 'block';
        fb.style.color = 'var(--ok)';
        fb.innerHTML = '<strong>Chính xác!</strong> ' + esc(v.explanation) + ' — Bấm "✓ Đánh dấu đã khắc phục" để hoàn tất.';
      }
      showToast('Chính xác! Bạn có thể đánh dấu đã khắc phục câu này.');
    } else {
      if (btnEl) btnEl.classList.add('is-wrong');
      if (fb) {
        fb.style.display = 'block';
        fb.style.color = '#dc2626';
        fb.textContent = 'Chưa đúng rồi, thử lại phương án khác nhé!';
      }
    }
  };

  window.markVaultFixed = function (id) {
    const v = wrongVault.find((x) => x.id === id);
    if (v) v.fixed = true;
    saveWrongVault();
    renderWrongVaultUI();
    showToast('Đã đánh dấu khắc phục câu hỏi!');
  };

  // --- #24 Timed Exam Mode (Multi-week + Shuffled Questions & A/B/C/D + Auto-submit) ---
  let examState = { active: false, submitted: false, questions: [], answers: {}, secLeft: 0, timer: null };
  window.PYJ_LAST_EXAM_QS = [];

  function shuffleWithOptionOrder(qList) {
    return shuffleList(qList).map((orig) => {
      const tagged = orig.options.map((text, idx) => ({ text: text, isAns: idx === orig.answer }));
      const mixed = shuffleList(tagged);
      return {
        weekNum: orig.weekNum || '01',
        q: orig.q,
        options: mixed.map((x) => x.text),
        answer: mixed.findIndex((x) => x.isAns),
        explanation: orig.explanation || ''
      };
    });
  }

  window.selectAllExamWeeks = function (checked) {
    document.querySelectorAll('.exam-wk-cb').forEach((cb) => { cb.checked = checked; });
  };

  window.startTimedExam = function () {
    clearInterval(examState.timer);
    const chosenWeeks = [...document.querySelectorAll('.exam-wk-cb:checked')].map((cb) => cb.value);
    if (!chosenWeeks.length) { showToast('Hãy chọn ít nhất 1 tuần học để thi thử'); return; }
    const count = Math.max(5, Math.min(20, parseInt(document.getElementById('examCountSel').value, 10) || 10));
    const minutes = Math.max(5, Math.min(60, parseInt(document.getElementById('examMinSel').value, 10) || 15));

    let pool = [];
    chosenWeeks.forEach((wk) => {
      const bank = (typeof OFFLINE_QUIZ_BANK !== 'undefined' && OFFLINE_QUIZ_BANK[wk]) ? OFFLINE_QUIZ_BANK[wk] : [];
      bank.forEach((item) => pool.push(Object.assign({ weekNum: wk }, item)));
    });
    if (pool.length < count && typeof EXTRA_PYTHON_REVIEW_BANK !== 'undefined') {
      EXTRA_PYTHON_REVIEW_BANK.forEach((item) => pool.push(Object.assign({ weekNum: 'Tổng hợp' }, item)));
    }
    const finalQs = shuffleWithOptionOrder(pool).slice(0, count);
    if (!finalQs.length) { showToast('Không có đủ câu hỏi trong ngân hàng'); return; }

    examState = { active: true, submitted: false, questions: finalQs, answers: {}, secLeft: minutes * 60, timer: null };
    window.PYJ_LAST_EXAM_QS = finalQs;
    renderExamBody();
    updateExamClock();
    examState.timer = setInterval(function () {
      examState.secLeft--;
      updateExamClock();
      if (examState.secLeft <= 0) {
        submitTimedExam(true);
      }
    }, 1000);
    showToast('Bắt đầu thi thử: ' + finalQs.length + ' câu trong ' + minutes + ' phút!');
  };

  function updateExamClock() {
    const el = document.getElementById('examTimerPill');
    if (!el) return;
    const s = Math.max(0, examState.secLeft);
    el.textContent = String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
    el.classList.toggle('danger', s <= 60 && examState.active && !examState.submitted);
  }

  window.chooseExamOpt = function (qIdx, optIdx) {
    if (!examState.active || examState.submitted) return;
    examState.answers[qIdx] = optIdx;
    renderExamBody();
  };

  window.submitTimedExam = function (autoTimedOut) {
    if (!examState.active || examState.submitted) return;
    clearInterval(examState.timer);
    examState.timer = null;
    examState.submitted = true;
    let correct = 0;
    examState.questions.forEach((q, i) => { if (examState.answers[i] === q.answer) correct++; });
    const score10 = Math.round((correct / examState.questions.length) * 100) / 10;
    recordWrongQuestions('Exam', examState.questions, examState.answers);
    PYJ.emit('examSubmitted', { score10: score10, correct: correct, total: examState.questions.length });
    renderExamBody();
    showToast((autoTimedOut ? 'Hết giờ — tự động nộp bài! ' : 'Đã nộp bài! ') + 'Điểm: ' + score10 + '/10');
  };

  function renderExamBody() {
    const area = document.getElementById('examBodyArea');
    if (!area || !examState.active) return;
    const letters = ['A', 'B', 'C', 'D'];
    let headerHtml = '';
    if (examState.submitted) {
      let correct = 0;
      examState.questions.forEach((q, i) => { if (examState.answers[i] === q.answer) correct++; });
      const score10 = Math.round((correct / examState.questions.length) * 100) / 10;
      headerHtml =
        '<div class="quiz-score-banner" style="margin-bottom:12px">' +
          '<div><div style="font-size:0.74rem;font-weight:700">KẾT QUẢ PHÒNG THI BẤM GIỜ</div>' +
          '<div class="quiz-score-big">' + score10.toFixed(1) + ' / 10 điểm (' + correct + '/' + examState.questions.length + ' câu đúng)</div></div>' +
          '<button type="button" class="hero-cta" onclick="exportQuestionsToAzota(\'exam\')">📄 Xuất đề chuẩn Azota</button>' +
        '</div>';
    } else {
      const done = Object.keys(examState.answers).length;
      headerHtml =
        '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;gap:8px;flex-wrap:wrap">' +
          '<span class="badge-chip">Đã chọn ' + done + ' / ' + examState.questions.length + ' câu</span>' +
          '<button type="button" class="btn btn-primary btn-lg" onclick="submitTimedExam(false)">✔ Nộp bài ngay</button>' +
        '</div>';
    }
    area.innerHTML = headerHtml + examState.questions.map((q, qi) => (
      '<div class="quiz-question-card" style="margin-bottom:10px">' +
        '<div style="font-size:0.74rem;font-weight:800;color:var(--primary)">CÂU ' + (qi + 1) + ' · WEEK ' + esc(q.weekNum) + '</div>' +
        '<div class="quiz-q-title">' + esc(q.q) + '</div>' +
        '<div class="quiz-options">' +
          q.options.map((opt, oi) => {
            const cls = ['quiz-opt'];
            if (examState.submitted) {
              if (oi === q.answer) cls.push('is-correct');
              else if (examState.answers[qi] === oi && oi !== q.answer) cls.push('is-wrong');
            } else if (examState.answers[qi] === oi) {
              cls.push('selected');
            }
            return '<button type="button" class="' + cls.join(' ') + '" ' + (examState.submitted ? 'disabled' : '') + ' onclick="chooseExamOpt(' + qi + ',' + oi + ')"><span class="quiz-opt-key">' + letters[oi] + '</span><span>' + esc(opt) + '</span></button>';
          }).join('') +
        '</div>' +
        (examState.submitted ? '<div class="quiz-explain"><strong>Đáp án đúng: ' + letters[q.answer] + '.</strong> ' + esc(q.explanation) + '</div>' : '') +
      '</div>'
    )).join('');
  }

  // --- #25 Azota Export ---
  function formatAzotaText(qList, title) {
    const letters = ['A', 'B', 'C', 'D'];
    const lines = [title || 'ĐỀ TRẮC NGHIỆM PYTHON JOURNEY 2026 (CHUẨN AZOTA)', ''];
    qList.forEach((q, idx) => {
      lines.push('Câu ' + (idx + 1) + '. ' + q.q);
      q.options.forEach((opt, oi) => {
        lines.push(letters[oi] + '. ' + opt);
      });
      lines.push('Đáp án đúng: ' + letters[q.answer]);
      if (q.explanation) lines.push('Giải thích: ' + q.explanation);
      lines.push('');
    });
    return lines.join('\n');
  }

  window.exportQuestionsToAzota = function (sourceType) {
    let list = [];
    let label = 'ĐỀ TRẮC NGHIỆM PYTHON (AZOTA)';
    if (sourceType === 'quiz' && typeof quizState !== 'undefined' && Array.isArray(quizState.questions) && quizState.questions.length) {
      list = quizState.questions;
      label = 'ĐỀ TRẮC NGHIỆM WEEK ' + quizState.weekNum + ' (CHUẨN AZOTA)';
    } else if (sourceType === 'exam' && window.PYJ_LAST_EXAM_QS.length) {
      list = window.PYJ_LAST_EXAM_QS;
      label = 'ĐỀ THI TỔNG HỢP PYTHON JOURNEY (CHUẨN AZOTA)';
    } else if (sourceType === 'vault') {
      list = wrongVault.filter((v) => !v.fixed);
      label = 'BỘ CÂU ÔN TẬP KHO CÂU SAI (CHUẨN AZOTA)';
    } else {
      const wk = document.getElementById('azotaWeekSel') ? document.getElementById('azotaWeekSel').value : '01';
      list = typeof buildOfflineQuizQuestions === 'function' ? buildOfflineQuizQuestions(wk, 5) : [];
      label = 'ĐỀ TRẮC NGHIỆM WEEK ' + wk + ' (CHUẨN AZOTA)';
    }
    if (!list.length) {
      showToast('Chưa có câu hỏi ở nguồn này — hãy tạo Quiz / Exam trước hoặc chọn nguồn Tuần học');
      return;
    }
    const text = formatAzotaText(list, label);
    const out = document.getElementById('azotaOutputArea');
    if (out) out.textContent = text;
    switchView('practice', true);
    switchPracticeSubtab('azota');
    showToast('Đã chuyển ' + list.length + ' câu sang định dạng chuẩn Azota!');
  };

  window.copyAzotaText = function () {
    const txt = (document.getElementById('azotaOutputArea') ? document.getElementById('azotaOutputArea').textContent : '').trim();
    if (!txt) { showToast('Hãy tạo nội dung đề Azota trước'); return; }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(txt).then(() => showToast('Đã sao chép đề chuẩn Azota!')).catch(() => fallbackCopy(txt));
    } else fallbackCopy(txt);
  };

  window.downloadAzotaTxt = function () {
    const txt = (document.getElementById('azotaOutputArea') ? document.getElementById('azotaOutputArea').textContent : '').trim();
    if (!txt) { showToast('Hãy tạo nội dung đề Azota trước'); return; }
    triggerFileDownload(new Blob([String.fromCharCode(0xFEFF) + txt], { type: 'text/plain;charset=utf-8;' }), 'Python_Journey_Azota.txt');
    showToast('Đã tải tệp Python_Journey_Azota.txt!');
  };

  window.switchPracticeSubtab = function (key) {
    document.querySelectorAll('#viewPractice .practice-subtabs .pill-btn').forEach((b) => b.classList.toggle('active', b.dataset.sub === key));
    document.querySelectorAll('#viewPractice .practice-pane').forEach((p) => p.classList.toggle('active', p.id === 'pracPane_' + key));
    if (key === 'cheat') renderCheatSheet();
    if (key === 'flashcards') renderFlashcardUI();
    if (key === 'vault') renderWrongVaultUI();
    PYJ.emit('practiceTabChanged', { key: key });
  };

  function mountPracticeHub() {
    loadFlashcards();
    loadWrongVault();

    // Sidebar button navPractice
    const navGroup = document.querySelector('#sidebar .nav-group');
    if (navGroup && !document.getElementById('navPractice')) {
      const btn = document.createElement('button');
      btn.className = 'nav-btn';
      btn.id = 'navPractice';
      btn.setAttribute('onclick', "switchView('practice')");
      btn.innerHTML = '<span class="nav-left"><span class="nav-dot"></span>Ôn luyện &amp; Công cụ</span><span class="nav-count">1C</span>';
      navGroup.appendChild(btn);
    }

    const main = document.getElementById('mainWorkspace');
    if (main && !document.getElementById('viewPractice')) {
      const cats = [...new Set(CHEAT_ITEMS.map((x) => x.cat))];
      const catOpts = '<option value="all">Tất cả nhóm cú pháp (' + CHEAT_ITEMS.length + ')</option>' +
        cats.map((c) => '<option value="' + esc(c) + '">' + esc(c) + '</option>').join('');
      const weeks = getActiveWeeks();
      const weekOpts = weeks.map((w) => '<option value="' + esc(w.num) + '">Week ' + esc(w.num) + ' — ' + esc(w.title) + '</option>').join('');
      const examCheckboxes = weeks.map((w) => '<label class="exam-week-chip"><input type="checkbox" class="exam-wk-cb" value="' + esc(w.num) + '" ' + (parseInt(w.num, 10) <= 5 ? 'checked' : '') + '>W' + esc(w.num) + '</label>').join('');

      const sec = document.createElement('section');
      sec.id = 'viewPractice';
      sec.className = 'view';
      sec.innerHTML =
        '<div class="sec-head" style="margin-bottom:12px">' +
          '<h2>Ôn luyện, Cheat Sheet &amp; Công cụ Code nhanh</h2>' +
          '<button type="button" class="pill-btn" onclick="switchView(\'catalog\')">← Danh mục</button>' +
        '</div>' +
        '<div class="practice-subtabs" id="practiceSubtabs">' +
          '<button type="button" class="pill-btn active" data-sub="cheat" onclick="switchPracticeSubtab(\'cheat\')">📘 Cheat Sheet</button>' +
          '<button type="button" class="pill-btn" data-sub="flashcards" onclick="switchPracticeSubtab(\'flashcards\')">🃏 Flashcards SM-2</button>' +
          '<button type="button" class="pill-btn" data-sub="vault" onclick="switchPracticeSubtab(\'vault\')">🧠 Kho câu sai</button>' +
          '<button type="button" class="pill-btn" data-sub="exam" onclick="switchPracticeSubtab(\'exam\')">⏱ Phòng thi bấm giờ</button>' +
          '<button type="button" class="pill-btn" data-sub="azota" onclick="switchPracticeSubtab(\'azota\')">📄 Xuất Azota</button>' +
        '</div>' +

        // Pane 21: Cheat Sheet
        '<div id="pracPane_cheat" class="practice-pane active">' +
          '<div class="multi-filter-bar">' +
            '<input id="cheatSearchInp" type="search" placeholder="Lọc nhanh cú pháp (regex, pytest, json, OOP, list...)" oninput="filterCheatSheet()" style="flex:1;min-width:200px;padding:7px 12px;border-radius:999px;border:1px solid var(--border);background:var(--surface-soft);color:var(--ink)">' +
            '<select id="cheatCatSel" class="mf-sort" onchange="filterCheatSheet()">' + catOpts + '</select>' +
          '</div>' +
          '<div id="cheatGridArea" class="cheat-grid"></div>' +
        '</div>' +

        // Pane 22: Flashcards SM-2
        '<div id="pracPane_flashcards" class="practice-pane"><div class="study-grid">' +
          '<div class="card-panel">' +
            '<h3><span>🃏 Flashcards lặp lại ngắt quãng (SM-2)</span><span class="badge-chip" id="fcStatsBadge"></span></h3>' +
            '<div class="flashcard-stage" id="flashcardStage" onclick="flipFlashcard()"></div>' +
            '<div class="btn-bar" style="justify-content:center">' +
              '<button type="button" class="btn btn-lg" onclick="rateFlashcard(\'again\')">❌ Quên (lặp lại)</button>' +
              '<button type="button" class="btn btn-lg" onclick="rateFlashcard(\'hard\')">⚠ Khó (+1 ngày)</button>' +
              '<button type="button" class="btn btn-primary btn-lg" onclick="rateFlashcard(\'good\')">✓ Đã nhớ (SM-2)</button>' +
            '</div>' +
          '</div>' +
          '<div class="card-panel">' +
            '<h3><span>+ Thêm thẻ Flashcard tự tạo</span></h3>' +
            '<div class="form-field"><label for="fcWeekInp">Tuần học</label><select id="fcWeekInp">' + weekOpts + '</select></div>' +
            '<div class="form-field"><label for="fcFrontInp">Mặt trước (Câu hỏi / Khái niệm)</label><textarea id="fcFrontInp" style="min-height:70px;font-family:inherit" placeholder="VD: Sự khác nhau giữa list.sort() và sorted()?"></textarea></div>' +
            '<div class="form-field"><label for="fcBackInp">Mặt sau (Giải thích / Đáp án)</label><textarea id="fcBackInp" style="min-height:80px;font-family:inherit" placeholder="VD: sorted() trả list mới, list.sort() sửa tại chỗ và trả None."></textarea></div>' +
            '<button type="button" class="btn btn-primary btn-lg" onclick="addCustomFlashcard()">Lưu thẻ mới</button>' +
          '</div>' +
        '</div></div>' +

        // Pane 23: Wrong-Answer Vault
        '<div id="pracPane_vault" class="practice-pane">' +
          '<div class="card-panel" style="margin-bottom:12px">' +
            '<h3><span>🧠 Kho câu làm sai (Wrong-Answer Vault)</span><div class="btn-bar"><span class="badge-chip" id="vaultCountBadge">0 câu</span><button type="button" class="btn" onclick="exportQuestionsToAzota(\'vault\')">📄 Xuất kho câu sai ra Azota</button></div></h3>' +
            '<p style="margin:0;font-size:0.8rem;color:var(--muted)">Tự động lưu lại mọi câu làm sai từ Trắc nghiệm tuần hoặc Phòng thi bấm giờ. Chọn lại đáp án đúng và đánh dấu đã khắc phục!</p>' +
          '</div>' +
          '<div id="vaultListArea" style="display:flex;flex-direction:column;gap:10px"></div>' +
        '</div>' +

        // Pane 24: Exam Mode
        '<div id="pracPane_exam" class="practice-pane">' +
          '<div class="card-panel" style="margin-bottom:14px">' +
            '<h3><span>⏱ Phòng thi bấm giờ (Trộn đề &amp; Trộn A/B/C/D)</span><span class="exam-timer-pill" id="examTimerPill">15:00</span></h3>' +
            '<div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center">' +
              '<button type="button" class="btn" onclick="selectAllExamWeeks(true)">Chọn tất cả 15 tuần</button>' +
              '<button type="button" class="btn" onclick="selectAllExamWeeks(false)">Bỏ chọn</button>' +
            '</div>' +
            '<div class="exam-week-chips">' + examCheckboxes + '</div>' +
            '<div class="form-grid">' +
              '<div class="form-field"><label for="examCountSel">Số câu hỏi</label><select id="examCountSel"><option value="5">5 câu</option><option value="10" selected>10 câu</option><option value="15">15 câu</option><option value="20">20 câu</option></select></div>' +
              '<div class="form-field"><label for="examMinSel">Thời gian làm bài</label><select id="examMinSel"><option value="10">10 phút</option><option value="15" selected>15 phút</option><option value="30">30 phút</option></select></div>' +
            '</div>' +
            '<button type="button" class="btn btn-primary btn-lg" onclick="startTimedExam()">▶ Bắt đầu làm bài thi</button>' +
          '</div>' +
          '<div id="examBodyArea"></div>' +
        '</div>' +

        // Pane 25: Azota Export
        '<div id="pracPane_azota" class="practice-pane"><div class="card-panel">' +
          '<h3><span>📄 Xuất bộ đề chuẩn Azota (.txt)</span><div class="btn-bar">' +
            '<button type="button" class="btn btn-primary" onclick="copyAzotaText()">📋 Copy đề Azota</button>' +
            '<button type="button" class="btn" onclick="downloadAzotaTxt()">⬇ Tải .txt</button>' +
          '</div></h3>' +
          '<div class="btn-bar">' +
            '<button type="button" class="btn" onclick="exportQuestionsToAzota(\'quiz\')">Từ Quiz vừa làm</button>' +
            '<button type="button" class="btn" onclick="exportQuestionsToAzota(\'exam\')">Từ đề Phòng thi</button>' +
            '<button type="button" class="btn" onclick="exportQuestionsToAzota(\'vault\')">Từ Kho câu sai</button>' +
            '<select id="azotaWeekSel" class="mf-sort">' + weekOpts + '</select>' +
            '<button type="button" class="btn btn-primary" onclick="exportQuestionsToAzota(\'week\')">Xuất theo tuần</button>' +
          '</div>' +
          '<div id="azotaOutputArea" class="prompt-preview">Chọn một nguồn đề ở trên để xuất sang định dạng văn bản sạch chuẩn nhập lên Azota...</div>' +
        '</div></div>';

      main.appendChild(sec);
    }

    // Add quick Azota Export button into Quiz modal setup bar
    const quizSetupBtns = document.querySelector('#quizBackdrop .quiz-setup .btn-bar');
    if (quizSetupBtns && !document.getElementById('btnQuizToAzota')) {
      const azBtn = document.createElement('button');
      azBtn.type = 'button';
      azBtn.id = 'btnQuizToAzota';
      azBtn.className = 'btn btn-lg';
      azBtn.textContent = '📄 Xuất Azota';
      azBtn.setAttribute('onclick', "closeQuizModal(); exportQuestionsToAzota('quiz');");
      quizSetupBtns.insertBefore(azBtn, document.getElementById('quizBestScoreBadge'));
    }

    renderCheatSheet();
    renderFlashcardUI();
    renderWrongVaultUI();
  }

  PYJ.registerView('practice', 'viewPractice', 'navPractice');
  PYJ.on('quizSubmitted', function (info) {
    recordWrongQuestions(info.weekNum, info.questions, info.answers);
  });
  PYJ.on('afterBoot', mountPracticeHub);

  PYJ.cmdProviders.push(function () {
    return [
      { title: 'Mở Cheat Sheet Python tương tác (Chạy thử 1 click)', tag: 'CHEAT', run: () => { switchView('practice', true); switchPracticeSubtab('cheat'); } },
      { title: 'Mở Flashcards lặp lại ngắt quãng (SM-2)', tag: 'STUDY', run: () => { switchView('practice', true); switchPracticeSubtab('flashcards'); } },
      { title: 'Mở Kho câu làm sai (Wrong-Answer Vault)', tag: 'VAULT', run: () => { switchView('practice', true); switchPracticeSubtab('vault'); } },
      { title: 'Mở Phòng thi bấm giờ (Exam Mode)', tag: 'EXAM', run: () => { switchView('practice', true); switchPracticeSubtab('exam'); } },
      { title: 'Xuất bộ đề trắc nghiệm chuẩn Azota (.txt)', tag: 'AZOTA', run: () => { switchView('practice', true); switchPracticeSubtab('azota'); } }
    ];
  });
})();
