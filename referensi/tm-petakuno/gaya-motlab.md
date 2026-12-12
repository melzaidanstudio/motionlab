# Gaya 53 — Peta Kuno Perkamen

Ringkas: Video adalah satu lembar peta kuno di atas meja gelap: perkamen menguning yang sobek di tepi, bernoda kopi, berbintik foxing, berlipat, tepinya gosong. Garis pantai tinta sepia menggambar sendiri dari satu titik dan menyebar, dikelilingi cincin air dangkal tiga garis; daratan dicat air merah-oker dengan arsir pendek di tepi; gunung kecil bergaya ukiran; laut bergaris halus. Di atasnya rute merah putus-putus yang memanjang dengan ujung pena, kapal layar ukiran, ular laut, mawar angin, kartus judul, pita nama, dan segel lilin merah yang dicap. Kamera terbang dari satu pulau kecil (zoom 5×) ke seluruh peta (0,9×). Dibangun di canvas 2D.

Cocok untuk: sejarah dan geografi (jalur dagang, pelayaran, ekspedisi, perang laut, perjanjian, asal-usul nama tempat), legenda dengan perjalanan, peta harta karun, "kenapa tempat ini penting", perbandingan dua tempat (A vs B), tur/ekspedisi bertema klasik. Tidak cocok: cerita bertokoh dan ekspresi wajah, peta kota modern, data banyak angka, tema futuristik atau ceria warna-warni.

## Palet
Tidak ada warna jenuh lain; hijau hanya untuk daratan tetangga yang pudar.
- Perkamen `#e6d0a0`, perkamen terang `#efdfb8` (isi daratan, pita, layar kapal, kartus), halo tulisan `#f1e3bf`.
- Tinta sepia `#3a2412` (pantai, teks utama, kapal), tinta pudar `#5b3b1f` (garis laut, nama laut).
- Merah-oker `#8f2a17` HANYA untuk rute utama, lingkaran sorot, kata kunci, angka tahun.
- Cat air daratan: wilayah cerita `#b5502f`, sorot (bisa menyala) `#9a2414`, tetangga `#7f8a4a`.
- Meja di luar lembar `#1b110a` / `#1e130b`.
- Lilin segel: `#c23a24` → `#9b2414` → `#5e130a` → `#4a0e06`, kilau `#e8836b`.

## Tipografi
- IM Fell English Italic: label tempat 56–80 px, caption 74 px, medali.
- IM Fell English SC: nama laut/samudra, pita asal, 46–66 px.
- IM Fell English tegak: teks kecil (kotak ketik) 32–64 px.
- Cinzel 700: judul kartus, angka tahun, papan "A vs B", merek, 56–104 px.
- Pinyon Script: subjudul kartus dan "vs", 56–74 px, hanya 1–2 kata.
- Batas keras: tidak ada teks di bawah 40 px di layar. Label di peta ukurannya tetap di layar pada zoom berapa pun (`px / zoom`).

## Gerak & kamera
- Kamera: kunci (waktu, x, y, zoom) diinterpolasi Catmull-Rom berwaktu, zoom diinterpolasi logaritmis, tidak pernah berhenti. Titik jangkar layar (540, 800). Satu kunci sebelum 0 dtk (−1,3 dtk) supaya frame 0 sudah bergerak. Pola: dekat (hook) → jauh (konteks) → dekat (pelintir) → jauh (penutup). Pergantian zoom 0,7–1 dtk; zoom 0,9 (seluruh lembar) sampai 5,5 (satu pulau kecil).
- Tinta menyebar dari titik fokus: radius `330 + 1500 · easeInQuad((t·30 + 55) / 135)`; laut dan arsir terbuka lewat topeng radial, garis pantai digambar per pulau dari yang terdekat.
- Rute memanjang dengan ujung pena merah, lalu putus-putusnya mengalir (`lineDashOffset` 0,6–0,7 px/frame); jalur pembanding hitam putus-putus mengalir berlawanan. Kapal berlayar di atas rute, menghadap arah gerak, mengangguk, bendera berkibar.
- Tulisan muncul seperti ditulis (topeng kiri → kanan 14–24 frame). Pita membuka melebar 10 frame (easeOutCubic). Kartus membesar dengan pantulan kecil (easeOutBack 1,4), bingkainya tergambar.
- Segel lilin jatuh dari skala 2,6 ke 1,35 dalam 6 frame, memantul kecil, gelombang merah menyebar.
- Kompas tergambar (lingkaran lalu jarum) dan berputar sekali di penutup. Ular laut bernapas pelan.
- Tidak ada potong keras: ganti beat lewat kamera dan pudar 8–14 frame.

