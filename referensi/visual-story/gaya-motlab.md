# Gaya 174 — Visual Story (Bongkar Mitos)

Ringkas: Explainer vertikal 50–90 dtk yang membongkar satu anggapan keliru tentang benda sehari-hari. Dunianya malam yang gelap dan tenang: benda dipotong melintang jadi diagram 2D datar (dinding berarsir membagi DALAM dan LUAR, jalur/pipa oranye menyala dengan titik yang mengalir, partikel bercahaya melayang), lalu sesekali kamera "menyelam" ke sisipan 3D makro yang bersih dan putih dengan latar kabur. Semua terasa satu tarikan kamera panjang hampir tanpa potongan. Caption satu baris muncul kata per kata (buram lalu tajam) di ±18 % atas, kata kunci tebal dan kadang dibingkai kotak seleksi ala aplikasi desain. Di setiap adegan ada catatan kaki kecil abu yang jujur mengakui penyederhanaan ("Ilustrasi · …", "Perumpamaan · …").

Cocok untuk: cara kerja barang rumah dan kendaraan yang sering disalahpahami (kulkas, dispenser, baterai HP, charger, rice cooker, ban, aki, mesin cuci, water heater, pompa air), tagihan/anjuran servis yang belum tentu perlu, satu mitos yang bisa dibantah dengan satu analogi benda dan satu bukti yang bisa dicoba sendiri. Tidak cocok: berita duka, politik, kesehatan yang butuh dokter, topik tanpa "bagian dalam" yang bisa digambar (perasaan, sejarah), cerita bertokoh, video jualan, topik ceria-lucu bertempo cepat.

Bedah lengkap: `asli/gaya.md` (baca seluruhnya bila perlu detail)

Ukuran sumber 720x1280 → kanvas motlab 1080x1920: semua angka px di bawah sudah dikali 1,5.

## Palet
- Latar malam: navy-hitam `#0E121C` → `#161B2A` (gradien vertikal), vinyet radial hitam α .55 di tepi.
- Langit sisi LUAR: ungu `#3A2D4E` (atas) → `#6B4A6A` (dekat cakrawala), bintang titik putih α .5 kecil; siluet gedung `#1C1F2E` dengan jendela kotak kuning pudar `#C9A86A` α .6.
- Ruang sisi DALAM: dinding biru gelap `#2B3A5A` (adegan pembuka/penutup lebih terang `#33466B` dengan cahaya bulan), lantai `#141826`.
- Dinding potong: pita abu `#3A3F4A` dengan arsir diagonal `#4E5462`.
- **Oranye menyala** `#F2A65E` (glow `#FFB870`): HANYA untuk hal yang sedang dibahas (aliran energi/panas/arus/zat), jalur/pipa, partikel, label konsep.
- **Biru es** `#7CCBF2`: keadaan baik/dingin/benar, angka hasil, ikon aliran saat "pulih".
- Ikon analogi kuning `#F2C23E` (bintik `#C9962A`); tanda salah/coret/X merah `#E2475A`; sorotan baris kartu kuning stabilo `#F7E27A`.
- Teks putih `#FFFFFF`; catatan kaki abu `#A3A7B0`; label komponen putih atau pil `#1B2335` bergaris `#7CCBF2`.
- Sisipan 3D: plastik putih `#E8ECF0`, logam `#B9C0C8`, karet/hitam `#1E2228`, lampu studio dingin, latar `#0E121C` kabur.
- Kotak seleksi kata: isi `#0F2340` α .85, garis `#4C8DF0` 2 px, pegangan bulat `#4C9BF5` (r 6 px) bertepi putih 1,5 px.
- Warna cerah hanya di aksen; tidak ada bidang putih besar di diagram.

## Tipografi
Font sistem Windows pengganti sans grotesk modern: `"Segoe UI"` (Regular 400 / Semibold 600 / Bold 700). Angka besar boleh `"Bahnschrift"` SemiBold supaya digit sama lebar.
- Caption utama: 56 px, putih, sentence case bahasa lisan. Kata biasa 400, 1–2 kata kunci per kalimat 700. Satu baris, maks ±6 kata, lebar maks 900 px.
- Angka besar (suhu, penghitung, persen, harga perkiraan): 96–110 px Bold putih atau biru es `#7CCBF2`, sub-label 26–28 px 600 putih α .85 tepat di bawahnya ("kurang hemat", "putaran semalam").
- Label komponen / pil konsep: 24 px Bold KAPITAL, spasi huruf 1,5 px, pil tinggi 44 px radius 22, padding 16 px; oranye `#F2A65E` (teks gelap `#1A1206`) untuk konsep, putih/biru untuk komponen. Garis penunjuk 2 px α .7 ke benda.
- Judul kartu (kartu perbandingan, nota): 34 px Bold KAPITAL putih; isi 26 px 600.
- Catatan kaki: 22 px Regular `#A3A7B0`, format `Kategori · penjelasan` dengan titik tengah.
- Gelembung bicara penutup: 32 px Bold gelap `#141826` di gelembung putih radius 20.

