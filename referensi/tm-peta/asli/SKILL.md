---
name: typemotion-peta
description: TypeMotion gaya Peta Rute. Video peta rute ilustrasi (illustrated route map video) di Remotion: peta kota 2.5D buatan sendiri dengan gedung yang menyembul, jalan berhierarki, sungai, taman, pin yang jatuh memantul, garis rute yang tergambar sendiri, motor antar yang mengikuti rute, lingkaran radius antar yang meluas, label jarak/waktu, kompas, legenda, dan kartu jam buka. Pakai untuk "video peta", "peta rute", "animasi lokasi toko", "area antar gratis", "route map animation", "animated map video", "delivery radius video", promosi buka cabang, lokasi kuliner, kurir, properti, wisata, dalam reel vertikal.
---

# Peta Rute

## 1. Yang dihasilkan
Video vertikal 1080x1920, 30 fps, dibuat dengan kode di Remotion (React + SVG). Tanpa aset luar dan tanpa data peta nyata: kota, jalan, dan landmark digambar dari daftar data yang kamu tulis sendiri. Font Google (OFL).
Contoh yang disertakan: `stories/kedaiTeduh.tsx`, 19 detik tanpa suara. Kedai kopi fiktif "Kedai Teduh" buka cabang kedua: pin "Cabang baru!" jatuh, dua kedai terlihat, rute 3,5 km tergambar, lingkaran "Gratis antar radius 3 km" meluas, motor mengantar kopi ke rumah, kartu jam buka, ajakan "Mampir, ya!". Ada juga still sampul 1080x1350.

## 2. Pasang
1. Salin folder `template/` di dalam skill ini ke folder project baru.
2. Di folder itu jalankan `npm ci` (perlu Node 20+ dan ffmpeg di PATH).
3. Cek contoh: `node scripts/render.mjs Contoh out/peta/contoh.mp4 --entry=src/styles/peta/entry.tsx --concurrency=2`.
   Jalankan `node` langsung; `npx` kadang diblokir PowerShell.

## 3. Membuat cerita baru
1. Tanyakan datanya: nama usaha, lokasi (cukup relatif: dekat sungai, di jalan raya, seberang pasar), jarak antar, jam buka, ajakan. Semua nama tempat fiktif atau milik pengguna sendiri.
2. Tulis cerita 15-20 detik dan minta persetujuan pengguna sebelum membangun: hook di 2 detik pertama (pin jatuh + judul), satu benda peta baru tiap 3-4 detik, penutup kartu info + ajakan.
3. Gambar kampungnya sebagai data: salin `buildMap()` dari contoh, ubah `XS`/`YS`, kelas jalan, sungai (`pts` + `width`), taman, landmark, dan titik-titik penting (`P`). Beri `id` + `name` pada jalan yang disebut.
4. Tulis rute sebagai daftar titik yang menempel di jalan (belok di simpang). Hitung jarak dari `routeLength(pts) / satuanPerKm` dan menit dari kecepatan motor; tulis angka yang sama di label dan judul.
5. Pecah jadi beat dan isi tabel waktu `T` serta kunci kamera `KEYS` (`camAt`). Pakai hanya komponen dari `kit/`: `MapView`, `Pin`, `Route`, `Vehicle`, `Radius`/`RadiusDim`, `Label`, `Person`, `Headline`, `Legend`, `InfoCard`, `CTA`, `Compass`.
6. Daftarkan di `entry.tsx`, render pilot beberapa detik dengan `--frames=0-120`, periksa still, lalu render penuh.

## 4. Aturan yang paling sering dilanggar
- Jangan meniru aplikasi peta nyata (warna, ikon pin, tata letak kartu). Pakai palet dan bentuk dari `tokens.ts`.
- Rute selalu lewat jalan; motor berhenti di jalan depan tujuan, bukan di tengah kavling atau dekat air.
- Label tidak boleh menutupi aksi: `hideAt` saat motor mulai jalan, atau `below`.
- Satu fokus per beat; yang lain diredupkan (`RadiusDim`, `dim`) atau disembunyikan.
- Tiap orang di peta selalu bergerak (melambai, bersorak, memegang cangkir); dua lengan, dua kaki, kaki di tanah.
- Judul di y 330-680, kartu info 880-1300, tombol ajakan 1330-1480. Teks penting minimal 34 px.
- Cara periksa: ambil still di 6 frame (hook, tiap beat, akhir), juga versi lebar 360 px. Periksa label yang bertumpuk, motor di atas air, pin tertutup judul, angka jarak/menit yang tidak cocok.

## 5. Perintah render
```
node scripts/render.mjs Contoh out/peta/contoh.mp4 --entry=src/styles/peta/entry.tsx --concurrency=2
node node_modules/@remotion/cli/remotion-cli.js still src/styles/peta/entry.tsx Sampul out/peta/sampul.png --gl=angle
node node_modules/@remotion/cli/remotion-cli.js still src/styles/peta/entry.tsx Contoh out/peta/f120.png --frame=120 --gl=angle
```
Render still satu per satu; terlalu banyak proses sekaligus bisa menghasilkan frame putih.

## 6. Detail
Palet, cara membangun peta, tokoh, kamera, kesalahan umum, dan peta file ada di `references/STYLE.md`.
