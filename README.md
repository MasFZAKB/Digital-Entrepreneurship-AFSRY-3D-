# AFSRY 3D

Website layanan jasa **3D Printing** dan **3D Modeling**. Pengunjung dapat melihat katalog material (PLA, PETG, ABS, Resin), melihat galeri hasil cetak, mengecek informasi pengiriman, menghubungi kami, serta mengunggah model 3D (.STL / .OBJ / .STEP) untuk dihitung estimasi harganya via WhatsApp.

## Tujuan Website
- Memperkenalkan layanan 3D Printing & 3D Modeling AFSRY 3D.
- Membantu pelanggan memilih material yang sesuai kebutuhan lewat katalog interaktif.
- Mempermudah pemesanan melalui modal Upload Model yang terhubung ke WhatsApp.

## Fitur Utama
- Katalog material dengan **Expandable Product Card** (animasi CSS flex-grow, satu card terbuka dalam satu waktu).
- Modal Upload Model 3D dengan pemilihan material otomatis (`data-material`).
- Pergantian bahasa Indonesia / Inggris (`data-id` / `data-en`).
- Desain responsif (desktop, tablet, smartphone).

## Teknologi
- HTML5
- CSS3 (Flexbox, Grid, CSS Variables)
- JavaScript Vanilla (tanpa framework)
- Font: Plus Jakarta Sans (Google Fonts)

## Struktur Folder
```
AFSRY-3D/
├── index.html          # Katalog produk / material
├── galeri.html         # Galeri hasil cetak
├── pengiriman.html     # Informasi pengiriman
├── hubungi.html        # Hubungi kami
├── assets/
│   ├── css/
│   │   ├── style.css           # Gaya utama website
│   │   └── mpa-tambahan.css    # Gaya Expandable Product Card
│   ├── js/
│   │   └── script.js           # Navigasi, galeri, modal, bahasa, product card
│   └── images/
│       ├── ABS.jpg
│       ├── PLA.jpg
│       └── PTEG.jpg
└── README.md
```

## Cara Menjalankan
Buka `index.html` langsung di browser, atau gunakan ekstensi seperti Live Server di VS Code.