## Gerak & kamera
- **Satu dunia, satu kamera.** Bangun diagram sebagai kanvas dunia besar (mis. 2400x4200) berisi DALAM (kiri) | dinding | LUAR (kanan); kamera = `{x, y, zoom}` dari tabel kunci, `easeInOutCubic`, perpindahan 1,2–2,5 dtk. Push-in lambat 2–4 %/dtk saat menahan adegan; jangan pernah diam total.
- **Morph 2D ↔ 3D** (tanda tangan): saat narasi berkata "di dalam", "bayangin", atau menyebut komponen, kamera mendorong ke bentuk 2D (0,6 dtk, easeInCubic), bentuk 2D ditimpa sisipan 3D di posisi/ukuran yang sama dengan crossfade + blur 12 → 0 px selama 0,5 dtk, lalu kamera 3D terus maju pelan. Keluar dengan kebalikannya (tarik mundur 0,8 dtk, dissolve blur ke diagram).
- **Sisipan 3D makro**: kalau three.js lokal tersedia di mesin (lihat `.claude/skills/motlab/references/engine-3d.md`), bangun benda dari primitif (kotak membulat, silinder, torus, bidang bersirip) — jangan unduh model, jangan muat dari CDN. Kalau tidak tersedia, pakai `gl3d.js` (panel bergambar kanvas, DOF lewat `focus`/`aperture`) atau 2,5D kanvas: gradien linear putih→abu sebagai bayangan, rim light tipis, lapisan depan/belakang di-`ctx.filter='blur(10–18px)'` untuk depth of field dangkal. Satu lampu kunci kiri atas + lampu lingkungan lembut, bokeh titik oranye di latar.
- **Exploded view**: penutup benda terangkat 60–120 px dan bagian dalam bergeser keluar berurutan (jarak 0,12 dtk per bagian, easeOutCubic 0,5 dtk).
- **Aliran di jalur**: garis 8 px `#F2A65E` + lapisan glow 22 px α .35 (`globalCompositeOperation='lighter'`); titik bulat r 6 px berjarak 54 px bergerak 150 px/dtk sepanjang path (`t*speed % panjang`).
- **Ikon analogi** (mis. spons, ember, bus, dompet — satu saja per video) ukuran kecil 48x32 px meluncur di jalur; berganti warna oranye ↔ biru sesuai keadaan (crossfade 0,3 dtk). Ikon yang sama dipakai sampai akhir.
- **Partikel** "hal yang dibahas": 30–60 bulatan oranye r 4–8 px, shadowBlur 18, melayang lambat (noise 6–12 px/dtk, berkedip α .5–1 periode 2–4 dtk), makin padat dan terang di tempat yang "kelebihan".
- **Garis aliran udara/air**: strip biru `#7CCBF2` α .35, 4x26 px, miring 20°, jatuh/mengalir 220 px/dtk.
- **Muncul**: label, angka, kartu = fade + scale 0,92 → 1 selama 0,35 dtk easeOutCubic. Hilang 0,25 dtk. Tanpa memantul.
- **Coret**: garis merah 5 px tumbuh kiri → kanan 0,3 dtk di atas label anggapan keliru; X merah 2 goresan 0,15 dtk tiap goresan.
- **Angka berubah**: hitung naik/turun 0,8–1,5 dtk easeOutQuad; warna bergeser putih → biru es saat membaik, → oranye/merah saat memburuk. Bar persen 520x14 px radius 7 menyusut halus.
- **Kartu perbandingan**: dua kartu 390x470 px radius 28, isi `#1B2130` α .9, garis `#2E3647`; yang aktif terang + glow tipis, yang lain α .35 dan buram 4 px. Saat dibantah, X merah menimpa yang salah lalu yang benar menyala (0,4 dtk).
- **Kaca pembesar**: lingkaran garis putih 8 px r 70 + gagang, menyusuri jalur 1,5–2 dtk, lalu gelembung bicara pop dari atasnya.
- Pencahayaan: low-key, glow lembut, vinyet tetap; tekstur arsir hanya di dinding potong.
- Potongan keras maksimal 1–2 per video (terukur di sumber: 1 cut dalam 74 dtk). Perpindahan lain lewat kamera, morph, atau dissolve blur 0,5–0,8 dtk.

