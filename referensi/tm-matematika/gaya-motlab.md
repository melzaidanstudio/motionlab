# Gaya 57 — Matematika Gelap

Ringkas: Animasi penjelasan matematika yang tenang dan indah di latar tinta malam hampir hitam. Yang bergerak adalah ide matematikanya sendiri: persamaan menulis dirinya, suku-suku meluncur mulus ke persamaan berikutnya, "≈" berubah jadi "=", garis bilangan menyelam 10× demi 10×, bentuk tergambar oleh ujung pena bercahaya lalu menyatu atau berubah bentuk. Tanpa tokoh, tanpa maskot. Ruang kosong sengaja: satu ide per layar, sisanya gelap. Identitas sendiri: gading + kunyit/delima/lembayung, huruf STIX Two Text, narasi serif Fraunces, kisi titik samar seperti kertas grafik dalam gelap.

Cocok untuk: fakta matematika yang terdengar salah (0,999… = 1, paradoks ulang tahun, Monty Hall), bukti visual (Pythagoras, jumlah deret, luas lingkaran), limit dan tak hingga, bunga majemuk/persen/cicilan dengan grafik, peluang, fisika sederhana (lintasan, gelombang), angka resmi yang perlu dijelaskan langkah demi langkah, teka-teki logika. Tidak cocok: cerita bertokoh, komedi, dongeng, iklan produk fisik, suasana hangat/ramai.

## Palet
- Latar: gradien radial pusat (50 %, 44 %) r 75 %, tengah `#0E1019` → tepi `#05060A`; vinyet radial (50 %, 48 %) r 72 %, bening sampai 62 % lalu hitam α .62; butiran film α .05 berganti tiap 2 frame
- Kisi: titik `#363950` r 1,6 tiap 60 px α .35; garis kisi bidang `#262838` / sumbu `#363950`; teks redup `#77738A`
- Gading (garis dan huruf utama) `#ECE5D6`, gading lembut (label angka) `#BDB6A8`
- Tiga warna sorot, **satu warna = satu makna sepanjang video**:
  - kunyit `#F3B562` = yang dicari / angka utama / bidang terisi
  - delima `#EE7092` = celah, selisih, yang keliru, sisa
  - lembayung `#A28BFF` = hasil, target, bukti, payoff
- Bidang berisi: warna sorot α .15-.35 (α .8 untuk bidang "penuh") + garis tepi warna yang sama

## Tipografi
- Persamaan: **STIX Two Text** 400 (angka tegak) dan italic 400 (variabel miring), 600 untuk tebal; persamaan utama 130-150 px. Koma desimal Indonesia (`0,5`), tanda kurang `−` (bukan `-`), elipsis `…`.
- Caption dan teks besar: **Fraunces** 600 (italic 500 untuk penekanan), 68-80 px, gading dengan tepi gelap.
- Label kecil, sumber, nama akun: **Inter Tight** 500/600, 26-34 px.
- Tanpa emoji di teks yang dirender.

## Gerak & kamera
- Tempo tenang. Tulis persamaan per suku 10-30 frame, mengikuti kata yang diucapkan. Morph suku ke persamaan berikutnya 18-20 frame inOut cubic: suku dengan KUNCI sama meluncur ke tempat barunya, suku tanpa pasangan memudar. "≈" jadi "=" dengan meluruskan gelombangnya.
- Kotak/lingkaran sorot tergambar ±20 frame mengelilingi satu suku.
- Pena bercahaya: garis/kurva/bentuk tergambar 25-40 frame, ujungnya titik putih r ±5 dengan halo warna r ±20 α .35. Garis 3-5 px, ujung bulat, tanpa bayangan. Cahaya (glow) hanya pada yang sedang dibicarakan.
- Titik: inti putih r ×.42 + lingkaran warna r 11 + halo r ×2,6 α .28 yang berdenyut.
- Bentuk dibangun dari daftar titik, di-resample 120 titik supaya bisa berubah bentuk (lingkaran ↔ persegi). Bukti luas: benda hanya digeser/diputar, tidak pernah diregangkan.
- Garis bilangan x 70-1010 dengan tanda bertingkat; zoom dengan mengubah rentang lo/hi. Naik 1 tingkat = zoom 10×; persamaan berganti tepat saat tingkat melewati bilangan bulat.
- Kamera: tiap adegan didorong pelan 3 % (skala 1 → 1,03 linear, titik tetap 540, 900). Zoom besar hanya di dalam benda matematika (garis bilangan, jendela ber-clip), bukan seluruh layar.
- Selalu ada yang hidup: kisi titik bergeser .25 px/frame (x) dan .15 px/frame (y), halo target berdenyut, butiran berganti.
- Transisi: dissolve 12 frame (persamaan lama dipudarkan lebih dulu bila di y yang sama). Kilat lembut lembayung maks α .15 untuk payoff. Gelombang lingkaran mengembang untuk "= 0".

