# Gaya 55 — Papan Tulis Tangan

Ringkas: Video penjelasan di papan tulis PUTIH: tangan kanan realistis (vektor berbayang: kulit bergradasi, kuku, buku jari, lengan kemeja biru tua, bayangan jatuh di papan) memegang spidol dan menggambar garis demi garis. Gambar muncul TEPAT di ujung spidol, bukan memudar. Hampir semua garis hitam; warna hanya aksen (coretan merah, arsiran kuning/biru/hijau/oranye). Papan bergeser cepat ke area baru dengan blur gerak, atau disapu bersih sebelum bab baru. Caption besar bergaya tulisan spidol. Dibangun di canvas 2D.

Cocok untuk: explainer keuangan dan cara kerja, cerita motivasi dengan twist, fabel singkat, tips langkah demi langkah, resep sederhana, perbandingan dua pilihan, sains dasar, pitch ide. Tidak cocok: aksi cepat/laga, horor, adegan emosional dengan wajah detail, pamer produk nyata, banyak latar penuh warna, ilustrasi detail (tangan jadi lambat).

## Palet
- Papan `#FBFBF9` (selalu putih), kilap `#FFFFFF` di kiri atas (gradasi radial), tepi `#E9EAE8`; bekas hapusan `#C9CCCF` α .1–.2 kabur, ikut kamera; garis kilap lampu diagonal tipis.
- Tinta hitam `#1B1D21` (±90 % garis dan teks); abu `#6B7078` (label kecil, merek).
- Aksen, satu warna per benda: merah `#E0402F` (coretan, silang, kata penting), biru `#2467D6` (panah naik, tokoh kedua), hijau `#2E9B57` (uang, tabungan, benar), oranye `#F08A1C` (makanan, kehangatan), kuning `#F5C518` (koin, matahari, sorotan).
- Tangan: kulit `#E7B595`, terang `#F6D4BE`, bayang `#B97A5B` (alternatif kulit sawo matang dari `SKIN_TAN`); lengan kemeja `#2F4A6B`.
- Spidol: badan gradasi `#FAFBFC` → `#9EA4AB`; ujung dan tutup = warna tinta yang sedang dipakai (berganti otomatis).

## Tipografi
- Mali 700: caption, 86 px (72–92; min. 64 bila 3 baris), tinggi baris 1,18; tepi warna papan `#FBFBF9` 16 % ukuran di belakang huruf supaya terbaca di atas garis.
- Patrick Hand: label kecil di gambar dan nama akun, 40–60 px.
- Tulisan di papan (`write`) dibuka topeng kiri → kanan seperti sedang ditulis.

## Gerak & kamera
- Ada yang tumbuh hampir setiap saat: tangan menggambar 55–150 px garis per frame (cepat, seperti video papan tulis yang dipercepat). Garis tumbuh dari awal ke ujung (panjang-sebagian), ujung spidol tepat di ujung garis.
- Jeda ≤ 22 frame: tangan terangkat dan melompat melengkung ke garis berikutnya. Jeda lebih panjang: tangan keluar ke kanan bawah (geser +820, +1150 px), lalu masuk lagi.
- Sudut tangan dihitung dari bahu di luar layar kanan bawah: menggambar di kiri atas → tangan lebih rebah, di kanan bawah → lebih tegak. Jari bergetar kecil saat menggambar (`sin(f·1,3)·1,2 + sin(f·0,37)·0,8`°). Bayangan tangan di papan makin jauh saat tangan terangkat.
- Kamera = papan bergeser: pan cepat 10–15 frame dengan easing tajam ke area papan baru, blur gerak searah geseran (σ = min(40, |v|·0,22) px). Zoom pelan 1,0 → 0,8 untuk membuka gambar panjang. Pembuka boleh zoom 1,6 → 1,0 dalam 20 frame.
- Sapu bersih: pita putih dengan tepi lembut bergaris bekas lap menyapu kanan → kiri dalam 10 frame; saat layar putih penuh, kamera loncat ke area kosong.
- Gambar boleh bergerak sedikit sesudah tergambar (kepala menggeleng, koin jatuh), tapi selalu MUNCUL lewat spidol.

