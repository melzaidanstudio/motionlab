# Gaya 39 — Undangan Elegan

Ringkas: Undangan digital premium: kartu kertas katun bertepi sobek halus (deckle) di atas linen gelap, ornamen bunga yang menggambar dirinya (garis tinta tumbuh dulu, lalu cat air lembut mengisi sedikit meleset dari garis), dan emas foil dengan pita kilau yang menyapu. Dibuka dengan amplop: segel lilin retak, tutup amplop berputar terbuka, kartu naik keluar lalu membesar memenuhi layar; sesudah itu kamera meluncur pelan menyusuri kartu panjang, bagian demi bagian. Tanpa tokoh; pemerannya benda mewah dan tipografi script + serif. Gerak selalu lambat dan ber-easing.

Cocok untuk: undangan pernikahan, aqiqah, khitanan, tasyakuran, ulang tahun, gala/peluncuran perusahaan; vendor undangan digital dan EO yang memamerkan contoh karya. Tidak cocok: promo obral, edukasi, cerita bertokoh, topik ramai/cepat.

## Palet
Tiga palet siap pakai (pilih satu per video):
- **sageEmas**: linen `#46523F` (dalam `#262E24`), kertas `#F8F4EA` (bayang `#E8E0CE`), tinta `#34402F` (lembut `#66725F`), garis ornamen `#4E5E48`, daun `#93AA8B`/`#5D7A59`, bunga `#EED6C4`/`#D2A48A`, air `#A6BDB6`, amplop `#C7D1BA` (bayang `#A9B69B`), pelapis `#EDE5D2`, lilin `#7B2F31` (dalam `#4A1719`), emas `#7E5F24 · #C49F52 · #F4E3A8 · #B08637 · #6E521D`, kilau `#FFFBE6`, kelopak `#F3E7D3`, `#EAD3C2`, `#DCE5D2`.
- **mawarDebu**: linen `#7A5558` (dalam `#3E2729`), kertas `#FCF6F2`, tinta `#5B3B3E`, garis `#7E5558`, daun `#A9B59E`/`#73846B`, bunga `#E9BDB5`/`#C98C86`, amplop `#E6C8C2`, lilin `#8E3A46`, rose gold `#84543F · #CF9C84 · #F8DECF · #B67C66 · #6E4232`, kilau `#FFF4EC`, kelopak `#EFC9C2`, `#F6DCD6`, `#E2B0A9`.
- **navyEmas**: linen `#1B2846` (dalam `#0B1224`), kertas `#F7F3EA`, tinta `#1E2A47`, garis `#2C3D60`, daun `#8AA0B5`/`#41597A`, bunga `#F4ECDD`/`#CDB78C`, amplop `#243461`, lilin `#B08A3E`, emas `#7E5F24 · #C9A455 · #F6E6AE · #B38A3A · #6B501C`, kilau `#FFFBE6`.
- Emas hanya untuk nama, tanggal, monogram, dan garis foil. Tidak ada hitam pekat di kartu, tidak ada neon.

## Tipografi
Satu set font per video (semua Google Fonts OFL):
- **klasik** (pernikahan formal): Pinyon Script (nama) + Cormorant Garamond (kalimat) + Cinzel (label kapital).
- **modern** (ulang tahun, acara kantor): Great Vibes + Playfair Display + Jost (skala script 1,05).
- **lembut** (aqiqah, khitanan, tasyakuran): Parisienne + Cormorant Garamond + Marcellus (skala script 0,92).
- Ukuran: nama 130-190 px (foil), angka tanggal 270 px serif 500, kalimat 44-66 px (italic untuk sapaan), label kapital 32-44 px spasi huruf 0,14-0,5 em warna tinta lembut.
- Angka selalu `font-variant-numeric: lining-nums` (angka gaya lama Cormorant membuat "14" terbaca "I4").

