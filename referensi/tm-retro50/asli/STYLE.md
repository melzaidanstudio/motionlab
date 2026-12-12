# Gaya: Kartun Retro 50an

## 1. Ciri gaya

Kartun bioskop/televisi tahun 50an (aliran "mid-century modern", seperti studio UPA): semua bidang warna rata tanpa garis
tepi, bentuk geometris sederhana, tokoh jangkung kurus dengan kaki dan lengan sangat panjang, dunia datar seperti
lukisan latar gouache. Yang membedakannya dari gaya kartun datar lain:

- **Tekstur gouache kering**: tepi semua bentuk bergetar halus (filter `#gouache`: feTurbulence + displacement),
  lalu di atas seluruh gambar ada noda, sapuan kuas horizontal, butir kertas, bintik cat, dan vinyet (`PaperOverlay`).
- **Animasi terbatas**: tokoh berganti gambar tiap 2 frame (`stepped(frame, 2)`), pose kunci ditahan, lari kucing hanya
  dua gambar bergantian. Kamera tetap halus (frame penuh), jadi kontrasnya terasa seperti kartun lama.
- **Akting besar**: "take" (mata melotot, rahang jatuh, topi melompat), squash & stretch, salto, nyungsep, bintang pusing.
- **Arsitektur datar**: rumah jengki dengan atap miring tidak simetris, jendela roster, papan nama Limelight;
  kedalaman hanya dari tumpang tindih dan bayangan lis atap.

## 2. Palet dan tipografi

Hanya warna di `kit/palette.ts` (`K`). Tiap warna punya Lt (sisi terang) dan Dk (sisi bayangan).

| Nama | Hex | Dipakai untuk |
|---|---|---|
| skyTop / skyMid / skyLow | `#264f78` / `#3f6f97` / `#9db8bf` | langit (gradien), awan lonjong |
| cream / creamLt / creamDk / creamShade | `#e6d6ae` / `#efe3c3` / `#cdb68a` / `#b9a073` | dinding, kaus, kain, teks terang, bayangan lis |
| ochre / ochreLt / ochreDk | `#c8933f` / `#d9b26b` / `#a7742f` | tanah, kayu, tepi plate teks, bintang |
| sand / sandDk | `#d4ab62` / `#b98a45` | tanah, kardus |
| teal / tealDk / tealLt | `#2f6f6b` / `#21504e` / `#4d8c86` | gerobak, panel dinding, daun, blus |
| rust / rustDk | `#a8492a` / `#76321d` | atap, jas, sepatu, plate teriakan |
| navy / navy2 / navy3 | `#1c2130` / `#2a3245` / `#3a4459` | rambut, mata, celana, tiang, plate teks, iris |
| skin / skinDk / skinFar | `#c58a5c` / `#9d6741` / `#7f5133` | kulit (dekat / bayangan / sisi jauh) |
| ginger / gingerDk / gingerFar | `#c66a2e` / `#8f4420` / `#a3531f` | kucing oranye |
| alu / aluDk | `#cbc6b2` / `#9e9a87` | panci, pintu lift |
| leather / leatherDk | `#8f5a32` / `#6a4024` | celemek, tas, sadel |
| mouth | `#4a1c13` | mulut terbuka |

- Judul, papan nama, teks besar: **Limelight** (OFL), huruf papan nama tahun 50an.
- Label kecil, pita: **Josefin Sans 700** (OFL), geometris mid-century.
- Teks besar per frasa: plate navy (biasa) atau karat (teks KAPITAL = teriakan), tepi dalam oker, miring ±2°, muncul "pop".

## 3. Tokoh dan bentuk

- **Proporsi**: dewasa torso ~430, lengan 262 + 250, kaki 345 + 335 (tinggi ~1050 px), bahu lebar 2x62, pinggang 2x44.
  Anak = setengah ukuran dengan kepala bulat besar. Jangan memendekkan kaki: kaki panjang adalah ciri gaya.
- **Bahan**: ruas meruncing `Seg` (ujung bulat) untuk semua anggota; badan trapesium; kepala elips miring -6°;
  hidung segitiga panjang; mata titik; alis tebal yang berakting. Tanpa garis tepi.
