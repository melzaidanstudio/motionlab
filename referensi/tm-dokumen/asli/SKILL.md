---
name: typemotion-dokumen
description: TypeMotion gaya Explainer Dokumen. Video vertikal gaya explainer dokumen investigasi (investigative document explainer): meja kayu di bawah lampu kerja, kertas ketikan mesin tik yang diketik huruf demi huruf, kliping koran fiktif, stabilo kuning, lingkaran dan panah spidol merah yang digambar tangan, kertas tempel, paku payung dan benang merah di papan gabus, stempel yang dibanting, kaca pembesar, peta dengan sisipan perbesaran, dan kamera yang menyapu serta zoom antar dokumen, dibuat dengan Remotion (SVG murni, tanpa gambar dari luar). Pakai saat diminta "video gaya dokumen", "explainer dokumen", "gaya investigasi", "kayak berkas kasus", "papan detektif", "benang merah", "kliping koran", "mesin tik", "video sejarah gaya arsip", "fakta unik dibedah kayak kasus", "document explainer", "investigation board", "conspiracy board style", "case file video", "newspaper clipping explainer", "red string board", "typewriter explainer". Cocok untuk sejarah dan asal-usul, fakta unik/misteri kecil yang diungkap, "kasus" lucu kantor/keluarga, kronologi kejadian, cerita di balik merek atau benda, teori penonton yang dibantah atau dibuktikan.
---

# Explainer Dokumen

## 1. Yang dihasilkan

- Video 1080x1920, 30 fps, MP4, dibuat dengan Remotion + React, gambar SVG murni (tanpa foto, gambar, atau model dari luar).
- Dunia = meja kayu gelap (atau papan gabus) yang dilihat dari atas, disorot lampu kerja hangat dengan vinyet.
  Di atasnya dokumen kertas: lembar ketikan, kartu indeks bergaris, map manila, kliping koran FIKTIF, foto polaroid
  berisi ilustrasi kode, peta kertas. Penyidik "menandai" dokumen: stabilo kuning, lingkaran/panah/coretan spidol
  merah yang digambar sendiri, kertas tempel yang ditempel dengan hentakan, paku + benang merah, stempel dibanting.
- Kamera menyapu dan zoom antar dokumen dengan blur gerak; tiap adegan kamera sedikit melayang (handheld halus).
- Teks besar VO = potongan kertas putih berketik tebal (Courier Prime Bold) yang ditempel per baris, kata muncul
  sesuai waktu ucapan, kata kunci distabilo.
- **Gambar dan animasi saja.** Suara narator, efek bunyi (ketikan, stempel, spidol), dan musik dibuat TERPISAH oleh
  pembeli lalu digabung (misalnya dengan ffmpeg). Teks besar memakai waktu per kata (`w("kalimat", [frame,...])`),
  jadi tinggal menyamakan angka frame dengan rekaman VO-mu.
- Cerita contoh: `stories/diponegoro.tsx` "Kasus Lukisan Penangkapan Diponegoro" (29,4 dtk): dua sketsa adegan
  dibanting, versi Belanda "Penyerahan" vs Raden Saleh "Penangkapan", kaca pembesar pasrah vs tegas, kepala tokoh
  Belanda dilingkari, wajah sang pelukis di antara pengikut (benang merah), twist: dihadiahkan ke Raja Belanda.
- Contoh tambahan: `stories/proklamasi.tsx` (Composition `Proklamasi`, 35 dtk): mesin tik, peta + sisipan, draf
  tulisan tangan, kertas diremas ke tong sampah, kliping fiktif.
- Cerita uji: `stories/uji-gorengan.tsx` "Kasus Gorengan Hilang" (11 dtk): pola terpendek untuk disalin.
- Still `Sampul` 1080x1350 untuk thumbnail feed. Pilot: `stories/pilot-proklamasi.tsx` (4 dtk).

## 2. Pasang

1. Salin folder `template/` di dalam skill ini ke folder project baru.
2. Di folder itu jalankan `npm ci` (Node 20.19+ atau 22.13+). ffmpeg harus ada di PATH.
3. Cek contoh:
   `node node_modules/@remotion/cli/remotion-cli.js still src/styles/dokumen/entry.tsx Contoh out/dokumen/f200.png --frame=290 --gl=angle`
   Kalau terlihat sketsa pensil dua versi adegan dan kartu "PENANGKAPAN" distabilo di atas meja kayu, pemasangan beres.

