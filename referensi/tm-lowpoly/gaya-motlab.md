# Gaya 16 — Diorama Low-Poly

Ringkas: Dunia miniatur 3D sungguhan dari bentuk bersegi sedikit dengan shading datar (setiap sisi kelihatan), berdiri di atas pulau tanah melayang yang lapisan rumput, tanah, dan batunya terlihat dari samping, dengan batu menggantung di bawahnya. Langit gradasi pastel, kamera lensa panjang hampir isometrik dengan blur tilt-shift, jadi semuanya terasa seperti mainan diorama di atas meja. Kamera meluncur dari pulau ke pulau, tidak pernah potong keras.

Cocok untuk: explainer proses langkah demi langkah (dari bahan sampai jadi), perjalanan produk, cerita kampung atau desa wisata, edukasi alam dan pertanian, daur ulang. Tidak cocok: data/tabel padat, close-up wajah emosional, topik tanpa tempat atau benda yang bisa dibuat miniaturnya.

## Palet
Pastel hangat, tanpa hitam murni (tinta wajah `#3b2a3a`). Material doff, tanpa tekstur.
- Pulau: rumput `#a9d69a` / pinggir `#93c98a`, tanah `#d4a374`, tanah dalam `#b9845d`, batu `#94786f` / `#7e6863`
- Bangunan: papan dinding `#f3d6a6` / `#ecc994`, atap seng koral `#ee8e72` / `#e07c62`, kayu `#c98e5f` / `#b77b50`, batang pohon `#a87a5a`
- Daun `#8fd08a`, `#74bf78`, `#a7dd8c`; awan bersegi `#fff8f2`
- Aksen: merah buah `#d8343f`, api/oranye `#ff9b4a`, mint `#8fd0c4`
- Tokoh contoh: kulit `#e2a67f`, kerudung `#b9a0e6`, baju `#f4c463`, rok `#7f93d1`, sepatu `#8a5a44`, pipi `#f08f98`
- Langit 3 warna (atas / tengah / bawah) per suasana: fajar `#28356b / #7b6fae / #f2a487`, pagi `#78ade6 / #b8d7f5 / #ffe6bd`, siang `#5d9ee6 / #a9d0f6 / #e8f3ff`, sore `#7d8fd8 / #e7b7c9 / #ffd3a1`, senja `#4b4c9a / #d98fa6 / #ffb27e`, malam `#141a3a / #2a2f63 / #4a3f7a`
- Vinyet ungu lembut di tepi `rgba(40,30,70,.22)`

## Tipografi
- Satu keluarga: **Fredoka** (Google, OFL). Caption 600, 54-58 px, warna tinta `#4a3b55`, jarak huruf 0,3 px.
- Baris kecil/sub (jarang): Fredoka 500, 0,62 × ukuran caption, opasitas .78.
- Lencana nomor langkah: Fredoka 600, 0,85 × ukuran caption, angka krem `#fffaf2` di lingkaran berwarna.

## Gerak & kamera
- Kamera = titik bidik + jarak + azimut + elevasi, **fov 16** (lensa panjang). Elevasi 0,24-0,42 rad; untuk wajah 0,28-0,36. Azimut 0,1-0,42, berubah paling banyak 0,06 per shot. Tidak ada orbit.
- Tiga ukuran shot: **dekat** jarak 6-8 (tangan memetik, benda kunci), **sedang** 13-18 (tokoh ±¼ tinggi layar), **lebar** 66-80 (semua pulau, hanya pembuka/penutup).
- Antar-kunci kamera dicampur easing S (inOut cubic); jarak dicampur secara log supaya zoom terasa rata. Selalu ada drift pelan, kamera tidak pernah diam mati.
- Pindah pulau = kamera meluncur 1,0-1,2 dtk (30-36 frame). Pulau berikutnya sudah mengintip di tepi bawah frame sebelumnya.
- Pindah waktu/posisi di tempat yang sama = **Haze**: kabut pastel + 5 awan poligon putih `#fffaf4` (blur 6 px) lewat di depan lensa ±0,8 dtk.
- Tilt-shift: pita tajam y 33 %-64 % tinggi layar; di atas dan bawahnya tiga pita blur 3 / 7 / 13 px yang makin buram ke tepi. Shot lebar: pita tajam dilebarkan ±8 % dan blur dikurangi 35 %.
- Tokoh selalu beraksi berulang (memetik, menyapu, mengaduk) dengan siklus 1-1,5 dtk; kedip mata tiap 2-4 dtk; daun pohon bergoyang pelan.
- Suasana cahaya berubah halus sepanjang video (fajar → pagi → siang → sore → senja), dicampur antar-kunci, bukan dipotong.