## Tempo & struktur
Durasi 35-60 dtk narasi (±70-120 kata), beat 3-4 dtk = ±12-14 beat. Satu bukti visual yang kuat lebih baik dari dua yang mengulang; perpanjang dengan langkah dan contoh, bukan bukti kedua.
- 0-2 dtk HOOK: klaim yang terdengar salah, besar dan terbaca ("Ini SAMA dengan 1?"), persamaan pembuka sudah utuh di frame 0, garis bilangan sudah menyelam. Kejutan pertama (morph + dentum + zoom cepat) di dtk 1-1,5.
- Isi: satu persamaan besar per beat; maks 3 langkah lalu dipercepat menjadi "…"; rehook tiap 3-4 dtk (persamaan berubah, zoom 10×, bentuk menyatu/pecah, kotak sorot, kilat lembut).
- Satu jeda tenang ±1,5 dtk (pena menggambar tanpa narasi) sebelum payoff.
- Payoff di akhir: angka tak terduga, "= 0", "= 1", bentuk yang ternyata sama. Lalu kesimpulan dan kalimat penutup brand di atas persamaan akhir yang masih bernapas (halo berdenyut).

## Caption & teks layar
- Caption dari `transcript.json`, satu kelompok per kalimat/klausa: maks 2 baris (3 bila perlu) × ±22 huruf.
- Tampilan: Fraunces 600 76 px gading `#ECE5D6`, tepi gelap `#05060A` 14 px (gambar `strokeText` dulu, lalu `fillText`). Seluruh kelompok tampil sejak awal dengan kata yang belum diucapkan redup α .2; tiap kata menyala penuh dalam ±0,2 dtk di sekitar waktu ucapnya. Kata kunci diberi warna sorot sesuai maknanya (konsisten dengan persamaan). Masuk: naik 24 px + fade 7 frame easeOutCubic; keluar fade 7 frame.
- Posisi: pusat x 500, baseline baris pertama y ±1300 (1270-1330), di bawah persamaan dan bentuk utama. Satu teks besar per layar.
- Teks layar hook (dari `teks_layar` naskah): Fraunces 600 ±80 px di y ±370, satu kata diberi delima (mis. "SAMA").
- Sumber wajib untuk angka/data: Inter Tight 500 26 px `#77738A` α .7, pusat y ±1440.
- Nama akun (bila diisi di data/brand.json): Inter Tight 600 34 px gading α .85, spasi 3 px, titik kunyit bercahaya di depannya, pusat y ±300.
- Zona aman studio: x 70-930, y 180-1540. Persamaan terpanjang harus muat di lebar 860 px: turunkan ukuran, jangan biarkan keluar layar.

## Suara
- Speko gaya **tenang** (cerdas, jelas, tidak terburu-buru; jeda ±0,5 dtk tepat sebelum payoff, penekanan pada kata yang menyala).
- Musik: ambient minimal (piano lembut/felt piano + pad), 60-70 BPM, ±20 dB di bawah suara, sedikit mengembang di payoff.
- SFX halus dan jarang: tik kaca kecil tiap suku tertulis (pitch naik 0,9 → 1,3), dentum rendah lembut saat "≈" jadi "=", whoosh udara tipis saat menyelam 10×, kilau lembut di payoff. Maks ±15 SFX.

## Wajib
- Satu warna = satu makna sepanjang video; selain itu gading/abu.
- Matematika benar di setiap frame; label angka di garis cocok dengan persamaan di frame yang sama (celah 0,001 di garis = 0,001 di persamaan).
- Kunci suku konsisten antar persamaan supaya suku meluncur, bukan memudar.
- Frame 0 sudah bergerak dan persamaan pembuka sudah terbaca; tanpa layar hitam atau fade-in.
- Persamaan dan teks selalu di dalam layar; satu teks besar per layar.
- Setiap angka/klaim dicek ke dua sumber (data dari sumber resmi: BPS, Bank Dunia); yang ragu dibuang.
- Semua gerak dari `t` (hash, sin, ramp), deterministik.