## 3. Membuat cerita baru

1. **Tulis cerita dulu dalam 4-8 beat** dan **minta persetujuan pengguna** sebelum menggambar. Tiap beat: dokumen
   apa yang tampil, tanda apa yang digambar (lingkaran, panah, stempel), kalimat teks layar, perkiraan detik.
   - Bentuk "kasus": pertanyaan aneh -> bukti 1 -> bukti 2 -> petunjuk mengarah ke X -> twist/pengungkapan -> penutup.
   - Hook = AKSI di frame 0: mesin tik sedang menghantam huruf, stempel dibanting (`Stamp at={0}`), kertas
     dibanting ke meja. Teks pertama mulai `from={-6}` supaya sudah tampil di frame 0. Jangan judul diam.
   - Rehook tiap 3-4 detik: dokumen baru disapu masuk, stempel, benang merah terulur, kertas tempel, lingkaran merah.
   - Fakta sejarah/sains: tiap angka/tanggal dicek ke DUA sumber; yang ragu dibuang atau dibuat kualitatif.
     Tulis sumber kecil di layar. Kliping koran selalu koran FIKTIF (nama karangan, tulis "koran fiktif" kecil).
2. Pecah beat menjadi shot (`Shot1`, `Shot2`, ...) dengan rentang frame. Satu shot = satu `<Stage>` (satu meja/papan
   dengan kamera sendiri). Ganti shot dengan potong + sapuan: `blur={whip(f, potong - 8, 16, "z")}` di kedua shot,
   lalu pilih shot aktif dengan `SHOTS.find(...)` (lihat akhir `stories/diponegoro.tsx`).
3. Salin `stories/uji-gorengan.tsx` (pendek) atau `stories/diponegoro.tsx` (panjang) menjadi `stories/<nama>.tsx`.
   Pakai komponen dari `kit/` saja.
4. Susun tiap shot di koordinat DUNIA (px, meja besar), dari bawah ke atas:
   `<Desk/>` atau `<Desk/>` + `<Cork x y w h/>` -> dokumen (`Sheet`, `IndexCard`, `Clipping`, `Folder`, `Photo`,
   `MapCard`) -> tanda (`Highlight`, `Circle`, `Arrow`, `Strike`) -> `Sticky`, `Stamp` -> `RedString` -> `Pin` paling atas.
   Isi dokumen digambar di dalam komponennya dengan (0,0) = pojok kiri atas kertas.
5. Kamera: `camAt(f, [[frame, { x, y, z, r }], ...])` = titik dunia di tengah layar, zoom, putar. Zoom masuk ke kata
   z 2-3, lihat satu dokumen z 1-1,3, lihat meja z 0,6-0,9. Awal shot: mulai sedikit terlalu dekat lalu `Easing.out`
   ke posisi (terasa "mendarat"). Benturan (stempel, kliping dibanting): tambahkan `shake(f, at)` ke x/y kamera.
6. Ketikan: `<Typed f x y lines size start cps />` (huruf demi huruf, tinta tak rata). Karena monospace, kotak kata
   bisa dihitung tepat: `typedBox({x, y, size, lineH}, baris, kolomAwal, kolomAkhir)` lalu pakai untuk `Highlight`
   atau `Circle`. Mesin tik utuh: `<Typewriter x y col row strike>` + `typingState()` (lihat `pilot-proklamasi.tsx`).
   Tulisan tangan: `<Hand id x y text p />` dengan `p = draw(f, a, b, Easing.linear)`.
7. Tanda digambar dengan `p = draw(f, mulai, selesai)` (0..1): lingkaran 10-14 f, panah 12-16 f, stabilo 8-12 f,
   benang 20-30 f. Kertas tempel/stempel/paku punya `at` (frame tempel). Gumpalan kertas: `<Crumple squash>` dengan
   lembar asli sebagai children (diremas 0 -> 1). Kaca pembesar: `<Lens>` berisi dokumen yang SAMA digambar ulang.
   Peta: `<MapCard labels>` + `<MapPin>` + `<MapInset from at r mag p>` (isi = `<MapArt>` yang sama).
