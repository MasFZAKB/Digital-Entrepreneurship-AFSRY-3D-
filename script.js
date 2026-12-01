document.addEventListener("DOMContentLoaded", () => {
  // ==========================================
  // 1. NAVIGASI MENU
  // ==========================================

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

  // ==========================================
  // 2. FILTER GALERI
  // ==========================================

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

  // ==========================================
  // 3. MODAL UPLOAD MODEL 3D
  // ==========================================

  const modal = document.getElementById("uploadModal");
  const closeModal = document.getElementById("closeModal");
  const materialSelect = document.getElementById("materialSelect");
  const uploadForm = document.getElementById("uploadForm");

  // Tombol buka modal
  document.querySelectorAll(".open-upload-modal").forEach((btn) => {
    btn.addEventListener("click", () => {
      // Pilih material otomatis berdasarkan tombol
      if (btn.dataset.material) {
        materialSelect.value = btn.dataset.material;
      }

      modal.classList.add("open");
    });
  });

  // Tombol tutup modal
  if (closeModal) {
    closeModal.addEventListener("click", () => {
      modal.classList.remove("open");
    });
  }

  // Tutup modal ketika klik area luar
  if (modal) {
    modal.addEventListener("click", (e) => {
      if (e.target === modal) {
        modal.classList.remove("open");
      }
    });
  }

  // ==========================================
  // 4. KIRIM PESAN KE WHATSAPP
  // ==========================================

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

  // ==========================================
  // 5. TOGGLE BAHASA INDONESIA / INGGRIS
  // ==========================================

  const langOpts = document.querySelectorAll(".lang-opt");

  langOpts.forEach((opt) => {
    opt.addEventListener("click", () => {
      const lang = opt.dataset.lang;

      langOpts.forEach((o) => {
        o.classList.toggle("active", o.dataset.lang === lang);
      });

      document.querySelectorAll(`[data-${lang}]`).forEach((el) => {
        const translation = el.getAttribute(`data-${lang}`);

        if (translation !== null) {
          el.textContent = translation;
        }
      });
    });
  });
});