# Gaya: Diorama Low-Poly (`lowpoly`)

## 1. Ciri gaya
Dunia cerita adalah **miniatur 3D sungguhan** dari geometri bersegi sedikit dengan shading datar (tiap sisi terlihat), berdiri di atas **pulau tanah melayang** yang lapisan rumput, tanah, dan batunya terlihat di samping, dengan batu menggantung di bawah, di depan langit gradasi lembut.
Kamera lensa panjang hampir isometrik (fov 16, turun 17-30 derajat) dengan **tilt-shift** (blur bertingkat atas dan bawah), jadi semuanya terasa seperti mainan diorama di meja; kamera **meluncur** antar pulau, tidak pernah memotong keras.
Tokoh juga 3D penuh dan ber-IK (tangan benar-benar memegang). Bedanya dari gaya lain: bukan 2D (wayang, piksel, cat air, komik), bukan tokoh datar di ruang 3D, bukan clay/kayu/flanel: sisi tajam bersegi, warna pastel tanpa tekstur, dan cahaya matahari sungguhan dengan bayangan.

## 2. Palet dan tipografi
Pastel hangat, tidak ada hitam murni (tinta wajah `#3b2a3a`). Konstanta ada di `kit/Land.tsx` (`LAND`) dan `stories/kopi-pulau.tsx` (`COFFEE`).

| Peran | Hex |
|---|---|
| Rumput / rumput gelap | `#a9d69a` / `#93c98a` |
| Tanah / tanah dalam / batu | `#d4a374` / `#b9845d` / `#94786f` |
| Dinding papan | `#f3d6a6`, `#ecc994` |
| Atap seng koral | `#ee8e72` / `#e07c62` |
| Kayu | `#c98e5f` / `#b77b50` |
| Daun | `#8fd08a`, `#74bf78`, `#a7dd8c`; daun kopi `#4f9a5c`, `#5fae6a`, `#3f8a52` |
| Aksen (buah, api, mint) | `#d8343f`, `#ff9b4a`, `#8fd0c4` |
| Langit: suasana di `MOODS` (`kit/Stage.tsx`) | fajar `#28356b`/`#7b6fae`/`#f2a487`, siang `#5d9ee6`/`#a9d0f6`/`#e8f3ff`, sore `#7d8fd8`/`#e7b7c9`/`#ffd3a1` |

Tipografi: **Fredoka 600** (Google, OFL), 54 px, `#4a3b55`, di kartu krem `rgba(255,249,240,.92)` sudut 40 px, bayangan tebal 10 px ke bawah (rasa mainan). Langkah proses memakai **lencana bulat bernomor** berwarna di kiri kartu dan baris kecil Fredoka 500 di bawah judul (`CaptionCard badge/sub`). Satu baris per teks, di y 330.

## 3. Membangun tokoh (`kit/Person.tsx`, `kit/Cat.tsx`)
- **Bentuk**: hanya primitif bersegi sedikit: icosahedron untuk kepala, silinder 6-7 sisi meruncing untuk badan/rok, `Seg` (batang di antara dua titik) untuk lengan/kaki, dodekahedron pipih untuk tangan, kotak untuk sandal. Material `Flat`.
- **Penampilan** (`PersonLook`): `hijab` (kerudung) atau `hair`; `skirt` (rok) atau celana (kosongkan `skirt`); `apron`; `hat` = `caping` (kerucut lebar) atau `peci`. Contoh: `SARI`, `TANI`, `PAK`, `MAS` di `stories/kopi.tsx`.
- **Kerudung yang benar**: cangkang kepala digeser ke belakang (wajah oval terbuka) + lingkar dagu yang menyambung ke leher + **jubah bahu** (kerucut terpancung lebar menutup bahu depan dan belakang). Jangan menaruh kerucut/kotak di dada saja: itu terbaca sebagai celemek atau janggut.
- **Sendi**: pose adalah data (`PersonPose`). `solvePerson()` menghitung bahu dari matriks badan lalu IK dua tulang ke target tangan dan dari pinggul ke pergelangan kaki. Tiap anggota digambar sekali dari kerangka: tidak mungkin ada lengan atau kaki dobel.
- **Memegang**: tiap benda punya titik pegang (teko `kettleGrip`, keranjang `BASKET_RIM`, engkol `grinderKnob`, gagang garu/sutil = titik pada garis gagang `mix3(kepala, ujung, t)`). Titik itu jadi target tangan, jadi tangan menempel saat benda bergerak.
- **Aksi berulang**: `cycle(f, start, periode)` memberi fase 0..1 (memetik, menyapu, mengaduk); campur target dengan `ramp` per fase.
- **Ekspresi** (`Face`): kedip, `wide` kaget, `happy` mata senyum, alis, senyum, mulut terbuka. Fokus kerja = alis sedikit naik + `lookY` ke bawah; puas = `happy 1, open .3-.5`.
- **Kucing** (`kit/Cat.tsx`): badan ellipsoid, 4 kaki IK, ekor rantai, `catStance()`. Belang tabby = **busur pendek di punggung** + garis punggung + tanda "M" di dahi (bukan cincin keliling).