## Tempo & struktur
Video 35-60 dtk, beat 3-4 dtk (45 dtk ≈ 12-14 beat), ±2,3-2,6 kata/dtk.
- Hook 0-2 dtk: shot dekat (jarak 6-8) tangan sedang beraksi pada benda kunci + kalimat penasaran ("Kopimu dulu... buah merah!"). Caption tampil di frame 0.
- Isi: satu pulau kecil (±3,8 × 3 m) per langkah, 3-5 pulau disusun zig-zag menurun (mis. pusat x ±1,35, turun 3,7 m dan maju 0,7 m per pulau). Tiap pulau 2-3 beat: shot sedang (siapa, apa) lalu shot dekat (detail aksi) lalu reaksi/hasil.
- Tiap 3-4 dtk ada hal baru: pulau baru, benda berubah warna (hijau → merah → cokelat), uap/asap muncul, tokoh bereaksi.
- Penutup 4-6 dtk: kamera mundur ke shot lebar memperlihatkan seluruh rangkaian pulau di langit senja + kalimat kesimpulan.

## Caption & teks layar
- Caption dari `transcript.json` lewat `scenes/caption.js`, 2-5 kata, satu baris, di **kartu krem mainan**: isi `rgba(255,249,240,.92)`, sudut 40 px, padding 22 / 44 px, bayangan tebal ke bawah (`0 10px 0 rgba(120,90,130,.18)` + `0 18px 40px rgba(60,40,80,.18)`).
- Posisi: tepi atas kartu y ±300, tengah x 540, lebar maks 780 px (tetap di x 150-930). Kepala tokoh dijaga di bawah y 480 supaya kartu tidak pernah menutupi wajah.
- Kartu masuk sekali di awal (0,4 dtk, naik 18 px) dan tetap ada; saat frasa berganti, teksnya saja yang berganti dengan pop kecil 0,12 dtk. Kartu hilang hanya saat jeda > 0,6 dtk.
- Saat sebuah langkah proses sedang dijelaskan, kartu memakai lencana nomor di kiri (diameter 1,35 × ukuran huruf): warna lencana mengikuti benda di langkah itu (mis. `#d8343f`, `#f2a24a`, `#8a5232`, `#5fae9e`).
- Tanpa karaoke warna. Sumber kecil Fredoka 500 26 px `#4a3b55` α .7 di kiri bawah (y ±1500). Zona aman: atas 180, bawah 1540, kiri 70, kanan 930.

## Suara
- Speko: gaya **tenang** (hangat, seperti pemandu wisata) untuk proses dan cerita kampung; **ceria** untuk edukasi anak.
- Musik akustik ringan (ukulele, marimba, glockenspiel), ±13 dB di bawah suara. Ambiens burung/angin pelan.
- SFX lembut: pop kayu kecil saat benda muncul, swish angin di setiap Haze dan luncuran kamera antar pulau, kriuk/desis untuk aksi (sangrai, tuang), "ding" halus di penutup.

## Wajib
- Setiap tempat = satu pulau melayang berlapis (rumput, tanah, tanah dalam, batu, batu menggantung). Di luar pulau hanya langit dan awan bersegi.
- Semua bentuk bersegi sedikit dengan `flatShading`; satu matahari berbayangan + cahaya langit.
- Tokoh minimal ±¼ tinggi layar saat aksi kunci; aksi kunci di shot sedang, bukan shot lebar.
- Wajah terlihat: elevasi kamera 0,28-0,36, tokoh menghadap kira-kira ke arah kamera, kepala tidak menunduk lebih dari 0,15 rad, atap ≥ 2,6 m, caping jari-jari 0,33.
- Kerudung = cangkang kepala digeser ke belakang (wajah oval terbuka) + lingkar dagu ke leher + jubah bahu (kerucut terpancung lebar).
- Tangan benar-benar di gagang/titik pegang benda; hitung dua lengan, dua kaki, satu kepala. Kaki di lantai pulau (y 0 lokal), tidak tembus.
- Kamera hanya meluncur atau lewat Haze; caption tampil di frame 0.

