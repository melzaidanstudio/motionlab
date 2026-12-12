# Gaya 173 — Bedah Klasik (Benda Dibelah 3D)

Ringkas: Explainer tegak ±40 dtk yang "membedah" satu benda sehari-hari. Benda dibangun ulang sebagai model 3D bergaris tinta di ruangan ubin abu-abu hangat, lalu tepat pada kata "Kita bedah." dinding depannya bergeser lepas dan isinya terlihat. Bagian-bagian bergerak mengikuti narasi, angka besar mono di HUD (dengan grafik garis kecil dan badge status berwarna) selalu cocok dengan gerak 3D, judul langkah bernomor di kiri atas dengan satu kata merah, caption karaoke berpil gelap dengan sorot kuning, dan stiker onomatope ("BYUR!", "KLEK!", "RAPAT!") pada setiap bunyi atau pengungkapan.

Cocok untuk: "kok bisa ...?" dan "kenapa ...?" tentang benda yang ada di rumah, dapur, garasi: mekanisme yang benar-benar bergerak dan terlihat (pelampung, katup, pegas, tuas, roda gigi, pemantik, kunci, rem). Seri yang pas: **Kok Tahu?** (nozzle SPBU berhenti sendiri, pelampung toren, pompa air otomatis, timbangan, speedometer jarum), **Tanpa Listrik** (pulpen cetek, gembok, sabuk pengaman, pentil ban, door closer), **Dapur Ajaib** (kompor gas ceklek, regulator LPG, tutup botol saus), **Garasi** (rem cakram, busi, shock absorber, kopling), **Rumah** (leher angsa kloset, keran tuas, saklar ceklek, payung otomatis). Tidak cocok: cerita bertokoh, psikologi, berita, sejarah, data/peta, benda yang isinya hanya papan elektronik (penonton jauh lebih sedikit; pilih mekanisme yang kelihatan bergerak), apa pun yang butuh wajah manusia.

Bedah lengkap: `asli/gaya.md` dan `asli/referensi/`; kode rujukan: `asli/kode/`

## Palet
- Kertas (latar halaman, tirai atas/bawah) `#f4f4f1`. Teks utama `#17191e`, teks kedua/satuan `#6b7079`.
- Ruangan 3D (`K.room()`): dinding ubin `#dcd8cd` bernat `#c3bdb0` (garis nat 6 px per ubin), lantai ubin lebih gelap `#bdbab2` bernat `#a7a39a`. Benda harus terpisah jelas dari ruangan.
- Benda: keramik/plastik putih `#f2f2ef`, sisi dalam benda putih lebih gelap `#d9dcdd` (supaya tidak larut ke kertas), logam abu `#8c96a2` / `#9aa1ab` / `#b8bdc6`, karet gelap. Abu-abu dan polos untuk semua yang tidak sedang diceritakan.
- Penampang belah: arsir diagonal `#aab4c0` bergaris `#8793a2` (garis 7 px tiap 48 px di tekstur 128).
- Tinta garis `#15171b`.
- **Kode warna tetap di setiap film** (`K.KODE`): merah `#e5484d` panas/listrik, hijau `#2a9d5c` aman/normal, biru `#2f6fe4` magnet dan aliran air/udara, **kuning `#ffc21a` = "bagian ini, sekarang"** (menyala saat narator menyebutnya), oranye `#ff7a1a` lebih panas dari seharusnya. Warna jenuh HANYA pada bagian cerita.
- Air: tembus pandang biru diwarnai dari belakang (`side: BackSide`) + bidang permukaan tembus + garis tepi biru, gelembung titik putih ber-seed. Aliran = titik biru bergerak, bukan hanya garis putus.
- HUD status: hijau `#2a9d5c` (PENUH, TERKUNCI, AMAN), oranye `#c4620f` (MENGISI, PROSES), merah `#e5484d` (MENGURAS, BOCOR). Badge netral `#6b7079`.
- Kata merah di judul `#e5484d`. Sorot caption kuning `#ffd43b` dengan huruf `#16181d`. Pil caption dan label `#1e2026`.
- Stiker: isi putih, kontur + bayangan padat biru `#2f6fe4`, merah `#d93a3f`, atau hijau `#22874f`.

