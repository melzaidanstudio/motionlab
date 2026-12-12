# Gaya 56 — Explainer Dokumen

Ringkas: Meja penyidik dilihat dari atas: kayu gelap di bawah lampu kerja hangat, vinyet pekat, debu melayang di sorot lampu. Cerita dibuktikan lewat KERTAS (ketikan mesin tik, kartu catatan, kliping koran fiktif, polaroid berisi ilustrasi, peta kertas, sketsa pensil) yang ditandai tangan penyidik dengan satu warna keras (merah spidol: lingkaran, panah, coretan, benang, stempel) dan satu warna sorot (kuning stabilo). Kamera adalah mata penyidik: menyapu cepat antar bukti dengan blur gerak, mendarat melambat, lalu terus melayang pelan.

Cocok untuk: sejarah dan asal-usul (nama, benda, tradisi, merek fiktif), fakta unik yang dibedah seperti kasus, misteri kecil dengan twist, kronologi kejadian, "kasus" lucu kantor/keluarga/sekolah, membantah mitos dengan bukti. Tidak cocok: cerita yang butuh akting wajah (tidak ada tokoh berwajah), aksi fisik/petualangan, pemandangan alam, dasbor data rumit, konten anak kecil (nuansa gelap detektif).

## Palet
- Meja: `#2A1A12` (dasar) / `#3B2519` / `#4E3222`, serat `#1C110B`; latar kosong/gelap `#120B08`
- Lampu kerja: `#FFD9A0` (gradien radial pusat 42 %,34 %, jari-jari 70 %: α .28 → .08 → 0, mode `screen`)
- Papan gabus: `#A9764A` / `#C08C5C`, bintik `#6E4528` dan `#E7B98A`
- Kertas: `#F2EBDD`, hangat `#EADFC8`, tua `#E2D2AE`, tepi `#C9B48C`; koran `#E7E1D2`; kartu indeks `#FBF8F0` bergaris `#9DB8D6` + garis merah `#E08A8A`; map manila `#D9B877` / `#B8954F`
- Tinta: ketikan `#1E1D24`, pulpen biru `#1F2E5A`, pudar `#4A4650`, pensil `#5B5B60`
- Tanda: merah spidol `#D2232A` / gelap `#8E1218`, benang `#C8102E`, paku `#D3202A`; stabilo `#FFE53B`
- Kertas tempel: kuning `#FFD84A` (bayang `#E2B92C`), merah muda `#FF9EBB`, biru `#8FD3F4`; selotip krem `rgba(236,226,196,.78)`
- Bayangan jatuh semua benda: `#140A05`. Tepi kertas menguning: gradien radial `#B08A52` α 0 → .45 di tepi.

## Tipografi
- **Courier Prime** 400/700: ketikan dokumen dan caption (700). Monospace, lebar huruf = 0,6 × ukuran, jadi kotak kata bisa dihitung tepat untuk stabilo/lingkaran (`typedBox`). Ketikan yang sedang dibahas minimal 28 px di layar setelah zoom.
- **Special Elite**: label map, kepala berkas, stempel (kapital, spasi 3 px).
- **Old Standard TT** 700: nama koran fiktif. **Playfair Display** 900: judul kliping.
- **Kalam** 700: tulisan tangan pulpen (draf, keterangan foto, label peta, "Versi A: ...").
- **Permanent Marker**: tulisan spidol di kertas tempel (54 px dunia).

