(() => {
  const MATERIAL_PRICES_IDR = {
    PLA: 1500,
    PETG: 2000,
    ABS: 2200,
    Resin: 3500,
  };

  const USD_RATE = 16000;
  const ADMIN_WA_NUMBER = "6285654258588";

  const storage = {
    get(key, fallback) {
      try {
        const raw = localStorage.getItem(key);
        return raw ? JSON.parse(raw) : fallback;
      } catch {
        return fallback;
      }
    },
    set(key, value) {
      localStorage.setItem(key, JSON.stringify(value));
    },
  };

  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function showLoginPromptModal(actionLabel = "melakukan pemesanan") {
    let backdrop = document.getElementById("afsryAuthPromptBackdrop");

    if (!backdrop) {
      backdrop = document.createElement("div");
      backdrop.id = "afsryAuthPromptBackdrop";
      backdrop.className = "afsry-auth-backdrop";
      backdrop.innerHTML = `
        <div class="afsry-auth-card" role="dialog" aria-modal="true">
          <div class="afsry-auth-icon-wrap">
            <iconify-icon icon="mdi:lock-outline" width="28"></iconify-icon>
          </div>
          <h3 class="afsry-auth-title">Login Diperlukan</h3>
          <p class="afsry-auth-desc" id="afsryAuthPromptText"></p>
          <div class="afsry-auth-actions">
            <button type="button" class="afsry-auth-btn-cancel" id="afsryAuthCancelBtn">Nanti Dulu</button>
            <a href="/login" class="afsry-auth-btn-go">Login Sekarang &rarr;</a>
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
      descEl.innerHTML = `Kamu perlu masuk ke akun <strong>AFSRY 3D</strong> terlebih dahulu untuk <strong>${escapeHtml(actionLabel)}</strong>.`;
    }

    requestAnimationFrame(() => backdrop.classList.add("open"));
  }

  window.requireAfsryLogin = (actionLabel = "melakukan pemesanan") => {
    const activeUser = storage.get("afsry_user", null);
    if (!activeUser?.name) {
      showLoginPromptModal(actionLabel);
      return false;
    }
    return true;
  };

  window.copyTrackingNumber = (resi, btnEl) => {
    if (!resi) return;
    navigator.clipboard.writeText(resi).then(() => {
      const originalText = btnEl.textContent;
      btnEl.textContent = "Tersalin";
      setTimeout(() => {
        btnEl.textContent = originalText;
      }, 1800);
    });
  };

  document.addEventListener("DOMContentLoaded", () => {
    let currentCurrency = localStorage.getItem("afsry_currency") || "IDR";
    let cart = storage.get("afsry_cart", []);

    const dom = {
      currencySelect: document.getElementById("currencySelect"),
      cartBadge: document.getElementById("cartBadge"),
      cartBackdrop: document.getElementById("cartBackdrop"),
      openCartBtn: document.getElementById("openCartBtn"),
      closeCartBtn: document.getElementById("closeCartBtn"),
      cartItemsContainer: document.getElementById("cartItemsContainer"),
      cartTotalPrice: document.getElementById("cartTotalPrice"),
      checkoutWaBtn: document.getElementById("checkoutWaBtn"),
      checkoutCustomerName: document.getElementById("checkoutCustomerName"),
      orderModal: document.getElementById("orderModal"),
      closeOrderModal: document.getElementById("closeOrderModal"),
      addToCartForm: document.getElementById("addToCartForm"),
      materialSelect: document.getElementById("materialSelect"),
      sizePreset: document.getElementById("sizePreset"),
      orderQty: document.getElementById("orderQty"),
      estWeightText: document.getElementById("estWeightText"),
      estPriceText: document.getElementById("estPriceText"),
    };

    const formatMoney = (amountIdr) => {
      if (currentCurrency === "USD") {
        return `$${(amountIdr / USD_RATE).toFixed(2)}`;
      }
      return `Rp ${Math.round(amountIdr).toLocaleString("id-ID")}`;
    };

    const saveCart = () => {
      storage.set("afsry_cart", cart);
      renderCart();
    };

    const updateModalEstimate = () => {
      if (!dom.materialSelect || !dom.sizePreset || !dom.orderQty) return;
      const mat = dom.materialSelect.value;
      const weightPerUnit = Number(dom.sizePreset.value);
      const qty = Math.max(1, Number(dom.orderQty.value) || 1);
      const totalWeight = weightPerUnit * qty;
      const totalIdr = totalWeight * (MATERIAL_PRICES_IDR[mat] || 1500);

      if (dom.estWeightText) dom.estWeightText.textContent = `${totalWeight} gram`;
      if (dom.estPriceText) dom.estPriceText.textContent = formatMoney(totalIdr);
    };

    const renderCart = () => {
      const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
      if (dom.cartBadge) dom.cartBadge.textContent = totalItems;
      if (!dom.cartItemsContainer || !dom.cartTotalPrice) return;

      if (cart.length === 0) {
        dom.cartItemsContainer.innerHTML = `
          <p class="cart-empty">
            Keranjang masih kosong.<br/>Pilih material di katalog untuk mulai memesan.
          </p>
        `;
        dom.cartTotalPrice.textContent = formatMoney(0);
        return;
      }

      let grandTotalIdr = 0;
      dom.cartItemsContainer.innerHTML = cart
        .map((item, idx) => {
          const itemTotalIdr = item.unitPriceIdr * item.qty;
          grandTotalIdr += itemTotalIdr;

          return `
            <div class="cart-item">
              <div class="cart-item-info">
                <h4>${escapeHtml(item.modelName)} (${escapeHtml(item.material)})</h4>
                <div class="cart-item-meta">
                  Ukuran: ~${item.weightPerUnit}g/pcs
                  ${item.fileName ? ` &bull; File: ${escapeHtml(item.fileName)}` : ""}
                  ${item.note ? `<br/>Catatan: ${escapeHtml(item.note)}` : ""}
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

      dom.cartTotalPrice.textContent = formatMoney(grandTotalIdr);
    };

    const updateAllPriceDisplays = () => {
      document.querySelectorAll(".price-display").forEach((el) => {
        const baseIdr = Number(el.dataset.idr || 0);
        const suffix = el.dataset.suffix || "";
        el.textContent = `${formatMoney(baseIdr)} ${suffix}`.trim();
      });

      if (dom.materialSelect) {
        Array.from(dom.materialSelect.options).forEach((opt) => {
          const rate = MATERIAL_PRICES_IDR[opt.value];
          if (rate) opt.textContent = `${opt.value} — ${formatMoney(rate)}/g`;
        });
      }

      updateModalEstimate();
      renderCart();
    };

    const getStatusMeta = (rawStatus = "Menunggu Konfirmasi") => {
      if (rawStatus === "Sedang Dicetak" || rawStatus === "Sedang Diproses") {
        return { label: "Sedang Diproses", cls: "st-process", icon: "mdi:printer-3d" };
      }
      if (rawStatus === "Dalam Perjalanan") {
        return { label: "Dalam Perjalanan", cls: "st-ship", icon: "mdi:truck-delivery-outline" };
      }
      if (rawStatus === "Selesai" || rawStatus === "Sampai Tujuan") {
        return { label: "Sampai Tujuan", cls: "st-done", icon: "mdi:check-circle-outline" };
      }
      return { label: "Menunggu Konfirmasi", cls: "st-wait", icon: "mdi:clock-outline" };
    };

    const renderCustomerOrdersList = async (userName) => {
      const bodyEl = document.getElementById("myOrdersModalBody");
      if (!bodyEl) return;

      bodyEl.innerHTML = `<p class="modal-loading-text">Memuat data pesanan...</p>`;

      let allOrders = [];
      if (typeof supabaseClient !== "undefined" && supabaseClient) {
        const { data, error } = await supabaseClient
          .from("orders")
          .select("*")
          .ilike("customer_name", userName)
          .order("created_at", { ascending: false });

        if (!error && data) {
          allOrders = data;
        }
      }

      if (allOrders.length === 0) {
        const localOrders = storage.get("afsry_orders", []);
        allOrders = localOrders.filter(
          (o) => (o.customer_name || "").trim().toLowerCase() === userName.trim().toLowerCase()
        );
      }

      if (allOrders.length === 0) {
        bodyEl.innerHTML = `
          <div class="orders-empty-state">
            <p class="orders-empty-title">Belum ada pesanan ditemukan</p>
            <p class="orders-empty-desc">
              Pesanan yang kamu checkout atas nama <strong>${escapeHtml(userName)}</strong> akan otomatis tampil di sini.
            </p>
          </div>
        `;
        return;
      }

      bodyEl.innerHTML = allOrders
        .map((order) => {
          const tgl = new Date(order.created_at).toLocaleDateString("id-ID", {
            day: "2-digit",
            month: "short",
            year: "numeric",
          });
          const title = (order.file_name || "Pesanan 3D").replace(/\s*\([^)]*\)$/, "").trim();
          const status = getStatusMeta(order.status);
          const resi = (order.tracking_number || order.resi || "").trim();

          return `
            <div class="my-order-card">
              <div class="my-order-top">
                <div>
                  <div class="my-order-title">${escapeHtml(title)}</div>
                  <div class="my-order-date">
                    <iconify-icon icon="mdi:calendar-blank-outline" width="14"></iconify-icon>
                    <span>${tgl}</span>
                  </div>
                </div>
                <span class="order-status-badge ${status.cls}">
                  <iconify-icon icon="${status.icon}" width="14"></iconify-icon>
                  <span>${status.label}</span>
                </span>
              </div>

              <div class="resi-box">
                <div>
                  <span class="resi-label">Nomor Resi Pengiriman:</span>
                  <strong class="resi-value">
                    ${
                      resi
                        ? escapeHtml(resi)
                        : `<span class="resi-pending">Belum tersedia (menunggu pengiriman)</span>`
                    }
                  </strong>
                </div>
                ${
                  resi
                    ? `<button type="button" class="btn-copy-resi" onclick="copyTrackingNumber('${escapeHtml(resi)}', this)">Salin Resi</button>`
                    : ""
                }
              </div>
            </div>
          `;
        })
        .join("");
    };

    const openMyOrdersModal = async (userName) => {
      let backdrop = document.getElementById("myOrdersModalBackdrop");

      if (!backdrop) {
        backdrop = document.createElement("div");
        backdrop.id = "myOrdersModalBackdrop";
        backdrop.className = "my-orders-backdrop";
        backdrop.innerHTML = `
          <div class="my-orders-modal">
            <div class="my-orders-header">
              <div>
                <h3 class="my-orders-heading">
                  <iconify-icon icon="mdi:package-variant-closed" width="20"></iconify-icon>
                  <span>Pesanan &amp; Lacak Resi</span>
                </h3>
                <p class="my-orders-sub">Pantau status pengerjaan &amp; pengiriman model 3D kamu</p>
              </div>
              <div class="my-orders-actions">
                <button id="refreshCustomerOrdersModalBtn" class="btn-outline btn-refresh-orders" type="button">
                  <iconify-icon icon="mdi:refresh" width="15"></iconify-icon>
                  <span>Refresh</span>
                </button>
                <button id="closeMyOrdersModalBtn" class="close-modal" type="button" aria-label="Tutup">
                  <iconify-icon icon="mdi:close"></iconify-icon>
                </button>
              </div>
            </div>
            <div id="myOrdersModalBody"></div>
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
    };

    const syncNavbarAccount = () => {
      const navAuthBtn = document.getElementById("navAuthBtn");
      const activeUser = storage.get("afsry_user", null);
      if (!activeUser?.name) return;

      if (dom.checkoutCustomerName && !dom.checkoutCustomerName.value) {
        dom.checkoutCustomerName.value = activeUser.name;
      }

      if (!navAuthBtn) return;

      const wrap = document.createElement("div");
      wrap.className = "profile-menu-wrap";
      navAuthBtn.parentNode.insertBefore(wrap, navAuthBtn);
      wrap.appendChild(navAuthBtn);

      navAuthBtn.removeAttribute("href");
      navAuthBtn.removeAttribute("data-id");
      navAuthBtn.removeAttribute("data-en");
      navAuthBtn.classList.add("profile-trigger-btn");
      navAuthBtn.innerHTML = `
        <iconify-icon icon="mdi:account-circle-outline" width="18"></iconify-icon>
        <span>${escapeHtml(activeUser.name)}</span>
        <iconify-icon icon="mdi:chevron-down" width="16"></iconify-icon>
      `;

      const isAdmin = activeUser.role === "admin";
      const dropdown = document.createElement("div");
      dropdown.className = "profile-dropdown-card";
      dropdown.innerHTML = `
        <div class="profile-dropdown-header">
          <div class="profile-dropdown-name">${escapeHtml(activeUser.name)}</div>
          <div class="profile-dropdown-email">${escapeHtml(activeUser.email || (isAdmin ? "Admin AFSRY 3D" : "Pelanggan"))}</div>
        </div>
        ${
          isAdmin
            ? `<a href="/admin" class="profile-dropdown-item">
                <iconify-icon icon="mdi:shield-account-outline" width="17"></iconify-icon>
                <span>Ruang Kelola Admin</span>
              </a>`
            : `<button type="button" class="profile-dropdown-item" id="dropdownMyOrdersBtn">
                <iconify-icon icon="mdi:package-variant-closed" width="17"></iconify-icon>
                <span>Pesanan &amp; Lacak Resi</span>
              </button>`
        }
        <div class="profile-dropdown-divider"></div>
        <button type="button" class="profile-dropdown-item profile-dropdown-logout" id="dropdownLogoutBtn">
          <iconify-icon icon="mdi:logout" width="17"></iconify-icon>
          <span>Logout</span>
        </button>
      `;
      wrap.appendChild(dropdown);

      navAuthBtn.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        dropdown.classList.toggle("open");
      });

      document.addEventListener("click", (e) => {
        if (!wrap.contains(e.target)) dropdown.classList.remove("open");
      });

      dropdown.querySelector("#dropdownMyOrdersBtn")?.addEventListener("click", () => {
        dropdown.classList.remove("open");
        openMyOrdersModal(activeUser.name);
      });

      dropdown.querySelector("#dropdownLogoutBtn")?.addEventListener("click", async () => {
        if (typeof supabaseClient !== "undefined" && supabaseClient) {
          await supabaseClient.auth.signOut();
        }
        localStorage.removeItem("afsry_user");
        window.location.href = "/index";
      });
    };

    // Event Listeners
    if (dom.currencySelect) {
      dom.currencySelect.value = currentCurrency;
      dom.currencySelect.addEventListener("change", (e) => {
        currentCurrency = e.target.value;
        localStorage.setItem("afsry_currency", currentCurrency);
        updateAllPriceDisplays();
      });
    }

    document.querySelectorAll(".open-order-modal").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (!window.requireAfsryLogin("menambahkan produk ke keranjang")) return;
        if (dom.materialSelect && btn.dataset.material) {
          dom.materialSelect.value = btn.dataset.material;
        }
        updateModalEstimate();
        dom.orderModal?.classList.add("open");
      });
    });

    dom.closeOrderModal?.addEventListener("click", () => {
      dom.orderModal?.classList.remove("open");
    });

    dom.materialSelect?.addEventListener("change", updateModalEstimate);
    dom.sizePreset?.addEventListener("change", updateModalEstimate);
    dom.orderQty?.addEventListener("input", updateModalEstimate);

    dom.addToCartForm?.addEventListener("submit", (e) => {
      e.preventDefault();
      if (!window.requireAfsryLogin("memasukkan pesanan ke keranjang")) return;

      const modelName = document.getElementById("modelNameInput").value.trim();
      const fileInput = document.getElementById("modelFileInput");
      const fileName = fileInput?.files.length > 0 ? fileInput.files[0].name : "";
      const material = dom.materialSelect.value;
      const weightPerUnit = Number(dom.sizePreset.value);
      const qty = Math.max(1, Number(dom.orderQty.value) || 1);
      const note = document.getElementById("itemNoteInput").value.trim();
      const unitPriceIdr = weightPerUnit * (MATERIAL_PRICES_IDR[material] || 1500);

      cart.push({ modelName, fileName, material, weightPerUnit, qty, note, unitPriceIdr });
      saveCart();

      dom.addToCartForm.reset();
      dom.orderModal?.classList.remove("open");
      dom.cartBackdrop?.classList.add("open");
    });

    dom.openCartBtn?.addEventListener("click", () => {
      if (!window.requireAfsryLogin("membuka keranjang belanja")) return;
      dom.cartBackdrop?.classList.add("open");
    });

    dom.closeCartBtn?.addEventListener("click", () => {
      dom.cartBackdrop?.classList.remove("open");
    });

    dom.cartItemsContainer?.addEventListener("click", (e) => {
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

    dom.checkoutWaBtn?.addEventListener("click", async () => {
      if (!window.requireAfsryLogin("melakukan checkout pesanan")) return;

      if (cart.length === 0) {
        alert("Keranjang belanja masih kosong!");
        return;
      }

      const customerName = dom.checkoutCustomerName?.value.trim() || "";
      if (!customerName) {
        alert("Silakan isi Nama Pemesan terlebih dahulu.");
        dom.checkoutCustomerName?.focus();
        return;
      }

      const nowIso = new Date().toISOString();
      const newOrderRecords = cart.map((item, idx) => ({
        id: `${Date.now()}-${idx}`,
        created_at: nowIso,
        customer_name: customerName,
        file_name: item.fileName ? `${item.modelName} (${item.fileName})` : item.modelName,
        file_url: "",
        material: `${item.material} (~${item.weightPerUnit}g)`,
        qty: item.qty,
        est_price: item.unitPriceIdr * item.qty,
        notes: item.note || "-",
        status: "Menunggu Konfirmasi",
        tracking_number: "",
      }));

      if (typeof supabaseClient !== "undefined" && supabaseClient) {
        const payload = newOrderRecords.map(({ id, ...rest }) => rest);
        const { error } = await supabaseClient.from("orders").insert(payload);
        if (error) console.warn("Supabase insert info:", error.message);
      }

      const existingOrders = storage.get("afsry_orders", []);
      storage.set("afsry_orders", [...newOrderRecords, ...existingOrders]);

      let totalIdr = 0;
      const lines = cart.map((item, i) => {
        const sub = item.unitPriceIdr * item.qty;
        totalIdr += sub;
        const fileInfo = item.fileName ? ` | File: ${item.fileName}` : "";
        const noteInfo = item.note ? ` [${item.note}]` : "";
        return `${i + 1}. ${item.modelName} (${item.material}) - ${item.qty} pcs (~${item.weightPerUnit * item.qty}g) = ${formatMoney(sub)}${fileInfo}${noteInfo}`;
      });

      const msg = [
        "Halo AFSRY 3D! Saya ingin memesan cetak 3D:",
        "",
        `Nama: ${customerName}`,
        `Mata Uang: ${currentCurrency}`,
        "",
        "Daftar Pesanan:",
        ...lines,
        "",
        `Total Estimasi: ${formatMoney(totalIdr)}`,
      ].join("\n");

      cart = [];
      saveCart();
      dom.cartBackdrop?.classList.remove("open");

      window.open(`https://wa.me/${ADMIN_WA_NUMBER}?text=${encodeURIComponent(msg)}`, "_blank");
    });

    syncNavbarAccount();
    updateAllPriceDisplays();
  });
})();