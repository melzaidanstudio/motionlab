# Gaya: Kartun Sejarah Sederhana

## 1. Ciri gaya

Kartun penjelas sejarah yang santai dan lucu. Dunia digambar sesederhana mungkin supaya mata langsung ke cerita:
kertas krem bertekstur, garis tinta coklat tua tebal yang bergetar halus (boil, berganti tiap 4 frame seperti
animasi gambar tangan), warna rata tanpa bayangan dan tanpa gradasi pada tokoh/benda. Tokoh berkepala bulat besar
dengan wajah minimal; siapa dia terbaca dari TOPI, kacamata, seragam, warna baju, dan papan nama kuning.
Peta adalah "panggung" kedua: laut toska bertanda ombak, daratan oker, pin merah yang jatuh memantul, panah rute
putus-putus yang tergambar, orang mini yang berbaris. Komedi datang dari timing: potong keras, punch-in, kata bunyi,
ekspresi kaget, benda yang "ikut bereaksi" (tong sampah dapat medali), dan callback ke hook.

Beda dengan gaya lain TypeMotion: Kartun Datar memakai bayangan sel dan garis ungu, tokoh lebih detail;
Peta Kuno memakai perkamen tua dan ilustrasi berarsir; Kartun Sejarah Sederhana sengaja paling minimal dan cepat,
dengan kartu teks tebal dan garis yang hidup.

## 2. Palet dan tipografi

| Nama | Hex | Dipakai untuk |
|---|---|---|
| kertas | `#F6EEDB` / `#EADFC3` | latar dasar, kertas gelap |
| tinta | `#2E241F` | SEMUA garis, teks, bayangan blok kartu |
| tinta lembut | `#6B5A4E` | label peta, garis bantu |
| merah bata | `#D9483B` | aksen utama: panah, pin, lingkaran, kata kunci, stempel |
| kuning | `#F2C14E` | papan nama, kata bunyi, sorot, kartu CTA |
| putih | `#FFFCF4` | kartu teks, balon, kertas dokumen |
| laut / garis ombak | `#A9D3CF` / `#83BAB5` | peta |
| darat / darat gelap / bukit | `#EDD08F` / `#D8B46A` / `#B9CF8A` | peta |
| malam | `#34395E` / `#262A47` | langit malam, peta malam |
| dinding / lantai / kayu | `#F1DCAE` / `#C99363` / `#9A6443` | ruang, meja |
| lampu | `#FFE7A3` | jendela menyala, sorot |
| kulit | `#C98E62` `#D9A577` `#EFC9A2` | tokoh (pilih sesuai asal tokoh, tanpa karikatur) |
| baju | krem `#EFE6CF`, khaki `#CBB98A`, biru `#5B83BF`, hijau `#7BA05B`, coklat `#8B5E3C` | tokoh |

- Teks besar: **Baloo 2 ExtraBold 800** (Google Fonts, OFL) 70-96 px di kartu putih bergaris tinta 7 px,
  sudut bulat 26, bayangan blok tinta bergeser (12, 14), miring -1,5 derajat. Kata kunci merah. Kata yang belum
  diucapkan pudar 15%.
- Balon kata, label peta, papan nama: **Patrick Hand** (OFL), 32-60 px.
- Dokumen ketik di layar: Courier New (font sistem).
- Badge "TypeMotion": kapsul tinta, titik merah, Baloo 32 px, kiri atas y 292.

## 3. Tokoh dan bentuk

- `Person`: kepala lingkaran r 54 + telinga kecil, mata dua titik (atau lengkung/lingkaran sesuai ekspresi), alis
  garis pendek, mulut satu goresan. Tidak ada hidung, tidak ada rambut detail.
- Badan trapesium bulat; pinggul kotak bulat; lengan dan kaki = goresan warna 18/24 px di atas goresan tinta
  (+12 px) dengan ujung bulat; tangan lingkaran r 13; sepatu elips.
- Proporsi: kepala ~1/3 tinggi tokoh. Tinggi total ~300 satuan; skala layar 1,3-1,7 untuk tokoh utama.
- Identitas: topi (`peci`, `navy`, `fedora`, `band` ikat kepala merah-putih, `brim` topi lebar abad 17,
  `plume` topi berbulu, `cap`), `glasses`, `mustache`, `jacket`, `tie`, `ruff`, `badge`, `greyHair`.
  Selalu tambahkan `NameTag` saat tokoh nyata pertama kali muncul.
- Tokoh nyata TIDAK digambar mirip wajah aslinya dan TIDAK diberi dialog karangan.
- Benda boleh "hidup" untuk lelucon (tong sampah tersenyum, memakai medali) — maskot fiktif bebas bicara pendek.
- Orang mini `Folk` untuk peta/kerumunan: kepala r 10 + badan kapsul + topi warna.

## 4. Gerak dan kamera

