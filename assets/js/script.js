// ============================================================
// KONFIGURASI SUPABASE & WHATSAPP
// ============================================================
const SUPABASE_URL = "https://xoyjkpkxmnxamvfhupes.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InhveWprcGt4bW54YW12Zmh1cGVzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTY3MzIxNDIsImV4cCI6MjExMjMwODE0Mn0.jZZzGFpsYEjZKqoyIae8EY7dwntffsqMMPvivqSB_c0";
const NOMOR_WA_ADMIN = "6285654258588";

const HARGA_MATERIAL = {
  PLA: 1500,
  PETG: 2000,
  ABS: 2200,
  Resin: 3500,
};

let supabaseClient = null;
if (
  window.supabase &&
  SUPABASE_URL.startsWith("https://") &&
  !SUPABASE_URL.includes("ISI_PROJECT_ID")
) {
  supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
}

function formatRupiah(num) {
  return "Rp " + Number(num || 0).toLocaleString("id-ID");
}

document.addEventListener("DOMContentLoaded", () => {
  // 1. AMBIL DATA USER AKTIF
  const currentUser = JSON.parse(localStorage.getItem("afsry_user") || "null");

  // 2. NAVIGASI TAB & FILTER GALERI
  const navLinks = document.querySelectorAll(".nav-link");
  const sections = document.querySelectorAll(".tab-section");

  function switchTab(tabName) {
    navLinks.forEach((btn) =>
      btn.classList.toggle("active", btn.dataset.tab === tabName)
    );
    sections.forEach((sec) =>
      sec.classList.toggle("active", sec.id === `tab-${tabName}`)
    );
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  navLinks.forEach((btn) => {
    btn.addEventListener("click", () => {
      if (btn.dataset.tab) switchTab(btn.dataset.tab);
    });
  });

  document.querySelectorAll("[data-switch-tab]").forEach((btn) => {
    btn.addEventListener("click", () => switchTab(btn.dataset.switchTab));
  });

  const filterBtns = document.querySelectorAll(".filter-btn");
  const galleryCards = document.querySelectorAll(".gallery-card");

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      filterBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      const category = btn.dataset.filter;
      galleryCards.forEach((card) => {
        card.style.display =
          category === "all" || card.dataset.category === category
            ? "block"
            : "none";
      });
    });
  });

  // 3. MODAL UPLOAD, KALKULATOR HARGA & DATABASE + WA REDIRECT
  const modal = document.getElementById("uploadModal");
  const closeModal = document.getElementById("closeModal");
  const materialSelect = document.getElementById("materialSelect");
  const sizePreset = document.getElementById("sizePreset");
  const orderQty = document.getElementById("orderQty");
  const estWeightText = document.getElementById("estWeightText");
  const estPriceText = document.getElementById("estPriceText");
  const uploadForm = document.getElementById("uploadForm");
  const customerNameInput = document.getElementById("customerName");

  if (customerNameInput && currentUser) {
    customerNameInput.value = currentUser.name;
  }

  function updateEstimate() {
    if (!materialSelect || !estPriceText) return;
    const mat = materialSelect.value;
    const rate = HARGA_MATERIAL[mat] || 1500;
    const baseGram = sizePreset ? parseInt(sizePreset.value, 10) : 65;
    const qty = orderQty ? Math.max(1, parseInt(orderQty.value, 10) || 1) : 1;
    const totalGram = baseGram * qty;
    const totalHarga = totalGram * rate;

    if (estWeightText) estWeightText.textContent = `${totalGram} gram (${qty} pcs)`;
    estPriceText.textContent = formatRupiah(totalHarga);
    return { totalGram, totalHarga, qty, rate };
  }

  if (materialSelect) materialSelect.addEventListener("change", updateEstimate);
  if (sizePreset) sizePreset.addEventListener("change", updateEstimate);
  if (orderQty) orderQty.addEventListener("input", updateEstimate);
  updateEstimate();

  // LOGIN GUARD: Wajib login sebelum buka modal upload
  document.querySelectorAll(".open-upload-modal").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (typeof window.requireAfsryLogin === "function") {
        if (!window.requireAfsryLogin("mengunggah model 3D")) return;
      } else {
        const userCheck = JSON.parse(localStorage.getItem("afsry_user") || "null");
        if (!userCheck || !userCheck.name) {
          window.location.href = "/login";
          return;
        }
      }

      if (btn.dataset.material && materialSelect) {
        materialSelect.value = btn.dataset.material;
      }
      updateEstimate();
      if (modal) modal.classList.add("open");
    });
  });

  if (closeModal) {
    closeModal.addEventListener("click", () => modal.classList.remove("open"));
  }
  if (modal) {
    modal.addEventListener("click", (e) => {
      if (e.target === modal) modal.classList.remove("open");
    });
  }

  if (uploadForm) {
    uploadForm.addEventListener("submit", async (e) => {
      e.preventDefault();

      // LOGIN GUARD: Wajib login sebelum submit upload
      const userCheck = JSON.parse(localStorage.getItem("afsry_user") || "null");
      if (!userCheck || !userCheck.name) {
        if (typeof window.requireAfsryLogin === "function") {
          window.requireAfsryLogin("mengunggah model 3D");
        } else {
          window.location.href = "/login";
        }
        return;
      }

      const fileInput = document.getElementById("modelFile");
      const file = fileInput.files[0];
      const namaPemesan = customerNameInput
        ? customerNameInput.value.trim()
        : userCheck.name;
      const material = materialSelect.value;
      const catatan = document.getElementById("customerNote").value.trim();
      const submitBtn = document.getElementById("submitOrderBtn");

      if (!file) {
        alert("Silakan pilih file model 3D terlebih dahulu!");
        return;
      }

      const ekstensiValid = ["stl", "obj", "step", "stp"];
      const ekstensiFile = file.name.split(".").pop().toLowerCase();
      if (!ekstensiValid.includes(ekstensiFile)) {
        alert("Format file tidak didukung! Gunakan STL, OBJ, atau STEP.");
        return;
      }

      const { totalGram, totalHarga, qty } = updateEstimate();
      const originalBtnText = submitBtn.textContent;
      submitBtn.disabled = true;
      submitBtn.textContent = "Mengunggah Model...";

      let filePublicUrl = "(File dilampirkan manual di chat WA)";

      try {
        if (supabaseClient) {
          const safeFileName = `${Date.now()}_${file.name.replace(/\s+/g, "_")}`;
          const { error: uploadError } = await supabaseClient.storage
            .from("models")
            .upload(safeFileName, file);

          if (!uploadError) {
            const { data: urlData } = supabaseClient.storage
              .from("models")
              .getPublicUrl(safeFileName);
            filePublicUrl = urlData.publicUrl;
          }

          await supabaseClient.from("orders").insert([
            {
              customer_name: namaPemesan,
              file_name: file.name,
              file_url: filePublicUrl,
              material: material,
              qty: qty,
              est_weight: totalGram,
              est_price: totalHarga,
              notes: catatan,
              status: "Menunggu Konfirmasi",
            },
          ]);
        } else {
          const localOrders = JSON.parse(
            localStorage.getItem("afsry_orders") || "[]"
          );
          localOrders.unshift({
            id: Date.now(),
            created_at: new Date().toISOString(),
            customer_name: namaPemesan,
            file_name: file.name,
            file_url: "#",
            material: material,
            qty: qty,
            est_weight: totalGram,
            est_price: totalHarga,
            notes: catatan,
            status: "Menunggu Konfirmasi",
          });
          localStorage.setItem("afsry_orders", JSON.stringify(localOrders));
        }
      } catch (err) {
        console.error("Gagal menyimpan ke database:", err);
      }

      const pesan = [
        `Halo *AFSRY 3D*! Saya ingin memesan jasa 3D Printing.`,
        ``,
        `*DETAIL PESANAN*`,
        `• Nama Pemesan : ${namaPemesan}`,
        `• Nama File : ${file.name}`,
        `• Material : ${material} (${formatRupiah(HARGA_MATERIAL[material])}/g)`,
        `• Jumlah : ${qty} pcs (~${totalGram} gram)`,
        `• Estimasi Biaya : *${formatRupiah(totalHarga)}*`,
        `• Catatan / Kontak : ${catatan}`,
        `• Link File 3D : ${filePublicUrl}`,
        ``,
        `Mohon konfirmasi ketersediaan dan total akhirnya. Terima kasih!`,
      ].join("\n");

      const urlWA = `https://wa.me/${NOMOR_WA_ADMIN}?text=${encodeURIComponent(pesan)}`;
      window.open(urlWA, "_blank");

      submitBtn.disabled = false;
      submitBtn.textContent = originalBtnText;
      modal.classList.remove("open");
      uploadForm.reset();
      updateEstimate();
    });
  }

  // 4. BILINGUAL DICTIONARY (ID / EN)
  const languageDictionary = {
    "Galeri - Jasa 3D Printing & Modeling": "Gallery - 3D Printing & Modeling Services",
    "Pengiriman - Jasa 3D Printing & Modeling": "Shipping - 3D Printing & Modeling Services",
    "Hubungi Kami - Jasa 3D Printing & Modeling": "Contact Us - 3D Printing & Modeling Services",
    "Semua": "All",
    "Miniatur": "Miniatures",
    "Prototipe": "Prototypes",
    "Suku Cadang": "Spare Parts",
    "Dekorasi": "Decorations",
    "Nama Pemesan": "Customer Name",
    "File Model (.STL / .OBJ / .STEP)": "Model File (.STL / .OBJ / .STEP)",
    "Pilih Material Cetak": "Choose Printing Material",
    "Perkiraan Ukuran & Jumlah (Pcs)": "Estimated Size & Quantity (Pcs)",
    "Estimasi Total Berat:": "Estimated Total Weight:",
    "Estimasi Biaya Cetak:": "Estimated Print Cost:",
    "Catatan Tambahan / Nomor WhatsApp": "Additional Notes / WhatsApp Number",
    "Kirim & Hitung Estimasi": "Send & Calculate Estimate",
    "Upload Model": "Upload Model",
    "Dashboard": "Dashboard",
    "Produk": "Products",
    "Galeri": "Gallery",
    "Pengiriman": "Shipping",
    "Hubungi Kami": "Contact Us",
  };

  const langOpts = document.querySelectorAll(".lang-opt");
  const textNodes = [];
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const node = walker.currentNode;
    if (node.parentElement && !["SCRIPT", "STYLE"].includes(node.parentElement.tagName)) {
      textNodes.push(node);
    }
  }
  const originalText = new WeakMap();
  textNodes.forEach((node) => originalText.set(node, node.nodeValue));

  function applyLanguage(lang) {
    document.documentElement.lang = lang;
    document.querySelectorAll("[data-id][data-en]").forEach((el) => {
      if (el.children.length === 0) el.textContent = el.getAttribute(`data-${lang}`);
    });
    textNodes.forEach((node) => {
      const original = originalText.get(node);
      const key = original.trim().replace(/\s+/g, " ");
      const translated = languageDictionary[key];
      if (!translated) return;
      const leading = original.match(/^\s*/)[0];
      const trailing = original.match(/\s*$/)[0];
      node.nodeValue = leading + (lang === "en" ? translated : key) + trailing;
    });
    langOpts.forEach((opt) => opt.classList.toggle("active", opt.dataset.lang === lang));
    localStorage.setItem("afsry-language", lang);
  }
  langOpts.forEach((opt) => opt.addEventListener("click", () => applyLanguage(opt.dataset.lang)));
  applyLanguage(localStorage.getItem("afsry-language") || "id");

  // 5. DARK / LIGHT THEME TOGGLE
  const themeToggle = document.getElementById("themeToggle");
  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    if (themeToggle) {
      themeToggle.textContent = theme === "dark" ? "☀" : "☾";
    }
    localStorage.setItem("afsry-theme", theme);
  }
  const savedTheme = localStorage.getItem("afsry-theme");
  const systemTheme = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  applyTheme(savedTheme || systemTheme);
  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      applyTheme(document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark");
    });
  }

  // 6. EXPANDABLE PRODUCT CARDS
  const productCards = document.querySelectorAll(".product-card");
  function setCardState(card, open) {
    const toggle = card.querySelector(".btn-toggle-detail");
    card.classList.toggle("is-open", open);
    if (toggle) toggle.setAttribute("aria-expanded", String(open));
  }

  productCards.forEach((card) => {
    const toggle = card.querySelector(".btn-toggle-detail");
    if (!toggle) return;
    toggle.addEventListener("click", () => {
      const willOpen = !card.classList.contains("is-open");
      productCards.forEach((c) => setCardState(c, false));
      if (willOpen) setCardState(card, true);
    });
  });

  // 7. LOGO INTRO SAAT PERTAMA KALI BUKA WEBSITE
  const logoIntro = document.getElementById("logoIntroScreen");
  if (logoIntro) {
    if (sessionStorage.getItem("afsry_logo_shown")) {
      logoIntro.remove();
    } else {
      sessionStorage.setItem("afsry_logo_shown", "true");
      setTimeout(() => {
        logoIntro.classList.add("intro-fade-out");
        setTimeout(() => logoIntro.remove(), 600);
      }, 1500);
    }
  }
});