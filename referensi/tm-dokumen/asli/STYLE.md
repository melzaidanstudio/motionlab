# Gaya: Explainer Dokumen

## 1. Ciri gaya

Penonton melihat meja penyidik dari atas: kayu gelap, lampu kerja hangat di kiri atas, vinyet pekat di tepi, debu
melayang di sorot lampu. Cerita dibuktikan lewat KERTAS: ketikan mesin tik, kartu catatan, kliping koran fiktif,
foto polaroid berisi ilustrasi, peta kertas. Penyidik menandai bukti dengan satu warna keras (merah spidol: lingkaran,
panah, coretan, benang, stempel) dan satu warna sorot (kuning stabilo). Kamera adalah mata penyidik: menyapu cepat dari
satu bukti ke bukti lain dengan blur gerak, mendarat sedikit melambat, lalu terus melayang pelan.

Yang membuatnya terbaca sebagai "dokumen" dan bukan infografis: semua informasi berada DI ATAS benda fisik
(kertas punya tepi tak rata, bintik serat, tepi menguning, bayangan jatuh ke meja), dan semua tanda terlihat
digambar tangan (garis bergoyang, ujung lingkaran tidak bertemu, stempel bolong tintanya).

## 2. Palet dan tipografi

| Nama | Hex | Dipakai untuk |
|---|---|---|
| meja | `#2A1A12` `#3B2519` `#4E3222`, serat `#1C110B` | permukaan dasar |
| lampu | `#FFD9A0` (gradasi screen) | sorot kiri atas |
| gabus | `#A9764A` `#C08C5C`, bintik `#6E4528` | papan bukti |
| kertas | `#F2EBDD` `#EADFC8` tua `#E2D2AE` | lembar ketikan, draf |
| koran | `#E7E1D2` | kliping |
| kartu indeks | `#FBF8F0`, garis `#9DB8D6`, garis merah `#E08A8A` | catatan |
| manila | `#D9B877` / `#B8954F` | map berkas, tag merek |
| tinta | `#1E1D24`, biru pulpen `#1F2E5A` | ketikan, tulisan tangan |
| merah tanda | `#D2232A` / gelap `#8E1218` | lingkaran, panah, stempel, benang `#C8102E`, paku |
| stabilo | `#FFE53B` | kata kunci |
| kertas tempel | kuning `#FFD84A`, merah muda `#FF9EBB`, biru `#8FD3F4` | catatan singkat |

Huruf (Google Fonts, OFL):
- **Courier Prime** 400/700: ketikan dokumen dan teks besar VO (700, 72 px). Monospace: lebar huruf = 0,6 x ukuran,
  sehingga posisi kata bisa dihitung (`typedBox`).
- **Special Elite**: label, kepala map, stempel (tinta mesin tik kasar).
- **Old Standard TT** 700: nama koran fiktif. **Playfair Display** 900: judul kliping.
- **Kalam** 700: tulisan tangan pulpen (draf, keterangan foto, label peta).
- **Permanent Marker**: tulisan spidol di kertas tempel.

## 3. Bentuk dan benda

- Tidak ada tokoh realistis. Manusia hadir lewat jejak (tulisan tangan, nama di kartu) atau sketsa pensil sederhana
  (`SketchFigure`: kepala bulat, titik mata, alis/mulut untuk ekspresi). Aman untuk tokoh nyata: tanpa foto/wajah asli.
- Kertas: `paperRect` (tepi sedikit tak rata) atau tepi sobek (`Clipping`, `torn`). Selalu: warna rata + `url(#grain)`
  + `url(#age)` + bayangan `shS/shM/shL` sesuai tinggi kertas di atas meja.
- Tanda: lebar goresan 7-12 px dunia, `filter="url(#marker)"`, ujung bulat. Lingkaran berputar ~1,1 kali.
- Stempel: bingkai ganda, Special Elite huruf kapital, miring -6 s.d. -12 derajat, `filter="url(#stamp)"`.
- Benda meja: mesin tik, cangkir kopi, pulpen, tong sampah kawat, kaca pembesar, gumpalan kertas (`kit/props.tsx`).

## 4. Gerak dan kamera

- Kamera keyframe `camAt` (zoom diinterpolasi logaritmik) + `handheld` otomatis di `Stage`. Masuk shot: mulai 15-30%
  lebih dekat/miring lalu `Easing.out(cubic)` 8-14 f. Antar shot: potong + `whip` (blur arah x/y/z, 16 f).
- Tiap 0,5-1 detik ada perubahan: huruf terketik, goresan bertambah, kertas ditempel, angka bergulir, lensa bergeser.
- Benda ditempel/dibanting dengan overshoot (`slam`, `Easing.out(back)`), lalu diam. Stempel + `shake` 8-10 f.
- Hitungan frame tanda: lingkaran 10-14, panah 12-16, stabilo 8-12, benang 20-30, tulisan tangan 12-20 per baris.

