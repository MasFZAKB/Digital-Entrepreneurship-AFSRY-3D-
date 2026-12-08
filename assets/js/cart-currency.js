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

  const currencySelect = document.getElementById("currencySelect");
  const cartBadge = document.getElementById("cartBadge");
  const cartBackdrop = document.getElementById("cartBackdrop");
  const openCartBtn = document.getElementById("openCartBtn");
  const closeCartBtn = document.getElementById("closeCartBtn");
  const cartItemsContainer = document.getElementById("cartItemsContainer");
  const cartTotalPrice = document.getElementById("cartTotalPrice");
  const checkoutWaBtn = document.getElementById("checkoutWaBtn");
  const checkoutCustomerName = document.getElementById("checkoutCustomerName");

  // Modal Tambah ke Keranjang (khusus halaman produk)
  const orderModal = document.getElementById("orderModal");
  const closeOrderModal = document.getElementById("closeOrderModal");
  const addToCartForm = document.getElementById("addToCartForm");
  const materialSelect = document.getElementById("materialSelect");
  const sizePreset = document.getElementById("sizePreset");
  const orderQty = document.getElementById("orderQty");
  const estWeightText = document.getElementById("estWeightText");
  const estPriceText = document.getElementById("estPriceText");

  // =========================================================
  // DROPDOWN PROFIL & MODAL CEK STATUS PESANAN PEMBELI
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

      /* Modal Cek Status Pesanan */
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
        max-width: 520px;
        max-height: 82vh;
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
        border-radius: 14px;
        padding: 14px;
        margin-bottom: 10px;
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        gap: 12px;
      }
      .order-status-badge {
        padding: 4px 10px;
        border-radius: 999px;
        font-size: 0.72rem;
        font-weight: 700;
        white-space: nowrap;
      }
      .st-wait { background: #fef3c7; color: #92400e; }
      .st-print { background: #dbeafe; color: #1e40af; }
      .st-done { background: #dcfce7; color: #166534; }
    `;
    document.head.appendChild(style);
  }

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
              <h3 style="margin:0; font-size:1.1rem;">📦 Pesanan Saya</h3>
              <p style="margin:2px 0 0; font-size:0.78rem; opacity:0.7;">Pantau status pengerjaan model 3D kamu</p>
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
      if (!error && data) allOrders = data;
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
      const statusText = o.status || "Menunggu Konfirmasi";
      let badgeClass = "st-wait";
      if (statusText === "Sedang Dicetak") badgeClass = "st-print";
      if (statusText === "Selesai") badgeClass = "st-done";

      return `
        <div class="my-order-card">
          <div>
            <div style="font-weight:700; font-size:0.9rem;">${o.file_name}</div>
            <div style="font-size:0.78rem; opacity:0.72; margin-top:3px;">
              ${tgl} • ${o.material} (${o.qty || 1} pcs) • Rp ${Number(o.est_price || 0).toLocaleString("id-ID")}
            </div>
            ${o.notes && o.notes !== "-" ? `<div style="font-size:0.75rem; opacity:0.65; margin-top:3px;">Catatan: ${o.notes}</div>` : ""}
          </div>
          <span class="order-status-badge ${badgeClass}">${statusText}</span>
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

        // Bungkus tombol profil ke dalam container dropdown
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
              : `<button type="button" class="profile-dropdown-item" id="dropdownMyOrdersBtn">📦 Pesanan Saya</button>`
          }
          <div class="profile-dropdown-divider"></div>
          <button type="button" class="profile-dropdown-item profile-dropdown-logout" id="dropdownLogoutBtn">🚪 Logout</button>
        `;
        wrap.appendChild(dropdown);

        // Buka / tutup dropdown saat tombol profil diklik
        navAuthBtn.addEventListener("click", (e) => {
          e.preventDefault();
          e.stopPropagation();
          dropdown.classList.toggle("open");
        });

        // Tutup dropdown jika klik di luar area menu
        document.addEventListener("click", (e) => {
          if (!wrap.contains(e.target)) {
            dropdown.classList.remove("open");
          }
        });

        // Aksi menu "Pesanan Saya"
        const myOrdersBtn = dropdown.querySelector("#dropdownMyOrdersBtn");
        if (myOrdersBtn) {
          myOrdersBtn.addEventListener("click", () => {
            dropdown.classList.remove("open");
            openMyOrdersModal(activeUser.name);
          });
        }

        // Aksi menu paling bawah: "Logout"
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

  // Buka / tutup modal order dari kartu produk
  document.querySelectorAll(".open-order-modal").forEach((btn) => {
    btn.addEventListener("click", () => {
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

  // Submit form ke keranjang
  if (addToCartForm) {
    addToCartForm.addEventListener("submit", (e) => {
      e.preventDefault();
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

  // Buka / tutup drawer keranjang
  if (openCartBtn && cartBackdrop) {
    openCartBtn.addEventListener("click", () =>
      cartBackdrop.classList.add("open")
    );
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

  // Checkout ke WhatsApp + Simpan Otomatis ke Data Admin
  if (checkoutWaBtn) {
    checkoutWaBtn.addEventListener("click", async () => {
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
      }));

      // 1. Simpan ke Supabase (jika aktif)
      if (typeof supabaseClient !== "undefined" && supabaseClient) {
        const supabasePayload = newOrderRecords.map(({ id, ...rest }) => rest);
        const { error } = await supabaseClient
          .from("orders")
          .insert(supabasePayload);
        if (error) {
          console.warn("Supabase insert info:", error.message);
        }
      }

      // 2. Simpan ke localStorage ("afsry_orders") agar terbaca di admin.html & modal Pesanan Saya
      const existingOrders = JSON.parse(
        localStorage.getItem("afsry_orders") || "[]"
      );
      localStorage.setItem(
        "afsry_orders",
        JSON.stringify([...newOrderRecords, ...existingOrders])
      );

      // 3. Susun pesan & buka WhatsApp
      let totalIdr = 0;
      const lines = cart.map((item, i) => {
        const sub = item.unitPriceIdr * item.qty;
        totalIdr += sub;
        const fileInfo = item.fileName ? ` | File: ${item.fileName}` : "";
        const noteInfo = item.note ? ` [${item.note}]` : "";
        return `${i + 1}. ${item.modelName} (${item.material}) - ${item.qty} pcs (~${item.weightPerUnit * item.qty}g) = ${formatMoney(sub)}${fileInfo}${noteInfo}`;
      });

      const msg = `Halo AFSRY 3D! Saya ingin memesan cetak 3D:\n\nNama: ${customerName}\nMata Uang: ${currentCurrency}\n\nDaftar Pesanan:\n${lines.join("\n")}\n\nTotal Estimasi: ${formatMoney(totalIdr)}`;

      // Kosongkan keranjang setelah checkout tercatat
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