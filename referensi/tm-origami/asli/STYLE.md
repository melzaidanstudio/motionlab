# Gaya Origami

## 1. Ciri gaya

Dunia yang benar-benar terlipat dari kertas dalam 3D sungguhan. Tiap benda adalah lembar tipis: muka berwarna (kami),
punggung putih yang terlihat di lipatan, tepi tebal kertas yang krem, serat halus, dan bekas lipatan samar. Benda
bisa MELIPAT dan MEMBUKA di depan kamera (sudut engsel dianimasikan), jadi pesawat terbentuk dari lembar datar dan
rumah berdiri dari jaring kertas yang rebah.

Beda dengan gaya lain: Low-Poly memakai balok padat bersisi datar pastel; Origami memakai LEMBAR (bukan padat) dengan
punggung putih, tepi tebal, garis lipat, dan gerak lipat. Beda dengan Kolase: kolase datar 2D, origami berdiri 3D
dengan bayangan lembut. Kalau sebuah still bisa disangka low-poly, tambahkan lembar yang punggung putihnya terlihat.

## 2. Palet dan tipografi

Kami (pekat-lembut, bukan pastel): vermilion `#e0503a`, coral `#ec7a5c`, mustard `#e8b23a`, kuning matahari `#f2c94c`,
daun `#6fa75a`, lumut `#4f8a4b`, rumput `#a9c97f`, teal `#2f8f8a`, sungai `#3f86c6`, indigo `#34508f`, plum `#8a4f86`,
pink `#e98aa0`, kulit `#f0c49b`, tinta `#2b2a33`, kraft `#b98a5a`.
Punggung putih `#f8f5ee`, tepi kertas `#ece4d3`, langit kertas `#a9cfe6` ke `#f4ead8`.

Tipografi: Zen Maru Gothic 700 (Google Fonts, OFL) di label pita kertas krem yang membuka lipatannya. Teks min. 50 px.
Satu warna pekat untuk tokoh utama atau benda utama (di contoh: pesawat vermilion) supaya mata langsung menemukannya.

## 3. Tokoh

`PaperChild` (kit/child.tsx): kaki dan lengan = tabung kertas tiga sisi (prisma), baju = rok berlipit 8 lipit
(gunung-lembah) dengan dalam putih. Kepala = BALON KERTAS segi sepuluh (`facetLathe`: profil diputar, normal datar per
segi, jadi tiap segi terbaca sebagai lipatan), bukan kotak. Pita tengah kepala tegak supaya tiga segi depan datar; wajah
= lembar kulit TIGA PANEL yang ditekuk mengikuti segi itu (`ThreePanel`: panel tengah + dua sayap berengsel), jadi mata
di panel tengah tetap utuh dari 3/4 dan pipi ikut tertekuk di sayap. Rambut = tutup kertas coklat hangat (bukan hitam)
yang dalamnya putih, rambut bob di 7 segi belakang dengan keliman bawah dilipat keluar (punggung putih terlihat), poni
bergerigi tiga panel dengan satu sudut dilipat balik (segitiga putih), dan jambul kecil dilipat dua. Mata besar dengan dua
kilau, alis melengkung, pipi merah muda: itu yang membuat tokoh manis.
Wajah digambar tinta: `focus` (lidah keluar sedikit), `joy`, `wow`, `happy` (mata melengkung), `blink`, `calm`.
Pupil mengikuti `look`. Kepala memandang benda dengan `lookAtHead` (batasi pitch kepala supaya atas rambut tidak menutupi wajah).

Tangan: IK dua tulang. Kamu memberi TITIK tangan (dunia, ubah ke lokal), siku dihitung sendiri. Benda yang dipegang
diletakkan di titik tangan + offset kecil; tangan selalu di bawah/menjepit benda. Jangkauan lengan 0.55 satuan dari bahu
(bahu di y 0.86); titik lebih jauh dipendekkan, jadi tangan akan "melayang" kalau target terlalu jauh: dekatkan benda.
Tokoh lain: salin `PaperChild`, ganti warna, ukuran, rambut. Hewan: lihat `Crane` (sayap berengsel mengepak).

