# Gaya 60 — Kartun Sejarah Sederhana

Ringkas: Kartun penjelas sejarah yang santai dan lucu, sesederhana mungkin supaya mata langsung ke cerita. Kertas krem bertekstur, garis tinta coklat tua tebal yang "mendidih" (bergetar halus, berganti tiap 4 frame seperti animasi gambar tangan), warna rata tanpa bayangan dan tanpa gradasi pada tokoh. Tokoh berkepala bulat besar dengan wajah minimal (dua titik mata, alis, satu goresan mulut), dikenali dari topi/peci/kacamata/seragam dan papan nama kuning. Peta adalah panggung kedua: laut toska bergaris ombak, daratan oker, pin merah jatuh memantul, panah rute putus-putus tergambar, orang mini berbaris. Komedi dari timing: potong keras, punch-in, kata bunyi, ekspresi kaget, benda yang ikut bereaksi, dan callback ke hook.

Cocok untuk: sejarah singkat dan fakta unik, asal-usul (nama kota, makanan, benda), perang dan perjanjian dengan peta, jalur perdagangan dan penjelajahan, biografi singkat, "kenapa begini?", pelajaran sekolah yang santai. Tidak cocok: kisah haru yang butuh akting wajah halus, aksi realistis, tragedi/korban (nada lucu tidak pantas), peta yang harus presisi, demo produk.

## Palet
- Kertas `#F6EEDB` / gelap `#EADFC3`; tinta (SEMUA garis, teks, bayangan blok) `#2E241F`; tinta lembut (label peta, garis bantu, arsir) `#6B5A4E`
- Aksen utama satu: merah bata `#D9483B` (panah, pin, lingkaran, kata kunci, stempel). Kuning `#F2C14E` (papan nama, kata bunyi, sorot). Putih `#FFFCF4` (kartu teks, balon, kertas dokumen)
- Peta: laut `#A9D3CF` + garis ombak `#83BAB5`, darat `#EDD08F` / gelap `#D8B46A`, bukit `#B9CF8A`
- Malam `#34395E` / `#262A47`; lampu/jendela menyala `#FFE7A3`
- Ruang: dinding `#F1DCAE` / `#E2C48C`, lantai `#C99363`, kayu `#9A6443` / `#774A31`
- Kulit (pilih sesuai asal tokoh, tanpa karikatur): `#C98E62`, `#D9A577`, `#EFC9A2`
- Baju: krem `#EFE6CF`, khaki `#CBB98A`, biru `#5B83BF`, teal `#4F9C93`, hijau `#7BA05B`, coklat `#8B5E3C`, abu `#8C8C8C`, gelap `#3B3236`
- Tebal garis: tokoh 6 px, properti 5 px, detail 3 px; tidak ada garis < 3 px pada benda utama, tidak ada hitam murni

## Tipografi
- **Baloo 2** 800: caption, kata bunyi (PLUK!, TAK TAK!), stempel tahun, kartu penutup.
- **Patrick Hand**: balon kata, label peta, papan nama (32-60 px).
- Dokumen ketikan di layar: Courier New (font sistem).

## Gerak & kamera
- Selalu ada yang bergerak: garis boil, ombak peta, lampu gantung berayun, bintang berkedip, tokoh bernapas/mengetik/berkedip.
- Boil: semua gambar (bukan caption) bergetar ±2 px, 3 variasi yang bergantian tiap 4 frame.
- Transisi utama: potong keras + pop (adegan baru skala 1,06 → 1 dalam 6 frame, easeOutQuad). Variasi: Swipe (pita merah diagonal menyapu 10 frame) untuk ganti topik, Iris (lingkaran menutup ke benda) untuk callback, Rewind (kilas balik dengan garis mundur), Flash untuk kejutan.
- Kamera diam atau pan/zoom kunci (easing inOut). Punch-in cepat 1,2 → 1,7 ke detail lucu, lalu kembali. Getar hanya untuk benturan: 10 frame, amplitudo 14 px menyusut.
- Benda muncul dengan pop (easing back, lewat sedikit lalu balik). Pin jatuh dari atas lalu memantul. Panah rute tergambar 1-2 dtk, benda/kapal/mobil di ujung panah ikut bergerak.
- Tokoh: kepala ~1/3 tinggi, jalan dengan siklus langkah + naik-turun kepala; ekspresi `neutral`, `happy`, `grin`, `shock`, `worry`, `focus`, `smug`, `sleepy`; bicara = mulut buka-tutup; kedip.
- Ritme: sesuatu baru tiap 0,5-1 dtk, rehook tiap 3-4 dtk.

