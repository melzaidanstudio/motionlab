# Gaya referensi: mf-kartun-cel ("Kartun Cel Cerah", Motion Format)
Sumber: Resep Gaya Motion Format v2 (kelas berbayar milik pemilik, **pakai pribadi, jangan dibagikan**), resep
`kartun-cel` + adegan contoh "Kenapa iris bawang bikin nangis?" (tokoh LARAS, dapur pagi). Akar seri asli: Reels dialog
"Kiamat zombie 2" dan "Bunglon tidak sedang menyamar".

Bahan siap pakai di studio:
- Templat adegan: `pustaka/mf/kartun-cel.html` (port patuh kontrak render3d, deterministik, lokal)
- Mesin 2D bersama: `pustaka/mf/_2d/` (`core.js`, GSAP 3.12.5, font lokal + `fonts/LISENSI.txt`)
- Pemasang: `pustaka/mf/_2d/pasang_2d.py` · pembuat contoh: `pustaka/mf/_2d/buat_contoh_2d.py`
- Contoh hasil mesin studio: `pustaka/mf/contoh/kartun-cel.mp4` (3,2 dtk, hook `komik`), `kartun-cel.jpg` (2,8 dtk)

Kerabat: gaya 6 (`referensi/token-listrik`, toon 3D cel-shaded) dan gaya 2 (threads-dfacry). Gaya ini 2D penuh dengan
TOKOH anime yang bicara lewat balon kata. Jangan dicampur dengan toon 3D dalam satu video.

## Elemen WAJIB studio
Nama akun dari `brand.json`: **@jaditauaku** (brand `jaditauaku`).
1. **Hook beranimasi** (`pustaka/hook/`, baca README) lewat `STUDIO.hook` di adegan PERTAMA. Gaya hook: `komik` (bawaan
   gaya ini) atau `brutal` (topik lucu/"nggak nyangka"). Judul 3 baris bawaan gaya otomatis disembunyikan
   (`sembunyiBilaHook: '#judul'`), karena hook = judul. `tahan` kosong (dicari "bongkar" di semua baris CUES).
   Hapus `intro_cover`; isi `hook_teks`.
2. **Kalimat hook** diucapkan TOKOH: "Kamu tau ga? [aksi sehari-hari] bikin [akibat aneh]. Kok bisa? Yuk, kita bongkar."
   Visual hook tetap milik gaya: aksi dekat yang dikenal semua orang (zoom 2) lalu crane naik ke wajah.
3. **Watermark** `style.watermark: "auto"` (JADITAUAKU kanan bawah, build.py).
4. **Cover IG** = still puncak hook (`pustaka/hook/ambil_cover.py`). Pastikan wajah tokoh + benda topik terlihat di
   bawah hook; kalau belum, `--t` di detik ekspresi paling kuat (mis. zoom kejut + hook masih tampil).
5. **Sumber**: balon kata menempati y ±1350-1540, jadi footnote `source` ditaruh di ATAS (`sourceBottom 1690` → y ±190-225).
   Sumber per baris: gambar `#src` kecil di adegan (bukan di zona balon).
6. **Caption IG** oleh tim-sosmed; baris pertama = kalimat tokoh yang lucu/kaget. Penutup video boleh kartu "Kamu tim …?".

## Ringkasan satu paragraf
Kartun ala anime siang hari: garis tinta plum tegas, bayangan cel 3 nada bertepi keras, warna jenuh, latar 7 lapis
paralaks tanpa garis, dan seorang tokoh remaja/dewasa (±6 kepala, BUKAN chibi) yang menjelaskan lewat balon kata dengan
mulut bergerak mengikuti suara. Ekspresi berganti cepat (kaget → perih → yakin), ada zoom kejut ke wajah + garis fokus,
dan dunia mikro dibuka lewat lensa pembesar. Penonton merasa diajak ngobrol oleh tokoh, bukan diceramahi narator.

## Cocok · tidak cocok
- **Cocok:** "kenapa …?" sains sehari-hari yang dibawakan tokoh (bawang bikin nangis, kuping berdenging, perut keroncongan),
  mitos vs fakta, tips hidup, psikologi perilaku sehari-hari, cerita lucu berpelajaran. Pas dengan pilar "cara kerja benda"
  dan "psikologi perilaku orang Indonesia".
- **Tidak cocok:** berita duka, bencana, kriminal, politik (tokoh ceria terasa meremehkan), data rumit, mesin yang dibongkar
  per bagian (pakai gaya 6/isometrik), peta, iklan wajib tanpa tokoh.
