---
name: typemotion-logo
description: TypeMotion gaya Logo Reveal. Kit intro dan outro logo premium untuk logo apa pun, dibuat dengan kode (Remotion + React Three Fiber) - garis logo tergambar pena bercahaya lalu terisi warna, kepingan logo terbang dan menyatu dengan kilau, logo timbul 3D (ekstrusi dari path SVG) di studio dengan pantulan lantai, plus kartu penutup dengan akun sosial dan situs. Pakai saat diminta "logo reveal", "intro logo", "outro logo", "animasi logo", "logo animation", "logo intro", "3D logo reveal", "end card", "bumper YouTube". Cocok untuk intro/outro video usaha, YouTuber, kreator; format 9:16, 1:1, dan 16:9.
---

# Logo Reveal

## 1. Hasilnya

Video 30 fps tanpa suara dari kode, tanpa foto atau aset internet. Masukan: path SVG logo (atau bentuk sederhana),
nama merek, tagline, akun sosial, situs, warna. Tiga resep + kartu penutup, tiap resep sekitar 5 detik:

- **Garis** (`LineDraw`): pena bercahaya menelusuri garis logo dengan bunga api, warna naik seperti cairan, nama menyala.
- **Kepingan** (`Assemble`): keping logo terbang melengkung, mendarat dengan "klik" (pantulan, cincin, getar), sapuan kilau.
- **Timbul** (`Emboss3D`): logo diekstrusi 3D, berputar menghadap kamera di studio, pantulan lantai, nama emas.
- **Penutup** (`EndCard`): logo, tagline, kapsul akun sosial dan situs.

Contoh yang disertakan: merek fiktif "Kopi Teduh", 18 detik 1080x1920 (`stories/kopiTeduh.tsx`): ketiga resep
berurutan dengan label "Gaya 1/3", transisi lingkaran dari pusat logo, lalu kartu penutup. Juga komposisi terpisah
tiap resep (9:16), `GarisKotak` 1080x1080, `GarisLebar` 1920x1080, dan still `Sampul` 1080x1350.

## 2. Pasang

1. Salin folder `template/` di dalam skill ini ke folder project baru.
2. Di folder itu jalankan `npm ci` (butuh Node 20+ dan ffmpeg di PATH).
3. Cek contoh: `node scripts/render.mjs Contoh out/logo/contoh.mp4 --entry=src/styles/logo/entry.tsx --concurrency=2`.
   Jalankan `node` langsung, bukan `npx` (bisa diblokir PowerShell).

## 3. Logo baru

1. Kumpulkan dulu dan minta persetujuan pemilik: file logo (SVG), nama merek, tagline, akun sosial, situs, warna,
   format (9:16 / 1:1 / 16:9), resep mana, durasi. Logo harus milik pembeli atau fiktif; jangan meniru logo merek lain.
2. Siapkan path: di editor vektor, ubah semua garis (stroke) jadi bentuk, gabungkan per bagian logo (3-8 keping
   paling bagus untuk resep kepingan), muatkan ke kotak 200x200 dan tengahkan. Salin atribut `d` tiap path.
   Logo yang hanya teks: ubah huruf jadi outline, satu huruf = satu keping.
3. Salin `stories/kopiTeduhLogo.ts` jadi `stories/<merek>Logo.ts`. Isi `parts` (id, `d`, `fill` untuk latar terang,
   `fillDark` untuk latar gelap, `finish` untuk 3D: metal/gloss/satin), teks, dan `colors`.
   Urutan `parts` = urutan pena menggambar.
4. Untuk satu intro: daftarkan di `entry.tsx`, mis. `<LineDraw spec={MEREK} />` dengan ukuran yang diminta
   (1080x1920, 1080x1080, atau 1920x1080; tata letak menyesuaikan sendiri). Untuk video pamer: salin
   `stories/kopiTeduh.tsx`, ganti spec dan tabel `BEATS`.
5. Waktu bisa diubah lewat prop `t` (mis. `t={{ traceEnd: 50 }}` untuk pena lebih cepat). Kartu penutup: `steamFrom`
   = id keping tempat uap naik (logo tanpa cangkir: pilih keping lain).
6. Render pilot: 4-6 still dulu (perintah di bawah), periksa, lalu render penuh.

## 4. Aturan yang paling sering dilanggar (periksa tiap still)

- Frame 0 sudah ada gerak (pena menggambar / keping terbang / logo berputar), bukan judul diam.
- Logo terbaca di latar: warna `fillDark` di resep gelap, `fill` di resep terang. Logo akhir diam dan utuh.
- Nama dan tagline tidak menabrak logo atau pantulan 3D; teks di y 300-1500 pada 9:16, minimal 34 px.
- 3D: tidak ada garis cakrawala keras, logam tidak cokelat gelap, pantulan lebih redup dari logo.
- Tidak ada potong keras dan tidak ada orbit kamera; logo yang berputar.
- Kartu penutup memakai ikon generik, bukan ikon aplikasi nyata.
- Periksa versi kecil: `ffmpeg -i f.png -vf scale=360:-1 kecil.png`, lalu lihat. Label dan kontak harus terbaca.

## 5. Perintah render

```
node scripts/render.mjs Contoh out/logo/contoh.mp4 --entry=src/styles/logo/entry.tsx --concurrency=2
node scripts/render.mjs GarisLebar out/logo/garis-lebar.mp4 --entry=src/styles/logo/entry.tsx --concurrency=2
node node_modules/@remotion/cli/remotion-cli.js still src/styles/logo/entry.tsx Sampul out/logo/sampul.png --gl=angle
node node_modules/@remotion/cli/remotion-cli.js still src/styles/logo/entry.tsx Contoh out/logo/f120.png --frame=120 --gl=angle
```

Banyak still: `remotion-cli.js bundle src/styles/logo/entry.tsx --out-dir=out/logo/bundle` sekali, lalu
`still out/logo/bundle <Komposisi> ...` per frame, berurutan (lebih dari 3 proses sekaligus bisa memberi frame putih;
ulang frame yang putih).

## 6. Rujukan

Palet, cara menyiapkan keping, cahaya tiap resep, tata letak, kesalahan umum, dan peta file: `references/STYLE.md`.
