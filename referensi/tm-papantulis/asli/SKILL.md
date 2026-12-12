---
name: typemotion-papantulis
description: TypeMotion gaya Papan Tulis Tangan. Video vertikal gaya papan tulis tangan (whiteboard animation): tangan realistis memegang spidol hitam menggambar garis demi garis di papan putih, gambar muncul tepat di ujung spidol, aksen warna sesekali (coretan merah, arsiran kuning/biru/hijau), papan bergeser cepat ke area baru atau disapu bersih, caption besar bergaya tulisan spidol, dibuat dengan Remotion (SVG murni, tanpa gambar dari luar). Pakai saat diminta "video gaya papan tulis", "papan tulis tangan", "animasi papan tulis", "tangan menggambar", "video doodle", "video explainer digambar", "whiteboard animation", "whiteboard explainer", "hand-drawn explainer", "doodle video", "drawing hand video", "sketch explainer", atau cerita yang ingin terasa seperti penjelasan yang digambar langsung. Cocok untuk explainer cara kerja dan sains dasar, cerita motivasi atau keuangan dengan twist, fabel singkat, tips langkah demi langkah, resep sederhana, perbandingan dua pilihan, dan pitch ide.
---

# Papan Tulis Tangan

## 1. Yang dihasilkan

- Video 1080x1920, 30 fps, MP4, dibuat dengan Remotion + React, gambar SVG murni (tanpa gambar dari luar).
- Papan tulis putih (kilap + bekas hapusan samar). Tangan kanan realistis berbayang (jari, kuku, buku jari, lengan
  baju, bayangan jatuh) memegang spidol dan menggambar; ujung spidol selalu tepat di garis yang sedang tumbuh,
  spidol berganti warna mengikuti tinta. Kamera menggeser papan ke area baru dengan blur gerak.
- Teks besar = caption bergaya tulisan spidol (Mali), kata muncul satu per satu mengikuti waktu ucapan, kata
  berwarna diberi garis bawah spidol.
- **Gambar dan animasi saja.** Suara narator, efek bunyi, dan musik dibuat TERPISAH oleh pembeli lalu digabung
  (misalnya dengan ffmpeg). Caption memakai waktu per kata (`say("...", [frame, ...])`), jadi tinggal menyamakan
  angka frame dengan rekaman VO-mu. Bunyi spidol, "whoosh" saat papan bergeser, dan bunyi benda menambah rasa genre.
- Cerita contoh: `stories/hemat.tsx` "Celengan Dina" (29,5 dtk): hook "Hemat tapi nggak kaya?" + celengan dicoret, lalu Dina super hemat mencoret kopi dan nonton, menabung
  sejuta sebulan; tetangganya Bima "boros" beli oven; antrean roti Bima makin panjang; penjelasan "hemat ada
  batasnya, penghasilan tidak ada atapnya"; twist: Dina memecahkan celengan dan buka toko roti di sebelah Bima.
- Cerita uji: `stories/uji-katrol.tsx` "Katrol" (11 dtk), explainer sains singkat. Pola terpendek untuk disalin.
- Still `Sampul` 1080x1350 untuk thumbnail feed. Pilot: `stories/pilot-hemat.tsx`.

## 2. Pasang

1. Salin folder `template/` di dalam skill ini ke folder project baru.
2. Di folder itu jalankan `npm ci` (Node 20.19+ atau 22.13+). ffmpeg harus ada di PATH.
3. Cek contoh:
   `node node_modules/@remotion/cli/remotion-cli.js still src/styles/papantulis/entry.tsx Contoh out/papantulis/f60.png --frame=60 --gl=angle`
   Buka PNG-nya. Kalau terlihat papan putih, tokoh berkerudung biru, cangkir dicoret merah, dan tangan memegang
   spidol di kanan bawah, pemasangan beres.

## 3. Membuat cerita baru

