---
name: typemotion-komik
description: TypeMotion gaya Komik Halftone. Video vertikal gaya komik halftone: halaman komik cetak yang hidup, panel bertinta tebal yang muncul dan dimasuki kamera, titik raster Ben-Day sungguhan, palet tinta cetak dengan salah cetak, balon kata, kotak narasi, efek bunyi tulisan tangan, dan garis kecepatan, dibuat dengan Remotion. Pakai saat diminta "video gaya komik", "komik halftone", "animasi komik", "motion comic", "comic book style video", "halftone comic reel", atau cerita pendek tanpa suara yang dibaca lewat panel. Cocok untuk komedi dengan plot twist, kisah aksi singkat, cerita lucu sehari-hari, dan teaser dengan kejutan.
---

# Komik Halftone

## 1. Yang dihasilkan

- Video 1080x1920, 30 fps, MP4, dibuat dengan Remotion + React (SVG murni; tidak butuh gambar dari luar).
- Cerita dibaca seperti komik: 3-4 halaman, tiap halaman 1-4 panel, kamera masuk ke panel aktif,
  halaman baru geser masuk di atas halaman lama. Bisa tanpa suara: balon kata dan kotak narasi cukup untuk dimengerti.
- Cerita contoh: `stories/juri-warung.tsx` "Pembeli Paling Rewel" (20 detik). Pembeli menggebrak meja warung dan
  komplain terus, koki tetap sabar, pembeli diam-diam mencatat; ternyata dia juri lomba masak dan koki menang piala.
- Still `Sampul` 1080x1350 untuk thumbnail feed.

## 2. Pasang

1. Salin folder `template/` di dalam skill ini ke folder project baru.
2. Di folder itu jalankan `npm ci` (Node 20.19+ atau 22.13+).
3. Cek contoh:
   `node node_modules/@remotion/cli/remotion-cli.js still src/styles/komik/entry.tsx Contoh out/komik/f120.png --frame=120 --gl=angle`
   Buka PNG-nya. Kalau terlihat halaman komik bertitik dengan dua tokoh, pemasangan beres.

## 3. Membuat cerita baru

1. Tulis cerita dulu dalam 4-8 beat (siapa, berbuat apa, twist di mana) dan minta persetujuan pengguna sebelum menggambar.
   Hook dalam 2 detik pertama harus aksi (gebrakan, teriakan, benda jatuh), bukan judul diam. Rehook tiap 3-4 detik
   (komplain baru, pertanyaan di kotak narasi, efek bunyi, panel baru).
2. Pecah beat menjadi halaman dan panel. Rumus aman: halaman 1 = satu panel splash untuk hook; halaman tengah = 2-4 panel;
   halaman terakhir = splash untuk twist. 15-20 detik total, tiap balon tampil minimal 1,5 detik sebelum kamera pergi.
3. Salin `stories/juri-warung.tsx` menjadi `stories/<nama>.tsx`. Pakai hanya komponen `kit/`.
   Tokoh baru: salin pola `Juri`/`Koki` di `kit/characters.tsx` (bentuk `Ink`, dua lengan `Arm`, ekspresi per alis/mata/mulut).
4. Untuk tiap panel: latar (`Wall`, `DarkBg`, `FocusLines`, `Burst`) -> tokoh `part="back"` -> `Counter` -> benda di meja ->
   tokoh `part="front"`. Tangan memegang benda: sasaran `ik()` + `holdDir()`.
5. Taruh `Balloon`, `CaptionBox`, `Sfx` di tingkat halaman (boleh melewati tepi panel). Atur kamera `cam` per halaman.
6. Daftarkan di `entry.tsx` (`Composition` dengan `durationInFrames`).
7. Render pilot beberapa detik (`--frames=0-90`), periksa, baru render penuh.

## 4. Aturan yang paling sering dilanggar (periksa tiap still)

- Semua nada dari titik raster (`Ink` + `T.*`); jangan memakai gradasi CSS atau blur.
- Close-up memakai `Scaled`, supaya ukuran titik tetap ukuran cetak.
- Hitung anggota tubuh: dua lengan per tokoh, tangan benar-benar di gagang benda, badan bawah tertutup meja atau tepi panel.
- Tiap tokoh di panel sedang beraksi (bicara, mengunyah, menulis, mengaduk, kaget); ekspresi sesuai situasi.
- Balon tidak menutupi wajah; ekor menunjuk mulut. Teks layar di y 300-1500:
  `layar_y = (halaman_y - kamera_y) * skala + 960`, dan lebar terlihat = 1080 / skala.
- Tidak ada potong keras: panel geser masuk, halaman baru `PageSlide`.
- Semua dari nomor frame (`useCurrentFrame`, `random(seed)`), tanpa `Math.random()`.
- Merek, tempat, dan tokoh fiktif.

Cara periksa: render still di 6 frame (hook, tiap halaman, twist, akhir), lihat juga versi lebar 360 px
(seukuran layar HP): balon harus tetap terbaca, raster tetap terlihat sebagai titik.

## 5. Perintah render

```
node scripts/render.mjs Contoh out/komik/contoh.mp4 --entry=src/styles/komik/entry.tsx --concurrency=2
node node_modules/@remotion/cli/remotion-cli.js still src/styles/komik/entry.tsx Sampul out/komik/sampul.png --gl=angle
node node_modules/@remotion/cli/remotion-cli.js still src/styles/komik/entry.tsx Contoh out/komik/f120.png --frame=120 --gl=angle
```

Jalankan `node` langsung (bukan `npx`). Pilot: tambahkan `--frames=0-90` pada perintah pertama.
Lembar kontak: `ffmpeg -i f1.png -i f2.png ... -filter_complex hstack=inputs=6 sheet.jpg`.

## 6. Rujukan

Detail palet, cara membangun tokoh, tempat, suasana, kamera, daftar kesalahan, dan peta file ada di `references/STYLE.md`.
