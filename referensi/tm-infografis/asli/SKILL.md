---
name: typemotion-infografis
description: TypeMotion gaya Infografis Gerak. Video infografis bergerak (motion infographic / data story) di Remotion: angka odometer yang menggulung, grafik batang dan garis yang tumbuh, ikon yang berubah bentuk, koin jatuh ke toples, kalender melipat, di atas grid kertas krem dengan satu warna aksen. Pakai untuk "video infografis", "infografis gerak", "data story", "animated infographic", "motion graphics data video", explainer angka, edukasi keuangan, laporan bisnis, statistik dalam reel vertikal.
---

# Infografis Gerak

## 1. Yang dihasilkan
Video vertikal 1080x1920, 30 fps, dibuat dengan kode di Remotion (React). Tanpa aset luar: semua digambar dengan SVG/CSS, font Google (OFL).
Contoh yang disertakan: `stories/tabungan.tsx`, data story 19 detik "Rp10.000 sehari" (seminggu Rp70.000, sebulan 30 hari Rp300.000, setahun Rp3.650.000, dijumlah tanpa bunga, ajakan mulai hari ini). Ada juga still sampul 1080x1350.

## 2. Pasang
1. Salin folder `template/` di dalam skill ini ke folder project baru.
2. Di folder itu jalankan `npm ci` (perlu Node 20+ dan ffmpeg di PATH).
3. Cek contoh: `node scripts/render.mjs Contoh out/infografis/contoh.mp4 --entry=src/styles/infografis/entry.tsx --concurrency=2`.
   Jalankan `node` langsung; `npx` kadang diblokir PowerShell.

## 3. Membuat cerita baru
1. Kumpulkan datanya dan hitung sendiri. Tiap angka yang bukan hitungan sederhana dicek ke dua sumber; yang ragu dibuang. Tulis batasannya (mis. "tanpa bunga").
2. Tulis cerita 15-20 detik dan minta persetujuan pengguna sebelum membangun: hook di 2 detik pertama (pertanyaan atau aksi), satu angka baru tiap 3-4 detik, penutup berupa ajakan atau kesimpulan.
3. Pecah jadi beat: tiap beat punya eyebrow (label mono), ikon (`IconMorph`), dua baris teks (rumus + kalimat serif), dan panel visual.
4. Buat file baru di `stories/` dengan menyalin pola `tabungan.tsx`: satu nilai berjalan (`day`, `tahun`, `persen`...) yang menggerakkan Counter, grafik, dan penggaris sekaligus. Pakai hanya komponen dari `kit/`.
5. Daftarkan di `entry.tsx` (komposisi baru atau ganti komponen "Contoh"), render pilot beberapa detik dengan `--frames=0-120`, periksa still, lalu render penuh.

## 4. Aturan yang paling sering dilanggar
- Satu warna aksen saja, hanya untuk data yang sedang dibahas. Tidak ada navy, kotak kuning, gradien, atau glow.
- Angka besar harus sama dengan grafik di frame yang sama: hitung semuanya dari satu nilai, jangan animasikan terpisah.
- Format Indonesia: `rp()` menghasilkan "Rp3.650.000". Sumbu: `shortRp()` menghasilkan "300 rb", "2 jt".
- Teks terpenting di y 300-1520. Label minimal 28 px.
- Kamera diam; gerak hanya pada data. Transisi panel memakai `GridWipe`, teks memakai `MaskLine`. Tidak ada potong keras.
- Cara periksa: ambil still di 6 frame (hook, tiap beat, akhir), juga versi lebar 360 px. Periksa angka di tengah gulungan, label yang menumpuk, dan apakah tiap angka benar.

## 5. Perintah render
```
node scripts/render.mjs Contoh out/infografis/contoh.mp4 --entry=src/styles/infografis/entry.tsx --concurrency=2
node node_modules/@remotion/cli/remotion-cli.js still src/styles/infografis/entry.tsx Sampul out/infografis/sampul.png --gl=angle
node node_modules/@remotion/cli/remotion-cli.js still src/styles/infografis/entry.tsx Contoh out/infografis/f120.png --frame=120 --gl=angle
```

## 6. Detail
Palet, tipografi, zona layar, cara menggerakkan tiap komponen, kesalahan umum, dan peta file ada di `references/STYLE.md`.
