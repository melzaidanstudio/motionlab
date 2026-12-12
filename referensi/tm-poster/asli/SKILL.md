---
name: typemotion-poster
description: TypeMotion gaya Poster Sinematik. Video vertikal gaya Poster Sinematik di Remotion - tiap shot adalah poster film fakta yang hidup: judul serif raksasa emas/krem, langit gradasi dramatis (ungu-merah muda-jingga, fajar, bara), elemen langit pahlawan (Bulan atau Matahari raksasa, Bumi), siluet kota/candi/gunung/tokoh bertepi cahaya, sinar dewa, kabut, debu cahaya, grain film, dan transisi zoom-through antar poster. Pakai saat diminta "video gaya poster sinematik", "poster film", "gaya poster fakta", "video what if", "gimana kalau...", "cinematic poster video", "movie poster style reel", "epic fact reel", "faceless documentary short", atau konten fakta tanpa wajah dengan VO narator. Cocok untuk sains "gimana kalau", fakta mengejutkan, hook sejarah (candi, monumen, peristiwa), teaser, dan pembuka mini dokumenter.
---

# Poster Sinematik

## 1. Yang dihasilkan

- Video 1080x1920, 30 fps, MP4, dibuat dengan Remotion + React (SVG + CSS murni; tidak butuh gambar dari luar).
- Cerita dibangun dari 3-8 POSTER. Tiap poster = satu kejadian besar + satu blok judul (2-3 baris). Antar poster
  dipotong dengan zoom-through (poster lama melesat maju, poster baru mundur ke tempat, kilat cahaya singkat).
- Gaya ini tanpa wajah: pemeran utamanya alam dan benda (Bulan, Matahari, air, api, candi, kota). Tokoh manusia,
  bila ada, berupa siluet kecil bertepi cahaya untuk skala.
- Cerita contoh: `stories/bulan-dekat.tsx` "Gimana kalau Bulan dua kali lebih dekat?" (32 detik, 8 poster: kota +
  Bulan raksasa, layar terbelah, pelabuhan banjir, dinding air, Bumi purba, diagram jarak, penggaris 3,8 cm, CTA).
  Pilot 1 poster: `stories/pilot-bulan.tsx`. Uji: `stories/uji-candi.tsx` "Candi ini dibangun tanpa semen" (11 detik).
- Still `Sampul` 1080x1350 untuk thumbnail feed.
- **Suara dan musik dibuat TERPISAH.** Skill ini hanya gambar dan animasi. Teks layar adalah judul poster (kata
  kunci, bukan kalimat penuh), jadi mudah ditimpa VO apa pun: cukup geser `at` tiap baris ke onset kata di VO-mu.
  Untuk menggabung: render video, lalu gabungkan dengan audio di editor atau
  `ffmpeg -i video.mp4 -i suara.wav -c:v copy -c:a aac -shortest jadi.mp4`.

## 2. Pasang

1. Salin folder `template/` di dalam skill ini ke folder project baru.
2. Di folder itu jalankan `npm ci` (Node 20.19+ atau 22.13+, ffmpeg di PATH).
3. Cek contoh:
   `node node_modules/@remotion/cli/remotion-cli.js still src/styles/poster/entry.tsx Contoh out/poster/f30.png --frame=30 --gl=angle`
   Buka PNG-nya. Kalau terlihat Bulan raksasa di belakang kota dengan judul emas "BULAN 2X LEBIH DEKAT?", pemasangan beres.

## 3. Membuat cerita baru

1. **Fakta dulu.** Tiap angka atau klaim harus didukung DUA sumber yang sepakat. Kalau sumber berbeda (mis. jumlah
   batu candi) atau tidak ada dua sumber, buang angkanya dan pakai kalimat kualitatif ("tanpa semen", "berabad-abad").
   Dramatisasi visual (dinding air, banjir) boleh, tapi jangan beri angka korban/meter yang tidak bersumber. Catat
   sumber di naskah.
2. **Tulis cerita 4-8 beat** (satu beat = satu poster: apa yang terjadi + judulnya) dan minta persetujuan pengguna
   sebelum menggambar. Pola yang terbukti: hook pertanyaan -> akibat 1 -> akibat 2 (puncak visual: air/api/runtuh)
   -> twist fakta -> bukti skala (penggaris, siluet orang, diagram) -> penutup.
3. **Hook 2 detik pertama = gerak besar, bukan poster diam.** Frame 0 sudah harus bergerak: benda langit sudah
   membesar, teras candi sudah jatuh, ombak sudah bergulung, kamera sudah mendorong. Judul hook boleh utuh dari
   frame 0 (`at: -30`). Rehook tiap 3-4 detik: poster baru, angka besar terhentak, hentakan/getar, kilat.
4. **Salin cerita** `stories/uji-candi.tsx` (pendek, 3 poster) atau `stories/bulan-dekat.tsx` (panjang) menjadi
   `stories/<nama>.tsx`. Impor hanya dari `kit/` dan `src/core/`.
5. **Satu komponen per poster**, menerima `f` (frame global). Kerangka tetap:
   ```tsx
   <Frame f={f} sky={SKY.dawn /* atau skyOf(bright, dark) */} wash={0.4}>
     <g transform={cam(0.3, 10)}><SkyFill /><Stars .../></g>        // langit
     <g transform={cam(0.5, 14)}><Streaks .../></g>                // garis cahaya
     <g transform={cam(0.7, 8)}><Moon/Sun .../></g>                // elemen pahlawan
     <g transform={cam(0.85, 4)}><Ridge/City .../><Mist/></g>       // latar jauh
     <g transform={cam(1.1, 0)}>landmark / air / aksi utama</g>
     <g transform={cam(1.4, -6)}>siluet depan, tokoh Siluet</g>     // latar depan
   </Frame>
   ```
   dengan `const cam = (k, dy) => \`${shakeT(f, getar, k)} ${camT(push, k, dy)}\`` dan `push = ramp(f, mulai, akhir)`.
   Set siap pakai: `CityPoster` (kota malam + Bulan + monumen + banjir/dinding air), `SplitScreen` (SEKARANG vs KALAU).