1. **Tulis cerita dulu dalam 4-8 beat** (siapa/apa, kejadian, penjelasan, twist/akhir) dan **minta persetujuan
   pengguna** sebelum menggambar. Sertakan kalimat VO/teks layar per beat dan perkiraan detik (VO santai kira-kira
   13-15 huruf per detik).
   - Hook = AKSI di 2 detik pertama, terlihat sejak frame 0: tangan sudah sedang menggambar, kamera zoom-out dari
     wajah tokoh, coretan merah menyilang. Bukan judul diam.
   - Rehook tiap 3-4 detik: papan bergeser ke area baru, coretan merah, benda jatuh/pecah, panah melesat, tokoh baru.
   - Akhiri dengan twist atau payoff yang digambar (bukan hanya ditulis).
2. **Petakan papan.** Papan tidak terbatas; tiap beat mendapat AREA sendiri (pusat kamera), misalnya
   A (540,960), B (-560,2400), C (1900,2400), D (1900,4200). Jarak antar area minimal 1300 px supaya gambar area
   lain tidak ikut terlihat (cek juga saat zoom-out: lebar terlihat = 1080 / z).
   Kamera: `CamKey[]` dengan `{ f, dur, x, y, z }`; pan cepat `dur` 10-15 frame. Ruang gambar di layar y 620-1400
   (caption di atas, y 330-560; merek "TypeMotion" di y 290).
3. Salin `stories/uji-katrol.tsx` (pendek) atau `stories/hemat.tsx` (panjang) menjadi `stories/<nama>.tsx`.
   Pakai komponen dari `kit/` saja.
4. **Gambar = daftar item berwaktu** (frame global):
   - `stroke(pts, t0, dur, "red", { w: 15 })` garis; `{ arrow: true }` panah; `{ dash: 26 }` putus-putus.
   - `write("Teks [red:penting]", x, y, size, t0, dur, { font: "note" })` tulisan tangan di papan.
   - `fill(shape, t0, dur, "yellow")` arsiran warna di dalam bentuk tertutup (aksen).
   - Titik garis dari `curve([[x,y],...], "seed")`, `line(a, b, "seed")`, `circle(cx, cy, r, "seed")`, `box()`, `arc()`.
     Setiap seed berbeda -> goyangan tangan berbeda.
   - Benda jadi: `drawingItems(cup(...))`, `piggy`, `coin`, `oven`, `bread`, `shop`, `cash`, `hammer`, `sunrise`,
     `ticket`, `cross` (tanda silang), `crack`, `tiny` (orang kecil), `aroma`.
   - Tokoh: `toItems(person({ x, y, s, hair, face, arms, shirt, hairColor, skirt }))`.
   - **Jadwalkan otomatis**: `sequence(items, t0, kecepatan, jeda, minDur)` menggambar item berurutan mulai t0, lama
     sebanding panjang garis (kecepatan 55-150 px/frame = cepat seperti video papan tulis). Tiap item minimal
     `minDur` frame (default 4): benda dengan banyak garis pendek (toko, wajah, katrol) jadi lambat, pakai
     `minDur` 2 dan `jeda` 0. Rantai bagian dengan `endOf(bagianSebelumnya) + 1` dan ekspor angka `endOf(...)`
     untuk dicek: gambar terakhir harus selesai minimal 1 detik sebelum adegan berganti.
   - Benda baru: tiru pola di `kit/props.ts` (fungsi `(cx, cy, s, seed) => Drawing` berisi `lines`, `fills`, `labels`).
5. **Tangan otomatis**: `<PenHand items={semuaItem} f={frame} cam={cam} />` di atas semua lapisan. Tangan mengikuti
   item yang sedang digambar, terangkat melengkung saat jeda <= 22 frame, keluar ke kanan bawah saat jeda panjang.
   Item dengan `noHand: true` muncul sendiri (pakai untuk label kecil atau benda yang jatuh/bergerak).
   Sudut lengan dihitung dari bahu di luar layar kanan bawah (`handAngle`). Untuk still/sampul: `<MarkerHand x y angle color />`.
6. **Susun komponen** (lihat `CeritaHemat`):
   ```
   <BoardStage cam={cam}>
     <BoardMotion cam={cam}><g transform={camTransform(cam)}><Ink items={items} t={f} idp="all" /></g></BoardMotion>
     <Caption f={f} from to words={say("Kalimat [red:kata].", [frame tiap kata])} />
     <Brand />
     <PenHand items={items} f={f} cam={cam} />
   </BoardStage>
   ```
   Gambar yang bergerak sesudah tergambar (kepala menggeleng, koin jatuh): `<Ink>` kedua di dalam `<g transform>`
   dengan `idp` lain, dan item itu dikeluarkan dari daftar utama.