## Tempo & struktur
Video 35–60 dtk, beat 3–4 dtk (±12–14 beat). Satu lembar peta untuk seluruh video; variasi dari zoom, rute, dan benda peta baru.
- Beat 1 (0–2 dtk) hook: kamera sudah meluncur di frame 0, tinta sudah menyebar, rute sudah melesat atau kapal melaju, caption pertanyaan/klaim mengejutkan sudah tampil di frame 0.
- Tiap 3–4 dtk satu benda peta baru: lingkaran merah, medali ikon (cengkih, pala), pita tahun, peta sisipan berbingkai, papan "A vs B", segel dicap, atau zoom besar ke satu pulau. Satu fokus per beat; sisanya diredupkan.
- Penutup: kamera mundur ke seluruh lembar, kompas berputar, segel dicap, kartus judul.
- Fakta: tiap tanggal, angka, nama perjanjian, klaim sejarah dicek di DUA sumber yang saling bebas, dicatat di naskah. Kalau ragu, kalimat kualitatif. Jangan mengarang jarak, jumlah kapal, atau harga.

## Caption & teks layar
- Caption dari `transcript.json` lewat `scenes/caption.js`, dalam kotak kertas: gradasi `#f2e4c0` → `#ead7a8`, garis tinta `#3a2412` 3 px + garis dalam 1 px (inset 10 px), sudut 4 px, bayangan (0, 10) blur 26 `rgba(20,10,3,.55)` + bayangan dalam coklat, miring −0,8°. IM Fell English Italic 74 px, tinta; maks lebar 1000 px, 2–6 kata.
- Kata menyala mengikuti waktu kata transcript (α .12 → 1, blur 3 → 0, naik 8 px dalam 5 frame). Kata kunci (daftar dari naskah) berwarna merah `#8f2a17`.
- Letak: kotak di y 1228–1438 (bawah peta; kamera menaruh peta di atas, jangkar y 800). Label akun Cinzel kecil di y ±1462.
- Teks di lapisan layar (medali, pita tahun, papan vs, kartus) di y 300–1200, 56–74 px.
- Zona aman: atas 180, bawah 1540, kiri 70, kanan 930.

## Suara
- Speko: **tenang** (pencerita sejarah, sedikit misterius); **serius** untuk perang/perjanjian.
- Musik: orkestra lembut atau folk lama (harpsichord, string pizzicato, flute); untuk topik Nusantara boleh gamelan halus. ±−20 dB di bawah suara.
- SFX: pena mencoret saat rute/tulisan muncul, kertas dibuka di awal, ombak dan layar kapal, "thump" segel lilin dicap, klik kompas, desir kertas saat kamera mundur besar.

## Wajib
- Frame 0 bergerak: kamera, tinta, dan rute sudah berjalan.
- Semua teks ≥ 40 px di layar; nama tempat tetap terbaca di versi lebar 360 px.
- Rute lewat laut, tidak memotong daratan; kapal tidak berlayar di atas pulau; selat sempit dilebarkan sedikit kalau tertutup cincin pantai.
- Merah hanya untuk yang penting: satu rute utama, satu lingkaran, kata kunci caption; jalur lain hitam putus-putus.
- Sembunyikan kompas, ular, garis rhumb saat zoom dekat ke satu pulau.
- Kosong lembar diisi kompas, ular laut, kartus saat zoom penuh.

