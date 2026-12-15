# AFSRY 3D

Website layanan jasa **3D Printing** dan **3D Modeling** berbasis Multi-Page Application (MPA). Pengunjung dapat mengeksplorasi profil layanan, melihat katalog material (PLA, PETG, ABS, UV Resin) lengkap dengan kalkulator estimasi berat dan harga, melihat galeri portofolio hasil cetak, membaca serta menulis ulasan pelanggan, mengecek informasi pengiriman, hingga melakukan pemesanan keranjang langsung via WhatsApp dan melacak status pesanan.

## Tujuan Website
- Memperkenalkan layanan 3D Printing & 3D Modeling AFSRY 3D secara profesional.
- Membantu pelanggan memilih material yang tepat melalui katalog spesifikasi interaktif.
- Mempermudah proses pemesanan melalui fitur Keranjang Belanja & kalkulator estimasi biaya yang terhubung ke WhatsApp serta manajemen pesanan.

## Fitur Utama
- **Multi-Page Architecture (8 Halaman):** Dashboard (`index.html`), Katalog Produk (`produk.html`), Galeri Portofolio (`galeri.html`), Ulasan Pelanggan (`review.html`), Informasi Pengiriman (`pengiriman.html`), Hubungi Kami (`hubungi.html`), Autentikasi (`login.html`), dan Panel Admin (`admin.html`).
- **Katalog Material Interaktif:** Dilengkapi *Expandable Product Card* untuk melihat spesifikasi teknis, kelebihan, dan keterbatasan tiap material (PLA, PETG, ABS, UV Resin).
- **Kalkulator Estimasi & Keranjang Belanja:** Unggah file model (`.STL` / `.OBJ` / `.STEP`), pilih ukuran dan jumlah unit untuk menghitung perkiraan berat dan biaya cetak secara otomatis sebelum *checkout* via WhatsApp.
- **Sistem Autentikasi & Panel Admin:** Mendukung login/registrasi pelanggan serta halaman admin untuk memperbarui status pengerjaan dan nomor resi pengiriman (terintegrasi Supabase dengan *fallback* penyimpanan lokal).
- **Ulasan Pelanggan Interaktif:** Pelanggan dapat memberikan rating bintang dan testimoni hasil cetak secara langsung.
- **Multi-Bahasa, Tema & Mata Uang:** Pergantian bahasa Indonesia / Inggris (`ID` / `EN`), mode tampilan Terang / Gelap (*Light / Dark Theme*), serta konversi harga `IDR (Rp)` dan `USD ($)`.
- **Desain Responsif:** Tampilan optimal di desktop, tablet, maupun smartphone.

## Teknologi
- **HTML5** (Struktur semantik multi-halaman)
- **CSS3** (Flexbox, Grid, CSS Custom Properties / Variables)
- **JavaScript Vanilla (ES6+)** (Modular tanpa framework)
- **Supabase JS SDK** (Autentikasi & manajemen data pesanan)
- **Iconify** (Ikon antarmuka)
- **Font:** Poppins (Google Fonts)

## Struktur Folder
```text
Digital-Entrepreneurship-AFSRY-3D-/
├── index.html              # Dashboard & halaman utama
├── produk.html             # Katalog material & kalkulator pemesanan
├── galeri.html             # Galeri portofolio hasil cetak 3D
├── review.html             # Testimoni & form ulasan pelanggan
├── pengiriman.html         # Informasi tarif, zona & alur pengiriman
├── hubungi.html            # Kontak konsultasi & media sosial
├── login.html              # Halaman masuk & pendaftaran akun
├── admin.html              # Panel manajemen status pesanan & resi
├── assets/
│   ├── css/
│   │   ├── main.css        # Variabel tema, reset, layout, navbar & footer
│   │   └── components.css  # Komponen halaman, modal, keranjang, review, auth & admin
│   ├── js/
│   │   ├── app.js          # Tema, bahasa, mata uang, splash screen, filter & detail kartu
│   │   └── cart-auth.js    # Kalkulator estimasi, keranjang belanja, checkout WA & sesi akun
│   └── images/
│       ├── LOGO.png
│       ├── ABS.jpg
│       ├── PLA.jpg
│       ├── PTEG.jpg
│       ├── resin.jpg
│       ├── casing.jpg
│       ├── dekorasimeja.jpg
│       ├── figur.png
│       ├── miniatur.jpg
│       ├── modelarsitektur.jpg
│       └── sukucadang.jpg
└── README.md