## Tipografi
- Dua keluarga: **Inter** (sudah ada di `C:/Users/Zai/MotionLab/assets/fonts/inter/`) untuk judul, caption, label, stiker, kartu; **JetBrains Mono** untuk angka HUD, satuan status, badge (ambil dengan `get_font.py`, lihat bawah).
- Judul kiri atas: x 64, puncak y 196, lebar 952, Inter 700, 60 px, tinggi baris 1,12, spasi huruf −0,025 em, maks 2 baris. Satu kata/frasa kunci merah (`*kata*` di naskah beat). Judul langkah bernomor: "1 · Karet penutup terangkat", "2 · Pelampung turun, katup buka" … lalu judul tips ("Air ngalir terus? Cek karetnya") dan judul penutup ("Bukan sensor. Pelampung.").
- HUD (x 64, y 372, tinggi 96): angka JetBrains Mono 700, 88 px, spasi −0,04 em, koma desimal ("5,4"), diikuti satuan Inter/mono 400 34 px `#6b7079` ("liter", "psi") jarak 10 px. Grafik garis (sparkline) 300 × 56 px mulai x 436, y 394: garis dasar putus-putus `#c9cbd1` 2 px, garis nilai 4 px berujung bulat warna status, titik r 6 di ujung kanan; menampilkan 10 dtk terakhir nilai HUD. Badge status di kanan (rata kanan x 1016, y 382): pil JetBrains Mono 700 30 px kapital, spasi 0,06 em, putih di atas warna status, padding 8/20. Di bawahnya keterangan mono 28 px `#6b7079` ("katup tutup", "pompa 34 psi").
- Badge kecil (mis. "GERAK CEPAT 4×"): x 436, y 454, mono 700 28 px putih di atas `#6b7079`, pil.
- Label bagian: pil `#1e2026` sudut 14 px, padding 10/18, Inter 700 28 px kapital putih, spasi 0,05 em, dengan panah "TEKS →" (label di kiri titik) atau "← TEKS" (di kanan), berjarak 18 px dari titik jangkar 3D.
- Stiker onomatope: Inter 900 miring 112 px (boleh 80–120), putih, kontur 5 px + bayangan padat 8 px ke bawah warna stiker + bayangan lembut 14/22 px. Kapital: BYUR!, KLEK!, TUK., RAPAT!, PSS!, BLUB!, BOCOR!, TANPA LISTRIK.
- Kartu angka: kiri x 64, lebar 470, putih, sudut 24, padding 26/30, bayangan `0 18 50 rgba(20,24,40,.16)`; kepala 28 px 700 kapital `#6b7079` spasi 0,08 em; baris dengan batang 18 px (kuning/biru) + angka mono 28 px; hasil 34 px 700 di bawah garis putus `#d9dade`, angka hasil merah.

