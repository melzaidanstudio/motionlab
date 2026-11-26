# Gaya 14 — Dongeng Sejarah

Ringkas: Sejarah sebuah benda atau tempat dituturkan seperti orang tua bercerita sebelum tidur, tetapi semua isinya fakta, dibagi 3-4 bab berurutan waktu. Masa lampau tampil seperti halaman buku tua (sepia, serat kertas, pinggir gelap), dan begitu cerita sampai ke masa kini warnanya pulih penuh.

Cocok untuk: asal-usul benda/tempat dengan urutan waktu jelas dan ada "belokan" (kapal pinisi, candi, rel kereta lama, mercusuar, subak, jembatan/gedung tua); legenda yang terikat tempat nyata (gunung, danau, batu) dengan alur legenda → fakta. Tidak cocok: tips, "kenapa X begini" yang jawabannya sains murni, biografi tokoh (butuh wajah), konsep abstrak.

## Palet
Pilih satu set objek + waktu hari:
- **Set A fajar laut** (kapal, pelabuhan): langit `#203556 → #EDB58C`, kabut `#B9A3A0`, kayu `#3A2418`, lak merah `#A3291C`, layar `#93402A`, aksen `#FFC27A`
- **Set B batu senja** (candi, benteng): batu `#D9C3A0`, bayangan `#5E4330`, langit `#8DB4D6 → #F2A66B`, rumput `#4E6B34`, aksen `#F0B35A`
- **Set C malam biru** (kota, menara, kapal malam): navy `#0A1424`, es `#CFE6F2`, lampu `#FFC86B`, logam `#8C6A4A`, aksen dingin `#7FE3FF`
- **Set D kabut gunung** (subak, candi gunung): granit `#9C9A92`, hijau `#4E7A3A`, awan `#E8EEF2`, langit `#5E8FC8`, aksen `#FFD08A`
Lapis "buku tua" untuk masa lampau: sepia (filter canvas `sepia(.85) saturate(.7)`), serat kertas krem `#E8D9B8` mode `multiply` α .25, pinggir halaman gelap `#2A1D12` (vinyet). Aksen "sinar-x" selalu dingin `#9FE8FF` supaya menonjol di atas sepia.

## Tipografi
- Kartu bab (OPSIONAL, default tidak tampil; hanya kalau diminta): `"Palatino Linotype"`/`"Georgia"`, nomor "BAB I" 34 px KAPITAL spasi sangat lebar, garis ornamen tipis, judul bab (tahun atau 2-3 kata) 112 px, anak judul italic 46 px; warna krem `#F3E6CC`.
- Judul tahun/nama objek (bila dipakai): serif 220-250 px untuk tahun, 90-110 px untuk nama; spasi huruf merapat .16em → .07em saat masuk, per kata dari blur ke tajam.
- Subtitle: 58-64 px, `"Segoe UI"` 800, huruf biasa, tanpa kotak.
- Label: 56-64 px serif, titik bercahaya + garis siku.
- Kontras dari bayangan teks berlapis + selubung radial gelap lokal, tanpa kotak/pil.

## Gerak & kamera
Objek aslinya 3D; di motlab dibangun sebagai ilustrasi berlapis 2,5D:
- Objek utama (kapal, candi, gunung) digambar dari banyak bagian berulang yang bisa dihitung (papan, jendela, tali, anak tangga, bata) dengan Path2D, satu sisi jelas lebih gelap (cahaya matahari rendah dari satu arah), noda usia, variasi warna per elemen. Sudut 3/4 agak tinggi, bukan lurus dari samping.
- Kedalaman: langit bergradasi → siluet jauh dimakan kabut → kabut di belakang objek → objek → lapisan depan bergerak (ombak, rumput, kabut). Paralaks per lapisan.
- Satu adegan panjang. Tiap bab punya gerak kamera berbeda yang dimulai saat dip gelap: bab I crane reveal (naik + mundur sampai objek utuh), bab II time-lapse/orbit palsu (matahari bergeser, bayangan berputar, kabut/abu menebal), bab III dolly masuk + "sinar-x", bab IV crane mundur dengan cahaya emas.
- Pembuka: kamera rendah dekat air/tanah dengan lapisan depan bergerak, objek muncul dari kabut. Frame pertama langsung gambar (tanpa fade dari hitam).
- **Sinar-x** di 2D: kulit objek memudar (α 1 → .28), garis tepi luar menyala `#9FE8FF` mode `lighter`, bagian dalam (sekat, rangka, lapisan batu) bercahaya berurutan.
- Pergantian bab = dip gelap singkat seperti membalik halaman (0,3-0,5 dtk); dunia boleh "melompat" waktu di balik dip (setengah jadi → jadi, bersih → tertimbun). Pergantian lampau → kini: sepia memudar 0,8 dtk ke warna penuh.
- Pasca: bloom murah pada cahaya, split-tone (bayangan teal, sorot hangat), tilt-shift ringan, vinyet .45, butiran .06.
- Dunia selalu hidup: bendera/layar berkibar, kabut bergulung, burung, kapal mengangguk; tiap ±2 dtk ada perubahan terlihat. Easing easeInOut, segmen kamera ≥ 2,5 dtk.