## Tempo & struktur
Terukur di sumber: 73,9 dtk, hanya 1 cut (00:00:23.10), panjang shot 23,1 dan 50,8 dtk, 0,81 cut/menit. Komposisi berganti tiap ±3–8 dtk lewat gerak kamera; caption berganti tiap 0,5–1 dtk per kata. Narasi ±2,3 kata/dtk → ±170 kata untuk 74 dtk (60 dtk ±140 kata, 90 dtk ±205 kata). Regangkan kerangka di bawah secara proporsional.
- 0–7 dtk, hook: adegan tenang benda di tempatnya (kamar/dapur/garasi malam, jendela berbulan). Gambar sudah bergerak di frame 0 (partikel, kilau). "Kamu kira [benda] itu [anggapan]? Selama ini… kamu salah paham." Pil berisi anggapan muncul dekat benda lalu dicoret merah.
- 7–17 dtk, pembalikan + bukti: push-in, benda berubah jadi diagram potongan DALAM | LUAR. Label konsep oranye. Satu bukti yang bisa dicoba sendiri ("Coba pegang/dengar/lihat …") dengan angka besar.
- 17–23 dtk, pertanyaan mekanisme: "Terus, gimana …?" Morph ke 3D, exploded view, kamera menyelam ke komponen kunci; ikon analogi kecil muncul di dekatnya.
- 23–28 dtk, analogi: ikon analogi besar di tengah latar gelap (boleh satu-satunya cut keras), satu salah tafsir dicoret X, lalu ikon berubah warna menunjukkan arti sebenarnya.
- 28–40 dtk, siklus: ikon mengecil masuk ke jalur diagram, meluncur DALAM → LUAR → kembali; angka berubah; satu sisipan 3D komponen pendorong. Tutup dengan ketukan kata pendek berulang ±1 dtk per kata.
- 40–48 dtk, poin kunci: tarik mundur ke layar terbelah utuh, penghitung berjalan + sub-label, bar 100 %. Kalimat inti satu baris.
- 48–56 dtk, bongkar mitos: diagram diredupkan α .35, kartu tagihan/anjuran keliru pop (baris yang dibahas disorot stabilo + "?" oranye), lalu kartu perbandingan analogi salah vs benar.
- 56–63 dtk, konsekuensi: pan ke titik masalah, sisipan 3D makro kerusakan (uap/retak/kotor), bar turun.
- 63–67 dtk, penyebab sebenarnya + solusi murah: makro 3D, angka berubah dari buruk ke baik (biru es).
- 67–71 dtk, kalimat praktis: kaca pembesar menyusuri jalur, gelembung bicara berisi satu pertanyaan/kalimat pendek yang bisa langsung dipakai penonton.
- 71–74 dtk, CTA: dissolve kembali ke adegan pembuka (bookend, terasa loop) + mockup ponsel 300x600 px dengan tombol bagikan; "Kirim ke teman yang …" sesuai topik.

## Caption & teks layar
- Caption: tengah horizontal, garis dasar y ≈ 345 (±18 % dari atas), satu baris. Zona y 250–420 dijaga gelap/kosong; benda utama di y 670–1440.
- Per kata: kata baru masuk 0,2 dtk dari blur 10 px + α 0 → tajam + α 1 (kata yang sedang masuk tampak buram abu). Kalimat bertambah kata demi kata di baris yang sama (rata tengah ulang setiap kata, geser halus 0,12 dtk), lalu diganti utuh di kalimat berikut. Waktu dari waktu kata suara bila tersedia.
- 1–2 kata kunci per kalimat Bold. Sekitar sekali tiap 2–3 kalimat, kata kunci diberi kotak seleksi ala aplikasi desain (padding 8x6 px, pegangan bulat di sudut kiri atas dan kanan bawah), muncul 0,15 dtk setelah katanya tajam.
- Kata yang dibantah: coret merah atau coret buram.
- Catatan kaki: x 54, garis dasar y ≈ 1615 (±84 %), rata kiri, di SETIAP adegan, berganti bersama adegan (fade 0,3 dtk). Kategori yang dipakai: Ilustrasi, Ilustrasi potongan, Perumpamaan, Perkiraan, Diperlambat, Diperbesar. Isinya jujur dan spesifik ("Ilustrasi potongan · tidak sesuai skala", "Perkiraan · angka bervariasi per merek").
- Label diagram (DALAM/LUAR atau nama ruang, nama komponen) pil KAPITAL kecil dengan garis penunjuk.
- Safe area: tidak ada teks atau benda penting di bawah y 1690 (±12 % bawah untuk UI platform) dan di atas y 200.
- Tanpa judul besar, tanpa logo, tanpa watermark. Nama akun dari data/brand.json kalau diisi: kecil di layar ponsel mockup penutup saja.