## Jangan
- Jangan potong keras atau crossfade dua shot berisi tokoh yang sama.
- Jangan tokoh mungil di shot lebar untuk aksi kunci.
- Jangan kerucut/kotak di dada sebagai kerudung (terbaca celemek atau janggut).
- Jangan belang hewan berbentuk cincin; belang kucing = busur pendek di punggung + tanda "M" di dahi.
- Jangan tokoh membelakangi kamera: taruh benda kerja di samping/depan tokoh, benda tangan kiri di sisi kiri tokoh.
- Jangan tekstur foto, warna hitam pekat, atau material mengilap; jangan isi gelas/wajan tertutup tutup.
- Jangan adegan gelap: naikkan cahaya langit (hemi), bukan matahari.

## Membangun di motlab
- Pakai **three.js** dari `templates/template-three.html` (skill motlab). Ubah ke potret: `W = 1080, H = 1920`, aspek kamera 9/16, CSS kanvas `aspect-ratio: 9 / 16`. Hapus kotak contoh dan `RoomEnvironment`; ganti dengan rig cahaya gaya ini. `scene.background` = tekstur gradasi 3 warna (kanvas 8 × 256) yang diperbarui dari suasana saat `t`.
- Port dari `asli/kode/lowpoly/` (baca resepnya, tulis ulang jadi JS biasa tanpa React):
  - `kit/geo.tsx`: tabel `GEO` (icosahedron detail 0/1, dodecahedron, silinder 5/6/8 sisi, kerucut 3-7 sisi), `taper()`, material `Flat` (`MeshStandardMaterial` `flatShading`, roughness .86, metalness 0), `ik2()` IK dua tulang, `hash()` untuk acak ber-seed.
  - `kit/Land.tsx`: `Block` (pulau berlapis + batu samping + batu gantung), `Tree`, `Bush`, `Rock`, `Flowers`, `Planks`, `Lamp`, `Clouds`, konstanta `LAND`.
  - `kit/Person.tsx`: `BODY` (paha .44, betis .42, badan .55, lengan .30/.32, kepala r .17), `PersonLook`, `solvePerson()` (bahu dari badan + IK ke target tangan/kaki), `PersonMesh`, wajah (kedip, senyum, `wide`, `happy`). `kit/Cat.tsx` bila ada hewan.
  - `kit/Props.tsx`: `Kettle` + titik pegang, `Glass`, `Stream`, `Steam`/asap, `Basket` (`BASKET_RIM`), `Fire`, `Sack`, `Stool`.
  - `kit/Stage.tsx`: `MOODS`, `mixMood`, `moodAt`, `SunRig`, `Cam`/`camPath`, `TiltShift`, `Vignette`, `Haze`, `CaptionCard`. `kit/anim.ts`: `kf`, `bump`, `blink`, `cycle`.
  - Contoh tempat dan koreografi: `stories/kopi-pulau.tsx` (empat pulau) dan `stories/kopi.tsx` (kunci kamera, suasana, urutan aksi).
- Waktu: ganti frame Remotion dengan `t * 30`; kunci kamera/suasana ditaruh di detik dari `window.WAKTU`, bukan frame tetap. Semua dari `t`, tanpa `Clock`.
- Tilt-shift, vinyet, Haze, dan caption digambar di kanvas 2D setelah salinan WebGL: salin frame ke kanvas cadangan dengan `ctx.filter = 'blur(Npx)'`, tutup dengan gradien (`destination-in`), tempel di atas/bawah.
- Font: unduh Fredoka `wght@500;600` ke `assets/fonts/` (lihat `references/fonts.md`), tautkan `fonts.css`, tunggu `document.fonts.load('600 56px "Fredoka"')` di `window.ready`.
- Performa (GTX 1650): satu `DirectionalLight` berbayangan, `shadow.mapSize` 2048 (bukan 4096), kotak bayangan ±6 m yang ikut titik bidik kamera; `PCFShadowMap`. Gabungkan mesh statis per pulau (`mergeGeometries`) atau `InstancedMesh` untuk batu, daun, bunga; target < 150 ribu segitiga per frame. Pulau yang jauh di luar frame disembunyikan. `SUB = 1` (luncuran pelan tidak perlu blur gerak).

## Contoh frame
- `asli/contoh-1.jpg` — tiru: tokoh berkerudung merah muda, baju mint, rok ungu, memegang keranjang anyaman berdiri di kebun kopi; pohon kopi bersegi dengan buah merah dan hijau, rumput pastel, tanah cokelat terang di tepi pulau; langit biru lembut; bagian atas dan bawah frame buram tilt-shift; kartu caption krem bersudut bulat "Kopimu dulu... buah merah!" di atas kepala tokoh, tidak menutupinya.
