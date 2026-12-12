---
name: typemotion-korporat
description: TypeMotion gaya Profil Perusahaan. Video profil perusahaan dan lowongan kerja bergaya korporat modern di Remotion: grid 6 kolom yang bergeser dan berubah bentuk, satu bidang warna merek yang bermorf dari bagian ke bagian, potret tim ilustrasi semi-flat yang beragam dan berekspresi, ilustrasi kantor, angka pencapaian yang menghitung, garis waktu mendatar, kartu nilai budaya, kartu posisi dengan daftar syarat, dan strip cara melamar. Pakai untuk "video lowongan kerja", "video rekrutmen", "video profil perusahaan", "company profile video", "recruitment video", "hiring video", "employer branding" untuk HRD, perusahaan, agensi, startup; reel vertikal tanpa suara.
---

# Profil Perusahaan (korporat)

## 1. Yang dihasilkan
Video vertikal 1080x1920, 30 fps, dibuat dengan kode di Remotion (React). Semua digambar dengan SVG/CSS (tanpa foto
atau aset luar), font Google OFL (Geist + Spectral). Kit bisa diganti merek: warna, nama, bentuk logo di satu file.
Contoh yang disertakan: `stories/nusaKreatif.tsx`, 20 detik untuk perusahaan fiktif "PT Nusa Kreatif Digital":
hook "Kami sedang mencari kamu." (tiga potret tim + kursi kosong yang berubah jadi "kamu."), siapa kami (kantor,
berdiri 2019, 40 orang, 3 kota), perjalanan (garis waktu + kisi tim 4 jadi 40), budaya (3 nilai), posisi Desainer
Grafis + syarat, benefit, cara melamar ke `karier@nusakreatif.example`, batas akhir. Ada juga still sampul 1080x1350.

## 2. Pasang
1. Salin folder `template/` di dalam skill ini ke folder project baru.
2. Di folder itu jalankan `npm ci` (perlu Node 20+ dan ffmpeg di PATH).
3. Cek contoh: `node scripts/render.mjs Contoh out/korporat/contoh.mp4 --entry=src/styles/korporat/entry.tsx --concurrency=2`.
   Jalankan `node` langsung; `npx` kadang diblokir PowerShell.

## 3. Membuat cerita baru
1. Kumpulkan data perusahaan: nama, warna merek, tahun berdiri, jumlah orang, kota, 3 nilai, posisi, syarat (3-5),
   benefit (4), cara melamar, kontak, batas akhir. Data harus benar dan disetujui perusahaan; untuk demo, semua fiktif
   dan kontak memakai domain `.example`.
2. Tulis naskah 15-20 detik dan minta persetujuan pengguna sebelum membangun: hook di 2 detik pertama (kalimat yang
   menyapa calon pelamar + aksi), lalu satu bagian tiap 3-3,5 detik, tiap bagian satu judul 3-4 kata dengan satu kata kunci.
3. Ganti merek di `kit/tokens.ts` (`BRAND`: nama, warna, `shape` logo `kite | arch | stack`). Buat tim di `TEAM`
   (`kit/TeamPortrait.tsx`): beragam kulit, rambut/kerudung, kacamata, kerah.
4. Salin `stories/nusaKreatif.tsx` ke file baru. Atur waktu bagian di `B`, lalu tabel `MORPH`: satu persegi panjang
   per bagian, tempat bidang merek berada (ubin, pita, garis, kepala kartu, panel, kartu kontak). Teks putih
   diletakkan sesudah `<MorphBlock>` supaya di atasnya. Pakai hanya komponen dari `kit/`.
5. Daftarkan di `entry.tsx`, render pilot (`--frames=0-200`), periksa still, lalu render penuh.

## 4. Aturan yang paling sering dilanggar
- Satu warna merek + netral saja. Tiap judul tepat satu kata serif italik warna merek. Judul satu baris (3-4 kata, 92 px).
- Tokoh selalu beraksi: melambai, bicara, mengetik, menunjuk, mengangguk saat kartunya aktif. Hanya satu tangan terangkat per tokoh; tangan tidak menutupi wajah.
- MorphBlock harus sudah sampai sebelum teks putih di atasnya muncul. Konten bagian baru masuk 8 frame sebelum judulnya; tidak ada layar kosong.
- Teks penting di y 340-1500; isi minimal 33 px. Angka Indonesia ("1.284"), tanggal lengkap ("15 Desember 2026").
- Jangan memakai email, nomor, atau logo sungguhan di contoh; jangan meniru tampilan merek nyata.
- Cara periksa: still di 6-8 frame (hook, tiap bagian sesudah animasi selesai, satu frame transisi, akhir), lalu
  versi lebar 360 px. Cek judul yang terbungkus menabrak blok, teks putih di atas kertas, tangan dobel, ruang kosong.

## 5. Perintah render
```
node scripts/render.mjs Contoh out/korporat/contoh.mp4 --entry=src/styles/korporat/entry.tsx --concurrency=2
node node_modules/@remotion/cli/remotion-cli.js still src/styles/korporat/entry.tsx Sampul out/korporat/sampul.png --gl=angle
node node_modules/@remotion/cli/remotion-cli.js still src/styles/korporat/entry.tsx Contoh out/korporat/f120.png --frame=120 --gl=angle
```
Render still satu per satu; banyak proses sekaligus bisa menghasilkan frame putih.

## 6. Detail
Palet, tipografi, cara membangun potret, ruang, transisi, kesalahan umum, dan peta file ada di `references/STYLE.md`.
