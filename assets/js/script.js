document.addEventListener("DOMContentLoaded", () => {

  const navLinks = document.querySelectorAll(".nav-link");
  const sections = document.querySelectorAll(".tab-section");

  function switchTab(tabName) {
    navLinks.forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.tab === tabName);
    });

    sections.forEach((sec) => {
      sec.classList.toggle("active", sec.id === `tab-${tabName}`);
    });

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  navLinks.forEach((btn) => {
    btn.addEventListener("click", () => {
      if (btn.dataset.tab) {
        switchTab(btn.dataset.tab);
      }
    });
  });

  document.querySelectorAll("[data-switch-tab]").forEach((btn) => {
    btn.addEventListener("click", () => {
      switchTab(btn.dataset.switchTab);
    });
  });

  const filterBtns = document.querySelectorAll(".filter-btn");
  const galleryCards = document.querySelectorAll(".gallery-card");

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      filterBtns.forEach((b) => {
        b.classList.remove("active");
      });

      btn.classList.add("active");

      const category = btn.dataset.filter;

      galleryCards.forEach((card) => {
        if (category === "all" || card.dataset.category === category) {
          card.style.display = "block";
        } else {
          card.style.display = "none";
        }
      });
    });
  });

  const modal = document.getElementById("uploadModal");
  const closeModal = document.getElementById("closeModal");
  const materialSelect = document.getElementById("materialSelect");
  const uploadForm = document.getElementById("uploadForm");

  document.querySelectorAll(".open-upload-modal").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (btn.dataset.material) {
        materialSelect.value = btn.dataset.material;
      }

      modal.classList.add("open");
    });
  });

  if (closeModal) {
    closeModal.addEventListener("click", () => {
      modal.classList.remove("open");
    });
  }

  if (modal) {
    modal.addEventListener("click", (e) => {
      if (e.target === modal) {
        modal.classList.remove("open");
      }
    });
  }

  if (uploadForm) {
    uploadForm.addEventListener("submit", (e) => {
      e.preventDefault();

      const nomorWA = "6285654258588";
      const fileInput = document.getElementById("modelFile");
      const material = materialSelect.value;
      const catatan = document.getElementById("customerNote").value;
      const file = fileInput.files[0];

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

      const pesan = `
Halo AFSRY 3D! Saya ingin memesan jasa 3D Printing.

========== DETAIL PESANAN ==========

Nama File  : ${file.name}
Ukuran File: ${(file.size / 1024 / 1024).toFixed(2)} MB
Material   : ${material}
Catatan    : ${catatan}

===================================

Mohon bantu hitungkan estimasi harga cetak 3D saya.

Terima kasih!
      `;

      const urlWA =
        "https://wa.me/" + nomorWA + "?text=" + encodeURIComponent(pesan);
      window.open(urlWA, "_blank");
      modal.classList.remove("open");
      uploadForm.reset();
    });
  }

  const languageDictionary = {"Galeri - Jasa 3D Printing & Modeling": "Gallery - 3D Printing & Modeling Services", "Pengiriman - Jasa 3D Printing & Modeling": "Shipping - 3D Printing & Modeling Services", "Hubungi Kami - Jasa 3D Printing & Modeling": "Contact Us - 3D Printing & Modeling Services", "Semua": "All", "Miniatur": "Miniatures", "Prototipe": "Prototypes", "Suku Cadang": "Spare Parts", "Dekorasi": "Decorations", "Miniatur Karakter": "Character Miniature", "Dikerjakan untuk klien": "Made for a client", "Prototipe Casing": "Enclosure Prototype", "Suku Cadang Alat": "Tool Spare Part", "Dekorasi Meja": "Desk Decoration", "Model Arsitektur": "Architectural Model", "Figure Koleksi": "Collectible Figure", "Ingin Mencetak desain Anda sendiri?": "Want to print your own design?", "Upload Model 3D Sekarang": "Upload Your 3D Model Now", "File Model (.STL / .OBJ / .STEP)": "Model File (.STL / .OBJ / .STEP)", "Pilih Material Cetak": "Choose Printing Material", "PLA — Berbasis tanaman, mudah dicetak": "PLA — Plant-based, easy to print", "PETG — Tahan air dan cukup lentur": "PETG — Water-resistant and flexible", "ABS — Tahan panas dan kuat": "ABS — Heat-resistant and strong", "Resin — Detail sangat halus": "Resin — Very fine details", "Catatan Tambahan / Nomor WhatsApp": "Additional Notes / WhatsApp Number", "Kirim & Hitung Estimasi": "Send & Calculate Estimate", "MITRA EKSPEDISI & KURIR RESMI": "OFFICIAL SHIPPING & COURIER PARTNERS", "Dalam Negeri": "Domestic", "Seluruh Indonesia": "Throughout Indonesia", "Same Day / Instant": "Same Day / Instant", "Khusus Jabodetabek (Gojek / Grab / Lalamove)": "For Greater Jakarta only (Gojek / Grab / Lalamove)", "3–5 jam": "3–5 hours", "Reguler": "Regular", "JNE OKE/REG, J&T EZ, SiCepat Gokil": "JNE OKE/REG, J&T EZ, SiCepat Gokil", "2–4 hari": "2–4 days", "Express / NEXT DAY": "Express / NEXT DAY", "JNE YES, J&T Super, SiCepat BEST": "JNE YES, J&T Super, SiCepat BEST", "1 Hari (Besok)": "1 Day (Next Day)", "Luar Negeri": "International", "Luar Negeri (Export)": "International (Export)", "Kirim ke berbagai Negara": "Ship to various countries", "Express (Priority)": "Express (Priority)", "FedEx International Priority": "FedEx International Priority", "2–5 hari": "2–5 days", "Economy": "Economy", "Pos Indonesia EMS / Aramex Economy": "Pos Indonesia EMS / Aramex Economy", "5–10 hari": "5–10 days", "Catatan Bea Cukai (Customs & Import Tax)": "Customs & Import Tax Notes", "Pengiriman antarnegara (ekspor) dapat dikenakan bea masuk dan pajak impor sesuai regulasi negara tujuan. Kami menyediakan sertifikasi kode HS resmi untuk mempermudah clearance bea cukai tanpa tambahan.": "International shipments (exports) may be subject to import duties and taxes according to the destination country regulations. We provide official HS code certification to help simplify customs clearance at no additional cost.", "Garansi & Asuransi Pengiriman 100%": "100% Shipping Guarantee & Insurance", "Semua barang berharga atau model 3D yang rentan rusak dijamin asuransi penuh. Jika barang patah/rusak dalam perjalanan karena kesalahan kurir, kami cetak ulang secara": "All valuable items or fragile 3D models are fully insured. If an item breaks or is damaged in transit due to courier error, we will reprint it", "GRATIS": "FREE", "Alur Pengiriman": "Shipping Process", "ALUR PENGIRIMAN": "SHIPPING PROCESS", "Upload dan Konfirmasi": "Upload & Confirmation", "Kirim file STL/OBJ. Kami mengonfirmasi berat, material & pilihan ongkir.": "Send your STL/OBJ file. We will confirm the weight, material, and shipping options.", "Cetak dan Kontrol Mutu": "Printing & Quality Control", "Model 3D dicetak, dipost-processing, dan diuji kekuatan sebelum dikemas.": "The 3D model is printed, post-processed, and strength-tested before packaging.", "Kemas Safe-3D Box": "Pack in a Safe-3D Box", "Dilapisi bubble wrap berlapis & kotak rigid tebal anti-guncang.": "Wrapped in multiple layers of bubble wrap and a thick, shock-resistant rigid box.", "Kirim dan Lacak": "Ship & Track", "Nomor resi otomatis dikirim via WhatsApp/Email untuk dipantau 24/7.": "The tracking number is sent automatically via WhatsApp/email for 24/7 tracking.", "Catatan bea cukai:": "Customs note:", "Pengiriman antarnegara dapat dikenakan bea dan pajak sesuai aturan negara tujuan.": "International shipments may be subject to duties and taxes according to the destination country regulations.", "JASA 3D MODELING": "3D MODELING SERVICES", "Hubungi Kami Lewat": "Contact Us Through", "Media Sosial Favoritmu": "Your Favorite Social Media", "Layanan pelanggan dalam Bahasa Indonesia dan English. Jam layanan: [Senin - Sabtu, 09.00 - 17.00]": "Customer support in Indonesian and English. Service hours: [Monday - Saturday, 9:00 AM - 5:00 PM]", "Hubungi Kami": "Contact Us", "Lewat WhatsApp atau Instagram": "Via WhatsApp or Instagram", "Kirim Sketsa, Foto, atau Ide": "Send a Sketch, Photo, or Idea", "Jelaskan ukuran, fungsi, serta material yang diinginkan": "Describe the dimensions, function, and material you need", "Diskusi dan Revisi": "Discussion & Revisions", "Tim kami membuatkan 3D modeling & konfirmasi estimasi biaya": "Our team creates the 3D model and confirms the estimated cost", "Model Siap Cetak": "Print-Ready Model", "File diserahkan atau langsung dicetak": "The file is delivered or sent directly for printing", "[ +62 856-5425-8588 ] · respons tercepat": "[ +62 856-5425-8588 ] · fastest response", "Chat Sekarang": "Chat Now", "[ @afsry_3d ] · kirim dm": "[ @afsry_3d ] · send us a DM", "Lihat Profil": "View Profile", "Upload Model": "Upload Model", "Produk": "Products", "Galeri": "Gallery", "Pengiriman": "Shipping"};
  const langOpts = document.querySelectorAll(".lang-opt");
  const textNodes = [];
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const node = walker.currentNode;
    if (node.parentElement && !["SCRIPT", "STYLE"].includes(node.parentElement.tagName)) textNodes.push(node);
  }
  const originalText = new WeakMap();
  textNodes.forEach(node => originalText.set(node, node.nodeValue));

  function applyLanguage(lang) {
    document.documentElement.lang = lang;
    document.querySelectorAll("[data-id][data-en]").forEach(el => {
      if (el.children.length === 0) el.textContent = el.getAttribute(`data-${lang}`);
    });
    textNodes.forEach(node => {
      const original = originalText.get(node);
      const key = original.trim().replace(/\s+/g, " ");
      const translated = languageDictionary[key];
      if (!translated) return;
      const leading = original.match(/^\s*/)[0];
      const trailing = original.match(/\s*$/)[0];
      node.nodeValue = leading + (lang === "en" ? translated : key) + trailing;
    });
    const placeholderMap = {
      "Contoh: Warna hitam, 0812xxxx": "Example: Black color, 0812xxxx"
    };
    document.querySelectorAll("[placeholder]").forEach(el => {
      const id = el.dataset.placeholderId || el.getAttribute("placeholder");
      if (lang === "en" && placeholderMap[id]) el.setAttribute("placeholder", placeholderMap[id]);
      else if (lang === "id" && placeholderMap[id]) el.setAttribute("placeholder", id);
    });
    document.querySelectorAll("[data-alt-id][data-alt-en]").forEach(el => {
      el.setAttribute("alt", el.getAttribute(`data-alt-${lang}`));
    });
    langOpts.forEach(opt => opt.classList.toggle("active", opt.dataset.lang === lang));
    localStorage.setItem("afsry-language", lang);
    const titles = { "Galeri - Jasa 3D Printing & Modeling": "Gallery - 3D Printing & Modeling Services", "Pengiriman - Jasa 3D Printing & Modeling": "Shipping - 3D Printing & Modeling Services", "Hubungi Kami - Jasa 3D Printing & Modeling": "Contact Us - 3D Printing & Modeling Services", "Produk - Jasa 3D Printing & Modeling": "Products - 3D Printing & Modeling Services" };
    const baseTitle = document.title.replace(/^(Gallery|Shipping|Contact Us|Products) - /, m => ({"Gallery - ":"Galeri - ","Shipping - ":"Pengiriman - ","Contact Us - ":"Hubungi Kami - ","Products - ":"Produk - "})[m] || m);
    document.title = lang === "en" ? (titles[baseTitle] || baseTitle) : baseTitle;
  }
  langOpts.forEach(opt => opt.addEventListener("click", () => applyLanguage(opt.dataset.lang)));
  applyLanguage(localStorage.getItem("afsry-language") || "id");

  const themeToggle = document.getElementById("themeToggle");
  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    if (themeToggle) {
      themeToggle.textContent = theme === "dark" ? "☀" : "☾";
      themeToggle.setAttribute("aria-label", theme === "dark" ? "Switch to light mode" : "Switch to dark mode");
      themeToggle.setAttribute("title", theme === "dark" ? "Light mode" : "Dark mode");
    }
    localStorage.setItem("afsry-theme", theme);
  }
  const savedTheme = localStorage.getItem("afsry-theme");
  const systemTheme = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  applyTheme(savedTheme || systemTheme);
  if (themeToggle) themeToggle.addEventListener("click", () => {
    applyTheme(document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark");
  });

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

      if (willOpen) {
        setCardState(card, true);

        if (window.matchMedia("(max-width: 960px)").matches) {
          setTimeout(() => {
            card.scrollIntoView({ behavior: "smooth", block: "nearest" });
          }, 480);
        }
      }
    });
  });

  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    if (modal && modal.classList.contains("open")) return;
    const openCard = document.querySelector(".product-card.is-open");
    if (!openCard) return;
    setCardState(openCard, false);
    const t = openCard.querySelector(".btn-toggle-detail");
    if (t) t.focus();
  });
});