## Gerak & kamera
- **3D sungguhan** (three.js), satu ruangan, satu benda, satu kamera kontinu. Garis tinta di setiap siluet: sisi datar pakai garis lipatan (`edges`, sudut 30–50°), benda bulat pakai siluet hull (bola dan torus hanya hull). Tebal 4,2 px di 1080 lebar, 2,2–3,2 px untuk bagian kecil. Bagian tanpa tinta terlihat ditempel.
- Cahaya: hemisfer putih/`#8d939c` 1,25 + kunci putih 2,5 dari kiri atas (−5, 9, 7) + isi kebiruan `#dfe8ff` 0,55 dari kanan. Material Lambert (tanpa kilap), tanpa bayangan jatuh. Atas terang, sisi kanan teduh.
- Kamera dari tabel kunci (posisi + target) yang diinterpolasi kurva Hermite monoton di koordinat bola di sekitar target: lewat setiap kunci, tanpa melampaui, gerak melengkung seperti dolly yang sedikit mengorbit. Satu kunci di awal gerak, satu di akhir (pindah 0,6–1,2 dtk); jarak di antaranya = drift pelan. Lensa sempit fov 28, zoom 1,6 untuk bidik lebar, `viewOffsetY` 150 (gambar diangkat ke pita panggung).
- Pola kamera: buka dekat pada benda tertutup (frame 0), tarik mundur untuk konteks, lalu "menyelam" ke mekanisme saat dibelah, close-up memenuhi pita dengan bagian yang sedang dijelaskan (tepi terpotong boleh), dan bidik penutup memusatkan bagian pahlawan.
- **Pembelahan** tepat pada kata "Kita bedah.": dinding depan bergeser lepas sambil memudar, tutup terangkat (0,8 dtk, smoothstep). Dinding potong tebal dengan muka penampang berarsir. Belah hanya di bagian mekanisme; sisa cangkang tetap supaya benda tetap dikenali.
- **Diam saat bagian kecil bergerak:** kalau kamera ikut bagian yang bergerak, geraknya hilang di layar. Kunci awal dan akhir sama posisinya selama gerak penting.
- Gerak kecil dilebihkan supaya terbaca (tulis sebagai *dimodelkan*), dengan titik aliran yang mengalir lewat celah. Gerak berbobot: ancang-ancang sebelum tekan, sedikit memantul setelahnya (pegas teredam bentuk tertutup).
- Bagian yang sedang disebut menyala kuning (masuk/keluar 0,4 dtk). Panah gaya harus menyentuh bagian yang didorong.
- Lapisan 2D: judul masuk naik 26 px + muncul 0,22 dtk, keluar naik 14 px 0,14 dtk. Stiker meletup pegas (skala 0,35 → 1 dengan pantulan, miring −9°/+8° bergantian, lalu terbang naik 30 px dan pudar 0,2 dtk). Kartu naik 30 px dengan pegas lembut, skala 0,96 → 1. Label pudar 0,18 dtk di jendela katanya dan otomatis hilang bila titiknya keluar pita panggung (y 500–1170). Angka HUD berubah halus dari fungsi keadaan yang sama dengan gerak 3D.
- Sesuatu berubah tiap 1,5–2 dtk: kamera, sorot kuning, angka HUD, stiker, label, kartu.
- Detail buatan tangan: pelat spesifikasi dan angka tercetak di bagian (decal), kepala sekrup, rusuk, sambungan, keausan (kerak kapur, karet menggelap) bila cerita butuh. Jangan pernah logo merek.

## Tempo & struktur
- 35–45 dtk, 95–130 kata, kalimat 2–8 kata, bahasa Jakarta santai (nggak, udah, kok, kayak). Tanpa jeda mati: setiap kalimat memulai visual baru; kalimat tanpa gambar dibuang.
- 10 ketukan:
  1. **Hook 0–2 dtk**: benda disebut dalam 3 kata pertama + kontradiksi. Onomatope boleh jadi kata pertama ("Byur!", "Pss, pss, pss."). Frame 0 = sampul: benda tertutup, pertanyaan besar di judul, angka di HUD. Tidak pernah hitam atau logo.
  2. **Pemakaian biasa + paradoks 2–8 dtk**: "Nggak pakai listrik, nggak pakai sensor. Kok tahu udah penuh?" + stiker TANPA … . Angka di HUD sejak detik pertama.
  3. **"Kita bedah." ±8 dtk**: kalimat tanda tangan; pembelahan terjadi di kata ini.
  4–7. **Mekanisme 3–5 langkah 9–30 dtk**: satu aksi per kalimat, setiap bagian dinamai saat ditunjukkan (label + sorot kuning), judul bernomor berganti tiap 4–6 dtk. Satu "loop terbuka" sekitar dtk 12 membantu ("tapi ada satu bagian yang aneh…").
  8. **Angka** (di dalam 4–7): satu hitungan/perbandingan di kartu ("lengan 10× lebih panjang", "33 psi ≈ 3× lebih padat").
  9. **Tips praktis 30–37 dtk**: yang bisa dicoba hari ini ("Teteskan air sabun ke pentil. Ada gelembung? Inti pentilnya bocor.").
  10. **Reframe 3–4 dtk terakhir**: dua kalimat pendek menjawab hook ("Jadi itu bukan sensor. Itu pelampung."). Frame terakhir mirip frame pertama supaya putar ulang terasa mulus.
