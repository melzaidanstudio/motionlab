# Gaya: Kertas Potong Berlapis

## 1. Ciri gaya

Dunia dibangun dari lembar-lembar kertas berwarna yang dipotong tangan dan ditumpuk seperti kotak bayangan
(shadow box). Tiap lapis punya tepi bergerigi halus (bukan garis vektor mulus), serat dan noda kertas, garis terang
tipis di tepi atas (ketebalan kertas tertangkap cahaya), dan bayangan lembut yang jatuh ke lapis di belakangnya.
Kedalaman terbaca dari kabut: lapis jauh pucat dan menyatu dengan warna udara/air, lapis dekat pekat dan berbayangan besar.
Kamera bergerak paralaks: lapis dekat bergeser dan membesar lebih banyak dari lapis jauh.

Beda dengan gaya lain: Origami melipat lembar dalam 3D sungguhan; Kolase memakai potongan foto/majalah datar;
Kertas Potong tetap 2D tapi kedalamannya datang dari TUMPUKAN lapis + bayangan + kabut. Kalau sebuah still terlihat
seperti ilustrasi vektor biasa, naikkan bayangan lapis dekat dan haze lapis jauh.

Inti teknis: satu filter SVG di `kit/paper.tsx` (`<Paper>`): turbulence -> displacement (tepi potong), dua turbulence
dikalikan (serat + noda), flood haze, garis tepi atas, gaussian blur bayangan tergeser.

## 2. Palet dan tipografi

Laut + fajar (`C`, cerita contoh) dan darat senja (`LAND`, cerita uji). Warna rata per lapis; gradasi hanya untuk langit/air.

| Nama | Hex | Dipakai untuk |
|---|---|---|
| langit fajar | `#FBEFE2` -> `#F6E2CE` | langit laut |
| matahari | `#F7C9A0` / halo `#FADDC2` | matahari tiga lapis |
| air | `#D3E8E5` `#A9CDD0` `#86B2BA` | laut fajar, warna haze default |
| lapis laut jauh -> dekat | `#B4D1D3` `#86ACB6` `#557F8D` `#2E5664` | tebing, rumput laut |
| malam/badai | `#152330` `#2E4352` `#3F6878` | langit badai, ombak raksasa |
| paus | `#45707F` / perut `#CFE1DF` | hewan utama laut |
| kayu perahu | `#C8764A` `#E3A06B` | perahu |
| kulit / baju Raka | `#E5AF86` / `#F1DDBB` | tokoh |
| langit senja | `#EFC3A6` -> `#F8E2C6` | langit darat |
| gunung | `#C2B6C8` `#A8A2BF` | lapis jauh darat |
| sawah jauh -> dekat | `#CCD3A8` `#B5C590` `#9BB57B` `#7FA064` `#638552` `#4A6A40` | petak bertingkat |
| pematang | `#A27E58` / `#7E6044` | tanah tempat tokoh berjalan |
| kerbau | `#5F6870` / tanduk `#EBDFC6` | hewan darat |
| layangan | `#E25B44` + `#F2C04E` | satu warna pekat = benda utama |
| kartu teks | `#FBF3E6`, tinta `#1F3540`, dialog `#F7D7B4` | semua teks |
| bayangan kertas | laut `#0E3442`, darat `#3B2A33` | `PaperTheme` |

- Huruf: **Caveat 700** (Google Fonts, OFL), tulisan tangan di kartu kertas krem miring 1-1,5 derajat.
  Ukuran teks besar 92 px (min. 74), label merek 40 px. Kata belum diucapkan ditampilkan transparan 12%.
- Satu benda utama per adegan diberi warna paling pekat/hangat (ubur-ubur oranye, layangan merah) supaya mata menemukannya.

## 3. Tokoh dan bentuk

- Tokoh = beberapa bentuk kertas rata (badan, kepala bulat, lengan/kaki sebagai goresan tebal berujung bulat).
  Tanpa garis luar; pemisah bagian dari beda warna dan bayangan Paper.
- `Kid`: asal di pinggul, menghadap kanan, tinggi ~170 satuan lokal (skala 1-2,2 di layar). Lengan 48+46, kaki 34+34,
  IK dua tulang. Lengan dan kaki yang jauh 10-15% lebih gelap dari yang dekat (`shirtBack`, `pantsBack`).
- Wajah sederhana: satu mata (profil), alis, mulut, pipi merah muda. Ekspresi dari bentuk mata + mulut.
- Hewan: badan dari 1-3 path besar, lapis sisi badan sebagai Paper sendiri (paus) atau garis punggung (kerbau),
  kaki jauh lebih gelap di belakang badan. Mata besar dengan kilau dan kelopak yang bisa berkedip.
- Jangan menggambar tokoh realistis atau berlekuk detail: siluet harus terbaca seperti potongan gunting.

## 4. Gerak dan kamera

