# Gaya: Papan Tulis Tangan

## 1. Ciri gaya

Video penjelasan di papan tulis putih: sebuah tangan sungguhan (vektor berbayang, kulit bergradasi, kuku, buku
jari, lengan baju) memegang spidol dan menggambar garis demi garis. Gambar muncul TEPAT di ujung spidol saat tangan
lewat, bukan memudar. Hampir semuanya garis hitam; warna hanya aksen (coretan merah, arsiran kuning/biru/hijau).
Papan bergeser cepat ke area baru (pan dengan blur gerak) atau disapu bersih sebelum bab baru.

Penonton mengenali genre dari tiga hal sekaligus: (1) papan putih bersih dengan kilap dan bekas hapusan samar,
(2) tangan memegang spidol yang benar-benar menggambar, (3) garis spidol hitam sederhana yang tumbuh. Kalau salah
satu hilang (misal tangan tidak terlihat, atau gambar muncul memudar), gaya ini jatuh jadi "doodle biasa".

Beda dengan gaya lain di katalog: Kapur Papan Tulis = papan hijau gelap + kapur; Sketsa Pensil = arsiran pensil
di kertas; Papan Tulis Tangan = papan PUTIH, spidol hitam, dan tangan realistis yang menggambar.

Inti teknis:
- `kit/ink.tsx`: tiap garis/tulisan/arsiran adalah Item dengan jendela waktu `t0..t1`. Garis tumbuh dengan
  `strokeDasharray` (pathLength 1), tulisan dibuka mask kiri ke kanan, arsiran warna = zig-zag yang dipotong bentuk.
- `penAt()` menghitung posisi ujung spidol dari item yang sedang digambar; `PenHand` menaruh tangan di sana lewat kamera.
- `kit/hand.tsx`: tangan kanan dari tabung-tabung jari (Catmull-Rom + lebar per ruas), bayangan/kilau blur di dalam
  klip tiap jari, kuku, buku jari, tendon samar, bayangan jatuh di papan. Sudut tangan mengikuti bahu di luar layar
  kanan bawah, jadi lengan terlihat berayun alami.

## 2. Palet dan tipografi

| Nama | Hex | Dipakai untuk |
|---|---|---|
| papan | `#FBFBF9`, kilap `#FFFFFF`, tepi `#E9EAE8` | latar, selalu putih |
| bekas hapusan | `#C9CCCF` (opacity 0,1-0,2, blur) | tekstur papan, ikut kamera |
| tinta hitam | `#1B1D21` | 90% garis dan teks |
| abu | `#6B7078` | label kecil, merek |
| merah | `#E0402F` | coretan, tanda silang, kata penting |
| biru | `#2467D6` | panah naik, aksen tokoh kedua |
| hijau | `#2E9B57` | uang, tabungan, "benar" |
| oranye | `#F08A1C` | makanan, kehangatan |
| kuning | `#F5C518` | koin, matahari, sorotan |
| kulit (default) | `#E7B595` terang `#F6D4BE` bayang `#B97A5B` | tangan (`SKIN`, alternatif `SKIN_TAN`) |
| lengan baju | `#2F4A6B` | kemeja biru tua |
| badan spidol | `#FAFBFC` -> `#9EA4AB`; ujung + tutup = warna tinta aktif | spidol ganti warna otomatis |

- **Mali 700** (Google Fonts, OFL): teks besar/caption VO, huruf spidol rapi. Ukuran 72-92 (min. 64).
- **Patrick Hand** (Google Fonts, OFL): label kecil di gambar dan merek. 40-60 px.
- Satu warna aksen per benda; jangan mewarnai semua. Kata berwarna di caption otomatis mendapat garis bawah spidol.

## 3. Bentuk dan tokoh

- Garis: lebar 8 (utama), 5-7 (detail/wajah), 12-16 (coretan/panah besar). Ujung bulat. Goyangan tangan kecil dari
  noise (`curve()`, `line()` sudah memberinya). Tidak ada gradasi pada gambar papan.
- Tokoh: doodle depan (kepala bulat, wajah titik + garis, badan bergaris luar, lengan/kaki satu garis tebal, tangan
  lingkaran kecil). `person()` memberi pose (`down/hips/wave/point/hold/cross/up`), rambut (`hijab/short/bun/bald/cap`),
  ekspresi (`smile/smug/shock/frown/grin/think/sad`). Tinggi tokoh s=1 kira-kira 560 px.
- Warna tokoh hanya lewat arsiran (kerudung biru, baju oranye). Dua tokoh = dua warna berbeda.
- Tangan penggambar SELALU tangan kanan dari kanan bawah; satu tangan saja di layar.

## 4. Gerak dan kamera