## Gerak & kamera
- Dunia = satu meja besar dalam koordinat dunia (px). Kamera `{x, y, z, r}` = titik dunia di tengah layar (540, 960), zoom `z`, putar `r` derajat. Zoom ke satu kata z 2-3, satu dokumen z 1-1,3, seluruh meja z 0,6-0,9. Zoom diinterpolasi logaritmik, easing inOut cubic.
- Masuk shot: mulai 15-30 % lebih dekat/miring, lalu easeOutCubic 8-14 frame ke posisi (terasa "mendarat").
- Handheld selalu aktif: `x += (sin(f·.031)·5 + sin(f·.077+1)·2,5)/z`, `y += (cos(f·.027)·5 + sin(f·.069+2)·2,5)/z`, `r += sin(f·.019)·.25°`.
- Antar shot: potong + sapuan (whip) 16 frame, blur arah puncak 38 px di tengah sapuan, potong tepat di puncak blur.
- Benturan (stempel, kliping dibanting): getar kamera 8-10 frame, amplitudo 10 px menyusut. Stempel jatuh skala 1,9 → 1 dalam 7 frame, miring -6° s.d. -12°.
- Lama gambar tanda (draw-on 0 → 1): lingkaran 10-14 f (berputar ±1,12 kali, ujung tidak bertemu), panah 12-16 f, stabilo 8-12 f kiri ke kanan, benang merah 20-30 f (lendut 40 px), tulisan tangan 12-20 f per baris. Mesin tik 0,8-1,5 huruf per frame, huruf yang baru dihantam lebih gelap 2 frame.
- Kertas ditempel/dibanting dengan overshoot (easeOutBack) lalu diam. Kaca pembesar = lingkaran berisi dokumen YANG SAMA digambar ulang ×1,6-2.
- Tiap 0,5-1 dtk ada perubahan (huruf terketik, goresan bertambah, kertas ditempel). Satu tanda merah baru per 1-2 dtk, jangan semua sekaligus.
- Suasana: redupkan meja (lapisan gelap α 0-.3) sebelum kejutan, lampu ×1,3 saat pengungkapan, kilat putih `#FFF6E6` α .85 selama 8 frame untuk "jepretan".

## Tempo & struktur
Durasi 35-60 dtk narasi Speko (±2 kata/dtk → 70-120 kata), beat 3-4 dtk = ±12-14 beat. Satu meja + satu papan gabus dipakai ulang; variasinya dari kamera dan tanda, bukan dunia baru tiap beat.
- 0-2 dtk HOOK: aksi di frame 0 (stempel sedang dibanting, mesin tik menghantam huruf, kertas jatuh ke meja) + pertanyaan kasus yang aneh. Bukan judul diam.
- Bentuk kasus: pertanyaan aneh → bukti 1 → bukti 2 → petunjuk mengarah ke X (benang merah) → twist/pengungkapan (kaca pembesar, stempel) → kesimpulan → kalimat penutup brand.
- Rehook tiap 3-4 dtk: dokumen baru disapu masuk, stempel, benang terulur, kertas tempel, lingkaran merah.
- Tiap shot satu bukti utama. Satu jeda tenang ±1,5 dtk (kamera melayang di atas satu kata) tepat sebelum twist.

## Caption & teks layar
- Caption dari `transcript.json` (lewat `scenes/caption.js` versi gaya ini), dipecah per frasa: maks 2 baris × ±18 huruf.
- Tampilan: tiap baris = potongan kertas putih `#FBF8F1` bertepi tak rata, bayangan `#140A05` (offset 6,12, blur 18), tulisan Courier Prime 700 72 px (turun ke 64 px bila baris 20 huruf; strip maks 860 px), tinta `#1E1D24`. Seluruh blok miring -1,5°, tiap baris bergeser ±14 px dan berputar ±1,2° (dari hash, tetap tiap frame).
- Muncul: potongan baris "menempel" (skala 1,15 → 1, easeOutBack 4 frame) saat kata pertamanya diucapkan; tiap kata muncul 3 frame di waktu ucapnya. Kata kunci (angka, tanggal, nama) disapu stabilo `#FFE53B` 7 frame setelah diucapkan. Kalimat kejutan: kertas hitam `#16110E` dengan huruf `#FBF8F1`.
- Posisi: pusat x 500, pusat y ±1330 (1300-1350). Bila bukti penting ada di bawah layar, pindah ke y ±450. Tidak pernah menutupi kata yang sedang dilingkari/distabilo (cek posisi layar bukti dengan `toScreen`).
- Frame 0: frasa pertama sudah tampil penuh walau suara baru mulai ±0,1 dtk.
- Label bukti/tanggal: kotak putih bertepi merah 3 px, Courier Prime 700 26 px merah (mis. "BERKAS: 28 MARET 1830"), kiri bawah ±(220, 1480). Sumber kecil Special Elite 26 px `#E2D2AE` kiri atas y ±260.
- Nama akun dari data/brand.json (kalau diisi): tag manila bertali di kanan atas, pusat ±(780, 300). Kosong = tanpa tag.
- Zona aman studio: x 70-930, y 180-1540.

