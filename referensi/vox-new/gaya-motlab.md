# Gaya 175 — Vox New (Kolase Majalah)

Ringkas: Penjelasan bergaya kolase majalah. Setiap ketukan naskah punya satu panel kertas krem tua di dalam bingkai warna aksen. Di panel ada guntingan bergaya gravur bertepi stiker putih dengan bayangan lembut, titik halftone, selotip washi, satu atau dua bentuk geometri datar, judul condensed tebal Bebas Neue, dan label kecil Inter berhuruf kapital renggang. Kamera 2D mendorong masuk pelan, isi panel dibangun mengikuti kata narasi, dan panel berganti dengan cut keras tepat di kata pertama ketukan berikutnya. Seluruh video hanya memakai krem, tinta arang, dan SATU warna aksen yang dipilih per topik.

Cocok untuk: sejarah dan asal-usul (komoditas, kota, kebiasaan, kata), ekonomi dan perdagangan, budaya, "kenapa dunia jadi begini", penjelasan berlapis dengan angka dan nama spesifik. Tidak cocok: berita duka/bencana/kriminal yang butuh foto nyata, tutorial langkah demi langkah, produk/iklan, cerita tokoh yang banyak dialog, topik ceria-lucu bertempo cepat, data yang butuh grafik rumit.

Panduan lengkap: `asli/gaya.md` dan `asli/skill/references/vox-style-guide.md`; kode rujukan: `asli/kode/`; aset: `asli/aset/`

## Palet
- Kertas panel krem tua `#EDE3CC`. Noda cetak berupa dua elips radial `rgba(150,110,60,.10)` (420×260 di 82 %/12 %) dan `rgba(150,110,60,.12)` (360×300 di 10 %/88 %).
- Tinta arang `#1E1E1C` untuk judul, label, dan garis gravur.
- Kertas guntingan putih tulang `#F6F1E4`, tepi stiker `#FAF7EE`.
- **SATU warna aksen per topik**, dipakai untuk bingkai luar, halftone, bentuk geometri, cap, kata aksen di judul, dan kata kunci caption. Warnanya sama persis di semua panel dan tidak boleh bergeser. Pilih dari isi topik, misalnya:
  - vermilion `#C8432B` (sejarah, rempah, Asia; aksen contoh),
  - hijau kuningan `#6E7B2E` (uang, dagang, pertanian),
  - biru cetak biru `#2C5AA0` (sains, laut, antariksa),
  - oker tua `#C98A1B` (emas, gurun, tambang),
  - hijau toska tinta `#1F6F6B` (kesehatan, air, alam).
  Krem dan arang bukan aksen. Jangan memakai warna kedua.
- Bayangan panel `rgba(0,0,0,.28)` (blur 30, geser y 10). Bayangan guntingan `rgba(0,0,0,.32)` (blur 10, geser 6, 10).
- Selotip washi: garis 18 px bergantian `rgba(222,206,170,.78)` / `rgba(232,220,192,.78)`.
- Butiran: `asli/aset/tekstur/grain.png` (540×960) diulang, `multiply` α .28 di bingkai luar dan α .16 di panel.
- Caption: isi putih `#FFFFFF`, garis tepi `#111111`, kata kunci warna aksen.

## Tipografi
- Hanya dua font berlisensi OFL dari `asli/aset/font/`: **Bebas Neue** (`BebasNeue-Regular.ttf`) dan **Inter** (`Inter.ttf`, variabel 100–900). Jangan menambah font lain, dan jangan memakai font merek Vox.
- Judul panel (frasa layar, `teks_layar`): Bebas Neue 150 px (dua baris) sampai 190 px (satu baris pendek), minimal 90 px, tinggi baris 0,9, spasi huruf 0,01 em, arang, dengan satu kata/angka berwarna aksen. Maksimal 5 kata. Ditaruh di x 104, puncak y ±286, lebar maksimal 816 px (sampai x 920).
- Label konteks di atas judul: Inter 600, 26 px, kapital, spasi huruf 0,22 em (`ctx.letterSpacing = '5.7px'`), arang, x 110, y ±236, maksimal ±40 huruf. Isinya tempat · tahun · istilah ("KAPAL DAGANG BELANDA · DARI MALABAR").
- Cap/stempel (untuk topik sejarah): lingkaran garis 5 px warna aksen, teks Bebas Neue 40 px warna aksen dua baris ("ARSIP / 1696"), miring −10°.
- Caption: Inter 800, 56 px, tinggi baris 1,18 (66 px), rata tengah.