- Aturan fakta: setiap angka di `<EP>/FACTS.md` diberi tingkat **resmi** (sumber resmi: manual pabrik, datasheet, paten, standar), **media** (berita/ulasan), atau **dimodelkan** (dibuat hanya untuk animasi). Angka *dimodelkan* tidak pernah diucapkan sebagai fakta. Mekanisme yang digambar = varian yang paling umum dimiliki orang Indonesia sekarang, ukuran sesuai aslinya; bentuk boleh disederhanakan, mekanisme tidak ("kok beda sama punyaku?" mematikan kepercayaan). Bila dua varian sama umum, tanyakan pemilik.
- Angka di naskah ditulis untuk layar, dieja untuk narator kalau perlu (`{33 psi|tiga puluh tiga psi}`), supaya caption benar dan suara lancar.

## Caption & teks layar
- Caption karaoke di tengah bawah: puncak blok y ±1188, lebar maks 900, rata tengah. Kelompok 3 kata (`caption_words` 3) dalam satu pil `#1e2026` sudut 18 px, padding 10/20, Inter 700 56 px, tinggi baris 1,62, spasi −0,01 em. Kata belum/sudah diucap putih α .42; kata yang sedang diucap: latar kuning `#ffd43b` sudut 10 px, huruf `#16181d`. Kelompok muncul meletup 0,16 dtk (naik 18 px, skala 0,94 → 1, back-out) dan hilang 0,1 dtk sebelum kelompok berikut.
- Zona layar: judul + HUD memiliki 470 px teratas (tirai kertas `#f4f4f1` padat sampai y 470, memudar habis di y 640); subjek hidup di pita y ±520–1180; caption y ±1190–1330; tirai bawah 360 px memudar ke kertas (penuh di 85 %).
- Label tidak boleh di bawah tirai judul atau di pita caption: balik `side` atau geser kamera. Jangkarkan label pada bagian yang terlihat dari benda.
- Stiker hanya pada bunyi atau pengungkapan, y 600–780, tidak pernah menutupi bagian pahlawan di momen kuncinya (geser `y`, kecilkan ukuran).
- Teks layar sama dengan naskah; satu kata merah per judul; judul terbaca sendiri, ≤ 2 baris.
- Nama akun dari data/brand.json kalau diisi: kecil di frame penutup atau pojok bawah, Inter, `#6b7079`. Sumber angka di caption posting, bukan di layar.

## Suara
- Narasi Speko gaya **semangat** (penasaran dan santai seperti teman yang baru membongkar sesuatu; bahasa lisan, sedikit naik di "Kita bedah." dan di kalimat penutup). Satu suara, tanpa presenter. Narasi dan waktu kata dibuat oleh MotionLab (`audio/narasi.wav` + `transcript.json`).
- Musik opsional dan pelan: penasaran-jenaka 100–120 BPM (pizzicato, marimba, ukulele, bas tipis), disintesis lokal atau musik bebas royalti milik pemilik, sekitar −27 LUFS di bawah suara, **dipotong pada kalimat penutup**. Tidak pernah lagu komersial.
- SFX sedikit dan tepat, masing-masing punya sebab di layar, 3–6 dB di atas dasar: `synth tick` untuk KLIK/KLEK tuas dan katup, `synth pop` untuk stiker/kartu, `synth thud` untuk benda jatuh/menutup (TUK.), `synth whoosh short` saat menyelam ke potongan, `synth air bed` untuk desis udara/air (dari `C:/Users/Zai/MotionLab/assets/sfx-sintetis/`). Bunyi air/udara rekaman CC0 lebih bagus bila tersedia (cara di skill motlab `references/sound-and-music.md`, catat di `CREDITS.md`).
- Loudness akhir −14 LUFS ±1, puncak sejati ≤ −1,5 dBTP.

