# Gaya 171 — Takjub (Fakta Sains)

Ringkas: Explainer vertikal ±30–40 detik yang membongkar SATU fakta alam yang terdengar mustahil. Dunianya ilustrasi vektor datar bergradien yang bercahaya lembut, kamera virtual yang mendorong masuk sampai ke tingkat mikro, caption yang muncul kata per kata di pita gelap tengah-bawah dengan kotak sorotan biru seperti seleksi di aplikasi desain, chip pil kecil penanda fase, penampang tembus (x-ray) untuk mekanisme, penghitung angka yang naik dengan bar pembanding, lalu rekap langkah bernomor sebelum punchline. Narasi santai bernada takjub, tanpa presenter.

Cocok untuk: fakta hewan dan tumbuhan yang mengejutkan (kekuatan, kecepatan, suhu, racun, umur), fisika/kimia sehari-hari yang bisa diperbesar (petir, gelembung, es, api), tubuh manusia (jantung, sel, saraf), dan apa saja yang punya satu angka ekstrem plus mekanisme 3–5 langkah. Tidak cocok: berita duka/bencana, politik, opini, cerita bertokoh dengan dialog, produk jualan, topik tanpa angka atau mekanisme yang bisa digambar.

## Palet
Warna UI ini TETAP di semua topik (inilah tanda tangan gayanya):
- Pita caption `#16252B` α .88; kata aktif `#FFFFFF`; kata yang sudah lewat `#9FA7AB`
- Kotak sorotan: isi `#1B2848` α .85, garis + titik pegangan `#4F86EA`
- Chip pil: isi `#0E1A20` α .55, garis `#8A969B` α .6, teks putih; varian kuning: garis + teks `#E9D27C`
- Anotasi (garis ukur, "?"): kuning `#EBDD72` + glow
- Bar angka: gradien `#5FF0F0` → `#F5D04A` → `#F5A030`, track `#FFFFFF` α .12; label acuan emas pudar `#C8A764`; glow angka oranye `#FF8A2A`
- Tracker langkah: teal `#4DB5BE` (isi lingkaran `#12343A`), langkah terakhir kuning zaitun `#D8C060`
- Flash dan starburst putih `#FFFFFF` dengan pinggiran hangat `#FFE6B0`

Dunia bawaan "Bawah air" (dari sumber):
- Latar atas → bawah `#2A7C8C` → `#1D5566`, sinar diagonal `#4FC0CC` (`screen` α .15–.25)
- Siluet jauh `#1A4553`; elemen latar beraksen merah muda `#E04F86` dan peach `#F2B36E`
- Lantai/dasar `#86CBBF` dengan garis ombak tipis `#A9DCD3`
- Zona bawah (72–100 %) `#13303A` → `#2A5A66`, beberapa gelembung kecil
- Subjek hangat: badan `#F2552C`, sorot `#FF9A55`, garis luar `#5C1D16`, ujung terang `#FBE3C4`
- Penampang x-ray: isi maroon `#3A1414`, serat `#F07AA0`, sendi krem `#FBE3C4`
- Adegan "di dalam": hampir hitam `#0A0809` dengan radial maroon `#3A1515`; partikel `#62D6F2`; adegan mikro abu-hijau `#4A5A55` (perkiraan)
- Panel pembanding panas: `#E8572A` → `#F7A03A`, bola `#FFE53B`

Menyesuaikan ke subjek lain: pilih SATU hue latar gelap-menengah sesuai habitat, buat subjek berwarna jenuh yang berlawanan (komplementer) dengan latar, beri 2 aksen untuk elemen latar, dan jangan ubah warna UI di atas.
- Hutan/serangga: latar `#2E6B4F` → `#1F4A3A`, siluet `#163528`, aksen `#D9A441` + `#9BD36A`, lantai `#6E8F4E`, subjek oranye/merah
- Dalam tubuh: latar `#6B1E34` → `#3A1020`, siluet `#2A0C16`, aksen `#FF8FA3` + `#FFD3B0`, dinding jaringan `#A8405A`, subjek cyan `#6FD3F0`
- Langit/angkasa/cuaca: latar `#2B3F7A` → `#121B3A`, siluet `#0C1430`, aksen `#8A7CFF` + `#FFC857`, subjek oranye `#FF7A3D`
- Darat kering/batu/gunung: latar `#7A3A22` → `#3A1C14`, siluet `#2A140E`, aksen `#E0A458` + `#C9733A`, subjek toska `#3FB6C9`
- Rumah/dapur: latar `#4E6E7E` → `#2F4858`, siluet `#22333E`, aksen `#F2C94C` + `#E07A5F`, subjek sesuai benda
Panel pembanding memakai warna "dunia acuan" (panas = oranye-kuning, dingin = biru-putih `#BFE6FF`/`#2B6CB0`, tinggi = langit, berat = abu baja `#6B7A88`).