## Gerak & kamera
- Kamera 2D saja. Tiap panel punya waktu lokal `u = t − MULAI` dan panjang `D`.
- **Push-in pelan** dengan paralaks, terpotong di dalam persegi panel (x 56–1024, y 150–1710), titik pusat di subjek utama:
  - kertas panel, noda, judul, dan label: skala 1 → 1,01;
  - halftone dan bentuk aksen: 1 → 1,025;
  - guntingan utama (beserta selotipnya): 1 → 1,045 dan bergeser 6–10 px searah komposisi.
  Gerak linear atau ease sangat lembut sepanjang `D`, tidak pernah berhenti. Bingkai luar diam.
- **Isi dibangun mengikuti kata narasi** supaya panel 4–10 dtk tidak terasa diam. Di frame pertama panel sudah tampil bingkai, kertas, label, judul, dan guntingan utama, jadi panel langsung terbaca. Elemen pendamping masuk di kata yang menyebutnya:
  - guntingan pendamping meluncur masuk 120–200 px dari tepi panel terdekat dalam 0,45 dtk, pegas lembut (lewat ≤ 4 %, satu kali), miringnya mengendap dari sudut akhir ±3° ke sudut akhir (−6°…6°);
  - selotip "ditempel" 0,12 dtk setelah guntingannya mendarat: skala 1,15 → 1 dan α 0 → 1 dalam 0,18 dtk;
  - bentuk aksen: skala 0 → 1, easeOutBack(1,6), 0,3 dtk;
  - cap: skala 1,25 → 1 dan α 0 → 1 dalam 0,12 dtk, tanpa guncang;
  - judul atau kata aksennya boleh dibuka dengan sapuan topeng kiri → kanan 0,25 dtk di kata itu. Hurufnya sendiri tidak bergerak.
- **Satu elemen hidup per panel**, digambar sebagai guntingan juga: uap/asap naik 20 px/dtk sambil memudar, garis ombak bergeser 12 px/dtk, daun/bendera berayun ±2° pada 0,4 Hz, atau awan hanyut 8 px/dtk.
- Halftone berkilau halus: jari-jari titik berdenyut ±4 % (periode 2,4 dtk).
- **Antar panel: cut keras** tepat di kata pertama ketukan berikutnya. Bingkai luar dan kertas panel berada di posisi yang sama di setiap panel, jadi yang berganti hanya isinya. Tidak ada crossfade, wipe, atau whoosh.
- Semua gerak adalah fungsi dari `t` dan waktu kata (`window.WAKTU`), bukan detik karangan. Acak hanya dari seed tetap.