- Ditolak Motion Format: tokoh bulat/chibi.

## Format (durasi, tempo, kata)
| | Resep MF | Untuk kita |
|---|---|---|
| Durasi | Shorts 30-60 dtk | 30-50 dtk |
| Tempo | dialog ±13 huruf/dtk (lebih panjang dari dugaan) | ±2,2 kata/dtk; hitung huruf sebelum TTS |
| Kata | Shorts 30 dtk ≈ 400 huruf | 65-110, maks 115 |
| Kata pertama | 0,3 dtk | 0,3 dtk |
| Jeda | buang jeda > 0,3 dtk | default 0,25, tanya 0,35 |

## Struktur naskah (per detik, sudah termasuk hook studio)
| Detik | Adegan | Pola | Kamera |
|---|---|---|---|
| 0-2 | Hook aksi (WAJIB) | tokoh: "Kamu tau ga? [aksi] bikin [akibat]." | dekat ke tangan/benda (zoom 2) → crane naik |
| 2-5 | Masalah muncul | "Aduh… kok [akibat]?! Yuk, kita bongkar." | sedang, goyang halus; tanda "!" |
| 5-6 | Punchline emosi | (ekspresi, tanpa kata baru) | **zoom kejut** ke wajah + garis fokus; mata "> <" |
| 6-16 | Penjelasan 1 | "Jadi gini, [benda] itu..." | tarik balik lebar; tokoh menunjuk, **lensa pembesar** ke dunia mikro, label |
| 16-28 | Penjelasan 2 | proses langkah demi langkah | whip pan ke lokasi/diagram kedua |
| 28-40 | Bukti/angka | satu angka bersumber | dorong pelan, chip angka besar |
| 40-48 | Solusi/tips | "Makanya, coba [tips]." | tokoh mempraktikkan, ekspresi senang |
| 48-52 | Penutup | kalimat pamungkas + "Kamu tim …?" | crane mundur |

Contoh pola hook (bukan jiplakan):
- "Kamu tau ga? Habis makan pedas, kuping ikut panas. Kok bisa? Yuk, kita bongkar."
- "Kamu tau ga? Kita lebih gampang inget lagu daripada rumus. Kenapa coba? Yuk, kita bongkar."

## Gaya bahasa
- Suara TOKOH, bukan narator: ekspresif, sedikit lucu, orang pertama ("mataku", "aku kira…").
- Kalimat pendek 4-10 kata, satu balon maks 8 kata. Seruan & tanya ("Aduh…", "Lho?", "Nah!").
- Format dialog 2 tokoh (opsional): satu salah paham/panik, satu kalem tahu jawaban; giliran 1-2 kalimat.

## 7 hal yang membentuk gaya
### 1. Kamera
- 2D dengan `pasang(ctx, cam, d)` 7 lapis paralaks: langit .04, matahari .06, awan .12, bukit/kota .22, pohon .4, dinding .88,
  tokoh & meja 1, daun depan kabur 1,35. Tabel `KAM` crane/dolly lambat.
- **Zoom kejut** 0,3 dtk → tahan ±0,6 → tarik balik 0,45 (1× per 10-15 dtk) + garis fokus. Getar 5 px saat benturan.
- Whip pan + garis kecepatan antar adegan.

### 2. Cahaya
- Siang dari **kiri-atas**; sinar matahari diagonal (`screen`), debu cahaya melayang, bayangan tokoh lembut di dinding,
  vinyet biru ≤ .22, butiran `grainOn(.05)`.

### 3. Palet (set A "Dapur pagi")
| Elemen | Warna |
|---|---|
| Langit | `#2B9BF4 → #7CC8FF → #D4F1FF` |
| Awan | `#FFFFFF #DCEBFF #A9C3EE` |
| Dinding | mint `#CBF2E5` |
| Kayu | `#E9A563` · lemari biru `#44A1EE` |
| Aksen | koral `#FF4F64` + biru `#2EC5FF` |
| Kulit (terang/tengah/gelap) | `#FFD6B6 #ECA77F #BC7253` |
| Garis tinta | plum `#2B1A3F` 5 px (skala 1), HANYA di tokoh & benda yang disentuh tokoh |
Jangan navy + krem + kuning (gaya rumah Motion Format, tidak dibagikan).

### 4. Bahan & tekstur
- Cel 3 nada (terang | tengah | gelap) lewat gradien stop ganda (tepi keras), cahaya kiri-atas. Alat: `cel`, `isi(c, titik, warna3, 5)`,
  `kapsul`, `ik` (lengan IK).