## Tempo & struktur
Durasi 45-60 dtk, 110-140 kata, tempo pelan dengan jeda panjang (±0,4 dtk, akhir bab 0,6).
- 0-2,5 dtk: kalimat pembuka brand lalu langsung "Dulu sekali, [tahun], di [tempat]..." di atas kamera rendah. Tanpa tulisan hook.
- Bab I (±2,5-14 dtk, lampau/sepia): dunia awal, siapa, di mana, mulai membangun/berlayar. Crane reveal.
- Bab II (±14-28 dtk, lampau): masalah/rintangan (ditinggal, rusak, bencana). Time-lapse.
- Bab III (±28-42 dtk): usaha/penemuan/pemugaran, sinar-x menunjukkan rahasia teknik.
- Bab IV (±42-58 dtk, kini/warna penuh): apa yang tersisa sampai hari ini; satu kalimat penutup ala akhir dongeng yang mengikat masa lalu dan sekarang. Crane mundur, dip ke gelap.
- Penanda waktu diucapkan di awal tiap bab: "Dulu sekali...", "Bertahun-tahun kemudian...", "Lalu suatu hari...", "Sampai akhirnya...", "Dan sekarang...".
- Mode cerita rakyat: bab awal = legenda ("Konon...", "Menurut cerita rakyat [daerah]..."), bab terakhir = fakta ilmiah ("Tapi ternyata...").

## Caption & teks layar
- Subtitle tanpa kotak, dekat kaki objek, pusat y ±1450-1500 px, maks 4 kata per baris, satu baris.
- Karaoke: kata aktif krem putih, kata kunci (tahun, tempat, angka) warna aksen set (default `#FFC27A`), kata berikut redup 40 %.
- Label: satu per momen, muncul pada kata kuncinya, tampil ±2,5 dtk, menunjuk bagian objek yang tidak tertutup.
- Sumber kecil di atas (y ±260). Nama akun dari data/brand.json kalau diisi, kecil di pojok.
- Manusia/tokoh legenda hanya siluet kecil jauh atau bayangan, tanpa wajah.

## Suara
- Speko: gaya **tenang** (pendongeng hangat sebelum tidur: pelan, lembut tapi jelas, jeda panjang sebelum penanda waktu, sedikit berbisik di belokan cerita).
- Musik: ambient pelan disintesis lokal (pad hangat + nada kotak musik/harpa jarang), rendah sekitar -22 dB.
- SFX maks 5: whoosh short sangat tipis saat tiap dip ganti bab (bunyi "halaman berganti"), satu pop/tick lembut saat sinar-x menyala. "Air bed" pelan untuk angin/laut.

## Wajib
- 3-4 bab berurutan waktu, tidak loncat mundur, ada belokan cerita; penanda waktu diucapkan.
- Bab lampau sepia buku tua, bab kini warna penuh; pergantian tanpa kilat putih.
- Kalimat bercerita dengan kata kerja kejadian (mengangkut, tertimbun, ditemukan), bukan pola "Kenapa...? Karena..." berulang.
- Tahun yang tidak pasti diucapkan "sekitar"/"abad ke-..."; semua fakta bersumber.
- Legenda selalu berbingkai "konon/menurut cerita", satu versi tercatat (sebut daerahnya), dipisah dari fakta.

## Jangan
- Jangan tokoh, nama, dialog, atau perasaan karangan dalam mode sejarah ("raja sedih").
- Jangan menambah adegan/tokoh di luar versi legenda yang tercatat; jangan mengejek legenda.
- Jangan wajah close-up atau sosok suci; jangan objek seperti mainan (beri detail skala nyata).
- Jangan tulisan hook atau kartu bab bila tidak diminta.
- Jangan ajakan follow lisan kecuali diminta.

## Contoh frame
- `asli/contoh-1.jpg` — tiru: kapal kayu besar dari sudut rendah dengan papan lambung dan pagar yang bisa dihitung, layar bergaris, ombak bergerak di depan, seluruh gambar sepia dengan pinggir gelap seperti halaman tua; kartu bab serif berjarak lebar di atas (hanya bila diminta); subtitle sans tebal tanpa kotak dengan tahun berwarna aksen.
