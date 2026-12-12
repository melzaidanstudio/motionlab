# Gaya 42 — Logo Reveal

Ringkas: Bintangnya satu logo yang selalu di titik pusat yang sama, dihidupkan dengan tiga resep premium berurutan: (1) **Garis bercahaya**: pena emas menelusuri garis logo dengan bunga api lalu warna naik seperti kopi dituang, (2) **Kepingan menyatu**: keping logo terbang melengkung dan mendarat dengan "klik" + kilau, (3) **Timbul 3D**: logo diekstrusi, berputar dari samping ke depan di studio arang dengan pantulan lantai, nama berkilau emas, lalu **kartu penutup** di kertas terang. Antar resep: iris lingkaran dari pusat logo dengan cincin cahaya. Setiap gerakan berakhir dengan logo diam dan terbaca.

Cocok untuk: kenalan brand/usaha ("Roti Mama, dari dapur rumah"), arti di balik logo (tiap keping = satu makna), pengumuman logo baru, intro/outro kanal yang diperpanjang jadi cerita merek 35-45 dtk. Tidak cocok: tutorial, cerita bertokoh, data angka, logo merek orang lain.

## Palet
Palet diambil dari data logo (`colors` + warna tiap keping). Bawaan contoh "Kopi Teduh" (fiktif):
- Latar gelap resep garis `#160d09`, cahaya belakang logo `#3a2216`, tepi `#0b0605` (gradasi radial elips 80 % × 55 %)
- Kertas resep kepingan & penutup `#f4e9d6` (tengah `#fbf5ea`, tepi `#e5d3b6`), tinta `#3b2116`
- Aksen karamel `#e2a25e` (pena, cincin, garis tagline, kilau; tidak untuk blok besar), inti pena `#fffaf0`, bunga api `#fff3d6`, debu emas `#ffd9a6`
- Teks terang `#f6ead6`, nama emas 3D `#f0d3a0`, tagline 3D `#d9cfc2`; studio 3D `#16191b`
- Tiap keping punya `fill` (di latar terang) dan `fillDark` (versi negatif di latar gelap). Contoh: atap daun `#3f7a4d`/`#8cc48f`, tunas `#6ea85f`/`#c3e3a2`, uap & tatakan `#c98a4b`/`#e8b070`, cangkir `#5b3423`/`#f3e6d0`
- Latar tiap resep harus jelas berbeda: gelap hangat → kertas terang → studio arang → kertas + pita tinta.

## Tipografi
- Nama merek: **Fraunces** 600. Tagline, label, kontak, caption: **Manrope** 600-800.
- Tata letak 9:16 bawaan: kotak logo 605 px (pusat x 540, y ±816), nama 115 px di bawahnya, tagline 42 px spasi .06 em diapit dua garis aksen. Minimum: nama 64 px, tagline 34 px, label 40 px.
- Mode nama: "glow" (huruf menyala dari kabur, resep garis), "slide" (huruf naik dari balik masker satu per satu, resep kepingan), "metal" (gradasi emas + sapuan cahaya, resep 3D). Tagline masuk 6 frame sesudah huruf terakhir.
- Label bab (opsional): pil `rgba(255,240,220,.10)` garis 2 px, di dalamnya kapsul aksen ("ARTI LOGO", 37 px 800, teks `#1a0f0a`) + judul 46 px 700, pusat y ±298.

