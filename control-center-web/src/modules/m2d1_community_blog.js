// =============================================================================
// STAGE 2D (PHẦN 1) — PAGE VIEWS, BULK IMPORT, COMMENTS, REACTIONS, BLOG (#71-#75)
// =============================================================================
(function () {
  const LIKED_KEY = 'pyj_m2d_liked_weeks';
  const RATED_KEY = 'pyj_m2d_rated_weeks';
  const CUSTOM_QUIZ_KEY = 'pyj_custom_quiz_bank';

  let pageViewStats = { homeViews: 0, totalViews: 0, topWeeks: [] };
  let reactionMap = {};
  let commentItems = [];
  let blogPosts = [];
  let activeBlogId = '';
  let bulkParsedRows = [];

  function getJsonSet(key) {
    try { return JSON.parse(safeLocalGet(key, '{}') || '{}') || {}; } catch (_e) { return {}; }
  }
  function saveJsonSet(key, obj) {
    safeLocalSet(key, JSON.stringify(obj || {}));
  }

  // Merge custom bulk-imported offline quiz questions into OFFLINE_QUIZ_BANK
  function mergeCustomQuizBank() {
    try {
      const saved = JSON.parse(safeLocalGet(CUSTOM_QUIZ_KEY, '{}') || '{}');
      if (!saved || typeof saved !== 'object' || typeof OFFLINE_QUIZ_BANK === 'undefined') return;
      Object.keys(saved).forEach((wk) => {
        const list = Array.isArray(saved[wk]) ? saved[wk] : [];
        if (!list.length) return;
        if (!Array.isArray(OFFLINE_QUIZ_BANK[wk])) OFFLINE_QUIZ_BANK[wk] = [];
        list.forEach((item) => {
          if (item && item.q && !OFFLINE_QUIZ_BANK[wk].some((x) => x.q === item.q)) {
            OFFLINE_QUIZ_BANK[wk].push(item);
          }
        });
      });
    } catch (_e) {}
  }

  // Lazy-load Marked.js for #75 Blog CMS
  function ensureBlogMarkedJs() {
    if (window.marked && typeof window.marked.parse === 'function') return Promise.resolve(window.marked);
    return new Promise((resolve) => {
      const s = document.createElement('script');
      s.src = 'https://cdn.jsdelivr.net/npm/marked/marked.min.js';
      s.onload = () => resolve(window.marked || null);
      s.onerror = () => resolve(null);
      document.head.appendChild(s);
    });
  }

  // --- #71 Page Views & Top Viewed Weeks ---
  window.trackPageViewOnce = function (key) {
    const clean = String(key || 'home').toLowerCase();
    const guardKey = 'pyj_pv_seen_' + clean;
    if (safeSessionGet(guardKey, '') === '1') return;
    safeSessionSet(guardKey, '1');
    if (typeof google === 'undefined' || !google.script || !google.script.run) return;
    google.script.run
      .withSuccessHandler(() => {})
      .withFailureHandler(() => {})
      .recordPageView(clean);
  };

  window.loadPageViewStats = function () {
    if (typeof google === 'undefined' || !google.script || !google.script.run) {
      pageViewStats = {
        homeViews: 128,
        totalViews: 342,
        topWeeks: [
          { week: '14', title: 'OOP nâng cao & Dataclass', views: 46 },
          { week: '12', title: 'Pytest & Kiểm thử đơn vị', views: 39 },
          { week: '04', title: 'Chuỗi & Regex chuẩn', views: 31 },
          { week: '15', title: 'Đồ án Capstone tổng hợp', views: 27 }
        ]
      };
      renderPageViewStats();
      return;
    }
    google.script.run
      .withSuccessHandler((res) => {
        if (res && res.ok) pageViewStats = res;
        renderPageViewStats();
      })
      .withFailureHandler(() => renderPageViewStats())
      .getPageViewStats();
  };

  function renderPageViewStats() {
    const kpi = document.getElementById('pvKpiRow');
    const bars = document.getElementById('pvTopWeeksBars');
    const badge = document.getElementById('railPageViewsBadge');
    if (badge) badge.textContent = String(pageViewStats.totalViews || 0) + ' lượt xem';
    if (!kpi || !bars) return;

    const top = pageViewStats.topWeeks || [];
    kpi.innerHTML =
      '<div class="pv-kpi-box"><small>Lượt truy cập trang chính</small><strong>' + esc(String(pageViewStats.homeViews || 0)) + '</strong></div>' +
      '<div class="pv-kpi-box"><small>Tổng lượt xem toàn hệ thống</small><strong>' + esc(String(pageViewStats.totalViews || 0)) + '</strong></div>' +
      '<div class="pv-kpi-box"><small>Tuần nổi bật nhất</small><strong>' + (top[0] ? ('Week ' + esc(top[0].week)) : '--') + '</strong></div>';

    if (!top.length) {
      bars.innerHTML = '<div class="state-box" style="padding:14px">Chưa có dữ liệu lượt xem tuần nào. Hãy mở chi tiết hoặc góp ý một tuần để ghi nhận!</div>';
      return;
    }
    const maxV = Math.max(1, top[0].views || 1);
    bars.innerHTML = top.map((item, idx) => {
      const pct = Math.max(8, Math.round((item.views / maxV) * 100));
      return '<div class="pv-bar-row">' +
        '<div><strong>#' + (idx + 1) + ' Week ' + esc(item.week) + '</strong> <small style="color:var(--muted)">' + esc((item.title || '').slice(0, 22)) + '</small></div>' +
        '<div class="pv-bar-track"><div class="pv-bar-fill" style="width:' + pct + '%"></div></div>' +
        '<div style="text-align:right;font-weight:700">' + esc(String(item.views)) + ' xem</div>' +
      '</div>';
    }).join('');
  }

  // --- #74 Reactions (♥ Like & 1-5 Star Rating) ---
  window.loadReactionsData = function () {
    if (typeof google === 'undefined' || !google.script || !google.script.run) {
      renderReactionsOverview();
      return;
    }
    google.script.run
      .withSuccessHandler((res) => {
        reactionMap = (res && res.map) || {};
        renderReactionsOverview();
        if (typeof renderGrid === 'function') renderGrid();
      })
      .withFailureHandler(() => {})
      .getReactions();
  };

  window.likeWeekCard = function (weekNum) {
    const pad = String(weekNum || '01').padStart(2, '0');
    const liked = getJsonSet(LIKED_KEY);
    if (liked[pad]) { showToast('Bạn đã thả tim (♥) cho Week ' + pad + ' trên trình duyệt này rồi!'); return; }
    liked[pad] = true;
    saveJsonSet(LIKED_KEY, liked);

    if (!reactionMap[pad]) reactionMap[pad] = { likes: 0, ratingSum: 0, ratingCount: 0, avg: 0 };
    reactionMap[pad].likes += 1;
    trackPageViewOnce('week-' + pad);
    renderReactionsOverview();
    if (typeof renderGrid === 'function') renderGrid();
    showToast('Cảm ơn bạn đã thích Week ' + pad + ' ♥');

    if (typeof google !== 'undefined' && google.script && google.script.run) {
      google.script.run
        .withSuccessHandler((res) => {
          if (res && res.ok) {
            reactionMap[pad] = { likes: res.likes, ratingCount: res.ratingCount, avg: res.avg };
            renderReactionsOverview();
            if (typeof renderGrid === 'function') renderGrid();
          }
        })
        .withFailureHandler(() => {})
        .submitReaction(pad, 'like', 0);
    }
  };

  window.rateWeekCard = function (weekNum, stars) {
    const pad = String(weekNum || '01').padStart(2, '0');
    const s = Math.max(1, Math.min(5, parseInt(stars, 10) || 5));
    const rated = getJsonSet(RATED_KEY);
    if (rated[pad]) { showToast('Bạn đã đánh giá ' + rated[pad] + '★ cho Week ' + pad + ' rồi!'); return; }
    rated[pad] = s;
    saveJsonSet(RATED_KEY, rated);

    const cur = reactionMap[pad] || { likes: 0, ratingSum: 0, ratingCount: 0, avg: 0 };
    cur.ratingSum = (cur.ratingSum || (cur.avg * cur.ratingCount)) + s;
    cur.ratingCount += 1;
    cur.avg = Math.round((cur.ratingSum / cur.ratingCount) * 10) / 10;
    reactionMap[pad] = cur;
    trackPageViewOnce('week-' + pad);
    renderReactionsOverview();
    if (typeof renderGrid === 'function') renderGrid();
    showToast('Đã ghi nhận đánh giá ' + s + '★ cho Week ' + pad + '!');

    if (typeof google !== 'undefined' && google.script && google.script.run) {
      google.script.run
        .withSuccessHandler((res) => {
          if (res && res.ok) {
            reactionMap[pad] = { likes: res.likes, ratingCount: res.ratingCount, avg: res.avg };
            renderReactionsOverview();
            if (typeof renderGrid === 'function') renderGrid();
          }
        })
        .withFailureHandler(() => {})
        .submitReaction(pad, 'rate', s);
    }
  };

  window.promptRateWeek = function (weekNum) {
    const pad = String(weekNum || '01').padStart(2, '0');
    const rated = getJsonSet(RATED_KEY);
    if (rated[pad]) { showToast('Bạn đã chấm ' + rated[pad] + '★ cho Week ' + pad + ' rồi!'); return; }
    const val = window.prompt('Đánh giá mức độ hữu ích của Week ' + pad + ' (nhập số sao từ 1 đến 5):', '5');
    if (val === null) return;
    const n = parseInt(val, 10);
    if (isNaN(n) || n < 1 || n > 5) { showToast('Hãy nhập số nguyên từ 1 đến 5 nhé'); return; }
    rateWeekCard(pad, n);
  };

  function renderReactionsOverview() {
    const box = document.getElementById('reactionsBoardArea');
    if (!box) return;
    const weeks = getActiveWeeks();
    const liked = getJsonSet(LIKED_KEY);
    const rated = getJsonSet(RATED_KEY);
    box.innerHTML = weeks.map((w) => {
      const r = reactionMap[w.num] || { likes: 0, ratingCount: 0, avg: 0 };
      const starBtns = [1, 2, 3, 4, 5].map((n) => (
        '<button type="button" class="rate-star-btn" onclick="rateWeekCard(\'' + esc(w.num) + '\',' + n + ')" title="Chấm ' + n + ' sao">' + n + '★</button>'
      )).join('');
      return '<div class="info-row" style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px">' +
        '<div><strong>Week ' + esc(w.num) + ' — ' + esc(w.title) + '</strong><br>' +
          '<small style="color:var(--muted)">♥ ' + r.likes + ' thích · ★ ' + (r.avg || 0) + '/5 (' + r.ratingCount + ' lượt chấm)' + (rated[w.num] ? (' · Bạn đã chấm ' + rated[w.num] + '★') : '') + '</small></div>' +
        '<div class="btn-bar">' +
          '<button type="button" class="react-btn ' + (liked[w.num] ? 'active' : '') + '" onclick="likeWeekCard(\'' + esc(w.num) + '\')">♥ ' + (liked[w.num] ? 'Đã thích' : 'Thích') + '</button>' +
          '<span class="rate-stars-bar">' + starBtns + '</span>' +
        '</div>' +
      '</div>';
    }).join('');
  }

  // --- #73 Comments & Admin Moderation ---
  window.loadCommentsList = function () {
    const wk = document.getElementById('cmtFilterWeek') ? document.getElementById('cmtFilterWeek').value : 'all';
    if (typeof google === 'undefined' || !google.script || !google.script.run) {
      if (!commentItems.length) {
        commentItems = [
          { Id: 'cmt-demo-1', WeekNum: '12', Author: 'Sinh viên khách', Content: 'Phần kiểm thử pytest rất rõ ràng, dễ hiểu!', Status: 'approved', CreatedAt: '14/12/2026 20:10' }
        ];
      }
      renderCommentsList();
      return;
    }
    google.script.run
      .withSuccessHandler((res) => {
        commentItems = (res && res.items) || [];
        renderCommentsList();
      })
      .withFailureHandler((err) => showToast('Lỗi tải góp ý: ' + (err && err.message ? err.message : err)))
      .getComments(wk, adminSession.loggedIn ? adminSession.token : '');
  };

  function renderCommentsList() {
    const box = document.getElementById('cmtListArea');
    if (!box) return;
    if (!commentItems.length) {
      box.innerHTML = '<div class="state-box" style="padding:18px">Chưa có bình luận nào cho mục này. Hãy là người đầu tiên góp ý!</div>';
      return;
    }
    const statusMap = {
      approved: '<span class="badge-chip ok">Đã duyệt</span>',
      pending: '<span class="badge-chip warn">Chờ duyệt</span>',
      hidden: '<span class="badge-chip">Đã ẩn</span>'
    };
    box.innerHTML = commentItems.map((c) => {
      const adminCtrls = adminSession.loggedIn ? (
        '<div class="btn-bar" style="margin-top:8px">' +
          (c.Status !== 'approved' ? '<button type="button" class="btn btn-primary" onclick="runModerateComment(\'' + esc(c.Id) + '\',\'approve\')">✓ Duyệt</button>' : '') +
          (c.Status !== 'hidden' ? '<button type="button" class="btn" onclick="runModerateComment(\'' + esc(c.Id) + '\',\'hide\')">👁 Ẩn</button>' : '') +
          '<button type="button" class="btn" onclick="runModerateComment(\'' + esc(c.Id) + '\',\'delete\')">🗑 Xóa</button>' +
        '</div>'
      ) : '';
      return '<article class="cmt-card">' +
        '<div class="cmt-head">' +
          '<div><strong>' + esc(c.Author) + '</strong> · <span class="badge-chip">' + (c.WeekNum === 'general' ? 'Chung' : ('Week ' + esc(c.WeekNum))) + '</span> ' + (statusMap[c.Status] || '') + '</div>' +
          '<small style="color:var(--muted)">' + esc(c.CreatedAt || '') + '</small>' +
        '</div>' +
        '<div class="cmt-body">' + esc(c.Content) + '</div>' +
        adminCtrls +
      '</article>';
    }).join('');
  }

  window.submitWeekComment = function () {
    const author = (document.getElementById('cmtAuthorInp').value || '').trim();
    const weekNum = document.getElementById('cmtWeekInp').value || 'general';
    const content = (document.getElementById('cmtBodyInp').value || '').trim();
    if (author.length < 2 || content.length < 3) { showToast('Nhập tên (>=2 ký tự) và nội dung góp ý (>=3 ký tự)'); return; }
    if (weekNum !== 'general') trackPageViewOnce('week-' + weekNum);

    if (typeof google === 'undefined' || !google.script || !google.script.run) {
      commentItems.unshift({ Id: 'cmt-' + Date.now(), WeekNum: weekNum, Author: author, Content: content, Status: 'approved', CreatedAt: 'Vừa xong' });
      document.getElementById('cmtBodyInp').value = '';
      renderCommentsList();
      showToast('Đã đăng góp ý (chế độ xem trước)');
      return;
    }
    showBanner('cmtBanner', '', 'Đang gửi góp ý lên Google Sheets...');
    google.script.run
      .withSuccessHandler((res) => {
        document.getElementById('cmtBodyInp').value = '';
        showBanner('cmtBanner', 'ok', esc(res.message || 'Đã gửi góp ý!'));
        loadCommentsList();
      })
      .withFailureHandler((err) => showBanner('cmtBanner', 'err', 'Lỗi gửi góp ý: ' + esc(err && err.message ? err.message : err)))
      .addComment({ author: author, weekNum: weekNum, content: content, adminToken: adminSession.loggedIn ? adminSession.token : '' });
  };

  window.runModerateComment = function (id, action) {
    if (!ensureAdminOrPrompt('Đăng nhập Admin để duyệt / ẩn / xóa bình luận.')) return;
    if (action === 'delete' && !window.confirm('Chắc chắn xóa vĩnh viễn bình luận này?')) return;
    google.script.run
      .withSuccessHandler(() => { showToast('Đã cập nhật trạng thái bình luận!'); loadCommentsList(); })
      .withFailureHandler((err) => { if (!handleAdminErrorIfNeeded(err)) showToast('Lỗi duyệt: ' + (err && err.message ? err.message : err)); })
      .moderateComment(id, action, adminSession.token);
  };

  window.openWeekCommentsQuick = function (weekNum) {
    const pad = String(weekNum || '01').padStart(2, '0');
    trackPageViewOnce('week-' + pad);
    switchView('community', true);
    switchCommSubtab('comments');
    const flt = document.getElementById('cmtFilterWeek');
    const inp = document.getElementById('cmtWeekInp');
    if (flt) flt.value = pad;
    if (inp) inp.value = pad;
    loadCommentsList();
  };

  // --- #75 Technical Blog Mini CMS (Marked.js lazy-load + Reading Time + Auto TOC) ---
  window.loadBlogPosts = function () {
    if (typeof google === 'undefined' || !google.script || !google.script.run) {
      if (!blogPosts.length) {
        blogPosts = [{
          Id: 'post-local-1',
          Title: 'Mẹo viết Pytest sạch & đạt 100% PASS (Python 3.12+)',
          Tags: 'Python, Pytest',
          ContentMd: '## 1. Tách hàm thuần\nLuôn giữ hàm xử lý tách biệt khỏi `input()`.\n\n### Dùng pytest.raises\n```python\nwith pytest.raises(ValueError):\n    parse_age(-1)\n```\n\n## 2. Chạy kiểm thử tự động\nDùng lệnh `pytest -q` trong từng thư mục tuần.',
          PublishedAt: '14/12/2026'
        }];
      }
      renderBlogList();
      return;
    }
    google.script.run
      .withSuccessHandler((res) => {
        blogPosts = (res && res.posts) || [];
        renderBlogList();
      })
      .withFailureHandler((err) => showToast('Lỗi tải Blog: ' + (err && err.message ? err.message : err)))
      .getBlogPosts();
  };

  window.renderBlogList = function () {
    const box = document.getElementById('blogListArea');
    if (!box) return;
    const q = (document.getElementById('blogSearchInp') ? document.getElementById('blogSearchInp').value : '').trim().toLowerCase();
    const list = blogPosts.filter((p) => !q || (p.Title + ' ' + p.Tags + ' ' + p.ContentMd).toLowerCase().includes(q));
    if (!list.length) {
      box.innerHTML = '<div class="state-box" style="padding:14px">Chưa có bài viết phù hợp.</div>';
      return;
    }
    if (!activeBlogId || !list.some((p) => p.Id === activeBlogId)) {
      activeBlogId = list[0].Id;
    }
    box.innerHTML = list.map((p) => {
      const words = String(p.ContentMd || '').trim().split(/\s+/).filter(Boolean).length;
      const mins = Math.max(1, Math.ceil(words / 180));
      return '<button type="button" class="blog-item-btn ' + (p.Id === activeBlogId ? 'active' : '') + '" onclick="selectBlogPost(\'' + esc(p.Id) + '\')">' +
        '<strong>' + esc(p.Title) + '</strong>' +
        '<small style="color:var(--muted)">' + esc(p.Tags || 'Python') + ' · ⏱ ' + mins + ' phút đọc</small>' +
      '</button>';
    }).join('');
    renderActiveBlogPost();
  };

  window.selectBlogPost = function (id) {
    activeBlogId = id;
    renderBlogList();
  };

  async function renderActiveBlogPost() {
    const art = document.getElementById('blogArticleArea');
    const toc = document.getElementById('blogTocArea');
    if (!art || !toc) return;
    const post = blogPosts.find((p) => p.Id === activeBlogId);
    if (!post) {
      art.innerHTML = '<div class="state-box">Chọn một bài viết ở cột trái để đọc.</div>';
      toc.innerHTML = '';
      return;
    }
    const words = String(post.ContentMd || '').trim().split(/\s+/).filter(Boolean).length;
    const mins = Math.max(1, Math.ceil(words / 180));

    // Extract headings ## and ### for TOC
    const headings = [];
    const mdLines = String(post.ContentMd || '').split(/\r?\n/);
    mdLines.forEach((line) => {
      const m = line.match(/^(#{2,3})\s+(.+)$/);
      if (m) {
        const level = m[1].length;
        const text = m[2].replace(/[`*_]/g, '').trim();
        headings.push({ level: level, text: text, id: 'blog-h-' + headings.length });
      }
    });

    const markedLib = await ensureBlogMarkedJs();
    let html = '';
    if (markedLib && typeof markedLib.parse === 'function') {
      html = markedLib.parse(String(post.ContentMd || ''));
    } else {
      html = '<pre style="white-space:pre-wrap">' + esc(post.ContentMd || '') + '</pre>';
    }

    // Inject deterministic IDs onto h2/h3 in rendered HTML
    let hIdx = 0;
    html = html.replace(/<(h[23])([^>]*)>/gi, function (_m, tag, attrs) {
      const id = 'blog-h-' + (hIdx++);
      return '<' + tag + attrs + ' id="' + id + '">';
    });

    art.innerHTML =
      '<div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:8px;margin-bottom:10px">' +
        '<div><h3 style="margin:0 0 4px">' + esc(post.Title) + '</h3>' +
          '<small style="color:var(--muted)">🏷 ' + esc(post.Tags || 'Python') + ' · 📅 ' + esc(post.PublishedAt || '') + ' · ⏱ ~' + mins + ' phút đọc (' + words + ' từ)</small></div>' +
        '<div class="btn-bar">' +
          '<button type="button" class="btn" onclick="openBlogEditor(\'' + esc(post.Id) + '\')">✏ Sửa (Admin)</button>' +
          '<button type="button" class="btn" onclick="removeBlogPost(\'' + esc(post.Id) + '\')">🗑 Xóa</button>' +
        '</div>' +
      '</div>' +
      '<div class="md-render-box">' + html + '</div>';

    toc.innerHTML = '<strong>📑 Mục lục tự động</strong>' + (
      headings.length
        ? headings.map((h) => '<a href="#' + h.id + '" class="' + (h.level === 3 ? 'toc-h3' : '') + '" onclick="event.preventDefault();scrollBlogHeading(\'' + h.id + '\')">' + esc(h.text) + '</a>').join('')
        : '<p style="color:var(--muted);margin:6px 0 0">Bài viết chưa có tiêu đề ## hoặc ###.</p>'
    );
  }

  window.scrollBlogHeading = function (id) {
    const el = document.getElementById(id);
    if (el && typeof el.scrollIntoView === 'function') el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  window.openBlogEditor = function (postId) {
    const form = document.getElementById('blogEditorCard');
    if (!form) return;
    form.style.display = 'block';
    const post = postId ? blogPosts.find((p) => p.Id === postId) : null;
    document.getElementById('blogEditId').value = post ? post.Id : '';
    document.getElementById('blogEditTitle').value = post ? post.Title : '';
    document.getElementById('blogEditTags').value = post ? post.Tags : 'Python, Tutorial';
    document.getElementById('blogEditMd').value = post ? post.ContentMd : '## 1. Giới thiệu\nNội dung bài viết...\n\n### Điểm cần nhớ\n- Ý 1\n- Ý 2';
    form.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  };

  window.submitBlogPost = function () {
    const obj = {
      Id: document.getElementById('blogEditId').value || '',
      Title: (document.getElementById('blogEditTitle').value || '').trim(),
      Tags: (document.getElementById('blogEditTags').value || 'Python').trim(),
      ContentMd: (document.getElementById('blogEditMd').value || '').trim()
    };
    if (!obj.Title || !obj.ContentMd) { showToast('Nhập Tiêu đề và Nội dung Markdown'); return; }
    if (typeof google === 'undefined' || !google.script || !google.script.run) {
      obj.Id = obj.Id || ('post-' + Date.now());
      obj.PublishedAt = 'Vừa đăng';
      const idx = blogPosts.findIndex((p) => p.Id === obj.Id);
      if (idx >= 0) blogPosts[idx] = obj; else blogPosts.unshift(obj);
      activeBlogId = obj.Id;
      document.getElementById('blogEditorCard').style.display = 'none';
      renderBlogList();
      showToast('Đã lưu bài viết (chế độ xem trước)');
      return;
    }
    if (!ensureAdminOrPrompt('Đăng nhập Admin để viết / sửa bài Blog kỹ thuật.')) return;
    google.script.run
      .withSuccessHandler((res) => {
        activeBlogId = res.id || activeBlogId;
        document.getElementById('blogEditorCard').style.display = 'none';
        showToast('Đã xuất bản bài Blog lên Google Sheets!');
        loadBlogPosts();
      })
      .withFailureHandler((err) => { if (!handleAdminErrorIfNeeded(err)) showToast('Lỗi lưu Blog: ' + (err && err.message ? err.message : err)); })
      .saveBlogPost(obj, adminSession.token);
  };

  window.removeBlogPost = function (id) {
    if (!ensureAdminOrPrompt('Đăng nhập Admin để xóa bài Blog.')) return;
    if (!window.confirm('Xóa vĩnh viễn bài viết này?')) return;
    google.script.run
      .withSuccessHandler(() => { showToast('Đã xóa bài viết'); activeBlogId = ''; loadBlogPosts(); })
      .withFailureHandler((err) => { if (!handleAdminErrorIfNeeded(err)) showToast('Lỗi xóa Blog: ' + (err && err.message ? err.message : err)); })
      .deleteBlogPost(id, adminSession.token);
  };

  // --- #72 Bulk Import (.xlsx / .csv / .json via SheetJS lazy-load + Live Preview) ---
  async function handleBulkFile(file) {
    if (!file) return;
    const ext = (file.name.split('.').pop() || '').toLowerCase();
    showBanner('bulkImportBanner', '', 'Đang phân tích tệp ' + esc(file.name) + '...');
    try {
      let rows = [];
      if (ext === 'json') {
        const txt = await file.text();
        const parsed = JSON.parse(txt);
        rows = Array.isArray(parsed) ? parsed : (parsed && Array.isArray(parsed.items) ? parsed.items : []);
      } else if (ext === 'xlsx' || ext === 'xls' || ext === 'csv') {
        const xlsxLib = await ensureSheetJs();
        const buf = await file.arrayBuffer();
        const wb = xlsxLib.read(buf, { type: 'array' });
        const firstSheet = wb.SheetNames[0];
        rows = xlsxLib.utils.sheet_to_json(wb.Sheets[firstSheet], { defval: '' });
      } else {
        throw new Error('Chỉ hỗ trợ file .xlsx, .csv hoặc .json');
      }
      if (!rows.length) throw new Error('Tệp không có dòng dữ liệu nào.');
      bulkParsedRows = rows;
      renderBulkPreview();
      showBanner('bulkImportBanner', 'ok', 'Đã đọc <strong>' + rows.length + ' dòng</strong> từ <code>' + esc(file.name) + '</code>. Kiểm tra bảng xem trước bên dưới rồi bấm Xác nhận nhập!');
    } catch (err) {
      bulkParsedRows = [];
      renderBulkPreview();
      showBanner('bulkImportBanner', 'err', 'Lỗi đọc tệp Bulk Import: ' + esc(err && err.message ? err.message : err));
    }
  }

  function renderBulkPreview() {
    const box = document.getElementById('bulkPreviewBox');
    const btn = document.getElementById('btnCommitBulk');
    if (!box) return;
    if (!bulkParsedRows.length) {
      box.innerHTML = '';
      if (btn) btn.disabled = true;
      return;
    }
    if (btn) btn.disabled = false;
    const cols = Object.keys(bulkParsedRows[0] || {}).slice(0, 8);
    const sample = bulkParsedRows.slice(0, 12);
    box.innerHTML = '<div class="bulk-table-wrap"><table class="bulk-table"><thead><tr>' +
      cols.map((c) => '<th>' + esc(c) + '</th>').join('') +
      '</tr></thead><tbody>' +
      sample.map((r) => '<tr>' + cols.map((c) => '<td>' + esc(String(r[c] !== undefined ? r[c] : '').slice(0, 80)) + '</td>').join('') + '</tr>').join('') +
      '</tbody></table></div><small style="color:var(--muted)">Hiển thị tối đa 12/' + bulkParsedRows.length + ' dòng đầu tiên.</small>';
  }

  window.onBulkDrop = function (ev) {
    ev.preventDefault();
    if (ev.currentTarget) ev.currentTarget.classList.remove('drag-over');
    const f = ev.dataTransfer && ev.dataTransfer.files ? ev.dataTransfer.files[0] : null;
    handleBulkFile(f);
  };
  window.onBulkPick = function (ev) {
    const f = ev && ev.target && ev.target.files ? ev.target.files[0] : null;
    handleBulkFile(f);
    if (ev && ev.target) ev.target.value = '';
  };

  window.downloadBulkTemplate = function () {
    const target = document.getElementById('bulkTargetSel').value;
    let csv = '';
    if (target === 'resources') {
      csv = 'Title,Url,Tag,Week,Note\nReal Python Tutorials,https://realpython.com/,Docs,06,Bài hướng dẫn sâu về hàm và vòng lặp\nW3Schools Python,https://www.w3schools.com/python/,Co ban,02,Ôn tập cú pháp nhanh';
    } else if (target === 'shop') {
      csv = 'Name,Category,Price,Icon,Description,Stock\nBộ 50 bài tập Regex Python,Đề ôn tập,19000,🔎,Có lời giải và file test pytest,100\nTài liệu tóm tắt Week 01-15,Tài liệu PDF,0,📄,Bản PDF miễn phí in A4,500';
    } else if (target === 'coupons') {
      csv = 'Code,Type,Value,ExpiresAt,Active\nSINHVIEN30,percent,30,2026-12-31,TRUE\nVIP20K,fixed,20000,2026-12-31,TRUE';
    } else {
      csv = 'Week,q,A,B,C,D,answer,explanation\n01,Lệnh nào dùng để chạy pytest gọn nhất?,pytest -q,py -test,run pytest,test.py,0,Cờ -q (quiet) hiển thị kết quả gọn gàng.\n14,Decorator nào tạo class dữ liệu tự sinh __init__?,@staticmethod,@dataclass,@property,@classmethod,1,@dataclass tự sinh __init__ và __repr__.';
    }
    const bom = String.fromCharCode(0xfeff);
    triggerFileDownload('template_' + target + '.csv', bom + csv, 'text/csv;charset=utf-8');
    showToast('Đã tải file CSV mẫu cho ' + target);
  };

  window.commitBulkImport = function () {
    if (!bulkParsedRows.length) { showToast('Hãy chọn tệp dữ liệu trước'); return; }
    const target = document.getElementById('bulkTargetSel').value;

    // Client-side Quiz Bank import (works both online & offline!)
    if (target === 'quiz') {
      const bank = getJsonSet(CUSTOM_QUIZ_KEY);
      let added = 0;
      bulkParsedRows.forEach((r) => {
        const q = String(r.q || r.Question || r.question || '').trim();
        const opts = Array.isArray(r.options)
          ? r.options.slice(0, 4)
          : [r.A || r.a || '', r.B || r.b || '', r.C || r.c || '', r.D || r.d || ''];
        const ansRaw = r.answer !== undefined ? r.answer : r.Answer;
        let ans = parseInt(ansRaw, 10);
        if (isNaN(ans)) {
          const letterIdx = { A: 0, B: 1, C: 2, D: 3 }[String(ansRaw || '').trim().toUpperCase()];
          ans = letterIdx !== undefined ? letterIdx : 0;
        }
        if (!q || opts.filter(Boolean).length < 4) return;
        const wk = String(r.Week || r.week || '01').replace(/\D/g, '').padStart(2, '0').slice(-2) || '01';
        if (!Array.isArray(bank[wk])) bank[wk] = [];
        bank[wk].push({ q: q, options: opts.map(String), answer: Math.max(0, Math.min(3, ans)), explanation: String(r.explanation || r.Explanation || 'Nhập từ Bulk Import.') });
        added++;
      });
      saveJsonSet(CUSTOM_QUIZ_KEY, bank);
      mergeCustomQuizBank();
      showBanner('bulkImportBanner', 'ok', 'Đã nạp thành công <strong>' + added + ' câu hỏi trắc nghiệm</strong> vào Ngân hàng Offline (dùng được ngay trong Quiz & Phòng thi)!');
      bulkParsedRows = [];
      renderBulkPreview();
      return;
    }

    if (typeof google === 'undefined' || !google.script || !google.script.run) {
      showToast('Nhập vào Google Sheets cần chạy trên Apps Script Web App');
      return;
    }
    if (!ensureAdminOrPrompt('Đăng nhập Admin để nhập dữ liệu hàng loạt lên Google Sheets.')) return;
    showBanner('bulkImportBanner', '', 'Đang ghi ' + bulkParsedRows.length + ' dòng vào ' + esc(target) + '...');
    google.script.run
      .withSuccessHandler((res) => {
        showBanner('bulkImportBanner', 'ok', esc(res.message || 'Nhập dữ liệu thành công!'));
        showToast('Bulk Import thành công: +' + (res.inserted || 0) + ' dòng');
        bulkParsedRows = [];
        renderBulkPreview();
        if (target === 'resources' && typeof loadResourceHub === 'function') loadResourceHub();
        if (target === 'shop' && typeof loadShopCatalog === 'function') loadShopCatalog();
      })
      .withFailureHandler((err) => {
        if (handleAdminErrorIfNeeded(err)) return;
        showBanner('bulkImportBanner', 'err', 'Lỗi Bulk Import: ' + esc(err && err.message ? err.message : err));
      })
      .bulkImportRecords(target, bulkParsedRows, adminSession.token);
  };

  window.switchCommSubtab = function (key) {
    document.querySelectorAll('#viewCommunity .comm-subtabs .pill-btn').forEach((b) => b.classList.toggle('active', b.dataset.sub === key));
    document.querySelectorAll('#viewCommunity .comm-pane').forEach((p) => p.classList.toggle('active', p.id === 'commPane_' + key));
    if (key === 'views') { loadPageViewStats(); loadReactionsData(); }
    if (key === 'comments') loadCommentsList();
    if (key === 'blog') loadBlogPosts();
  };

  window.renderWeekCommunityStrip = function (weekNum) {
    const pad = String(weekNum || '01').padStart(2, '0');
    const r = reactionMap[pad] || { likes: 0, ratingCount: 0, avg: 0 };
    const liked = getJsonSet(LIKED_KEY)[pad];
    return '<div class="lc-comm-strip">' +
      '<button type="button" class="react-btn ' + (liked ? 'active' : '') + '" onclick="likeWeekCard(\'' + esc(pad) + '\')" title="Thích bài học này">♥ ' + r.likes + '</button>' +
      '<button type="button" class="react-btn" onclick="promptRateWeek(\'' + esc(pad) + '\')" title="Đánh giá 1–5 sao">★ ' + (r.avg || '-') + '</button>' +
      '<button type="button" class="react-btn" onclick="openWeekCommentsQuick(\'' + esc(pad) + '\')" title="Xem & gửi bình luận">💬 Bình luận</button>' +
    '</div>';
  };

  function mountStage2DPart1() {
    mergeCustomQuizBank();
    trackPageViewOnce('home');

    // Add quick Reactions & Comments buttons onto every Week Card
    PYJ.cardActions.push(function (w) {
      const r = reactionMap[w.num] || { likes: 0, ratingCount: 0, avg: 0 };
      const liked = getJsonSet(LIKED_KEY)[w.num];
      return '<button type="button" class="react-btn ' + (liked ? 'active' : '') + '" onclick="likeWeekCard(\'' + esc(w.num) + '\')" title="Thích tuần này">♥ ' + r.likes + '</button>' +
        '<button type="button" class="react-btn" onclick="promptRateWeek(\'' + esc(w.num) + '\')" title="Chấm sao 1-5">★ ' + (r.avg || '-') + '</button>' +
        '<button type="button" class="react-btn" onclick="openWeekCommentsQuick(\'' + esc(w.num) + '\')" title="Góp ý / Bình luận Week ' + esc(w.num) + '">💬</button>';
    });

    // Add sidebar navCommunity + #viewCommunity
    const navGroup = document.querySelector('#sidebar .nav-group');
    if (navGroup && !document.getElementById('navCommunity')) {
      const btn = document.createElement('button');
      btn.className = 'nav-btn';
      btn.id = 'navCommunity';
      btn.setAttribute('onclick', "switchView('community')");
      btn.innerHTML = '<span class="nav-left"><span class="nav-dot"></span>Cộng đồng &amp; Blog</span>';
      navGroup.appendChild(btn);
    }

    // Small Page Views pill in right rail
    const rail = document.getElementById('rightRail');
    if (rail && !document.getElementById('railPageViewsBadge')) {
      const pill = document.createElement('div');
      pill.className = 'rail-card';
      pill.style.padding = '10px 12px';
      pill.innerHTML = '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px"><span style="font-size:0.78rem;color:var(--muted)">👁 Lượt xem dự án</span><strong id="railPageViewsBadge" style="font-size:0.82rem;color:var(--primary)">--</strong></div>';
      rail.appendChild(pill);
    }

    const main = document.getElementById('mainWorkspace');
    if (main && !document.getElementById('viewCommunity')) {
      const weekOpts = getActiveWeeks().map((w) => '<option value="' + esc(w.num) + '">Week ' + esc(w.num) + ' — ' + esc(w.title) + '</option>').join('');
      const sec = document.createElement('section');
      sec.id = 'viewCommunity';
      sec.className = 'view';
      sec.innerHTML =
        '<div class="sec-head" style="margin-bottom:12px">' +
          '<h2>Cộng đồng · Lượt xem · Blog Kỹ thuật · Nhập hàng loạt</h2>' +
          '<button type="button" class="pill-btn" onclick="switchView(\'catalog\')">← Danh mục</button>' +
        '</div>' +
        '<div class="comm-subtabs">' +
          '<button type="button" class="pill-btn active" data-sub="views" onclick="switchCommSubtab(\'views\')">👁 Lượt xem &amp; Đánh giá ♥★</button>' +
          '<button type="button" class="pill-btn" data-sub="comments" onclick="switchCommSubtab(\'comments\')">💬 Bình luận theo tuần</button>' +
          '<button type="button" class="pill-btn" data-sub="blog" onclick="switchCommSubtab(\'blog\')">✍ Góc Blog Kỹ thuật</button>' +
          '<button type="button" class="pill-btn" data-sub="bulk" onclick="switchCommSubtab(\'bulk\')">📥 Nhập hàng loạt (Bulk Import)</button>' +
        '</div>' +

        // #71 & #74 Pane
        '<div id="commPane_views" class="comm-pane active">' +
          '<div class="card-panel" style="margin-bottom:14px">' +
            '<h3><span>📊 Thống kê lượt xem trang &amp; Top tuần được quan tâm (Page_Views)</span><button type="button" class="btn" onclick="loadPageViewStats()">↻ Cập nhật</button></h3>' +
            '<div id="pvKpiRow" class="pv-kpi-row"></div>' +
            '<div id="pvTopWeeksBars" class="pv-bar-list"></div>' +
          '</div>' +
          '<div class="card-panel">' +
            '<h3><span>♥ Đánh giá mức độ hữu ích &amp; Chấm sao 1–5 từng tuần (Reactions)</span><button type="button" class="btn" onclick="loadReactionsData()">↻ Làm mới</button></h3>' +
            '<div id="reactionsBoardArea" class="info-list"></div>' +
          '</div>' +
        '</div>' +

        // #73 Comments Pane
        '<div id="commPane_comments" class="comm-pane">' +
          '<div class="card-panel" style="margin-bottom:14px">' +
            '<h3><span>💬 Gửi góp ý / câu hỏi theo từng tuần</span></h3>' +
            '<div id="cmtBanner" class="status-banner"></div>' +
            '<div class="form-grid">' +
              '<div class="form-field"><label for="cmtAuthorInp">Tên của bạn</label><input id="cmtAuthorInp" type="text" placeholder="VD: Nguyễn Văn A / Giảng viên"></div>' +
              '<div class="form-field"><label for="cmtWeekInp">Thuộc tuần</label><select id="cmtWeekInp"><option value="general">Góp ý chung toàn dự án</option>' + weekOpts + '</select></div>' +
            '</div>' +
            '<div class="form-field"><label for="cmtBodyInp">Nội dung góp ý</label><textarea id="cmtBodyInp" rows="3" placeholder="Chia sẻ nhận xét, câu hỏi hoặc đề xuất cải tiến..."></textarea></div>' +
            '<button type="button" class="btn btn-primary" onclick="submitWeekComment()">Gửi góp ý</button>' +
          '</div>' +
          '<div class="card-panel">' +
            '<h3><span>Danh sách bình luận (Admin thấy cả mục Chờ duyệt để Duyệt / Ẩn / Xóa)</span>' +
              '<select id="cmtFilterWeek" class="mf-sort" onchange="loadCommentsList()"><option value="all">Tất cả các tuần</option><option value="general">Góp ý chung</option>' + weekOpts + '</select>' +
            '</h3>' +
            '<div id="cmtListArea" class="cmt-list"></div>' +
          '</div>' +
        '</div>' +

        // #75 Blog CMS Pane
        '<div id="commPane_blog" class="comm-pane">' +
          '<div class="multi-filter-bar">' +
            '<input id="blogSearchInp" type="search" placeholder="Tìm bài viết kỹ thuật, thẻ Python..." oninput="renderBlogList()" style="flex:1;min-width:180px;padding:7px 12px;border-radius:999px;border:1px solid var(--border);background:var(--surface-soft);color:var(--ink)">' +
            '<button type="button" class="btn btn-primary" onclick="openBlogEditor(\'\')">+ Viết bài mới (Admin)</button>' +
            '<button type="button" class="btn" onclick="loadBlogPosts()">↻ Tải từ Sheets</button>' +
          '</div>' +
          '<div id="blogEditorCard" class="card-panel" style="display:none;margin-bottom:14px">' +
            '<h3><span>✍ Soạn / Sửa bài Blog Markdown (Blog_Posts · Admin)</span><button type="button" class="btn" onclick="document.getElementById(\'blogEditorCard\').style.display=\'none\'">Đóng</button></h3>' +
            '<input id="blogEditId" type="hidden">' +
            '<div class="form-grid">' +
              '<div class="form-field"><label for="blogEditTitle">Tiêu đề bài viết</label><input id="blogEditTitle" type="text" placeholder="VD: Cách xử lý CSV chuẩn UTF-8 trong Python"></div>' +
              '<div class="form-field"><label for="blogEditTags">Thẻ (cách nhau dấu phẩy)</label><input id="blogEditTags" type="text" placeholder="Python, File I/O, CSV"></div>' +
            '</div>' +
            '<div class="form-field"><label for="blogEditMd">Nội dung Markdown (dùng ## và ### để tự tạo Mục lục TOC)</label><textarea id="blogEditMd" rows="8"></textarea></div>' +
            '<button type="button" class="btn btn-primary" onclick="submitBlogPost()">Xuất bản bài viết</button>' +
          '</div>' +
          '<div class="blog-grid">' +
            '<div id="blogListArea" class="blog-list"></div>' +
            '<div class="card-panel"><div class="blog-reader-wrap"><div id="blogArticleArea"></div><aside id="blogTocArea" class="blog-toc"></aside></div></div>' +
          '</div>' +
        '</div>' +

        // #72 Bulk Import Pane
        '<div id="commPane_bulk" class="comm-pane"><div class="card-panel">' +
          '<h3><span>📥 Nhập dữ liệu hàng loạt từ .xlsx / .csv / .json (SheetJS lazy-load + Xem trước)</span><button type="button" class="btn" onclick="downloadBulkTemplate()">⬇ Tải CSV mẫu</button></h3>' +
          '<div id="bulkImportBanner" class="status-banner"></div>' +
          '<div class="form-grid">' +
            '<div class="form-field"><label for="bulkTargetSel">Bảng đích muốn nhập</label><select id="bulkTargetSel">' +
              '<option value="resources">Kho tài liệu (Resource_Hub · Google Sheets · Admin)</option>' +
              '<option value="quiz">Ngân hàng Trắc nghiệm Offline (Lưu trình duyệt · Dùng ngay)</option>' +
              '<option value="shop">Danh mục Sản phẩm số (Shop_Items · Google Sheets · Admin)</option>' +
              '<option value="coupons">Mã giảm giá (Coupons · Google Sheets · Admin)</option>' +
            '</select></div>' +
          '</div>' +
          '<div class="upload-dropzone" onclick="document.getElementById(\'bulkFileInp\').click()" ondragover="event.preventDefault(); this.classList.add(\'drag-over\')" ondragleave="this.classList.remove(\'drag-over\')" ondrop="onBulkDrop(event)">' +
            '<strong>📊 Kéo thả file .xlsx, .csv hoặc .json vào đây (hoặc bấm để chọn)</strong><br><small style="color:var(--muted)">Hệ thống sẽ hiển thị bảng xem trước trước khi ghi dữ liệu</small>' +
            '<input id="bulkFileInp" type="file" accept=".xlsx,.xls,.csv,.json" style="display:none" onchange="onBulkPick(event)">' +
          '</div>' +
          '<div id="bulkPreviewBox"></div>' +
          '<div class="btn-bar" style="margin-top:12px"><button type="button" id="btnCommitBulk" class="btn btn-primary" disabled onclick="commitBulkImport()">✓ Xác nhận nhập dữ liệu hàng loạt</button></div>' +
        '</div></div>';

      main.appendChild(sec);
    }

    // Background-load page views & reactions quietly
    setTimeout(() => { loadPageViewStats(); loadReactionsData(); }, 900);
  }

  PYJ.registerView('community', 'viewCommunity', 'navCommunity');
  PYJ.on('viewSwitched', function (ev) {
    if (ev.name === 'community') {
      loadPageViewStats();
      loadReactionsData();
      loadCommentsList();
      loadBlogPosts();
    }
  });
  PYJ.on('afterBoot', mountStage2DPart1);

  PYJ.cmdProviders.push(function () {
    return [
      { title: 'Xem Thống kê Lượt xem & Đánh giá sao từng tuần', tag: 'STAT', run: () => { switchView('community', true); switchCommSubtab('views'); } },
      { title: 'Mở Bình luận & Góp ý theo tuần (Admin duyệt)', tag: 'COMM', run: () => { switchView('community', true); switchCommSubtab('comments'); } },
      { title: 'Đọc & Viết Góc Blog Kỹ thuật Python (Markdown + TOC)', tag: 'BLOG', run: () => { switchView('community', true); switchCommSubtab('blog'); } },
      { title: 'Nhập dữ liệu hàng loạt từ Excel / CSV / JSON (Bulk Import)', tag: 'BULK', run: () => { switchView('community', true); switchCommSubtab('bulk'); } }
    ];
  });
})();
