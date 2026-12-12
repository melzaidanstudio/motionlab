# Gaya: Peta Kuno Perkamen

## 1. Ciri gaya

Video adalah satu lembar **peta kuno** di atas meja gelap: perkamen menguning yang sobek di tepinya, bernoda kopi,
berbintik foxing, dengan lipatan dan tepi gosong. Garis pantai **tinta sepia** menggambar sendiri dari satu titik dan
menyebar ke seluruh peta, dikelilingi cincin air dangkal (ukiran tiga garis), daratan diwarnai **cat air merah-oker**
dengan arsir pendek di tepi pantai, gunung kecil bergaya ukiran, laut diisi garis-garis halus bergelombang.
Di atasnya: rute merah putus-putus yang memanjang dengan ujung pena, kapal layar ukiran yang berlayar, ular laut,
mawar angin dengan fleur-de-lis, garis rhumb, kartus judul bergulung, pita nama, dan segel lilin merah yang dicap.
Label ditulis tangan miring (IM Fell) dan "menulis sendiri" dari kiri ke kanan. Kamera terbang bebas di atas lembar:
dari satu pulau kecil (zoom 5x) ke seluruh peta (0,9x). Bedanya dengan gaya "Peta Rute": ini peta sejarah/legenda
dari masa lalu (tinta, kertas tua, ukiran), bukan peta kota modern.

## 2. Palet dan tipografi

Semua di `kit/palette.ts`. Tidak ada warna jenuh lain; hijau hanya untuk daratan tetangga yang pudar.

| Nama | Hex | Dipakai untuk |
|---|---|---|
| `PAPER` | `#e6d0a0` | perkamen, isi cincin pantai |
| `PAPER_LT` | `#efdfb8` | isi daratan, pita, layar kapal, kartus |
| `INK` | `#3a2412` | garis pantai, teks utama, kapal |
| `INK2` | `#5b3b1f` | garis laut, nama laut, teks kedua |
| `RED` | `#8f2a17` | rute utama, lingkaran sorot, kata kunci, angka tahun |
| `WASH.utama` | `#b5502f` | cat air wilayah cerita |
| `WASH.sorot` | `#9a2414` | cat air yang bisa "menyala" (`glow`) |
| `WASH.tetangga` | `#7f8a4a` | daratan tetangga, pudar |
| `HALO` | `#f1e3bf` | tepi tulisan supaya terbaca di atas garis |
| `DESK` | `#1b110a` | meja di luar lembar, layar gelap |
| lilin | `#c23a24` -> `#5e130a` | segel |

| Huruf | Untuk | Ukuran di layar |
|---|---|---|
| IM Fell English *Italic* (`FONT.fell`) | label tempat, caption, medali | label 56-80, caption 74 |
| IM Fell English SC (`FONT.fellSc`) | nama laut/samudra, pita asal | 46-66 |
| IM Fell English tegak (`FONT.fellUp`) | teks kecil (kotak ketik) | 32-64 |
| Cinzel Bold (`FONT.cinzel`) | judul kartus, angka tahun, papan "A vs B", merek | 56-104 |
| Pinyon Script (`FONT.script`) | subjudul kartus, "vs" | 56-74, hanya 1-2 kata |

Batas keras: **tidak ada teks di bawah 40 px di layar.**

## 3. Bentuk dan "tokoh"

Gaya ini tidak memakai tokoh manusia. "Pemeran"-nya adalah tempat dan benda peta:
- **Daratan**: data `[bujur, lintang]` -> `roughen` (gerigi pantai deterministik) -> Catmull-Rom tertutup. Satu daratan =
  8-30 titik kasar. Tiga kelompok warna: `utama`, `sorot`, `tetangga`. Wilayah khayalan: titik `xy` langsung.
- **Pulau kecil**: `dots` (lingkaran; merah = penting). Pulau yang harus terlihat saat zoom besar digambar khusus sebagai
  path kecil yang diperbesar (lihat Kepulauan Banda di `stories/pulau-run.tsx`).
- **Kapal** (`Ship`): haluan ke kiri, garis air y=0, lebar ~90. Layar menggembung, bendera berkibar, kapal mengangguk.
  Kapal cerita berbendera merah, kapal lain hitam. Selalu di atas jalurnya (`MovingShip`), menghadap arah gerak.