## 4. Membangun tempat (`kit/Land.tsx`, `stories/kopi-pulau.tsx`)
- **Pola wajib**: tiap tempat = satu `Block` (pulau tanah melayang, ukuran bebas `w/d`, `depth`). Isi tempat di atasnya; di luar pulau hanya langit dan awan bersegi.
- **Cerita proses / perjalanan**: satu pulau kecil (3.8 x 3 m) per langkah, disusun **zig-zag menurun** (`ISLANDS`) supaya bingkai tegak terisi dan shot akhir memperlihatkan seluruh rangkaian.
- **Luar ruangan**: undakan (`Terrace`) untuk lereng, `Tree`, `Bush`, `Rock`, `Flowers`, semak kopi (`shrubAt` + `CoffeeShrub`), terpal, rak bambu, tungku dengan `Fire`.
- **Dalam ruangan / warung**: tetap diorama: dinding belakang `Planks`, atap seng tinggi (≥ 2.6 m supaya tidak menutup kepala dari kamera tinggi), konter depan setinggi pinggang (0.92 m).
- **Benda khas** (`kit/Props.tsx`): `Kettle`, `Glass`, `Stream`, `Steam` (juga asap: warna, ukuran, sebaran), `Basket`, `Sack`, `Fire`, `Stool`.

## 5. Cahaya dan suasana (`kit/Stage.tsx`)
`SunRig` = satu `directionalLight` berbayangan (pusat bayangan ikut titik bidik kamera) + `hemisphereLight`; `ThreeCanvas` dengan `shadows flat`. `Sky` = tekstur gradasi 3 warna. Suasana adalah data `Mood`; `moodAt(f, [[frame, mood]...])` mencampur sepanjang film.
- **Pagi -> siang -> sore -> senja** (cerita kopi): `fajar/pagi` campur, `siang` (matahari tinggi, bayangan pendek, cocok untuk menjemur), `sore` (emas), lalu senja merah muda untuk shot akhir.
- **Malam hangat**: `MOODS.malam` + `pointLight` oranye di lampu dan jendela emisif.
- **Seram**: hemi hijau keabuan rendah, satu lampu berkedip dari `hash(floor(f/3))`, kabut bersegi transparan, tilt-shift lebih kuat.
- Adegan terlalu gelap: naikkan `hemi`, bukan matahari.

