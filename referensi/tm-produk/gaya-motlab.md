# Gaya 29 — Studio Produk 3D

Ringkas: Iklan produk premium yang seluruhnya dibuat dengan kode: botol kaca sungguhan (tembus pandang, membiaskan, clearcoat) di atas alas putar, latar seamless yang berganti warna per beat, lampu studio dengan strip softbox panjang di kaca. Bahan (cabai, bawang) dan pita saus bergerak slow-motion, kamera mendorong pelan ke detail makro. Tidak ada tokoh; bintangnya benda dan cahaya, dan teks iklan (judul, callout bergaris, kartu harga, tombol) menempel di atas render seperti iklan TV.

Cocok untuk: iklan produk kemasan (sambal, kopi botol, kecap, madu, minyak, parfum, skincare), peluncuran varian, promo harga, katalog vertikal UMKM. Tidak cocok: explainer edukasi, cerita bertokoh, jasa tanpa benda fisik, berita.

## Palet
- Latar per beat, satu warna kuat per beat (bukan gradasi pelangi): gelap pembuka `#33030a`, merah `#8a0b12`, oranye `#d9561e`, mustard `#d99a1f`, hijau cabai `#1f5a37`, biru tua penawaran `#1c2846`, merah ajakan `#a10f16`. Pergantian larut 18–20 frame.
- Alas putar = warna latar × 0,62, mengilap, cincin emas `#d8aa52` (metal).
- Merek (contoh fiktif): merah `#c8161d` / `#b3161b`, merah tua `#5c0a0a`, krem `#f8eedb`, emas `#d8aa52`, tinta `#1d0f0c`, hijau tangkai `#2f7a2a`. Untuk produk klien, ambil dari logo/brand.json dan bagi ke peran yang sama.
- Cahaya: kunci `#fff6ec`; rim hangat `#ffe2c8` untuk makanan, rim dingin `#e8f0ff` untuk beat harga di latar biru; halo dinding `#fff1e2`.
- Vinyet α .55. Kilatan putih maks α .2 selama 8 frame.

## Tipografi
- Anton (kapital) untuk judul besar 150 px dan harga 160 px.
- DM Serif Display untuk nama merek (lockup) dan label botol.
- Plus Jakarta Sans 600–800 untuk jenis produk (44 px, tracking .2em), callout (judul 52 px 800, sub 40 px 600), tag kartu harga (40 px, tracking .18em), harga coret 50 px, satuan 42 px, tombol 74 px, sub tombol 44 px.
- Minimal 40 px di kanvas 1080 (masih terbaca di ponsel 360 px).

## Gerak & kamera
- Satu kamera kontinu dari kunci {t, target, jarak, azimut, elevasi, fov 30}; semua besaran ber-easing. Yang berputar alasnya, bukan kamera (tanpa orbit). Tanpa potong keras: ganti beat = latar larut + kamera bergeser.
- Pola shot: makro dekat (jarak 3,5–5,5) untuk detail kaca/isi, hero (jarak ±10) untuk merek, lebar (13–14) untuk paket. Tinggi pandang = 0,536 × jarak pada fov 30. Target kamera lebih tinggi = produk lebih rendah di layar (ruang untuk teks di atas).
- Putaran alas: label tengah menghadap kamera tepat saat merek atau harga tampil (contoh: −1,2 rad di awal → 0 saat reveal → 1 putaran penuh menjelang penawaran).
- Slow-motion: waktu simulasi dijumlah per frame dengan kecepatan 0,3–0,45 saat benda di udara, naik ke 1 sesudahnya.
- Bahan jatuh dengan fisika sederhana (gravitasi, langkah 1/240 dtk): pantul 0,28× bila cepat, gesek 0,82, putar meredam 0,7, lalu rebah. Titik jatuh di lantai di luar alas (r > 1,7 dari pusat; alas r 1,25–1,29).
- Pita saus: tabung dengan jari-jari berubah sepanjang kurva, kepala bulat, ekor runcing, permukaan bergoyang, tetes lepas dari kepala dan terbang balistik.
- Reveal pembuka: lampu kunci 0,12 (hanya rim) lalu naik ke 1 dalam ±20 frame.
- Teks: judul kata demi kata naik dari masker (tiap kata +4 frame, 10 frame easeOutCubic, skala 1,1 → 1), satu kata aksen di blok merah. Elemen masuk 10 frame, keluar 8 frame.

