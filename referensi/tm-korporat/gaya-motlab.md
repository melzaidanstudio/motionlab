# Gaya 38 — Profil Perusahaan

Ringkas: Tampilan korporat modern yang bisa dipercaya: kertas abu dingin dengan garis kolom grid 6 kolom yang terlihat tipis, tanda registrasi (+) di sudut, dan semua blok masuk lewat geser + pudar yang rapi. Tanda khasnya **satu bidang warna merek (MorphBlock) yang berubah bentuk dari bagian ke bagian**: ubin potret → pita angka → garis waktu → garis kartu aktif → kepala kartu lowongan → panel benefit → kartu kontak. Tim digambar sebagai potret ilustrasi semi-flat (bukan foto), beragam dan selalu berekspresi. Satu warna merek + netral abu dingin; sans tegas dipasangkan serif italik halus.

Cocok untuk: lowongan kerja/rekrutmen, profil perusahaan, "kenalan sama tim", pencapaian dan angka perusahaan, budaya kerja, benefit karyawan, cara melamar. Tidak cocok: promo obral, cerita fiksi, hiburan, topik yang butuh suasana dramatis.

## Palet
- Merek `#0B6B55`, merek gelap `#06483A`, merek lembut (latar ubin potret) `#DDEEE7`, tint (kartu aktif) `#EEF6F2`. Ganti merek = ganti empat ini saja.
- Kertas `#F3F4F2`, kartu `#FFFFFF`, dinding kantor `#E6EAE7`.
- Tinta `#111417`, tinta 2 `#4E555C`, tinta 3 `#8E959B`, garis `#D7DBD8`, garis grid `rgba(17,20,23,.07)`.
- Teks di atas merek `#FFFFFF` dan `rgba(255,255,255,.72)`.
- Bayangan kartu: `0 1px 0 rgba(17,20,23,.06)` + `0 18px 40px -22px rgba(17,20,23,.28)`; radius 14.
- Malam/acara: kertas `#14181B`, kartu `#1D2327`, merek tetap.

## Tipografi
- **Geist** 500-800: judul (92 px, 800, `letterSpacing` -3 %, tinggi baris 1,04), angka, label, isi.
- **Spectral** italic 400-500: tepat SATU kata kunci per judul (warna merek), tahun, tanggal, kalimat penutup, kata besar di panel merek ("kamu." ±150 px putih).
- Label bagian: Geist 600 26-30 px kapital, spasi huruf 3-3,5 px, tinta 2, didahului kotak nomor "01" (bingkai merek 2 px, angka merek) + garis pendek.
- Ukuran minimum: isi 33-34 px, label 26-30 px. Angka Indonesia "1.284", tanggal lengkap "15 Desember 2026".

## Gerak & kamera
- Tidak ada gerak kamera; yang bergerak tata letak. Grid 6 kolom (margin 72, gutter 24, kolom 136, lebar dalam 936) tergambar di 22 frame pertama, tanda registrasi (+) di sudut.
- Semua blok masuk: geser dari bawah 46 px + pudar 16 frame, easing keluar `cubic-bezier(.16,1,.3,1)`; keluar: naik 40 px + pudar 12 frame, easing masuk `(.55,0,.9,.4)`.
- MorphBlock: satu persegi bulat warna merek (bertekstur garis diagonal putih 1,2 px tiap 34 px, α rendah) berpindah dan berubah bentuk 18-20 frame dengan easing S `cubic-bezier(.65,0,.35,1)`. Contoh jalur: titik → ubin 456 × 400 → pita angka 936 × 290 → garis waktu 856 × 10 → garis kartu aktif 12 × 250 (turun dari kartu ke kartu tiap 0,4 dtk) → kepala kartu lowongan → panel benefit → kartu kontak.
- Pergantian bagian: konten lama naik + pudar (12 f), MorphBlock berubah bentuk, konten baru masuk 8 frame sebelum judul baru. Layar tidak pernah kosong lebih dari 6 frame.
- Judul: kata per kata naik dari balik masker (105 % → 0, 16 frame, jeda 3 frame per kata). Angka menghitung naik lalu garis bawah tumbuh. Ikon tergambar guratan demi guratan. Centang: kotak terisi lalu centang tergambar.
- Potret selalu hidup: kedip tiap ±3,2 dtk (offset per orang), kepala bergoyang kecil, `nod` saat kartunya aktif, `look` ke arah aksi; ekspresi `smile`, `talk`, `grin`, `focus`, `wow`.

