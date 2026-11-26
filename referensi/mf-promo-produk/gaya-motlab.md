# Gaya 13 — Promo Produk

Ringkas: Iklan pendek yang terasa mahal: produk jadi bintang di bawah cahaya sungguhan (sinar jendela nako + bayang daun), kalimat dihentak per kata, harga lama dicoret dan harga baru turun di depan mata, lalu jari mengetuk "Pesan" di HP. Layar padat berlapis, tidak pernah polos.

Cocok untuk: promo produk/UMKM, flash sale, peluncuran, pengumuman (kelas, giveaway, kolaborasi), segmen "produk yang dibahas" di akhir video. Tidak cocok: explainer edukasi panjang, berita/fakta serius, cerita bertokoh. Konten bersponsor wajib ditandai iklan/kerja sama.

## Palet
Warna diambil dari logo brand (perkecil logo ke 6×6 piksel, baca hex, lalu lihat logonya), dibagi 5 peran:
- **Hangat lokal** (kopi, makanan rumahan, kue, batik, warung): tua `#2A1A12`, krem `#F8EBD8`, aksen `#E2913A`, aksen2 `#3E6B4A`, emas `#FFD08A`
- **Bersih premium** (skincare, parfum, gadget, jasa): latar `#F4F1EC`, tinta `#1D1D1F`, perak `#C9CCD1`, aksen = warna brand
- **Pop berani** (flash sale, snack, fashion muda, event): kuning `#FFE14D`, magenta `#FF3D7F`, biru `#2D5BFF`, hitam `#141414`
- Suasana "masalah" (dingin redup): latar `#10171E → #27333E`, desaturasi ±40 %
- Coret harga lama `#C0392B`
Teks krem di atas warna tua, atau tua di atas krem. Warna brand pucat hanya untuk blok.

## Tipografi
Besar sejak awal:
- Display berkarakter (hangat: `"Cooper Black"` bila ada, cadangan `"Georgia"` 900; premium: `"Georgia"` italic/`"Constantia"`; pop: `"Arial Black"`/`"Impact"`): hook 170 px, nama produk 124-144 px, harga 230 px, "GRATIS 1" 168 px, ajakan 104 px. Kontur 2 px + bayangan dua lapis (keras 6 px + lembut 34 px).
- Teks UI: `"Segoe UI"` 600-800: pengantar 72 px, handle 64 px, pil 44 px, label 46 px, tombol/UI HP minimal 30-38 px.
- Huruf biasa untuk kalimat, KAPITAL untuk pil kategori ("PROMO MINGGU INI").

## Gerak & kamera
- 3 lapis paralaks: latar (faktor .35), dunia/produk (1), depan (tetap: daun/bokeh kabur). Canvas latar lebih besar dari layar.
- Hook: close-up 2× yang sudah bergerak di frame 0 → tarik mundur cepat 0,6 dtk dengan blur 9 px → merayap 3-5 % + goyang noise.
- Cahaya bercerita: bagian masalah dingin redup; saat produk muncul cahaya hangat masuk (pola bilah jendela + bayang daun bergoyang digambar `multiply`/`screen`), pola cahaya yang sama jatuh di produk (`source-atop` α .2).
- Produk tidak pernah tempel datar: bayangan kontak gelap + bayangan panjang menjauhi jendela + pantulan samar di meja + kilau menyapu 2-3 kali + putar 2,5D ±13° (di canvas: skala horizontal `cos(sudut)` + sedikit skew), melayang ±10 px. Gambar produk di canvas 1,4× supaya tajam saat close-up.
- Kata kunci dihentak: skala 2,3 → 1 dalam 0,3 dtk + blok aksen menyapu di belakang + guncang kecil. Teks masuk dari blur 12-18 px ke tajam dengan overshoot 0,3-0,45 dtk; keluar 0,2-0,3 dtk easeIn.
- Benda yang sama berpindah (meja → melayang → terbang masuk HP), bukan ganti latar.
- Penawaran: kartu krem sudut 52 px, garis coret menggambar sendiri, harga baru menghitung turun 0,5 dtk dengan blur lalu berdenyut, lencana bintang bergerigi "HEMAT xx%" berputar pelan.
- CTA: HP naik dari bawah, produk terbang ke kartu menu, jari (lingkaran putih) mengetuk, tombol berubah warna, logo + handle, tahan 0,8 dtk.
- Permukaan bertekstur (tegel kunci, kayu jati, marmer, kain batik, rotan), bahan mengorbit (biji, es, daun), debu di sinar, butiran .16, vinyet.