## Gerak & kamera
- **Garis** (±5 dtk): pena mulai di 9 % jalur pada frame 0, menelusuri semua keping berurutan (easeOutSine, 70 frame), melompat antar keping dengan busur 14 satuan. Pena = halo aksen r 13 + inti r 5,5 + titik putih berdenyut + bintang berputar; bunga api jatuh berat. Warna naik dari bawah dengan permukaan bergelombang (amplitudo 4,5, frame 62-100), garis meredup 75 %, logo "mekar" (glow kabur sekali) + cincin denyut, nama glow di frame 96. Debu cahaya naik pelan, butiran film halus (overlay α .06).
- **Kepingan** (±5 dtk): keping mendarat dari bawah ke atas, pertama di frame 16 lalu tiap 8 frame, terbang 28 frame di kurva kuadrat dari jarak 175-215 satuan, berputar 150-270° ke 0, besar 1,9× saat "tinggi" + bayangan jauh dan kabur. Mendarat: squash `exp(-k/4)·cos(.95k)`, cincin aksen, garis kejut, logo bergetar ±2 px. Sesudah lengkap: sapuan cahaya diagonal dipotong bentuk logo (frame 62), kilau bintang, nama slide. Bentuk geometri tipis (lingkaran, segitiga, kotak) melayang dan berputar di pinggir.
- **Timbul 3D** (±5 dtk): logo berputar dari samping (ry -1,4 → 0, rx .32 → 0, 90 frame, bezier .25 .1 .2 1) lalu melayang bergoyang ±0,05 rad; kamera hanya mendorong 12 %. Lampu kunci naik dari redup ke penuh dalam 40 frame; lampu sapuan lewat kiri → kanan (frame 52-100) dan rotasi lingkungan ikut bergeser.
- **Penutup**: logo turun 60 px ke tempat (22 frame), nama + tagline masuk, pita tinta naik dari bawah, garis aksen memanjang, sapuan kilau di logo, dua uap tipis naik dari cangkir.
- Transisi antar resep: iris lingkaran membuka dari pusat logo 16 frame (easeInOutCubic) + cincin aksen 16 → 6 px yang bercahaya. Tidak ada potong keras, tidak ada orbit kamera: logo yang berputar.

## Tempo & struktur
Durasi 35-50 dtk, ±12-13 beat 3-4 dtk; tiap resep diperpanjang jadi 3 beat mengikuti narasi:
- Beat 1-3 Garis: frame 0 pena sudah menggambar + caption tampil (hook: "Logo ini punya rahasia."). Keping yang disebut narasi menyala lebih terang saat namanya diucapkan; warna mengisi; nama menyala.
- Beat 4-6 Kepingan: tiap keping mendarat tepat di kata maknanya ("daun = bahan alami"), lalu kilau + nama.
- Beat 7-9 Timbul 3D: putaran (ketebalan terlihat), sapuan cahaya di logam, nama emas.
- Beat 10-12 Penutup: logo turun, tagline, akun sosial + situs, kalimat penutup brand.
- Tiap 3-4 dtk ada peristiwa baru (pena, warna mengisi, keping klik, kilau, putaran, sapuan, kartu). Satu jeda tenang ±1,5 dtk saat logo 3D sudah menghadap depan.

## Caption & teks layar
- Caption dari `transcript.json`, Manrope 700 50 px, tanpa kotak, 1 baris maks 26 huruf (2 baris naik ke atas), pusat x 540, **pusat y 1460** (pita 1410-1510). Nama + tagline logo harus selesai di atas y 1380 di semua resep (di resep 3D kecilkan logo ke ±540 px atau geser nama ke atas).
- Di latar gelap: teks `#f6ead6` + bayangan lembut hitam 8 px; kata aktif warna aksen `#e2a25e` dengan glow 12 px. Di kertas: teks tinta `#3b2116`; kata aktif di kapsul aksen `#e2a25e` radius 12, teks `#1a0f0a`.
- Masuk 0,2 dtk fade + naik 10 px; sembunyikan di jeda > 0,6 dtk. Teks penting di x 70-920, y 240-1540.
- Kartu penutup 9:16 versi MotionLab: logo 480 px mulai y 380, nama Fraunces 120 px, tagline 44 px, dua baris ikon generik (@ dan bola dunia) 50 px berakhir ≤ y 1380; pita tinta 7 % tinggi di dasar + garis aksen 10 px di atasnya (dekoratif).

## Suara
- Speko gaya **tenang** (hangat, premium); merek makanan/anak boleh **ceria**.
- Musik: ambient sinematik hangat (pad + pluck/piano), naik pelan ke penutup, ±14 dB di bawah suara. SFX: kilau berdesis selama pena menggambar, "glug"/tuang lembut saat warna naik, whoosh tiap keping + "klik" saat mendarat, whoosh dalam saat iris, dengung/boom halus saat logo 3D berputar, shimmer saat sapuan, chime lembut di kartu penutup.

