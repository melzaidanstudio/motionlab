---
name: typemotion-batik
description: TypeMotion gaya Batik Gerak. Video vertikal gaya batik bergerak (batik style animation) di Remotion - gambarnya dibuat seperti batik tulis, dengan garis malam bermanik dari canting yang tergambar sendiri, bidang bermalam yang menolak pewarna, celupan nila dan soga, retak remukan, isen-isen dari kode, dan kain katun yang beriak. Pakai saat diminta "video gaya batik", "animasi batik", "batik motion", "batik style video", "explainer budaya gaya batik". Cocok untuk edukasi budaya, proses kerajinan, dongeng Nusantara, dan cerita yang berubah lewat proses (digores, dicelup, dilorod).
---

# Visual Batik Gerak

## 1. Apa yang dihasilkan

Video 1080x1920, 30 fps, dibuat di Remotion (React + SVG). Semua digambar dengan kode: kain mori bertenun,
garis malam bermanik, celupan yang merembes dengan tepi tidak rata, remukan, uap, gelembung, dan tangan
perajin yang digambar sebagai bidang batik. Tanpa aset dari internet.
Contoh yang disertakan: `stories/tahapBatik.tsx`, edukasi budaya 19 detik "tahap membuat batik tulis"
(molani, nyanting, pencelupan, nglorod, lalu fakta UNESCO 2009), tanpa suara, teks bahasa Indonesia,
plus sampul 1080x1350 (sebelum/sesudah).

## 2. Pasang

1. Salin folder `template/` di dalam skill ini ke folder project baru.
2. Di folder itu jalankan `npm ci`.
3. Render contoh (langkah 5). Kalau `contoh.mp4` jadi dan kainnya terlihat seperti batik, siap.

## 3. Membuat cerita baru

1. Tulis cerita dulu dalam 4-6 beat (3-4 detik per beat): apa yang terjadi di kain, tangan berbuat apa,
   judul dan penjelasan tiap beat. Untuk fakta, cek setiap angka/istilah di dua sumber; yang ragu dibuang.
   Minta persetujuan pengguna sebelum menulis kode.
2. Buat file baru `src/styles/batik/stories/<nama>.tsx`. Pola dari contoh:
   - motif: `const M = buildMotif({ w: CLOTH.w, h: CLOTH.h, seed: "x", period: 300, line: 4.6 })`
     (atau buat `Stroke[]` sendiri dengan `beads()` untuk gambar lain: rumah, perahu, tokoh wayang-batik).
   - jadwal `T` (frame per beat) dan fungsi `state(f): ClothState` (pencil, wax, flood1/2, waxTint, crackle, ripple, wet).
   - `<Cloth m={M} s={state(f)} frame={f} idp="kc" />` di dalam `<g transform=translate(CLOTH.x, CLOTH.y)>`.
   - tangan: `<ToolHand tool="canting" x={tip[0]} y={tip[1]} />` dengan `tip = smoothTip(f, q => tipAt(M, q), a, b)` (dari `kit/motion.ts`, juga `slide` untuk masuk/keluar);
     pegangan kain: `<HoldHand side="L" .../>` + `<HoldHand side="R" .../>`.
   - cairan: `<Bath kind="nila" | "air" level={...} />`; caption: `<Title t={f - mulai} out={...} num="1" term="..." desc="... *kata ..." />`.
3. Daftarkan di `entry.tsx`: `<Composition id="NamaBaru" component={...} durationInFrames={...} fps={30} width={1080} height={1920} />`.
4. Render pilot beberapa detik (`--frames=0-120`), periksa still, lalu render penuh.

## 4. Aturan yang paling sering dilanggar

- Hook di 2 detik pertama: buka dengan aksi atau pertanyaan di layar sejak frame 0 (contoh: batik jadi yang
  "diputar mundur"). Rehook tiap 3-4 detik: judul tahap baru atau penjelasan baru.
- Proses harus urut: pola → malam → celup → lorod. Pewarna tidak muncul di bagian yang belum bermalam.
- Tangan selalu beraksi dan tepat di ujung alat; satu perajin = paling banyak dua tangan, tidak ada lengan dobel.
- Jari cukup tebal dan alat terlihat di antara ibu jari dan telunjuk.
- Caption di y 300-600 (di atas kain), tidak menutupi tangan, maksimal ~960 px lebar, minimal 44 px.
- Motif contoh hanya terinspirasi parang/kawung; jangan menyebut nama motif daerah kecuali sudah dicek.
- Semua dari nomor frame (`useCurrentFrame`, `random(seed)`), tidak pakai `Math.random()`.
- Cara periksa: still di 6 frame (pembuka, tiap tahap di tengah), juga diperkecil ke lebar 360 px.
  Pastikan istilah terbaca, garis malam bermanik terlihat, tidak ada garis tegak dari filter riak,
  tidak ada frame putih (render ulang kalau kosong), tangan memegang alat dengan benar.

## 5. Perintah render (dari folder project, pakai `node` langsung)

```
node scripts/render.mjs Contoh out/batik/contoh.mp4 --entry=src/styles/batik/entry.tsx --concurrency=2
node node_modules/@remotion/cli/remotion-cli.js still src/styles/batik/entry.tsx Sampul out/batik/sampul.png --gl=angle
node node_modules/@remotion/cli/remotion-cli.js still src/styles/batik/entry.tsx Contoh out/batik/f120.png --frame=120 --gl=angle
```

Banyak still lebih cepat dari bundle: `node node_modules/@remotion/cli/remotion-cli.js bundle src/styles/batik/entry.tsx --out-dir=out/batik/bundle`,
lalu `... still out/batik/bundle Contoh out/batik/fN.png --frame=N --gl=angle`. Jalankan still berurutan
(lebih dari ~3 proses sekaligus bisa menghasilkan frame putih).

## 6. Rujukan

Palet, tokoh, tempat, suasana, transisi, daftar kesalahan dan peta file: `references/STYLE.md`.