- **Latar tanpa garis**: bidang 3 nada + kabut biru, supaya tokoh menonjol.
- Benda topik penting ≥ 1/4 lebar layar saat adegan dekat; benda yang disentuh tokoh bergaris tinta.

### 5. Tipografi (font lokal)
- Judul **Dela Gothic One** 3 baris: baris 1 & 3 74 px, kata kunci 158 px berwarna, `-webkit-text-stroke` 13 px tinta + bayangan 11 px.
  (Di adegan pertama digantikan hook; judul boleh dipakai di kartu penutup.)
- Balon kata **Kanit 800 56 px**. Chip/label Kanit 800 38-52 px. Label nama Dela Gothic One 40 px di pita warna tokoh, miring −3°.

### 6. Subtitle & label
- **Subtitle = balon kata** digambar adegan dari CUES (`SCENE.sub = {gaya: 'mati'}`, balon di bagian 9 templat):
  kotak putih, garis tinta 7 px, bayangan tinta geser (8, 12), lebar 860 (x 70-930), dasar di `AMAN.bawah` = **1540**
  (aturan studio; MF aslinya 1620). Ekor ≤ 95 px ke mulut pembicara. Kata yang diucapkan menyala koral, kata berikut pudar 32 %,
  maks 8 kata per balon. Caption build.py disembunyikan (`captionBottom -900, captionSize 8`).
- Dialog 2 tokoh: `STUDIO.pembicara = (i, baris) => (i % 2 ? 'B' : 'A')` (atau daftar per baris) → label nama, warna pita, dan ekor
  balon pindah otomatis.
- `label()` mesin (Kanit 52 px, warna aksen) menunjuk benda; **lensa pembesar** bundar bergaris tinta 12 px + chip judul di atas & chip
  hasil di bawah untuk dunia mikro.

### 7. Tanda tangan gerak
**Zoom kejut ke wajah + garis fokus + ekspresi anime ("> <", air mata, "!")**, lalu tarik balik ke tokoh menunjuk lensa pembesar.
Tokoh tidak pernah diam: napas (3 px), kedip ±3 dtk, rambut bergoyang, angguk saat bicara, ganti pose tiap 1-2 dtk (`kunci()` 0,3-0,4 dtk).

## Varian (ganti minimal 3 dari palet, font, lokasi, tokoh, waktu hari)
| Set | Suasana | Palet inti | Font judul + balon |
|---|---|---|---|
| A "Dapur pagi" (contoh) | jendela, sinar pagi | mint `#CBF2E5`, koral `#FF4F64`, biru `#2EC5FF` | Dela Gothic One + Kanit 800 |
| B "Sore keemasan" | teras/taman sore | langit `#FF9F6B → #FFD2A1`, dinding `#FFE4CF`, tinta `#3A1F2B`, aksen ungu `#7A4DFF` | Reggae One + M PLUS 1p 800 |
| C "Kelas sains" | kelas/lab, lampu neon | dinding `#E6ECFF`, papan hijau `#2F6B57`, aksen magenta `#FF4FD8` + cyan `#16D3F0` | Bangers + Rubik 800 |
Semua font varian sudah lokal di `_2d/fonts/`. Tokoh baru = entri `TOKOH` (3 nada kulit/rambut/baju/celemek/celana/sepatu, `iris`,
`jepit`, `potongan: 'bob'|'cepak'`); ganti celemek dengan seragam/jaket sesuai lokasi. Tokoh studio sebaiknya tetap SATU
wajah berulang (maskot akun) supaya terasa seri: beri nama Indonesia sendiri, jangan "LARAS" dari contoh.

## Pose & ekspresi siap pakai
| `POSE` | saat | `EKSPRESI` | tampilan |
|---|---|---|---|
| `diri` | berdiri, mendengar | `netral` | mata terbuka, senyum tipis |
| `iris` | bekerja di meja | `senang` | mata "^ ^", pipi merona |
| `kaget` | satu tangan terangkat | `kaget` | mata lebar, mulut "o" |
| `usap` | mengusap mata/pipi | `perih` | mata "> <", air mata |
| `nangis` | dua kepalan di dada | `sedih` | alis cemas |
| `tunjuk` | menunjuk atas-depan, tangan di pinggang | `yakin` | alis naik, lirik benda |
| `angkat` | dua tangan ke atas | `marah` | alis turun ke tengah |
| `pikir` | tangan di dagu | gabungan | `{...EKSPRESI.yakin, airmata: .3}` |
Urutan gambar tokoh di belakang meja: `lapis: 'badan'` → `meja()` → `lapis: 'lengan'`. Waktu `kunci()` dari `MF2D.T('kata')`.

