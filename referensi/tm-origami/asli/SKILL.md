---
name: typemotion-origami
description: TypeMotion gaya Origami. Video 3D gaya origami yang seluruhnya dibuat dengan kode (Remotion + React Three Fiber) - dunia dari lembar kertas terlipat dengan garis lipatan, punggung putih, tepi tebal kertas, serat halus, dan benda yang melipat-buka sendiri di depan kamera, di bawah cahaya siang studio yang lembut. Pakai saat diminta "video gaya origami", "animasi kertas lipat", "dunia kertas", "cerita tanpa kata", "origami style video", "folded paper animation", "papercraft world". Cocok untuk cerita tanpa kata yang hangat, dongeng anak, intro brand yang "terlipat jadi" logo atau produk, dan konten musik/ambient.
---

# Origami

## 1. Hasilnya

Video vertikal 1080x1920, 30 fps, dirender Remotion dari kode (tanpa foto, tanpa aset internet), tanpa suara:
cerita disampaikan lewat aksi, dengan hanya judul mini dan satu kalimat penutup. Contoh yang disertakan: "Pesawat Kertas"
18 detik (`stories/pesawat.tsx`): seorang anak kertas melipat selembar kami merah jadi pesawat (lipatannya terlihat),
melemparnya; pesawat terbang di atas kampung (rumah-rumah melipat-tegak saat dilewati), pasar, sungai kertas, bangau,
berputar loop, lalu kembali mendarat di tangan si anak yang tersenyum. Juga still sampul 1080x1350.

## 2. Pasang

1. Salin folder `template/` di dalam skill ini ke folder project baru.
2. Di folder itu jalankan `npm ci` (butuh Node 20+ dan ffmpeg di PATH).
3. Cek contoh: `node scripts/render.mjs Contoh out/origami/contoh.mp4 --entry=src/styles/origami/entry.tsx --concurrency=2`.
   Jalankan `node` langsung, bukan `npx` (bisa diblokir PowerShell).

## 3. Membuat cerita baru

1. Tulis cerita dulu (3-6 kalimat) dan minta persetujuan. Hook di 2 detik pertama harus aksi, sebaiknya sesuatu yang
   MELIPAT (lembar menjadi benda). Rencanakan peristiwa baru tiap 3-4 detik.
2. Pecah jadi beat 15-20 detik; tulis tabel beat di kepala file cerita.
3. Salin `stories/pesawat.tsx` jadi `stories/<nama>.tsx`. Ubah tata letak dunia (`HOUSES`, `TREES`, `World`), jalur terbang
   (`makeFlight` dengan frame tiba per titik), pose tokoh (`childPose`: titik tangan di dunia), kamera (`camAt`), dan teks
   (`PaperLabel`). Hanya pakai `kit/`.
4. Benda baru yang melipat: gambar polanya di kertas datar (poligon), lalu bungkus tiap bagian dengan `Hinge` (titik +
   arah garis lipat + sudut dari frame). Lipatan anak ditulis di koordinat kertas datar induknya (lihat `kit/plane.tsx`).
5. Daftarkan komposisi di `entry.tsx`.
6. Render 6 still dulu (perintah di bawah), periksa, perbaiki, lalu potongan `--frames=0-90`, lalu full.

## 4. Aturan yang paling sering dilanggar (periksa tiap still)

- Harus terbaca sebagai KERTAS: punggung putih, tepi tebal, garis lipat terlihat di tiap shot. Bukan balok padat low-poly.
- Frame 0 sudah ada lipatan yang bergerak; bukan judul diam.
- Tokoh selalu beraksi dan memandang benda yang penting; ekspresi sesuai (serius saat melipat, gembira saat berhasil).
- Tangan benar-benar memegang: benda diletakkan di titik tangan IK. Dua lengan, dua kaki, satu kepala; hitung tiap shot.
- Kaki di lantai, lipatan tidak tembus kotak/lantai, benda tidak menembus wajah.
- Teks min. 50 px di y 300-1500, tidak menutupi kepala. Cek versi kecil: `ffmpeg -i f.png -vf scale=360:-1 kecil.png`.
- Benda kecil yang terbang harus berwarna pekat, meninggalkan jejak (`Trail`), dan dikejar kamera DEKAT (jarak ~1.5,
  menunduk) sambil terbang rendah di atas atap: frame vertikal terisi kampung, bukan langit kosong.
- Latar juga kertas: bukit = lembar berdiri berlapis bertepi putih (`PaperHill`), gunung = lembar terlipat (`Mountain`),
  langit = pita kertas bertumpuk. Kerucut halus atau gradasi polos membuat gaya terbaca low-poly.
- Aksi besar (melempar) dilihat dari samping dengan ruang untuk ancang-ancang; benda yang dipegang tidak lewat di depan wajah.
- Semua gerak dari `useCurrentFrame` dan `random(seed)`; tidak ada `Math.random()`.

## 5. Perintah render

```
node scripts/render.mjs Contoh out/origami/contoh.mp4 --entry=src/styles/origami/entry.tsx --concurrency=2
node node_modules/@remotion/cli/remotion-cli.js still src/styles/origami/entry.tsx Sampul out/origami/sampul.png --gl=angle
node node_modules/@remotion/cli/remotion-cli.js still src/styles/origami/entry.tsx Contoh out/origami/f120.png --frame=120 --gl=angle
```

Banyak still: `remotion-cli.js bundle src/styles/origami/entry.tsx --out-dir=<folder>` sekali, lalu
`still <folder> Contoh ... --gl=angle` per frame secara berurutan. Lebih dari 3 proses sekaligus bisa memberi frame
putih; kalau still kosong, render ulang.

## 6. Rujukan

Palet, tokoh, tempat, cahaya, kamera, kesalahan umum, dan peta file: `references/STYLE.md`.
