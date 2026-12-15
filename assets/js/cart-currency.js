document.addEventListener("DOMContentLoaded", () => {
  const MATERIAL_PRICES_IDR = {
    PLA: 1500,
    PETG: 2000,
    ABS: 2200,
    Resin: 3500,
  };

  // Kurs konversi 1 USD = Rp 16.000
  const USD_RATE = 16000;
  let currentCurrency = localStorage.getItem("afsry_currency") || "IDR";
  let cart = JSON.parse(localStorage.getItem("afsry_cart") || "[]");

  // =========================================================
  // INJEKSI MENU "REVIEW" OTOMATIS KE NAVBAR SEMUA HALAMAN
  // =========================================================
  function injectReviewNavMenu() {
    const navLinksContainer = document.getElementById("navLinks");
    if (!navLinksContainer) return;

    const alreadyExists = Array.from(navLinksContainer.querySelectorAll("a")).some(
      (a) => (a.getAttribute("href") || "").includes("review")
    );
    if (alreadyExists) return;

    const currentLang = localStorage.getItem("afsry-language") || "id";
    const isReviewPage = window.location.pathname.includes("review");

    const reviewLink = document.createElement("a");
    reviewLink.className = "nav-link" + (isReviewPage ? " active" : "");
    reviewLink.href = "/review";
    reviewLink.setAttribute("data-id", "Review");
    reviewLink.setAttribute("data-en", "Reviews");
    reviewLink.textContent = currentLang === "en" ? "Reviews" : "Review";

    // Sisipkan setelah menu Galeri (atau sebelum Pengiriman)
    const pengirimanLink = Array.from(navLinksContainer.querySelectorAll("a")).find(
      (a) => (a.getAttribute("href") || "").includes("pengiriman")
    );
    if (pengirimanLink) {
      navLinksContainer.insertBefore(reviewLink, pengirimanLink);
    } else {
      navLinksContainer.appendChild(reviewLink);
    }
  }
  injectReviewNavMenu();

  // =========================================================
  // CUSTOM MODERN POPUP: LOGIN GUARD
  // =========================================================
  function showLoginPromptModal(actionLabel = "melakukan pemesanan") {
    if (!document.getElementById("afsryLoginPromptStyle")) {
      const style = document.createElement("style");
      style.id = "afsryLoginPromptStyle";
      style.textContent = `
        .afsry-auth-backdrop {
          position: fixed;
          inset: 0;
          background: rgba(10, 12, 18, 0.6);
          backdrop-filter: blur(6px);
          -webkit-backdrop-filter: blur(6px);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 20px;
          z-index: 9999;
          opacity: 0;
          visibility: hidden;
          transition: opacity 0.25s ease, visibility 0.25s ease;
        }
        .afsry-auth-backdrop.open {
          opacity: 1;
          visibility: visible;
        }
        .afsry-auth-card {
          width: 100%;
          max-width: 390px;
          background: var(--bg-white, #ffffff);
          color: var(--text-main, #111827);
          border: 1px solid rgba(128, 128, 128, 0.18);
          border-radius: 24px;
          padding: 28px 24px 24px;
          text-align: center;
          box-shadow: 0 24px 60px rgba(0, 0, 0, 0.22);
          transform: scale(0.92) translateY(12px);
          transition: transform 0.28s cubic-bezier(0.16, 1, 0.3, 1);
          font-family: 'Plus Jakarta Sans', sans-serif;
        }
        [data-theme="dark"] .afsry-auth-card {
          background: #18191f;
          color: #f9fafb;
          border-color: rgba(255, 255, 255, 0.1);
          box-shadow: 0 24px 60px rgba(0, 0, 0, 0.55);
        }
        .afsry-auth-backdrop.open .afsry-auth-card {
          transform: scale(1) translateY(0);
        }
        .afsry-auth-icon-wrap {
          width: 60px;
          height: 60px;
          margin: 0 auto 16px;
          border-radius: 18px;
          background: linear-gradient(135deg, rgba(37, 99, 235, 0.14), rgba(99, 102, 241, 0.22));
          color: #2563eb;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        [data-theme="dark"] .afsry-auth-icon-wrap {
          background: linear-gradient(135deg, rgba(59, 130, 246, 0.2), rgba(99, 102, 241, 0.28));
          color: #60a5fa;
        }
        .afsry-auth-title {
          margin: 0 0 8px;
          font-size: 1.18rem;
          font-weight: 800;
          letter-spacing: -0.02em;
        }
        .afsry-auth-desc {
          margin: 0 0 22px;
          font-size: 0.86rem;
          line-height: 1.55;
          opacity: 0.78;
        }
        .afsry-auth-actions {
          display: flex;
          gap: 10px;
        }
        .afsry-auth-btn-cancel {
          flex: 1;
          padding: 11px 14px;
          border-radius: 12px;
          border: 1px solid rgba(128, 128, 128, 0.25);
          background: transparent;
          color: inherit;
          font-family: inherit;
          font-size: 0.85rem;
          font-weight: 600;
          cursor: pointer;
          transition: background 0.18s ease;
        }
        .afsry-auth-btn-cancel:hover {
          background: rgba(128, 128, 128, 0.1);
        }
        .afsry-auth-btn-go {
          flex: 1.35;
          padding: 11px 16px;
          border-radius: 12px;
          border: none;
          background: #111827;
          color: #ffffff;
          font-family: inherit;
          font-size: 0.85rem;
          font-weight: 700;
          cursor: pointer;
          text-decoration: none;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          transition: transform 0.15s ease, opacity 0.18s ease;
        }
        [data-theme="dark"] .afsry-auth-btn-go {
          background: #ffffff;
          color: #111827;
        }
        .afsry-auth-btn-go:hover {
          opacity: 0.9;
          transform: translateY(-1px);
        }
      `;
      document.head.appendChild(style);
    }

    let backdrop = document.getElementById("afsryAuthPromptBackdrop");
    if (!backdrop) {
      backdrop = document.createElement("div");
      backdrop.id = "afsryAuthPromptBackdrop";
      backdrop.className = "afsry-auth-backdrop";
      backdrop.innerHTML = `
        <div class="afsry-auth-card" role="dialog" aria-modal="true">
          <div class="afsry-auth-icon-wrap">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
              <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
              <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
            </svg>
          </div>
          <h3 class="afsry-auth-title">Login Diperlukan</h3>
          <p class="afsry-auth-desc" id="afsryAuthPromptText">
            Silakan masuk ke akun AFSRY 3D terlebih dahulu untuk melanjutkan.
          </p>
          <div class="afsry-auth-actions">
            <button type="button" class="afsry-auth-btn-cancel" id="afsryAuthCancelBtn">Nanti Dulu</button>
            <a href="/login" class="afsry-auth-btn-go" id="afsryAuthGoBtn">Login Sekarang &rarr;</a>
          </div>
        </div>
      `;
      document.body.appendChild(backdrop);

      const closePrompt = () => backdrop.classList.remove("open");
      backdrop.addEventListener("click", (e) => {
        if (e.target === backdrop) closePrompt();
      });
      document.getElementById("afsryAuthCancelBtn").addEventListener("click", closePrompt);
    }

    const descEl = document.getElementById("afsryAuthPromptText");
    if (descEl) {
      descEl.innerHTML = `Kamu perlu masuk ke akun <strong>AFSRY 3D</strong> terlebih dahulu untuk <strong>${actionLabel}</strong>.`;
    }

    requestAnimationFrame(() => {
      backdrop.classList.add("open");
    });
  }

  window.requireAfsryLogin = function (actionLabel = "melakukan pemesanan") {
    const activeUser = JSON.parse(localStorage.getItem("afsry_user") || "null");
    if (!activeUser || !activeUser.name) {
      showLoginPromptModal(actionLabel);
      return false;
    }
    return true;
  };

  const currencySelect = document.getElementById("currencySelect");
  const cartBadge = document.getElementById("cartBadge");
  const cartBackdrop = document.getElementById("cartBackdrop");
  const openCartBtn = document.getElementById("openCartBtn");
  const closeCartBtn = document.getElementById("closeCartBtn");
  const cartItemsContainer = document.getElementById("cartItemsContainer");
  const cartTotalPrice = document.getElementById("cartTotalPrice");
  const checkoutWaBtn = document.getElementById("checkoutWaBtn");
  const checkoutCustomerName = document.getElementById("checkoutCustomerName");

  const orderModal = document.getElementById("orderModal");
  const closeOrderModal = document.getElementById("closeOrderModal");
  const addToCartForm = document.getElementById("addToCartForm");
  const materialSelect = document.getElementById("materialSelect");
  const sizePreset = document.getElementById("sizePreset");
  const orderQty = document.getElementById("orderQty");
  const estWeightText = document.getElementById("estWeightText");
  const estPriceText = document.getElementById("estPriceText");

  // =========================================================
  // DROPDOWN PROFIL & MODAL CEK STATUS PESANAN + RESI PEMBELI
  // =========================================================
  function injectProfileDropdownStyles() {
    if (document.getElementById("afsryProfileDropdownStyle")) return;
    const style = document.createElement("style");
    style.id = "afsryProfileDropdownStyle";
    style.textContent = `
      .profile-menu-wrap {
        position: relative;
        display: inline-flex;
        align-items: center;
      }
      .profile-trigger-btn {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        cursor: pointer;
      }
      .profile-dropdown-card {
        position: absolute;
        top: calc(100% + 10px);
        right: 0;
        width: 230px;
        background: var(--bg-white, #ffffff);
        color: var(--text-main, #111111);
        border: 1px solid rgba(128, 128, 128, 0.2);
        border-radius: 16px;
        box-shadow: 0 12px 32px rgba(0, 0, 0, 0.14);
        padding: 8px;
        z-index: 1200;
        opacity: 0;
        visibility: hidden;
        transform: translateY(-6px);
        transition: all 0.2s ease;
      }
      [data-theme="dark"] .profile-dropdown-card {
        background: #1e1f24;
        color: #f3f4f6;
        border-color: rgba(255, 255, 255, 0.12);
        box-shadow: 0 12px 32px rgba(0, 0, 0, 0.45);
      }
      .profile-dropdown-card.open {
        opacity: 1;
        visibility: visible;
        transform: translateY(0);
      }
      .profile-dropdown-header {
        padding: 8px 12px 10px;
        border-bottom: 1px solid rgba(128, 128, 128, 0.16);
        margin-bottom: 6px;
      }
      .profile-dropdown-name {
        font-weight: 700;
        font-size: 0.88rem;
        line-height: 1.3;
      }
      .profile-dropdown-email {
        font-size: 0.74rem;
        opacity: 0.65;
        word-break: break-all;
      }
      .profile-dropdown-item {
        width: 100%;
        display: flex;
        align-items: center;
        gap: 9px;
        padding: 9px 12px;
        border: none;
        background: transparent;
        color: inherit;
        font-family: inherit;
        font-size: 0.84rem;
        font-weight: 600;
        border-radius: 10px;
        cursor: pointer;
        text-align: left;
        text-decoration: none;
        transition: background 0.15s ease;
      }
      .profile-dropdown-item:hover {
        background: rgba(128, 128, 128, 0.12);
      }
      .profile-dropdown-divider {
        height: 1px;
        background: rgba(128, 128, 128, 0.16);
        margin: 6px 0;
      }
      .profile-dropdown-logout {
        color: #ef4444;
      }
      .profile-dropdown-logout:hover {
        background: rgba(239, 68, 68, 0.12);
      }

      /* Modal Cek Status Pesanan & Resi */
      .my-orders-backdrop {
        position: fixed;
        inset: 0;
        background: rgba(0, 0, 0, 0.55);
        backdrop-filter: blur(3px);
        display: none;
        align-items: center;
        justify-content: center;
        padding: 20px;
        z-index: 1500;
      }
      .my-orders-backdrop.open {
        display: flex;
      }
      .my-orders-modal {
        width: 100%;
        max-width: 540px;
        max-height: 84vh;
        overflow-y: auto;
        background: var(--bg-white, #ffffff);
        color: var(--text-main, #111111);
        border-radius: 22px;
        padding: 24px;
        box-shadow: 0 20px 50px rgba(0, 0, 0, 0.25);
        animation: modalPopIn 0.22s ease;
      }
      [data-theme="dark"] .my-orders-modal {
        background: #1a1b20;
        color: #f3f4f6;
      }
      @keyframes modalPopIn {
        from { opacity: 0; transform: scale(0.95) translateY(8px); }
        to { opacity: 1; transform: scale(1) translateY(0); }
      }
      .my-order-card {
        border: 1px solid rgba(128, 128, 128, 0.22);
        border-radius: 16px;
        padding: 15px;
        margin-bottom: 12px;
        display: flex;
        flex-direction: column;
        gap: 10px;
      }
      .my-order-top {
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        gap: 12px;
      }
      .order-status-badge {
        padding: 5px 11px;
        border-radius: 999px;
        font-size: 0.72rem;
        font-weight: 700;
        white-space: nowrap;
      }
      .st-wait { background: #fef3c7; color: #92400e; }
      .st-process { background: #dbeafe; color: #1e40af; }
      .st-ship { background: #f3e8ff; color: #6b21a8; }
      .st-done { background: #dcfce7; color: #166534; }

      .resi-box {
        background: rgba(128, 128, 128, 0.08);
        border: 1px dashed rgba(128, 128, 128, 0.3);
        border-radius: 10px;
        padding: 9px 12px;
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 10px;
        font-size: 0.8rem;
      }
      .btn-copy-resi {
        padding: 4px 10px;
        border-radius: 7px;
        border: 1px solid rgba(128, 128, 128, 0.3);
        background: var(--bg-white, #fff);
        color: inherit;
        font-family: inherit;
        font-size: 0.72rem;
        font-weight: 700;
        cursor: pointer;
        white-space: nowrap;
      }
      [data-theme="dark"] .btn-copy-resi {
        background: #282932;
      }
      .btn-copy-resi:hover {
        opacity: 0.85;
      }
    `;
    document.head.appendChild(style);
  }

  window.copyTrackingNumber = function (resi, btnEl) {
    if (!resi) return;
    navigator.clipboard.writeText(resi).then(() => {
      const orig = btnEl.textContent;
      btnEl.textContent = "✓ Tersalin";
      setTimeout(() => {
        btnEl.textContent = orig;
      }, 1800);
    });
  };

  async function openMyOrdersModal(userName) {
    let backdrop = document.getElementById("myOrdersModalBackdrop");
    if (!backdrop) {
      backdrop = document.createElement("div");
      backdrop.id = "myOrdersModalBackdrop";
      backdrop.className = "my-orders-backdrop";
      backdrop.innerHTML = `
        <div class="my-orders-modal">
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:16px;">
            <div>
              <h3 style="margin:0; font-size:1.1rem;">📦 Pesanan &amp; Lacak Resi</h3>
              <p style="margin:2px 0 0; font-size:0.78rem; opacity:0.7;">Pantau status pengerjaan &amp; pengiriman model 3D kamu</p>
            </div>
            <div style="display:flex; gap:8px; align-items:center;">
              <button id="refreshCustomerOrdersModalBtn" class="btn-outline" style="padding:6px 12px; font-size:0.76rem; width:auto;" type="button">↻ Refresh</button>
              <button id="closeMyOrdersModalBtn" style="border:none; background:none; font-size:1.3rem; cursor:pointer; color:inherit; padding:4px 8px;" type="button">✕</button>
            </div>
          </div>
          <div id="myOrdersModalBody">Memuat pesanan...</div>
        </div>
      `;
      document.body.appendChild(backdrop);

      backdrop.addEventListener("click", (e) => {
        if (e.target === backdrop) backdrop.classList.remove("open");
      });
      document.getElementById("closeMyOrdersModalBtn").addEventListener("click", () => {
        backdrop.classList.remove("open");
      });
      document.getElementById("refreshCustomerOrdersModalBtn").addEventListener("click", () => {
        renderCustomerOrdersList(userName);
      });
    }

    backdrop.classList.add("open");
    await renderCustomerOrdersList(userName);
  }

  async function renderCustomerOrdersList(userName) {
    const bodyEl = document.getElementById("myOrdersModalBody");
    if (!bodyEl) return;
    bodyEl.innerHTML = `<p style="font-size:0.84rem; opacity:0.7; text-align:center; padding:20px 0;">Memuat data pesanan...</p>`;

    let allOrders = [];
    if (typeof supabaseClient !== "undefined" && supabaseClient) {
      const { data, error } = await supabaseClient
        .from("orders")
        .select("*")
        .ilike("customer_name", userName)
        .order("created_at", { ascending: false });
      if (!error && data) {
        allOrders = data;
      } else {
        const localOrders = JSON.parse(localStorage.getItem("afsry_orders") || "[]");
        allOrders = localOrders.filter(
          (o) => (o.customer_name || "").trim().toLowerCase() === userName.trim().toLowerCase()
        );
      }
    } else {
      const localOrders = JSON.parse(localStorage.getItem("afsry_orders") || "[]");
      allOrders = localOrders.filter(
        (o) => (o.customer_name || "").trim().toLowerCase() === userName.trim().toLowerCase()
      );
    }

    if (allOrders.length === 0) {
      bodyEl.innerHTML = `
        <div style="text-align:center; padding:28px 12px; opacity:0.75;">
          <p style="font-size:0.9rem; font-weight:600; margin-bottom:4px;">Belum ada pesanan ditemukan</p>
          <p style="font-size:0.78rem;">Pesanan yang kamu checkout atas nama <strong>${userName}</strong> akan otomatis tampil di sini.</p>
        </div>
      `;
      return;
    }

    bodyEl.innerHTML = allOrders.map((o) => {
      const tgl = new Date(o.created_at).toLocaleDateString("id-ID", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });

      const judulPesanan = (o.file_name || "Pesanan 3D").replace(/\s*\([^)]*\)$/, "").trim();

      const rawStatus = o.status || "Menunggu Konfirmasi";
      let statusLabel = rawStatus;
      let badgeClass = "st-wait";

      if (rawStatus === "Sedang Dicetak" || rawStatus === "Sedang Diproses") {
        statusLabel = "🖨️ Sedang Diproses";
        badgeClass = "st-process";
      } else if (rawStatus === "Dalam Perjalanan") {
        statusLabel = "🚚 Dalam Perjalanan";
        badgeClass = "st-ship";
      } else if (rawStatus === "Selesai" || rawStatus === "Sampai Tujuan") {
        statusLabel = "✅ Sampai Tujuan";
        badgeClass = "st-done";
      } else {
        statusLabel = "⏳ Menunggu Konfirmasi";
      }

      const resi = (o.tracking_number || o.resi || "").trim();

      return `
        <div class="my-order-card">
          <div class="my-order-top">
            <div>
              <div style="font-weight:700; font-size:0.92rem;">${judulPesanan}</div>
              <div style="font-size:0.78rem; opacity:0.72; margin-top:4px;">
                📅 ${tgl}
              </div>
            </div>
            <span class="order-status-badge ${badgeClass}">${statusLabel}</span>
          </div>

          <div class="resi-box">
            <div>
              <span style="opacity:0.65; font-size:0.74rem; display:block;">Nomor Resi Pengiriman:</span>
              <strong style="font-size:0.84rem; letter-spacing:0.03em;">
                ${resi ? resi : "<span style='opacity:0.55; font-weight:500;'>Belum tersedia (menunggu pengiriman)</span>"}
              </strong>
            </div>
            ${
              resi
                ? `<button type="button" class="btn-copy-resi" onclick="copyTrackingNumber('${resi.replace(/'/g, "\\'")}', this)">Salin Resi</button>`
                : ""
            }
          </div>
        </div>
      `;
    }).join("");
  }

  function syncNavbarAccount() {
    const navAuthBtn = document.getElementById("navAuthBtn");
    const activeUser = JSON.parse(localStorage.getItem("afsry_user") || "null");

    if (activeUser && activeUser.name) {
      if (checkoutCustomerName && !checkoutCustomerName.value) {
        checkoutCustomerName.value = activeUser.name;
      }

      if (navAuthBtn) {
        injectProfileDropdownStyles();

        const wrap = document.createElement("div");
        wrap.className = "profile-menu-wrap";
        navAuthBtn.parentNode.insertBefore(wrap, navAuthBtn);
        wrap.appendChild(navAuthBtn);

        navAuthBtn.removeAttribute("href");
        navAuthBtn.removeAttribute("data-id");
        navAuthBtn.removeAttribute("data-en");
        navAuthBtn.classList.add("profile-trigger-btn");
        navAuthBtn.innerHTML = `👤 ${activeUser.name} <span style="font-size:0.7rem; opacity:0.75;">▾</span>`;

        const isAdmin = activeUser.role === "admin";
        const dropdown = document.createElement("div");
        dropdown.className = "profile-dropdown-card";
        dropdown.innerHTML = `
          <div class="profile-dropdown-header">
            <div class="profile-dropdown-name">${activeUser.name}</div>
            <div class="profile-dropdown-email">${activeUser.email || (isAdmin ? "Admin AFSRY 3D" : "Pelanggan")}</div>
          </div>
          ${
            isAdmin
              ? `<a href="/admin.html" class="profile-dropdown-item">🛠️ Ruang Kelola Admin</a>`
              : `<button type="button" class="profile-dropdown-item" id="dropdownMyOrdersBtn">📦 Pesanan &amp; Lacak Resi</button>`
          }
          <div class="profile-dropdown-divider"></div>
          <button type="button" class="profile-dropdown-item profile-dropdown-logout" id="dropdownLogoutBtn">🚪 Logout</button>
        `;
        wrap.appendChild(dropdown);

        navAuthBtn.addEventListener("click", (e) => {
          e.preventDefault();
          e.stopPropagation();
          dropdown.classList.toggle("open");
        });

        document.addEventListener("click", (e) => {
          if (!wrap.contains(e.target)) {
            dropdown.classList.remove("open");
          }
        });

        const myOrdersBtn = dropdown.querySelector("#dropdownMyOrdersBtn");
        if (myOrdersBtn) {
          myOrdersBtn.addEventListener("click", () => {
            dropdown.classList.remove("open");
            openMyOrdersModal(activeUser.name);
          });
        }

        const logoutBtn = dropdown.querySelector("#dropdownLogoutBtn");
        if (logoutBtn) {
          logoutBtn.addEventListener("click", async () => {
            if (typeof supabaseClient !== "undefined" && supabaseClient) {
              await supabaseClient.auth.signOut();
            }
            localStorage.removeItem("afsry_user");
            window.location.href = "/index.html";
          });
        }
      }
    }
  }

  function formatMoney(amountIdr) {
    if (currentCurrency === "USD") {
      const usd = amountIdr / USD_RATE;
      return `$${usd.toFixed(2)}`;
    }
    return "Rp " + Math.round(amountIdr).toLocaleString("id-ID");
  }

  function updateAllPriceDisplays() {
    document.querySelectorAll(".price-display").forEach((el) => {
      const baseIdr = Number(el.dataset.idr || 0);
      const suffix = el.dataset.suffix || "";
      el.textContent = `${formatMoney(baseIdr)} ${suffix}`.trim();
    });

    if (materialSelect) {
      Array.from(materialSelect.options).forEach((opt) => {
        const mat = opt.value;
        const rate = MATERIAL_PRICES_IDR[mat];
        if (rate) {
          opt.textContent = `${mat} — ${formatMoney(rate)}/g`;
        }
      });
    }

    updateModalEstimate();
    renderCart();
  }

  function updateModalEstimate() {
    if (!materialSelect || !sizePreset || !orderQty) return;
    const mat = materialSelect.value;
    const weightPerUnit = Number(sizePreset.value);
    const qty = Math.max(1, Number(orderQty.value) || 1);
    const totalWeight = weightPerUnit * qty;
    const totalIdr = totalWeight * (MATERIAL_PRICES_IDR[mat] || 1500);

    if (estWeightText) estWeightText.textContent = `${totalWeight} gram`;
    if (estPriceText) estPriceText.textContent = formatMoney(totalIdr);
  }

  function saveCart() {
    localStorage.setItem("afsry_cart", JSON.stringify(cart));
    renderCart();
  }

  function renderCart() {
    const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
    if (cartBadge) cartBadge.textContent = totalItems;

    if (!cartItemsContainer || !cartTotalPrice) return;

    if (cart.length === 0) {
      cartItemsContainer.innerHTML = `<p class="cart-empty">Keranjang masih kosong.<br/>Pilih material di katalog untuk mulai memesan.</p>`;
      cartTotalPrice.textContent = formatMoney(0);
      return;
    }

    let grandTotalIdr = 0;
    cartItemsContainer.innerHTML = cart
      .map((item, idx) => {
        const itemTotalIdr = item.unitPriceIdr * item.qty;
        grandTotalIdr += itemTotalIdr;
        return `
          <div class="cart-item">
            <div class="cart-item-info">
              <h4>${item.modelName} (${item.material})</h4>
              <div class="cart-item-meta">
                Ukuran: ~${item.weightPerUnit}g/pcs ${item.fileName ? `• File: ${item.fileName}` : ""}
                ${item.note ? `<br/>Catatan: ${item.note}` : ""}
              </div>
              <div class="cart-item-price">${formatMoney(itemTotalIdr)}</div>
            </div>
            <div class="cart-item-controls">
              <button class="qty-btn" data-action="dec" data-index="${idx}" type="button">-</button>
              <span>${item.qty}</span>
              <button class="qty-btn" data-action="inc" data-index="${idx}" type="button">+</button>
              <button class="remove-item-btn" data-action="del" data-index="${idx}" type="button">Hapus</button>
            </div>
          </div>
        `;
      })
      .join("");

    cartTotalPrice.textContent = formatMoney(grandTotalIdr);
  }

  // Event ganti mata uang
  if (currencySelect) {
    currencySelect.value = currentCurrency;
    currencySelect.addEventListener("change", (e) => {
      currentCurrency = e.target.value;
      localStorage.setItem("afsry_currency", currentCurrency);
      updateAllPriceDisplays();
    });
  }

  // Buka / tutup modal order dari kartu produk (WAJIB LOGIN)
  document.querySelectorAll(".open-order-modal").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (!window.requireAfsryLogin("menambahkan produk ke keranjang")) return;

      const mat = btn.dataset.material;
      if (materialSelect && mat) materialSelect.value = mat;
      updateModalEstimate();
      if (orderModal) orderModal.classList.add("open");
    });
  });

  if (closeOrderModal && orderModal) {
    closeOrderModal.addEventListener("click", () =>
      orderModal.classList.remove("open")
    );
  }

  if (materialSelect) materialSelect.addEventListener("change", updateModalEstimate);
  if (sizePreset) sizePreset.addEventListener("change", updateModalEstimate);
  if (orderQty) orderQty.addEventListener("input", updateModalEstimate);

  // Submit form ke keranjang (WAJIB LOGIN)
  if (addToCartForm) {
    addToCartForm.addEventListener("submit", (e) => {
      e.preventDefault();
      if (!window.requireAfsryLogin("memasukkan pesanan ke keranjang")) return;

      const modelName = document.getElementById("modelNameInput").value.trim();
      const fileInput = document.getElementById("modelFileInput");
      const fileName =
        fileInput && fileInput.files.length > 0 ? fileInput.files[0].name : "";
      const material = materialSelect.value;
      const weightPerUnit = Number(sizePreset.value);
      const qty = Math.max(1, Number(orderQty.value) || 1);
      const note = document.getElementById("itemNoteInput").value.trim();
      const unitPriceIdr = weightPerUnit * (MATERIAL_PRICES_IDR[material] || 1500);

      cart.push({
        modelName,
        fileName,
        material,
        weightPerUnit,
        qty,
        note,
        unitPriceIdr,
      });

      saveCart();
      addToCartForm.reset();
      orderModal.classList.remove("open");
      if (cartBackdrop) cartBackdrop.classList.add("open");
    });
  }

  // Buka / tutup drawer keranjang (WAJIB LOGIN)
  if (openCartBtn && cartBackdrop) {
    openCartBtn.addEventListener("click", () => {
      if (!window.requireAfsryLogin("membuka keranjang belanja")) return;
      cartBackdrop.classList.add("open");
    });
  }
  if (closeCartBtn && cartBackdrop) {
    closeCartBtn.addEventListener("click", () =>
      cartBackdrop.classList.remove("open")
    );
  }

  // Ubah qty / hapus item di keranjang
  if (cartItemsContainer) {
    cartItemsContainer.addEventListener("click", (e) => {
      const btn = e.target.closest("button");
      if (!btn) return;
      const idx = Number(btn.dataset.index);
      const action = btn.dataset.action;

      if (action === "inc") {
        cart[idx].qty += 1;
      } else if (action === "dec") {
        if (cart[idx].qty > 1) cart[idx].qty -= 1;
        else cart.splice(idx, 1);
      } else if (action === "del") {
        cart.splice(idx, 1);
      }
      saveCart();
    });
  }

  // Checkout ke WhatsApp + Simpan Otomatis ke Data Admin (WAJIB LOGIN)
  if (checkoutWaBtn) {
    checkoutWaBtn.addEventListener("click", async () => {
      if (!window.requireAfsryLogin("melakukan checkout pesanan")) return;

      if (cart.length === 0) {
        alert("Keranjang belanja masih kosong!");
        return;
      }
      const customerName = checkoutCustomerName
        ? checkoutCustomerName.value.trim()
        : "";
      if (!customerName) {
        alert("Silakan isi Nama Pemesan terlebih dahulu.");
        if (checkoutCustomerName) checkoutCustomerName.focus();
        return;
      }

      const nowIso = new Date().toISOString();
      const newOrderRecords = cart.map((item, idx) => ({
        id: `${Date.now()}-${idx}`,
        created_at: nowIso,
        customer_name: customerName,
        file_name: item.fileName
          ? `${item.modelName} (${item.fileName})`
          : item.modelName,
        file_url: "",
        material: `${item.material} (~${item.weightPerUnit}g)`,
        qty: item.qty,
        est_price: item.unitPriceIdr * item.qty,
        notes: item.note || "-",
        status: "Menunggu Konfirmasi",
        tracking_number: "",
      }));

      if (typeof supabaseClient !== "undefined" && supabaseClient) {
        const supabasePayload = newOrderRecords.map(({ id, ...rest }) => rest);
        const { error } = await supabaseClient
          .from("orders")
          .insert(supabasePayload);
        if (error) {
          console.warn("Supabase insert info:", error.message);
        }
      }

      const existingOrders = JSON.parse(
        localStorage.getItem("afsry_orders") || "[]"
      );
      localStorage.setItem(
        "afsry_orders",
        JSON.stringify([...newOrderRecords, ...existingOrders])
      );

      let totalIdr = 0;
      const lines = cart.map((item, i) => {
        const sub = item.unitPriceIdr * item.qty;
        totalIdr += sub;
        const fileInfo = item.fileName ? ` | File: ${item.fileName}` : "";
        const noteInfo = item.note ? ` [${item.note}]` : "";
        return `${i + 1}. ${item.modelName} (${item.material}) - ${item.qty} pcs (~${item.weightPerUnit * item.qty}g) = ${formatMoney(sub)}${fileInfo}${noteInfo}`;
      });

      const msg = `Halo AFSRY 3D! Saya ingin memesan cetak 3D:\n\nNama: ${customerName}\nMata Uang: ${currentCurrency}\n\nDaftar Pesanan:\n${lines.join("\n")}\n\nTotal Estimasi: ${formatMoney(totalIdr)}`;

      cart = [];
      saveCart();
      if (cartBackdrop) cartBackdrop.classList.remove("open");

      window.open(
        `https://wa.me/6285654258588?text=${encodeURIComponent(msg)}`,
        "_blank"
      );
    });
  }

  syncNavbarAccount();
  updateAllPriceDisplays();
});