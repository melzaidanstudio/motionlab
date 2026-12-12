---
name: typemotion-neon
description: TypeMotion gaya Neon Retro. Video vertikal gaya Neon Retro 80-an di Remotion — kota malam dari garis tabung neon yang berpendar, lantai grid perspektif, langit gradasi magenta-indigo, hujan dan pantulan aspal basah, layar CRT dengan scanline dan aberasi kromatik, tokoh bertepi neon dengan wajah yang terbaca. Pakai saat diminta "video gaya neon", "neon retro 80an", "gaya synthwave/cyberpunk malam", "neon style video", "retro 80s neon reel". Cocok untuk teaser misteri, trailer serial, cerita malam, promo acara malam, dan pembuka bersambung.
---

# Visual Neon Retro 80-an

## 1. Hasil

- Video 1080x1920, 30 fps, dibuat dengan Remotion (React + SVG). Semua digambar dengan kode, tanpa aset luar.
- Contoh yang disertakan: `stories/kurir-malam.tsx`, teaser misteri 18 detik tanpa suara: kurir malam
  membawa paket tanpa alamat, paket berdetak, ada yang mengawasi dari seberang jalan lalu tersenyum di bawah
  payung (close-up, pantulan di genangan), nama penerima muncul
  (nama si kurir sendiri), kartu BERSAMBUNG. Plus still sampul 1080x1350.

## 2. Pasang

1. Salin folder `template/` di dalam skill ini ke folder project baru.
2. Di folder itu jalankan `npm ci` (butuh Node 20+ dan ffmpeg di PATH).
3. Cek render contoh (perintah di langkah 5). Kalau `npx` diblokir PowerShell, jalankan `node` langsung
   seperti di bawah.

## 3. Membuat cerita baru

1. Tulis ceritanya dulu (beat demi beat, 15-30 detik) dan minta persetujuan pengguna sebelum menggambar.
   Hook di 2 detik pertama (buka dengan aksi), ganti kejadian tiap 3-4 detik.
2. Pecah jadi shot: tiap shot = satu kejadian + satu caption 1-2 baris + aksi tokoh.
3. Buat file baru `src/styles/neon/stories/<nama>.tsx`. Salin pola dari `kurir-malam.tsx`:
   satu komponen per shot yang menerima `f` (frame lokal), dibungkus `<ShotSvg>`, latar `Kota` atau `Bokeh`,
   tokoh dari `kit/tokoh.tsx`, `Rain` di depan tokoh, `Pesan` untuk caption. Susun di array `SHOTS`
   (tumpang 14 frame) dan render dengan pola komponen `KurirMalam` (`NeonDefs` sekali, `CRT` di atas).
4. Hanya impor dari `kit/` dan `src/core/`. Akting lewat pose: pilih pose dari `POSE` (`bawa`, `periksa`,
   `angkatBahu`, `dengar`, `sentak`, `tolehBahu`, `mundur`) atau salin dan ubah, lalu campur
   `mixPose(a, b, ramp(f, a0, a1))`. Tiap shot minimal satu perubahan sikap tubuh, bukan wajah saja.
   Tokoh baru: salin `KurirDepan`, ganti warna tepi (`warna`), bentuk kepala/pakaian; pakai `Segmen`,
   `Tangan`, `Kaki` dari `kit/rig.tsx`; pertahankan urutan gambar (kaki, badan, kepala, lengan, benda, tangan).
5. Daftarkan di `entry.tsx` (ganti `component` atau tambah `<Composition>` baru dengan durasi cerita).
6. Render pilot beberapa detik (`--frames=0-120`), cek still, baru render penuh.

## 4. Aturan yang paling sering dilanggar

- Isian selalu gelap; cahaya hanya dari garis neon dan papan. Jangan bidang warna terang besar.
- Kedip hanya lewat `flicker()` / `pulse()`: maksimal 3 kedipan per detik, selalu halus.
- Caption di y 290-560 (kotak `Pesan`), tidak menutupi wajah. Ingat `camera()` memetakan titik `y`-nya
  ke tengah layar: hitung posisi tokoh SESUDAH kamera.
- Tangan menyentuh benda (digambar di atas tepi benda, lewat `hold` di pose). Hitung kepala, lengan, kaki,
  jari tiap shot: tidak ada dobel. Siku menggantung di sisi badan, bukan terentang seperti sayap.
- Tokoh misterius di-reveal dengan close-up (wajah >= 150 px lebar), bukan sosok kecil di shot lebar.
- Hook: benda kunci dan tanda bunyi (`TikMark` >= 100) harus terbaca di detik pertama pada lebar 360 px.
- Kaki utuh di lantai, atau terpotong tepi frame dengan jelas (paha/betis), tidak melayang.
- Papan nama dan merek fiktif; jangan meniru poster film atau game tertentu (tanpa matahari bergaris,
  mobil sport kromium, logo terkenal).
- Cara periksa: render 6 still yang tersebar, lihat juga diperkecil ke lebar 360 px (ukuran ponsel):
  wajah, label, dan caption harus tetap terbaca.

## 5. Perintah render

Dari folder project:

```
node scripts/render.mjs Contoh out/neon/contoh.mp4 --entry=src/styles/neon/entry.tsx --concurrency=2
node scripts/render.mjs Contoh out/neon/pilot.mp4 --entry=src/styles/neon/entry.tsx --concurrency=2 --frames=0-120
node node_modules/@remotion/cli/remotion-cli.js still src/styles/neon/entry.tsx Sampul out/neon/sampul.png --gl=angle
node node_modules/@remotion/cli/remotion-cli.js still src/styles/neon/entry.tsx Contoh out/neon/f120.png --frame=120 --gl=angle
```

Lembar kontak 6 frame (ffmpeg), dari still f20, f165, f240, f310, f372, f450 (satu per kejadian):

```
ffmpeg -y -i f20.png -i f165.png -i f240.png -i f310.png -i f372.png -i f450.png -filter_complex "[0]scale=360:640[a];[1]scale=360:640[b];[2]scale=360:640[c];[3]scale=360:640[d];[4]scale=360:640[e];[5]scale=360:640[f];[a][b][c][d][e][f]xstack=inputs=6:layout=0_0|360_0|720_0|0_640|360_640|720_640" sheet.jpg
```

## 6. Rujukan

Detail palet, tipografi, cara membangun tokoh dan tempat, cahaya, kamera, kesalahan umum, dan peta file:
`references/STYLE.md`.
