# Gaya: Matematika Gelap

## 1. Ciri gaya

Animasi penjelasan matematika yang tenang dan indah di atas latar hampir hitam. Yang bergerak adalah ide matematikanya
sendiri: persamaan menulis dirinya, suku-suku meluncur ke persamaan berikutnya, garis bilangan menyelam 10x demi 10x,
bentuk tergambar oleh ujung pena bercahaya lalu menyatu atau berubah bentuk. Tidak ada tokoh, tidak ada maskot.
Ruang kosong itu sengaja: satu ide per layar, sisanya gelap.

Genre ini dikenal penonton YouTube sebagai "explainer matematika gelap". Versi TypeMotion punya identitas sendiri:
palet tinta malam + gading + kunyit/delima/lembayung, huruf STIX Two Text (bukan Computer Modern), teks narasi serif
Fraunces, kisi titik samar sebagai kertas grafik dalam gelap, dan aturan "satu warna = satu makna".

## 2. Palet dan tipografi

| Nama | Hex | Dipakai untuk |
|---|---|---|
| latar tepi / tengah | `#05060A` / `#0E1019` | gradasi radial latar |
| kisi | `#262838` `#363950` | kisi titik, garis kisi bidang |
| redup | `#77738A` | sumber, label sekunder |
| gading | `#ECE5D6` / lembut `#BDB6A8` | garis dan huruf utama / label angka |
| kunyit (saffron) | `#F3B562` | yang dicari, angka utama, bidang terisi |
| delima (rose) | `#EE7092` | celah, selisih, yang keliru, sisa |
| lembayung (violet) | `#A28BFF` | hasil, target, bukti, payoff |

- Persamaan: **STIX Two Text** 400 (angka tegak, variabel miring) — `MATH`.
- Teks narasi besar: **Fraunces 600**, 68-80 px, gading dengan tepi gelap — `SERIF`.
- Label kecil, sumber, merek, CTA: **Inter Tight** 500/600 — `SANS`.
- Semua huruf OFL dari Google Fonts lewat `@remotion/google-fonts`.
- Koma desimal Indonesia (`0,999…`), tanda kurang `−` (bukan `-`), elipsis `…`.

## 3. Bentuk

- Garis 3-5 px, ujung bulat, tanpa bayangan. Cahaya (`#glow`) hanya untuk yang sedang dibicarakan.
- Bidang berisi warna rata dengan opacity 0,15-0,35 (0,8 untuk bidang yang "penuh"), garis tepi warna yang sama.
- Titik: inti putih kecil + lingkaran warna + halo.
- Semua bentuk dibangun dari daftar titik (`geom.ts`) supaya bisa tergambar bertahap dan berubah bentuk.
- Pembuktian luas: benda hanya digeser/diputar. Jangan meregangkan bentuk yang luasnya sedang dibandingkan.

## 4. Gerak dan kamera

- Tempo tenang: tulis persamaan 10-30 frame, morph 18-20 frame `Easing.inOut(cubic)`, pena 25-40 frame.
- Selalu ada yang hidup: kisi titik bergeser, halo target berdenyut, butiran berganti tiap 2 frame.
- Kamera: dorong pelan 3-5% per adegan (`Scene push`). Zoom besar hanya di dalam benda matematika
  (garis bilangan `z`, jendela persegi `camT`), bukan seluruh layar.
- Transisi: dissolve 12 frame. Kilat lembut lembayung (≤ 0,15) untuk payoff. Lingkaran gelombang untuk "= 0".
- Rehook tiap 3-4 detik dengan perubahan persamaan atau zoom.

## 5. Tekstur dan cahaya

- `MathStage`: gradasi radial, vinyet, butiran 5%. `Backdrop`: kisi titik 60 px, opacity 0,35.
- Filter: `glow` (halus), `glowBig` (titik, kilau), `soft`. Tidak ada tekstur kertas/kapur: gaya ini bersih digital.

## 6. Larangan

- Maskot, tokoh, logo, atau palet/huruf khas channel mana pun; nama channel di file.
- `Math.random()`, `Date`, gerak yang tidak dari nomor frame.
- Lebih dari tiga warna sorot; warna yang berganti makna di tengah video.
- Persamaan atau teks keluar layar; teks di luar y 300-1450; lebih dari satu teks besar per layar.
- Angka/klaim yang tidak dicek ke dua sumber. Animasi yang secara matematis salah (bentuk melar saat membandingkan luas).
- Emoji di teks yang dirender.

## 7. Cocok / kurang cocok

Cocok: fakta matematika mengejutkan (0,999… = 1, paradoks ulang tahun, Monty Hall), bukti visual (Pythagoras,
jumlah deret, luas lingkaran), limit dan tak hingga, bunga majemuk/persen/cicilan dijelaskan dengan grafik, peluang,
fisika sederhana (lintasan, gelombang), data angka resmi yang perlu dijelaskan langkah demi langkah, teka-teki logika.
Kurang cocok: cerita bertokoh dan drama (tidak ada sistem tokoh), komedi, dongeng, iklan produk fisik, konten yang
butuh suasana hangat/ramai. Penonton awam bisa merasa "pelajaran sekolah" kalau narasi tidak dibuka dengan kejutan;
hook harus berupa klaim yang terdengar salah. Persamaan harus dicek manual: kit tidak memeriksa matematikanya.

## 8. Peta file

| File | Isi |
|---|---|
| `kit/palette.ts` | `W`, `H`, palet `C`, `hue()`, huruf `MATH` `SERIF` `SANS`, `FONT_WAITS` |
| `kit/geom.ts` | `P`, `hash`, `ptsPath`, `partial`, `pointAt`, `resample`, `lerpPts`, `circlePts`, `polygonPts`, `rectPts`, `sectorPts`, `fnPts`, `rot`, `mixC`, `fmtID` |
| `kit/stage.tsx` | `MathStage` (+ `FontGate`), `MathDefs`, `Scene`, `camT`, `Backdrop`, `Brand`, `Flash` |
| `kit/eq.tsx` | token `t v sup frac sym`, `Eq`, `EqMorph`, `EqBox`, `eqLayout`, `tokCenter`, `textW` |
| `kit/draw.tsx` | `Stroke`, `PenTip`, `Shape`, `Dot`, `Arrow`, `Brace`, `Label` |
| `kit/plane.tsx` | `NumberLine`, `nlX`, `diveWindow`, `Approach`, `planeMap`, `lerpM`, `Plane` |
| `kit/text.tsx` | `Caption`, `words`, `SourceNote`, `Cta`, `blip` |
| `stories/sembilan.tsx` | cerita contoh 27,1 dtk + `MatematikaSampul` |
| `stories/uji-pythagoras.tsx` | cerita uji 11 dtk (pola terpendek untuk disalin) |
| `stories/pilot-sembilan.tsx` | pilot 4 dtk + `NINES`, `nineLabel`, `gapText` |
| `stories/demo-kisi.tsx` | demo 4 dtk `Kisi`: kisi bertransformasi matriks, grafik sinus, lingkaran jadi persegi |
| `entry.tsx` | `Contoh`, `Sampul`, `Uji`, `Cerita`, `Kisi`, `Pilot` |