## Tipografi
Pengganti font neo-grotesk sumber: `"Segoe UI"` untuk semua teks, `"Segoe UI Black"` (cadangan `"Arial Black"`) untuk judul dan angka besar. Ukuran di kanvas 1080x1920 (sumber 720x1280 ×1,5):
- Caption narasi: 60 px, huruf biasa sesuai ucapan dengan tanda baca; kata lewat 400, kata aktif 600, kata berkotak 700; halo lembut (`shadowBlur` 12, putih α .18). Lebar baris maks 780 px, spasi kata ±16 px.
- Judul nama subjek: 112 px KAPITAL `"Segoe UI Black"` putih, glow putih (`shadowBlur` 30, α .55), pusat y 260, lebar maks 900.
- Subjudul: 32 px `"Segoe UI"` 600 putih α .85, pusat y 355, pola "nama lain · nama ilmiah/golongan".
- Chip: 24 px `"Segoe UI"` 800 KAPITAL, jarak huruf 1,5 px; pil tinggi 46 px, padding kiri-kanan 26 px.
- Angka acuan (panel pembanding): label 34 px 700 KAPITAL di y 922, angka 128 px `"Segoe UI Black"` putih di y 1008.
- Penghitung klimaks: 132 px `"Segoe UI Black"` putih + glow oranye `#FF8A2A` (`shadowBlur` 36), pusat y 980; pemisah ribuan titik ("2.500"), satuan dengan spasi ("°C", "km/jam", "kali"). Gambar tiap digit di slot selebar "0" supaya angka tidak goyang saat naik.
- Label bar acuan: 30 px 600 `#C8A764`, rata kanan di bawah bar, y 1133.
- Tracker: angka di lingkaran 34 px 800, label di bawah 22 px 800 KAPITAL putih (maks 2 baris, 1–2 kata).
- Anotasi: label ukuran 30 px 700 kuning; "?" 130 px `"Segoe UI Black"` kuning ber-glow.
- KAPITAL hanya untuk judul, chip, dan label kecil; caption narasi tidak pernah kapital semua.

## Gerak & kamera
Gaya gambar:
- Vektor datar dengan gradien lembut. Garis luar gelap 3 px HANYA pada subjek dan benda penting; latar tanpa garis. Sorot terang di sisi atas subjek, mata hitam dengan titik putih.
- 6 lapis: latar gradien + sinar → siluet jauh (paralaks .3) → elemen latar beraksen (.6) → lantai bergaris (1) → subjek + efek (1) → partikel depan (1,2). Saat close-up, lapis belakang diblur 6–10 px (`ctx.filter='blur()'`) sebagai kedalaman ruang.
- Benda bercahaya (jet, gelembung, bola panas, angka) diberi glow: gambar ulang dengan `globalCompositeOperation='lighter'` + `shadowBlur` 24–40.
- Penampang x-ray: siluet subjek yang sama dipakai sebagai `clip`, diisi maroon, lalu serat otot/urat digambar sebagai kipas garis 3 px, sendi bulat krem. Masuk dengan crossfade 0,15 dtk dari tampilan biasa.

Kamera virtual (angka dari sumber; easing = saran karena tidak terbaca dari frame):
- Push-in pembuka: subjek sudah di layar di frame 0; skala 1 → 1,25 dalam ±1 dtk, easeOutCubic, lalu merayap pelan.
- Geser ke panel pembanding (±4 dtk): tilt naik 0,5 dtk dengan blur gerak vertikal, mendarat di komposisi atas–bawah.
- Zoom cepat ke bagian kunci: 0,4 dtk, skala ×2,2, easeInOutCubic, blur gerak berat (`motionBlur` 10–12 sampel).
- Zoom mikro: 1,3 dtk, skala ×1 → ×8 (eksponensial), 40–60 garis kecepatan radial putih 2 px α .5, warna adegan bergeser ke abu-hijau pudar; benda kecil membesar jadi cincin/bulatan raksasa tembus pandang.
- Whip pan: 0,2 dtk horizontal, blur 14 sampel, easeInOutCubic.
- Zoom out penutup: 0,8 dtk dari close-up ke framing yang mirip pembuka, easeInOutCubic.
- Kamera tidak pernah benar-benar diam (saran): rayap 1–2 %/dtk, partikel naik 20–40 px/dtk, sinar berdenyut α ±.05, subjek "bernapas" skala ±1 % (0,5 Hz), antena/sirip/daun bergoyang.