## Tempo & struktur
Video 35–60 dtk, beat 3–4 dtk (±12–14 beat). Papan tak terbatas: tiap 2–3 beat mendapat AREA sendiri, mis. A (540, 960), B (−560, 2400), C (1900, 2400), D (1900, 4200); jarak antar area ≥ 1300 px supaya area lain tidak ikut terlihat (lebar terlihat = 1080 / zoom).
- Beat 1 (0–2 dtk) hook: tangan sudah sedang menggambar di frame 0 (atau kamera zoom-out dari wajah tokoh, coretan merah menyilang), kata pertama caption sudah tampil di frame 0.
- Tiap 3–4 dtk rehook: papan bergeser, coretan merah, benda jatuh/pecah, panah melesat, tokoh baru. Layar tidak pernah diam > 1 dtk: tambah panah, label, lingkaran, coretan kecil.
- Gambar terakhir tiap area selesai ≥ 1 dtk sebelum pindah area.
- Penutup: twist/payoff yang DIGAMBAR (bukan hanya ditulis), lalu sapu bersih, tangan menulis kalimat ajakan + lingkaran merah; tahan teks lengkap ≥ 2 dtk.
- Fakta dan angka di explainer harus benar dan bersumber; kalau ragu, buat kualitatif.

## Caption & teks layar
- Caption dari `transcript.json` lewat `scenes/caption.js`: Mali 700 tinta hitam, satu kalimat per layar, idealnya 2 baris × maks ±19 huruf; tiap kata muncul cepat (α 0 → 1 dalam 4 frame) tepat di waktu katanya, seperti sedang ditulis.
- Kata kunci (daftar dari naskah) memakai warna aksen dan diberi garis bawah spidol melengkung warna sama (tebal 9 % ukuran, tumbuh dalam 6 frame setelah kata muncul).
- Letak: garis dasar baris pertama y ±400 (area caption y 330–560), di ATAS ruang gambar. Ruang gambar di layar y 620–1400; gambar paling atas tetap di y ≥ 640. Nama akun Patrick Hand kecil dalam kotak tipis di y ±290.
- Zona aman: atas 180, bawah 1540, kiri 70, kanan 930. Tangan boleh keluar ke kanan bawah, tapi gambar penting taruh di kiri/tengah (x < 900).

## Suara
- Speko: **ceria** (santai, seperti kakak yang menjelaskan sambil menggambar) untuk tips dan fabel; **tenang** untuk motivasi dan keuangan.
- Musik: ukulele atau gitar akustik ringan yang dipetik, ±−22 dB di bawah suara.
- SFX khas genre: decit spidol berulang selama tangan menggambar (berhenti saat tangan terangkat), "whoosh" tiap papan bergeser, klik tutup spidol saat ganti warna, "sret" coretan merah, gemerincing koin, pecah celengan, sapuan lap saat sapu bersih.

## Wajib
- Ujung spidol menempel di ujung garis yang sedang tumbuh; tidak ada dua garis tumbuh bersamaan (jadwalkan berurutan).
- Satu tangan, tangan kanan, selalu dari kanan bawah, selalu memegang spidol.
- Garis: tebal 8 px (utama), 5–7 px (detail/wajah), 12–16 px (coretan/panah besar), ujung bulat, goyangan tangan kecil dari noise berbiji (seed beda tiap garis).
- Tokoh doodle depan (tinggi ±560 px pada s = 1): kepala bulat, wajah titik + garis, badan bergaris luar, lengan/kaki satu garis tebal, tangan lingkaran kecil; dua lengan, dua kaki; ekspresi sesuai (smug saat sombong, shock saat twist). Warna tokoh hanya lewat arsiran; dua tokoh = dua warna berbeda.
- Arsiran warna = zig-zag spidol kering yang dipotong bentuk.

