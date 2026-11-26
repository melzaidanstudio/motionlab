# Gaya referensi: mf-isometrik-dibongkar ("Isometrik Dibongkar", resep kelas Motion Format)
Sumber: Resep Gaya Motion Format (kelas berbayar, PAKAI PRIBADI, jangan dibagikan/diunggah) + bedah 5 Shorts seri asli.
**Lihat juga `analisis_video.md` di folder ini (bila ada): 22 arahan terukur dari 5 video asli (jet, kincir, PLTA, lift,
rice cooker). Kalau angka di sini bertentangan dengan pengukuran video, pakai pengukuran video.**

Template siap pakai: `pustaka/mf/isometrik-dibongkar.html` (+ `pustaka/mf/_inti/`). Contoh hasil render mesin studio:
`pustaka/mf/contoh/isometrik-dibongkar.mp4` (10 dtk, "Gimana mesin cuci memeras baju?") dan still `isometrik-dibongkar.jpg`.

Rasa gaya: benda sehari-hari dilihat dari pojok atas seperti maket → kamera menyelam lewat **lingkaran zoom** → benda
**dibongkar** lalu **dibelah** dengan bidang lurus → cara kerjanya mengalir sebagai **cahaya**. "Anatomi mesin" yang rapi
dan tenang. Pola tetap: jauh → zoom → bongkar → belah → cara kerja. Satu take kontinu, tanpa potong keras.


> **Teks ucapan (keputusan pemilik 8 Nov 2026): pakai font Motion Format, bukan font mesin studio.**
> Subtitle digambar adegan dari `window.CUES` (`SCENE.sub`: font, warna, aksen, `kunci` = kata kunci episode).
> Caption build.py disembunyikan oleh gaya.json (`captionSize 8`, `captionBottom -900`); watermark & sumber tetap dari build.py.
> Isi `SCENE.sub.kunci` dengan kata `highlight` naskah. Promo tanpa VO: `sub:{gaya:'mati'}`; promo dengan VO: `gaya:'pil', y:.80, maks:3`.
> Editor-qc memeriksa subtitle adegan ini (bukan caption build.py): terbaca, di zona aman, sinkron dengan suara.
## Cocok / tidak cocok
- **Cocok:** cara kerja benda & mesin (mesin cuci, kulkas, dispenser, pompa air, kipas, rice cooker, kunci, meteran
  air/listrik, lift, pembangkit), isi bangunan/infrastruktur (septic tank, saluran, gardu), "apa yang terjadi di dalam …".
- **Tidak cocok:** cerita bertokoh/emosi (gaya ini tanpa manusia & wajah), sejarah, psikologi, data abstrak tanpa benda.

## Elemen WAJIB studio (mengalahkan resep kelas bila bertentangan)
1. **Cover.** Cover IG = still puncak hook (`pustaka/hook/ambil_cover.py ... --t <detik>`; pilih detik saat benda sudah
   dibelah dan aliran menyala bila puncak hook terlalu awal). Latar bersih tanpa teks adegan: `render3d.py <adegan> --cover`
   (template sudah punya `window.renderCover()` → `SCENE.sampul = {t, sembunyi:[...]}`).
2. **Hook di awal video** pakai `pustaka/hook/` (baca `pustaka/hook/README.md`). Blok `<script type="module">` sudah
   ada (dikomentari) di template: salin `hook.js` + `fonts/` ke `scenes/hook/`, buka komentar, isi `baris`. Gaya hook
   yang cocok: `clean` (sains tenang) atau `neon` (listrik/sinyal); `posisi:'tengah'` karena kiri atas dipakai jejak
   lokasi. Pakai `tahan:` ≈ detik masuk lingkaran zoom (`WAKTU.selam[0]`) supaya hook keluar sebelum iris.
   Baris pertama VO tetap `brand.json.kalimat_pembuka` ("Kamu tau ga?") lalu hook PERTANYAAN gaya ini.
3. **Watermark** `style.watermark: "auto"` (jaditauaku, kanan bawah, dari build.py).
4. **Caption & sumber**: caption kata per kata dari build.py (lihat gaya.json); sumber hanya di baris klaim
   (`sourceBottom` di gaya.json), sumber lengkap di caption IG + komentar pertama. Klaim tanpa sumber = buang.
5. **CTA**: video asli tanpa CTA. Studio: kalimat penutup brand boleh 1 kalimat setelah jawaban hook (ikuti pesanan).