Efek dampak (tepat pada kata dampak, bersamaan dengan kotak sorotannya):
- Flash: lapisan putih α .9 selama 1–2 frame, meluruh 0,3 dtk + bloom, guncang 6 px 0,2 dtk; lalu 3 cincin konsentris mengembang 0,5 dtk (tebal 4 → 1 px, α .8 → 0) dan riak samar di latar.
- Starburst: 12–16 sinar `lighter` sepanjang 500–900 px dari benda klimaks, berputar pelan, menyusut dalam 0,8 dtk.
- Benda klimaks berubah warna sambil angka naik: partikel cyan `#62D6F2` → kuning `#FFD84A` → bola putih berpinggir merah muda `#FF9EC0`; Ø ±380 px menyusut ke ±190 px.
- Penghitung: 0 → nilai akhir dalam ±2 dtk, easeOutCubic (cepat di awal, melambat di ujung), bar mengisi sejalan dan berhenti SEBELUM garis putus-putus nilai acuan.
- Hasil yang membesar (gelembung, bengkak, nyala): tumbuh ±1,9 dtk easeOutQuad.
- Penutup: bagian kunci subjek menyala kuning `#FFD84A`, 1–2 cincin pulsa Ø 120 → 260 px α .6 → 0, lalu fade ke hitam 0,4 dtk terakhir.

## Tempo & struktur
Terukur di sumber: 33,9 dtk, 4 cut keras / 5 shot (6,0 · 8,1 · 6,4 · 10,5 · 3,0 dtk), rata-rata 6,8 dtk per shot, 7 cut per menit. Shot panjang, tetapi di dalam shot selalu ada peristiwa baru tiap 1–3 dtk; halaman caption ganti tiap 0,7–2,5 dtk. Narasi ±75–80 kata (±2,3 kata/dtk), mulai ≤ 0,3 dtk. Taruh cut di jeda antarkalimat (0,5–0,9 dtk); satu cut boleh di tengah kalimat tepat pada kata "di dalam" saat masuk ke dunia mikro. Selain cut: flash, whip pan, atau zoom cepat. Tempo tenang di hook, paling padat di 14–27 dtk, melambat di rekap.

Kerangka 34 dtk (video 40–60 dtk: tambah 1–2 langkah mekanisme masing-masing 4–6 dtk, tetap satu cut tiap 6–10 dtk):
- 0–6 dtk, hook (shot 1): push-in ke subjek yang tampak kecil/biasa, garis ukur kuning + label ukuran, "?" kuning di atas kepala; ±4 dtk tilt ke panel pembanding dengan angka acuan besar. Narasi: pertanyaan lisan yang mengadu ukuran kecil dengan angka ekstrem. Cut di jeda.
- 6–9,4 dtk, nama subjek (shot 2): profil samping utuh, judul KAPITAL ber-glow + subjudul.
- 9,4–14,1 dtk, mekanisme: zoom cepat ke bagian kunci, x-ray, chip fase muncul, efek keluar (semburan/aliran/sinyal), hasilnya membesar. Cut di jeda.
- 14,1–18,6 dtk, akibat (shot 3): shot lebar subjek–efek–korban/benda lain, flash + cincin di kata dampak, chip berganti, akibat terlihat (korban terbalik bermata X, benda retak, dsb.).
- 18,6–27 dtk, klimaks angka: kata penanda ("Nah,") sendirian di satu halaman, zoom mikro 1,3 dtk + chip, cut ±20,5 dtk ke latar hampir hitam (shot 4), benda klimaks bercahaya di tengah, penghitung + bar pembanding, starburst di kata cahaya/ledakan, chip berganti ke istilah ilmiahnya (varian kuning).
- 27–31 dtk, rekap: whip pan kembali ke subjek, x-ray lagi, tracker 3–5 langkah menyala bergiliran (±0,6 dtk per langkah, langkah terakhir kuning), chip kuning berisi satu fakta kecil (durasi/jarak).
- 31–34 dtk, punchline (shot 5): close-up subjek normal → zoom out ke framing pembuka, bagian kunci menyala + cincin pulsa, fade ke hitam. Tanpa kartu akhir.