- Selalu ada yang bergerak: ombak/padi bergoyang (`Math.sin(f*k)`), awan bergeser, partikel naik/turun, tokoh bernapas.
- Kamera: `focusCam` (taruh titik dunia di titik layar, zoom 1-1,75) atau `parallax`. Dorong pelan 1,0 -> 1,12 per
  adegan tenang; tarik mundur untuk membuka dunia; getar (`shake`) hanya untuk benturan.
- Lapis d: langit 0, gunung 0,05-0,1, tengah 0,3-0,6, tanah tokoh 0,7-0,85, depan 1.
- Transisi: dissolve 12-18 frame, `PaperWipe` (tepi kertas sobek menyapu), `Flash` putih (kilat/keluar air),
  `TornFrame` + filter `sepia` untuk kilas balik. Tidak ada potong keras.
- Gerak tokoh halus (bukan on-twos), easing `Easing.inOut(cubic)` atau `out(back)` untuk sentakan.

## 5. Tekstur dan cahaya

- Tekstur sudah otomatis dari `<Paper>`; lapis butiran `grain` dan vinyet `vig` di atas seluruh layar (`PaperStage`).
- Atur per lapis: `rough` (2-4 kecil, 5-9 latar, 14-16 sobek), `shadow`/`shadowOp` (jauh 6/0,12, dekat 18/0,4),
  `haze` 0-0,4 (0,9 untuk benda yang hampir hilang dalam gelap), `edge` 0,25-0,8.
- Malam/gelap: langit gradasi tua, vinyet `vigDark`, haze tinggi; satu sumber terang (kilat, mata bersinar) digambar
  lagi DI ATAS vinyet supaya menyala.
- Sinar matahari bawah air: trapesium `url(#ray)`.

## 6. Larangan

- `Math.random()`, `Date`, atau apa pun yang tidak dari nomor frame.
- Bentuk tanpa `<Paper>` (terlihat seperti vektor datar), atau dua Paper dengan id sama (filter bentrok).
- Gradasi pada benda (pakai warna rata), garis luar hitam, blur di luar filter Paper.
- Teks di luar y 300-1450, teks lebih dari 2 baris, kartu menutupi wajah/benda utama.
- Anggota tubuh dobel, kaki melayang, tangan tidak sampai ke benda yang dipegang.
- Merek/tokoh/tempat nyata.

## 7. Cocok / kurang cocok

Cocok: dongeng rakyat dan legenda, kisah haru, alam dan hewan (laut, hutan, sawah), cerita anak, puisi/kutipan
puitis, kilas balik kenangan, intro buku cerita.
Kurang cocok: komedi cepat dengan banyak dialog (wajah terlalu sederhana untuk akting halus), explainer data/angka,
demo produk/aplikasi, adegan kota modern padat detail, aksi cepat dengan banyak potongan (filter berat dan gaya ini
bernapas pelan). Render lambat (1-3 detik per frame) karena filter kertas per lapis.

## 8. Peta file

| File | Isi |
|---|---|
| `kit/palette.ts` | `W`, `H`, huruf `HAND`, palet laut `C`, palet darat `LAND` |
| `kit/util.ts` | `hash`, `rot`, `ik`, `mixC`, `mixP`, `pulse` |
| `kit/paper.tsx` | `Paper` (inti gaya), `PaperTheme`, region `FULL/WIDE/TALL` |
| `kit/atmosphere.tsx` | `Defs` (gradasi, vinyet, grain, sepia, pola jaring), `Particles` |
| `kit/camera.tsx` | `focusCam`, `focusToScreen`, `parallax`, `shake`, `PaperWipe`, `TornFrame`, `Flash`, `PaperStage` |
| `kit/shapes.ts` | `waveStrip`, `ridge`, `cliff`, `cloudBank` |
| `kit/sea.tsx` | `Kelp`, `SeaFan`, `Jelly`, `Fish` |
| `kit/sets.tsx` | `DawnBack` (set fajar laut lengkap) |
| `kit/land.tsx` | `mountain`, `Terrace`, `RiceRows`, `Dike`, `Palm`, `Bird`, `SunDisc`, `Cloud`, `WindStreaks` |
| `kit/kid.tsx` | `Kid`, `Pose`, `Look`, `RAKA`, `runCycle` |
| `kit/whale.tsx` | `Whale`, `WhaleEye` |
| `kit/kerbau.tsx` | `Kerbau`, `NECK`, `HORN_TIP`, `kerbauToWorld` |
| `kit/props.tsx` | `Hull` (perahu), `Caping`, `Kite` |
| `kit/text.tsx` | `Caption`, `words`, `Label` |
| `stories/paus.tsx` | cerita contoh 34,7 dtk + `PausSampul` |
| `stories/uji-layangan.tsx` | cerita uji darat 11 dtk (pola terpendek untuk disalin) |
| `stories/pilot-paus.tsx` | pilot 9 dtk, berdiri sendiri |
| `entry.tsx` | `Contoh`, `Sampul`, `Uji`, `Cerita`, `Pilot` |