## Kontrak mesin (terjemahan dari Motion Format ke studio)
| Motion Format | Studio (template `pustaka/mf/`) |
|---|---|
| `mf.py baru/rakit` + `core.html` | salin `pustaka/mf/isometrik-dibongkar.html` → `scenes/<id>.html` dan folder `pustaka/mf/_inti/` → `scenes/_inti/` (server render3d hanya melayani folder adegan) |
| CDN three r128 + Google Fonts + GSAP CDN | `_inti/three.r128.min.js`, `_inti/gsap.min.js`, `_inti/fonts.css` (+`fonts/`, OFL). **Render tanpa internet.** Jangan campur dengan `/lib/` (three r170 modul) di halaman yang sama |
| `SCENE.frame(t)`, `SCENE.build(tl)` | tetap. `mf-boot.js` memasang `window.renderFrame(t,fps)` = seek timeline GSAP + `frame(t)` + subtitle + grain + `hook.update(t)` |
| `MF.ready` | `window.ready = true` setelah semua font lokal, `SCENE.muat()`, hook, frame(0) |
| `kata.js` / `mf.py kata` | `window.CUES` dari `render3d --cues out/cues_<id>.json` → `window.KATA_CUES` ([{w,t0,t1}]); `TK('kata', ke)` = detik mulai kata. Isi `WAKTU` dari `TK()` |
| `SCENE.audio` (file mp3) | suara dari build.py; SFX = `SCENE.SFX:[{t,type,gain_db}]` tipe sfx.py (impact whoosh pop ding tick snip) → `window.SFX` |
| subtitle MF (`SCENE.sub`) | **mati otomatis di episode** (ada CUES) karena caption digambar build.py. Pratinjau tanpa CUES memakai `SCENE.kata`. `window.MF_SUB_PAKSA=true` menyalakannya (hanya bila caption build.py disembunyikan, lihat Jebakan) |
| `mf.py potret --t a,b,c` | `render3d.py scenes/<id>.html --snap a,b,c --out out/snaps --cues out/cues_<id>.json`, lalu Read gambarnya |
| `mf.py render` | build.py seperti biasa (`--phase 3d`/`compose` lewat `tools/build_phase.py`), timeout 600000 |

Dua renderer (dunia ortografik + studio perspektif) + lingkaran zoom `clip-path` sudah ada di template. Satu adegan
template = satu shot kontinu 10 dtk; video 30–45 dtk = perpanjang `WAKTU`, `KD_KUNCI`, `KM_KUNCI` (satu adegan panjang
lebih setia daripada banyak adegan, karena gaya ini tanpa potong).

## 7 hal (resep visual)
1. **Kamera.** Dunia: `OrthographicCamera`, azimut 35–49° dari pojok depan-kanan, elevasi ±30–32°, garis tegak tetap
   tegak; push-in mulai frame 0 (tinggi bingkai diinterpolasi log, ease-in eksponensial: 0–3 dtk lambat, 3–6 cepat).
   Studio: `PerspectiveCamera` sempit fov 20–24, orbit pelan az 47°→27°, el 30°→15° (video asli: hampir frontal el 5–15°
   saat dibelah). Selalu bergerak + goyang `nz()` ±0,05. Satu push klimaks boleh di fase cara kerja.
2. **Cahaya.** Dunia: langit gradasi (`teal` `#D9E6E4→#ECE6D6→#E6DCC6`; video `#B3CDDE→#CADEE9`), matahari hangat `#FFECCF`
   ±3 dari kanan/kiri-atas + hemisphere ±0,4, bayangan PCFSoft, ACES, exposure ±0,86. Studio: radial gelap
   (`#34505C→#1D2F37→#0F1A20`; video `#1E3338→#172528`; dapur `#201D18→#12110D`) + grid tipis 64–72 px opasitas ~4–6% +
   vinyet, lampu kunci hangat + tepi biru `#9FD2FF`, bayangan kontak.
3. **Palet (hex).** Penampang: kabinet `#F28C4A`, plastik/tabung `#F2C14E`, baja `#DBE3E8`, beton `#A8A39A`, tembaga
   `#D9773A`, karet `#6A6F75` (video asli kadang abu terang `#C8CCCC`). Aliran 3D `#29B6FF` / UI `#8FDCFF` (video: dingin
   `#6CB7DD`, panas `#EFA63F`, listrik `#D1C689`→`#ECC875`). Aksen `#FFC35A` (video: amber `#ECC875`). Dunia: ubin
   `#C9BCA6`, cat `#EADCC2`, ubin dinding `#9FC4B8`, bata `#C4673F` + plester `#EFE6D6`, tanah potong `#987649`.