## Wajib
- Ruangan ubin abu-abu hangat, benda 3D bergaris tinta di setiap siluet, warna jenuh hanya pada bagian cerita, kode warna tetap (kuning = bagian ini sekarang).
- Pembelahan tepat di kata "Kita bedah." dengan dinding potong berarsir.
- Judul kiri atas bernomor dengan satu kata merah; HUD angka mono besar + sparkline + badge status yang **selalu cocok** dengan yang terlihat di 3D (dibaca dari fungsi keadaan yang sama).
- Caption karaoke 3 kata berpil gelap dengan sorot kuning.
- Setiap bagian diberi label saat disebut; minimal satu kartu angka; stiker pada bunyi.
- Frame 0 sudah memperlihatkan benda + pertanyaan + angka; frame terakhir memusatkan bagian pahlawan dari kalimat penutup.
- Mekanisme varian umum di Indonesia, angka bertingkat sumber di `FACTS.md`.
- Sebelum render, nilai dengan rubrik juri (`asli/referensi/juri.md`: hook, tempo, kejelasan, akurasi, tampilan, suara, penutup); nilai total = item terendah, render hanya bila ≥ 8, sebaiknya dinilai subagen segar yang hanya melihat frame, naskah, dan rubrik.

## Jangan
- Jangan logo merek, jangan wajah atau tokoh manusia.
- Jangan kamera mengikuti bagian kecil yang bergerak; jangan gerak kecil yang tidak terlihat (lebihkan, tandai *dimodelkan*).
- Jangan label tertutup tirai judul atau masuk pita caption; jangan stiker menutupi bagian pahlawan.
- Jangan HUD yang bertentangan dengan gambar; jangan angka *dimodelkan* disebut sebagai fakta.
- Jangan bagian tanpa tinta, bagian melayang, celah di sambungan, z-fighting (perbesar 4× tiap sambungan di gambar diam sebelum lanjut).
- Jangan warna cerah di mana-mana; jangan latar gelap atau berwarna (latar selalu ruangan ubin + kertas).
- Jangan `Math.random()`, jangan apa pun yang menumpuk antar frame (TAA, akumulasi AO, fisika yang dilangkahkan per frame): frame dirender tidak berurutan. Semua bentuk tertutup dari `t`.
- Jangan memakai topik tangki kloset atau pentil ban dari contoh sebagai video jadi, dan jangan menyalin kalimat naskah contoh; topik baru atau sudut baru untuk benda yang sudah sering dibahas.

## Contoh frame
- `asli/contoh-1.jpg` — lembar kontak contoh tangki kloset (45 panel): hook "Kok tangki kloset tahu kapan *penuh*?" dengan stiker BYUR!/TANPA LISTRIK/TANPA SENSOR di atas tangki tertutup, pembelahan pada "Kita bedah.", langkah bernomor 1–6, pelampung kuning dengan lengan tuas, karet penutup merah, kartu "TUAS PELAMPUNG / Dorongan 10× lipat", status MENGURAS/MENGISI/PENUH/BOCOR HALUS, penutup "Bukan sensor. *Pelampung.*".
- `asli/contoh-2.jpg` — lembar kontak contoh pentil ban (45 panel): roda motor tubeless, close-up ke inti pentil yang dibelah dua (`latheSection`), titik udara biru mengalir saat dipompa, panah gaya biru saat tekanan menutup karet, kartu "KEPADATAN UDARA", HUD psi dengan status TERKUNCI/MENGISI/BOCOR, tips air sabun dengan stiker BLUB!.
- `asli/contoh-3.jpg` — tiru: satu frame utuh (kloset, langkah 6) — judul "6 · Sampai garis: *katup tutup*", HUD "6,0 liter" + sparkline hijau + badge PENUH, tangki terbelah dengan air biru berbintik, label "GARIS AIR →" dan "← KATUP AIR MASUK", stiker RAPAT! biru, caption "katup ketutup *rapat.*" bersorot kuning, kloset putih bergaris tinta di ruangan ubin.
- `asli/contoh-4.jpg` — tiru: close-up mekanisme kecil (pentil, langkah 1) — badan pentil terbelah berarsir, inti kuning dengan pegas, titik udara biru turun lewat celah, badge MENGISI oranye, caption "angin *masuk.*".

