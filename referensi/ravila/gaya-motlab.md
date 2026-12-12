# Gaya 169 — Ravila (Rumah 3D)

Ringkas: Explainer 45–70 detik tentang satu masalah rumah yang semua orang kenal (kloset bunyi, toren cepat hijau, plafon bernoda, laron, air bau kaporit). Kalimat pertama menyebut gejalanya, dalam ±9 detik anggapan umum dibantah ("bukan karena…"), lalu benda rumah DIBELAH supaya penonton melihat apa yang terjadi di dalam pipa, toren, atap, atau tanah, dan ditutup dua cara memperbaiki yang bisa dikerjakan sendiri. Ada dua varian yang tidak pernah dicampur: **A (bawaan) penampang 3D satu shot dengan HUD navy** dan **B (alternatif) kartun 3D garis hitam dengan potongan cepat**.

Cocok untuk: plumbing dan sanitasi (kloset, wastafel, saluran, septic tank, pipa hawa), air (toren, pompa, kaporit, air keruh), atap dan plafon (bocor, rembes, noda), hama rumah (rayap, tikus, kecoak, nyamuk), lembap dan jamur dinding, listrik rumah yang sederhana. Tidak cocok: cerita sejarah, psikologi, berita, promo produk, topik tanpa benda yang bisa dibelah atau digambar bagian dalamnya.

**Memilih varian**
- **A — Penampang + HUD (bawaan)**: topik teknis yang jawabannya ada DI DALAM benda (pipa, kloset, toren, katup, filter, meteran). Nada tenang semi-formal, sedikit atau tanpa tokoh, satu kamera mengalir tanpa potongan.
- **B — Kartun cel**: topik yang butuh tokoh beraksi, makhluk hidup, atau banyak tempat (rayap di kusen lalu di sarang lalu di halaman; naik ke loteng; menyiram atap). Nada santai dengan sapaan "kamu", potongan cepat mengikuti kalimat.

## Palet
Varian A (diorama terang + HUD navy):
- Lantai kertas grid krem `#D8D2C2` (garis grid `#BFB7A6` 2 px tiap 64 px + garis tebal tiap 256 px), grid putih-abu `#E4E6E8` (garis `#C9CDD2`), lantai gelap `#3B3E42` (garis `#55595E`), lantai ubin abu `#9FA3A8` (nat `#868A8F`). Ganti lantai per adegan supaya pergantian terasa.
- Latar ruang: langit atap pucat hangat `#E8E1D5`, kamar mandi keramik `#9CC4CF`, dapur kayu `#C89A6A` + ubin putih `#EEF0EE`.
- Benda: keramik putih `#F2F2EE` (sisi gelap `#C9CDD2`, bidang belah `#E3E5E7` bertepi tebal `#B8BDC3`), pipa PVC abu `#8E9399`, toren oranye `#E87A3A` (perkiraan), toren hitam `#23272B`, air biru `#4FB3E0` → `#2C86C2`, lumut `#5E7A3A`, logam `#B9BEC4`, karet `#2A2D31`.
- HUD: panel navy `#1B2233` α .92, pil caption `#1A2233` α .90, gradien kartu judul → `#0E131C`.
- Teks dan aksen: putih `#FFFFFF`, kuning `#F5C542` (kata aktif dan baris bawah judul), kotak sorot `#3B3420` bergaris `#F5C542`, cyan `#6FD0E6` (titik, panah udara/air masuk), cyan pucat `#8FD6E8` (chip), merah `#E0283E` (masalah, tag, lingkaran), amber `#F2A12B` di kotak `#5A4626` (sorotan kartu pertanyaan), teal `#22C1D6` (membaik), hijau `#3FCB6B` (beres), kuning-hijau `#B8D84A` (gas/bau naik).

Varian B (kartun cel):
- Garis luar `#1A1A1A`; kayu `#8A4B1E` (terang `#B06A35`), dinding krem `#E3D6AE`, tanah `#7A4A2A` (lubang sarang `#2A1A10`), genteng `#B5432F` (kilap `#D0674E`), rumput `#6CC43A`, daun pohon `#3FA535`, langit siang `#9DB6BE`, malam `#2E3550` (langit `#1E2440`), lampu malam `#FFD96A`.
- Tokoh: kepala putih `#FFFFFF`, pipi `#F4A6B5`, peci `#1A1A1A`, baju krem `#EFE3C2`, sarung kotak teal `#2F7F7A`, hijab hijau `#3F9A5B`, baju pink `#D9637A`.
- Efek: tetes air bercahaya `#3FD3FF`, panah dan sparkle kuning `#FFE135`, cincin merah `#FF3B30`, rangka benar hijau `#3CCB4A`, tanda X `#E0283E`.
- Caption putih `#FFFFFF`, kata kunci `#F2C94C`.

