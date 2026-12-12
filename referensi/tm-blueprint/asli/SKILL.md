---
name: typemotion-blueprint
description: TypeMotion gaya Cetak Biru. Video vertikal gaya Cetak Biru di Remotion — lembar gambar teknik biru Prusia berserat dan berlipat, garis putih yang tergambar sendiri, garis konstruksi, ukuran berpanah, potongan berarsir, tampak urai yang terbongkar lalu menyatu, callout bernomor, kotak judul, kamera yang menyusuri lembar. Pakai saat diminta "video gaya cetak biru", "gaya gambar teknik", "explainer cara kerja mesin", "blueprint style video", "technical drawing explainer", "how it works animation". Cocok untuk explainer cara kerja benda/mesin, pengenalan produk teknis, proses langkah demi langkah, dan perbandingan desain.
---

# Visual Cetak Biru

## 1. Hasil
- Video 1080x1920, 30 fps, Remotion (React + SVG). Semua digambar dengan kode, tanpa aset luar, tanpa suara.
- Contoh: `stories/gembok.tsx`, explainer 18 detik "bagaimana gembok pin terbuka oleh kuncinya":
  hook KLIK + pertanyaan, tampak urai, potongan pin dan garis geser, kunci masuk mengangkat pin sampai sejajar,
  tampak ujung silinder berputar dan kait tertarik, mundur ke seluruh lembar dengan kotak judul.
  Plus still sampul 1080x1350.

## 2. Pasang
1. Salin folder `template/` di dalam skill ini ke folder project baru.
2. Jalankan `npm ci` di folder itu (Node 20+, ffmpeg di PATH).
3. Cek render contoh (langkah 5). Jika `npx` diblokir PowerShell, jalankan `node` langsung seperti di bawah.

## 3. Membuat cerita baru
1. Tulis ceritanya dulu sebagai daftar catatan (1-2 baris, ganti tiap 2-3 detik) dan daftar tampak yang
   dibutuhkan (tampak depan, urai, potongan, detail). Minta persetujuan pengguna sebelum menggambar.
   Hook di 2 detik pertama: tunjukkan hasilnya (benda bekerja) + pertanyaan "kenapa/bagaimana".
   Fakta harus benar dan umum; angka spesifik dicek dua sumber, kalau ragu buang.
2. Rancang lembar: letakkan tiap tampak di koordinat dunia (±1000 lebar), sisakan ±500 di atas gambar pertama.
3. Buat `src/styles/blueprint/stories/<nama>.tsx`, salin pola `gembok.tsx`: satu komponen per tampak yang
   menerima `f`, gerak mekanisme dihitung dari geometri, `CAM` (kunci kamera), `NOTES` (catatan bersambung,
   yang pertama `from: -8`), komponen utama membungkus semuanya dengan `<Sheet>` dan `<Note>` di `overlay`.
4. Impor hanya dari `kit/` (dan `src/core/`). Daftarkan di `entry.tsx` dengan durasi cerita.
5. Render still di 4-6 frame, lalu pilot (`--frames=0-150`), baru render penuh.

## 4. Aturan yang paling sering dilanggar
- Tiap tampak tergambar saat kamera tiba (konstruksi → tepi → arsir → bagian → label), jangan muncul utuh.
- Selalu ada yang bergerak: benda, kamera, atau garis yang sedang tergambar. Tidak ada frame mati.
- Arsir hanya bagian yang dipotong, arah berlawanan untuk bagian bersebelahan; pin, poros, pegas tidak diarsir.
- Benda tidak boleh tembus: posisi bagian yang bersentuhan dihitung dari permukaan bagian lain.
- Cyan untuk yang sedang dibahas/berhasil, merah pensil untuk yang salah. Jangan warna lain.
- Caption di kotak atas (y 292-520); subjek di bawahnya. Label dan callout dalam ±470 dari pusat kamera.
- Periksa still juga diperkecil ke lebar 360 px: caption harus terbaca, label kecil boleh jadi pelengkap.
- Merek fiktif. Untuk mekanisme pengaman (kunci, alarm), jelaskan cara kerjanya saja, bukan cara membobol.

## 5. Perintah render
Dari folder project:
```
node scripts/render.mjs Contoh out/blueprint/contoh.mp4 --entry=src/styles/blueprint/entry.tsx --concurrency=2
node scripts/render.mjs Contoh out/blueprint/pilot.mp4 --entry=src/styles/blueprint/entry.tsx --concurrency=2 --frames=0-150
node node_modules/@remotion/cli/remotion-cli.js still src/styles/blueprint/entry.tsx Sampul out/blueprint/sampul.png --gl=angle
node node_modules/@remotion/cli/remotion-cli.js still src/styles/blueprint/entry.tsx Contoh out/blueprint/f150.png --frame=150 --gl=angle
```
Render still satu per satu (lebih dari ±3 proses sekaligus bisa memberi frame putih; ulangi jika kosong).
Lembar kontak 6 frame:
```
ffmpeg -y -i f30.png -i f150.png -i f280.png -i f392.png -i f448.png -i f535.png -filter_complex "[0]scale=360:640[a];[1]scale=360:640[b];[2]scale=360:640[c];[3]scale=360:640[d];[4]scale=360:640[e];[5]scale=360:640[f];[a][b][c][d][e][f]xstack=inputs=6:layout=0_0|360_0|720_0|0_640|360_640|720_640" sheet.jpg
```

## 6. Rujukan
Palet, tipografi, cara membangun benda dan lembar, kamera, caption, kesalahan umum, dan peta file:
`references/STYLE.md`.