## Wajib
- Frame 0 sudah bergerak (pena menggambar dari 9 %), caption tampil.
- Logo milik pemilik/klien (SVG dari pesanan) atau logo fiktif sederhana; 3-8 keping path tertutup di kotak 0..200. Logo teks: satu huruf = satu keping.
- Pakai `fillDark` di latar gelap, `fill` di latar terang; logo akhir tiap resep diam dan utuh.
- Logo selalu di pusat yang sama di semua resep (fungsi `layout()` yang sama); kamera 3D dihitung dari tata letak itu.
- Nama dan tagline tidak menabrak logo atau pantulan 3D.
- Kartu penutup memakai ikon generik, akun dan situs dari `data/brand.json`/pesanan; kosong = tanpa baris itu.

## Jangan
- Jangan meniru logo merek lain atau ikon aplikasi nyata.
- Jangan judul diam di frame 0 atau logo yang tetap bergerak saat kalimat penting dibaca.
- Jangan garis cakrawala keras di studio 3D; lantai pudar ke warna studio. Pantulan selalu lebih redup dari logo.
- Jangan logam cokelat gelap (roughness .3-.4, intensitas lingkungan 1,5).
- Jangan aksen untuk blok besar; hanya garis, cincin, kilau, kapsul kecil.
- Jangan potong keras atau orbit kamera.

## Membangun di motlab
- **Campuran**: resep Garis, Kepingan, dan Penutup = **2D canvas** (`template-2d.html`); resep Timbul = **three.js** (`template-three.html`, `W = 1080, H = 1920`). Iris dibuat di dalam adegan: halaman berikutnya mulai dengan frame terakhir halaman sebelumnya, lalu `ctx.arc` clip membesar.
- Port dari `asli/kode/logo/kit/`:
  - `spec.ts` → data logo (`parts`, `colors`, teks), `layout()` 9:16, `sampler()` (pakai `SVGPathElement.getTotalLength/getPointAtLength`, jalan di Chrome motlab), easing `OUT` bezier(.16,1,.3,1), `OUT_BACK`.
  - `LineDraw.tsx` → `penState` (posisi pena + persen tiap keping), garis = `Path2D(d)` + `setLineDash([len·frac, len·2])`, glow = gambar ulang dengan `ctx.filter = 'blur(6px)'` + `'lighter'`, cairan = clip ke keping lalu isi poligon gelombang, bunga api ber-seed dengan gravitasi, `Grain`.
  - `Assemble.tsx` → lintasan kuadrat, putar, skala, squash, getar, bayangan, cincin, sapuan kilau (gradien linear di-clip bentuk logo). `Wordmark.tsx` → tiga mode nama. `EndCard.tsx` → kartu penutup + uap. `Reel.tsx` → `Iris`, `StyleTag`.
  - `Emboss3D.tsx` → `SVGLoader` (`three/addons/loaders/SVGLoader.js`) + `ExtrudeGeometry` (depth 9, bevel 4/2), bahan per `finish` (metal: metalness 1 rough .34 clearcoat .5; gloss: rough .22 clearcoat 1; satin: metal .25 rough .38), lingkungan softbox PMREM (5 panel), lampu kunci kiri atas + rim hangat `#ffc98f` kanan belakang + rim dingin `#a9d4ff` kiri belakang, pantulan = salinan logo dicerminkan di bawah lantai (y = 2·FLOOR, skala y -1) + lantai transparan bergradasi, fov 26.
- Font: unduh Fraunces (`wght@500..700`) dan Manrope (`wght@500..800`) dengan `C:/Users/Zai/MotionLab/.claude/skills/motlab/scripts/get_font.py` ke `C:/Users/Zai/MotionLab/assets/fonts/`; tunggu `'600 115px "Fraunces"'` dan `'700 50px "Manrope"'` di `ready`. Kalau brand punya font sendiri, pakai itu.
- Performa (GTX 1650): tanpa shadow map sama sekali (pantulan palsu); `curveSegments` 16-24 dan `bevelSegments` 3-4 (bukan 40/6); PMREM dibuat sekali di `ready`; `SUB = 1`. Di 2D, glow blur digambar ke canvas cadangan setengah resolusi lalu diperbesar.

## Contoh frame
- `asli/contoh-1.jpg` — tiru: latar cokelat-hitam hangat dengan cahaya lembut di belakang logo dan debu emas samar, garis logo (atap daun, tunas, uap, cangkir, tatakan) tergambar tipis karamel bercahaya, pena putih berkilau dengan percikan di ujung garis tatakan, label pil "GAYA 1/3 · Garis Bercahaya" di atas (di MotionLab: label bab opsional).
