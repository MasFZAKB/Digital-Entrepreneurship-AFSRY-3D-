document.addEventListener('DOMContentLoaded', () => {
  // 1. Navigasi Tab (Produk, Galeri, Pengiriman, Hubungi Kami)
  const navLinks = document.querySelectorAll('.nav-link');
  const sections = document.querySelectorAll('.tab-section');

  function switchTab(tabName) {
    navLinks.forEach(btn => {
      btn.classList.toggle('active', btn.dataset.tab === tabName);
    });
    sections.forEach(sec => {
      sec.classList.toggle('active', sec.id === `tab-${tabName}`);
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  navLinks.forEach(btn => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
  });

  document.querySelectorAll('[data-switch-tab]').forEach(btn => {
    btn.addEventListener('click', () => switchTab(btn.dataset.switchTab));
  });

  // 2. Filter Galeri
  const filterBtns = document.querySelectorAll('.filter-btn');
  const galleryCards = document.querySelectorAll('.gallery-card');

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const category = btn.dataset.filter;
      galleryCards.forEach(card => {
        if (category === 'all' || card.dataset.category === category) {
          card.style.display = 'block';
        } else {
          card.style.display = 'none';
        }
      });
    });
  });

  // 3. Modal Upload Model 3D
  const modal = document.getElementById('uploadModal');
  const closeModal = document.getElementById('closeModal');
  const materialSelect = document.getElementById('materialSelect');
  const uploadForm = document.getElementById('uploadForm');

  document.querySelectorAll('.open-upload-modal').forEach(btn => {
    btn.addEventListener('click', () => {
      if (btn.dataset.material) {
        materialSelect.value = btn.dataset.material;
      }
      modal.classList.add('open');
    });
  });

  closeModal.addEventListener('click', () => modal.classList.remove('open'));
  modal.addEventListener('click', (e) => {
    if (e.target === modal) modal.classList.remove('open');
  });

  uploadForm.addEventListener('submit', (e) => {
    e.preventDefault();
    alert(`Model 3D berhasil dikirim dengan pilihan material ${materialSelect.value}! Tim KELOMPOK6 akan segera menghubungi Anda.`);
    modal.classList.remove('open');
    uploadForm.reset();
  });

  // 4. Toggle Bahasa ID / EN
  const langOpts = document.querySelectorAll('.lang-opt');
  langOpts.forEach(opt => {
    opt.addEventListener('click', () => {
      const lang = opt.dataset.lang;
      langOpts.forEach(o => o.classList.toggle('active', o.dataset.lang === lang));

      document.querySelectorAll(`[data-${lang}]`).forEach(el => {
        el.textContent = el.getAttribute(`data-${lang}`);
      });
    });
  });
});