- **Ular laut** (`Serpent`): hiasan laut kosong, bernapas pelan. Sembunyikan saat zoom dekat.
- **Ikon medali** (`Clove`, `Nutmeg`): ukiran kecil di dalam `Medallion`. Ikon baru: salin polanya (garis dulu, lalu isi).
- **Segel lilin** (`Seal`/`SealStamp`): lambang timbul bisa diganti (`CloveEmblem`, `AnchorEmblem`, `StarEmblem`, atau path sendiri).

## 4. Tempat (wilayah)

- `kit/regions/nusantara.ts`: Nusantara + Asia Tenggara, 22,5 px/derajat (seluruh peta muat di lembar).
- `kit/regions/selat-sunda.ts`: Sumatra selatan + Jawa barat, 56 px/derajat; contoh meminjam daratan lama dan
  menulis ulang yang perlu detail.
- Wilayah baru: `makeProjection` + daftar `LandDef` + `makeRegion` (lihat kepala `kit/geo.ts`). `k = 980 / lebar_bujur`.
  Isi sisa ruang kosong lembar dengan kompas, ular laut, kartus; jangan biarkan setengah lembar kosong saat zoom penuh.
- Garis bujur/lintang tiap 10 derajat dan kotak skala di bingkai (tiap 2 derajat) dihitung otomatis dari proyeksi.

## 5. Gerak dan kamera

- **Tinta menyebar** dari `region.focus`: `rev = 330 + 1500 * ramp(frame, -55, 80, Easing.in(Easing.quad))`. Laut dan arsir
  terbuka lewat topeng radial, garis pantai digambar per pulau dari yang terdekat.
- **Kamera** (`camAt`): kunci Catmull-Rom berwaktu, zoom diinterpolasi logaritmis, tidak pernah berhenti. Kunci di
  `f: -40` supaya frame 0 sudah bergerak. Pola: dekat (hook) -> jauh (konteks) -> dekat (pelintir) -> jauh (penutup).
  Pergantian zoom 20-30 frame. `pin()` menaruh titik dunia di posisi layar tertentu.
- **Rute** memanjang dengan ujung pena merah (`RouteHead`), lalu putus-putusnya mengalir (`flow` 0.6-0.7).
  Jalur pembanding hitam putus-putus mengalir berlawanan.
- **Tulisan** muncul seperti ditulis (topeng gradien 14-24 frame). Pita membuka melebar (10 frame, ease-out cubic).
  Kartus membesar dengan sedikit pantulan (`back(1.4)`), bingkainya tergambar.
- **Segel** jatuh dari 2,6x ke 1,35x dalam 6 frame, memantul kecil, gelombang merah menyebar.
- **Kompas** tergambar (lingkaran lalu jarum) dan berputar sekali di beat penutup.
- Semua deterministik: `hash()`, `Math.sin(frame * k)`. Tidak ada potong keras: pergantian beat lewat kamera dan pudar 8-14 frame.

## 6. Tekstur

`PaperDefs` + `AgeLayers` (urutan penting, semua `multiply`): bercak besar (mottle), serat kertas, butir, 4 noda
cokelat (`BLOTCHES`, bisa dipindah), 2 bekas gelas (stain), 70 bintik foxing, tepi gosong dua lapis, kilau serat terang,
garis sobek gelap, dan dua lipatan (vertikal 540, horizontal 960). `Vignette` di atas semuanya.
Efek tinta goyang (`Wobble`, displacement 3,2 px) membuat garis pantai dan rute tidak sempurna seperti pena.

## 7. Larangan

- Gradasi modern, bayangan lembut besar, ikon datar, atau warna di luar palet. Tidak ada emoji.
- Label kecil (< 40 px layar) atau label `Write` biasa di dalam dunia yang mengecil saat kamera mundur (pakai `Label`).
- Rute yang memotong daratan; kapal di atas pulau; selat tertutup cincin pantai.
- Peta yang mengaku presisi (skala km, koordinat persis). Ini stilisasi; jangan menulis jarak/angka yang tidak dicek.
- Fakta, tahun, angka yang tidak dicek di dua sumber. Logo, peta, atau merek milik pihak lain.
- `Math.random()`; animasi di luar `useCurrentFrame()`.
- Menyalakan semua hal sekaligus: satu fokus per beat, sisanya diredupkan.

