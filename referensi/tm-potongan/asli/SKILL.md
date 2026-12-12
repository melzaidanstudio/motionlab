---
name: typemotion-potongan
description: TypeMotion gaya Potongan Tanah 3D. Membuat video vertikal "Potongan Tanah 3D": dunia 3D semi-realistis yang diiris seperti kue sehingga lapisan tanah (humus berakar, lempung, kerikil, batu, air tanah), lubang galian, pondasi, dan air terlihat dalam penampang, sementara orang-orang kecil membangun sesuatu langkah demi langkah dengan lompatan waktu. Remotion + React Three Fiber, tekstur prosedural. Pakai saat diminta "video potongan tanah", "cutaway 3D", "penampang tanah", "proses membangun rumah 3D", "video konstruksi langkah demi langkah", "cross-section building video", "ground cutaway reel", "build from scratch 3D short". Cocok untuk proses bangun/renovasi, sumur, septic tank, kolam, drainase, edukasi banjir dan air tanah, konten kontraktor dan toko bangunan.
---

# Potongan Tanah 3D

## 1. Apa yang dihasilkan
- Video 1080x1920, 30 fps, tanpa suara (Remotion 4, `@remotion/three`, three.js), plus sampul still 1080x1350.
- Contoh: **"Rumah Panggung Tahan Banjir"** (fiktif, 19,5 detik): hook banjir di bawah rumah ("banjir?"), kembali ke tanah
  kosong tepi sungai, 6 langkah (gali, pondasi, tiang, lantai, dinding, atap) dengan lompatan waktu, keluarga datang,
  musim hujan: air naik di bawah lantai terlihat dalam potongan, keluarga kering di teras ("aman").
- Semua digambar kode: lapisan tanah, beton, bata, papan, bambu, seng, rumput dari canvas. Font Archivo Black + Barlow Condensed (OFL).

## 2. Pasang
1. Salin isi folder `template/` di dalam skill ini ke folder project baru.
2. `npm ci` (Node 20+, ffmpeg di PATH).
3. Cek: `node node_modules/@remotion/cli/remotion-cli.js still src/styles/potongan/entry.tsx Contoh out/potongan/f120.png --frame=120 --gl=angle`.
   PNG putih kosong = render ulang. Jangan jalankan lebih dari 3 render still sekaligus.

## 3. Membuat cerita baru
1. **Tulis cerita dulu dan minta persetujuan**: apa yang dibangun/diubah, 4-7 langkah dengan satu kata tiap langkah,
   kejadian akhir yang terlihat dalam potongan (air naik, akar tumbuh, pipa mengalir), hook 2 detik pertama
   (tunjukkan hasil akhir atau masalahnya dulu, lalu "kembali ke awal"). Langkah harus masuk akal dan umum;
   jangan tulis angka teknik yang tidak pasti.
2. **Salin `stories/rumah-panggung.tsx`** jadi file baru di `stories/`. Hanya impor dari `kit/` dan `src/core/`.
3. Atur **WORLD** (profil tanah: sungai/parit = titik di bawah 0), **SPEC** bila rumah, atau bangun bagian sendiri
   dengan pola `HouseState` (angka 0..1 per bagian).
4. Tulis **T** (frame tiap langkah, 60-80 frame per langkah), **STEPS** (kata + nada), **JUMPS** (label waktu),
   lalu fungsi `houseAt / groundAt / waterAt / weatherAt` yang menghasilkan angka dari frame dengan `ramp`.
5. **cast(f)**: per langkah 2-3 tokoh, semuanya beraksi (gali, tuang, angkat, palu, pikul, tunjuk). Benda di tangan
   lewat slot `holdR`/`shoulder`. Tokoh di lantai rumah: `y = floorTop(SPEC)`.
6. **CAM**: kunci `k(frame, titikPandang, jarak)` dari arah tetap `DIR`; pindah posisi hanya di frame lompatan waktu.
7. Daftarkan di `entry.tsx`. Render still di tengah tiap langkah, periksa, perbaiki, baru render penuh.

## 4. Aturan yang paling sering dilanggar (periksa tiap still)
- Garis tanah dan penampang terlihat di setiap langkah; kejadian penting bawah tanah benar-benar tampak dalam irisan.
- Caption satu kata di bawah (y 1270-1530) di atas lapisan batu, tidak menutupi tokoh. Pil lompatan waktu di atas.
- Tiap tokoh beraksi; tangan memegang gagang; tidak ada tiang/papan menembus badan; kaki menapak.
- Banjir/hujan tetap terang dan terbaca; air keruh lebih terang dari tanah di belakangnya.
- Kamera tidak orbit; dorong pelan saja; pindah hanya di bawah kilat lompatan waktu.
- Hitung anggota tubuh: dua tangan, dua kaki per tokoh.
Cara periksa: render 6 still tersebar + versi 360 px (`ffmpeg -i f.png -vf scale=360:-1 kecil.png`); kata caption dan
pil langkah harus terbaca, lapisan tanah harus bisa dibedakan.

## 5. Perintah render
```
node scripts/render.mjs Contoh out/potongan/contoh.mp4 --entry=src/styles/potongan/entry.tsx --concurrency=2
node node_modules/@remotion/cli/remotion-cli.js still src/styles/potongan/entry.tsx Sampul out/potongan/sampul.png --gl=angle
node node_modules/@remotion/cli/remotion-cli.js still src/styles/potongan/entry.tsx Contoh out/potongan/f120.png --frame=120 --gl=angle
```
Jalankan `node` langsung (bukan `npx`). Render still satu per satu.
Lembar kontak: `ffmpeg -i a.png -i b.png ... -filter_complex "hstack=6,scale=2160:-1" sheet.jpg`.

## 6. Rujukan
Palet, rig tokoh, bagian bangunan, cahaya, kamera, kesalahan umum, dan peta file: `references/STYLE.md`.
