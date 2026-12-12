---
name: typemotion-pensil
description: TypeMotion gaya Sketsa Pensil. Video animasi vertikal bergaya sketsa pensil grafit di kertas: arsiran dan arsiran silang yang dijepit ke bentuk, usapan jari, garis bantu dan garis terhapus yang terlihat, garis yang "boil" on twos, sorot dari penghapus. Pakai saat diminta "video gaya sketsa pensil", "animasi pensil", "gambar pensil bergerak", "pencil sketch style video", "graphite drawing animation". Cocok untuk horor pendek, misteri, kenangan, dan cerita tanpa kata dengan teks di layar.
---

# Sketsa Pensil

## 1. Apa yang dihasilkan

Video 1080x1920, 30 fps, dibuat di Remotion (React + SVG). Semua digambar dengan kode: tidak ada gambar dari luar.
Gelap-terang murni dari kepadatan grafit. Contoh yang disertakan: `stories/ketukan.tsx`, horor 19 detik tanpa suara
"Ketukan Jam Tiga" (ketukan di jendela kamar lantai dua, tirai dibuka kosong, lalu ketukan datang dari dalam lemari).

## 2. Pasang

1. Salin folder `template/` di dalam skill ini ke folder project baru.
2. Di folder itu jalankan `npm ci`.
3. Cek render contoh (perintah di langkah 5). Kalau `npx` diblokir PowerShell, jalankan `node` langsung seperti di bawah.
   Font diambil dari Google Fonts saat render, jadi perlu internet.

## 3. Membuat cerita baru

1. Tulis cerita singkat dulu (tokoh, tempat, peristiwa, twist), dan minta persetujuan pengguna sebelum menggambar.
2. Pecah jadi 4-6 beat. Beat pertama = aksi atau pertanyaan dalam 2 detik pertama. Ganti informasi tiap 3-4 detik.
   Tulis untuk tiap beat: framing (dekat/sedang/lebar), aksi tokoh, ekspresi, caption (maks 2 baris), kata bunyi.
3. Buat `src/styles/pensil/stories/<nama>.tsx`. Satu komponen per shot yang menerima frame; susun dengan `<Shot>`
   (tumpang 14 frame). Pakai hanya `kit/`: `Girl`, `reachArm`, `Hand`, `NightFill`, `Window`, `Curtain`, `Wardrobe`,
   `Blanket`, `Tone`, `FormHatch`, `Smudge`, `Erase`, `Line`, `Caption`, `SoundWord`. Tokoh atau benda baru: buat di
   `kit/` dengan pola yang sama (`PaperFill` -> `Tone`/`FormHatch` -> `Line`). Benda kotak: proyeksi 3D seperti
   `kit/wardrobe.tsx` (perspektif dua titik), bukan persegi tampak depan.
4. Daftarkan di `entry.tsx` (Composition baru atau ganti komponen "Contoh"), atur `durationInFrames`.
5. Render pilot: 6 still (satu per shot), periksa, perbaiki. Lalu render penuh.

## 4. Aturan yang paling sering dilanggar

- Latar malam `NightFill` 0.85-0.9; subjek 0.1-0.3. Jangan mengarsir semua benda sama rata: pakai `within` untuk sisi bayangan.
- Jangan pakai overlay hitam atau warna. Gelap = grafit lebih rapat; terang = kertas atau penghapus (`Erase`).
- Wajah hanya diusap (`Smudge` lewat `shade`), tidak diarsir. Kilau mata dan tepi cahaya bulan = hapusan.
- Tiap tokoh selalu bergerak dan ekspresinya sesuai situasi (takut: `eyes="wide" brows="fear" mouth="tight" shrug`).
- Hitung lengan tiap shot: bahu -> siku -> tangan; lengan yang tak tampak harus tertutup benda atau frame.
  Tangan di atas selimut/kusen: gambar `<Girl only="arms" />` sesudah bendanya.
- Lengan selalu lewat `reachArm(bahu, pergelangan, bend, arahJari, { pose })`, jangan menebak titik siku.
  Tangan harus terbaca tangan: jari terpisah dengan ruas dan kuku. Mencengkeram tepi = `pose: "hook"`,
  menggenggam tirai dari belakang = `"wrap"` (jari melintang kain), tangan menggantung = `"relax"`.
- Baju dan kulit: arsiran lintas-kontur (`FormHatch`) hanya di sisi gelap, bidang terang hampir kertas. Wajah dan
  leher hanya diusap.
- Bidang paling gelap tanpa bintik putih: jangan menambah gigi kertas sendiri, `Shot` sudah memasangnya di nada tengah.
- Caption di y 300-1500, tidak menutupi wajah atau tangan.
- Semua gerak dari nomor frame (`useCurrentFrame`, `random(seed)`), garis boil on twos (`boilKey`).
- Periksa still juga di lebar 360 px: wajah, tangan, teks harus terbaca; subjek jelas lebih terang dari latar.

## 5. Perintah render (dari folder project)

```
node scripts/render.mjs Contoh out/pensil/contoh.mp4 --entry=src/styles/pensil/entry.tsx --concurrency=2
node node_modules/@remotion/cli/remotion-cli.js still src/styles/pensil/entry.tsx Sampul out/pensil/sampul.png --gl=angle
node node_modules/@remotion/cli/remotion-cli.js still src/styles/pensil/entry.tsx Contoh out/pensil/f120.png --frame=120 --gl=angle
```

Lembar kontak 6 frame (ffmpeg): render 6 still lalu gabungkan dengan `hstack`/`vstack` ke `out/pensil/sheet.jpg`.

## 6. Rujukan

Detail palet, tokoh, tempat, tabel cahaya, kamera, kesalahan umum, dan peta file: `references/STYLE.md`.