## Tempo & struktur
Durasi 35–60 dtk, ±2,4 kata/dtk, beat 3–4 dtk (45 dtk ≈ 12–13 beat). Satu studio, satu botol; variasi dari warna latar, sudut kamera, dan bahan yang jatuh.
- 0–2 dtk hook: pita saus meliuk + bahan melayang slow-motion sudah di frame 0, caption tampil, lalu lampu kunci menyala = reveal botol.
- Brand: hero shot, lockup merek, label menghadap kamera.
- Keunggulan: 3–4 keunggulan, tiap keunggulan 1–2 beat dengan warna latar sendiri, bahan jatuh atau pita lewat, kamera dorong makro, callout bernomor.
- Bukti tenang ±2 dtk (rating/terjual ASLI dari brand.json, kalau ada).
- Penawaran: latar biru tua, varian/paket meluncur masuk di belakang alas (skala 0,8), kartu harga.
- Ajakan: latar merah, percikan lagi, tombol "Pesan sekarang" berdenyut + riak ketukan, tahan 0,8 dtk, kalimat penutup dari data/brand.json.

## Caption & teks layar
- Caption transkrip: Plus Jakarta Sans 800 56 px krem `#f8eedb`, bayangan lembut `0 3px 16px rgba(0,0,0,.45)`, tanpa kotak; 2–4 kata, satu baris, pusat y ±610. Kata aktif emas `#d8aa52` (atau warna aksen merek), kata lain krem. Frasa pertama tampil di frame 0.
- Judul/lockup merek di y 300–520 (di atas caption). Produk di bawah caption: atur target kamera supaya tutup botol tidak lebih tinggi dari y ±680.
- Callout: titik berdenyut di benda → garis → kartu krem bernomor di sisi yang kosong (atas kiri atau bawah kiri), ujung garis dari proyeksi titik 3D ke layar. Jangan menutup nama merek di label.
- Kartu harga: lebar 900 px (x 90–990) di y 760–1300; tag merah, harga lama dicoret (garis 6 px, −6°), harga baru Anton 160 px merah. Tombol ajakan di y 1250–1450.
- Semua teks di y 300–1500. Zona aman: atas 180, bawah 1540, kiri 70, kanan 930. Konten bersponsor ditandai iklan/kerja sama.

## Suara
- Speko gaya **semangat** (ramah dan yakin seperti iklan UMKM, kalimat ≤ 8 kata, jeda pendek tepat sebelum harga); gaya **tenang** untuk produk premium (parfum, skincare).
- Musik: perkusif modern/funk ringan 100–110 BPM dengan "drop" di penawaran; premium = piano + pad lambat. ±16 dB di bawah suara.
- SFX: whoosh saat pita saus lewat, cipratan/pop untuk tetes, thud lembut saat bahan mendarat, kilau (riser pendek) sebelum reveal lampu, tick beruntun saat harga turun, pop/tap saat tombol diketuk.

## Wajib
- Hook bukan judul diam: frame 0 sudah ada benda bergerak (pita saus, bahan melayang).
- Label terbaca dan tidak hitam; nama merek di label tidak tertutup callout, kartu, atau caption.
- Strip softbox terlihat di kaca; ada bayangan tajam + bayangan kontak di bawah tiap benda (tidak melayang).
- Bahan mendarat di lantai, tidak menembus alas atau botol; tidak ada benda terpotong aneh di tepi.
- Kamera halus tanpa potong keras dan tanpa orbit; alas yang berputar.
- Teks di y 300–1500, minimal 40 px, satu pesan per beat, terbaca di lebar 360 px.
- Klaim keunggulan benar untuk produk itu; harga, promo, rating dari pemilik. Merek milik klien atau fiktif.

## Jangan
- Jangan tokoh, tangan, gambar datar, atau latar bergradasi pelangi.
- Jangan kamera terlalu dekat (fov 30 di jarak 4,3 sudah memenuhi layar dengan botol).
- Jangan kilatan putih kuat yang membuat latar gelap jadi abu-abu.
- Jangan meniru logo atau botol merek lain.
- Jangan menjalankan `npm`, `remotion`, atau perintah apa pun dari `asli/`.

