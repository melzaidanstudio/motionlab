# Gaya 49 — Lukisan Bak Truk

Ringkas: Lukisan tukang cat Indonesia yang hidup: bak truk kayu, papan nama warung, sisi gerobak, sandaran becak. Cat enamel rata dan jenuh, garis hitam tebal di semua bentuk, satu bayangan rata gelap di kanan-bawah, sapuan highlight terang di kiri-atas, huruf lukis tangan berbayang blok, bingkai pita kuning bermotif belah ketupat merah-hijau, pita garis merah-kuning-hijau, baut krom, dan bintik cat di seluruh permukaan. Tokoh maskot sadar dirinya lukisan: menampar bingkai, mengganti slogan, keluar dari lukisan. Dibangun di canvas 2D.

Cocok untuk: komedi jalanan dan humor sehari-hari (macet, parkir, ojek, warung, tetangga), papan nama warung/UMKM yang hidup, slogan, pantun, plesetan kata, maskot di kendaraan, promo usaha kecil bertokoh. Tidak cocok: horor atau drama sedih, explainer data/proses padat, banyak tokoh manusia realistis berdialog, interior berperspektif rumit.

## Palet
Hanya warna ini (pakai pasangan gelapnya untuk bayangan, jangan menambah hex baru di tokoh):
- Tinta `#141014` (semua outline, loreng, pupil, papan caption)
- Merah `#D7262E` / gelap `#9E1620` (syal, jengger, bayangan huruf, isi mulut)
- Kuning `#FFD21F` (pita bingkai, isi slogan, kuas, bintang)
- Hijau `#1E9E57` / gelap `#127040` (sawah, belah ketupat, dinding warung)
- Biru `#1F5FB8` (kabin truk, papan caption kedua)
- Krem `#FFF4DA` (perut, moncong, tulisan latin)
- Oranye `#F2861E`, highlight `#FFC27A`, bayangan `#C45E14` (macan)
- Kayu `#7A4A24`, garis papan `#5A3418`; krom `#D9DEE5`; pink `#FF7FA8`; kulit `#E0A574`
- Gradasi HANYA untuk: langit senja `#2B2A63` → `#E0654A` (55 %) → `#FFB45E`; krom `#FFFFFF` → `#D9DEE5` → `#8E96A3` → `#E9EDF2`; lampu rem radial `#FFE0D0` → `#FF3B2F` → `#7A0D10`; kap merah `#E23A3A` → `#8E1420`. Langit lain = pita datar bergaris (`BandSky`).

## Tipografi
- Lilita One: slogan papan (110–120 px), caption (76–88 px; teriak 128 px; bunyi 120 px), plat, kartu. Slogan dan caption selalu KAPITAL.
- Pacifico: baris latin miring kecil di bawah lukisan ("jalan bareng, rejeki bareng"), huruf kecil, 48–58 px, putar −2°, isi krem, bayangan `#9E1620`.
- Resep huruf lukis (`Letter`): bayangan blok tinta digeser (7 %, 9 % ukuran) dengan tepi 14 % ukuran; lalu isi + outline tinta 12 % ukuran; lalu garis kilau putih α .55 tebal 2,5 % ukuran, digeser (−2 %, −3 %). Semua huruf di DALAM lukisan pakai resep ini.

## Gerak & kamera
- Tokoh selalu hidup: ayun kepala `sin(f/9)*4` px, miring `sin(f/23)*2`°, ekor/syal bergoyang terus.
- Ganti pose dengan ramp 6–16 frame (0,2–0,5 dtk); aksi besar easeOutBack 1,5–2,2 (memantul).
- Kamera = satu transform di atas seluruh adegan: dorong pelan skala 1,00 → 1,07 per beat; mundur besar membuka adegan 1,0 → 0,6 dalam ±1 dtk; getar `[sin(f*3.3)*a, cos(f*2.7)*a*0.6]` dengan a 7–12 px hanya saat benturan/teriakan.
- Slogan berganti (`SwapLetter`): huruf lama copot satu per satu tiap 1,5 frame, naik 170 px sambil berputar ±50° dan pudar; huruf baru jatuh dari −160 px tiap 2 frame dengan easeOutBack 2,2. Tulisan latin dicat ulang (`ScriptWipe`): kuas kuning 28×100 px menyapu kiri → kanan, tulisan baru terbuka di belakangnya.
- Baut krom: titik kilau putih melintas `((f*14)%1400)-200`.
- Ganti adegan: cipratan cat (`PaintSplat`) memenuhi layar atau gerak kamera maju/mundur. Tidak ada potong keras.
- Jalan: perspektif satu titik hilang (cakrawala y 520, titik hilang x 540), benda dikecilkan `1/(1+z)`.