## Tempo & struktur
Durasi 35-60 dtk narasi (±70-120 kata), beat 3-4 dtk = ±12-14 beat. Pakai ulang tokoh, satu ruang, dan satu peta; variasi dari punch-in, kata bunyi, dan benda baru.
- 0-2 dtk HOOK: aksi sudah terlihat di frame 0 (benda terbang, kapal meledak, kertas dilempar) + kalimat mengejutkan. Bukan judul diam.
- Isi: kejadian → tempat (peta + pin + rute) → tahun (stempel/kalender sobek) → masalah → usaha → twist/punchline. Rehook tiap 3-4 dtk: pin jatuh, panah tergambar, stempel tahun, punch-in ke detail, tokoh baru melongok, kata bunyi, kalender berputar.
- Satu jeda komedi ±1 dtk (tokoh menatap kamera, hening) tepat sebelum punchline.
- Akhir = twist atau punchline yang menyambung ke hook (callback, mis. benda dari hook dapat medali), lalu kalimat penutup brand.

## Caption & teks layar
- Caption dari `transcript.json`, dipecah per frasa: maks 3 baris × ±20 huruf (pecah kalimat panjang menjadi 2 caption berurutan). Satu caption per layar.
- Tampilan "kartu teks": kartu putih `#FFFCF4` sudut r 26 dengan garis tinta 7 px, bayangan blok tinta penuh bergeser (12, 14), seluruh kartu miring -1,5°; Baloo 2 800 74 px (70-96) tinta `#2E241F`. Kata kunci merah `#D9483B`. Kata yang belum diucapkan tampil pudar α .15, menebal penuh dalam ±0,15 dtk di sekitar waktu ucapnya. Masuk: kartu pop skala .6 → 1 (easing back, 7 frame); keluar fade 5 frame. Caption TIDAK diberi boil (tetap tajam).
- Posisi: pusat x 500, pusat y ±460 (sepertiga atas), lebar kartu maks 860. Tokoh dan benda utama di tengah-bawah; caption, balon, dan kertas tidak menutupi mata/wajah tokoh.
- Balon kata (Patrick Hand) 1-4 kata, papan nama kuning saat tokoh nyata pertama kali muncul, kata bunyi kuning bertepi tinta 6 px 90 px.
- Frame 0: frasa pertama sudah tampil (kartu sudah utuh).
- Sumber kecil Patrick Hand 30 px tinta lembut di y ±1480.
- Nama akun (bila diisi di data/brand.json): kapsul tinta kecil dengan titik merah, Baloo 2 800 32 px, kiri atas ±(80, 292).
- Zona aman studio: x 70-930, y 180-1540. Bagian bawah layar jangan kosong (lantai/jalan/peta mengisi bawah).

## Suara
- Speko gaya **ceria** (santai, bercerita seperti guru yang lucu; jeda pendek sebelum punchline, penekanan pada tahun dan nama).
- Musik: ringan dan jenaka (pizzicato senar, klarinet/fagot, perkusi kayu), 100-115 BPM, ±18 dB di bawah suara; berhenti sesaat di punchline.
- SFX kartun di aksi: "pluk" saat kertas/pin jatuh, ketukan kayu saat pop, whoosh pendek saat swipe, "dug" stempel, gores kapur/pena saat panah tergambar, bunyi rewind saat kilas balik, sentuhan gamelan/angklung kecil untuk nuansa Nusantara (halus, jarang). Maks ±20 SFX, variasikan pitch.

## Wajib
- Fakta dua sumber; detail yang berbeda antar sumber (tanggal, pangkat, siapa pelakunya) dibuat umum.
- Tokoh nyata tidak digambar mirip wajah aslinya dan tidak diberi dialog karangan; balonnya hanya "?!", "...", atau kata/angka dari dokumen asli. Maskot/benda fiktif boleh bicara pendek.
- Hitung anggota tubuh: dua lengan, dua kaki, satu kepala; tangan yang memegang menyentuh benda (jangkauan lengan 100 satuan dari bahu).
- Satu warna aksen merah untuk hal terpenting.
- Frame 0 sudah ada aksi + caption pertama. Semua gerak dari `t`, deterministik.

## Jangan
- Jangan gradasi/bayangan pada tokoh, garis hitam murni, atau garis tipis < 3 px pada benda utama.
- Jangan lebih dari satu teks besar sekaligus, caption > 3 baris, atau teks di luar zona aman.
- Jangan anggota tubuh dobel, tangan tidak sampai benda, atau kertas/balon menutupi mata tokoh.
- Jangan lelucon yang mengejek agama, suku, bangsa, atau korban; jangan tanggal yang diperdebatkan.
- Jangan meniru karakter, maskot, logo, palet, atau font khas channel sejarah mana pun.
- Jangan menampilkan badge "TypeMotion" atau kartu "Komen MAU" dari kode asli.

