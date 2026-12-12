---
name: typemotion-kartun
description: TypeMotion gaya Kartun Datar 2D. Video vertikal kartun datar 2D modern: tokoh bertulang dengan pustaka pose, lip-sync bentuk mulut per kata, kedip dan alis yang berakting, squash & stretch, ancang-ancang, smear frame, warna rata dengan satu bayangan dan rim, latar 2D berlapis parallax, dibuat dengan Remotion (SVG murni). Pakai saat diminta "video kartun 2D", "animasi kartun datar", "kartun flat", "animasi karakter 2D", "flat 2D cartoon video", "2D character animation reel", atau sketsa lucu tanpa suara dengan dialog di balon kata. Cocok untuk komedi situasi sehari-hari, pertemuan tak terduga, cerita dua tokoh, iklan dengan tokoh maskot, dan konten edukasi bertokoh.
---

# Kartun Datar 2D

## 1. Yang dihasilkan

- Video 1080x1920, 30 fps, MP4, Remotion + React, semua digambar dengan SVG dari kode (tanpa gambar luar).
- Tokoh 2D bertulang yang berakting: bicara dengan mulut sinkron ke teks, kedip, alis, tangan yang benar-benar
  memegang benda (IK), jalan, duduk di kendaraan, tos kepalan dengan benturan.
- Cerita contoh: `stories/ojol-teman-sd.tsx` "Penumpang Hari Ini" (20 detik, tanpa suara). Pengemudi ojek fiktif
  menjemput penumpang, menyerahkan helm, lalu sadar penumpangnya teman SD; aib lama terbongkar, canggung,
  tertawa, tos kepalan, lalu berangkat bersama.
- Still `Sampul` 1080x1350 untuk thumbnail.

## 2. Pasang

1. Salin folder `template/` di dalam skill ini ke folder project baru.
2. Di folder itu jalankan `npm ci` (Node 20.19+ atau 22.13+).
3. Cek contoh:
   `node node_modules/@remotion/cli/remotion-cli.js still src/styles/kartun/entry.tsx Contoh out/kartun/f120.png --frame=120 --gl=angle`
   Buka PNG-nya. Kalau terlihat dua tokoh kartun dan motor di jalan kampung, pemasangan beres.

## 3. Membuat cerita baru

1. Tulis cerita dulu (siapa, mau apa, kejutan, penutup) dalam 6-8 beat dan minta persetujuan pengguna.
   Hook dalam 2 detik pertama = aksi (kendaraan mengerem, benda jatuh, teriakan) + kartu/balon yang memancing tanya.
   Rehook tiap 3-4 detik: ucapan baru, reaksi besar, bunyi, perubahan ekspresi.
2. Tulis dialog pendek (maks 2 baris, ±20 huruf per baris). Tiap kalimat: `speak("teks", frameMulai, 2.4-3.2)`.
3. Salin cerita contoh menjadi `stories/<nama>.tsx`, pakai hanya `kit/`.
   - Tokoh baru: buat `Design` baru di `kit/character.tsx` (proporsi, baju, rambut/helm, kacamata, kumis).
   - Per tokoh tulis fungsi `pose(frame)` (badan, kepala, squash) dan `face(frame)` (mata, alis, mulut = `mouthOf`).
   - Lengan: `armTrack(frame, kunci, fkWrist)`; kunci `{ w: titikDunia }` untuk memegang/menyentuh, `{ fk: pose }` untuk gestur.
   - Tempat: susun lapisan parallax (`Layer depth`) seperti `kit/street.tsx`.
   - Kamera: `camPath` dengan zoom kecil; ganti adegan hanya lewat `Swish`.
4. Taruh `Bubble` (dengan `line`, `tail = toScreen(cam, query(tokoh).mouth)`, `name`), `Sfx`, `Card` di svg layar.
5. Daftarkan di `entry.tsx` (`Composition` "Contoh" dengan `durationInFrames`, `Still` "Sampul").
6. Render pilot beberapa detik (`--frames=0-90`), periksa, baru render penuh.

## 4. Aturan yang paling sering dilanggar (periksa tiap still)

- Hitung anggota tubuh tiap shot: dua lengan, dua kaki per tokoh, tidak ada tangan tokoh lain yang menembus.
  Gestur kaget/defensif dekat badan sendiri; dua tokoh yang saling menunjuk pakai ketinggian lengan berbeda.
- Tangan yang memegang/menyentuh benda WAJIB IK ke titik benda; gambar benda lalu `layer="hand"` di atasnya.
- Tokoh berdiri menapak tanah (otomatis), tokoh duduk memakai `sit` + pijakan kaki; kaki utuh atau terpotong frame dengan jelas.
- Tiap tokoh selalu beraksi dan ekspresinya sesuai situasi; mulut hanya bergerak saat tokoh itu bicara.
- Warna rata + satu bayangan; jangan gradasi, blur, tekstur kertas, atau titik raster (itu gaya lain).
- Balon kata di y 300-1500, tidak menutupi wajah/tangan, tidak dua balon bertumpuk; ekor ke mulut penutur.
- Tidak ada potong keras; semua dari nomor frame (`useCurrentFrame`, `random(seed)`), tanpa `Math.random()`.
- Merek, aplikasi, tempat, dan tokoh fiktif; UI (kartu notifikasi) buatan sendiri.

Cara periksa: render still di 6 frame (hook, tiap beat, klimaks, akhir), lihat juga versi lebar 360 px
(seukuran layar HP): balon tetap terbaca, wajah dan tangan tetap jelas.

## 5. Perintah render

```
node scripts/render.mjs Contoh out/kartun/contoh.mp4 --entry=src/styles/kartun/entry.tsx --concurrency=2
node node_modules/@remotion/cli/remotion-cli.js still src/styles/kartun/entry.tsx Sampul out/kartun/sampul.png --gl=angle
node node_modules/@remotion/cli/remotion-cli.js still src/styles/kartun/entry.tsx Contoh out/kartun/f120.png --frame=120 --gl=angle
```

Jalankan `node` langsung (bukan `npx`). Pilot: tambahkan `--frames=0-90` pada perintah pertama.
Render still satu per satu (lebih dari 3 proses sekaligus bisa menghasilkan frame putih; ulangi yang putih).
Lembar kontak: `ffmpeg -i f1.png ... -i f6.png -filter_complex hstack=inputs=6 sheet.jpg`.

## 6. Rujukan

Palet, cara membangun tokoh dan wajah, tempat, cahaya, kamera, tabel kesalahan, dan peta file ada di `references/STYLE.md`.