## Tempo & struktur
- Narasi dibuat aplikasi MotionLab (Speko, ±2,0 kata/dtk). Durasi mengikuti pesanan, biasanya 45–90 dtk; durasi pilihan pemilik selalu menang.
- **Satu ketukan = satu ide = satu shot di `script.json` = satu panel.** Panjang ideal 4–10 dtk (±8–20 kata). Kalau satu kalimat memperkenalkan ide kedua, pecah menjadi shot baru. Video 45 dtk ±6–8 panel, 90 dtk ±11–14 panel. Di dalam panel ada hal baru tiap 2–3 dtk (elemen masuk).
- Alur naskah (Part 1 di `asli/skill/references/vox-style-guide.md`, dalam Bahasa Indonesia percakapan yang tenang):
  1. **Cold open** (1 panel): fakta, benda, atau pertanyaan konkret yang mengejutkan. Langsung masuk cerita, jangan memakai "Di video ini kita akan…".
  2. **Belokan ke konteks** (1 panel): "Untuk memahaminya, kita harus mundur ke…" atau "Tapi itu baru separuh cerita."
  3. **Penjelasan bertingkat** (50–70 % panel): satu benang merah, angka, perbandingan skala yang akrab, dan nama spesifik.
  4. **Komplikasi** (1–2 panel): harga yang dibayar, ketegangan, atau ironi.
  5. **Resolusi dan reframe** (1–2 panel): kembali ke cold open dengan makna baru. Kalimat terakhir layak dikutip, kecuali pesanan meminta penutup lain.
- Kalimat: kala kini untuk sejarah ("Pedagang Persia datang…"), "kamu" sesekali dan dengan sengaja, konkret ("dua juta orang", bukan "sangat banyak"), ritme panjang lalu pendek ("Lalu semuanya berubah."). Penulisan angka mengikuti aturan studio.
- Panel terakhir bertahan sampai 1,0–1,5 dtk sesudah kata terakhir, dan push-in tetap berjalan.

## Caption & teks layar
- Sumber: `transcript.json` (waktu kata dari aplikasi; ejaan mengikuti `script.json`) lewat `scenes/caption.js`. Caption dihitung dari waktu video, jadi tetap identik di kedua sisi cut.
- Per frasa, dipotong di batas klausa dan tidak pernah di tengah frasa. Maksimal 2 baris, ±24–28 huruf per baris. Frasa tampil utuh di kata pertamanya dan berganti tanpa fade. Sembunyikan di jeda > 0,6 dtk.
- Tampilan: Inter 800 56 px, putih, garis tepi `#111` (`lineWidth = 12`, `lineJoin = 'round'`, `strokeText` dulu lalu `fillText`, jadi tepi yang terlihat ±6 px). Rata tengah di x 540, blok caption di zona aman studio y ±1300–1500 (bukan y 1470–1610 seperti contoh Videostory).
- **Satu kata kunci per frasa berwarna aksen** (bukan karaoke per kata, dan bukan warna `highlight` brand, supaya tetap satu aksen). Tandai kata kuncinya saat menulis caption.
- Zona caption dikosongkan dari judul, label, cap, dan bagian penting guntingan. Subjek utama di y ±560–1240.
- Judul panel hanya di sebagian panel: cold open, belokan, angka atau istilah kunci, dan reframe. Panel lain cukup label. Semua teks layar sama dengan naskah dan sudah lolos cek fakta. Angka hanya yang ada di naskah.
- Tidak ada teks penting di 220 px teratas, di bawah y 1540, atau di 160 px kanan (x > 920).
- Nama akun hanya kalau `data/brand.json` → `akun` terisi: label Inter kecil di panel terakhir.
- Logo, nama, dan font merek Vox tidak boleh muncul di video, cover, maupun caption/teks posting.
- Cover (`posting/cover.jpg`): satu guntingan besar bertepi putih di panel krem, bidang dan bentuk warna aksen, selotip washi, dan judul Bebas Neue besar yang langsung menyebut topik. Semua teks di y 300–1620.

## Suara
- Suara narasi dan waktu kata dibuat aplikasi MotionLab (`audio/narasi.wav` + `transcript.json`). Jangan membuat suara sendiri, jangan dipercepat, dan jangan memotong jeda. Nada: tenang, hangat, sedikit ironis, tempo dokumenter.
- Musik latar disintesis lokal (tanpa unduhan): denyut piano/pluck lembut + pad, nuansa dokumenter, ±−18 dB di bawah suara dengan ducking, fade-in 1 dtk dan fade-out 1,5 dtk. Ikuti aturan studio (skill motlab `references/sound-and-music.md`).
- SFX hemat dari kit studio: satu bunyi kertas/tick pelan saat guntingan pendamping mendarat (maks 1 per panel), dentum pelan saat cap ditekan. Tanpa whoosh di cut.