- Ada yang tumbuh hampir setiap saat: tangan menggambar 55-110 px garis per frame (cepat, seperti video yang dipercepat).
  Jeda pendek (<= 22 frame) tangan terangkat dan melompat melengkung; jeda panjang tangan keluar ke kanan bawah.
- Kamera = papan bergeser: pan cepat 10-15 frame (easing tajam) ke area papan baru, blur gerak otomatis
  (`BoardMotion`). Zoom pelan 1,0 -> 0,8 untuk "membuka" gambar panjang (antrean, grafik). Pembuka boleh zoom dari
  1,6 ke 1,0 dalam 20 frame sebagai hook.
- Gambar boleh bergerak sedikit sesudah tergambar (kepala menggeleng, koin jatuh) dengan `<g transform>`, tapi
  inti gaya tetap: gambar MUNCUL lewat spidol.
- `WipeClean`: sapuan putih 10 frame sebelum kartu penutup atau bab baru.

## 5. Tekstur dan cahaya

- Papan: gradasi radial (kilap kiri atas), bekas hapusan samar yang ikut kamera, garis kilap lampu diagonal tipis.
- Tinta: filter `pt-ink` (displacement 1,8) membuat tepi spidol sedikit kasar; arsiran warna `pt-fillink` bergaris
  seperti spidol yang kering.
- Tangan: bayangan jatuh lembut di papan (makin terangkat makin jauh), kilau buku jari, bayangan kontak antar jari.

## 6. Larangan

- Gambar yang muncul dengan fade/pop tanpa tangan (kecuali label kecil `noHand` atau benda yang bergerak).
- Latar berwarna, tekstur kertas, atau gradasi pada gambar. Papan selalu putih.
- Lebih dari satu aksen warna per benda; caption lebih dari 2-3 baris; teks di luar y 300-1450.
- Dua tangan, tangan kiri, tangan tanpa spidol saat menggambar, ujung spidol tidak menempel di garis yang tumbuh.
- `Math.random()`/`Date`: semua dari nomor frame (`hash()`, noise ber-seed).
- Maskot, palet, atau huruf khas channel papan tulis tertentu. Tokoh/merek/tempat fiktif.

## 7. Cocok / kurang cocok

Cocok: explainer (cara kerja, kenapa bisa begitu), cerita motivasi/keuangan dengan twist, dongeng atau fabel singkat,
tips langkah demi langkah, resep sederhana, perbandingan dua pilihan, edukasi sains dasar, pitch ide.
Kurang cocok: aksi cepat/laga, horor atmosferik, adegan emosional yang butuh wajah detail, pamer produk nyata
(foto), cerita dengan banyak latar penuh warna. Gambar doodle sederhana: kalau butuh ilustrasi detail, waktu
gambar tangan jadi lama dan cerita melambat.
Render: sekitar 0,1 detik per frame pada skala 0,4 dan 0,3-0,6 detik per frame penuh (tanpa 3D).

## 8. Peta file

| File | Isi |
|---|---|
| `kit/palette.ts` | `W`, `H`, huruf `MARKER`/`NOTE`, `INK`, `BOARD`, `SKIN`/`SKIN_TAN`, `SLEEVE`, `MARKER_BODY` |
| `kit/geom.ts` | `Pt`, `curve`, `line`, `poly`, `arc`, `circle`, `box`, `shift`, `scaleAt`, `pointAt`, `slice`, `hash` |
| `kit/ink.tsx` | `stroke`, `strokes`, `write`, `fill`, `sequence`, `delay`, `moveItems`, `endOf`, `Ink`, `penAt` |
| `kit/hand.tsx` | `MarkerHand` (tangan + spidol, posisi manual), `handAngle`, `HandDefs` |
| `kit/board.tsx` | `BoardStage`, `camAt`/`CamKey`, `camTransform`, `toScreen`, `BoardMotion`, `PenHand`, `WipeClean` |
| `kit/people.ts` | `person`, `face`, `toItems` |
| `kit/props.ts` | `cup`, `ticket`, `piggy`/`piggySlot`, `coin`, `cross`, `oven`, `bread`, `aroma`, `shop`, `tiny`, `crack`, `hammer`, `sunrise`, `cash`, `bar`, `drawingItems` |
| `kit/text.tsx` | `Caption`, `say`, `Brand` |
| `stories/hemat.tsx` | cerita contoh "Celengan Dina" 29,5 dtk + `SampulHemat` |
| `stories/pilot-hemat.tsx` | pilot 4 dtk (adegan pembuka) |
| `stories/uji-katrol.tsx` | cerita uji "Katrol" 11 dtk (pola terpendek untuk disalin) |
| `entry.tsx` | `Contoh`, `Sampul`, `Uji`, `Cerita`, `Pilot` |