## Suara
- Speko gaya **serius** (penyidik: tegas, pelan, jeda ±0,4 dtk sebelum twist); **tenang** untuk kisah sejarah yang haru.
- Musik: bed noir rendah (kontrabas dipetik, pad gelap, piano jarang), ±20 dB di bawah suara, naik pelan menjelang pengungkapan.
- SFX pendek, di kata/aksi: 2-4 ketukan mesin tik saja (bukan derap ketik panjang), stempel "dug" + getar, gores spidol singkat, kertas dibanting/dibalik, whoosh pendek di setiap whip, petikan lembut saat benang terulur, jepretan kamera saat kilat. Maks ±20 SFX, variasikan pitch, jangan satu file berulang identik.

## Wajib
- Semua informasi berada DI ATAS benda fisik: kertas bertepi tak rata + bintik serat + tepi menguning + bayangan sesuai tinggi (menempel kecil, bertumpuk sedang, terangkat besar).
- Semua tanda terlihat digambar tangan: garis bergoyang, ujung lingkaran tidak bertemu, tinta stempel bolong.
- Hanya dua warna tanda: merah + kuning. Satu tanda baru per 1-2 dtk.
- Isi dokumen terbaca saat disorot (huruf ketikan ≥ 28 px di layar). Dokumen penting tidak terpotong tepi layar.
- Tokoh sejarah hanya sebagai sketsa pensil sederhana (kepala bulat, titik mata, topi/jubah) bertulisan "sketsa ulang · ilustrasi".
- Koran selalu FIKTIF (nama karangan + tulisan kecil "koran fiktif"). Angka/tanggal dicek ke dua sumber, sumber kecil di layar.
- Semua gerak dihitung dari `t` (hash berseed), deterministik.

## Jangan
- Jangan caption di luar zona aman, lebih dari 2 baris, atau menutupi kata yang sedang ditandai.
- Jangan lembar penuh coretan tanpa fokus; jangan lebih dari satu bukti utama per shot.
- Jangan menampilkan atau meniru lukisan/foto asli, foto orang nyata, tanda tangan, logo, atau kepala koran nyata.
- Jangan gradasi pada kertas selain tepi menguning/lengkung; jangan blur selain whip dan bayangan (gaya ini tajam, bukan berkabut).
- Jangan menampilkan label "TypeMotion" atau ajakan "Komen MAU" dari kode asli; penutup memakai kalimat penutup brand.
- Jangan `Math.random()`/`Date`.