8. Teks besar (prop `hud` dari `<Stage>`, koordinat LAYAR): `<Caption f from to y lines={[w("Baris satu", [f1, f2]),
   w("baris *dua", [f3, f4])]} />`, maks 2 baris x ~20 huruf, `y` 1300-1350 (atau 420-480 bila bawah layar penting).
   Kata berawalan `*` distabilo. `tone="black"` untuk kalimat kejutan. Merek: `<Brand f/>` (kanan atas, selalu tampil).
9. Penutup: `<CtaSheet f at ask act small />` di `hud`, tampil minimal 3,5 detik.
10. Daftarkan di `entry.tsx` (`Composition` dengan `durationInFrames`), render still di 6 frame, periksa, baru render penuh.

Adegan/tokoh sejarah: gambar ulang sebagai sketsa pensil dengan `<SketchFigure>` (`kit/sketch.tsx`: topi, ekspresi,
menunduk, kepala kebesaran, jubah/seragam) di atas `<Sheet>`, tulis "sketsa ulang · ilustrasi". `headAt()` memberi titik
kepala untuk lingkaran/lensa. Jangan menampilkan atau meniru lukisan/foto asli.

Tempat/benda baru: tiru pola `kit/props.tsx` (fungsi kecil, koordinat dunia, `filter="url(#shM)"` untuk bayangan,
warna rata + `url(#grain)` untuk tekstur). Ilustrasi foto: gambar sederhana SVG di dalam `<Photo>` (lihat `BinDrawing`,
`EmptyPlate`, `Keyboard`), bukan foto orang nyata.

## 4. Aturan yang paling sering dilanggar (periksa tiap still)

- Teks besar di y 300-1450 dan tidak menutupi kata yang sedang dilingkari/distabilo. Paling aman: kartu/teks dokumen
  di ATAS layar, gambar di tengah, teks besar di y ~1350. Cek posisi dokumen di layar
  dengan `toScreen(titikDunia, cam)`. Kartu `Brand` di y ~300 kanan: jangan taruh caption tepat di situ.
- Satu tanda merah baru per 1-2 detik; jangan semua dokumen penuh coretan sekaligus (mata bingung).
- Setiap kata yang diucapkan VO tampil sebagai teks besar; kata pertama tampil di frame ucapannya.
- Isi dokumen harus terbaca saat disorot: zoom cukup (huruf ketikan minimal ~28 px di layar).
- Koran, merek, tokoh kantor: fiktif. Nama orang nyata hanya untuk fakta sejarah yang sudah pasti; tanpa foto/wajah
  mereka, tanpa meniru tanda tangan.
- Dokumen tidak keluar layar saat penting (kartu terpotong di tepi = geser kamera atau perkecil kartu).
- Semua gerak dari nomor frame (`useCurrentFrame`, `draw`, `camAt`, `hash`), tanpa `Math.random()`.
- `id` unik untuk `Hand`, `Lens`, `MapInset` (clipPath). Dokumen yang sama digambar dua kali (di dalam Lens) boleh
  memakai id Hand yang sama hanya bila isinya identik.

Cara periksa: render 6 still `--scale=0.4`, gabungkan jadi satu lembar kontak, lalu setelah render penuh buat
lembar kontak 2 fps: `ffmpeg -i video.mp4 -vf "fps=2,scale=180:320,tile=10x7" -frames:v 1 sheet.jpg`.

## 5. Perintah render

```
node node_modules/@remotion/cli/remotion-cli.js still src/styles/dokumen/entry.tsx Contoh out/dokumen/f200.png --frame=200 --gl=angle --scale=0.5
node scripts/render.mjs Contoh out/dokumen/contoh.mp4 --entry=src/styles/dokumen/entry.tsx --concurrency=2
node node_modules/@remotion/cli/remotion-cli.js still src/styles/dokumen/entry.tsx Sampul out/dokumen/sampul.png --gl=angle
```

Jalankan `node` langsung (bukan `npx`). Pilot cepat: tambahkan `--frames=0-120` pada render.
Gabung suara buatanmu: `ffmpeg -i video.mp4 -i suara.wav -c:v copy -c:a aac -shortest jadi.mp4`.
Kecepatan: kira-kira 1-2 detik per frame (filter tinta/bayangan); video 35 detik sekitar 20-35 menit dengan concurrency 1.

## 6. Rujukan

Palet, tipografi, aturan bentuk, gerak, tekstur, larangan, jenis cerita yang cocok, dan peta file ada di `references/STYLE.md`.