## Membangun di motlab
- **2D canvas** (`templates/template-2d.html`). Semua gambar dibuat dari daftar titik → `Path2D`, isi warna rata lalu garis tinta.
- Port dari `asli/kode/sejarahlucu/kit/`:
  - `palette.ts` → warna `C`, tebal garis `LINE`. `util.ts` → `hash`, `ik` (dua tulang untuk lengan/kaki), `pop`, `pulse`, `twos`, `qPoint`/`qAngle`, `smooth`, `blob`, `lerpP`.
  - `ink.tsx` → `Stage` (kertas + serat + butiran + vinyet tinta α .28 di tepi) dan `Boil`. Boil di kanvas: geser tiap titik path ±2 px dengan `hs(seed + i + 97·fase)`, fase = `floor(frame/4) % 3` (setara displacement SVG skala 4). Serat (`fiber`, noise memanjang) dan butiran dibuat SEKALI ke kanvas 1080×1920 di `ready`, digambar `multiply` α .5 dan α .35. Arsiran = pola garis miring 35° tiap 14 px α .22.
  - `person.tsx` → `Person`: kepala r 54 di (0,-238) + telinga kecil, bahu (±40,-172), pinggul (±20,-92), badan trapesium membulat, lengan/kaki = goresan warna 18/24 px di atas goresan tinta (+12 px) berujung bulat, tangan r 13, sepatu elips, tinggi ±300, skala layar 1,3-1,7. `Look` (topi `peci`, `navy`, `fedora`, `band`, `brim`, `plume`, `cap`; `glasses`, `mustache`, `jacket`, `tie`, `ruff`, `badge`, `greyHair`), `Pose`, `walk`, `toLocal`, `toScreen`, `Folk` (orang mini kepala r 10).
  - `props.tsx` → `Sheet`, `PaperBall`, `Basket` (+ wajah dan medali), `Medal`, `Typewriter`, `Table`, `Pen`, `Car`, `House`, `Calendar` (halaman sobek), `Moon`, `Star`, `Flag` (garis/salib), `Ship`, `Nutmeg`, `Vitrine`, `SpeedLines`.
  - `map.tsx` → `proj` (bujur/lintang ke layar), `MapSheet`, `Land` (12-30 titik pantai), `Island`, `Hill`, `Pin`, `MapLabel`, `Route` + `along`, `Marchers`, `Compass`; data `JAWA_BARAT`, `SUMATRA_SE`. Wilayah lain: ketik titik pantai sederhana sendiri.
  - `set.tsx` → `Room` (dinding, lantai, jendela malam, lampu gantung), `NightSky`, `Spot`, `Ground`. `camera.tsx` → `cam`, `camKeys`, `roomCam(1.22)`, `shake`, `popIn`, `Iris`, `Swipe`, `Rewind`, `Flash`, `Burst`.
  - `text.tsx` → `Caption` ke `scenes/caption.js` versi kartu; `Bubble`, `Sfx`, `NameTag`, `Stamp` (cap tahun merah berbingkai 8 px, miring -6°); `Badge` jadi label akun; `Cta` tidak dipakai.
  - Pola cerita: `stories/uji-pala.tsx` (terpendek: kapal, peta dua pulau, timbangan kebalik), `stories/proklamasi.tsx` (panjang: tong sampah, peta, mesin tik, callback medali), `stories/cast-1945.ts` (cara membuat `Look`). Jangan menjalankan apa pun dari folder asli.
- Huruf: `get_font.py get "Baloo 2" "wght@800"` dan `"Patrick Hand"`; tunggu di `window.ready`.
- Performa: ringan; boil lewat geser titik jauh lebih murah dari filter. Hindari `ctx.filter` per frame. Uji `?scale=0.5`.

## Contoh frame
- `asli/contoh-1.jpg` — tiru: ruang dengan dinding krem bergaris papan vertikal, jendela biru malam di kanan, lantai kayu di bawah, tepi kap lampu hijau mengintip di kiri atas, keranjang sampah anyaman di tengah-bawah berisi gumpalan kertas putih, semua bergaris tinta coklat tebal; kartu caption putih bergaris tinta dengan bayangan blok di sepertiga atas: "Naskah asli Proklamasi pernah dibuang ke tong sampah!" dengan "Proklamasi" merah dan kata yang belum diucapkan masih pudar. Badge "TypeMotion" kiri atas diganti nama akun atau dihapus.