- Selalu ada yang bergerak: garis boil, ombak peta, lampu gantung berayun, bintang berkedip, tokoh bernapas/mengetik.
- Potong keras + `popIn` (skala 1.06 -> 1 dalam 6 frame) adalah transisi utama. Variasi: `Swipe` (pita warna
  diagonal) untuk ganti topik, `Iris` untuk callback ke benda, `Rewind` untuk kilas balik, `Flash` untuk kejutan.
- Kamera: diam atau `camKeys` (pan/zoom dengan easing inOut). Punch-in cepat 1,2 -> 1,7 ke detail lucu, lalu
  kembali. `shake` hanya untuk benturan (8-12 frame).
- Benda muncul dengan `pop` (easing back, lewat sedikit lalu balik). Pin jatuh dari atas. Panah tergambar 1-2 detik.
- Ritme: sesuatu baru tiap 0,5-1 detik, rehook tiap 3-4 detik, caption ganti mengikuti frasa VO.

## 5. Tekstur dan cahaya

- `Stage` menambah serat kertas (`fiber`), butiran (`grain`), dan vinyet tipis di atas semua isi.
- `Boil` = filter turbulence + displacement (skala 4) dengan 3 seed bergantian tiap 4 frame. Bungkus semua gambar;
  jangan bungkus teks besar.
- Tidak ada cahaya realistis. Malam = warna latar `night` + jendela kuning + bulan sabit. Sorot = trapesium kuning
  transparan (`Vitrine`, lampu gantung).

## 6. Larangan

- `Math.random()`, `Date`, atau gerak yang tidak berasal dari nomor frame.
- Gradasi/bayangan pada tokoh, garis hitam murni, garis tipis < 3 px pada benda utama.
- Lebih dari satu teks besar sekaligus; teks di luar y 300-1450; caption > 3 baris.
- Anggota tubuh dobel, tangan tidak sampai benda, kertas/benda menutupi mata tokoh.
- Fakta satu sumber, tanggal yang diperdebatkan, kutipan karangan untuk tokoh nyata, lelucon yang mengejek agama,
  suku, bangsa, atau korban.
- Meniru karakter, maskot, logo, palet, atau font khas channel sejarah mana pun.

## 7. Cocok / kurang cocok

Cocok: sejarah singkat dan fakta unik, asal-usul (nama kota, makanan, benda), perang & perjanjian dengan peta,
jalur perdagangan dan penjelajahan, biografi singkat, "kenapa begini?", explainer sains/budaya ringan dengan peta,
konten edukasi sekolah yang santai.
Kurang cocok: kisah haru yang butuh akting wajah halus (wajah terlalu minimal), adegan aksi realistis, cerita
tragedi/korban (nada lucu tidak pantas), peta yang harus presisi (garis pantai di sini disederhanakan, bukan peta
resmi), demo produk/aplikasi. Render ~0,5-1 detik per frame karena filter boil + kertas.

## 8. Peta file

| File | Isi |
|---|---|
| `kit/palette.ts` | `W`, `H`, palet `C`, huruf `BIG` (Baloo 2) & `HAND` (Patrick Hand), tebal garis `LINE` |
| `kit/util.ts` | `hash`, `ik`, `pop`, `pulse`, `twos`, `qPoint`/`qAngle`, `smooth`, `blob`, `lerpP` |
| `kit/ink.tsx` | `Stage` (kertas + tekstur), `InkDefs`, `Boil`, `boil()` |
| `kit/person.tsx` | `Person`, `Look`, `Pose`, `Hat`, `Expr`, `walk`, `toLocal`, `toScreen`, `Folk` |
| `kit/props.tsx` | `Sheet`, `PaperBall`, `Basket`, `Medal`, `Typewriter`, `Table`, `Pen`, `Car`, `House`, `Calendar`, `Moon`, `Star`, `Flag`, `Ship`, `Nutmeg`, `Vitrine`, `SpeedLines` |
| `kit/map.tsx` | `proj`, `MapSheet`, `Land`, `Island`, `Hill`, `Pin`, `MapLabel`, `Route`, `along`, `Marchers`, `Compass`, data `JAWA_BARAT`, `SUMATRA_SE` |
| `kit/set.tsx` | `Room`, `NightSky`, `Spot`, `Ground` |
| `kit/text.tsx` | `Caption` + `cap()`, `Bubble`, `Sfx`, `NameTag`, `Badge`, `Stamp`, `Cta` |
| `kit/camera.tsx` | `cam`, `camKeys`, `roomCam`, `shake`, `popIn`, `Iris`, `Swipe`, `Rewind`, `Flash`, `Burst` |
| `stories/cast-1945.ts` | pemeran cerita contoh (pola membuat `Look`) |
| `stories/proklamasi.tsx` | cerita contoh 35 dtk + `Pilot` + `Sampul` |
| `stories/uji-pala.tsx` | cerita uji 11 dtk (pola terpendek untuk disalin) |
| `entry.tsx` | `Contoh`, `Sampul`, `Uji`, `Cerita`, `Pilot` |