4. **Bahan/tekstur.** PBR r128 + peta pantul dari canvas equirect (`petaPantul`). Logam metalness .75–1, cat roughness .3,
   karet .85, kain .95. SEMUA tekstur dilukis canvas (ubin, lapisan tanah, bata, anyaman, lubang logam, beton, kain).
   Diorama boleh "mainan rapi" low-poly matte (video asli), mekanisme semi-realistis berdetail (bubut, extrude ber-bevel).
   Blok lantai dipotong memperlihatkan ≥4 lapisan; dinding dipotong rendah memperlihatkan bata + plester.
5. **Tipografi.** Overpass 600/800/900 + Overpass Mono 500/700 (lokal). Label nama 44 px mono KAPITAL + baris kedua 32 px;
   label cara kerja 64 px warna aksen; angka ×N 76 px; jejak lokasi 30 px; angka berjalan 70 px. Tidak ada teks < 30 px.
   (Video asli memakai mono 30/21 px: terlalu kecil untuk aturan studio ≥44 px label, jadi pakai ukuran resep.)
6. **Subtitle & label.** Caption = build.py di bawah (gaya.json), putih tanpa kotak, frasa ≤6 kata. Label TANPA kotak:
   titik bercahaya (cyan/aliran; aksen untuk bagian penting) + garis + teks bergaris bawah; garis dulu, teks menyusul,
   tepat saat kata diucapkan; maks 2–3 label aktif, y 520–1330, x ≤ 930. HUD: kiri atas jejak `RUANG › BENDA › DIBELAH`
   + ×1→×N, angka berjalan amber di bawahnya, kanan atas peta kecil bulat 220 px + nama tempat (fase studio).
7. **Tanda tangan gerak.** Push-in tanpa henti → lingkaran zoom bercincin putih ±0,5–0,9 dtk dari bagian target →
   panel terangkat & memudar (0,7 dtk, `E.io`, stagger ~50 ms) → bidang potong lurus menyapu dari depan ke tengah dengan
   bingkai garis bercahaya → strip/butir bercahaya mengalir di selang tembus pandang, bagian berputar (kecepatan tampak
   ≤7 rad/dtk, rpm asli ditulis sebagai angka) → (opsional) lingkaran menutup kembali ke dunia.

## Varian supaya dua video tidak kembar
Ganti `const PAL=GAYA_ISO.<set>` di template, plus minimal 2 hal lain (arah pojok kamera 45°/49°/−45°, isi dunia, warna
penampang, bentuk lingkaran zoom lingkaran ↔ persegi membulat, `MODE`).
| Set | Langit | Studio | Aliran UI/3D | Aksen | Font (judul + label) |
|---|---|---|---|---|---|
| `teal` (bawaan kelas) | `#D9E6E4 #ECE6D6 #E6DCC6` | `#34505C #1D2F37 #0F1A20` | `#8FDCFF/#29B6FF` | `#FFC35A` | Overpass + Overpass Mono |
| `video` (terukur seri asli) | `#B3CDDE → #CADEE9` | `#1E3338 → #172528` | `#8EDBF8/#6CB7DD` | `#ECC875` | Overpass + Overpass Mono |
| `dapur` (rice cooker, rumah) | `#E5DFD3 …` | `#2A2620 #201D18 #12110D` | `#8EDBF8/#6CB7DD` | `#EFA63F` | Overpass + Overpass Mono |
| `grafit` | `#E4E4DF #EEEDE6 #D9D6CB` | `#3B4045 #24282C #111315` | `#7CF0C8/#19E0A0` | `#FF9A4A` | Space Grotesk 700 + JetBrains Mono 600 |
| `terakota` | `#EFE2CF #F4EBDC #E6CFAE` | `#4B3A31 #2B211C #17110E` | `#62E3EA/#14C8D6` | `#FFD166` | Archivo 800 + IBM Plex Mono 600 |
Semua font di tabel sudah ada lokal di `_inti/fonts.css`. Ganti font = ubah `--fj`/`--fm` di `<style>` + `SCENE.sub.font`.
`MODE='ortho'` = satu kamera ortografik tanpa studio/lingkaran (permintaan "isometrik murni"). `LEPAS=false` = langsung dibelah.
Jangan ubah: kamera ortografik dunia, bidang potong lurus, aliran bercahaya, label tanpa kotak.

