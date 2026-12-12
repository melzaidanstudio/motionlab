---
name: typemotion-denah
description: TypeMotion gaya Denah ke Ruang 3D. Membuat video vertikal "Denah ke Ruang 3D": denah 2D tergambar sendiri (dinding, pintu berbusur, jendela, nama ruang dan luas m²), dinding naik jadi model 3D bersih ala visualisasi arsitek, tampak potongan dengan perabot muncul per ruang, tur kamera setinggi mata, lalu tampak depan dengan kartu harga. Data-driven (denah ditulis sebagai daftar dinding/ruang/perabot), dibuat dengan Remotion + React Three Fiber. Pakai saat diminta "video denah rumah", "denah jadi 3D", "tur rumah 3D", "video jual rumah", "video properti", "floor plan to 3D video", "house walkthrough reel", "real estate listing video". Cocok untuk agen properti, kontrakan/kos, developer perumahan, arsitek, dan desain interior.
---

# Denah ke Ruang 3D

## 1. Apa yang dihasilkan
- Video 1080x1920, 30 fps, tanpa suara (Remotion 4, `@remotion/three`, three.js), plus sampul still 1080x1350.
- Contoh: **"Rumah Tipe 36/72, Perumahan Asri"** (fiktif, 19 detik): denah menggambar dirinya, dinding naik, perabot muncul per ruang, tur ruang tamu - dapur - kamar tidur, keluar ke tampak depan, atap turun, kartu harga "Rp385 juta" dan "Hubungi agen".
- Semua digambar dengan kode (tekstur kayu, keramik, paving dari canvas). Font Manrope dan Instrument Serif (Google, OFL).

## 2. Pasang
1. Salin isi folder `template/` di dalam skill ini ke folder project baru.
2. Jalankan `npm ci` (Node 20+ dan ffmpeg di PATH).
3. Cek: `node node_modules/@remotion/cli/remotion-cli.js still src/styles/denah/entry.tsx Contoh out/denah/f200.png --frame=200 --gl=angle`
   Bila PNG putih kosong, render ulang; jangan jalankan lebih dari 3 render sekaligus.

## 3. Membuat video rumah baru
1. **Kumpulkan data dan minta persetujuan dulu**: ukuran bangunan dan kavling, daftar ruang beserta ukuran, letak pintu/jendela, harga dan teks kontak. Tulis ringkas alur 15-20 detik (hook denah tergambar -> dinding naik -> isi rumah -> tur 2-3 ruang -> tampak depan + harga). Tanyakan pengguna sebelum menulis kode. Jangan pakai nomor telepon atau nama asli tanpa izin.
2. **Salin `stories/rumah-asri.tsx`** jadi file baru di `stories/`. Hanya impor dari `kit/`.
3. **Tulis `PLAN`** (meter; x ke kanan, y ke bawah, depan rumah di bawah):
   - `walls`: `{ a, b, t, open: [...], cut }`. Dinding luar yang menghadap kamera potongan diberi `cut: true`.
   - `open`: `{ kind: "pintu"|"jendela"|"bukaan", at, w, hinge, side, sill, top, main }`.
   - `rooms`: poligon + jenis lantai. Ruang luar `outside: true`. Nama pendek `short` untuk ruang sempit, `tag` bila pil bertabrakan.
   - `furniture`: `{ type, at, rot, room, size }`. Preset: sofa, mejaTamu, rakTv, karpet, tanaman, kasur, kasurSingle, nakas, lemari, meja, dapur, kulkas, mejaMakan, kloset, wastafel, shower, mobil, pohon. `rot` 0 = menghadap depan rumah.
   - Pastikan luas konsisten: jumlah ruang dalam = luas bangunan (`checkPlan(PLAN)`).
4. **Kamera tur (`CAM`)**: tinggi mata 1,6, fov 80, jalur lewat bukaan dan pintu yang terbuka. Satu kunci per 25-30 frame. Atur `T` (waktu) dan `CUES` (caption), kartu ruang, kartu harga.
5. **Daftarkan** di `entry.tsx` sebagai `<Composition>` 1080x1920, 30 fps.
6. **Pilot**: render still di frame awal tiap tahap (denah, potongan, tiap ruang tur, tampak depan), periksa, perbaiki, baru render penuh.

## 4. Aturan yang paling sering dilanggar (periksa tiap still)
- Hook: dinding sudah tergambar sebagian di frame 0 dan caption sudah tampil; dinding mulai naik sebelum detik 2.
- Label denah tidak keluar dari ruangnya; angka luas = luas poligon.
- Kamera tur tidak menembus dinding atau perabot; tidak ada kulkas/daun pintu menutup lensa.
- Tiap ruang yang disebut di caption benar-benar terlihat.
- Caption di y 300-460, kartu ruang dan kartu harga berakhir di atas y 1500; rumah di tampak depan tidak tertutup kartu.
- Tidak ada potong keras: satu jalur kamera dari awal sampai akhir.
- Harga, nama perumahan, dan kontak fiktif atau dari pengguna. Tanpa logo atau UI aplikasi nyata.
Cara periksa: render 6 still tersebar, lalu versi 360 px (`ffmpeg -i f.png -vf scale=360:-1 kecil.png`); label dan harga harus terbaca di ukuran itu.

## 5. Perintah render
```
node scripts/render.mjs Contoh out/denah/contoh.mp4 --entry=src/styles/denah/entry.tsx --concurrency=2
node node_modules/@remotion/cli/remotion-cli.js still src/styles/denah/entry.tsx Sampul out/denah/sampul.png --gl=angle
node node_modules/@remotion/cli/remotion-cli.js still src/styles/denah/entry.tsx Contoh out/denah/f200.png --frame=200 --gl=angle
```
Jalankan `node` langsung (bukan `npx`). Render still satu per satu. Lembar kontak:
`ffmpeg -i a.png -i b.png ... -filter_complex "hstack=6,scale=3240:-1" sheet.jpg`.

## 6. Rujukan
Palet, perabot, data denah, cahaya, kamera, kesalahan umum, dan peta file ada di `references/STYLE.md`.