## Tempo & struktur
- 35-60 dtk, ±12-14 beat 3-4 dtk; tiap bagian 3-3,5 dtk (rehook). Satu panggung grid; yang berganti bagian dan bentuk MorphBlock.
- Hook ≤ 2 dtk: label "00 — LOWONGAN BARU", judul "Kami sedang *mencari*" naik kata per kata, ubin potret tim sudah masuk dan satu orang melambai, panel merek "kamu." menyusul; caption sudah tampil di frame 0.
- Urutan contoh rekrutmen: 00 hook → 01 siapa kami (angka: tahun berdiri, jumlah tim, klien) → 02 perjalanan (garis waktu) → 03 budaya/nilai (3 kartu nilai dengan potret kecil yang bereaksi) → 04 posisi + syarat (kartu lowongan + checklist) → 05 benefit (ubin ikon) → 06 cara melamar + batas akhir (langkah + kartu kontak) → penutup kalimat serif italik.
- Profil perusahaan: ganti 04-06 dengan layanan, klien, kantor (`Office`), kontak.

## Caption & teks layar
- Caption narasi dari `transcript.json`: rata kiri di margin grid x 72, Geist 600 46 px tinta `#111417`, satu baris 2-6 kata (maks ±38 huruf), dengan garis merek tegak 6 × 52 px di kirinya. Kata kunci (angka, nama posisi, tanggal) ditulis Spectral italic warna merek. Frasa baru masuk geser 20 px + pudar 8 frame. Frame 0: frasa pertama sudah tampil.
- Zona: kepala merek y ±236 (logo + nama kiri, "• KARIER 2026" kanan), label bagian y ±360, judul y 400-620, isi y 640-1390, **caption pusat y ±1460**, strip kemajuan tipis y ±1535 (dekorasi: nomor "02 / 06" 26 px + garis tumbuh).
- Ubin potret 2 × 2 dipadatkan ke tinggi 360 (y 640 dan 1020) supaya isi selesai di y 1390. Caption tidak pernah menimpa wajah atau kartu.
- Zona aman studio: atas 180, bawah 1540, kiri 70, kanan 930 (grid 72-1008; isi kanan kartu tetap boleh sampai 1008 karena tidak berisi teks penting di x > 930).
- Nama perusahaan dari data/brand.json (atau brief klien) di kepala merek dan kartu kontak; kontak contoh selalu domain `.example`.

## Suara
- Speko: gaya **serius** (profesional, hangat, jelas, tidak kaku) untuk profil perusahaan; **semangat** ringan untuk lowongan/rekrutmen.
- Musik: korporat minimal (piano lembut + petikan bersih + perkusi tipis), ±18 dB di bawah suara.
- SFX halus (±10-15): desir lembut tiap MorphBlock berubah, tik kecil tiap kata judul, tik hitung angka, goresan pena saat ikon/kurva tergambar, klik kotak centang, "pop" lembut saat potret melambai. Tidak ada efek keras.

## Wajib
- Satu warna merek + netral saja. Tiap judul tepat satu kata serif italik warna merek.
- Judul 3-4 kata di 92 px; kalau dua baris, pemisahnya direncanakan (baris kedua = kata serif), tidak pernah terbungkus otomatis menabrak blok.
- Tokoh selalu beraksi: melambai, bicara, mengetik, menunjuk, mengangguk saat kartunya aktif. Hanya satu tangan terangkat per tokoh (tangan kanan layar, lengan keluar dari bawah potongan), ayunan `wave` dibias menjauhi wajah (6° ± 11°).
- Tim beragam (gender, warna kulit, kerudung, usia, kacamata, janggut).
- MorphBlock sudah sampai sebelum teks putih di atasnya muncul. Konten bagian baru masuk 8 frame sebelum judulnya.
- Tiap kartu nilai punya potret kecil yang bereaksi saat kartu aktif.
- Semua nama, angka, email, tanggal fiktif atau milik klien yang disetujui.