## Membangun di motlab
- Mesin: motlab, kanvas HTML **1080 × 1920, 30 fps**, kontrak halaman motlab (`renderAt(t)`, `TOTAL`, `ready`). Mulai dari `C:/Users/Zai/MotionLab/.claude/skills/motlab/templates/template-three.html` dan baca `C:/Users/Zai/MotionLab/.claude/skills/motlab/references/engine-3d.md` ("Real models with three.js"). Ubah ke potret: `W = 1080, H = 1920`, CSS kanvas `aspect-ratio: 9 / 16`; hapus kotak contoh, `RoomEnvironment`, lantai bayangan, ACES tone mapping, dan `scene.background` (kit memakai cahaya dan warna jernihnya sendiri, `outputColorSpace = SRGBColorSpace`, `setClearColor(0xf4f4f1)`). three.js berjalan di kanvas WebGL sendiri yang disalin ke `#c` tiap frame; semua lapisan 2D digambar di `#c` sesudahnya.
- **Impor three.js:** satu salinan three lewat import map halaman motlab (`"three"` dan `"three/addons/"`, seperti di `template-three.html`; bila studio menyediakan salinan three lokal di folder episode, arahkan import map ke sana). Di semua file kit ganti impor URL `https://cdn.jsdelivr.net/npm/three@0.184.0/+esm` dan `.../examples/jsm/...js/+esm` dengan `import * as THREE from 'three'` dan `import { LineSegments2 } from 'three/addons/lines/LineSegments2.js'` (juga `LineSegmentsGeometry`, `LineMaterial`, `Line2`, `LineGeometry`, `geometries/RoundedBoxGeometry.js`). Jangan pernah dua salinan three di satu halaman. Tidak ada GSAP, tidak ada pustaka lain.
- Salin kit dari `asli/kode/kit/` ke `<EP>/scenes/kit/` (impor relatif) dan port:
  - `look.js` → hampir apa adanya: `makeRenderer` (tetap `preserveDrawingBuffer: true`), `makeKit` (cahaya, `part` dengan `edges` LineSegments2 dan `hull` shader siluet, `group/box/rbox/cyl/sphere/ring/lathe/extrude/tube`, `room`, `cutBox` berarsir, `decal`, `flowLine`, `line`, `setOpacity`, `canvasTex`, `KODE`). `LineMaterial.resolution` dan uniform `res` pada hull = ukuran frame dalam piksel CSS (1080 × 1920) supaya tebal tinta 4,2 px benar.
  - `camera.js` → apa adanya (`makeCameraPath(keys, { zoom })`). Kunci kamera `{ t, pos, target }`, `t` dihitung dari waktu kata.
  - `motion.js` → apa adanya (`clamp01, lerp, sm, ease, easeOut, pulse, windows, spring` pegas bentuk tertutup, `hash` acak ber-seed, `curve`). `parts.js` → apa adanya (`spring, gear, hexNut, screw, magnet, pipe, hinge, arrow, latheSection, halfRing`).
  - `runtime.js` → menjadi isi `renderAt(t)` halaman: `M.update(t)` → `camPath(camera, t)` → `renderer.render` → salin WebGL ke `#c` → gambar lapisan 2D. Kamera `PerspectiveCamera(fov 28, 1080/1920, near, far)` dengan `setViewOffset(W, H, 0, 150, W, H)`. Fungsi `toScreen` (proyeksi titik 3D ke piksel) dipakai untuk label. Pemudaran label di luar pita (`bandTop` 500, `bandBottom` 1170) dipertahankan.
- **Per episode** tulis dua file baru di `<EP>/scenes/episode/`, dengan pola contoh `asli/kode/kloset/` dan `asli/kode/pentil-ban/`:
  - `state.js` DULU: fungsi murni dari `t` untuk besaran fisik (tinggi air, sudut, tekanan) dan sudut bagian, dijangkarkan ke `marks` (waktu kata). `hud(t)` mengembalikan `{ value, status, color, sub, text? }` dari fungsi yang sama dengan gerak, jadi angka dan gambar tidak pernah bertentangan. Juga `cutaway(t)` (pembelahan di kata "Kita") dan fungsi sorot fokus per bagian.
  - `model.js`: `build(K, { camera, data })` membuat bagian sekali (satuan tetap: 1 = ±10 cm untuk benda besar, 1 = 1 cm untuk benda kecil dengan `K.room({ scale })` dan `near/far` disesuaikan), mengembalikan `{ anchors: { nama: () => Vector3 }, update(t) }`. Rencanakan dulu 6–15 bagian, mana yang bergerak, poros dan sumbunya, variabel keadaan yang menggerakkannya.
  - GLB hanya untuk bentuk organik atau bagian presisi yang banyak (bagian bergerak diberi nama, titik asal di poros), dimuat `GLTFLoader` dari `three/addons/`, lalu diberi `K.mat` + tinta. Sumber model harus milik pemilik atau berlisensi jelas (CC BY dicatat di `CREDITS.md`).