## Tipografi
Sumber 540x960 dikali 2, sumber 720x1280 dikali 1,5.

Varian A:
- Judul kartu pembuka: `"Verdana"` Bold (pengganti sans tebal lebar), 84 px KAPITAL, jarak baris 92 px, 4 baris rata kiri di x 76, blok y 1089–1450. Baris 1–2 putih, baris 3–4 kuning `#F5C542`. Lebar maks 930 px.
- Subjudul kartu: `"Georgia"` Bold 34 px putih, 2 baris, y 1498–1574 (jawaban singkat satu kalimat).
- CTA mikro "▶ TONTON SELENGKAPNYA": `"Consolas"` 22 px abu `#9AA3AE`, tracking 3 px, y ±1610.
- Chip kategori: pil navy di x 76, y 61–100, titik cyan 10 px, `"Consolas"` Bold 22 px KAPITAL `#8FD6E8` tracking 3 px ("PERPIPAAN • AIR LIMBAH").
- Kartu pertanyaan: header `"Consolas"` 18 px KAPITAL abu `#9AA3AE` + titik cyan; pertanyaan `"Verdana"` Bold 44 px putih huruf biasa, 2–4 baris, jarak baris 52 px.
- Badge tahap: baris mini `"Consolas"` Bold 16 px "TAHAP 03/07" + titik warna; label `"Segoe UI Black"` / `"Verdana"` Bold 36 px KAPITAL putih.
- Caption pil: `"Verdana"` Bold 46 px huruf biasa, spasi antarkata lebar (±0,45 em).
- Footer HUD: `"Consolas"` 18 px abu `#AEB4BB` α .55.
- Label dan plakat di adegan: plakat `"Verdana"` Bold 40 px di papan abu gelap `#3A3D42` miring mengikuti lantai; label garis penunjuk `"Segoe UI"` 600 30 px putih/abu.

Varian B:
- Caption: `"Segoe UI"` Bold 66 px (pengganti sans geometris tebal), huruf biasa, satu baris, lebar maks 864 px, bayangan `rgba(0,0,0,.55)` blur 10 px offset (0, 4).
- Tidak ada judul, kartu, atau label grafis. Tulisan hanya boleh diegetik (nomor rumah, tulisan di botol/kaleng) dengan `"Arial Black"` di benda itu.

## Gerak & kamera
Aslinya render 3D; di motlab dibangun sebagai 2,5D dari kode (tanpa gambar AI, tanpa unduhan):

**Dasar 3D murah (kedua varian)**
- Benda didefinisikan sebagai titik 3D (x, y, z) dan diproyeksikan sendiri: putar yaw/pitch → layar dengan perspektif lemah (`s = f / (f + z)`, f ±2200). Muka digambar urut belakang-ke-depan (painter), warna muka dari normal·cahaya (cahaya kiri-atas) dalam 3 nada: atas terang, kiri sedang, kanan gelap. Benda bulat (pipa, toren, mangkuk) = silinder dari 16–24 segi.
- Kamera "orbit" = yaw berubah pelan ±4–8° per adegan; "push-in" = skala proyeksi naik; "drift" = geser 15–40 px/dtk. Semua dari `t`, easeInOut.
- Bayangan kontak: elips `rgba(0,0,0,.28)` dengan `ctx.filter='blur(24px)'` di bawah benda; ambient occlusion: gradien gelap tipis di pertemuan benda dan lantai.

