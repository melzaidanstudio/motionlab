---
name: typemotion-undangan
description: TypeMotion gaya Undangan Elegan. Video undangan digital elegan di Remotion: amplop dengan segel lilin yang retak dan terbuka, kartu kertas katun bertepi deckle, ornamen bunga yang menggambar diri (garis tinta lalu cat air), emas foil berkilau, huruf script + serif, kelopak melayang, hitung mundur dan peta ilustrasi. Tema bisa diganti (sage & emas, dusty rose, navy & emas; set ornamen; set font). Pakai untuk "video undangan pernikahan", "undangan digital", "undangan aqiqah/khitanan/ulang tahun/acara kantor", "save the date video", "wedding invitation video", "elegant digital invitation reel", format reel/story vertikal.
---

# Undangan Elegan

## 1. Yang dihasilkan
Video vertikal 1080x1920, 30 fps, tanpa suara (semua informasi tertulis di layar), dibuat dengan kode di Remotion (React, SVG, CSS 3D). Tanpa gambar dari luar: kertas, bunga, foil, amplop, dan peta digambar kode; font dari Google Fonts (OFL).
Contoh: `stories/rani-dimas.tsx`, undangan pernikahan fiktif 20 detik: amplop terbuka, monogram, sapaan, nama "Rani & Dimas", Minggu 14 Februari 2027 (akad dan resepsi), hitung mundur, Gedung Serbaguna Melati dengan peta kecil dan pin, penutup "Merupakan suatu kehormatan…". Ada juga versi tema lain ("ContohMawar", "ContohNavy") dan still sampul 1080x1350.

## 2. Pasang
1. Salin folder `template/` di dalam skill ini ke folder project baru.
2. Di folder itu jalankan `npm ci` (perlu Node 20+ dan ffmpeg di PATH).
3. Cek contoh: `node scripts/render.mjs Contoh out/undangan/contoh.mp4 --entry=src/styles/undangan/entry.tsx --concurrency=2`.
   Jalankan `node` langsung; `npx` kadang diblokir PowerShell.

## 3. Membuat undangan baru
1. Kumpulkan data dari pengguna lalu tulis ulang dan minta persetujuan: jenis acara, nama, inisial monogram, hari + tanggal, jam per sesi, tempat + alamat, kalimat sapaan dan penutup. Cek hari dari tanggal dengan kode (lihat `references/STYLE.md` bagian 7). Jangan menulis ayat kitab suci kata per kata kecuali pengguna memberi teks resminya.
2. Pilih tema: `makeTheme(palet, ornamen, font)`, mis. `makeTheme("navyEmas", "eukaliptus", "modern")`. Untuk warna baru, salin satu palet di `kit/theme.tsx` dan ganti hex-nya (jaga `flower` kontras dengan `paper`).
3. Salin `stories/rani-dimas.tsx` ke file baru. Ganti isi `INV`. Bila jumlah bagian berubah, sesuaikan `SEC` (pusat tiap bagian di kartu, jarak ±1500 px), `SCROLL_KEYS` (kamera: diam ±60 frame, meluncur ±30 frame), dan frame `at` tiap elemen agar muncul sesudah kamera tiba. Pakai hanya komponen `kit/`.
4. Daftarkan di `entry.tsx` (komposisi baru, `durationInFrames` 450-600).
5. Pilot: render still di 6 frame (lihat bagian 5), periksa, lalu render penuh.

## 4. Aturan yang paling sering dilanggar
- Tiap layar punya benda yang sedang bergerak (ornamen tumbuh, nama ditulis, detik berganti, pin jatuh). Tidak ada layar diam lebih dari 2 detik.
- Tidak ada potong keras: pindah bagian = gulir kartu ber-easing. Tidak ada pantulan keras kecuali pin peta.
- Hari dan tanggal harus cocok; nama, tempat, dan peta fiktif atau milik pemesan sendiri, bukan tampilan aplikasi peta.
- Teks terbaca di HP: label kapital minimal 32 px, kalimat 44 px, di y 300-1500. Kelopak tidak menutupi teks.
- Foil: kilau tidak boleh menghapus huruf; emas hanya untuk nama, tanggal, monogram, garis.
- Cara periksa: render still satu per satu di frame amplop (20), nama (205), tanggal (280), hitung mundur (370), peta (462), penutup (590), lalu lembar kontak 360 px lebar dengan ffmpeg. Cari: kartu mengintip dari amplop, bagian kosong separuh layar, huruf terpotong tepi kartu, hari salah, angka "14" terbaca "I4".

## 5. Perintah render
```
node scripts/render.mjs Contoh out/undangan/contoh.mp4 --entry=src/styles/undangan/entry.tsx --concurrency=2
node node_modules/@remotion/cli/remotion-cli.js still src/styles/undangan/entry.tsx Sampul out/undangan/sampul.png --gl=angle
node node_modules/@remotion/cli/remotion-cli.js still src/styles/undangan/entry.tsx Contoh out/undangan/f205.png --frame=205 --gl=angle
ffmpeg -i out/undangan/contoh.mp4 -vf "select='eq(n\,20)+eq(n\,205)+eq(n\,280)+eq(n\,370)+eq(n\,462)+eq(n\,590)',scale=360:-1,tile=6x1" -frames:v 1 out/undangan/sheet.jpg
```
Render still satu per satu (lebih dari 3 sekaligus bisa menghasilkan frame putih). Bila still keluar putih atau kosong, ulangi.

## 6. Detail
Palet, set ornamen dan font, cara tiap benda beraksi, kamera, kesalahan umum, dan peta file ada di `references/STYLE.md`.