- **Timeline = `beats.json` versi studio:** pakai struktur `asli/kode/kloset/beats.json` (`marks`, `judul`, `badge`, `stiker`, `kartu`, `label`, `kamera`, `sfx`, `hud`, `zoom/fov/viewOffsetY/near/far`, `caption_words`) sebagai objek JS di halaman, dengan jangkar kata (`"bedah"`, `"karet#2"`, `"lipat>"` = akhir kata, `"Kita+0.08"`, `"@12.5"`, `"end"`). Jangkar diselesaikan ke detik dari `window.WAKTU` / `transcript.json` (cocokkan kata tanpa huruf besar/kecil dan tanda baca; `#n` = kemunculan ke-n). Suara baru dari naskah yang sama otomatis menggeser semua kejadian. Periksa daftar kata `transcript.json` dulu: "Air" juga cocok dengan "air" di tengah kalimat.
- **Lapisan 2D di `#c`** (port dari CSS `asli/kode/template/stage.tpl.html` dan `captions.tpl.html`; semua angka ukuran/warna di bagian Tipografi dan Caption di atas): urutan gambar = salinan WebGL → tirai atas (gradien `#f4f4f1` padat 0–470, pudar ke 640) → tirai bawah (360 px) → label (pil dengan `roundRect`, posisi dari `toScreen`) → judul → HUD (angka, satuan, sparkline `polyline` 41 titik dari `hud(t − 10 … t)`, titik, badge, keterangan) → badge → stiker (kontur `strokeText` 5 px lalu `fillText`, bayangan padat digambar sebagai salinan geser 8 px) → kartu → caption. Animasi masuk/keluar judul, stiker, kartu, label mengikuti rumus `runtime.js` (fungsi `t`, tanpa GSAP). Caption lewat `scenes/caption.js` dari `transcript.json`, tampilan diubah ke pil karaoke 3 kata di atas. Elemen DOM boleh untuk uji cepat, tetapi hasil akhir digambar ke kanvas.
- Font: Inter dari `C:/Users/Zai/MotionLab/assets/fonts/inter/`; JetBrains Mono dengan `python "C:/Users/Zai/MotionLab/.claude/skills/motlab/scripts/get_font.py" get "JetBrains Mono" "wght@400..700" --out "<EP>/assets/fonts"`. Tunggu `'700 60px Inter'`, `'900 italic 112px Inter'`, `'700 88px "JetBrains Mono"'` di `ready` sebelum melukis decal dan teks.
- Ketajaman & kinerja: kit merender WebGL di `pixelRatio` 2 (supersampel) supaya tinta halus; pertahankan untuk render akhir (WebGL 2160 × 3840 diperkecil ke `#c`), boleh 1 untuk pratinjau. `SUB = 1` (tanpa blur gerak). Tanpa bayangan jatuh, material Lambert, jadi ringan; yang mahal hanya garis tinta pada mesh padat: sederhanakan mesh sebelum `EdgesGeometry`. Bentuk statis (ruangan, cangkang) dibuat sekali di `build`.
- Determinisme: semua dari `t`; acak hanya `hash(i, k)`; tidak ada `Date.now`, `requestAnimationFrame`, `THREE.Clock`, atau keadaan yang dibawa antar frame (frame dirender tidak berurutan).
- Pemeriksaan: gambar diam satu per ketukan + lembar kontak 1 fps (seperti `asli/contoh-1.jpg`); potong dan perbesar 4× setiap sambungan dengan ffmpeg crop; cek label tidak di bawah tirai, caption tidak menutupi bagian yang dijelaskan, HUD cocok dengan gambar di tiap ketukan. Lalu nilai dengan rubrik juri dan perbaiki sampai ≥ 8 sebelum render.