## 8. Peta file kit

| File | Isi |
|---|---|
| `kit/palette.ts` | warna, `WASH`, `FONT`, ukuran kanvas `W`/`H` |
| `kit/geo.ts` | `hash`, `roughen`, `smoothClosed`, `sampleOpen`, `atLen`, `partialPath`, `makeProjection`, `makeRegion`, `lineOf`, tipe `Region`/`LandDef`/`Line` |
| `kit/regions/nusantara.ts` | wilayah Nusantara + rute rempah (`SPICE_MAIN_LL`, `SPICE_BRANCH_LL`) |
| `kit/regions/selat-sunda.ts` | wilayah zoom satu selat (pola wilayah kecil) |
| `kit/camera.ts` | `Key`, `pin`, `camAt`, `toScreen`, `worldTransform`, `AY` |
| `kit/paper.tsx` | `PaperDefs`, `World`, `Sheet`, `MapClip`, `AgeLayers`, `BLOTCHES`, `Neatline`, `Vignette`, `FRAME`, `TORN` |
| `kit/mapbase.tsx` | `MapBase` (laut, graticule, cincin, cat air, arsir, gunung), `CoastInk`, `Rhumb`, `Hill`, `coastP`, `REV_ALL` |
| `kit/ink.tsx` | `draw`, `Write`, `Label`, `Wobble`, `InkRoute`, `RouteHead`, `ArrowHead`, `InkRing`, `Pulse` |
| `kit/art.tsx` | `Ship`, `MovingShip`, `Serpent`, `Compass`, `Seal`, `SealStamp`, `CloveEmblem`, `AnchorEmblem`, `StarEmblem` |
| `kit/emblems.tsx` | `Clove`, `Nutmeg`, `Medallion`, `IconMedal`, `Ribbon`, `RibbonTag`, `Cartouche`, `Inset`, `InsetLand`, `VsBoard` |
| `kit/caption.tsx` | `Caption`, `capsFromLines` (tanpa VO), `capsFromWords` (dengan waktu kata VO), `BrandTag` |
| `stories/pulau-run.tsx` | cerita contoh lengkap (VO, medali, sisipan, papan vs, kotak ketik, kartu penutup) |
| `stories/uji-selat-sunda.tsx` | cerita ringkas 11 detik tanpa VO: pola paling mudah disalin |
| `stories/sampul.tsx` | still sampul 1080x1350 |
| `stories/pilot.tsx` | pilot awal (rujukan gerak saja; labelnya terlalu kecil, jangan ditiru) |
| `entry.tsx` | `Contoh`, `Sampul`, `Uji`, `Cerita`, `Pilot` |

## 9. Cocok dan kurang cocok

Cocok:
- Explainer sejarah dan geografi: jalur dagang, pelayaran, ekspedisi, perang laut, perjanjian, asal-usul nama tempat.
- Legenda dan cerita rakyat dengan perjalanan (rute tokoh dari tempat ke tempat), peta harta karun, teka-teki.
- "Kenapa tempat ini penting" (selat, pelabuhan, pulau kecil), perbandingan dua tempat ("A vs B").
- Pengumuman tur/ekspedisi/trip bertema klasik, konten budaya dan pariwisata sejarah.

Kurang cocok (jujur):
- Cerita yang bertumpu pada tokoh dan ekspresi wajah: kit ini tidak punya tokoh manusia; tokoh perlu digambar sendiri.
- Peta kota/jalan modern, rute antar, lokasi toko (pakai gaya Peta Rute).
- Data dengan banyak angka atau grafik; tema futuristik, teknologi, atau ceria berwarna-warni.
- Wilayah yang belum ada datanya: garis pantai harus ditulis dulu sebagai daftar titik (15-30 menit per wilayah).
- Gaya ini berat (banyak filter SVG): render lebih lambat dari gaya datar (diukur: cerita uji 330 frame sekitar 3 menit dengan --concurrency=1).