## 5. Tekstur dan cahaya

- `Stage` sudah memasang: lampu (`url(#lamp)`, screen), vinyet (`url(#vig)`), debu melayang. `dark` 0..0,3 untuk
  meredupkan sebelum kejutan, `lamp` 1,3 untuk adegan pengungkapan.
- Ketikan dan tulisan tangan memakai `filter="url(#ink)"` (tepi tinta sedikit meleber). Foto: raster + nada sepia.
- Jangan menambah blur di luar `whip` dan bayangan; gaya ini tajam dan bertekstur, bukan sinematik berkabut.

## 6. Larangan

- `Math.random()`, `Date`, atau apa pun yang tidak dari nomor frame.
- Nama/kepala koran nyata, logo, foto orang nyata, tanda tangan tiruan. Koran selalu fiktif (tulis "koran fiktif").
- Angka/tanggal/kutipan yang belum dicek ke dua sumber.
- Lebih dari dua warna tanda (merah + kuning). Gradasi pada kertas selain `age`/`curl`.
- Teks besar di luar y 300-1450, lebih dari 2 baris, atau menutupi kata yang sedang ditandai.
- Lembar penuh coretan tanpa fokus; tiap shot satu bukti utama.

## 7. Cocok / kurang cocok

Cocok: sejarah dan asal-usul (nama, benda, tradisi), fakta unik yang dibedah seperti kasus, misteri kecil dengan
twist, kronologi kejadian, "kasus" lucu kantor/keluarga/sekolah, membantah mitos dengan bukti, cerita di balik produk
atau merek fiktif, rangkuman berita yang aman (fakta umum).
Kurang cocok: cerita yang butuh akting wajah dan emosi tokoh (tidak ada tokoh berwajah), aksi fisik/petualangan,
pemandangan alam, data grafik yang rumit (bisa, tapi tampil sebagai kertas grafik sederhana, bukan dasbor),
konten anak kecil (nuansa gelap detektif). Render agak berat karena filter tinta dan bayangan per kertas
(1-2 detik per frame).

## 8. Peta file

| File | Isi |
|---|---|
| `kit/palette.ts` | `W`, `H`, `MONO`, huruf `TYPE` `INK` `MAST` `HEAD` `HAND` `MARKER`, palet `D` |
| `kit/util.ts` | `hash`, `hs`, `draw`, `slam`, `pulse`, `smooth`, `scribbleEllipse`, `scribbleLine`, `bentAt`, `tornEdge`, `paperRect` |
| `kit/defs.tsx` | `Defs`: bayangan `shS/shM/shL`, `ink`, `marker`, `stamp`, pola `grain/cork/dots`, gradasi `age/lamp/vig/curl/pinBall/glass` |
| `kit/surface.tsx` | `Desk` (meja kayu), `Cork` (papan gabus berbingkai) |
| `kit/paper.tsx` | `Sheet`, `NewsLines`, `Clipping`, `Folder`, `IndexCard`, `Photo` |
| `kit/type.tsx` | `Typed`, `typedBox`, `typedEnd`, `Hand` |
| `kit/marks.tsx` | `Highlight`, `Circle`, `Arrow`, `Underline`, `Strike`, `Stamp`, `Sticky`, `Pin`, `Tape`, `RedString`, `Scrawl` |
| `kit/map.tsx` | `MapArt`, `MapCard`, `MapPin`, `MapInset` |
| `kit/sketch.tsx` | `SketchFigure`, `headAt`, `Hatch` (sketsa pensil adegan/tokoh) |
| `kit/props.tsx` | `Typewriter`, `Crumple`, `Bin`, `Mug`, `Pen`, `Lens` |
| `kit/camera.tsx` | `camAt`, `handheld`, `camT`, `toScreen`, `whip`, `shake`, `Stage`, `Flash`, `shotOp` |
| `kit/text.tsx` | `Caption`, `w`, `Brand`, `CaseTag` |
| `kit/closing.tsx` | `CtaSheet`, `wrap` |
| `stories/diponegoro.tsx` | cerita contoh 29,4 dtk + `DiponegoroSampul` |
| `stories/proklamasi.tsx` | contoh tambahan 35 dtk (mesin tik, peta, tong sampah) + `ProklamasiSampul` |
| `stories/uji-gorengan.tsx` | cerita uji 11 dtk (pola terpendek) |
| `stories/pilot-proklamasi.tsx` | pilot 4 dtk + mesin tik (`PROK`, `TW`, `typingState`, `ProkPaper`) |
| `entry.tsx` | `Contoh`, `Sampul`, `Uji`, `Cerita`, `Proklamasi`, `SampulProklamasi`, `Pilot` |