7. **Penutup**: `<WipeClean p={ramp 10 frame}>`, lalu kamera loncat (`dur` 0) ke area kosong dan tangan menulis
   ajakan dengan `write()` + lingkaran merah. Tahan teks lengkap minimal 2 detik.
8. Daftarkan di `entry.tsx` (`Composition` dengan `durationInFrames`), render still di 6-10 frame, periksa, baru render penuh.

## 4. Aturan yang paling sering dilanggar (periksa tiap still)

- Ujung spidol HARUS menempel di ujung garis yang sedang tumbuh. Kalau tangan melayang: item itu `noHand` atau dua
  item tumpang tindih waktunya (pakai `sequence`, jangan menulis t0 manual yang bertabrakan).
- Hanya satu tangan, tangan kanan, dari kanan bawah. Jangan menggambar di x > 900 layar terlalu lama: lengan menutupi
  gambar. Gambar penting taruh di kiri/tengah, tangan menutupi sisi kanan bawah.
- Gambar muncul lewat spidol, bukan fade. Pengecualian kecil: label `noHand`, koin jatuh, garis gerak.
- Warna hanya aksen: hitam untuk garis, satu warna per benda. Dua tokoh = dua warna arsiran berbeda.
- Caption satu kalimat per layar, idealnya 2 baris (maks ~19 huruf per baris). Lebih dari 2 baris dikecilkan
  otomatis, tapi tetap jaga gambar paling atas di layar y >= 640 supaya tidak tertimpa caption. Kata pertama hook
  memakai frame negatif (mis. -3) supaya sudah terlihat di frame 0.
- Label `write()` dengan `anchor: "end"`/`"start"` mudah terpotong tepi layar: hitung lebarnya
  (`textWidth`) dan cek posisinya di layar dengan `toScreen()`.
- Jangan biarkan layar diam > 1 detik: di tengah beat tambahkan panah, label, lingkaran, atau coretan kecil.
- Area papan lain tidak boleh ikut masuk layar (cek tepi layar saat zoom-out < 1).
- Tokoh: dua lengan, dua kaki, wajah sesuai situasi (`smug` saat sombong, `shock` saat twist).
- Semua gerak dari nomor frame (`useCurrentFrame`, `interpolate`, `hash`, noise ber-seed), tanpa `Math.random()`.
- Nama tokoh, merek, tempat fiktif. Angka/fakta di explainer harus benar; kalau ragu, buat kualitatif.

Cara periksa: render seluruh video kecil `--scale=0.4` (cepat), lalu
`ffmpeg -i lo.mp4 -vf "fps=1,scale=216:384,tile=9x4" -frames:v 1 sheet.jpg` dan lihat lembar kontak.

## 5. Perintah render

```
node node_modules/@remotion/cli/remotion-cli.js still src/styles/papantulis/entry.tsx Contoh out/papantulis/f300.png --frame=300 --gl=angle --scale=0.5
node node_modules/@remotion/cli/remotion-cli.js render src/styles/papantulis/entry.tsx Contoh out/papantulis/lo.mp4 --scale=0.4 --gl=angle
node scripts/render.mjs Contoh out/papantulis/contoh.mp4 --entry=src/styles/papantulis/entry.tsx --concurrency=2
node node_modules/@remotion/cli/remotion-cli.js still src/styles/papantulis/entry.tsx Sampul out/papantulis/sampul.png --gl=angle
```

Jalankan `node` langsung (bukan `npx`). Gabung suara buatanmu:
`ffmpeg -i video.mp4 -i suara.wav -c:v copy -c:a aac -shortest jadi.mp4`.
Kecepatan: sekitar 0,1 detik/frame pada skala 0,4; 0,3-0,6 detik/frame ukuran penuh.

## 6. Rujukan

Palet, tipografi, aturan bentuk, gerak, tekstur, larangan, jenis cerita yang cocok, dan peta file ada di `references/STYLE.md`.
