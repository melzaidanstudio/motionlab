---
name: typemotion-kolase
description: TypeMotion gaya Kolase Zine. Video vertikal gaya kolase zine: halaman fotokopi di atas meja, potongan kertas sobek bertepi serat, selotip dan washi, staples, cap karet, huruf surat kaleng (ransom note) campur font, cetak risograf dua warna bertumpuk, coretan spidol, semua ditempel satu per satu dengan gerak stop-motion on twos, dibuat dengan Remotion. Pakai saat diminta "video gaya kolase", "gaya zine", "scrapbook", "kolase kertas", "collage zine style video", "ransom note text", "cut paper stop motion reel". Cocok untuk listicle, tips, daftar langkah, ringkasan, kutipan, dan konten anak muda tanpa suara.
---

# Kolase Zine

## 1. Yang dihasilkan

- Video 1080x1920, 30 fps, MP4, dibuat dengan Remotion + React (HTML + SVG; semua digambar dengan kode, tanpa foto).
- Tiap butir cerita = satu halaman zine. Halaman lama disobek dua dan terlempar, halaman berikut sudah di bawahnya.
- Cerita contoh: `stories/pagi-ringan.tsx` "3 kebiasaan pagi yang bikin hari lebih ringan" (18,5 detik):
  hook weker berdering + "PAGIMU BERAT?", lalu 1) minum segelas air, 2) rapikan tempat tidur,
  3) tulis satu hal yang mau diselesaikan hari ini, penutup "HAL KECIL, HARI RINGAN."
- Still `Sampul` 1080x1350 untuk thumbnail feed.

## 2. Pasang

1. Salin folder `template/` di dalam skill ini ke folder project baru.
2. Di folder itu jalankan `npm ci` (Node 20.19+ atau 22.13+). Font Google diambil saat render, jadi perlu internet.
3. Cek contoh:
   `node node_modules/@remotion/cli/remotion-cli.js still src/styles/kolase/entry.tsx Contoh out/kolase/f200.png --frame=200 --gl=angle`
   Buka PNG-nya. Kalau terlihat halaman kertas dengan angka "1" sobek, judul huruf potongan, dan tokoh piyama minum, pemasangan beres.

## 3. Membuat cerita baru

1. Tulis cerita dulu: hook (aksi atau pertanyaan, bukan judul diam) + 3-5 butir + penutup satu kalimat.
   Minta persetujuan pengguna sebelum menggambar.
2. Pecah jadi halaman: 1 halaman per butir, 3,5-4 detik per halaman (100-120 frame), penutup 2,5-3 detik.
   Di tiap halaman rencanakan: angka besar + judul surat kaleng (detik 0-1), aksi tokoh (1-3), rehook kedua
   (cap, slip ketik, catatan spidol, panah) di detik ~2,5-3.
3. Salin `stories/pagi-ringan.tsx` menjadi `stories/<nama>.tsx`. Pakai hanya komponen `kit/`.
   Tiap halaman = komponen dengan `<PageSheet>`; letakkan benda dengan `<Place x y at rot seed>` (koordinat halaman 980x1770).
4. Urutan lapis per halaman: latar `RisoBlobs`/`Sun` -> benda belakang -> tokoh (`part="body"` bila ada benda di depannya)
   -> benda depan -> lengan (`part="arms"`) -> teks, cap, coretan.
5. Atur `PAGES` (frame awal tiap halaman) dan `DURATION`. Halaman disobek otomatis 14 frame di akhir tiap halaman.
6. Daftarkan di `entry.tsx` (`Composition` dengan `durationInFrames`).
7. Render pilot (`--frames=0-120`), periksa, baru render penuh.

## 4. Aturan yang paling sering dilanggar (periksa tiap still)

- Semua gerak on twos (`twos`, `step`, `slap`); benda ditempel atau digambar, tidak pernah fade.
- Hanya toner + pink, biru, kuning risograf (+ kraft, kulit, merah cap). Tinta riso pakai `<Riso>` (multiply).
- Teks harus terbaca di layar HP 360 px: ransom minimal 90 px, slip ketik minimal 42 px, catatan spidol minimal 46 px.
- Teks layar di y 300-1500 (titik halaman y + 75) dan tidak menutupi wajah tokoh.
- Hitung anggota tubuh: satu kepala, dua lengan; badan bawah ditutup benda atau berakhir di sobekan pinggang.
  Benda yang dipegang lewat `hold`; tangan di depan selimut/catatan lewat `part="arms"`.
- Tiap tokoh selalu beraksi (menguap, mengucek mata, minum, menarik selimut, menulis, merentang tangan) dengan ekspresi yang cocok.
- Semua acak dari `rnd(seed)` / `random()`, tanpa `Math.random()`. Merek dan tokoh fiktif. Tips umum saja, tanpa klaim angka kesehatan.

Cara periksa: render still di 6 frame (hook, tiap halaman, sobekan, akhir), lihat juga versi lebar 360 px.

## 5. Perintah render

```
node scripts/render.mjs Contoh out/kolase/contoh.mp4 --entry=src/styles/kolase/entry.tsx --concurrency=2
node node_modules/@remotion/cli/remotion-cli.js still src/styles/kolase/entry.tsx Sampul out/kolase/sampul.png --gl=angle
node node_modules/@remotion/cli/remotion-cli.js still src/styles/kolase/entry.tsx Contoh out/kolase/f120.png --frame=120 --gl=angle
```

Jalankan `node` langsung (bukan `npx`). Render still satu per satu (banyak proses sekaligus bisa memberi frame putih).
Lembar kontak: `ffmpeg -i f1.png ... -i f6.png -filter_complex hstack=inputs=6 sheet.jpg`.

## 6. Rujukan

Palet, tokoh, tempat, suasana, kamera, daftar kesalahan, dan peta file ada di `references/STYLE.md`.