## Tempo & struktur
Video 35–60 dtk, beat 3–4 dtk (±12–14 beat). Satu tempat lukisan utama (bak truk atau papan warung) dipakai ulang; variasi dari slogan yang berganti, pose, benda yang keluar dari lukisan, dan jarak kamera.
- Beat 1 (0–2 dtk) hook: aksi di frame 0 (tokoh menampar bingkai, teriak lewat TOA, lampu warung mati, benda jatuh), caption papan sudah tampil di frame 0. Bukan judul diam.
- Tiap 3–4 dtk rehook: kalimat baru, slogan berganti, benda keluar dari lukisan, ekspresi berubah, bunyi.
- Tengah: mainkan ciri gaya — tokoh sadar dia lukisan, slogan plesetan, tokoh keluar bingkai, tulisan dicat ulang.
- Penutup: twist (tokoh pindah jadi lukisan di tempat lain, slogan akhir yang lucu), shot terakhir boleh mirip pembuka.
- Naskah: kalimat utuh pendek bergaya obrolan jalanan; narator boleh si tokoh sendiri ("Aku macan di bak truk ini...").

## Caption & teks layar
- Caption dari `transcript.json` lewat `scenes/caption.js`, digambar sebagai papan tukang lukis (`SignCaption`): kotak tinta `#141014`, bingkai kuning 8 px + garis luar tinta 6 px, sudut 22 px, bayangan blok merah tua `#9E1620` (12, 14) px; huruf Lilita kuning `#FFD21F` dengan tepi `#9E1620` 11 % ukuran + bayangan tinta (5, 6) px. Maks ±24 huruf per papan, 2–4 kata.
- Masuk memantul 6 frame (skala 0,72 → 1, easeOutBack 2,4); miring bergantian −1,6° / +1,6° tiap papan; kata teriakan (diakhiri "!") jadi mode teriak: 128 px dan bergetar.
- Letak: tepi atas papan y ±290 (di atas lukisan, seperti contoh); kalau wajah tokoh sedang di atas, pindah ke y ±1380. Tidak pernah menutupi wajah.
- Kata bunyi ("BRAK!", "TIN TIN!") boleh ditambah sebagai teks merah besar tanpa papan, jarang. Label akun di pojok kiri atas y ±232 (papan kecil 34 px).
- Zona aman: atas 180, bawah 1540, kiri 70, kanan 930.

## Suara
- Speko: **ceria** (lucu, cepat, logat obrolan) untuk komedi; **semangat** untuk promo warung/UMKM.
- Musik: dangdut koplo atau keroncong jenaka instrumental, kendang dan suling, ±−20 dB di bawah suara.
- SFX: klakson truk, mesin langsam, tamparan "plak" di bingkai, huruf copot "pop-pop-pop", sapuan kuas, cipratan cat "splat", TOA berdenging, kilau "ting" di baut krom.

## Wajib
- Warna hanya dari palet; bayangan = bidang rata gelap di-clip ke bentuk; highlight = garis lengkung tebal terang di kiri-atas.
- Semua bentuk punya outline tinta 9 px (detail 5–7 px, loreng 14–17 px).
- Tokoh dan benda bertepi bergetar halus seperti kuas; bidang besar (papan, kap, tenda) ditutup bintik cat multiply α .4–.5.
- Hitung anggota tubuh: dua lengan, dua kaki; tangan yang memegang benda menutup gagangnya; tokoh di dalam bingkai terpotong tegas oleh tepi bawah lukisan (tangan boleh keluar ke samping/atas).
- Tiap tokoh beraksi di tiap beat dan ekspresinya sesuai (alis 1 marah, −1 memelas; mata 1,2+ melotot).
- Mulut hanya bergerak saat tokoh itu bicara (jendela dari waktu kata transcript).
- Merek, nama warung, plat nomor, dan tokoh semuanya fiktif.