6. **Elemen baru**: pahlawan langit baru -> salin `Sun` di `kit/celestial.tsx` (gambar di lingkaran r=100, lalu
   `scale(r/100)`). Landmark baru -> salin `Candi`/`Stupa` di `kit/landmark.tsx` (isi `url(#stoneLit|stoneShade)`,
   tepi atas warna rim, garis sambungan tipis). Tokoh -> `Siluet` + `POSE` + `mixPose` di `kit/figure.tsx`.
   Latar alam -> `Ridge`, `Mist`, `Sea`, `Volcano`, `ForeRocks`, `Embers`. Air -> `kit/water.tsx`.
7. **Judul**: array `TitleBlock[]` (`from`, `to`, `lines` dengan `text`, `at`, `size`, `grad: "gold" | "cream"`), dirender
   `<Titles>`. Baris cream kecil = pengantar, gold besar = kata kunci/angka. Maks 3 baris, maks ~14 huruf per baris gold.
8. **Rakit** dengan `<ZoomStage f cuts scene titles over top>`: `cuts` = frame potong poster, `scene` = poster aktif
   (`sceneAt(f)`), `over` = label/CTA, `top` = `<Billing text="NAMA MEREKMU" />`.
9. Daftarkan di `entry.tsx` (`<Composition id=... durationInFrames=...>`), render still 6 frame, cek aturan di bawah,
   render pilot `--frames=0-90`, baru render penuh.

## 4. Aturan yang paling sering dilanggar (periksa tiap still)

- **Frame 0 harus bergerak besar.** Bandingkan still frame 0 dan frame 20: kalau hampir sama, hook gagal. Benda
  pahlawan sudah bergerak/membesar, ada benda jatuh/ombak/kamera dorong sejak frame 0.
- **Kejadian merusak harus terbaca jelas di layar HP.** Air: tepi atas berbuih putih tebal, garis gelombang bergulir
  ke kamera, cipratan, air MENUTUPI benda yang dikenal (dermaga, kaki monumen, tiang ukur), getar kamera saat hantam.
  Api/lava: oranye terang + glow + asap bergerak, bukan titik merah kecil. Runtuh/hentak: debu (`DustPuff`) + getar.
  Kalau di lebar 360 px tidak jelas apa yang terjadi, perbesar kejadiannya atau dekatkan kamera.
- **Judul di y 300-1450 dan tidak bertabrakan dengan sumber cahaya.** Blok judul default top 318. Taruh Matahari/
  Bulan terang di bawah judul atau di samping (judul emas di atas cakram terang sulit dibaca). Bangunan tinggi
  jangan menembus baris judul; geser landmark ke bawah.
- **Satu poster = satu kejadian + satu blok judul.** Jangan kalimat VO penuh di layar; kata kunci saja.
- **Angka di judul harus berasal dari dua sumber** (lihat langkah 1). Bukti skala (penggaris, diagram) harus tepat
  (penggaris sentimeter benar, garis emas berhenti tepat di angka).
- **Siluet tokoh**: satu `Siluet` = satu orang, dua lengan, dua kaki, kaki menapak di garis tanah (`y` = tanah),
  tokoh beraksi (melangkah, menunjuk, takjub), tidak berdiri kaku.
- **Transisi hanya zoom-through** (`ZoomStage`); tidak ada potong keras atau fade panjang. Kilat <= 0.22.
- **Selalu tutup dengan `Frame`**: debu, vinyet, grain menyatukan semua poster.
- Semua gerak dari nomor frame (`useCurrentFrame`, `hash()`, `Math.sin(f)`), tanpa `Math.random()`.
- Nama tokoh, merek, kota fiktif atau generik; landmark digambar generik (tidak meniru logo/foto). Nama asli
  tempat bersejarah boleh di teks bila faktanya bersumber.

Cara periksa: render still di 6 frame (0, 20-30, tiap poster, puncak visual, akhir), gabung jadi lembar kontak,
lihat juga diperkecil ke lebar 360 px: judul terbaca, kejadian jelas, tidak ada anggota tubuh dobel.

## 5. Perintah render

```
node scripts/render.mjs Contoh out/poster/contoh.mp4 --entry=src/styles/poster/entry.tsx --concurrency=2
node node_modules/@remotion/cli/remotion-cli.js still src/styles/poster/entry.tsx Sampul out/poster/sampul.png --gl=angle
node node_modules/@remotion/cli/remotion-cli.js still src/styles/poster/entry.tsx Contoh out/poster/f30.png --frame=30 --scale=0.5 --gl=angle
```

Jalankan `node` langsung (bukan `npx`). Pilot: tambahkan `--frames=0-90` pada perintah pertama. Mesin lemah:
`--concurrency=1` (blur SVG berat). Lembar kontak:
`ffmpeg -i f0.png -i f30.png ... -filter_complex hstack=inputs=6 sheet.jpg`.
Sampul: salin `BulanSampul` (poster hook dipotong ke 1080x1350, judul emas, nama gaya), isi penting di y 120-1230.

## 6. Rujukan

Palet, tipografi, lapisan, kamera, tekstur, larangan, peta file, dan cocok/kurang cocok ada di `references/STYLE.md`.
