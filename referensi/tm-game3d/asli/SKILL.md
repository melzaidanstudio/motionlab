---
name: typemotion-game3d
description: TypeMotion gaya Karakter 3D Game. Video skit komedi vertikal dengan tokoh manusia 3D semi-realistis bergaya game konsol lama (rangka sendi, tekstur dicat tangan, wajah berekspresi) di tempat sehari-hari Indonesia (warung, gang kampung), kamera cutscene dengan zoom reaksi dan whip, caption putih bergaris hitam tebal, semua dibuat kode di Remotion + React Three Fiber. Pakai saat diminta "video gaya karakter 3D game", "skit 3D kayak game", "animasi 3D drama sehari-hari", "3D game character skit", "old console game style video", "GTA-like 3D comedy skit". Cocok untuk skit komedi/drama pendek, reaksi lucu, plot twist sehari-hari, iklan bercerita.
---

# Karakter 3D Game

## 1. Hasilnya

Video vertikal 1080x1920, 30 fps, dirender Remotion dari kode (tanpa foto, tanpa aset internet), tanpa suara:
cerita dibawa oleh akting, caption 1-2 kata, dan efek bunyi tertulis. Contoh yang disertakan: "Otot Baja",
18 detik (`stories/kucing.tsx`): cowok kekar pamer otot ke dua temannya di warung, anak kucing datang dan
mengeong, dia menjerit melompat ke bangku, temannya tertawa, penutup "OTOT BAJA / NYALI KERUPUK".
Juga still sampul 1080x1350.

## 2. Pasang

1. Salin folder `template/` di dalam skill ini ke folder project baru.
2. Di folder itu jalankan `npm ci` (butuh Node 20+ dan ffmpeg di PATH).
3. Cek contoh: `node scripts/render.mjs Contoh out/game3d/contoh.mp4 --entry=src/styles/game3d/entry.tsx --concurrency=2`.
   Jalankan `node` langsung, bukan `npx` (bisa diblokir PowerShell).

## 3. Membuat cerita baru

1. Tulis cerita dulu (3-6 kalimat) dan minta persetujuan: siapa, di mana, apa kejadiannya, punchline-nya.
   Hook di 2 detik pertama harus aksi (tokoh sudah bergerak + kata pertama muncul), bukan judul diam.
2. Pecah jadi 6-8 shot untuk 15-20 detik, peristiwa baru tiap 2-3 detik. Tulis tabel beat di kepala file cerita.
3. Salin `stories/kucing.tsx` jadi `stories/<nama>.tsx`. Ubah tata letak (posisi tokoh, bangku), pemeran
   (`kit/cast.ts`: salin `CharSpec`, ganti kulit, rambut, `Fabric` baju/celana, badan), pose kunci per tokoh
   (`track` + `ARM`/`LEG` dari `kit/act.ts`), daftar `SHOTS` (posisi/tatap/fov, `punch`, `shake`, `whipDir`),
   dan `Words` (caption + efek bunyi). Hanya pakai `kit/`.
4. Tempat baru: buat komponen seperti `WarungGang` dari kotak/silinder + tekstur `paint*` di `kit/places.tsx`,
   isi dengan detail berlapis seperti `GangDressing` (`kit/dressing.tsx`), dan pasang `ContactShadow` di bawah tiap tokoh/benda.
5. Daftarkan komposisi di `entry.tsx` (`Contoh` 1080x1920 30 fps, `Sampul` still 1080x1350).
6. Render 6 still dulu (perintah di bawah), periksa, perbaiki, lalu potongan `--frames=0-90`, lalu full.

## 4. Aturan yang paling sering dilanggar (periksa tiap still)

- Tiap tokoh beraksi tiap frame (kedip, napas, kunyah, menoleh, tertawa, gemetar); ekspresi sesuai situasi.
- Hitung anggota tubuh: dua lengan, dua kaki, satu kepala per tokoh; tangan benar-benar menggenggam benda
  (`holdL/holdR`, gelas `upright`). Kaki menapak lantai/dudukan, tidak tembus.
- Layar vertikal sempit: pastikan semua tokoh penting masuk frame; dua orang = kamera serong, bukan sejajar.
- Close-up reaksi: wajah terlihat, tidak tertutup lengan atau tiang. Pindah shot selalu dengan whip/zoom.
- Caption 1-2 kata, putih bergaris hitam, di y 400-1450 dan tidak menutupi wajah; efek bunyi kecil dekat sumbernya.
- Cek versi kecil: `ffmpeg -i f.png -vf scale=360:-1 kecil.png`, kata dan ekspresi tetap terbaca.
- Semua gerak dari `useCurrentFrame` dan `random(seed)`; tidak ada `Math.random()`.
- Nama, merek, nomor telepon di tempat harus fiktif.

## 5. Perintah render

```
node scripts/render.mjs Contoh out/game3d/contoh.mp4 --entry=src/styles/game3d/entry.tsx --concurrency=2
node node_modules/@remotion/cli/remotion-cli.js still src/styles/game3d/entry.tsx Sampul out/game3d/sampul.png --gl=angle
node node_modules/@remotion/cli/remotion-cli.js still src/styles/game3d/entry.tsx Contoh out/game3d/f120.png --frame=120 --gl=angle
```

Banyak still: `remotion-cli.js bundle` sekali ke folder, lalu `still <folder-bundle> ...` per frame secara
berurutan. Lebih dari 3 proses sekaligus bisa memberi frame putih/kosong; kalau still kosong, render ulang.

## 6. Rujukan

Palet, rangka tokoh, ekspresi, tempat, cahaya, kamera, caption, kesalahan umum, dan peta file:
`references/STYLE.md`.