## Jangan
- Jangan gradasi di tokoh, blur, bayangan lembut, cahaya 3D, tekstur kertas/raster.
- Jangan bentuk tanpa outline atau outline < 5 px di bentuk utama; jangan huruf polos tanpa outline + bayangan di dalam lukisan.
- Jangan lebih dari dua tokoh berbicara di satu adegan; jangan caption menutupi wajah.
- Jangan lengkung kecil tunggal di perut (terbaca wajah kedua); pakai baris sisik bergelombang.
- Jangan efek kuas bergetar di huruf kecil (jadi kabur). Jangan potong keras, jangan angka acak tanpa seed.

## Membangun di motlab
- Pakai **canvas 2D** (`templates/template-2d.html`). Semua dari SVG asli: string `d` dipakai apa adanya lewat `new Path2D(d)`, isi lalu `stroke` tinta. Bayangan rata: `ctx.save(); ctx.clip(pathKepala); fill(pathBayangan); ctx.restore()`, lalu outline lagi.
- Port dari `asli/kode/baktruk/kit/`:
  - `palette.ts` → `C`, `OUT = 9`. `paint.tsx` → gradien (`createLinearGradient`), `Grain` (buat sekali kanvas bintik berbiji 1080×1920, gambar dengan `multiply` α .45), `Sparkle`, `Heart`, `Star5`, `PaintSplat`. Efek kuas: gambar tokoh ke kanvas cadangan lalu `ctx.filter = 'url(#brush)'` dengan `<svg><filter id="brush">` (feTurbulence 0.035 + feDisplacementMap scale 5) di halaman, atau lebih murah: geser titik path dengan noise berbiji ±2 px.
  - `frame.tsx` → `Border` (pita kuning 56 px, belah ketupat 44 px tiap 90 px bergantian merah/hijau, dua garis tinta 8 px), `Stripes` (tiga pita 16 px), `Bolts` (r 18), `Planks` (bilah 126 px), `PaintedBoard`.
  - `lettering.tsx` → `Letter`, `ScriptLine`, `CharLetter`, `SwapLetter`, `ScriptWipe` (clip `rect` kiri/kanan posisi kuas).
  - `body.tsx` (`Limb` = dua stroke bertumpuk tanpa siku, `Hand` fist/flat/point/thumb/open, `Legs`), `face.tsx` (`Eye`, `Brow`, `Mouth`, `Shades`, `Highlight`), `characters.tsx` (`Tiger`: titik 0,0 tengah kepala, kepala ±430 lebar y −205..185, badan y 160..495, telapak y ±700; urutan gambar di komentarnya), `props.tsx` (TOA, kuas, kaleng cat, bohlam), `vehicles.tsx` (`Truck`: lukisan 120,700 840×700, slogan y 655, latin y 1490, ban y ±1830; `Motor`, `Bonnet`), `scenes.tsx` (`Road`, `Landscape`, `FishPanel`, `BandSky`), `caption.tsx` (`SignCaption`, `CornerTag`), `motion.ts` (`talk`, `persp`, `shake`).
  - Cerita contoh: `stories/macan-bak-truk.tsx` (pola panjang, kamera dan beberapa adegan), `stories/uji-papan-warung.tsx` (ayam jago dan tahu goreng di papan warung malam). Semua akting dari satu fungsi `pose(t)` per tokoh, dipecah per beat dari `window.WAKTU`.
- Font: Lilita One dan Pacifico dari Google Fonts lewat `get_font.py` ke `assets/fonts/`; tunggu `document.fonts.load` di `ready`.
- Performa: ringan untuk GTX 1650. Kanvas bintik, bingkai, dan papan kayu yang diam digambar sekali ke kanvas cadangan; filter kuas hanya untuk lapisan tokoh, bukan seluruh layar.

## Contoh frame
- `asli/contoh-1.jpg` — tiru: bak truk kayu dari belakang di jalan senja, lukisan macan oranye berkacamata hitam di dahi dan syal merah mengacungkan jempol, latar sawah berundak, gunung ungu, kelapa, dan matahari kuning; bingkai pita kuning dengan belah ketupat merah-hijau; slogan "SABAR, BOS!" kuning berbayang di atas lukisan; tulisan latin krem di bawahnya; papan caption hitam berbingkai kuning di atas; lampu rem, plat, bintang kuning di spakbor, dan kap mobil merah di bawah.