## Caption & teks layar
Peta tinggi (y di kanvas 1920):
- 0–190: langit/air dan sinar · 250–300: chip atau judul (pusat ±270) · 384–1114: subjek dan aksinya · 920–1135: grafik data tepat di atas caption (angka, bar, tracker) · 1152–1382: pita gelap + caption · 1382–1920: lanjutan dunia yang diredam, kosong untuk UI platform. Tidak ada teks di bawah y 1420.
- Pengecualian sekali pakai: panel pembanding boleh memakai 0–1382 untuk dunia acuan dan 1382–1920 untuk panel kecil subjek; zoom mikro boleh menutupi seluruh layar dengan garis kecepatan.

Pita caption:
- Persegi `#16252B` α .88 dari y 1170 sampai 1365 dengan tepi lembut 40 px di atas dan bawah (gradien ke transparan). Ada di semua adegan; boleh ditiadakan di panel pembanding.

Caption per kata (karaoke tanpa warna):
- Halaman 1–5 kata, 1–3 baris, rata tengah. Baris 1 pusat y 1210, baris 2 y 1295, baris 3 y 1380 (jarang).
- Tata letak halaman sudah final sejak kata pertama: kata yang belum diucapkan tidak digambar, tetapi tempatnya sudah dihitung (kata pertama boleh tampak di kiri tengah).
- Kata baru fade-in di tempatnya dalam 4 frame (tanpa geser, tanpa skala). Kata aktif putih 600; 3 frame setelah kata berikutnya muncul, kata itu berubah abu-abu `#9FA7AB` 400.
- Halaman keluar: semua kata redup serentak dalam 3 frame, lalu kosong 0,1–0,3 dtk. Halaman baru di setiap cut, koma panjang, atau titik.
- Angka diucapkan dan ditulis sebagai kata di caption ("dua ribu lima ratus"), sedangkan grafik menampilkan digit.

Kotak sorotan bergaya seleksi:
- Satu kotak per kata: lebar kata + 12 px kiri-kanan, tinggi 68 px berpusat di baris. Isi `#1B2848` α .85, garis `#4F86EA` 2,5 px, titik pegangan bulat Ø 8 px `#4F86EA` di keempat sudut. Kata di dalamnya putih 700.
- Muncul 3 frame setelah katanya, bertahan sampai halaman berganti. Kata berdampingan masing-masing berkotak dan saling bersentuhan.
- 0–3 kotak per halaman, hanya nama, angka, dan kata dampak; tidak pernah kata fungsi ("itu", "yang", "di", "dan"). Kalimat penutup tanpa kotak.

Chip pil konteks:
- Pusat x 540, y ±270, muncul mulai beat mekanisme. Satu chip per fase, isi 1–3 kata KAPITAL (nama fase, istilah ilmiah, atau durasi). Ganti teks dengan crossfade 0,15 dtk.
- Varian kuning untuk istilah puncak dan fakta waktu.

Grafik data:
- Bar pembanding: lebar 855 px, tinggi 32 px, sudut bulat 16, pusat y 1070. Penanda acuan berupa garis vertikal putus-putus putih 2 px di posisi nilai acuan; label acuan di bawahnya.
- Tracker: 3–5 lingkaran Ø 81 px di y 1008, jarak rata di x 150–930, dihubungkan garis putus-putus 3 px; label di y 1065–1130. Langkah aktif: glow teal + skala 1,15.

Lain-lain:
- Nama akun dari data/brand.json kalau diisi: kecil 24 px putih α .6 di kanan atas (y ±150), jauh dari pita caption. Tanpa logo besar, tanpa kartu akhir.