## 6. Kamera, transisi, caption
- `Cam` = titik bidik + jarak + azimut + elevasi + fov. `camPath(f, kunci)` mencampur ber-easing, jarak secara log. **Shot dekat** 6-8 (hook tangan memetik), **sedang** 13-18 (tokoh kira-kira seperempat tinggi layar), **lebar** 66-80 (semua pulau). Azimut 0.1-0.42, berubah paling 0.06 per shot. Tidak ada orbit.
- **Transisi**: kamera meluncur 30-36 frame dari pulau ke pulau dalam satu kanvas (pulau berikutnya sudah terlihat di tepi bawah: mengundang mata). Untuk pindah waktu atau posisi tokoh di tempat yang sama: `Haze` (kabut + awan poligon lewat lensa). Jangan crossfade dua shot berisi tokoh yang sama.
- **Tilt-shift**: `TiltShift focus=[0.33,0.64]`; di shot lebar pita tajam dilebarkan dan blur dikurangi.
- **Caption**: `CaptionTrack` (masuk 12 frame naik 18 px, keluar 12 frame), y 330; kepala tokoh dijaga di bawah y 460. Hook: caption sudah tampil di frame 0 (`from: -12`).

## 7. Kesalahan yang sering terjadi
- **Tokoh mungil di shot lebar** -> aksi kunci di shot sedang (jarak 13-18) dengan pulau kecil; shot lebar hanya untuk pembuka/penutup.
- **Kerudung seperti celemek / janggut** -> pakai jubah bahu + lingkar dagu (lihat bagian 3), bukan kerucut di dada.
- **Belang kucing seperti cincin atau duri** -> busur pendek di punggung saja.
- **Wajah tertutup** caping, atap, atau rambut saat kamera tinggi -> turunkan elevasi ke 0.28-0.32, kepala tokoh jangan menunduk lebih dari 0.15, atap ≥ 2.6 m, caping jari-jari 0.33.
- **Tokoh membelakangi kamera** -> taruh benda kerja di samping atau di depan tokoh, bukan di antara tokoh dan kamera; yaw tokoh dekat azimut kamera.
- **Tangan menyilang badan** -> benda yang dipegang tangan kiri ditaruh di sisi kiri tokoh (+x lokal).
- **Isi wajan/gelas tidak terlihat** -> silinder bersegi tertutup tutupnya; taruh isi di atas tutup.
- **Tangan tidak sampai** -> `IK_MISSES` (`kit/geo.tsx`) mencatat target tak terjangkau; dekatkan benda, tambah `lean`, atau turunkan `pelvis`.
- **Frame putih** saat render banyak still bersamaan -> render berurutan, ulangi frame yang kosong.

## 8. Peta file
| File | Isi | Untuk cerita baru |
|---|---|---|
| `kit/geo.tsx` | vektor, matriks, `ik2`, `Seg/Box/Gem/Cyl/Cone/Taper`, `Flat`, `arcGeo`, `AtMatrix`, `hash` | pakai apa adanya |
| `kit/anim.ts` | `kf`, `kf3`, `bump`, `blink`, `cycle` | pakai apa adanya |
| `kit/Person.tsx` | `PersonPose`, `PersonLook`, `solvePerson`, `PersonMesh`, `restHand`, `SARI` | pakai; buat `PersonLook` baru |
| `kit/Cat.tsx` | rig kucing, `catStance` | pakai / tiru untuk hewan lain |
| `kit/Land.tsx` | `Block`, `Planks`, `Tree`, `Bush`, `Rock`, `Flowers`, `Lamp`, `Clouds` | pakai |
| `kit/Props.tsx` | `Kettle`, `Glass`, `Stream`, `Steam`, `Basket`, `Fire`, `Sack`, `Stool` | pakai; tiru pola titik pegang |
| `kit/Stage.tsx` | `MOODS`, `moodAt`, `Sky`, `SunRig`, `Cam`, `camPath`, `CameraRig`, `TiltShift`, `Vignette`, `Haze`, `CaptionCard`, `CaptionTrack` | pakai |
| `stories/kopi-pulau.tsx` | empat pulau contoh (kebun, jemur, sangrai, warung) | contoh cara membuat tempat |
| `stories/kopi.tsx` | koreografi, kamera, suasana, caption, `Kopi` dan `KopiSampul` | salin sebagai awal cerita baru |
| `pilot/` | video uji lama (warung pagi, kucing) | rujukan saja |
| `entry.tsx` | `Contoh`, `Sampul`, `Gaya`, `SampulGaya` | daftarkan cerita baru |