**Varian A — penampang 3D satu shot**
- Diorama bersih di lantai bergrid (grid ikut diproyeksikan, jadi miring mengikuti kamera). Sudut tinggi 3/4 atau isometrik tinggi; benda utama 55–75 % lebar layar, pusatnya di y 650–1000 (di antara HUD atas dan caption).
- Penampang (tanda tangan): sebagian benda dipotong bidang lurus, bidang belahnya diisi warna dinding benda yang sedikit lebih gelap dengan tepi tebal 6 px, dan isi di dalamnya terlihat (air biru poligonal, lumut, leher angsa, pegas katup, kuman). Air = poligon low-poly segitiga dengan 2–3 nada biru yang bergeser pelan.
- Tokoh low-poly (opsional, untuk reaksi kaget/bau/senang): badan dari poligon berfaset dengan warna rata per faset, ±5 kepala, wajah sederhana; pose berganti 1 kali per adegan; tukang bertopi kuning, anak memegang kepala, orang mengernyit di wastafel.
- Kamera tidak pernah berhenti: push-in 1,00 → 1,08 di 0–2 dtk kartu judul, lalu drift/orbit pelan terus-menerus.
- Ganti adegan TANPA potongan keras, salah satu dari: (1) ganti instan 1 frame dengan kilat putih α .3 selama 2 frame, (2) dissolve 0,4 dtk, (3) gerak kamera cepat 0,3 dtk (geser 600–900 px easeInOutCubic + blur gerak 8–12 sub-frame) mendarat di adegan baru. HUD dan pil caption tetap di tempat selama pergantian.
- Overlay di adegan, muncul tepat di katanya: panah aliran (merah `#E0283E` = tekanan/masalah, kuning-hijau = gas/bau naik, cyan = udara/air yang benar) berupa panah semi-transparan yang mengalir berulang (offset bergeser 120 px/dtk, `lighter`); lingkaran putus-putus merah 5 px berdash 18/12 berputar pelan di titik masalah; plakat miring "No. 0x: <nama bagian>" di lantai; label garis penunjuk (titik 8 px + garis 2 px + teks 30 px); sinar matahari = 3–5 bilah gradien kuning `screen` α .35; molekul/partikel = bulatan kecil yang naik dan memudar; jam transparan di atas benda untuk "diamkan beberapa jam".
- Kartu judul: teks statis sejak frame 0 (tanpa animasi masuk) di atas adegan yang sudah push-in, gradien gelap dari y 1000 ke bawah. Di 2,0–3,0 dtk kartu memudar (α 1 → 0) sambil HUD memudar masuk (α 0 → 1).

**Varian B — kartun cel dengan potongan**
- Gaya "3D kartun": bentuk dibangun dengan proyeksi yang sama, lalu tiap muka diisi warna datar 2 nada (terang/bayangan bertepi keras) dan diberi garis luar `#1A1A1A` 5–6 px (`lineJoin='round'`). Latar juga bergaris (beda dengan gaya 11).
- Tokoh kepala bulat: kepala lingkaran putih besar (±40 % tinggi tokoh) bergaris hitam, mata titik/lengkung, pipi pink, mulut kecil; badan pendek, lengan kapsul. Ekspresi diganti per shot (senyum mata tertutup, kaget, kesal dengan tanda "x" kecil di pipi).
- Properti dibesar-besarkan: rayap seukuran butir beras di sebelah beras, botol bubuk berlabel, kardus basah bertetes, toren berwajah untuk teaser.
- Setiap shot bergerak pelan: push 1,00 → 1,04 atau geser 20 px/dtk. Potongan keras di awal frasa; 1–2 kali per video gerak kamera cepat 0,3 dtk sebagai penghubung.
- Malam: langit `#1E2440`, seluruh adegan dikali `#2E3550` (`multiply` α .55) lalu cahaya lampu kuning `screen` dengan glow `shadowBlur 40`.
- Efek penegas di adegan: kaca pembesar (lingkaran bergaris tebal berisi tampilan dekat), cincin merah berdenyut, panah kuning menyala yang tumbuh 0,4 dtk, sparkle 4 sudut berkelip, rangka hijau + X merah, berkas cahaya, konfeti untuk penutup, hujan = garis putih miring α .6.

## Tempo & struktur
Durasi 45–70 dtk, naskah 110–180 kata, ±2,5–3 kata/dtk, narasi mulai di 0,0 dtk dan hampir tanpa jeda.

Angka cut terukur: A = 0 cut (satu shot), adegan berganti tiap ±7,2 dtk (V1) atau ±9,5 dtk (V5), satu adegan boleh ditahan sampai ±19 dtk dengan gerak kamera saja (V4), bagian solusi boleh rapat 1–1,5 dtk per ganti. B = 16,7–24,5 cut/menit, shot 0,57–5,75 dtk (median 2,2–3,7 dtk), shot terpanjang di bagian solusi.

Kerangka A (±50 dtk):
- 0–2,5 dtk: kartu judul "<GEJALA>, INI PENYEBABNYA?" atau "<X>, TAPI <Y>?" di atas benda yang dibelah; narasi menyebut gejala.
- 2,5–9 dtk: HUD masuk (kartu pertanyaan, badge "PEMBUKA"); kalimat bantahan "bukan karena…/jangan salahkan…".
- 9–20 dtk: badge "MASALAH" lalu "ANALISIS"; penampang, plakat No. 01–03, panah merah mekanisme.
- 20–30 dtk: akibat; lingkaran putus-putus merah di titik rawan.
- 30–45 dtk: badge "SOLUSI_1", "SOLUSI_2"; dua cara, panah cyan, tokoh/tukang mengerjakan.
- 45–50 dtk: badge "HASIL"; benda sudah benar; kalimat menggantung "…dan <benda> kamu akan…" (loop) atau penegasan hasil.