## 4. Tempat

- Luar ruangan: `Ground` (kertas hijau dengan bekas lipatan kotak), `Patch` (sawah, jalan setapak), `TentHill`
  (lembar dilipat jadi tenda, untuk bukit DEKAT), `PaperSun`.
- Latar jauh = diorama kertas berlapis, semuanya menghadap pusat adegan (`faceYaw`, prop `to`):
  `PaperHill` = lembar bukit berdiri dengan tepi atas bergelombang, tebal terlihat, bekas lipat diagonal, dan lembar
  punggung putih sedikit lebih besar di belakangnya (tepi putih mengintip). Susun 3 cincin (dekat hijau terang, tengah
  hijau tua, jauh hijau kebiruan, makin jauh makin tinggi). `Mountain` = SATU lembar dilipat gunung-lembah: tiga baris
  titik maju-mundur + puncak krem, tiap segi memantulkan cahaya beda (lipatan tajam), plus punggung putih bertepi.
  JANGAN pakai kerucut berlipit untuk gunung: terbaca low-poly.
- Langit: `SkyBackdrop` = pita-pita kertas biru bertumpuk dengan tepi bergelombang dan bayangan tipis di bawah tiap tepi
  (bukan gradasi halus). `Cloud` = tiga lembar (putih depan, biru pucat bergeser di belakang, gumpal kecil), tepi tebal.
- Kampung: `House` (dinding berengsel + atap selembar terlipat; `pop` = frame mulai berdiri dari jaring datar),
  `Tree` (kerucut berlipit bertumpuk), `FanTree` (kipas akordeon), `Stall` (lapak dengan tenda bergaris yang mengepak),
  `PaperRiver` (pita biru akordeon yang lipatannya bernapas), `PaperBoat`, `MasuBox` (kotak masu, bisa jadi meja).
- Dalam ruangan: pakai `MasuBox` untuk perabot, `Slab` + `Hinge` untuk dinding/lantai lembar, `creasedTexture` untuk
  pola lantai. Semua tetap lembar, bukan balok padat.

## 5. Cahaya dan suasana

`PaperLightRig` = satu matahari dengan bayangan lunak yang ikut target kamera (`span` kecil untuk close-up = bayangan
tajam), hemisphere hangat, cahaya belakang tipis supaya tepi kertas bersinar. Material kertas punya `glow` kecil
(cahaya menembus kertas). Rig: `DAYLIGHT` (siang studio), `GOLDEN` (sore hangat). Malam: turunkan sunPower ke 0.6,
langit indigo, lalu beri awan/lampion `glow` 0.5 supaya kertasnya tampak bercahaya dari dalam.

## 6. Kamera, transisi, caption

Kamera berkunci (`keysV`) dengan easing; mengikuti benda terbang memakai posisi benda beberapa frame sebelumnya (lag) agar
lembut. Benda kecil terbang (pesawat 0.48): kamera DEKAT di belakang-samping (offset ~[0.7, 0.4, 1.3], jarak ~1.5, fov 50)
dan menunduk ~20 derajat ke target di depan-bawah benda, supaya atap, pasar, sungai mengisi frame vertikal dan langit
hanya pita tipis di atas. Terbangkan benda RENDAH (sedikit di atas atap), bukan tinggi di langit kosong.
Loop: kecil (jari-jari ~0.75) di atas landmark (sungai), kamera di samping-ATAS (sekitar 2 satuan, lebih tinggi dari puncak
loop) jadi latarnya tanah, sungai, rumah, bukit, bukan langit. Target = campuran pusat loop dan benda (0.6), naikkan ke
benda (0.9) saat keluar loop supaya benda tidak lepas dari frame.
Aksi lempar: kamera SAMPING tegak lurus arah lempar, tokoh di tengah-kiri, ruang di belakang tokoh untuk ancang-ancang.
Ayunan: tarik keluar-samping di bawah dagu -> ke belakang kepala -> lewat atas bahu -> lepas di depan (gerak cepat linear
9 frame), lengan lain membidik ke depan lalu ditarik saat badan berputar (`twist` -0.5 -> +0.38, `lean` -0.16 -> +0.24).
Jalur benda yang dipegang jangan lewat di depan wajah dari sudut kamera.
Transisi khas: `PaperSweep` (lembar krem menyapu layar diagonal dengan sudut terlipat); pindah kamera tepat di `mid`.
Teks: `PaperLabel` (pita kertas yang membuka), di y 300-450, di atas kepala tokoh. Seluruh layar diberi `PaperGrain`.
Benda terbang meninggalkan `Trail` serpih kertas supaya jalurnya terbaca di layar HP.

