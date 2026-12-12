---
name: typemotion-mockup
description: TypeMotion gaya Demo Aplikasi. Video demo aplikasi dengan HP 3D mengambang yang layarnya menjalankan UI buatan sendiri (React di atas badan HP three.js) - scroll, tap jari dengan riak, pindah halaman, notifikasi, dan callout yang terangkat keluar layar dalam 3D. Pakai saat diminta "video demo aplikasi", "mockup HP 3D", "video promosi toko online", "cara pesan di aplikasi", "app demo video", "3D phone mockup", "app promo reel". Cocok untuk toko online, startup, jasa digital, peluncuran fitur, tutorial alur pesan singkat.
---

# Demo Aplikasi

## 1. Hasilnya

Video vertikal 1080x1920, 30 fps, dirender Remotion dari kode (tanpa foto atau aset internet), tanpa suara: semua
pesan ada di caption dan di layar. HP 3D (three.js) miring pelan; layarnya adalah UI React yang tajam dan bergerak.
Contoh: `stories/rajut-nina.tsx`, 18 detik, toko tas rajut fiktif "Rajut Nina": HP berputar masuk dengan notifikasi
"Pesanan baru!", katalog di-scroll, tap produk, pilih warna (callout terangkat), masuk keranjang (tas terbang ke
ikon), bayar (total terangkat), layar "Pesanan dikirim", tombol "Belanja di Rajut Nina". Juga still sampul 1080x1350.

## 2. Pasang

1. Salin folder `template/` di dalam skill ini ke folder project baru.
2. Di folder itu jalankan `npm ci` (butuh Node 20+ dan ffmpeg di PATH).
3. Cek contoh: `node scripts/render.mjs Contoh out/mockup/contoh.mp4 --entry=src/styles/mockup/entry.tsx --concurrency=2`.
   Jalankan `node` langsung, bukan `npx` (bisa diblokir PowerShell).

## 3. Membuat demo baru

1. Tulis alurnya dulu dan minta persetujuan pemilik: nama toko/aplikasi, produk dan harga (Rupiah), 3-5 langkah
   pemakaian, kalimat hook, ajakan. Semua nama, merek, harga fiktif atau milik pembeli. UI harus desain sendiri:
   jangan meniru warna, logo, atau tata letak aplikasi nyata.
2. Pecah jadi beat 15-20 detik: hook di 2 detik pertama (HP berputar masuk + notifikasi), satu langkah per 2-3 detik,
   tiap langkah punya peristiwa (scroll, tap, halaman baru, callout, lembar naik), layar sukses, ajakan.
   Tulis tabel beat di kepala file cerita.
3. Ganti merek di `kit/tokens.ts` (`THEME`, warna produk, font). Ganti gambar produk (`KnitBag`) dengan komponen
   SVG sendiri jika produknya bukan tas.
4. Salin `stories/rajut-nina.tsx` jadi `stories/<nama>.tsx`. Ubah data (`PRODUCTS`, `OPTIONS`, `SHIPPING`), `POSE`
   (kunci pose HP), isi `AppScreen` (halaman dan waktu geraknya), `Pop` (Callout, jari, benda terbang) dan caption.
   Hanya pakai `kit/`. Untuk jenis aplikasi lain buat halaman baru di `kit/` dengan pola yang sama.
5. Daftarkan komposisi di `entry.tsx`.
6. Render pilot: still di 6 frame (hook, tiap langkah, sukses, ajakan), periksa, lalu potongan `--frames=0-90`, lalu full.

## 4. Aturan yang paling sering dilanggar (periksa tiap still)

- Frame 0 sudah bergerak (HP berputar), bukan judul diam.
- Layar pas di muka HP, tidak bergeser dari bingkai; punggung HP terlihat saat berbalik, layar tidak tembus.
- Callout: elemen asli disembunyikan selama terangkat (tidak dobel); label tidak menutupi informasi kunci.
- Jari menekan tepat di tombol/elemen yang berubah; tiap tap diikuti reaksi UI.
- Harga konsisten: total = subtotal + ongkir (pakai `cartTotal`), format `rupiah()` (Rp189.000).
- Caption di y 300-1500, tidak tertutup puncak HP. Kecilkan still ke 360 px lebar
  (`ffmpeg -i f.png -vf scale=360:-1 kecil.png`) dan pastikan caption serta callout terbaca.
- Tidak ada warna/tata letak yang mirip aplikasi belanja atau sosial nyata.

## 5. Perintah render

```
node scripts/render.mjs Contoh out/mockup/contoh.mp4 --entry=src/styles/mockup/entry.tsx --concurrency=2
node node_modules/@remotion/cli/remotion-cli.js still src/styles/mockup/entry.tsx Sampul out/mockup/sampul.png --gl=angle
node node_modules/@remotion/cli/remotion-cli.js still src/styles/mockup/entry.tsx Contoh out/mockup/f120.png --frame=120 --gl=angle
```

Banyak still: `remotion-cli.js bundle src/styles/mockup/entry.tsx --out-dir=out/mockup/bundle` sekali, lalu
`still out/mockup/bundle Contoh ... --frame=N --gl=angle` per frame, berurutan (lebih dari 3 proses sekaligus bisa
memberi frame putih; render ulang yang putih).

## 6. Rujukan

Palet, cara kerja layar hidup (matrix3d), HP, jari, callout, transisi, kesalahan umum, dan peta file:
`references/STYLE.md`.