Kerangka B (±60 dtk, ±22–26 shot):
- 0–3 dtk (2 shot): gejala di adegan (rumah malam, noda plafon dari bawah).
- 3–6 dtk (1–2 shot): bingkai ulang "itu sebenarnya…".
- 6–13 dtk (3–4 shot pendek 1–3 dtk): masalah, penampang tanah/kusen/loteng.
- 13–25 dtk (5–6 shot): penjelasan dengan properti dibesar-besarkan dan kaca pembesar.
- 25–48 dtk (6–8 shot, sebagian 4–5 dtk): solusi 1 dan 2, tokoh mempraktikkan.
- 48–58 dtk (3–5 shot pendek): pencegahan.
- 58–61 dtk (1 shot): penutup selebrasi (konfeti) atau ajakan simpan + teaser video berikutnya.

## Caption & teks layar
Varian A:
- Pil caption rata tengah, pusat y ±1170 (blok y 1121–1219, tinggi 98 px); 2 baris: y 1056–1219. Lebar mengikuti teks, maks 960 px, padding 36 px, sudut 18 px.
- Satu halaman = 2–4 kata, muncul utuh tanpa animasi. Kata aktif (sesuai waktu kata suara) kuning `#F5C542` di kotak `#3B3420` bergaris kuning 2 px sudut 10 px; kotak MELOMPAT per kata. Kata lain putih.
- Jeda ≥ 0,35 dtk: pil menyusut jadi pil kecil "…" (±110x90 px) di tempat yang sama, lalu melebar lagi ≤ 0,1 dtk saat kata berikut.
- Selama kartu judul (0–±2,5 dtk) caption tidak tampil.
- Kartu pertanyaan kiri atas: x 59–691, y 61–298 (bisa sampai y 365 bila 4 baris), sudut 20 px; tampil dari ±2,5 dtk sampai akhir. Bagian pertanyaan yang sedang dibahas boleh disorot: dulu kotak cyan, lalu paruh kedua amber `#F2A12B` di kotak `#5A4626`.
- Badge tahap kanan atas: x 810–1015, y 61–156; "TAHAP 0x/0y" + label (PEMBUKA, MASALAH, ANALISIS, SOLUSI_1, SOLUSI_2, HASIL). Titik warna: cyan biasa, merah masalah, hijau hasil.
- Meter tingkat (opsional, hanya bila topiknya punya tingkat keparahan): panel x 59–691, y 396–568, judul mono 18 px, bar 12 px, chip status kecil. Tanpa data bersumber JANGAN tulis persen; pakai kata RENDAH / SEDANG / TINGGI dengan bar merah → teal → hijau.
- Footer HUD y ±1716: "TIMECODE: 00:12.4" kiri, kategori tengah, "FRAME: n/total" kanan (dihitung dari `t`, total = durasi × 30).
- Nama akun dari data/brand.json kalau diisi: pil kaca kecil (tinggi ±56 px, `"Segoe UI"` 600 28 px, titik warna) yang pindah pojok tiap ±7 dtk (kiri atas di atas kartu pertanyaan y 10–58, atau kiri/tengah bawah y 1830–1886).
- Zona aman: objek penting jangan di y 1056–1219 (pil) dan di atas y 300 (HUD).

Varian B:
- Satu baris rata tengah, pusat y ±1425 (blok y 1392–1459), 1–5 kata per halaman.
- 0–2 kata kunci kuning `#F2C94C` statis per halaman (benda atau kata penting), banyak halaman tanpa sorotan; boleh satu halaman pendek seluruhnya kuning untuk penanda waktu ("Semaleman,").
- Masuk: fade 0,1 dtk atau langsung penuh tepat saat potongan; halaman berganti bersama potongan atau frasa.
- Nama akun dari data/brand.json kalau diisi: stiker bulat kecil semi-transparan (α .6, ±150 px) yang pindah posisi tiap shot, di sisi kanan y 790–1270, jangan menutup tokoh.