## Jangan
- Jangan gambar muncul dengan fade/pop tanpa tangan (kecuali label kecil atau benda yang jatuh/bergerak).
- Jangan latar berwarna, tekstur kertas, atau gradasi pada gambar papan.
- Jangan lebih dari satu warna aksen per benda; jangan caption > 3 baris.
- Jangan dua tangan, tangan kiri, atau tangan tanpa spidol saat menggambar.
- Jangan menggambar lama di x > 900 layar (lengan menutupi gambar).
- Jangan area papan lain ikut masuk layar saat zoom-out.
- Jangan meniru maskot, palet, atau huruf khas channel papan tulis tertentu.

## Membangun di motlab
- Pakai **canvas 2D** (`templates/template-2d.html`). Semua gambar papan = daftar item berwaktu; tiap frame gambar item yang sudah mulai: garis dengan `setLineDash([L·p, L])` (L = panjang path) atau potong titik sampai panjang p, tulisan dengan `clip` persegi kiri → kanan, arsiran zig-zag dengan `clip` bentuk.
- Port dari `asli/kode/papantulis/kit/`:
  - `geom.ts` → `curve`, `line`, `poly`, `arc`, `circle`, `box`, `shift`, `scaleAt`, `pointAt`, `slice`, `hash` (goyangan berbiji).
  - `ink.tsx` → `stroke`, `write`, `fill`, `sequence(items, t0, kecepatan, jeda, minDur)` (penjadwal otomatis; lama tiap item sebanding panjang garis), `endOf`, `penAt` (posisi ujung spidol, status terangkat/menjauh, warna aktif). Tepi tinta sedikit kasar (aslinya displacement 1,8 px): cukup goyangan titik.
  - `hand.tsx` → `MarkerHand`: jari = tabung Catmull-Rom dengan lebar per ruas, telunjuk menekan spidol dari atas, jempol menjepit dari bawah, tiga jari lain menekuk, kuku, buku jari, bayangan/kilau di dalam klip tiap jari, lengan kemeja. Gambar tangan SEKALI ke kanvas cadangan (dalam koordinat lokal: ujung spidol di 0,0) lalu `drawImage` dengan rotasi `handAngle(x, y)` tiap frame; hanya ujung + tutup spidol yang diwarnai ulang saat ganti tinta. `handAngle` dari bahu di luar layar kanan bawah.
  - `board.tsx` → `camAt`/`CamKey` `{ t, dur, x, y, z }`, `toScreen`, blur gerak (`ctx.filter = 'blur(σpx)'` hanya saat pan cepat, atau 6–8 salinan bergeser α rata), `PenHand`, `WipeClean`. `people.ts` → `person()` (pose down/hips/wave/point/hold/cross/up; rambut hijab/short/bun/bald/cap; ekspresi smile/smug/shock/frown/grin/think/sad). `props.ts` → `cup`, `ticket`, `piggy`, `coin`, `cross`, `oven`, `bread`, `aroma`, `shop`, `tiny`, `crack`, `hammer`, `sunrise`, `cash`, `bar`. `text.tsx` → gaya caption + garis bawah.
  - Cerita contoh: `stories/hemat.tsx` ("Celengan Dina", pola panjang, dua tokoh, twist) dan `stories/uji-katrol.tsx` (explainer sains, pola terpendek). Waktu mulai tiap bagian gambar dari `window.WAKTU` supaya benda tergambar saat disebut.
- Font: Mali (700) dan Patrick Hand (400) dari Google Fonts lewat `get_font.py` ke `assets/fonts/`; tunggu `document.fonts.load` di `ready`.
- Performa: ringan untuk GTX 1650. Item yang sudah selesai digambar di satu area boleh di-cache ke kanvas area itu; papan + bekas hapusan dibuat sekali.

## Contoh frame
- `asli/contoh-1.jpg` — tiru: papan putih bersih dengan kilap lembut, tangan kanan realistis berlengan kemeja biru tua masuk dari kanan bawah memegang spidol hitam, sedang menggambar tokoh doodle berkerudung biru (arsiran biru) yang buram karena papan baru saja bergeser, tulisan spidol "Dina" di kiri atas, label nama akun kecil berbingkai tipis di atas.