## Kerangka 30–45 dtk (naskah 60–75 kata, tempo lega ±2,6 kata/dtk)
| Detik | Fase | Isi |
|---|---|---|
| 0–1,5/2 | Hook studio (overlay) di atas diorama yang sudah bergerak | "Kamu tau ga? [Benda] ini, gimana caranya [hasil]?" |
| 0–5,5 | A. Diorama | push-in, 1–2 label nama benda, jejak `LOKASI` ×1→×5 |
| 5,5–6 | Iris | "Kita zoom/bongkar [bagian]." |
| 6–12 | B. Dibongkar | "Ada A, B, C, dan D." satu label per nama; peta kecil muncul |
| 12–28 | C. Dibelah + bekerja | `› DIBELAH` lalu `› SAAT [KONDISI]`, 4–5 kalimat sebab-akibat, aliran, angka berjalan bersumber, satu push klimaks |
| 28–30+ | Jawaban + penutup | jawab hook; kalimat penutup brand bila diminta; label pudar |

## Gaya bahasa & cara bicara (dari 5 transkrip video asli + resep kelas)
- **Narator**: tenang dan penasaran seperti dosen muda yang ramah. Bukan heboh, bukan "guys", tanpa salam, tanpa lelucon.
- **Kalimat pendek**: 4–10 kata, satu fakta atau satu aksi per kalimat. Total ±60–75 kata untuk ±30 dtk (2,5–2,8 kata/dtk).
- **Pola tetap**: (1) hook pertanyaan "[benda/fakta besar], kok bisa [hasil]?" → (2) "Coba kita zoom/bongkar [bagian]." →
  (3) "Di dalamnya ada A, B, C, dan D." (tiap nama = satu label, nama di VO = teks label persis) → (4) 4–5 kalimat
  sebab-akibat ("Begitu X, Y.", "Sisanya …, lalu …") → (5) kalimat hasil yang menjawab hook.
- **Kata sehari-hari**: kok bisa, nggak, udah, coba kita. Angka ditulis seperti diucapkan.
- **Penutup = jawaban**, bukan pertanyaan baru. Video asli tanpa CTA; di studio kalimat pembuka ("Kamu tau ga?") dan
  penutup brand tetap dipakai kecuali pesanan meminta "persis Motion Format" (lihat Elemen WAJIB no. 5).
- Contoh pola (jangan dijiplak): "Rice cooker kok bisa tahu nasinya sudah matang? Kita bongkar bagian bawahnya. Ada panci,
  elemen pemanas, dan sensor bermagnet. Selama masih ada air, suhunya tertahan di sekitar 100 derajat…"
- **Suara**: Gemini `gemini_style` di gaya.json. Tanpa musik menonjol: bed ambience pelan (`music: "ambient"`, lebih pelan dari
  biasa) + SFX kecil hanya saat label muncul dan saat bagian terbuka. Target -15 LUFS.

## Gambar uji adegan 1 (detik potret)
`render3d.py scenes/<id>.html --snap 1.5,4.0,8.4 --cues out/cues_<id>.json` (atau ±15% / ±40% / ±85% durasi adegan).
- 1,5: sudut benar-benar isometrik (garis tegak tegak), blok lantai ≥4 lapis, dinding terpotong bata kelihatan,
  ≥6 benda pendukung bertekstur, bayangan jatuh, label + hook terbaca.
- 4,0: studio gelap bergrid + peta kecil (mode zoom), detail kecil terbaca (baut, kenop, layar, kabel), bayangan kontak, ×N.
- 8,4: penampang hangat jelas beda dari bahan luar, bagian dalam padat, aliran jenuh tidak tertutup, 2–4 label tidak
  bertumpuk, teks di dalam zona aman, caption build.py tidak menimpa objek.
- Nol error JS (render3d gagal cepat bila ada error), satu frame < 1,5 dtk (contoh: ±0,06 dtk/frame di RTX 3060 Ti).

## Detail lagi (putaran wajib sebelum render penuh, di potret terlemah)
- [ ] baut/sekrup di sambungan (r ≥ 0,1 satuan), engsel, klem selang, pegas, kaki karet
- [ ] kabel merah-hitam diikat (r ≥ 0,045), selang tembus pandang berstrip aliran
- [ ] tekstur canvas: logam disikat (alpha ≤ .18, searah putaran), beton, anyaman, ubin, kain
- [ ] lilitan tembaga di penampang motor, tebal dinding ≥ 0,1 satuan, penampang berwarna hangat
- [ ] 6–10 benda pendukung bertema di dunia (ember, rak + botol tanpa merek, keset, tanaman pot) + 1–2 gerak kecil
- [ ] bayangan kontak di bawah benda studio; detail ≥ 20 px di bingkai AKHIR adegan, bukan di balik subtitle/panel