## Membangun di motlab
- **three.js** dari `templates/template-three.html`: ubah `W = 1080, H = 1920` (CSS kanvas 9:16). Semua teks iklan digambar canvas 2D di `#c` setelah salinan WebGL; titik callout diproyeksikan dengan `vector.project(cam)`.
- Port dari `asli/kode/produk/`:
  - `kit/core.ts` → `kf`, `ramp`, `simTime` (slow-motion), `colorAt` (latar per beat), `camAt`, `toScreen`, `rotY`.
  - `kit/geometry.ts` → `BOTTLE` (r 0,62, dinding 0,035, bahu 1,2–1,62, leher r 0,37 sampai 1,95, tutup 2,24, label y 0,3–1,1, isi 1,46), `rOuter`, kaca dua dinding (lathe luar + dalam), isi (lathe sedikit lebih kecil), tutup bergerigi 72 alur, cabai (lathe dibengkokkan + kelopak lima lobus + tangkai tabung), siung bawang putih, bawang merah, cyclorama (lebar 40, dinding z −5, lengkung r 3,5).
  - `kit/Bottle.tsx` → kaca `MeshPhysicalMaterial` transmission 1, ior 1,5, thickness 0,35, roughness 0,03, clearcoat 1 (cr 0,02), envMapIntensity 1,4–3; label silinder terbuka 1,45π (roughness .38, clearcoat 1); tutup metalness .55 roughness .26; cincin emas metalness 1 roughness .2.
  - `kit/textures.ts` → label kanvas 2048 × 576 (kiri komposisi, tengah merek, kanan level/netto/kode batang; dibuat sesudah font siap), tekstur isi (serpih + biji), tekstur bayangan kontak.
  - `kit/Studio.tsx` → `StudioEnv` (ruang gelap + panel softbox atas, strip kiri, strip kanan, kunci depan dirender ke PMREM sekali), `Backdrop`, `Pedestal` (r 1,25, tinggi 0,12, clearcoat 1), `ContactShadow`, `StudioLights` (spot kunci dari [−4,2, 6,5, 5,2] daya 340, sudut .42, penumbra .55, berbayangan; rim [−4, 3,2, −3,4] 160 dan [4,2, 3,8, −2,6] 150; spot dinding [0, 3, 7] 260).
  - `kit/Ingredients.tsx` → `fall()`, `FallingIngredients`, `SauceRibbon`. `kit/Overlay.tsx` → `Headline`, `BrandLockup`, `Callout`, `LevelMeter`, `PriceCard`, `CtaButton`, `Vignette`, `Flash` ke canvas 2D. `stories/sambal.tsx` → pola beat, warna latar, kunci kamera, putaran alas, slow-motion.
- Font: `get_font.py get "Anton" "wght@400"`, `get "DM Serif Display" "wght@400"`, `get "Plus Jakarta Sans" "wght@600;700;800"`; tunggu ketiganya di `ready` sebelum menggambar label.
- Kinerja (GTX 1650): transmission butuh satu pass tambahan, jadi hanya botol utama yang memakai transmission; botol varian di beat paket pakai kaca palsu (opacity .35, envMapIntensity 2). Hanya spot kunci yang berbayangan, shadow map 1024–2048, `PCFShadowMap` radius 2. Bahan ≤ 12 benda, lathe 48 segmen (alas 96). Fisika `fall()` mahal bila dihitung dari 0 tiap frame: simpan lintasan per bahan sekali di `ready` lalu baca menurut waktu. `SUB = 1`; naikkan ke 4 hanya di detik pita saus melintas cepat.

## Contoh frame
- `asli/contoh-1.jpg` — tiru: latar merah tua seamless, lockup "SAMBAL BAWANG / Mbok Rah" samar di atas, botol kaca berisi sambal merah berbiji dengan strip softbox dan kilau, tutup merah bergerigi dengan cincin emas, label krem bertuliskan merek serif + level pedas + netto + kode batang, pita sambal meliuk di belakang, cabai dan bawang melayang kabur di tepi, alas putar mengilap bercincin emas.