## Jangan
- Jangan warna kedua (kuning di navy, vermilion di krem); jangan latar krem hangat.
- Jangan foto orang; jangan tangan dobel atau tangan menutupi wajah.
- Jangan gerak kamera, zoom, atau transisi heboh; jangan layar setengah kosong saat transisi.
- Jangan email, nomor telepon, atau logo sungguhan di contoh; jangan meniru tampilan merek nyata.
- Jangan isi di bawah y 1390 (menabrak caption).

## Membangun di motlab
- **Canvas 2D** (`#c` 1080×1920), tanpa three.js.
- Port dari `asli/kode/korporat/`: `kit/tokens.ts` (`BRAND`, `C`, grid `G`, `colX`, `span`, `SHADOW`, `RADIUS`) dan `kit/motion.ts` (`prog`, `slide`, `rectAt`, `blink`, `idNum`) apa adanya; easing bezier ditulis sebagai fungsi cubic-bezier kecil.
- `kit/Brand.tsx`: `LogoShape` (kite/arch/stack, tersusun bertahap), `BrandMark`, `Stage` (kertas + garis grid + tanda registrasi), `MorphBlock` (persegi bulat `roundRect` + garis diagonal di-clip), `SectionTitle` (masker per kata: `ctx.save(); ctx.rect(...); ctx.clip()` lalu teks naik), `Progress`.
- `kit/TeamPortrait.tsx`: `TeamPortrait` viewBox 300 × 340 (kepala elips, telinga, leher, bayangan `skinShade` di sisi kanan wajah lewat clip, kilau radial kiri atas, rambut short/bun/curly/long/wavy/crop/hijab, kerah tee/shirt/blazer/turtle, kacamata, janggut, satu lengan `wave`/`raise`/`point`), tim contoh `TEAM` — path SVG langsung `new Path2D(d)`.
- `kit/Data.tsx` (`StatCounter`, `Timeline`, `PeopleGrid`), `kit/Cards.tsx` (`ValueCard`, `CheckBox`, `Checklist`, `PenCurve`, `JobCard`, `BenefitTile`, `ApplySteps`, `ContactCard`), `kit/Icons.tsx` (ikon garis tergambar dengan `setLineDash` + offset), `kit/Office.tsx` (jendela kota tint merek, lampu gantung bergoyang, papan ide dengan catatan tempel, tanaman, meja, laptop dari belakang berlogo, cangkir beruap, dua tokoh). `stories/nusaKreatif.tsx` = contoh tabel `MORPH` dan posisi bagian (baca saja).
- Font: `python "C:/Users/Zai/MotionLab/.claude/skills/motlab/scripts/get_font.py" get "Geist" "wght@400..800"` dan `"Spectral" "ital,wght@0,400;0,500;0,600;1,400;1,500"`; tunggu `document.fonts.load('800 92px "Geist"')` dan `'italic 500 92px "Spectral"'` di `window.ready`.
- Performa: ringan. Grid, tanda registrasi, dan tekstur garis MorphBlock dibuat sekali ke canvas cadangan; potret yang tidak bergerak di-cache, hanya mata/kepala/tangan yang digambar ulang. Bayangan kartu (`shadowBlur` 40) sekali per kartu.

## Contoh frame
- `asli/contoh-1.jpg` — tiru: kertas abu dingin dengan garis grid tipis dan tanda (+) di sudut; kepala merek "Nusa Kreatif *Digital*" kiri dan "• KARIER 2026" kanan; label "00 — LOWONGAN BARU"; judul Geist hitam "Kami sedang" + baris serif italik hijau "*mencari*"; grid 2 × 2: tiga ubin hijau lembut berisi potret (perempuan berkerudung hijau melambai, pria berjanggut, perempuan berkacamata) dengan kartu nama putih kecil, dan satu panel hijau merek bertuliskan serif italik putih besar "*kamu.*", "1 posisi · Yogyakarta", ikon pena + "Desainer Grafis".
