---
name: typemotion-piksel
description: TypeMotion gaya Piksel 16-bit. Video cerita vertikal bergaya pixel art 16-bit retro game, digambar ke buffer 180x320 berpalet terbatas lalu diperbesar 6x, dengan cahaya palette swap, dither Bayer, sprite 8-10 fps, kotak dialog RPG, dan kartu vote "Pilih mana?" A/B, dibuat di Remotion. Pakai saat diminta "video gaya piksel", "video pixel art", "gaya game retro", "gaya 16-bit", "pixel art style video", "retro game style reel", "8-bit/16-bit animation". Cocok untuk cerita pilihan interaktif (vote A/B), petualangan, misteri ringan, teaser game, dan cerita anak.
---

# Visual Piksel 16-bit

## 1. Yang dihasilkan

- Video 1080x1920, 30 fps, Remotion. Seluruh gambar adalah pixel art asli (tiap piksel kotak 6x6),
  tanpa 3D, blur, atau transparansi. Tanpa suara: bunyi ditulis di layar ("GRUDUG!", "ting!").
- Cerita contoh: `stories/gua.tsx`, "Dua Jalan di Gua" (18 detik). Penjelajah kecil berobor masuk gua
  yang berguncang, mengikuti kilau, sampai di cabang: pintu bersimbol bercahaya atau lorong yang
  memanggil namanya. Berakhir dengan kartu vote "Pilih mana?" A/B.
- Komposisi: `Contoh` (video) dan `Sampul` (still 1080x1350).

## 2. Pasang

1. Salin isi folder `template/` di dalam skill ini ke folder project baru.
2. Di folder itu jalankan `npm ci` (Node 20+ dan ffmpeg harus ada di PATH).
3. Cek dengan merender satu still:
   `node node_modules/@remotion/cli/remotion-cli.js still src/styles/piksel/entry.tsx Contoh out/piksel/f120.png --frame=120 --gl=angle`
   Buka PNG-nya. Harus terlihat gua dengan penjelajah, bukan layar putih.

## 3. Membuat cerita baru

1. Tulis cerita dulu (3-5 shot, 15-20 detik, hook di 2 detik pertama, rehook tiap 3-4 detik, akhir
   jelas) dan caption tiap shot (maks 2 baris, kira-kira 45 huruf). Minta persetujuan pengguna.
2. Pecah jadi shot: frame mulai/selesai, tampak tokoh (depan / belakang / samping), aksi, ekspresi,
   transisi masuk. Shot berurutan saling tumpang 12-18 frame.
3. Salin `stories/gua.tsx` jadi `stories/<nama>.tsx`. Pakai hanya `kit/`. Tiap shot = fungsi
   `drawXxx(d, f)` dengan urutan: latar -> tokoh ke lapisan sprite -> `torchLight` latar ->
   `d.stamp(lapisan)` -> efek -> latar depan 20% bawah -> genangan -> teks bunyi.
4. Tempat atau tokoh baru: tambah warna di `kit/warna.ts`, buat file kit baru meniru `kit/gua.ts`
   atau `kit/penjelajah.ts`.
5. Untuk format vote, akhiri dengan `dimBehind` + `voteCard` di atas shot terakhir, tahan 2+ detik.
6. Daftarkan di `entry.tsx` (`Composition` dan `Still`). Render pilot beberapa still dulu, perbaiki,
   lalu render penuh.

## 4. Aturan yang paling sering dilanggar

- Tidak ada scale CSS, zoom, rotasi, atau sub-piksel. Shot dekat = gambar ulang dengan `s` lebih besar.
- Tidak ada larut (dissolve) antara dua shot yang sama-sama memuat tokoh: muncul tokoh dobel. Pakai
  iris, fade, atau wipe saat tokoh lama sudah keluar bingkai.
- Detail penting minimal 2 piksel buffer. Garis 1 piksel tak terbaca di ponsel.
- 20% bawah layar diisi (siluet, kristal, genangan), tapi tanpa aksi atau teks penting.
- Caption di kotak dialog y 214-250 dalam. Tokoh di atas y 210. Kartu vote di y 52-200.
- Cahaya obor hanya ke latar; tokoh ditempel sesudahnya. Benda bercahaya digambar sesudah cahaya.
- Tiap tokoh selalu beraksi dan ekspresinya sesuai situasi. Hitung lengan, tangan, kaki tiap shot.
- Semua dari nomor frame (`random(seed)` dari remotion), tidak pakai `Math.random()`.
- Cara periksa: render 6 still berurutan (bukan paralel), lihat ukuran asli dan versi lebar 360 px.
  Periksa juga frame di tengah tiap transisi.

## 5. Perintah render

```
node scripts/render.mjs Contoh out/piksel/contoh.mp4 --entry=src/styles/piksel/entry.tsx --concurrency=2
node node_modules/@remotion/cli/remotion-cli.js still src/styles/piksel/entry.tsx Sampul out/piksel/sampul.png --gl=angle
node node_modules/@remotion/cli/remotion-cli.js still src/styles/piksel/entry.tsx Contoh out/piksel/f120.png --frame=120 --gl=angle
```

Jalankan `node` langsung (`npx` bisa diblokir PowerShell). Render still satu per satu: lebih dari
3 sekaligus bisa menghasilkan frame putih; cek dan ulangi bila ada.
Lembar kontak 6 frame:
`ffmpeg -i out/piksel/contoh.mp4 -vf "select='eq(n,20)+eq(n,60)+eq(n,150)+eq(n,250)+eq(n,350)+eq(n,470)',scale=360:-1,tile=6x1" -frames:v 1 out/piksel/sheet.jpg`

## 6. Rujukan

Detail palet, tokoh, tempat, cahaya, transisi, kartu vote, kesalahan umum, dan peta file ada di
`references/STYLE.md`.
