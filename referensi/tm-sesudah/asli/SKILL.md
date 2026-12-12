---
name: typemotion-sesudah
description: TypeMotion gaya Sebelum–Sesudah. Video sebelum-sesudah (before/after) untuk usaha jasa di Remotion, dengan ilustrasi semi-flat hangat yang digambar kode, slider yang diseret tangan, sapuan diagonal berbusa, layar terbelah, dan barang yang bergerak sendiri ke tempatnya (noda larut di bawah busa, kilau). Pakai untuk "video sebelum sesudah", "video before after", "before after reel", "makeover video", "transformasi jasa bersih-bersih", untuk jasa kebersihan, renovasi, salon, barbershop, cuci mobil, laundry, desain interior, dalam reel vertikal 15-20 detik.
---

# Sebelum–Sesudah

## 1. Yang dihasilkan
Video vertikal 1080x1920, 30 fps, dibuat dengan kode di Remotion (React + SVG). Tanpa foto atau aset luar: ruangan, barang, tangan, busa, dan kilau digambar dengan kode; font Google (OFL). Tanpa suara: caption dan chip SEBELUM/SESUDAH sudah cukup.
Contoh yang disertakan: `stories/rapikilat.tsx`, 18 detik, jasa bersih-bersih fiktif "Rapi Kilat": hook "Ini kamar kamu?" dengan slider yang diseret tangan lalu menjepret ke tengah, sepatu dekil jadi kinclong lewat sapuan berbusa dan sikat, sofa bernoda kopi berubah sendiri (busa, noda larut, bantal melompat ke tempatnya), penutup layar terbelah + "mulai Rp75.000" + tombol "Pesan jadwal" ditekan. Ada juga still sampul 1080x1350.

## 2. Pasang
1. Salin folder `template/` di dalam skill ini ke folder project baru.
2. Di folder itu jalankan `npm ci` (perlu Node 20+ dan ffmpeg di PATH).
3. Cek contoh: `node scripts/render.mjs Contoh out/sesudah/contoh.mp4 --entry=src/styles/sesudah/entry.tsx --concurrency=2`.
   Jalankan `node` langsung; `npx` kadang diblokir PowerShell.

## 3. Membuat video baru
1. Kumpulkan dari pengguna: nama usaha, 2-3 layanan yang mau dipamerkan, apa yang berubah di tiap layanan, lama kerja, harga mulai, ajakan. Merek dan harga harus milik pengguna atau fiktif.
2. Tulis alur 15-20 detik dan minta persetujuan sebelum membangun: hook di 2 detik pertama (pertanyaan "Ini ... kamu?" di atas keadaan SEBELUM), satu layanan tiap 4-5 detik dengan alat banding yang BERBEDA (slider, wipe, transformasi), penutup dengan harga + tombol. Rehook tiap 3-4 detik (tangan masuk, sapuan, barang melompat, chip muncul).
3. Re-skin: ubah `kit/tokens.ts` (BRAND, palet `C`, `FONT`). Jangan ubah komponen untuk sekadar ganti warna.
4. Adegan baru (mis. kursi salon, mobil, dapur): buat file di `kit/scenes/` sebagai komponen `MorphProps` (`t` 0 = sebelum, 1 = sesudah) mengikuti pola `Bedroom.tsx`: dinding/lantai dicampur `mix()`, barang = daftar pose berantakan -> rapi, kain = `morphPts`, kotoran = `blobPts` yang memudar, semua id lewat `useUid()`. Lalu `sceneFromMorph(Adegan, 960, 1000)`.
5. Salin `stories/rapikilat.tsx` jadi cerita baru; ganti adegan dan jadwal `T`. Pakai hanya komponen dari `kit/`.
6. Daftarkan di `entry.tsx`, render pilot (`--frames=0-150`), periksa still, lalu render penuh.

## 4. Aturan yang paling sering dilanggar
- SEBELUM harus jelas lebih kusam (lapisan suram, debu, barang miring), SESUDAH hangat dan berkilau, tapi keduanya tetap tempat yang SAMA: posisi perabot tidak pindah.
- Satu tangan saja, lengan keluar frame, tangan tidak menutupi teks tombol atau caption. Hitung jari.
- Tiap beat memakai alat banding berbeda; transisi antar-beat `WipeReveal`, tanpa potong keras.
- Semua id SVG lewat `useUid()`, kalau tidak gradien SESUDAH memakai warna SEBELUM.
- Teks penting di y 300-1500: caption 72 px (hook tulisan tangan 104 px), chip 40 px. Bagian bawah hanya `StepBar`.
- Jangan meniru tampilan aplikasi atau merek nyata; logo sepatu/produk harus bentuk generik.
- Cara periksa: still di 6 frame (hook, slider di tengah dengan chip, wipe di tengah, transformasi dengan busa, sesudah transformasi, penutup), juga diperkecil ke lebar 360 px. Cek tangan dobel, noda tertutup barang, chip menabrak caption, panel split menyisakan putih. Render still berurutan; lebih dari 3 sekaligus bisa menghasilkan frame putih, ulang yang putih.

## 5. Perintah render
```
node scripts/render.mjs Contoh out/sesudah/contoh.mp4 --entry=src/styles/sesudah/entry.tsx --concurrency=2
node node_modules/@remotion/cli/remotion-cli.js still src/styles/sesudah/entry.tsx Sampul out/sesudah/sampul.png --gl=angle
node node_modules/@remotion/cli/remotion-cli.js still src/styles/sesudah/entry.tsx Contoh out/sesudah/f120.png --frame=120 --gl=angle
```

## 6. Detail
Palet, cara membangun adegan dan tangan, alat banding, kesalahan umum, dan peta file ada di `references/STYLE.md`.