## Suara, musik, SFX
- **Suara tokoh**: hangat, ekspresif, sedikit lucu. Gemini Charon (default brand): "tokoh kartun yang ekspresif dan ceria, kaget dan
  penasaran terdengar jelas, tempo sedikit cepat". ElevenLabs `speed 1.08, stability .35, style .5`. Edge `+10%`.
- **Dua suara** (dialog) hanya bisa lewat edge per baris (`"voice": "id-ID-GadisNeural"` / `ArdiNeural` di baris script.json), dan
  `.env STUDIO_TTS` mengunci gemini_web (lihat Bug mesin) → default produksi: SATU tokoh bicara.
- **Mulut**: tanpa `amplop.js`, mulut bergerak sinus sebanyak suku kata tiap kata CUES pada 15 fps (cukup meyakinkan). 404 `amplop.js`
  di konsol normal. Amplop asli (opsional) bisa dibuat dari klip suara per baris dengan skrip di resep MF (`fps 30`, `mulai` = awal baris di adegan).
- **Musik:** pop anime/lo-fi ceria instrumental, `--music <file>` vol rendah, fade-in 1,5 dtk; tanpa file: `"ambient"` `music_db -18`, `duck_db -8`.
- **SFX** (`sfx_auto: false`, `STUDIO.sfx`, satu bunyi per momen, di jeda VO): `snip`/`tick` -10 dB untuk "tok" pisau/benturan (2 dari 5
  potongan saja), `ding` -12 dB saat lensa muncul, `pop` -10 dB untuk tanda "!"/chip, `whoosh` -12 dB untuk zoom kejut, `impact` -8 dB
  setelah "bongkar" (cek tidak dobel dengan SFX hook komik).

## Mesin studio (WAJIB dibaca sutradara-3d)
1. **Pasang:** `python "pustaka/mf/_2d/pasang_2d.py" "konten/<ep>/scenes" --gaya kartun-cel`
2. **script.json:** `"three": "scenes/<id>.html"`, `"layout": "full"`, `style` dari gaya.json. Hapus `intro_cover`, isi `hook_teks`.
3. **Kontrak** `_2d/core.js`: `const SCENE = {dur, frame(t), build(tl), sub, kata}` + `MF2D.boot(SCENE, STUDIO)` → `window.ready`,
   `renderFrame(t,fps)`, `SFX`, `renderCover()`. Kata balon = semua kata `CUES` (dengan `s` dari `STUDIO.pembicara`). Durasi = `CUES.duration`.
4. **Topik baru:** ganti bagian 7 (ALAT PERAGA: benda topik + isi lensa), `T` (detik kejadian) → isi dengan `MF2D.T('kata')`, `KAM`,
   daftar `kunci()` pose/ekspresi, teks `#judul`. Bagian 2-5 dan 8-9 tetap. Lokasi baru = isi `luarJendela/dinding/meja` dengan bidang 3 nada tanpa garis.
5. **Cek still:** `render3d.py konten/<ep>/scenes/<id>.html --snap 0.3,2,4 --out konten/<ep>/out/snaps --cues konten/<ep>/out/cues_<id>.json`
   + detik peralihan (lensa muncul, zoom kejut, balon berganti).
6. Contoh ulang: `python pustaka/mf/_2d/buat_contoh_2d.py --gaya kartun-cel --hook komik --baris "...|**...**" --still 2.8`. ±0,06 dtk/frame.

## Gambar uji (detik `--snap 0.3,2,4`)
- **0,3:** aksi dekat terbaca sekejap (benda topik besar, gerak/benturan), hook tidak menutup wajah, warna cerah jenuh.
- **2,0:** wajah tokoh utuh, ekspresi terbaca di ukuran kecil; balon di bawah tidak menutup wajah/benda; ekor ke mulut; garis tinta hanya di tokoh.
- **4,0:** zoom kejut: wajah ≥ 35 % lebar layar, garis fokus, tidak ada teks terpotong.
- Tokoh tidak bulat/chibi, siku tidak menembus meja, `window.__errs` kosong.