## Wajib
- Bingkai luar warna aksen bergrain dan panel krem tua yang sama di setiap panel (x 56–1024, y 150–1710).
- Satu panel per ketukan naskah, dengan satu titik fokus: guntingan utama besar (≥ 35 % lebar layar, ±380 px ke atas) di tengah, pendamping di sisi.
- Tepi stiker putih (5–6 px pada skala 1080) + bayangan lembut di setiap guntingan; halftone, selotip washi, dan 1–2 bentuk aksen terlihat di lembar kontak.
- Hanya krem, arang, dan SATU warna aksen yang sama di semua panel.
- Judul Bebas Neue ≥ 90 px (maks 5 kata), label Inter kapital renggang ≥ 26 px.
- Cut keras tepat di kata pertama tiap ketukan, push-in pelan yang tak pernah berhenti, isi dibangun mengikuti kata.
- Adaptasi bahan kolase ke topik (sejarah Nusantara: cap arsip, peta lama bergaris, motif ukir; uang/dagang: ukiran garis silang ala uang kertas, pita angka; sains/antariksa: kisi cetak biru). Tepi putih, halftone, selotip, dan satu aksen selalu tetap.

## Jangan
- Jangan fotorealisme, render 3D, gradient mesh, cahaya mengilap, anime, atau cat air tanpa struktur. Kalau satu frame bisa jadi still film, salah; kalau bisa jadi halaman majalah, benar.
- Jangan dolly/orbit/rotasi 3D, getar kamera, crossfade/morph di dalam atau antar panel, elemen yang lepas lalu beterbangan, atau teks yang bergerak/melengkung/berubah bentuk.
- Jangan miring lebih dari ±6°. Jangan lebih dari 2 bentuk aksen per panel, dan jangan warna aksen kedua.
- Jangan objek utama berupa bentuk vektor polos tanpa detail. Guntingan harus bergaya gravur/arsip (lihat Membangun).
- Jangan tepi stiker bergerigi/bertangga seperti sisa potongan di kiri ranting kopi `asli/contoh-1.jpg`. Tepi harus halus.
- Jangan mewarnai guntingan dengan warna aksen. Aksen hadir lewat bentuk di belakangnya.
- Jangan memakai logo, nama, atau font merek Vox di mana pun.
- Jangan menyalin topik contoh (kopi dari Etiopia ke Jawa), gambar arsip contohnya (kopi, kapal, teko), atau warna vermilion sebagai pilihan otomatis.
- Jangan mengunduh gambar/font/musik, jangan memanggil API, dan jangan memakai AI gambar/video.

## Contoh frame
- `asli/contoh-1.jpg` — tiru: bingkai vermilion bergrain, panel krem tua, label "COFFEA ARABICA · DATARAN TINGGI ETIOPIA", judul Bebas dua baris dengan kata kedua berwarna aksen, ranting kopi gravur hitam-putih bertepi stiker putih dan bayangan lembut, lingkaran halftone aksen di belakang kanan, selotip washi di atasnya, satu segitiga aksen di kiri bawah, dan subtitle putih bergaris hitam dengan kata kunci aksen. (Tepi bergerigi di kiri ranting jangan ditiru.)
- `asli/contoh-2.jpg` — tiru: judul angka "1696: BIBIT / KE BATAVIA", kapal layar gravur besar miring +3° di atas pita halftone selebar panel, lingkaran aksen penuh di kanan atas, selotip miring di sudut kiri guntingan, cap lingkaran "ARSIP 1696". (Di motlab cap dipindah keluar dari zona caption.)
- `asli/contoh-3.jpg` — tiru: judul satu baris 190 px "JAVA = KOPI" dengan kata pertama aksen, teko gravur dengan uap bergulung (cocok jadi elemen hidup), lingkaran halftone besar di belakang, titik aksen kecil di kiri bawah, ruang krem lega di bawah untuk caption.