- **Bayangan**: satu bidang Dk di sisi kiri badan/kepala; lengan & kaki di sisi jauh memakai warna "far" (lebih gelap).
- **Sendi**: IK dua ruas. `armIK` ke titik tangan (memperhitungkan sx/sy), `plant`/`runLegs`/`legIK` untuk kaki.
  Person selalu menggambar 2 lengan + 2 kaki dengan urutan tetap, jadi tidak ada anggota dobel.
- **Benda di tangan**: Hold `grip` + `nItem`/`fItem` (gagang di (0,0)); kepalan menutupi gagang dan benda tetap tegak.
- **Ekspresi dewasa**: look, happy, proud, soft (malu/haru, pipi merah), sly, angry, search, pant (ngos-ngosan),
  dazed (mata X), take (kaget besar). Anak: gasp, laugh. Pakai `talk` (0..1) untuk mulut bicara.
- **Hewan**: kucing kapsul lonjong + 4 kaki IK + ekor 3 ruas + kepala bertelinga segitiga; anak kucing kepala besar.
- **Kedalaman**: tokoh depan berdiri di y 1700; tokoh "di dalam" pintu/lift berdiri di y 1600 dengan skala 0.86.

## 4. Gerak dan kamera

- Semua gerak tokoh dari `t = stepped(frame, 2)`; kamera, iris, dan teks dari `frame`.
- Pola akting: antisipasi (2-6 frame mundur) -> aksi cepat (4-8 frame) -> tahan pose (10-30 frame) dengan napas kecil.
- Benturan: `Impact` 10 frame + getar kamera (`shakeAt`) 10-12 frame + benda bergoyang (`hit`).
- Kamera: menyamping mengikuti kejar-kejaran (cx = fungsi posisi tokoh), skala 0.8-0.95 untuk lebar, 1.1-1.8 close-up.
  Pindah dengan `camMove`/`ramp` 20-40 frame. Tidak ada rotasi kamera.
- Ganti tempat: **iris** menutup 12-14 frame, lalu membuka 12-14 frame. Tidak ada potong keras.

## 5. Tekstur

`RetroDefs` + `Paint` + `PaperOverlay` sudah mengatur semuanya:
- `#gouache`: dua lapis displacement (kasar 8 px, halus 3.5 px) di semua gambar dunia.
- Overlay: `mottle` (noda besar, overlay .45), `brush` (sapuan horizontal, overlay .32), `grain` (.4), `speck` (bintik cat
  cokelat .35), `vig` (vinyet hangat). Kartu penutup: `PaperOverlay light`.
- Teks layar dan label tidak difilter supaya tetap tajam.

## 6. Larangan

- Garis tepi hitam, gradasi di tokoh, bayangan lembut/blur, cahaya 3D, warna neon atau hitam murni.
- Proporsi realistis atau gemuk-pendek ala kartun modern; mata besar berkilau ala anime.
- Gerak halus 60 fps di tokoh (merusak rasa "on twos"); kamera berputar; potong keras tanpa iris/dissolve.
- `Math.random()` (semua harus deterministik dari frame); merek/tokoh/tempat nyata.
- Tangan tambahan untuk memegang benda; kaki menembus lantai; kepala tokoh tertutup plate teks.

## 7. Jenis cerita

Cocok:
- Komedi slapstick dan kejar-kejaran (pencuri kecil, salah paham, benda jatuh, rintangan beruntun).
- Kehidupan jalanan, pasar, kantor, kampung kota; cerita pedagang, pegawai, tetangga.
- Fabel dengan hewan (kucing, anak kucing; hewan lain dari pola kucing).
- Nostalgia, kisah merek bernuansa retro, iklan UMKM dengan maskot.

Kurang cocok (jujur):
- Drama serius, horor, adegan sedih panjang: tokohnya sengaja konyol.
- Close-up wajah emosional detail dan lip-sync akurat (mulut hanya buka-tutup).
- Explainer data/teknis, banyak teks, atau produk yang harus tampak nyata (tidak ada foto/3D).
- Banyak tokoh sekaligus (lebih dari 3-4) atau keramaian: tiap tokoh dianimasikan tangan per frame-rentang.
- Gerak kompleks seperti menari, bertarung panjang, atau naik tangga dari samping: harus dibuat pose demi pose.