## Membangun di motlab
- **2D canvas** (`templates/template-2d.html`), satu halaman per adegan, kanvas 1080×1920. Kamera = `ctx.setTransform` (translate 540,960 → rotate → scale z → translate -x,-y) untuk lapisan dunia; caption, label, lampu, vinyet, debu digambar sesudahnya di koordinat layar.
- Port dari `asli/kode/dokumen/kit/`:
  - `palette.ts` → konstanta warna `D`, `MONO = 0.6`. `util.ts` → `hash`, `hs`, `draw`, `slam`, `pulse`, `smooth`, `scribbleEllipse`, `scribbleLine`, `bentAt`, `tornEdge`, `paperRect` (fungsi murni; string path SVG-nya langsung jadi `new Path2D(d)`).
  - `defs.tsx` → bayangan pakai `ctx.shadowColor='#140A05'`: kecil offset (2,4) blur 6 α .45, sedang (6,12) blur 18 α .5, besar (18,34) blur 44 α .55 (shadowBlur ≈ 2 × stdDeviation SVG). Pola `grain` (tile 160 px: 90 bintik `#5A4630` + 40 bintik putih) dan `cork` dibuat sekali ke canvas kecil lalu `createPattern`. Gradien `age`, `lamp`, `vig` (pusat 50 %,46 %, r 72 %: bening sampai 50 % lalu `#0A0503` α .72).
  - `surface.tsx`: `Desk` (papan bergradasi, serat bergelombang, 2 mata kayu, sambungan) dan `Cork` (papan gabus berbingkai). Buat lebih besar dari jangkauan kamera.
  - `paper.tsx`: `Sheet`, `Clipping` (tepi sobek, raster titik), `Folder`, `IndexCard`, `Photo` (polaroid berisi ilustrasi kode, sepia), `NewsLines`.
  - `type.tsx`: `Typed` (huruf demi huruf, tiap huruf sedikit beda posisi/tinta dari hash), `typedBox`, `typedEnd`, `Hand` (tulisan tangan dibuka kiri ke kanan dengan clip).
  - `marks.tsx`: `Highlight` (stabilo `multiply` α .72), `Circle`, `Arrow`, `Underline`, `Strike`, `Stamp` (bingkai ganda), `Sticky`, `Pin` (bola gradien), `Tape`, `RedString`, `Scrawl`. Draw-on = `setLineDash([len·p, len])` dengan panjang path dari titik.
  - `map.tsx` (`MapCard`, `MapPin`, `MapInset` lingkaran perbesaran + 2 garis), `sketch.tsx` (`SketchFigure` dengan topi turban/bicorne/blangkon/cap, mood, menunduk; `headAt`; `Hatch`), `props.tsx` (`Typewriter` dengan kereta bergeser per huruf, `Crumple`, `Bin`, `Mug`, `Pen`, `Lens`).
  - `camera.tsx`: `camAt`, `handheld`, `toScreen`, `whip`, `shake`, `Flash`, `shotOp`, debu `Motes` (26 titik `#FFE9C4` α .08-.26). `text.tsx` `Caption`/`CaseTag` → `scenes/caption.js` versi kertas. `closing.tsx` `CtaSheet` → lembar ketikan kalimat penutup brand.
  - Pola cerita: `stories/uji-gorengan.tsx` (terpendek), `stories/diponegoro.tsx` (banyak shot + pemilihan shot aktif), `stories/pilot-proklamasi.tsx` (mesin tik utuh + `typingState`). Jangan menjalankan apa pun dari folder asli.
- Filter SVG ke canvas: tinta (`ink`) cukup dari geser/opasitas per huruf di `Typed`; spidol (`marker`) sudah bergoyang dari `scribble*`; stempel bolong = gambar stempel ke canvas kecil lalu hapus bintik noise (tile noise dibuat sekali) dengan `destination-out`. Whip arah x/y = gambar lapisan dunia ke canvas cadangan, tumpuk 8 salinan bergeser rata α 1/8; arah z = `ctx.filter='blur(Npx)'` hanya di frame sapuan.
- Huruf: `get_font.py get` untuk "Courier Prime" `wght@400;700`, "Special Elite", "Old Standard TT" `wght@700`, "Playfair Display" `wght@900`, "Kalam" `wght@700`, "Permanent Marker" ke `<video>/assets/fonts`; tunggu semua di `window.ready` (daftar `FONTS`, gagal keras bila ada yang tidak termuat).
- Performa: bayangan kanvas mahal, batasi 3-6 kertas berbayangan per shot; simpan meja + pola sebagai pattern; blur hanya saat whip. Laptop GTX 1650 cukup; uji dulu dengan `?scale=0.5`.

## Contoh frame
- `asli/contoh-1.jpg` — tiru: meja kayu gelap dengan vinyet, dua lembar kertas krem bertumpuk miring berisi sketsa pensil tokoh berseragam dan bertopi (garis pensil abu, arsiran miring), judul tulisan tangan biru "Versi A: …" dan "Versi B: …", catatan kecil "sketsa ulang · ilustrasi, bukan lukisan asli", tag manila bertali di kanan atas, label bukti merah "BERKAS: 28 MARET 1830" di kiri bawah, tepi cangkir kopi dan pulpen terpotong di tepi layar. Di video kita tag kanan atas berisi nama akun (atau dihapus) dan caption kertas tempel muncul di y ±1330.