## Gerak & kamera
- Amplop (960 × 640) masuk miring lalu menetap; segel lilin bergoyang; retak bergerigi tergambar; separuh atas segel ikut tutup amplop yang berputar 180° (sisi dalam memperlihatkan kertas pelapis bertitik); kartu naik keluar lalu membesar memenuhi layar sementara amplop jatuh keluar bawah. Kamera mendorong pelan 2 % selama fase amplop.
- Kartu panjang (lebar 940, x 70) dibagi bagian berjarak ±1500 px, isi tiap blok ±900 px. Pindah bagian = gulir kartu dengan easeInOutCubic ±1 dtk (30 frame); di tiap bagian kamera melayang 60-80 px. Blur gerak tipis maks 3 px hanya saat meluncur.
- Linen bergeser 25 % dari gulir kamera (paralaks jauh), anyaman halus + cahaya jendela miring + vinyet.
- `Botanical`: ranting tumbuh dari pangkal ke ujung ±1,5 dtk (44 frame), daun dan bunga tergambar berurutan sepanjang batang, lalu cat air mekar sedikit meleset dari garis; daun terus bergoyang halus. Ranting bagian berikut mulai tumbuh sebelum kamera tiba.
- `Reveal`: teks naik 24 px, buram 6 px → tajam, tanpa pantul, berurutan 6-8 frame. `WriteOn`: nama "ditulis" dengan topeng menyapu kiri → kanan 26-28 frame, lalu pita kilau (`glint`, sapuan 40 frame, ulang tiap 150) + bintang kilau.
- `Countdown`: detik berkurang tiap 30 frame, angka lama naik keluar dan baru naik masuk, kotak yang berubah berdenyut; 00 → 59 ikut mengganti menit.
- `MiniMap`: jalan tergambar, pohon muncul, rute emas putus-putus tumbuh, pin emas jatuh memantul dengan riak (satu-satunya pantulan).
- `Petals`: kelopak melayang di tiga kedalaman (belakang kartu, di atas kartu hanya di sepertiga kiri/kanan, depan buram).

## Tempo & struktur
- 35-60 dtk, ±12-14 beat 3-4 dtk. Satu kartu panjang; tiap bagian 2-3 beat.
- Hook ≤ 2 dtk: amplop sudah masuk di frame 0, segel bergoyang, label "SEBUAH UNDANGAN" + "untuk kamu" italic di atas; caption sudah tampil di frame 0.
- Urutan: amplop (segel retak → tutup terbuka → kartu keluar dan membesar) → nama dalam karangan bunga (ditulis foil) → sapaan/pengantar netral → tanggal besar (hari | angka | bulan tahun) + jam → hitung mundur → tempat + peta ilustrasi → penutup "Kami yang berbahagia" + nama keluarga + monogram foil.
- Tidak ada layar diam lebih dari 2 dtk; rehook tiap ±3 dtk (segel retak, kartu keluar, nama ditulis, tanggal, menit berganti, pin jatuh, monogram).

## Caption & teks layar
- Teks kartu (nama, tanggal, tempat) adalah isi utama; caption narasi dari `transcript.json` tampil di bawahnya: serif set terpilih (Cormorant Garamond/Playfair) italic 500, 46 px, rata tengah, satu baris 2-6 kata (maks ±38 huruf), di atas garis foil tipis 120 × 2 px. Frasa baru = `Reveal` kecil (naik 12 px, buram 4 px → tajam, 8 frame). Frame 0: frasa pertama sudah tampil.
- Warna caption: kertas (`#F8F4EA` / `#FCF6F2` / `#F7F3EA`) dengan bayangan lembut gelap saat di atas linen (fase amplop); tinta palet saat di atas kartu.
- Posisi: pusat caption y ±1450. Amplop diletakkan y 700-1340 (lebih tinggi dari aslinya) dan isi tiap bagian kartu dipusatkan di y ±860 (blok y 410-1310), jadi caption tidak menabrak isi. Kelopak lapis tengah/depan tidak boleh lewat di depan caption.
- Zona aman studio: atas 180, bawah 1540, kiri 70, kanan 930.
- Nama vendor/akun dari data/brand.json kalau diisi: Cinzel 26 px tinta lembut di tepi bawah kartu penutup ("undangan oleh ...").

## Suara
- Speko: gaya **tenang** (hangat, pelan, anggun, jeda sebelum nama dan tanggal) untuk pernikahan/aqiqah/khitanan; **ceria** lembut untuk ulang tahun.
- Musik: piano lembut, harpa, atau string tipis, ±20 dB di bawah suara; tanpa ketukan keras.
- SFX halus (±8-12): kertas/amplop bergesek, "krek" segel lilin retak, tutup amplop berdesir, denting kilau kecil saat foil disapu, desir lembut tiap gulir bagian, tik lembut hitung mundur, "tuk" pin jatuh. Tidak ada efek keras.