## Membangun di motlab
- Pakai **canvas 2D** (`templates/template-2d.html`), W 1080, H 1920, 30 fps. Semua gambar dibuat dengan kode dari `t` dan waktu kata. Tanpa unduhan, tanpa AI gambar/video, tanpa API.
- **Satu panel = satu adegan** `scenes/NN-<nama>.html`. `MULAI` = waktu mulai kata pertama shot itu (dari `transcript.json` lewat `scenes/waktu.js` / `window.WAKTU`), dibulatkan ke bawah ke kelipatan 1/30 dtk; panel pertama mulai 0. `TOTAL` = sampai `MULAI` panel berikutnya. Jangan memakai `transition` di `project.json`, karena cut keras terjadi dengan sendirinya. Aturan "bentuk terbawa melewati potongan" diwujudkan oleh bingkai dan kertas panel yang tetap di tempat yang sama.
- **Salin aset ke folder episode** (sekali per episode, Bash, path lengkap):
  - `mkdir -p "<EP>/assets/fonts" "<EP>/assets/vox"`
  - `cp "C:/Users/Zai/MotionLab/referensi/vox-new/asli/aset/font/BebasNeue-Regular.ttf" "C:/Users/Zai/MotionLab/referensi/vox-new/asli/aset/font/Inter.ttf" "<EP>/assets/fonts/"`
  - `cp "C:/Users/Zai/MotionLab/referensi/vox-new/asli/aset/tekstur/grain.png" "C:/Users/Zai/MotionLab/referensi/vox-new/asli/aset/elemen/selotip-washi.png" "<EP>/assets/vox/"`
  - File OFL tidak perlu ikut ke episode karena sudah ada di `asli/aset/font/`.
- **Font** lewat `@font-face` dari file lokal, lalu tunggu sampai siap di `ready` (cara di `docs/TYPEMOTION.md`, baris font, dan skill motlab `references/fonts.md`):
  ```html
  <style>
  @font-face { font-family: "Bebas Neue"; src: url("../assets/fonts/BebasNeue-Regular.ttf"); }
  @font-face { font-family: "Inter"; src: url("../assets/fonts/Inter.ttf"); font-weight: 100 900; }
  </style>
  <script>
  const FONTS = ['150px "Bebas Neue"', '600 26px "Inter"', '800 56px "Inter"'];
  const muat = src => { const i = new Image(); i.src = src; return i.decode().then(() => i); };
  window.ready = Promise.all([
    ...FONTS.map(f => document.fonts.load(f).then(fs => { if (!fs.length) throw new Error('font tidak termuat: ' + f); })),
    muat('../assets/vox/grain.png').then(i => (GRAIN = i)),
    muat('../assets/vox/selotip-washi.png').then(i => (SELOTIP = i)),
  ]).then(() => document.fonts.ready).then(siapkanLapis);
  </script>
  ```
  `window.ready` di-set sebelum `await` apa pun. Gambar teks dengan string yang sama, mis. `ctx.font = '150px "Bebas Neue"'`.
