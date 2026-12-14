// =============================================================================
// STAGE 2D (PHẦN 2) — MINI-SHOP, GIỎ HÀNG, COUPON, VIETQR, TRA ĐƠN & LEADS (#76-#80)
// =============================================================================
(function () {
  const CART_KEY = 'pyj_m2d_shop_cart';
  let shopItems = [];
  let cart = [];
  let appliedCoupon = null;
  let adminOrders = [];

  function fmtVnd(amount) {
    const n = Math.max(0, parseInt(amount, 10) || 0);
    if (n === 0) return 'Miễn phí (0đ)';
    return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.') + 'đ';
  }

  function loadCartFromStorage() {
    try {
      const saved = JSON.parse(safeLocalGet(CART_KEY, '[]') || '[]');
      cart = Array.isArray(saved) ? saved : [];
    } catch (_e) { cart = []; }
    updateCartBadge();
  }

  function saveCartToStorage() {
    safeLocalSet(CART_KEY, JSON.stringify(cart));
    updateCartBadge();
  }

  function updateCartBadge() {
    const totalQty = cart.reduce((s, x) => s + (parseInt(x.qty, 10) || 1), 0);
    const navCnt = document.getElementById('navShopCartCnt');
    const tabCnt = document.getElementById('shopCartTabCnt');
    if (navCnt) navCnt.textContent = totalQty > 0 ? ('🛒' + totalQty) : '2D';
    if (tabCnt) tabCnt.textContent = String(totalQty);
  }

  // --- #76 Shop Catalog (Shop_Items Sheet) ---
  window.loadShopCatalog = function () {
    if (typeof google === 'undefined' || !google.script || !google.script.run) {
      if (!shopItems.length) {
        shopItems = [
          { Id: 'item-1', Name: 'Bộ đề 100 câu trắc nghiệm Python 3.12 (Kèm giải thích)', Category: 'Đề ôn tập', Price: 29000, Icon: '📝', Description: 'Bao phủ toàn bộ 15 tuần từ biến, hàm, Regex, File I/O đến Pytest & OOP.', Stock: 99 },
          { Id: 'item-2', Name: 'Sổ tay Cheat Sheet OOP & Pytest Thực chiến (PDF A4)', Category: 'Tài liệu PDF', Price: 0, Icon: '📘', Description: 'Tài liệu tổng hợp miễn phí dành cho sinh viên ôn thi cuối kỳ Python.', Stock: 999 },
          { Id: 'item-3', Name: 'Template Đồ án Capstone CLI (Clean Architecture)', Category: 'Source Mẫu', Price: 49000, Icon: '🧩', Description: 'Bộ khung dự án chuẩn Week 15 gồm Model/Service/Storage và pytest.', Stock: 50 },
          { Id: 'item-4', Name: 'Combo Ôn luyện Full 15 Tuần + Bộ bài tập nâng cao', Category: 'Combo', Price: 79000, Icon: '🚀', Description: 'Trọn bộ đề thi thử, mẫu evidence.md và bài tập mở rộng.', Stock: 30 }
        ];
      }
      renderShopCatalog();
      return;
    }
    google.script.run
      .withSuccessHandler((res) => {
        shopItems = (res && res.items) || [];
        renderShopCatalog();
      })
      .withFailureHandler((err) => showToast('Lỗi tải danh mục Shop: ' + (err && err.message ? err.message : err)))
      .getShopCatalog();
  };

  window.renderShopCatalog = function () {
    const grid = document.getElementById('shopCatalogGrid');
    const catSel = document.getElementById('shopCatFilter');
    if (!grid) return;

    const cats = [...new Set(shopItems.map((x) => x.Category).filter(Boolean))];
    if (catSel) {
      const prev = catSel.value || 'all';
      catSel.innerHTML = '<option value="all">Tất cả danh mục (' + shopItems.length + ')</option>' +
        cats.map((c) => '<option value="' + esc(c) + '">' + esc(c) + '</option>').join('');
      catSel.value = cats.includes(prev) ? prev : 'all';
    }

    const q = (document.getElementById('shopSearchInp') ? document.getElementById('shopSearchInp').value : '').trim().toLowerCase();
    const cat = catSel ? catSel.value : 'all';
    const priceRng = document.getElementById('shopPriceFilter') ? document.getElementById('shopPriceFilter').value : 'all';
    const sortBy = document.getElementById('shopSortSel') ? document.getElementById('shopSortSel').value : 'default';

    let list = shopItems.filter((it) => {
      const p = parseInt(it.Price, 10) || 0;
      if (cat !== 'all' && it.Category !== cat) return false;
      if (priceRng === 'free' && p !== 0) return false;
      if (priceRng === 'under50' && (p === 0 || p >= 50000)) return false;
      if (priceRng === 'over50' && p < 50000) return false;
      if (!q) return true;
      return (it.Name + ' ' + it.Category + ' ' + it.Description).toLowerCase().includes(q);
    });

    if (sortBy === 'price_asc') list = list.slice().sort((a, b) => (parseInt(a.Price, 10) || 0) - (parseInt(b.Price, 10) || 0));
    if (sortBy === 'price_desc') list = list.slice().sort((a, b) => (parseInt(b.Price, 10) || 0) - (parseInt(a.Price, 10) || 0));
    if (sortBy === 'name_asc') list = list.slice().sort((a, b) => String(a.Name || '').localeCompare(String(b.Name || '')));

    if (!list.length) {
      grid.innerHTML = '<div class="state-box">Không có tài nguyên/sản phẩm số phù hợp bộ lọc.</div>';
      return;
    }

    grid.innerHTML = list.map((it) => (
      '<article class="shop-card">' +
        '<div style="display:flex;justify-content:space-between;align-items:center">' +
          '<span class="shop-icon-badge">' + esc(it.Icon || '📘') + '</span>' +
          '<div style="display:flex;gap:6px;align-items:center">' +
            '<span class="badge-chip">' + esc(it.Category || 'Tài liệu') + '</span>' +
            (adminSession.loggedIn ? '<button type="button" class="btn" onclick="deleteShopCard(\'' + esc(it.Id) + '\')" title="Xóa sản phẩm (Admin)">✕</button>' : '') +
          '</div>' +
        '</div>' +
        '<strong>' + esc(it.Name) + '</strong>' +
        '<small style="color:var(--muted);line-height:1.45;flex:1">' + esc(it.Description || '') + '</small>' +
        '<div style="display:flex;justify-content:space-between;align-items:center;margin-top:4px">' +
          '<span class="shop-price">' + esc(fmtVnd(it.Price)) + '</span>' +
          '<small style="color:var(--muted)">Còn: ' + esc(String(it.Stock !== undefined ? it.Stock : 99)) + '</small>' +
        '</div>' +
        '<button type="button" class="btn btn-primary" onclick="addToShopCart(\'' + esc(it.Id) + '\')">+ Thêm vào giỏ</button>' +
      '</article>'
    )).join('');
  };

  window.submitNewShopItem = function () {
    const obj = {
      Name: (document.getElementById('shAddName').value || '').trim(),
      Category: (document.getElementById('shAddCat').value || 'Tài liệu').trim(),
      Price: parseInt(document.getElementById('shAddPrice').value, 10) || 0,
      Icon: (document.getElementById('shAddIcon').value || '📘').trim(),
      Stock: parseInt(document.getElementById('shAddStock').value, 10) || 99,
      Description: (document.getElementById('shAddDesc').value || '').trim()
    };
    if (!obj.Name) { showToast('Nhập tên tài nguyên/sản phẩm số'); return; }
    if (typeof google === 'undefined' || !google.script || !google.script.run) {
      obj.Id = 'item-' + Date.now();
      shopItems.unshift(obj);
      renderShopCatalog();
      return;
    }
    if (!ensureAdminOrPrompt('Đăng nhập Admin để thêm sản phẩm vào Shop_Items.')) return;
    google.script.run
      .withSuccessHandler(() => {
        document.getElementById('shAddName').value = '';
        document.getElementById('shAddDesc').value = '';
        showToast('Đã thêm sản phẩm mới vào Google Sheets!');
        loadShopCatalog();
      })
      .withFailureHandler((err) => { if (!handleAdminErrorIfNeeded(err)) showToast('Lỗi thêm sản phẩm: ' + (err && err.message ? err.message : err)); })
      .saveShopItem(obj, adminSession.token);
  };

  window.deleteShopCard = function (id) {
    if (!ensureAdminOrPrompt('Đăng nhập Admin để xóa sản phẩm khỏi Shop_Items.')) return;
    if (!window.confirm('Xóa sản phẩm này khỏi danh mục?')) return;
    google.script.run
      .withSuccessHandler(() => { showToast('Đã xóa sản phẩm'); loadShopCatalog(); })
      .withFailureHandler((err) => { if (!handleAdminErrorIfNeeded(err)) showToast('Lỗi xóa: ' + (err && err.message ? err.message : err)); })
      .deleteShopItem(id, adminSession.token);
  };

  // --- #77 Mini Cart & Coupon Validator ---
  window.addToShopCart = function (id) {
    const item = shopItems.find((x) => String(x.Id) === String(id));
    if (!item) return;
    const exist = cart.find((c) => String(c.id) === String(id));
    if (exist) exist.qty += 1;
    else cart.push({ id: item.Id, name: item.Name, price: parseInt(item.Price, 10) || 0, qty: 1 });
    saveCartToStorage();
    renderShopCart();
    showToast('Đã thêm "' + item.Name.slice(0, 32) + '" vào giỏ hàng!');
  };

  window.changeCartQty = function (id, delta) {
    const idx = cart.findIndex((c) => String(c.id) === String(id));
    if (idx < 0) return;
    cart[idx].qty += delta;
    if (cart[idx].qty <= 0) cart.splice(idx, 1);
    saveCartToStorage();
    renderShopCart();
  };

  window.clearShopCart = function () {
    cart = [];
    appliedCoupon = null;
    saveCartToStorage();
    renderShopCart();
  };

  function calcCartTotals() {
    const subtotal = cart.reduce((s, c) => s + (parseInt(c.price, 10) || 0) * (parseInt(c.qty, 10) || 1), 0);
    let discount = 0;
    if (appliedCoupon && appliedCoupon.ok) {
      discount = appliedCoupon.type === 'percent'
        ? Math.round(subtotal * Math.min(100, appliedCoupon.value) / 100)
        : Math.min(subtotal, appliedCoupon.value);
    }
    return { subtotal: subtotal, discount: discount, total: Math.max(0, subtotal - discount) };
  }

  window.renderShopCart = function () {
    const listBox = document.getElementById('shopCartList');
    const sumBox = document.getElementById('shopCartSummary');
    if (!listBox || !sumBox) return;

    if (!cart.length) {
      listBox.innerHTML = '<div class="state-box" style="padding:18px">Giỏ hàng đang trống. Hãy chọn tài liệu hoặc sản phẩm số từ tab Danh mục!</div>';
      sumBox.innerHTML = '';
      return;
    }

    listBox.innerHTML = cart.map((c) => (
      '<div class="cart-row">' +
        '<div><strong>' + esc(c.name) + '</strong><br><small style="color:var(--muted)">' + esc(fmtVnd(c.price)) + ' / mục</small></div>' +
        '<div class="btn-bar">' +
          '<button type="button" class="btn" onclick="changeCartQty(\'' + esc(c.id) + '\',-1)">−</button>' +
          '<strong style="min-width:24px;text-align:center">' + c.qty + '</strong>' +
          '<button type="button" class="btn" onclick="changeCartQty(\'' + esc(c.id) + '\',1)">+</button>' +
        '</div>' +
        '<strong>' + esc(fmtVnd(c.price * c.qty)) + '</strong>' +
        '<button type="button" class="btn" onclick="changeCartQty(\'' + esc(c.id) + '\',-999)">✕</button>' +
      '</div>'
    )).join('');

    const t = calcCartTotals();
    sumBox.innerHTML =
      '<div class="info-list">' +
        '<div class="info-row"><span>Tạm tính:</span> <strong>' + esc(fmtVnd(t.subtotal)) + '</strong></div>' +
        '<div class="info-row"><span>Giảm giá' + (appliedCoupon ? (' (' + esc(appliedCoupon.code) + ')') : '') + ':</span> <strong>−' + esc(fmtVnd(t.discount)) + '</strong></div>' +
        '<div class="info-row" style="border-color:var(--primary)"><strong>Tổng thanh toán:</strong> <strong class="shop-price">' + esc(fmtVnd(t.total)) + '</strong></div>' +
      '</div>';
  };

  window.applyShopCoupon = function () {
    const code = (document.getElementById('shopCouponInp').value || '').trim().toUpperCase();
    if (!code) { showToast('Nhập mã giảm giá (VD: PYTHON2026 hoặc GIAM15K)'); return; }
    if (typeof google === 'undefined' || !google.script || !google.script.run) {
      if (code === 'PYTHON2026') appliedCoupon = { ok: true, code: 'PYTHON2026', type: 'percent', value: 20, message: 'Giảm 20% (Demo offline)' };
      else if (code === 'GIAM15K') appliedCoupon = { ok: true, code: 'GIAM15K', type: 'fixed', value: 15000, message: 'Giảm 15.000đ (Demo offline)' };
      else { appliedCoupon = null; showBanner('shopCheckoutBanner', 'err', 'Mã giảm giá không tồn tại.'); renderShopCart(); return; }
      showBanner('shopCheckoutBanner', 'ok', esc(appliedCoupon.message));
      renderShopCart();
      return;
    }
    google.script.run
      .withSuccessHandler((res) => {
        if (res && res.ok) {
          appliedCoupon = res;
          showBanner('shopCheckoutBanner', 'ok', esc(res.message));
        } else {
          appliedCoupon = null;
          showBanner('shopCheckoutBanner', 'err', esc((res && res.message) || 'Mã giảm giá không hợp lệ.'));
        }
        renderShopCart();
      })
      .withFailureHandler((err) => showBanner('shopCheckoutBanner', 'err', 'Lỗi kiểm tra mã: ' + esc(err && err.message ? err.message : err)))
      .validateCoupon(code);
  };

  // --- #78 Checkout & Automatic VietQR Generation ---
  window.submitShopCheckout = function () {
    if (!cart.length) { showToast('Giỏ hàng đang trống!'); return; }
    const name = (document.getElementById('chkNameInp').value || '').trim();
    const email = (document.getElementById('chkEmailInp').value || '').trim();
    if (name.length < 2) { showToast('Nhập họ tên người nhận'); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { showToast('Nhập địa chỉ email hợp lệ'); return; }

    if (typeof google === 'undefined' || !google.script || !google.script.run) {
      const t = calcCartTotals();
      const ordId = 'ORD-DEMO-' + String(Date.now()).slice(-4);
      renderOrderReceipt({ orderId: ordId, total: t.total, status: t.total === 0 ? 'Hoàn tất' : 'Chờ xác nhận', vietQrUrl: '', vietQrNotice: 'Chế độ xem trước offline — triển khai Apps Script & cài VIETQR_BANK / VIETQR_ACCOUNT để sinh QR thật.' });
      clearShopCart();
      return;
    }

    showBanner('shopCheckoutBanner', '', 'Đang tạo đơn hàng & sinh mã thanh toán VietQR...');
    google.script.run
      .withSuccessHandler((res) => {
        showBanner('shopCheckoutBanner', 'ok', 'Tạo đơn thành công! Mã đơn: <strong>' + esc(res.orderId) + '</strong>');
        renderOrderReceipt(res);
        clearShopCart();
        showToast('Đã tạo đơn hàng ' + res.orderId + '!');
      })
      .withFailureHandler((err) => showBanner('shopCheckoutBanner', 'err', 'Lỗi đặt hàng: ' + esc(err && err.message ? err.message : err)))
      .createShopOrder({
        customerName: name,
        email: email,
        items: cart.map((c) => ({ id: c.id, qty: c.qty })),
        couponCode: appliedCoupon ? appliedCoupon.code : ''
      });
  };

  function renderOrderReceipt(res) {
    const box = document.getElementById('shopVietQrResult');
    if (!box) return;
    box.innerHTML =
      '<div class="vietqr-box">' +
        '<strong>🧾 Mã đơn hàng: <code>' + esc(res.orderId) + '</code></strong> ' +
        '<button type="button" class="btn" onclick="copyTextQuick(\'' + esc(res.orderId) + '\')">Copy mã đơn</button>' +
        '<p style="margin:6px 0">Số tiền cần thanh toán: <strong class="shop-price">' + esc(fmtVnd(res.total)) + '</strong> · Trạng thái: <span class="badge-chip ok">' + esc(res.status) + '</span></p>' +
        (res.vietQrUrl ? ('<img src="' + esc(res.vietQrUrl) + '" alt="Mã QR VietQR thanh toán đơn ' + esc(res.orderId) + '">') : '') +
        '<small style="color:var(--muted);display:block;margin-top:6px">' + esc(res.vietQrNotice || '') + '</small>' +
      '</div>';
    const trackInp = document.getElementById('trackOrderInp');
    if (trackInp) trackInp.value = res.orderId;
  }

  window.copyTextQuick = function (text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => showToast('Đã sao chép: ' + text)).catch(() => fallbackCopy(text));
    } else { fallbackCopy(text); }
  };

  // --- #79 Order Status Lookup & Admin Order Management ---
  window.runOrderLookup = function () {
    const id = (document.getElementById('trackOrderInp').value || '').trim().toUpperCase();
    const box = document.getElementById('trackOrderResult');
    if (!id) { showToast('Nhập mã đơn cần tra cứu (VD: ORD-20261214-ABCD)'); return; }
    if (typeof google === 'undefined' || !google.script || !google.script.run) {
      if (box) box.innerHTML = '<div class="state-box">Tra cứu đơn hàng trực tiếp kết nối Google Sheets (Orders) khi chạy trên Apps Script Web App.</div>';
      return;
    }
    if (box) box.innerHTML = '<div class="state-box">Đang tra cứu mã đơn ' + esc(id) + '...</div>';
    google.script.run
      .withSuccessHandler((res) => {
        if (!res || !res.ok || !res.order) {
          box.innerHTML = '<div class="state-box error">' + esc((res && res.message) || 'Không tìm thấy đơn hàng.') + '</div>';
          return;
        }
        const o = res.order;
        const stepIdx = o.status === 'Hoàn tất' ? 3 : (o.status === 'Đang xử lý' ? 2 : (o.status === 'Đã hủy' ? 0 : 1));
        const itemsHtml = (o.items || []).map((i) => '<li>' + esc(i.name) + ' × ' + i.qty + ' (' + esc(fmtVnd(i.price * i.qty)) + ')</li>').join('');
        box.innerHTML =
          '<div class="card-panel" style="margin-top:10px">' +
            '<h3><span>Mã đơn: ' + esc(o.orderId) + '</span><span class="badge-chip ' + (o.status === 'Hoàn tất' ? 'ok' : 'warn') + '">' + esc(o.status) + '</span></h3>' +
            '<div class="order-stepper">' +
              '<div class="order-step ' + (stepIdx >= 1 ? 'done' : '') + '">1. Chờ xác nhận</div>' +
              '<div class="order-step ' + (stepIdx >= 2 ? 'done' : '') + '">2. Đang xử lý</div>' +
              '<div class="order-step ' + (stepIdx >= 3 ? 'done' : '') + '">3. Hoàn tất</div>' +
            '</div>' +
            '<p style="font-size:0.84rem;margin:6px 0"><strong>Người đặt:</strong> ' + esc(o.customerName) + ' (' + esc(o.emailMasked) + ') · <strong>Ngày tạo:</strong> ' + esc(o.createdAt) + '</p>' +
            '<ul style="font-size:0.82rem;margin:6px 0 8px 18px">' + itemsHtml + '</ul>' +
            '<p style="font-size:0.88rem;margin:0"><strong>Tổng thanh toán:</strong> <span class="shop-price">' + esc(fmtVnd(o.total)) + '</span>' + (o.couponCode ? (' (Mã: ' + esc(o.couponCode) + ')') : '') + '</p>' +
          '</div>';
      })
      .withFailureHandler((err) => { box.innerHTML = '<div class="state-box error">Lỗi tra cứu: ' + esc(err && err.message ? err.message : err) + '</div>'; })
      .lookupOrderStatus(id);
  };

  window.loadAdminOrdersList = function () {
    if (typeof google === 'undefined' || !google.script || !google.script.run) { showToast('Chỉ chạy trên Apps Script Web App'); return; }
    if (!ensureAdminOrPrompt('Đăng nhập Admin để xem và cập nhật trạng thái toàn bộ đơn hàng.')) return;
    const box = document.getElementById('adminOrdersTableBox');
    if (box) box.innerHTML = '<div class="state-box">Đang tải danh sách đơn hàng từ Sheet Orders...</div>';
    google.script.run
      .withSuccessHandler((res) => {
        adminOrders = (res && res.orders) || [];
        renderAdminOrdersTable();
      })
      .withFailureHandler((err) => { if (!handleAdminErrorIfNeeded(err) && box) box.innerHTML = '<div class="state-box error">Lỗi tải đơn: ' + esc(err && err.message ? err.message : err) + '</div>'; })
      .listOrdersAdmin(adminSession.token);
  };

  function renderAdminOrdersTable() {
    const box = document.getElementById('adminOrdersTableBox');
    if (!box) return;
    if (!adminOrders.length) {
      box.innerHTML = '<div class="state-box">Chưa có đơn hàng nào trong Sheet Orders.</div>';
      return;
    }
    const opts = ['Chờ xác nhận', 'Đang xử lý', 'Hoàn tất', 'Đã hủy'];
    box.innerHTML = '<div class="bulk-table-wrap"><table class="bulk-table"><thead><tr><th>Mã đơn</th><th>Khách hàng</th><th>Tổng</th><th>Trạng thái</th><th>Cập nhật</th></tr></thead><tbody>' +
      adminOrders.map((o) => {
        const selId = 'ordSt_' + o.orderId.replace(/[^A-Za-z0-9]/g, '');
        return '<tr>' +
          '<td><code>' + esc(o.orderId) + '</code><br><small style="color:var(--muted)">' + esc(o.createdAt) + '</small></td>' +
          '<td><strong>' + esc(o.customerName) + '</strong><br><small style="color:var(--muted)">' + esc(o.email) + '</small></td>' +
          '<td><strong>' + esc(fmtVnd(o.total)) + '</strong></td>' +
          '<td><select id="' + selId + '" class="mf-sort">' + opts.map((st) => '<option value="' + st + '"' + (st === o.status ? ' selected' : '') + '>' + st + '</option>').join('') + '</select></td>' +
          '<td><button type="button" class="btn btn-primary" onclick="saveAdminOrderStatus(\'' + esc(o.orderId) + '\',\'' + selId + '\')">Lưu</button></td>' +
        '</tr>';
      }).join('') + '</tbody></table></div>';
  }

  window.saveAdminOrderStatus = function (orderId, selId) {
    if (!ensureAdminOrPrompt('Đăng nhập Admin để cập nhật trạng thái đơn.')) return;
    const st = document.getElementById(selId) ? document.getElementById(selId).value : 'Đang xử lý';
    google.script.run
      .withSuccessHandler((res) => { showToast('Đã cập nhật ' + res.orderId + ' -> ' + res.status); loadAdminOrdersList(); })
      .withFailureHandler((err) => { if (!handleAdminErrorIfNeeded(err)) showToast('Lỗi cập nhật đơn: ' + (err && err.message ? err.message : err)); })
      .updateOrderStatus(orderId, st, adminSession.token);
  };

  // --- #80 Lead Capture Form (Auto Gmail Resource Delivery) ---
  window.submitLeadForm = function () {
    const name = (document.getElementById('leadNameInp').value || '').trim();
    const email = (document.getElementById('leadEmailInp').value || '').trim();
    const interest = document.getElementById('leadInterestSel') ? document.getElementById('leadInterestSel').value : 'Trọn bộ tài liệu & đề ôn Python 2026';
    if (name.length < 2) { showToast('Nhập họ tên của bạn'); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { showToast('Địa chỉ email chưa hợp lệ'); return; }

    if (typeof google === 'undefined' || !google.script || !google.script.run) {
      showBanner('leadBanner', 'ok', 'Chế độ xem trước: đã kiểm tra email <strong>' + esc(email) + '</strong> hợp lệ. Trên Apps Script hệ thống sẽ lưu Sheet Leads và gửi thư tự động!');
      return;
    }
    showBanner('leadBanner', '', 'Đang lưu đăng ký & gửi tự động liên kết tài liệu qua Gmail...');
    google.script.run
      .withSuccessHandler((res) => {
        document.getElementById('leadNameInp').value = '';
        document.getElementById('leadEmailInp').value = '';
        showBanner('leadBanner', 'ok', esc(res.message || 'Đã gửi liên kết tải tài liệu qua Gmail!'));
        showToast('Đã gửi tài liệu tới email của bạn!');
      })
      .withFailureHandler((err) => showBanner('leadBanner', 'err', 'Lỗi đăng ký: ' + esc(err && err.message ? err.message : err)))
      .submitLeadCapture({ name: name, email: email, interest: interest });
  };

  window.switchShopSubtab = function (key) {
    document.querySelectorAll('#viewShop .shop-subtabs .pill-btn').forEach((b) => b.classList.toggle('active', b.dataset.sub === key));
    document.querySelectorAll('#viewShop .shop-pane').forEach((p) => p.classList.toggle('active', p.id === 'shopPane_' + key));
    if (key === 'catalog') loadShopCatalog();
    if (key === 'cart') renderShopCart();
  };

  function mountStage2DPart2() {
    loadCartFromStorage();

    // Sidebar navShop
    const navGroup = document.querySelector('#sidebar .nav-group');
    if (navGroup && !document.getElementById('navShop')) {
      const btn = document.createElement('button');
      btn.className = 'nav-btn';
      btn.id = 'navShop';
      btn.setAttribute('onclick', "switchView('shop')");
      btn.innerHTML = '<span class="nav-left"><span class="nav-dot"></span>Tài nguyên &amp; Shop</span><span class="nav-count" id="navShopCartCnt">2D</span>';
      navGroup.appendChild(btn);
    }

    const main = document.getElementById('mainWorkspace');
    if (main && !document.getElementById('viewShop')) {
      const sec = document.createElement('section');
      sec.id = 'viewShop';
      sec.className = 'view';
      sec.innerHTML =
        '<div class="sec-head" style="margin-bottom:12px">' +
          '<h2>Tài nguyên số · Giỏ hàng · VietQR · Tra cứu đơn · Nhận tài liệu</h2>' +
          '<button type="button" class="pill-btn" onclick="switchView(\'catalog\')">← Danh mục</button>' +
        '</div>' +
        '<div class="shop-subtabs">' +
          '<button type="button" class="pill-btn active" data-sub="catalog" onclick="switchShopSubtab(\'catalog\')">🛍 Danh mục Tài nguyên</button>' +
          '<button type="button" class="pill-btn" data-sub="cart" onclick="switchShopSubtab(\'cart\')">🛒 Giỏ hàng &amp; VietQR (<span id="shopCartTabCnt">0</span>)</button>' +
          '<button type="button" class="pill-btn" data-sub="track" onclick="switchShopSubtab(\'track\')">📦 Tra cứu đơn hàng</button>' +
          '<button type="button" class="pill-btn" data-sub="lead" onclick="switchShopSubtab(\'lead\')">🎁 Đăng ký nhận tài liệu</button>' +
        '</div>' +

        // #76 Catalog Pane
        '<div id="shopPane_catalog" class="shop-pane active">' +
          '<div class="multi-filter-bar">' +
            '<input id="shopSearchInp" type="search" placeholder="Tìm tài liệu, bộ đề, template..." oninput="renderShopCatalog()" style="flex:1;min-width:170px;padding:7px 12px;border-radius:999px;border:1px solid var(--border);background:var(--surface-soft);color:var(--ink)">' +
            '<select id="shopCatFilter" class="mf-sort" onchange="renderShopCatalog()"><option value="all">Tất cả danh mục</option></select>' +
            '<select id="shopPriceFilter" class="mf-sort" onchange="renderShopCatalog()"><option value="all">Mọi mức giá</option><option value="free">Miễn phí (0đ)</option><option value="under50">Dưới 50.000đ</option><option value="over50">Từ 50.000đ trở lên</option></select>' +
            '<select id="shopSortSel" class="mf-sort" onchange="renderShopCatalog()"><option value="default">Mặc định</option><option value="price_asc">Giá tăng dần</option><option value="price_desc">Giá giảm dần</option><option value="name_asc">Tên A–Z</option></select>' +
            '<button type="button" class="btn" onclick="loadShopCatalog()">↻ Tải lại</button>' +
          '</div>' +
          '<div id="shopCatalogGrid" class="shop-grid"></div>' +
          '<details class="card-panel" style="margin-top:14px">' +
            '<summary style="cursor:pointer;font-weight:700">+ Thêm tài nguyên / sản phẩm số mới (Admin · Sheet Shop_Items)</summary>' +
            '<div class="form-grid" style="margin-top:10px">' +
              '<div class="form-field"><label for="shAddName">Tên sản phẩm / tài liệu</label><input id="shAddName" type="text" placeholder="VD: Bộ bài tập OOP có lời giải"></div>' +
              '<div class="form-field"><label for="shAddCat">Danh mục</label><input id="shAddCat" type="text" value="Đề ôn tập"></div>' +
              '<div class="form-field"><label for="shAddPrice">Giá (VNĐ, 0 = Miễn phí)</label><input id="shAddPrice" type="number" min="0" value="0"></div>' +
              '<div class="form-field"><label for="shAddIcon">Biểu tượng (Emoji)</label><input id="shAddIcon" type="text" value="📘"></div>' +
              '<div class="form-field"><label for="shAddStock">Tồn kho</label><input id="shAddStock" type="number" min="0" value="99"></div>' +
              '<div class="form-field"><label for="shAddDesc">Mô tả ngắn</label><input id="shAddDesc" type="text" placeholder="Nội dung nổi bật..."></div>' +
            '</div>' +
            '<button type="button" class="btn btn-primary" onclick="submitNewShopItem()">+ Lưu sản phẩm</button>' +
          '</details>' +
        '</div>' +

        // #77 & #78 Cart + Coupon + VietQR Pane
        '<div id="shopPane_cart" class="shop-pane">' +
          '<div class="study-grid">' +
            '<div class="card-panel">' +
              '<h3><span>🛒 Giỏ hàng của bạn</span><button type="button" class="btn" onclick="clearShopCart()">Xóa giỏ</button></h3>' +
              '<div id="shopCartList"></div>' +
              '<div style="display:flex;gap:8px;margin:12px 0">' +
                '<input id="shopCouponInp" type="text" placeholder="Mã giảm giá (VD: PYTHON2026 hoặc GIAM15K)" style="flex:1;padding:8px 12px;border-radius:10px;border:1px solid var(--border);background:var(--surface-soft);color:var(--ink)">' +
                '<button type="button" class="btn" onclick="applyShopCoupon()">Áp dụng mã</button>' +
              '</div>' +
              '<div id="shopCartSummary"></div>' +
            '</div>' +
            '<div class="card-panel">' +
              '<h3><span>💳 Xác nhận đặt hàng &amp; Sinh VietQR</span></h3>' +
              '<div id="shopCheckoutBanner" class="status-banner"></div>' +
              '<div class="form-field"><label for="chkNameInp">Họ và tên người nhận</label><input id="chkNameInp" type="text" placeholder="VD: Trần Ngọc Bảo"></div>' +
              '<div class="form-field"><label for="chkEmailInp">Email nhận bộ tài liệu</label><input id="chkEmailInp" type="email" placeholder="email@example.com"></div>' +
              '<button type="button" class="btn btn-primary" style="width:100%" onclick="submitShopCheckout()">✓ Xác nhận đơn &amp; Tạo mã VietQR</button>' +
              '<div id="shopVietQrResult"></div>' +
            '</div>' +
          '</div>' +
        '</div>' +

        // #79 Order Status Lookup & Admin Manager Pane
        '<div id="shopPane_track" class="shop-pane">' +
          '<div class="card-panel" style="margin-bottom:14px">' +
            '<h3><span>📦 Tra cứu trạng thái đơn hàng / bài nộp</span></h3>' +
            '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
              '<input id="trackOrderInp" type="text" placeholder="Nhập mã đơn (VD: ORD-20261214-ABCD)" style="flex:1;min-width:220px;padding:9px 12px;border-radius:10px;border:1px solid var(--border);background:var(--surface-soft);color:var(--ink)">' +
              '<button type="button" class="btn btn-primary" onclick="runOrderLookup()">🔍 Tra cứu</button>' +
            '</div>' +
            '<div id="trackOrderResult" style="margin-top:10px"></div>' +
          '</div>' +
          '<div class="card-panel">' +
            '<h3><span>🛡 Quản lý đơn hàng (Admin · Sheet Orders)</span><button type="button" class="btn" onclick="loadAdminOrdersList()">↻ Tải danh sách đơn</button></h3>' +
            '<div id="adminOrdersTableBox"><div class="state-box">Bấm "Tải danh sách đơn" (yêu cầu đăng nhập Admin) để duyệt và cập nhật trạng thái đơn hàng.</div></div>' +
          '</div>' +
        '</div>' +

        // #80 Lead Capture Pane
        '<div id="shopPane_lead" class="shop-pane">' +
          '<div class="lead-hero">' +
            '<h3 style="margin-top:0">🎁 Đăng ký nhận miễn phí Bộ tài liệu &amp; Đề ôn Python 2026</h3>' +
            '<p style="color:var(--muted);font-size:0.86rem">Nhập tên và email của bạn — hệ thống sẽ lưu vào bảng <code>Leads</code> và tự động gửi ngay thư cảm ơn kèm đường dẫn tải tài liệu qua Gmail!</p>' +
            '<div id="leadBanner" class="status-banner"></div>' +
            '<div class="form-grid">' +
              '<div class="form-field"><label for="leadNameInp">Họ và tên</label><input id="leadNameInp" type="text" placeholder="VD: Nguyễn Minh Khôi"></div>' +
              '<div class="form-field"><label for="leadEmailInp">Email nhận tài liệu</label><input id="leadEmailInp" type="email" placeholder="you@gmail.com"></div>' +
              '<div class="form-field"><label for="leadInterestSel">Bộ tài liệu quan tâm</label><select id="leadInterestSel">' +
                '<option value="Trọn bộ lộ trình & bài tập 15 tuần Python 2026">Trọn bộ lộ trình &amp; bài tập 15 tuần Python 2026</option>' +
                '<option value="Bộ đề trắc nghiệm & Cheat Sheet Pytest/OOP">Bộ đề trắc nghiệm &amp; Cheat Sheet Pytest/OOP</option>' +
                '<option value="Hướng dẫn thiết kế Đồ án Capstone Week 15">Hướng dẫn thiết kế Đồ án Capstone Week 15</option>' +
              '</select></div>' +
            '</div>' +
            '<button type="button" class="btn btn-primary" onclick="submitLeadForm()">✉ Đăng ký &amp; Nhận link qua Gmail ngay</button>' +
          '</div>' +
        '</div>';

      main.appendChild(sec);
      updateCartBadge();
    }
  }

  PYJ.registerView('shop', 'viewShop', 'navShop');
  PYJ.on('viewSwitched', function (ev) {
    if (ev.name === 'shop') { loadShopCatalog(); renderShopCart(); }
  });
  PYJ.on('afterBoot', mountStage2DPart2);

  PYJ.cmdProviders.push(function () {
    return [
      { title: 'Mở Danh mục Tài nguyên & Sản phẩm số (Mini-Shop)', tag: 'SHOP', run: () => { switchView('shop', true); switchShopSubtab('catalog'); } },
      { title: 'Mở Giỏ hàng, Mã giảm giá & Thanh toán VietQR', tag: 'CART', run: () => { switchView('shop', true); switchShopSubtab('cart'); } },
      { title: 'Tra cứu trạng thái đơn hàng / bài nộp (ORD-...)', tag: 'TRACK', run: () => { switchView('shop', true); switchShopSubtab('track'); } },
      { title: 'Đăng ký nhận Bộ tài liệu Python qua Gmail (Lead Capture)', tag: 'LEAD', run: () => { switchView('shop', true); switchShopSubtab('lead'); } }
    ];
  });
})();