## Wajib
- Tiap layar punya benda yang sedang bergerak (ornamen tumbuh, nama ditulis, detik berganti, pin jatuh).
- Tanpa potong keras: pindah bagian = gulir kartu ber-easing; tanpa pantulan keras kecuali pin peta.
- Hari dan tanggal cocok: cek dengan `new Date(Date.UTC(th, bln-1, tgl)).toLocaleDateString('id-ID', {weekday:'long', timeZone:'UTC'})` (contoh 14 Februari 2027 = Minggu).
- Nama, tempat, dan peta milik pemesan atau fiktif; peta digambar sendiri (blok kota, sungai cat air, taman, gedung bertiang).
- Hitung mundur dimulai dari selisih tanggal acara dengan rencana tanggal tayang (angka dari data, bukan dari jam komputer saat render).
- Teks terbaca di HP: label kapital ≥ 32 px, kalimat ≥ 44 px, isi di y 300-1500 layar.
- Kartu tidak mengintip di atas amplop di frame 0 (posisi kartu ikut gerak masuk amplop); teks pembuka memudar sebelum tutup amplop melewati 90°.
- Bunga cukup beda dari warna kertas; pita kilau memakai emas terang dengan inti `glint` sempit supaya tidak menghapus huruf.

## Jangan
- Jangan menulis kutipan kitab suci kata per kata; pakai sapaan netral kecuali pemesan memberi teks resminya sendiri.
- Jangan hitam pekat, neon, kilat, atau transisi cepat.
- Jangan emas untuk kalimat biasa; jangan kilau putih di atas kertas terang yang menghapus huruf.
- Jangan bagian kartu kosong separuh layar; jangan kelopak menutupi teks.
- Jangan meniru tampilan aplikasi peta; jangan foto dari internet.
- Jangan label di bawah 30 px.

## Membangun di motlab
- **Canvas 2D** (`#c` 1080×1920), tanpa three.js. Putaran tutup amplop 180° dipalsukan dengan skala-y `cos(sudut)` di garis engsel (sisi pelapis tampil saat cos < 0) + bayangan yang menipis.
- Port dari `asli/kode/undangan/`: `kit/theme.tsx` (tiga palet, `ORNAMENTS` mawar/melati/eukaliptus, `makeTheme`) dan `kit/motion.ts` (`prog`, `keyframes`, `glintPos`, `rnd` → PRNG berseed) apa adanya.
- `kit/Paper.tsx` → `Card` (butir katun + serat kapas dibuat sekali sebagai tile, tepi `deckle` = path tak rata, bingkai foil tipis ganda, bayangan dua lapis). `kit/Gold.tsx` → teks foil = `createLinearGradient` 5 warna emas + pita `glint` sempit yang bergerak, di-clip ke bentuk teks (`globalCompositeOperation = 'source-atop'` di canvas cadangan); `Sparkle` bintang empat sudut.
- `kit/Botanical.tsx` (`Botanical`, `SprigSpec`, susunan `wreath`, `corner`, `divider`): batang = kurva dengan panjang tergambar (`setLineDash`), daun/bunga per set ornamen, cat air = bentuk isi blur 4-8 px digeser 3-6 px dari garis, multiply α .7. `kit/Envelope.tsx` (`Envelope`, `WaxSeal` dengan retak bergerigi), `kit/Atmosphere.tsx` (`Linen`, `Petals`), `kit/Type.tsx` (`Reveal`, `WriteOn` topeng kiri → kanan, `Caps`, `Serif`, `FoilRule`), `kit/Countdown.tsx` (4 kotak), `kit/MiniMap.tsx`, `kit/Monogram.tsx` (cincin foil + inisial). `stories/rani-dimas.tsx` = contoh data `INV`, tata letak `SEC` (nama 0, tanggal 2450, hitung 3950, tempat 5480, tutup 7060), kamera `SCROLL_KEYS` (baca saja).
- Font: unduh hanya set yang dipakai, mis. klasik: `python "C:/Users/Zai/MotionLab/.claude/skills/motlab/scripts/get_font.py" get "Pinyon Script" "wght@400"`, `"Cormorant Garamond" "ital,wght@0,400;0,500;0,600;1,400;1,500"`, `"Cinzel" "wght@400..600"`; tunggu ketiganya di `window.ready`.
- Performa: jangan membuat satu kanvas kartu 940 × 8000 tiap frame; gambar hanya bagian yang terlihat (±2200 px di sekitar gulir). Tekstur linen, butir kertas, dan cat air tiap ranting yang sudah selesai di-cache ke canvas cadangan; blur cat air dan kelopak depan dibuat sekali (sprite), bukan `ctx.filter` per frame. Kelopak ±30-40 buah. Target `renderAt` < 40 ms.

## Contoh frame
- `asli/contoh-1.jpg` — tiru: linen hijau sage gelap dengan cahaya lembut; amplop sage pucat di tengah dengan tutup segitiga sudah terbalik ke atas memperlihatkan pelapis krem bertitik emas; ujung kartu katun bertepi sobek dengan ranting daun tinta mengintip dari dalam; segel lilin merah marun retak bergerigi di lipatan bawah; label kapital "SEBUAH UNDANGAN" dan script "untuk kamu" memudar di atas; beberapa kelopak kecil melayang.