- **Port `asli/kode/gaya.css` ke kanvas.** Taruh di satu file bersama `scenes/vox.js` (dipakai semua panel) dengan `AKSEN` sebagai konstanta tunggal:
  - `.bingkai` → isi `AKSEN` seluruh layar, lalu pola `GRAIN` (`createPattern`) dengan `multiply` α .28.
  - `.panel` → persegi 56,150 – 1024,1710 isi `#EDE3CC` + dua noda elips radial + bayangan (shadowBlur 30, offsetY 10, α .28) + `GRAIN` `multiply` α .16 di dalam klip panel. **Bingkai + panel kosong digambar sekali** ke kanvas cadangan dan dipakai di semua panel.
  - `.halftone` → ubin 16×16 dengan satu titik `AKSEN` berjari-jari ±4,8 px di tengah, `createPattern(ubin, 'repeat')`, isi ke lingkaran (`halftone`) atau pita selebar panel setinggi ±170 px (`.halftone.pita`).
  - `.lingkaran` / `.segitiga` → `arc` / segitiga 140×120 isi `AKSEN`.
  - `.selotip` → pakai `SELOTIP` (PNG netral, tidak bergantung aksen), atau gambar sendiri: 240×62, garis 18 px dua warna krem α .78, tepi sobek dari poligon `clip-path` di CSS, bayangan 1 px α .15.
  - `.cap` → `arc` garis 5 px `AKSEN` + dua baris Bebas Neue, miring −10°.
  - `.judul`, `.label`, `.sub` → ukuran di bagian Tipografi dan Caption.
- **Elemen PNG di `asli/aset/elemen/`**: `selotip-washi.png` netral dan boleh langsung dipakai. `halftone-*`, `lingkaran-aksen`, `segitiga-aksen`, `cap-arsip`, dan `latar-panel-9x16` berwarna vermilion. Untuk aksen lain, gambar ulang dengan kode di atas, atau warnai ulang di kanvas cadangan (gambar PNG, lalu `globalCompositeOperation = 'source-in'` dan isi `AKSEN`). Semuanya juga boleh dijadikan patokan ukuran.
- **Guntingan untuk subjek baru**: gambar di kanvas sebagai ilustrasi bergaya gravur. Gambar CC0 kopi/kapal/teko di `asli/aset/guntingan/` dan `asli/aset/asli/` hanya contoh mutu, bukan isi video. Caranya:
  1. Bentuk dasar dari `Path2D` (string path SVG boleh), isi `#F6F1E4` atau arang untuk bagian gelap, garis tepi arang 2,5–3 px.
  2. Bayangan gravur: arsir garis sejajar 1,2 px berjarak 5–7 px (silang untuk bagian tergelap), diklip ke bentuknya. Sorotan berupa garis putih tipis di bidang arang (seperti urat daun kopi).
  3. Tepi stiker: di kanvas cadangan berpadding 30 px, gambar siluet bentuk 24 kali di lingkaran berjari-jari 6 px. Isi hasilnya `#FAF7EE` dengan `source-in`, lalu gambar ilustrasinya di atas. Hasilnya tepi rata dan halus, tidak bertangga.
  4. Bayangan jatuh dibakar sekali: saat menggambar kanvas stiker ke kanvas guntingan akhir, set `shadowColor rgba(0,0,0,.32)`, `shadowBlur 10`, `shadowOffsetX 6`, `shadowOffsetY 10`.
  Setiap guntingan dibuat sekali di `siapkanLapis()`. Per frame cukup `drawImage` dengan transform (posisi, miring, skala push-in).
- Urutan lapis per frame: bingkai+panel (cadangan) → klip panel { halftone → bentuk aksen → guntingan pendamping → guntingan utama → selotip → elemen hidup → cap → label → judul } → caption (di luar klip, tidak ikut kamera).
- Elemen hidup (uap, ombak, bendera) digambar per frame, tetapi tetap bergaya guntingan (isi putih tulang + garis arang + tepi stiker tipis). Bentuknya sederhana agar ringan.
- Kinerja: per frame cukup ±6–10 `drawImage` dari kanvas cadangan. Jangan memakai `ctx.filter` blur atau `shadowBlur` per frame (bayangan sudah dibakar). Pola halftone dan grain dibuat sekali.
- Periksa sebelum render penuh: gambar diam di awal dan tengah setiap panel, lembar kontak 6 gambar, dan uji layar kecil 360 px. Pastikan aksen sama di semua panel, tepi stiker halus, caption tidak menabrak subjek/judul, dan cut jatuh tepat di kata pertama.