## 7. Kesalahan umum

- Terlihat low-poly: terlalu banyak benda padat. Ganti dengan lembar (Slab) yang punggung putih dan tepinya terlihat.
- Lipatan tembus lantai/benda: lembar yang melipat ke bawah perlu diangkat dulu (di contoh lembar naik 0.2 saat dilipat dua).
- Z-fighting lipatan 180 derajat: engsel diletakkan di permukaan atas (`T/2`), jadi lembar menumpuk tepat di atasnya.
- Benda menembus wajah: pesawat panjang 0.48; pegang miring ke samping saat dekat muka, titik tangkap di depan dada.
- Frame vertikal sempit: tokoh 1.4 satuan perlu jarak kamera ~2.8 pada fov 44. Ukur lebar terlihat = 2·d·tan(fov/2)·0.5625.
- Atas rambut menutup wajah: kamera jangan jauh di atas kepala, batasi pitch kepala.
- Kepala kotak + rambut hitam = berat dan mendominasi. Pakai balon segi sepuluh, rambut coklat hangat, poni setinggi dahi
  (bukan sampai alis), wajah tiga panel. Lihat versi 360 px: mata harus masih terbaca.
- Benda depan (meja/kotak) menutupi badan: buat rendah (setinggi pinggul, 0.38) dan letakkan kamera 3/4 samping, bukan
  di garis lurus kamera-tokoh.
- Shot terbang kosong (langit saja, benda titik kecil): kamera terlalu jauh/terlalu rendah, atau benda terbang terlalu tinggi.
- Gunung terbaca low-poly: kerucut berlipit simetris. Ganti `Mountain` lembar terlipat bertepi putih.
- Bukit tenda tanpa ujung terlihat seperti dua lembar melayang: selalu tutup ujungnya (sudah di `TentHill`).
- Still putih kosong: render ulang (lebih dari 3 proses sekaligus bisa gagal).

## 8. Peta file

- `kit/paper.ts`: serat, bekas lipatan, palet `KAMI`, `paper()` (muka/punggung/tepi), `slabGeometry`, `pleatGeometry`, `prismGeometry`.
- `kit/fold.tsx`: `Hinge` (lipat di garis), `Slab`, `PleatShell`.
- `kit/plane.tsx`: `PaperPlane` dengan `fold` {corner, half, wing}; contoh pola lipat bersarang.
- `kit/child.tsx`: `PaperChild`, `ChildPose`, IK `solveArm`, `lookAtHead`, `facetLathe` (benda putar bersegi).
- `kit/village.tsx`: rumah, pohon, sungai, perahu, lapak, bangau, tanah, bukit tenda, `PaperHill`, `Mountain`, `faceYaw`,
  langit berlapis, awan berlapis, matahari, kotak masu.
- `kit/flight.ts`: `makeFlight` (jalur + waktu + arah + bank, aman untuk loop).
- `kit/light.tsx`: `PaperLightRig`, `DAYLIGHT`, `GOLDEN`, `PaperCamera`.
- `kit/overlay.tsx`: `PaperLabel`, `PaperSweep`, `PaperGrain`. `kit/motion.ts`: `keys`, `keysV`, `ramp`, `sway`. `kit/fonts.ts`.
- `stories/pesawat.tsx`: cerita contoh (tabel beat di kepala file).