## Jangan
- Jangan gradasi modern, bayangan lembut besar, ikon datar, emoji, atau warna di luar palet.
- Jangan label yang ikut mengecil saat kamera mundur.
- Jangan peta yang mengaku presisi (skala km, koordinat persis); ini stilisasi.
- Jangan fakta, tahun, angka yang belum dicek di dua sumber; jangan logo/peta/merek pihak lain.
- Jangan menyalakan semua hal sekaligus.

## Membangun di motlab
- Pakai **canvas 2D** (`templates/template-2d.html`). Dunia digambar ulang tiap frame dengan `ctx.setTransform` dari kamera (`translate(540, 800) scale(s) translate(−x, −y)`), jadi garis tetap tajam di zoom 5,5. Label, caption, medali, pita digambar sesudahnya di koordinat layar.
- Port dari `asli/kode/petakuno/kit/`:
  - `geo.ts` → `hash`, `roughen` (gerigi pantai), `smoothClosed` (Catmull-Rom tertutup), `sampleOpen`, `atLen`, `partialPath` (gambar rute sebagian), `makeProjection({lon0, lat0, x0, y0, k})` dengan `k = 980 / lebarBujur` px per derajat, `makeRegion`, `lineOf`.
  - `regions/nusantara.ts` (22,5 px/derajat, rute rempah) dan `regions/selat-sunda.ts` (56 px/derajat) sebagai data daratan `[bujur, lintang]` 8–30 titik per pulau; wilayah baru ditulis dengan pola sama.
  - `camera.ts` → `pin`, `camAt`, `toScreen`. `mapbase.tsx` → laut bergaris, graticule tiap 10°, cincin pantai, cat air, arsir, `Hill`, `CoastInk`, `Rhumb`. `ink.tsx` → `Write`, `Label`, `InkRoute` (main/branch/lane), `RouteHead`, `ArrowHead`, `InkRing`, `Pulse`. `art.tsx` → `Ship` (haluan ke kiri, lebar ±90), `MovingShip`, `Serpent`, `Compass`, `Seal`/`SealStamp` + lambang. `emblems.tsx` → `Clove`, `Nutmeg`, `Medallion`, `Ribbon`, `RibbonTag`, `Cartouche`, `Inset`, `VsBoard`. `paper.tsx` → `Sheet`, `AgeLayers`, `Neatline`, `Vignette`, `TORN`. `caption.tsx` → kotak caption + kata menyala.
  - Cerita contoh: `stories/pulau-run.tsx` (dengan waktu kata VO, medali, sisipan, papan vs) dan `stories/uji-selat-sunda.tsx` (pola paling ringkas). Abaikan `stories/pilot.tsx` (labelnya terlalu kecil).
- Efek tinta goyang (aslinya displacement 3,2 px): geser titik rute dan pantai dengan noise berbiji ±1,5 px dunia sebelum digambar. Tepi sobek (displacement 18 px): bentuk tepi lembar dibuat sekali sebagai path bergerigi.
- Tekstur perkamen: noda besar, bekas gelas, lipatan (vertikal x 540, horizontal y 960), tepi gosong digambar sebagai bentuk dunia (gradasi radial, ikut zoom); butir, serat, dan foxing halus dibuat sekali sebagai kanvas layar 1080×1920 dan ditimpa `multiply` tiap frame (tidak ikut zoom, jadi tidak pecah).
- Font: IM Fell English (italic + normal), IM Fell English SC, Cinzel (700), Pinyon Script dari Google Fonts lewat `get_font.py` ke `assets/fonts/`; tunggu `document.fonts.load` di `ready`.
- Performa: ringan untuk GTX 1650 bila path pulau di-cache sebagai `Path2D` sekali; jangan pakai filter SVG per frame.

## Contoh frame
- `asli/contoh-1.jpg` — tiru: zoom dekat ke kepulauan kecil di perkamen bergaris, pulau-pulau bercat air merah-oker berarsir dengan cincin pantai tiga garis, label miring merah "Pulau Run" dengan lingkaran tinta merah di pulau kecil, rute merah di pojok kiri atas, papan "PULAU RUN vs MANHATTAN" (Cinzel, "vs" Pinyon Script), kotak caption kertas "pernah lebih berharga" dengan kata kunci merah, label akun Cinzel kecil di bawahnya.