## Suara
- Speko gaya **semangat** (antusias tapi jelas, seperti teman yang baru tahu fakta keren): bahasa lisan ("nggak", "Nah,", "ternyata"), jeda kecil sebelum angka, sedikit naik di kata puncak. Satu suara, tanpa presenter.
- Musik studio: pad/arpeggio sains yang lembut dan penasaran (90–110 BPM), sekitar −18 dB, turun 6 dB di bawah suara, mengecil bersama fade akhir.
- SFX (dugaan dari sumber, satu bunyi per momen): `synth whoosh short` di zoom cepat dan whip pan, `synth whoosh medium` di zoom mikro, `synth thud` + dentum pendek di setiap flash, `synth pop` saat chip/kotak/anotasi muncul (jangan di setiap kotak), `synth tick` beruntun saat penghitung naik, riser pendek 1 dtk sebelum klimaks.
- Ambil waktu per kata dari suara untuk menyinkronkan caption, kotak, flash, dan cut.

## Wajib
- Satu fakta, satu angka ekstrem, satu pembanding yang akrab (matahari, gajah, mobil, Monas, dsb.); angka acuan ditunjukkan di hook dan dipakai lagi sebagai penanda bar di klimaks.
- Subjek sudah bergerak di frame 0, kata pertama ≤ 0,3 dtk, tanpa kartu judul.
- Caption per kata di pita gelap y 1152–1382 di semua adegan, dengan kotak sorotan biru pada kata kunci.
- Mekanisme dijelaskan di dalam gambar: zoom ke bagian kunci + penampang x-ray + chip fase.
- Flash/starburst jatuh tepat di kata dampak, bersamaan dengan kotak kata itu.
- Rekap tracker langkah bernomor sebelum punchline; penutup shot lebar mirip pembuka lalu fade ke hitam.
- Angka dan istilah ilmiah harus benar dan bisa dipertanggungjawabkan; kalau angkanya kisaran, pakai "±" atau "hingga".
- Semua visual digambar di kanvas (vektor + glow); zona y 1382–1920 tetap kosong teks.

## Jangan
- Jangan foto, footage, wajah orang sungguhan, atau presenter; jangan gambar AI.
- Jangan menampilkan kalimat caption utuh sekaligus, jangan caption kapital semua, jangan lebih dari 3 baris per halaman.
- Jangan kotak sorotan pada kata fungsi, dan jangan lebih dari 3 kotak per halaman.
- Jangan rentetan hard cut cepat: maks ±1 cut per 6 dtk, shot terpendek ±3 dtk.
- Jangan mengarang angka atau membulatkan sampai menyesatkan; jangan pembanding yang salah skala.
- Jangan garis luar pada latar; jangan lebih dari 2 aksen warna latar per adegan.
- Jangan kartu akhir, logo besar, atau CTA tertulis.
- Jangan memakai topik, subjek, label, atau kalimat dari video sumber (udang bawah laut dan angkanya) sebagai video jadi.

## Contoh frame
- `asli/contoh-1.jpg` — tiru: dunia vektor berlapis (sinar diagonal, siluet jauh, dua warna karang, lantai pucat bergaris), subjek hangat bergaris gelap di tengah, garis ukur kuning + "?" bercahaya, pita gelap caption dengan kata lewat abu-abu dan zona bawah yang diredam.
- `asli/contoh-2.jpg` — tiru: komposisi terbelah panel pembanding: dunia acuan panas di atas dengan label kapital kecil + angka raksasa putih, subjek mini di panel bawah. Satu-satunya saat zona bawah berisi gambar.
- `asli/contoh-3.jpg` — tiru: close-up penampang x-ray (isi maroon, serat merah muda berbentuk kipas, sendi krem) dengan semburan putih bercahaya; latar diblur; caption kata aktif putih vs kata lewat abu-abu.
- `asli/contoh-4.jpg` — tiru: momen dampak: bola cahaya putih + bloom di titik kejadian, kotak sorotan biru dengan titik pegangan di sudut pada kata dampak di baris kedua.
- `asli/contoh-5.jpg` — tiru: adegan "di dalam" berlatar hampir hitam, chip pil di atas, bola putih bercahaya, penghitung raksasa ber-glow oranye, bar gradien cyan → oranye yang berhenti sebelum garis putus-putus acuan, label acuan emas pudar.
- `asli/contoh-6.jpg` — tiru: rekap dengan chip kuning di atas, x-ray subjek, tracker 5 lingkaran bernomor bergaris putus-putus (langkah terakhir kuning), dan dua kata berkotak yang saling bersentuhan.

Bedah lengkap: `asli/gaya.md` (baca seluruhnya bila perlu detail)