## Detail lagi (pilih 3-5 per putaran)
- Kunci pose tiap 1-1,5 dtk + lirikan mata (`lx/ly`) ke benda yang dibahas.
- Efek anime: bintang kilau 4 sudut, garis kaget, keringat/air mata, impact strokes saat dipotong/dipukul.
- Debu cahaya di sinar jendela, daun depan kabur melintas (lapis 1,35).
- Bayangan tokoh lembut di dinding, bayangan kontak benda di meja.
- Isi rak/latar secukupnya 3 nada (toples, buku, tanaman) tanpa garis tinta.
- Lensa pembesar: chip judul + chip hasil, isi mikro bergerak (sel pecah, gelembung gas).

## Revisi cepat
- **"Kurang anime"** → mata lebih besar (`eh` .4h), zoom kejut + garis fokus, "> <", kilau bintang, pipi berarsir.
- **"Tokoh kaku"** → kunci pose tiap 1-1,5 dtk, angguk saat bicara, lirikan.
- **"Terlalu ramai"** → kurangi isi rak, dinding 2 nada, tokoh lebih besar (`s` 1,5), kamera lebih dekat.
- **"Teks tertutup/terpotong"** → dasar balon tetap `AMAN.bawah`, chip di luar lensa, `label()` diberi `dx` ke sisi kosong.
- **"Mulut tidak pas suara"** → cek waktu kata CUES (koreksi kata yang meleset), atau buat `amplop.js` dari klip suara.
- **"Warna kusam"** → langit lebih jenuh, vinyet ≤ .2, matikan `grainOn`, perbesar bidang terang di `cel(...)`.

## Jebakan teknis
| Yang terjadi | Perbaikan |
|---|---|
| Tokoh bulat/chibi ditolak | 6 kepala, dagu lancip, sendi bersudut |
| Meja setinggi dada → siku menembus meja | permukaan meja ±1,6 kepala di bawah bahu (bahu y 820, meja y 1200 pada `s: 1.4`) |
| Tangan di atas meja tertutup meja | tiga tahap: `lapis: 'badan'` → meja → `lapis: 'lengan'` |
| Gas/asap jadi gumpalan hijau di wajah (terbaca muntah) | pita meliuk tipis 3 nada berhenti di hidung, pudar saat close-up |
| Judul terbungkus 4 baris | 3 baris, hanya kata kunci raksasa, lebar ≤ 860 |
| Ekor balon menusuk badan | ekor ≤ 95 px |
| Balon menimpa benda di meja karena naik ke 1540 | kamera/tokoh naik ±60 px atau meja diturunkan; balon tetap di zona aman |
| Lensa error saat muncul (radius negatif di skala kecil) | `Math.max(1, r)` |
| Benda melingkar menimpa kaki | urutan gambar belakang → depan |
| Musik/SFX menutupi kata pertama/kunci | fade-in musik 1,5 dtk, SFX < 0,8 dtk di jeda |
| Subtitle dobel (balon + caption build.py) | `captionBottom -900, captionSize 8` |
| Footnote menabrak balon | `sourceBottom 1690` (atas) |
| Nama bentrok dengan perkakas (`label`, `seg`, `E`, `W`, `H`, `AMAN`, `q`, `MF2D`, `STUDIO`); templat punya `T` & `KATA` sendiri | jangan dideklarasi ulang; detik dari CUES lewat `MF2D.T` |
| `Math.random`/`Date`/`requestAnimationFrame` di gambar | `rng(benih)`, semua dari `t` (mulut 15 fps = `Math.floor(t*15)`) |
| `cp -r` ditolak | `pasang_2d.py` |

## Yang tidak bisa ditiru persis
- **Lip-sync dari amplop ElevenLabs** per baris: default studio memakai suku kata CUES (cukup). Amplop asli butuh klip per baris.
- **Dua suara tokoh** dengan gemini_web: tidak bisa (satu suara per adegan). Pakai satu tokoh, atau edge per baris bila pesanan meminta dialog.
- SFX "boing"/"ting" khas: tipe sfx.py terdekat (`pop`, `ding`).

## Usulan fitur mesin (file skill tidak diubah)
- `voice` per baris untuk gemini_web; ekspor amplop suara per adegan (`out/amplop_<id>.json`) dari build.py; `captionStyle: "none"`.

## Larangan (agar tidak menjiplak)
- Jangan memakai tokoh LARAS, dapur, dan topik bawang dari contoh MF sebagai video jadi; buat tokoh & lokasi studio sendiri.
- Jangan meniru karakter berhak cipta (anime terkenal) atau wajah orang nyata.
- Jangan pakai palet navy + krem + kuning (gaya rumah MF).
- Angka/klaim wajib bersumber yang bisa dibuka. Templat dan resep milik kelas berbayar: jangan dibagikan.
