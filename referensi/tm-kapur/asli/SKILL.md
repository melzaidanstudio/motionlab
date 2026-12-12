---
name: typemotion-kapur
description: TypeMotion gaya Kapur Papan Tulis. Video vertikal gaya kapur papan tulis (chalkboard style video) di Remotion - garis kapur yang menggambar dirinya sendiri, tulisan tangan guru, debu kapur, arsiran, tangan guru yang menulis, dan penghapus yang menyapu papan sebagai transisi. Pakai saat diminta "video gaya kapur", "gaya papan tulis", "chalkboard explainer", "chalk animation", "whiteboard-style tapi papan hijau". Paling cocok untuk explainer sains, pelajaran, tips langkah demi langkah, dan "kenapa begini?".
---

# Visual Kapur Papan Tulis

## 1. Apa yang dihasilkan

Video 1080x1920, 30 fps, dibuat di Remotion (React + SVG). Semua digambar dengan kode: papan hijau,
goresan kapur bertekstur, tokoh kapur yang beraksi, tangan guru yang menulis, penghapus yang menyapu.
Tanpa aset dari internet. Contoh yang disertakan: `stories/langit.tsx`, explainer sains 19,5 detik
"Kenapa langit biru, senja jingga?" (5 papan, tanpa suara, teks bahasa Indonesia), plus sampul 1080x1350.

## 2. Pasang

1. Salin folder `template/` di dalam skill ini ke folder project baru.
2. Di folder itu jalankan `npm ci`.
3. Cek render contoh (lihat langkah 5). Kalau `contoh.mp4` jadi dan terlihat seperti papan tulis, siap.

## 3. Membuat cerita baru

1. Tulis cerita dulu dalam 4-6 papan (tiap papan 3-5 detik): satu pertanyaan atau pernyataan besar per papan,
   gambar apa yang muncul, tokoh berbuat apa, ekspresinya apa. Untuk explainer, cek setiap fakta dan angka
   (dua sumber; yang ragu dibuang). Minta persetujuan pengguna sebelum menulis kode.
2. Buat file baru `src/styles/kapur/stories/<nama>.tsx`. Tiap papan adalah `SceneDef`:
   `{ dur, wipe: 24, focus, build: (t) => Item[] }`. Di dalam `build`, susun item dengan kit:
   - tulisan: `write("Teks [blue:KATA KUNCI]", x, y, ukuran, mulai, lama, { font: "head" })`
   - garis: `stroke(line(a, b, "seed"), CHALK.white, mulai, lama)`; juga `poly`, `arc`, `circle`, `wave`
   - arsiran: `hatchFill(hatch(poligon, sudut, jarak, "seed"), warna, mulai, lama)`
   - tokoh: `...kid({ x, feet, pose: alive(poseAt(t, kunci), t), expr: exprAt(t, kunci), t0, s })`
   Jadwalkan item berurutan supaya tangan guru berpindah dengan wajar; hiasan sekunder diberi `noTip: true`.
   Semua waktu dari frame (tidak ada `Math.random()`), pakai `seed` string yang unik per goresan.
3. Daftarkan di `entry.tsx`: `<Composition id="NamaBaru" component={...} durationInFrames={sceneStarts(SCENES).total} .../>`.
4. Render pilot satu-dua papan (`--frames=0-120`), periksa still, lalu render penuh.

## 4. Aturan yang paling sering dilanggar

- Hook di 1-2 detik pertama: papan pertama dibuka dengan pertanyaan yang sedang ditulis, bukan judul diam.
- Rehook tiap 3-4 detik: tiap papan baru dibuka dengan judul/pertanyaan baru.
- Tokoh selalu beraksi dan ekspresinya mengikuti informasi (bingung -> kaget -> senang). Dua lengan, dua kaki,
  kaki menapak di garis tanah (`feet`).
- Jangan memakai `shade` untuk bidang kecil (jadi seperti semut TV); pakai `hatchFill`.
- Tulisan maksimal ~960 px lebar, ukuran minimal 40 px, tidak menimpa kepala tokoh, di y 330-1500.
- Transisi hanya lewat penghapus (otomatis di akhir tiap `SceneDef` kecuali yang terakhir). Tidak ada potong keras.
- Cara periksa: render still di 6 frame (awal, tengah tiap papan, saat menghapus, akhir), kecilkan ke lebar 360 px,
  pastikan judul dan kata kunci terbaca, tangan guru ada di titik yang sedang digambar, tidak ada tangan dobel.

## 5. Perintah render (jalankan dari folder project, pakai `node` langsung)

```
node scripts/render.mjs Contoh out/kapur/contoh.mp4 --entry=src/styles/kapur/entry.tsx --concurrency=2
node node_modules/@remotion/cli/remotion-cli.js still src/styles/kapur/entry.tsx Sampul out/kapur/sampul.png --gl=angle
node node_modules/@remotion/cli/remotion-cli.js still src/styles/kapur/entry.tsx Contoh out/kapur/f120.png --frame=120 --gl=angle
```

Banyak still sekaligus lebih cepat dari bundle: `remotion-cli.js bundle src/styles/kapur/entry.tsx --out-dir=out/kapur/bundle`,
lalu `still out/kapur/bundle Contoh out/kapur/fN.png --frame=N --gl=angle`.

## 6. Rujukan

Detail palet, tokoh, tempat, suasana, transisi, daftar kesalahan dan peta file: `references/STYLE.md`.