## Suara
- A: Speko gaya **tenang** (semi-formal, yakin, seperti teknisi yang ramah; sedikit humor di kalimat bantahan). B: Speko gaya **semangat** (santai, sapaan "kamu", "nggak", "dibiarin"). Tempo ±2,5–3 kata/dtk, jeda ≤ 0,4 dtk.
- Musik dan SFX aslinya tidak bisa dipastikan (dugaan): A bed pad/lo-fi pelan disintesis lokal ±−20 dB; B pluck ceria ringan ±−18 dB.
- SFX tipis: `synth whoosh short` di gerak kamera cepat, `synth tick` saat badge tahap berganti (A), `synth pop` saat panah/lingkaran/sparkle muncul, satu `synth pop` beruntun untuk konfeti (B). Maks satu SFX per 1,5 dtk.

## Wajib
- Satu varian per video, dari frame pertama sampai terakhir.
- Narasi mulai di detik 0 dengan gejala yang konkret; bantahan anggapan umum dalam ±9 dtk.
- Bagian dalam benda (belah pipa/toren/kloset, penampang tanah, loteng) tampil saat mekanisme dijelaskan.
- Minimal dua langkah atau pilihan solusi yang bisa dikerjakan sendiri, dan ditunjukkan di gambar.
- A: kartu judul 0–±2,5 dtk lalu HUD tetap (kartu pertanyaan, badge tahap, pil caption karaoke, footer), kamera tidak pernah diam, pergantian adegan tanpa potongan keras.
- B: potongan mengikuti frasa (shot 0,6–5,8 dtk), garis luar hitam di semua benda, tokoh kepala bulat untuk reaksi.
- Selesai di adegan isi yang masih bercaption: hasil, kalimat menggantung, selebrasi, atau ajakan simpan + teaser.
- Klaim teknis (ukuran, kadar, waktu tunggu) hanya yang benar dan umum diketahui; ragu = jangan sebut angka.

## Jangan
- Jangan presenter, wajah orang sungguhan, foto, atau footage; semua tokoh dan benda digambar kode.
- Jangan mencampur HUD navy dengan kartun bergaris dalam satu video.
- Jangan caption di separuh atas atau KAPITAL semua (kapital hanya judul pembuka A); jangan warna caption selain putih dan kuning; jangan lebih dari 2 kata disorot sekaligus.
- Jangan wipe bergrafis, slide panel, spin, glitch, split screen, atau gambar-dalam-gambar.
- Jangan fade ke hitam, kartu akhir, atau layar logo di penutup.
- Jangan persen "risiko" atau angka meter karangan.
- Jangan emoji atau stiker meme.
- Jangan menyalin handle, stiker avatar, nama seri, atau kalimat dari video sumber; jangan mengulang persis lima topik contoh (kloset glug-glug, laron/rayap kusen, noda plafon, toren hijau, air bau kaporit) tanpa sudut baru.

## Contoh frame
Bedah lengkap: `asli/gaya.md` (baca seluruhnya bila perlu detail)

Abaikan handle dan stiker avatar di semua contoh; itu milik sumber.
- `asli/contoh-1.jpg` (A) — tiru: kloset dibelah di lantai kertas grid krem, label garis penunjuk tipis, plakat miring "No. 01" di lantai, kartu pertanyaan navy kiri atas, badge tahap kanan atas, pil caption dengan satu kata aktif dikotak kuning, footer mono samar.
- `asli/contoh-2.jpg` (A) — tiru: toren oranye dibelah dengan sinar matahari tembus ke dalam, diorama atap beton terapung bertanah terpotong, tanaman pot low-poly, paruh kedua pertanyaan disorot amber, panel meter di bawah kartu pertanyaan (versi kita: kata tingkat, bukan persen).
- `asli/contoh-3.jpg` (A) — tiru: kartu judul pembuka, judul kapital 4 baris (putih lalu kuning) di atas gradien gelap separuh bawah, subjudul serif, "▶ TONTON SELENGKAPNYA" kecil, chip kategori; tokoh low-poly memegang kepala di dekat benda bermasalah.
- `asli/contoh-4.jpg` (B) — tiru: tokoh kepala bulat berpeci dan bersarung tersenyum menunjuk, kardus bertekstur dengan nyala kecil, pohon bulat bergaris, rumput datar; caption putih satu baris dengan satu kata kuning.
- `asli/contoh-5.jpg` (B) — tiru: sudut kamera dari bawah ke plafon bernoda bercincin, rangka plafon bergaris, tetes air bercahaya cyan, hujan di luar jendela; dua kata kuning dalam satu halaman.
- `asli/contoh-6.jpg` (B) — tiru: penampang tanah dengan ruang-ruang sarang bertepi krem, rayap kecil warna-warni di dalamnya, ratu besar terpotong di tepi frame; caption tanpa sorotan.
