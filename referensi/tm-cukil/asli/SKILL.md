---
name: typemotion-cukil
description: TypeMotion gaya Cukil Kayu. Video vertikal gaya Cukil Kayu di Remotion. Setiap frame tampak seperti cetakan blok kayu atau linoleum, dengan 2-3 tinta datar (indigo, merah, hitam) di kertas cetak, bayangan dari guratan pahat putih, tinta tidak rata, salah register, gerak per 3 frame, transisi rol tinta dan tekan cetakan. Pakai saat diminta "video gaya cukil kayu", "gaya cukil", "gaya linocut", "gaya cetak grafis", "woodcut style video", "linocut animation", "printmaking reel". Cocok untuk puisi visual, dongeng, kisah rakyat atau nelayan/petani, kutipan, dan cerita pendek tanpa suara yang puitis.
---

# Visual Cukil Kayu

## 1. Hasil

- Video 1080x1920, 30 fps, Remotion (React + SVG). Semua digambar dengan kode, tanpa gambar atau aset luar.
- Contoh: `stories/nelayan.tsx`, puisi visual "Subuh" 19,7 detik tanpa suara. Nelayan mendorong perahu sebelum
  subuh, mendayung dengan lentera di laut gelap, wajahnya dekat diterangi lentera, menebar jala, fajar merah naik saat jala penuh ikan, lalu pulang
  disambut istri dan anak. Enam baris puisi tampil sebagai huruf pahat. Ada juga still sampul 1080x1350.

## 2. Pasang

1. Salin folder `template/` di dalam skill ini ke folder project baru.
2. Di folder itu jalankan `npm ci` (perlu Node 20+ dan ffmpeg di PATH).
3. Cek render contoh dengan perintah di langkah 5. Kalau `npx` diblokir PowerShell, jalankan `node` langsung.

## 3. Membuat cerita baru

1. Tulis cerita atau puisinya dulu (4-8 beat, 15-30 detik) dan minta persetujuan pengguna sebelum menggambar.
   Hook di 2 detik pertama: buka dengan aksi, misalnya tokoh sedang mendorong, berlari, atau melempar. Jangan buka
   dengan judul diam. Ganti kejadian tiap 3-4 detik.
2. Pecah jadi shot. Tiap shot berisi satu kejadian, satu `Plank` (1-2 baris, maksimal sekitar 20 huruf per baris),
   dan tokoh yang terus beraksi. Selipkan satu shot dekat wajah (`Potret`) di momen paling emosional.
3. Buat `src/styles/cukil/stories/<nama>.tsx` dengan pola `nelayan.tsx`. Tiap shot adalah komponen `({ f })`, dan
   gerak memakai `t = onThrees(f)`. Urutan gambar: langit, cahaya, pita laut belakang, `Jukung part="back"`,
   `Orang` (lambung depan lewat `between`, benda dipegang lewat `held`), pita laut depan, `Plank`.
   Susun dengan `sequence([...])` dan putar dengan `<PrintReel>`.
4. Hanya impor dari `kit/` dan `src/core/`. Benda baru dibuat dari generator di `kit/gouge.ts`: isi bentuk dengan
   tinta, lalu potong guratan berwarna kertas di dalamnya (`clipPath`).
5. Daftarkan di `entry.tsx`, render pilot beberapa detik (`--frames=0-120`), cek still, lalu render penuh.

## 4. Aturan yang paling sering dilanggar

- Hanya kertas + indigo + merah + hitam. Tidak ada gradasi, blur, atau bayangan lembut. Terang-gelap dibuat dari
  lebar guratan.
- Semua gerak memakai `onThrees`. Gerak halus 30 fps menghilangkan rasa cetakan.
- Bungkus tiap warna dengan `<Ink c="...">` supaya salah register bekerja.
- Tokoh hitam di atas indigo wajib memakai garis putih pemisah (`halo`, sudah default).
- Tokoh tidak boleh kaku: tekuk lutut, siku, dan punggung (`hunch`), pakai `turn` 0.4-0.6 supaya wajah terlihat,
  dan gerak kerja memakai siklus ancang-ancang, aksi cepat, tahan (bukan bolak-balik sinus).
- Langit malam tidak boleh bergurat mendatar seperti laut: pakai `NightSky center` (memancar) atau `dome` (busur).
- Tangan harus menyentuh benda: posisikan benda dari `joints(...).handN/handF`. Hitung lengan dan kaki tiap shot
  supaya tidak ada yang dobel. Tokoh duduk di perahu memakai `noLegs`, dan kaki tokoh berdiri tertutup lambung lewat `between`.
- Caption di y 250-560, papan hitam atau merah (jangan indigo di langit indigo), tidak menutupi wajah.
- Cara periksa: ekstrak 6 frame tersebar dari video, lihat juga pada lebar 360 px. Huruf, wajah, dan tangan harus
  terbaca. Cek frame transisi `press`: lembar baru harus sudah bertinta dan cetakan lama terlihat di sisinya; tidak boleh
  ada frame kertas kosong.
- Render still satu per satu. Lebih dari ~3 proses sekaligus bisa menghasilkan frame putih, jadi render ulang kalau
  ada frame kosong.

## 5. Perintah render

```
node scripts/render.mjs Contoh out/cukil/contoh.mp4 --entry=src/styles/cukil/entry.tsx --concurrency=2
node scripts/render.mjs Contoh out/cukil/pilot.mp4 --entry=src/styles/cukil/entry.tsx --concurrency=2 --frames=0-120
node node_modules/@remotion/cli/remotion-cli.js still src/styles/cukil/entry.tsx Sampul out/cukil/sampul.png --gl=angle
node node_modules/@remotion/cli/remotion-cli.js still src/styles/cukil/entry.tsx Contoh out/cukil/f120.png --frame=120 --gl=angle
```

Lembar kontak 6 frame (dari folder `out/cukil`, sesudah video jadi):

```
for fr in 20 150 200 280 400 560; do ffmpeg -y -i contoh.mp4 -vf "select=eq(n\,$fr)" -vframes 1 f$fr.png; done
ffmpeg -y -i f20.png -i f150.png -i f200.png -i f280.png -i f400.png -i f560.png -filter_complex "[0]scale=360:640[a];[1]scale=360:640[b];[2]scale=360:640[c];[3]scale=360:640[d];[4]scale=360:640[e];[5]scale=360:640[f];[a][b][c][d][e][f]xstack=inputs=6:layout=0_0|360_0|720_0|0_640|360_640|720_640" sheet.jpg
```

## 6. Rujukan

Palet, tipografi, cara membangun tokoh dan tempat, cahaya, kamera, transisi, kesalahan umum, dan peta file ada di
`references/STYLE.md`.