## 8. Kesalahan yang sering terjadi

| Masalah | Perbaikan |
|---|---|
| Tangan tidak sampai ke tombol/benda | Sasaran `armIK` = pergelangan, bukan ujung jari; jari `point` menambah ~50 px searah lengan bawah |
| Tangan meleset saat tokoh di-squash | Set `p.sx/p.sy` SEBELUM `armIK` |
| Tokoh di dalam lift/pintu kepalanya terpotong | Skala 0.86 + berdiri di lantai kabin (y 1600) |
| Label/teks layar terpotong | Teks putih di atas dinding krem tak terlihat: pakai `StyleLabel` (lebar otomatis) atau `w` |
| Plate teks menutup kepala/papan penting | `TEXT_Y` 400; kepala tokoh di layar > 520: atur `cam.cy` |
| Gerak terasa "melayang" | Lupa `stepped(frame, 2)`, atau tidak ada pose yang ditahan |
| Benda tertabrak tidak bereaksi | Isi `hit` (Parasol, StallBack/Front, Laundry) dengan frame tabrakan |

## 9. Peta file

| File | Isi |
|---|---|
| `kit/palette.ts` | palet `K`, huruf `TITLE` (Limelight), `SMALL` (Josefin Sans) |
| `kit/rig.tsx` | `ik`, `kf`, `arc`, `Seg`, `Cfg`/`Look`/`Pose`, `basePose`, `standHip`, `armIK`, `legIK`, `plant`, `runLegs`, `talkAt`, `headPoint`, `Person` |
| `kit/hands.tsx` | bentuk tangan (`Hold`), termasuk `grip` untuk benda apa pun |
| `kit/people.tsx` | `VENDOR`, `KID`, `longHead()`, `RoundHead`, badan `VendorTorso`/`KidTorso`/`suitTorso()`/`blouseTorso()`, topi `Peci`/`Fedora`/`MelonHelmet`, `SheetGhost` |
| `kit/cat.tsx` | `Cat` + `catWalk/catGallop/catLeap/catSit`, warna bulu `GINGER`/`GREY_CAT`, `Kitten` |
| `kit/props.tsx` | `Lid`, `Bowl`, `FishBone`, `Melon`, `Briefcase`, `CoffeeCup` |
| `kit/street.tsx` | `ScreenSky`, `Sky`, `Palm`, `Pole`, `House`, `StreetRow`, `Buildings`, `Awning`, `Ground`, `WideGround`, `AlleySet`, `PottedPlant` |
| `kit/stalls.tsx` | `Cart`, `SmallBowl`, `Laundry`, `Becak`/`BecakFront`, `Parasol`, `StallBack`/`StallFront`, `BoxBack`/`BoxFront` |
| `kit/interior.tsx` | `RoomWall`, `Floor`, `LiftDoors`, `FloorDial`, `CallButtons`, `RoomDoor`, `WallClock`, `WallSign` |
| `kit/fx.tsx` | `Shadow`, `Dust`, `Stars`, `Impact`, `MotionLines`, `ShockLines`, `Steam`, `Sweat` |
| `kit/canvas.tsx` | `RetroDefs`, `RetroCanvas`, `Paint`, `PaperOverlay`, `World`, `camMove`, `shakeAt`, `Iris`, `BigText`, `StyleLabel`, `CoverTitle` |
| `stories/tukang-bakso.tsx` | cerita contoh 34 detik (`Cerita`) + sampul (`CeritaSampul`) |
| `stories/uji-lift.tsx` | cerita uji 11 detik, pola terpendek untuk disalin |
| `stories/pilot.tsx` | pilot 9 detik asli (kode mandiri lama, tidak memakai kit; arsip) |
| `entry.tsx` | `Contoh`, still `Sampul`, `Uji`, `Cerita`, `Pilot` |