## Jangan
- Jangan maskot, tokoh, logo, atau palet/huruf khas channel matematika mana pun (tanpa palet biru-coklat-kuning khas, tanpa Computer Modern).
- Jangan warna sorot keempat, dan jangan mengganti makna warna di tengah video.
- Jangan meregangkan bentuk yang luasnya sedang dibandingkan.
- Jangan kilat lebih dari α .15 (latar jadi ungu keruh).
- Jangan teks bertumpuk atau menutupi persamaan/bentuk utama; jangan emoji.
- Jangan menampilkan label "TypeMotion" atau kartu "Komen MAU" dari kode asli.

## Membangun di motlab
- **2D canvas** (`templates/template-2d.html`). Semua bentuk = garis dan bidang dari daftar titik, digambar dengan `Path2D`/`lineTo`.
- Port dari `asli/kode/matematika/kit/`:
  - `palette.ts` → warna `C` dan `hue()`. `geom.ts` → `ptsPath`, `partial` (potong path sepanjang p), `pointAt`, `resample`, `lerpPts`, `circlePts`, `polygonPts`, `rectPts`, `sectorPts`, `fnPts`, `rot`, `mixC` (semua fungsi murni, salin hampir apa adanya).
  - `eq.tsx` → token `t`, `v`, `sup`, `frac`, `sym`; `eqLayout` mengukur tiap suku dengan `ctx.measureText` SETELAH huruf siap; `Eq` (tulis per suku), `EqMorph` (suku berkunci sama meluncur), `EqBox` (kotak/lingkaran sorot tergambar), `tokCenter`. Simbol `= ≈ + − × →` digambar sebagai garis supaya bisa morph.
  - `draw.tsx` → `Stroke` (garis tergambar sebagian + `PenTip`), `Shape`, `Dot`, `Arrow`, `Brace`, `Label`.
  - `plane.tsx` → `NumberLine` (tanda bertingkat, label koma desimal), `nlX`, `diveWindow`, `Approach` (barisan menuju target dengan celah delima), `planeMap`, `lerpM`, `Plane` (kisi bertransformasi matriks atau melengkung).
  - `stage.tsx` → latar, vinyet, butiran, `Scene` (dissolve 12 f + dorong 3 %), `camT` (zoom di dalam jendela ber-clip), `Backdrop`, `Flash`. `text.tsx` `Caption`/`SourceNote` → `scenes/caption.js` versi gaya ini; `Cta` tidak dipakai (ganti kalimat penutup brand).
  - Pola cerita: `stories/uji-pythagoras.tsx` (satu adegan, geser empat segitiga), `stories/sembilan.tsx` (banyak adegan, garis bilangan menyelam, persegi diisi 9/10 berulang), `stories/demo-kisi.tsx` (kisi + grafik sinus + lingkaran jadi persegi). Jangan menjalankan apa pun dari folder asli.
- Cahaya: `ctx.shadowColor` = warna garis, `shadowBlur` 12 untuk glow halus dan 32 untuk titik/pena (setara stdDeviation 6 dan 16; di kanvas garis mendatar tetap bercahaya, tidak ada masalah kotak-nol seperti SVG).
- Butiran: buat 4 kanvas noise (540×960) sekali di `ready`, pilih `floor(frame/2) % 4`, gambar diperbesar ke layar penuh α .05.
- Zoom di dalam benda: `ctx.save(); ctx.clip(jendela); ctx.setTransform(...)`; tebal garis dibagi zoom supaya tetap 3-5 px.
- Huruf: `get_font.py get "STIX Two Text" "ital,wght@0,400;0,600;1,400"`, `"Fraunces" "ital,wght@0,600;1,500"`, `"Inter Tight" "wght@500;600"`; tunggu semua di `window.ready` sebelum mengukur persamaan.
- Performa: gaya paling ringan. `shadowBlur` hanya untuk benda yang aktif; kisi titik ±600 lingkaran per frame aman. Uji `?scale=0.5` lalu render penuh.

## Contoh frame
- `asli/contoh-1.jpg` — tiru: latar hampir hitam, teks hook Fraunces "Ini SAMA dengan 1?" (SAMA delima) di atas, persamaan besar "0,999…" kunyit, "=" gading di dalam lingkaran sorot lembayung, "1" lembayung, "?" delima; di bawahnya garis bilangan gading tipis dengan tanda bertingkat, titik 0,9 kunyit, titik 1 lembayung berhalo, ruas celah delima berlabel "celah 0,1" dengan garis penunjuk; caption Fraunces dua-tiga baris di bawah dengan kata terakhir masih redup. Label "TypeMotion" kecil di atas diganti nama akun atau dihapus.
