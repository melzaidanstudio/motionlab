# Gaya Mainan Kayu — rujukan

## 1. Ciri gaya

Video 3D sungguhan yang terlihat seperti foto mainan kayu di atas meja: balok, roda, dan tokoh pasak
(peg doll) bersudut bulat, serat kayu terlihat jelas, bagian bercat mengilap dengan cat terkelupas di tepi.
Cahaya siang hangat dari jendela, bayangan lembut, dan ruang tajam sempit (depth of field dari kedalaman
sungguhan) membuat semuanya terasa kecil dan bisa dipegang. Bedanya dengan gaya lain: bukan sisi datar
low-poly, bukan tokoh 2D, bukan lempung; bahan kayu + cat, dan gerak mainan yang sedang dimainkan
(meloncat kecil, bergoyang di roda, roda berputar sesuai jarak).

## 2. Palet dan tipografi

- Kayu beech `#ecc99a` (serat `#b47d48`), walnut `#7c4a2b` (serat `#3a1d0d`), oak meja `#d7a468`, cherry `#c07a4d`.
- Cat angka 1-5: merah `#e2453a`, oranye `#f2961c`, hijau `#3aa65a`, biru `#2f84d4`, ungu `#8a59cf`.
- Kuning anak bebek `#ffd23c`, putih Mama `#fbf5ea`, papan main mint `#a9dcc4`, jalan krem `#f6e7c6`, dinding `#efe2cc`.
- Huruf: Fredoka (Google Fonts, OFL) 600-700. Dipakai di caption dan di angka yang dicat pada balok.

## 3. Tokoh

- Tokoh pasak = satu `LatheGeometry` (alas lebar, pinggang, bahu bulat) + kepala bola terpisah supaya bisa
  menoleh, mendongak, memiringkan kepala. Wajah: mata bola hitam gepeng (kedip = skala y), titik kilau putih,
  pipi merah muda dicat, paruh bilah bulat dengan rahang bawah berengsel (kwek = buka-tutup).
- Sayap = elipsoid berengsel di bahu (`wing` 0..1 = mengepak). Ekor kerucut kecil, syal torus.
- Tidak ada lengan: aksi lewat loncat, goyang, sayap, kepala, paruh. Untuk tokoh pasak berlengan, buat
  lengan sebagai kapsul berengsel di bahu dan pastikan tangan menyentuh benda yang dipegang.
- `DuckPose`: beak, blink, headYaw/Pitch/Roll, wing, lean, wobble. Tiap frame setiap tokoh harus punya
  minimal satu gerak (kedip, kepala bergoyang, sayap).
- Kendaraan: roda selalu menyentuh lantai (pusat roda = jari-jari). Saat meloncat, badan naik penuh,
  roda hanya 40%. Putaran roda = jarak / jari-jari, jadi tidak tergelincir.

## 4. Tempat

- Dalam ruangan: meja papan oak (tekstur kanvas papan berjajar), papan main bercat dengan serat terasa lewat
  bump, jalan bercat dengan garis putus, dinding krem jauh di belakang.
- Pemandangan: `ToyTree` (bola atau kerucut), `ToyHouse`, `RingTower`, `PlainBlock`. Taruh di kiri-kanan
  jalan dan jauh di belakang, supaya kabur oleh depth of field.
- Luar ruangan: tetap "di meja" — ganti warna papan (hijau rumput, biru sungai) dan tambah pohon; dunia
  mainan tidak pernah menjadi alam sungguhan.

## 5. Cahaya dan suasana

- `DaylightRig` + `MORNING`: matahari hangat `#ffe6c2` dari kiri atas belakang dengan bayangan PCF lembut
  (radius 6), langit hemisphere hangat, pengisi biru tipis dari kanan. `SoftRoom` memberi pantulan lembut
  pada cat mengilap.
- Sore: matahari lebih rendah dan jingga (`sun: [-6,3,1]`, `#ffc58a`). Malam/tidur: matahari biru redup +
  lampu titik hangat dari rumah mainan. Gaya ini untuk konten ramah; jangan seram.

## 6. Kamera, transisi, caption

- `ToyLens`: lensa sempit (fov ~30), kamera sedikit di atas mainan seperti foto produk mainan.
  `focus` = titik tajam (tokoh yang sedang beraksi), `aperture` 12-16 untuk dekat, 6-8 untuk lebar.
- Gerak kamera: kunci (CamKey) yang diinterpolasi dengan easing, plus drift kecil. Tidak ada orbit dan
  tidak ada potong keras; pindah fokus = tarik fokus (focus pull) bersamaan dengan geser kamera.
- Caption: `WordPlaque` (papan kayu beech, tepi tebal, huruf Fredoka berwarna cat, pop memantul) dan
  `BeadCounter` (deret manik penghitung). Taruh di y 300-700; tokoh di y 750-1750.

## 7. Kesalahan umum

- Tekstur angka memakai font cadangan: tekstur harus dibuat sesudah `fontsReady()` (`useWoodKit` mengurus ini).
- Bahan dibuat ulang tiap frame: selalu pakai `kit.paint/gloss` (ter-cache), jangan `new Material` di render.
- Caption menutupi kepala tokoh: naikkan `ty` kamera (adegan turun di layar) atau mundurkan kamera.
- Tokoh terpotong tepi kiri/kanan: geser `along` target kamera ke arah tokoh yang beraksi.
- Paruh atas-bawah sama besar terlihat seperti burger: rahang bawah lebih kecil dan terselip.
- Semua tajam: aperture terlalu kecil; semua kabur: `focus` bukan di tokoh.
- Banyak still sekaligus memberi frame putih: render still berurutan.

## 8. Peta file

```
kit/fonts.ts    Fredoka + fontsReady
kit/wood.ts     tekstur kanvas (serat, cincin tahun, cat terkelupas, muka balok angka), useWoodKit, NUM_COLORS
kit/motion.ts   hop, hops, squash, quack, blink, bezier lintasan, yawOf, rightOf
kit/toys.tsx    Wheel, PegDuck (+DuckPose), NumberCar, MamaCart, Rope, ToyTree, ToyHouse, RingTower, PlainBlock, Bead
kit/world.tsx   SoftRoom, DaylightRig (+MORNING), Tabletop (meja, papan, jalan, dinding), BOARD_Y
kit/lens.tsx    ToyLens: kamera + depth of field + tone map
kit/overlay.tsx WordPlaque, BeadCounter, popScale
stories/bebek.tsx  contoh "Lima Anak Bebek" (berhitung 1-5)
entry.tsx       komposisi Contoh dan Sampul
```
