---
name: typemotion-promo
description: TypeMotion gaya Promo Kilat. Video promo flash sale gaya ritel tegas di Remotion: label harga kertas yang meledak masuk dan bergoyang, harga lama dicoret spidol, persen besar, stiker yang ditempel keras, hitung mundur angka flip di rolling door, kode voucher, tombol checkout, konfeti. Pakai untuk "video promo diskon", "video flash sale", "iklan diskon toko", "promo kilat", "flash sale video", "discount promo reel", "sale countdown video", untuk toko baju, marketplace seller, dan UMKM ritel dalam reel vertikal 15-20 detik.
---

# Promo Kilat

## 1. Yang dihasilkan
Video vertikal 1080x1920, 30 fps, dibuat dengan kode di Remotion (React). Tanpa aset luar: produk, label, stiker, dan voucher digambar dengan SVG/CSS; font Google (OFL). Tanpa suara: teks di layar sudah cukup.
Contoh yang disertakan: `stories/flashsale.tsx`, flash sale 19,8 detik toko baju fiktif "Toko Lemari Kita": hook "DISKON 50%?!", tiga produk berfoto (kaos polos, maxi dress, topi fedora jerami) dengan harga dicoret, hitung mundur "cuma sampai jam 12 malam", kode voucher, tombol "Checkout sekarang". Ada juga still sampul 1080x1350.

## 2. Pasang
1. Salin folder `template/` di dalam skill ini ke folder project baru.
2. Di folder itu jalankan `npm ci` (perlu Node 20+ dan ffmpeg di PATH).
3. Cek contoh: `node scripts/render.mjs Contoh out/promo/contoh.mp4 --entry=src/styles/promo/entry.tsx --concurrency=2`.
   Jalankan `node` langsung; `npx` kadang diblokir PowerShell.

## 3. Membuat promo baru
1. Kumpulkan data dari pengguna: nama toko, 1-4 produk, harga normal, diskon, batas waktu, kode voucher dan syaratnya, ajakan. Hitung harga baru sendiri dan tunjukkan.
2. Tulis alur 15-20 detik dan minta persetujuan sebelum membangun: hook di detik pertama (angka diskon + "?!"), satu produk tiap ~3,2 detik, adegan batas waktu, voucher, ajakan. Rehook tiap 3-4 detik (benda baru masuk atau latar berubah).
3. Re-skin: ubah `kit/tokens.ts` (BRAND, palet `C`, `FONT`). Jangan ubah komponen untuk sekadar ganti warna.
4. Foto produk sendiri (disarankan untuk toko sungguhan): taruh foto di `public/<folder>/`, mis. `public/tokoku/kemeja.jpg`, lalu isi `photo: "tokoku/kemeja.jpg"` pada produk di `PRODUCTS` (diteruskan ke `ProductCard` lewat prop `photo`). Kartu menampilkannya sebagai cetakan foto berselotip yang melayang dan sedikit bergoyang. Tips foto: satu produk, latar polos terang, tanpa logo merek orang lain, rasio 4:5 atau persegi dengan produk di tengah (bagian atas-bawah 4:5 sedikit terpotong; geser dengan `photoPosition`, mis. "50% 40%"), lebar minimal 1000 px. Foto sangat tinggi atau lebar: `photoFit: "contain"` + `photoBg` (warna latar foto); produk kecil di bingkai: `photoZoom` 1.1-1.3. Tanpa `photo`, kartu kembali ke ilustrasi gambar kode.
   Paket ini TIDAK menyertakan foto contoh: lisensi foto stok melarang menyebarkan ulang foto aslinya. Template berjalan dengan ilustrasi gambar kode (kemeja, dress, sepatu) sampai pembeli menambahkan fotonya sendiri: hapus isian `photo` di `PRODUCTS` kalau fotonya belum ada, karena path yang tidak ada akan gagal dirender.
5. Produk tanpa foto: kalau bukan kemeja/dress/sepatu, tambah ilustrasi baru di `kit/Clothes.tsx` (atau file baru di `kit/`) dengan pola yang sama: viewBox 400x500, satu garis luar, 2-3 detail khas.
6. Salin `stories/flashsale.tsx` jadi cerita baru; ubah `PRODUCTS`, `DISKON`, dan jadwal `T`. Pakai hanya komponen dari `kit/`.
7. Daftarkan di `entry.tsx`, render pilot (`--frames=0-180`), periksa still, lalu render penuh.

## 4. Aturan yang paling sering dilanggar
- Warna acid hanya untuk yang harus dilihat: harga baru, stiker diskon, tombol, angka hitung mundur.
- Harga lama harus tetap terbaca setelah dicoret. Rupiah selalu `rp()`: "Rp129.500".
- Semua benda bergerak terus: baju berayun, label bergoyang, stiker berputar pelan, tombol berdenyut.
- Teks penting di y 300-1500, minimal 26 px (label) / 44 px (kalimat). Atas dan bawah hanya pita dekoratif.
- Tanpa potong keras: kartu berjalan di rel, rolling door turun/naik.
- Foto produk hanya milik pengguna atau berlisensi yang mengizinkan pemakaian komersial; jangan ambil foto dari marketplace.
- Merek, toko, harga fiktif atau milik pengguna. Jangan meniru tampilan marketplace atau aplikasi nyata.
- Cara periksa: still di 6 frame (hook, tiap produk sesudah harga baru muncul, hitung mundur, voucher, akhir), juga diperkecil ke lebar 360 px. Cek angka meluap, teks bertabrakan, konfeti menutupi teks. Render still berurutan; lebih dari 3 sekaligus bisa menghasilkan frame putih, ulang yang putih.

## 5. Perintah render
```
node scripts/render.mjs Contoh out/promo/contoh.mp4 --entry=src/styles/promo/entry.tsx --concurrency=2
node node_modules/@remotion/cli/remotion-cli.js still src/styles/promo/entry.tsx Sampul out/promo/sampul.png --gl=angle
node node_modules/@remotion/cli/remotion-cli.js still src/styles/promo/entry.tsx Contoh out/promo/f150.png --frame=150 --gl=angle
```

## 6. Detail
Palet, tipografi, jadwal animasi satu produk, kesalahan umum, dan peta file ada di `references/STYLE.md`.
