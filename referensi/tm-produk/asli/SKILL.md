---
name: typemotion-produk
description: TypeMotion gaya Studio Produk 3D. Iklan produk gaya studio 3D premium yang seluruhnya dibuat dengan kode (Remotion + React Three Fiber) - botol kaca berpembias di alas putar, lampu studio dan pantulan softbox, latar seamless berganti warna, bahan dan percikan saus slow-motion, callout keunggulan, kartu harga, tombol "Pesan sekarang". Pakai saat diminta "video iklan produk 3D", "iklan UMKM", "video jualan produk", "render produk studio", "product commercial 3D", "3D product ad", "turntable product video". Cocok untuk iklan pendek jualan, peluncuran varian, promo harga, katalog produk vertikal.
---

# Studio Produk 3D

## 1. Hasilnya

Video vertikal 1080x1920, 30 fps, dirender Remotion dari kode (tanpa foto, tanpa aset internet), tanpa suara:
semua pesan ada di teks layar. Contoh yang disertakan: iklan 18 detik sambal botol fiktif "Sambal Mbok Rah"
(`stories/sambal.tsx`): hook percikan + reveal lampu, 3 keunggulan bergaris callout, kartu harga, ajakan beli.
Juga still sampul 1080x1350.

## 2. Pasang

1. Salin folder `template/` di dalam skill ini ke folder project baru.
2. Di folder itu jalankan `npm ci` (butuh Node 20+ dan ffmpeg di PATH).
3. Cek contoh: `node scripts/render.mjs Contoh out/produk/contoh.mp4 --entry=src/styles/produk/entry.tsx --concurrency=2`.
   Jalankan `node` langsung, bukan `npx` (bisa diblokir PowerShell).

## 3. Membuat iklan baru

1. Tulis naskah iklan dulu dan minta persetujuan pemilik produk: nama produk/merek, 3 keunggulan (singkat, benar),
   harga dan promo, ajakan beli. Merek harus milik pembeli atau fiktif; jangan meniru logo merek lain.
2. Pecah jadi beat 15-20 detik: hook di 2 detik pertama (aksi: percikan, bahan dilempar, lampu menyala),
   satu peristiwa baru tiap 3-4 detik, beat penawaran, beat ajakan. Tulis tabel beat di kepala file cerita.
3. Salin `stories/sambal.tsx` jadi `stories/<produk>.tsx`. Ubah: `LABEL` (LabelSpec), `BACKDROP` (satu warna per beat),
   `CAM` (kunci kamera), `TURN` (putaran alas; tengah label menghadap kamera saat merek atau harga tampil),
   kecepatan slow-motion, daftar `Drop`, `RibbonSpec`, dan teks di komponen film. Hanya pakai `kit/`.
4. Untuk botol/kemasan lain ubah profil `rOuter()` dan `BOTTLE` di `kit/geometry.ts`; untuk isi lain ganti warna di
   `getSauceTexture()`; untuk bahan lain buat geometri lathe baru dan daftarkan di `Ingredient`.
5. Daftarkan komposisi di `entry.tsx`.
6. Render pilot: 3-6 still dulu (lihat perintah di bawah), periksa, lalu potongan pendek `--frames=0-90`, lalu full.

## 4. Aturan yang paling sering dilanggar (periksa tiap still)

- Hook bukan judul diam: frame 0 sudah ada benda bergerak (pita saus, bahan melayang).
- Label terbaca dan tidak hitam; nama merek di label tidak tertutup callout atau kartu.
- Strip softbox terlihat di kaca, ada bayangan tajam + bayangan kontak di bawah benda (tidak melayang).
- Bahan mendarat di lantai, tidak menembus alas atau botol. Tidak ada benda terpotong aneh di tepi.
- Kamera halus tanpa potong keras dan tanpa orbit; alas yang berputar.
- Teks di y 300-1500, minimal 40 px, satu pesan per beat, terbaca saat diperkecil ke 360 px lebar
  (`ffmpeg -i f.png -vf scale=360:-1 kecil.png`, lalu lihat).
- Klaim keunggulan harus benar untuk produk itu. Harga dan promo sesuai yang diberikan pemilik.

## 5. Perintah render

```
node scripts/render.mjs Contoh out/produk/contoh.mp4 --entry=src/styles/produk/entry.tsx --concurrency=2
node node_modules/@remotion/cli/remotion-cli.js still src/styles/produk/entry.tsx Sampul out/produk/sampul.png --gl=angle
node node_modules/@remotion/cli/remotion-cli.js still src/styles/produk/entry.tsx Contoh out/produk/f120.png --frame=120 --gl=angle
```

Banyak still sekaligus: `remotion-cli.js bundle` sekali ke folder, lalu `still <folder-bundle> ...` per frame,
maksimal 3 proses bersamaan (lebih dari itu GPU bisa memberi frame putih).

## 6. Rujukan

Detail palet, cara membangun botol/label/bahan, cahaya, kamera, kesalahan umum, dan peta file:
`references/STYLE.md`.