## Suara
- Speko gaya **semangat** (santai, akrab seperti teman yang sedikit menantang: "Nggak percaya?"), tempo ±2,3 kata/dtk, jeda 0,3 dtk sebelum angka besar dan sebelum kata pembalik. Bahasa lisan: kamu, nggak, temen.
- Musik: ambient/lo-fi malam disintesis lokal (pad lembut + ketukan pelan, akord minor-ke-mayor), ±18 dB di bawah suara, turun 6 dB saat narasi, fade-in 1,5 dtk, fade-out bersama CTA.
- SFX halus (dugaan dari sumber), satu bunyi per momen: dengung/desir pelan benda menyala di hook, whoosh lembut setiap gerak kamera besar dan morph, pop/tick kecil saat label/kartu/angka muncul, buzz pendek saat X merah, desis saat adegan bocor/rusak, ting saat angka membaik.

## Wajib
- Kalimat pertama langsung menyalahkan anggapan umum, tanpa intro, judul, atau logo; gambar sudah bergerak di frame 0.
- Satu dunia diagram potongan gelap (DALAM | dinding berarsir | LUAR) yang dijelajahi kamera; maksimal 1–2 potongan keras.
- Oranye menyala hanya untuk hal yang dibahas; biru es untuk keadaan baik/benar.
- 3–5 sisipan 3D makro bersih dari primitif, masuk/keluar lewat morph.
- Satu ikon analogi yang konsisten dari awal sampai akhir, berubah warna sesuai keadaan.
- Perubahan selalu ditunjukkan dengan angka besar + sub-label kecil.
- Kartu perbandingan salah (X merah) vs benar (menyala) saat membongkar mitos.
- Catatan kaki jujur di setiap adegan; angka yang tidak pasti ditulis "±" dan diberi kategori "Perkiraan".
- Penutup: satu kalimat praktis di gelembung bicara, lalu kembali ke adegan pembuka + ajakan berbagi ke teman yang relevan.

## Jangan
- Jangan talking head, wajah orang, atau footage kamera nyata; semua ilustrasi kanvas/3D primitif.
- Jangan caption di bawah, berlapis, atau lebih dari satu baris.
- Jangan latar terang/putih di diagram atau warna cerah di bidang besar; suasana tetap malam.
- Jangan jargon teknis tanpa analogi di caption.
- Jangan logo merek pada benda (badan benda polos), watermark, atau judul besar.
- Jangan montase potong cepat; ritme datang dari caption dan kamera.
- Jangan animasi memantul, stiker emoji, glitch, atau shake.
- Jangan menghilangkan catatan kaki, dan jangan mengarang angka pasti; angka harus dari naskah/sumber atau ditandai perkiraan.
- Jangan menutup dengan "like & subscribe".
- Jangan memakai topik, analogi spons, kalimat, atau kalimat penutup dari video sumber; tiap video membawa benda, analogi, dan kalimat praktisnya sendiri.

## Contoh frame
- `asli/contoh-1.jpg` — tiru: layar terbelah DALAM (kamar gelap, partikel oranye, garis aliran biru) | dinding berarsir | LUAR (langit ungu, kota), jalur oranye menghubungkan dua unit, ikon kecil oranye/biru di jalur, angka besar putih + sub-label di kanan, catatan kaki abu kiri bawah, caption satu baris di atas.
- `asli/contoh-2.jpg` — tiru: close-up diagram unit luar berbingkai putih membulat, pipa oranye bercahaya dengan titik mengalir, partikel melayang, dinding arsir di kiri, dan kata kunci dengan kotak seleksi biru berpegangan bulat.
- `asli/contoh-3.jpg` — tiru: kartu perbandingan di atas diagram yang diredupkan; kartu aktif terang (judul kapital, gambar ikon, sub-label), kartu lain pudar; kata yang sedang masuk masih buram.
- `asli/contoh-4.jpg` — tiru: sisipan 3D makro putih bersih dengan depth of field dangkal, ikon analogi kuning kecil melayang di atas komponen, caption kata per kata.
- `asli/contoh-5.jpg` — tiru: makro 3D kondisi masalah (kotoran/kerusakan diperbesar), angka suhu/ukuran besar biru es + sub-label di kiri bawah, catatan kaki "Ilustrasi · …".
- `asli/contoh-6.jpg` — tiru: adegan pembuka/penutup yang tenang (benda di dinding, jendela malam berbulan dan siluet kota), caption kata pertama sendirian di atas.
