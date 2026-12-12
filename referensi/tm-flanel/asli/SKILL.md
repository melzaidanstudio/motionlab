---
name: typemotion-flanel
description: TypeMotion gaya Flanel Jahit. Video gaya kerajinan kain flanel 3D (Remotion + React Three Fiber) - benda menggembung berserat dengan jahitan jelujur dan feston, kancing, wajah dan tulisan bordir, taplak gingham berquilting, gerak stop-motion on twos. Pakai saat diminta "video gaya flanel", "animasi kain flanel", "gaya boneka jahit", "felt craft video", "felt stop-motion style", "stitched fabric animation". Cocok untuk resep langkah demi langkah, tutorial DIY, konten anak, dongeng lembut, dan iklan produk rumahan.
---

# Flanel Jahit

## 1. Hasilnya

Video vertikal 1080x1920, 30 fps (gerak 12 gambar per detik), dirender Remotion dari kode tanpa gambar dari internet,
tanpa suara: pesan lewat caption bordir dan label. Contoh yang disertakan: resep **pisang goreng** 19 detik
(`stories/pisangGoreng.tsx`): hook piring keemasan + "kriuk!" + "Cara bikinnya?", lalu 6 langkah (kupas & potong,
adonan, celup, goreng, tiriskan, sajikan) dikerjakan dua lengan juru masak flanel, dengan potongan pisang berwajah bordir
yang berganti ekspresi. Juga still sampul 1080x1350.

## 2. Pasang

1. Salin folder `template/` di dalam skill ini ke folder project baru.
2. Di folder itu jalankan `npm ci` (Node 20+, ffmpeg di PATH).
3. Cek contoh: `node scripts/render.mjs Contoh out/flanel/contoh.mp4 --entry=src/styles/flanel/entry.tsx --concurrency=2`.
   Jalankan `node` langsung, bukan `npx`.

## 3. Membuat cerita baru

1. Tulis cerita/resep dulu dan minta persetujuan: urutan langkah, caption singkat (judul <= 16 huruf + 1 baris kecil),
   label bahan. Resep dan fakta harus umum dan aman; jangan menulis takaran atau suhu yang tidak pasti.
2. Pecah jadi beat 15-20 detik: hook di 2 detik pertama (hasil akhir + aksi + pertanyaan), satu kejadian baru tiap
   3-4 detik (langkah baru, label muncul, ekspresi berubah), penutup.
3. Salin `stories/pisangGoreng.tsx` jadi `stories/<nama>.tsx`. Ubah: posisi stasiun (`SA`..`SD`), `CUTS` (frame
   potong = tengah `FeltWipe`), `camFor` (kunci kamera per beat), blok `World` per stasiun (benda + lengan), dan daftar
   caption/label di film. Hanya pakai `kit/`; benda baru dibuat dengan `latheGeo`/`puffyGeo` + `felt()` + jahitan.
4. Daftarkan komposisi di `entry.tsx` ("Contoh" 1080x1920 30 fps, "Sampul" 1080x1350).
5. Render 4-6 still dulu, periksa, lalu potongan `--frames=0-90`, lalu full.

## 4. Aturan yang paling sering dilanggar (periksa tiap still)

- Semua benda flanel: bentuk bulat menggembung, ada jahitan di tepi, serat terlihat. Tidak ada permukaan licin
  kecuali kancing, minyak, air.
- Gerak on twos (`twos(frame)`) + getar kecil; tidak ada gerak mulus 30 fps yang terasa CGI.
- Hitung tangan: paling banyak satu lengan kiri dan satu kanan; lengan baju keluar frame bawah dengan jelas.
  Benda yang dipegang benar-benar di ujung jari atau di bawah telapak (`wristFor`).
- Wajah tokoh berganti ekspresi sesuai kejadian, tidak tersenyum terus.
- Caption di y 300-1500, tidak menutupi benda utama; label tidak keluar layar. Cek juga versi 360 px:
  `ffmpeg -i f.png -vf scale=360:-1 kecil.png`.
- Transisi antar tempat hanya `FeltWipe` atau geser kamera kecil; tidak ada potong keras, tidak ada orbit.
- Keamanan: minyak panas pakai sutil, bukan tangan; beri label "awas, panas!".

## 5. Perintah render

```
node scripts/render.mjs Contoh out/flanel/contoh.mp4 --entry=src/styles/flanel/entry.tsx --concurrency=2
node node_modules/@remotion/cli/remotion-cli.js still src/styles/flanel/entry.tsx Sampul out/flanel/sampul.png --gl=angle
node node_modules/@remotion/cli/remotion-cli.js still src/styles/flanel/entry.tsx Contoh out/flanel/f120.png --frame=120 --gl=angle
```

Banyak still: `remotion-cli.js bundle src/styles/flanel/entry.tsx --out-dir=out/flanel/bundle` sekali, lalu
`still out/flanel/bundle Contoh out/flanel/fN.png --frame=N --gl=angle` berurutan. Lebih dari ~3 proses sekaligus
bisa memberi frame putih; ulangi frame yang putih.

## 6. Rujukan

Palet, cara membangun tokoh/tangan/benda, cahaya, kamera, kesalahan umum, dan peta file: `references/STYLE.md`.
