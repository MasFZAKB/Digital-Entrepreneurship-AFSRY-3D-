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

  // Checkout ke WhatsApp
  if (checkoutWaBtn) {
    checkoutWaBtn.addEventListener("click", () => {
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

      let totalIdr = 0;
      const lines = cart.map((item, i) => {
        const sub = item.unitPriceIdr * item.qty;
        totalIdr += sub;
        return `${i + 1}. ${item.modelName} (${item.material}) - ${item.qty} pcs (~${item.weightPerUnit * item.qty}g) = ${formatMoney(sub)}${item.note ? ` [${item.note}]` : ""}`;
      });

      const msg = `Halo AFSRY 3D! Saya ingin memesan cetak 3D:\n\nNama: ${customerName}\nMata Uang: ${currentCurrency}\n\nDaftar Pesanan:\n${lines.join("\n")}\n\nTotal Estimasi: ${formatMoney(totalIdr)}`;
      window.open(
        `https://wa.me/6285654258588?text=${encodeURIComponent(msg)}`,
        "_blank"
      );
    });
  }

  updateAllPriceDisplays();
});