## Revisi cepat
- **Masih polos/mainan** → checklist "detail lagi"; ganti kotak dengan bubut/extrude ber-bevel.
- **Belum kelihatan dalamnya** → potong lewat tengah, buang semua yang di depan bidang (pintu, kaca), warna potong lebih
  kontras, panel dilepas DULU baru dibelah.
- **Aliran tidak jelas** → butir r .06 panjang .45 dekat bidang potong, selang opacity ±.38, label besar "AIR …".
- **Belum terasa isometrik** → `MODE='ortho'`, az 38–45°, el 30–32°.
- **Label sesak** → maks 2–3 aktif, sebagian jadi label besar cara kerja, geser `a/b` ke kata VO.
- **Mau zoom bertingkat** → salin pola `langkahIris` dengan titik baru, `ZOOM` ke ×20, model bagian kecil berdetail.
- Semua revisi: "suara dan timing jangan diubah".

## Jebakan teknis
- **Mesin studio (sudah diketahui, lihat `data/log_produksi.md` → Bug mesin):** lib r170 skill tanpa `RoomEnvironment`,
  `Line2`, `SimplexNoise` (SSAO/GTAO tak jalan). Template ini memakai **three r128 lokal** sendiri, jadi tidak terkena;
  JANGAN mengimpor addon `/lib/jsm` r170 ke halaman r128. Peta pantul = canvas equirect + `fromEquirectangular`
  (`PMREM.fromScene` r128 hitam).
- `render3d --cover` & `--snap --clean` menyembunyikan semua anak `<body>` selain `#out`. Template membungkus `#stage`
  dengan `#out`, jadi cover tetap menampilkan dunia; teks adegan disembunyikan via `SCENE.sampul.sembunyi`.
  `--snap --clean` TIDAK menyembunyikan label adegan (pakai `--cover`).
- Kode adegan ada di `<script type="text/mf-adegan" id="adegan">` dan dijalankan `mf-boot.js` SETELAH font lokal siap
  (supaya teks yang dilukis ke canvas saat inisialisasi tidak memakai font cadangan). Jangan ubah jadi `<script>` biasa.
- Warna hex lewat `C()` (= `convertSRGBToLinear`, benar untuk r128; di r170 ini akan menggelapkan dua kali).
- `material.clone()` ikut menyalin bidang potong → set ulang `clippingPlanes`. Bahan padat jangan DoubleSide.
  Profil bubut berlawanan jarum jam & tertutup; tutup penampang `toneMapped:false`. Celah 0,01 antar lapis (z-fighting).
- Panel yang dilepas jangan diberi tutup penampang (tampak oranye saat memudar).
- Komentar `//` di tengah ekspresi/objek satu baris menelan sisa baris → pakai `/* */`.
- Nama global milik perkakas (`W H E seg label kanvas mk AMAN SUB q split TK`) jangan ditimpa.
- Peta kecil butuh `preserveDrawingBuffer:true` (sudah) dan render dunia di frame yang sama sebelum `drawImage`;
  pastikan isinya BENAR memperlihatkan bagian target (dua video asli gagal di sini).
- Caption build.py tidak bisa dimatikan resmi. Kalau ingin subtitle MF asli (Overpass, kata kunci berwarna, pop per kata)
  set `window.MF_SUB_PAKSA=true` di adegan DAN `style.captionBottom: -400` (caption build.py keluar layar). Itu akal-akalan;
  usulan fitur mesin: `captionStyle: "none"`.
- Hook gaya `clean` menggelapkan bagian atas; jejak lokasi kiri atas tertutup selama hook → biarkan hook keluar sebelum iris.
- Contoh template berisi angka "1.000 putaran/menit": angka contoh; di episode hanya angka bersumber.

## Larangan
Jangan menyalin kalimat naskah contoh/seri asli ("Gimana mesin cuci memeras baju? Kita belah mesinnya." dsb.) dan jangan
mengulang topik seri asli dengan sudut sama (mesin jet, kincir, PLTA, lift, rice cooker, mesin cuci) tanpa sudut baru.
File kelas (`_kelas/`, skill Motion Format) tidak boleh dibagikan atau diunggah.