## Tempo & struktur
Durasi 10-30 dtk. Satu bunyi/aksi tiap ±1,5 dtk; kata pertama ≤ 0,1 dtk. Kerangka 30 dtk (15 dtk dipadatkan proporsional):
- 0-2 dtk: hook masalah/keinginan/angka diskon, close-up bergerak, kata kunci dihentak.
- 2-3 dtk: tarik mundur + blur, cahaya hangat masuk.
- 3-9 dtk: produk berputar 2,5D, nama 2 baris, bahan mengorbit, 2 label.
- 9-15 dtk: 3 keunggulan, satu kata besar per ketukan.
- 15-20 dtk: bukti tenang ±2 dtk (rating/kutipan ASLI per kata).
- 20-25 dtk: penawaran (coret, hitung turun, lencana, hitung mundur bila ada datanya).
- 25-30 dtk: CTA (HP, jari mengetuk, logo + handle, tahan 0,8 dtk).

## Caption & teks layar
- Default tanpa suara: subtitle mati, teks kinetik di adegan yang membawa pesan.
- Dengan suara: pil gelap di y ±1540 (dasar), 56 px 800, maks 3 kata per baris; karaoke kata aktif emas `#FFD08A` (atau aksen brand), kata berikut redup.
- Label titik + garis ke titik produk, teks ≤ 10 huruf di 46 px, di area meja.
- Bukti = pil gelap; penawaran = kartu krem. Semua teks dan tombol HP di zona aman (atas 180, bawah 1540, kiri 70, kanan 930).
- Nama akun dari data/brand.json kalau diisi, kecil di pojok; handle klien di CTA.

## Suara
- Default tanpa narasi (musik + SFX). Bila memakai suara, Speko gaya **semangat** (ramah-yakin seperti iklan UMKM, kalimat ≤ 8 kata, sedikit naik di harga, jeda tepat sebelum harga).
- Musik disintesis lokal sesuai arah: hangat = petikan/lo-fi 90-105 BPM; premium = piano/pad lambat; pop = ketukan funk ringan dengan "drop" di penawaran. Sekitar -16 dB.
- SFX satu per momen (maks satu tiap 1,5 dtk): pop untuk cipratan es/stiker, whoosh short untuk tarik kamera, shutter atau tick untuk harga dicoret, tick beruntun saat harga turun, pop/tick saat jari mengetuk, riser pendek menjelang penawaran.

## Wajib
- Kartu brand dulu: logo, foto produk PNG transparan, harga, penawaran, batas waktu, rating/terjual ASLI, handle; tanyakan yang belum ada.
- Warna dari logo brand; produk dengan bayangan kontak, pantulan, kilau, dan putar kecil.
- Teks besar sejak frame pertama; tidak ada area polos > 20 % frame.
- Satu aksi per ±1,5 dtk; CTA ditahan 0,8 dtk di akhir.
- Tandai konten bersponsor sebagai iklan.

## Jangan
- Jangan mengarang harga, rating, jumlah terjual, testimoni, atau batas waktu; tanpa data, ganti dengan keunggulan dan hapus hitung mundur.
- Jangan logo atau UI asli platform (marketplace, aplikasi ojek, media sosial); bangun ulang layar HP dengan data contoh yang saling cocok.
- Jangan produk ditempel datar tanpa bayangan; jangan hitung mundur memakai jam asli (selalu dari `t`).
- Jangan pakai merek/kalimat contoh (kopi fiktif dari contoh) untuk konten sungguhan.
- Jangan lebih dari 2 aksen warna dalam satu adegan.

## Contoh frame
- `asli/contoh-1.jpg` — tiru: dinding terakota dengan pola cahaya jendela nako dan bayang daun kabur, gelas produk di tengah dengan es dan logo tajam, pil kategori hijau di kiri atas, lencana bintang bergerigi "HEMAT", kartu krem dengan harga lama dicoret merah dan harga baru raksasa, lantai tegel bermotif, pil hitung mundur (isi dengan data asli saja).
