---
name: typemotion-kayu
description: TypeMotion gaya Mainan Kayu. Video 3D gaya mainan kayu yang seluruhnya dibuat dengan kode (Remotion + React Three Fiber) - balok dan roda berserat kayu, tokoh pasak (peg doll) bercat mengilap dan terkelupas, meja main dengan cahaya siang hangat dan depth of field seperti foto mainan. Pakai saat diminta "video gaya mainan kayu", "animasi mainan kayu", "video anak berhitung", "konten edukasi balita 3D", "wooden toy style video", "wooden toys animation", "kids counting video". Cocok untuk konten anak (berhitung, warna, huruf, lagu tanpa suara), cerita pendek ramah keluarga, dan promo mainan.
---

# Mainan Kayu

## 1. Hasilnya

Video vertikal 1080x1920, 30 fps, dirender Remotion dari kode (tanpa foto, tanpa aset internet), tanpa suara:
pesan disampaikan lewat aksi dan teks layar. Contoh yang disertakan: "Lima Anak Bebek" 18 detik
(`stories/bebek.tsx`): Mama Bebek di gerobak walnut, lima anak bebek di balok angka beroda bergabung satu per
satu ("Satu!" ... "Lima!"), hitung ulang, lalu semua berkwek dan manik kayu berjatuhan. Juga still sampul 1080x1350.

## 2. Pasang

1. Salin folder `template/` di dalam skill ini ke folder project baru.
2. Di folder itu jalankan `npm ci` (butuh Node 20+ dan ffmpeg di PATH).
3. Cek contoh: `node scripts/render.mjs Contoh out/kayu/contoh.mp4 --entry=src/styles/kayu/entry.tsx --concurrency=2`.
   Jalankan `node` langsung, bukan `npx` (bisa diblokir PowerShell).

## 3. Membuat cerita baru

1. Tulis cerita dulu (3-6 kalimat) dan minta persetujuan: siapa tokohnya, apa yang terjadi, apa yang
   dipelajari anak. Hook di 2 detik pertama harus aksi (mainan meluncur masuk, meloncat, memanggil).
2. Pecah jadi beat 15-20 detik dengan peristiwa baru tiap 2-4 detik. Tulis tabel beat di kepala file cerita.
3. Salin `stories/bebek.tsx` jadi `stories/<nama>.tsx`. Ubah tata letak (`DIR`, `P0`), jadwal (`T`, `JOIN`),
   kunci kamera (`camKeys`: posisi, target, fokus, aperture), pose (`duckPose`, `mamaPose`), dan teks
   (`WordPlaque`, `BeadCounter`). Hanya pakai `kit/`. Tokoh baru: buat varian `PegDuck` (warna, ukuran,
   topi) atau tokoh pasak baru dari lathe yang sama.
4. Daftarkan komposisi di `entry.tsx`.
5. Render 6 still dulu (perintah di bawah), periksa, perbaiki, lalu potongan pendek `--frames=0-90`, lalu full.

## 4. Aturan yang paling sering dilanggar (periksa tiap still)

- Frame 0 sudah ada mainan bergerak dan teks; bukan judul diam.
- Tiap tokoh beraksi tiap saat (kedip, kepala, sayap, goyang). Ekspresi sesuai: gembira saat bergabung.
- Roda menyentuh lantai, mainan tidak tembus papan atau satu sama lain. Hitung sayap, mata, roda tiap shot.
- Satu titik fokus tajam (tokoh yang beraksi), latar kabur. Shot lebar: aperture kecil supaya semua terbaca.
- Caption di y 300-700 dan tidak menutupi kepala tokoh; tokoh tidak terpotong tepi frame.
- Teks minimal 50 px, terbaca saat diperkecil ke 360 px lebar
  (`ffmpeg -i f.png -vf scale=360:-1 kecil.png`, lalu lihat). Bahasa sederhana untuk anak.
- Semua gerak dari `useCurrentFrame` dan `random(seed)`; tidak ada `Math.random()`.

## 5. Perintah render

```
node scripts/render.mjs Contoh out/kayu/contoh.mp4 --entry=src/styles/kayu/entry.tsx --concurrency=2
node node_modules/@remotion/cli/remotion-cli.js still src/styles/kayu/entry.tsx Sampul out/kayu/sampul.png --gl=angle
node node_modules/@remotion/cli/remotion-cli.js still src/styles/kayu/entry.tsx Contoh out/kayu/f120.png --frame=120 --gl=angle
```

Banyak still: `remotion-cli.js bundle` sekali ke folder, lalu `still <folder-bundle> ...` per frame secara
berurutan. Lebih dari 3 proses sekaligus bisa memberi frame putih; kalau still kosong, render ulang.

## 6. Rujukan

Palet, cara membangun tokoh pasak, tempat, cahaya, lensa, kesalahan umum, dan peta file: `references/STYLE.md`.
