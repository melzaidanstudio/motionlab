# Gaya Karakter 3D Game — rujukan

## 1. Ciri gaya

Skit komedi sehari-hari dengan orang 3D semi-realistis yang terlihat seperti tokoh game dunia terbuka
konsol lama: proporsi manusia yang sedikit gempal, siluet bersisi halus (sedikit segmen), tekstur dicat
tangan (lipatan baju, batik, kotak-kotak, jeans, wajah dicat per ekspresi), akting yang agak kaku khas
cutscene game, di tempat nyata Indonesia (warung, gang, kabel listrik, tembok semen) di bawah matahari
hangat. Bedanya dengan gaya lain: tokohnya manusia 3D utuh dengan rangka sendi (bukan boneka pasak kayu,
bukan diorama pastel low-poly, bukan tokoh 2D di ruang 3D), dan bahasanya bahasa reel komedi: kata putih
bergaris hitam tebal yang meletup di tengah, efek bunyi kecil, close-up reaksi yang di-zoom cepat.

## 2. Palet dan tipografi

- Kulit: sawo `#b97a52` (bayangan `#7d4a2c`), kuning langsat `#d8a27a`, gelap `#9a6040`.
- Baju contoh: singlet marun `#8e1f2b`, batik kawung coklat `#7a4a22` / `#2c170b` / `#e4c58c`,
  flanel merah-hitam `#a8262a` / `#1d1a1c`, jeans `#35507a`, chino `#c2ab82`.
- Tempat: tembok semen `#b9b09e`, cat bawah tembok warung hijau `#3e8c6c`, rumah tetangga kuning `#e8d68e`,
  jalan cor `#a59e90`, papan nama biru `#1f5f9c`, seng `#8e9496` berkarat `#8a4f25`.
- Cahaya: matahari `#ffe1b0`, langit `#cfe3ff`, pantulan tanah `#a88a62`.
- Huruf: Montserrat 900 (caption, putih + garis hitam tebal), Bangers (efek bunyi), Oswald 700
  (papan nama, sablon, kemasan). Semua Google Fonts lisensi OFL.

## 3. Tokoh

- Rangka `Character` (`kit/rig.tsx`): akar -> panggul -> pinggang -> dada -> leher -> kepala; bahu -> siku ->
  pergelangan -> telapak + 4 jari (2 ruas kapsul) + jempol; pinggul -> lutut -> pergelangan kaki -> sepatu.
  Badan, kepala, lengan, kaki = `LatheGeometry` 9-14 segmen (siluet bersisi halus khas game lama).
- `CharSpec`: kulit, rambut (`cepak`, `poni`, `peci`, `klimis`), baju (`Fabric`: batik, plaid, jersey,
  denim, chino, shorts) dan gaya (`singlet`, `kemeja`, `kaos`), panjang lengan baju, celana pendek/panjang,
  sepatu/sandal, bentuk badan (`chest`, `vshape`, `arm`, `bicep`, `belly`, `height`).
- Wajah dicat ke tekstur kepala (`paintHead`): 10 ekspresi `netral, cium, senyum, kaget, takut, teriak,
  ketawa, marah, malu, sombong`, masing-masing ada versi kedip. Hidung kerucut 4 sisi + telinga = 3D.
- Pose (`Pose`): sudut sendi, ekspresi, kedip, napas, `flex` (bisep menggembung), `bodyShake` (gemetar).
  Konvensi lengan sama untuk kiri/kanan: `raise` (angkat ke samping), `fwd` (- maju), `twist`, `elbow`.
  Pose siap pakai di `kit/act.ts` (`ARM.bisep`, `ARM.kepalDagu`, `ARM.gelasMinum`, `LEG.duduk`,
  `LEG.jongkok`, ...). `track(f, keys)` = pose kunci ditahan lalu pindah cepat (akting cutscene).
- Kaki menapak otomatis: tinggi akar dihitung dari sudut kaki, atau `sit` = tinggi dudukan. Berdiri di atas
  benda: `ground` = tinggi permukaannya.
- Tangan memegang: `holdL/holdR` menaruh benda di genggaman; `upright: true` menjaga gelas tetap tegak di
  dunia walau lengan berputar. Bentuk tangan: `rileks, kepal, genggam, buka, tunjuk, jempol` (telapak membulat,
  jari meruncing 3 ruas dengan buku-buku, jempol 2 ruas; kepal = jari terlipat masuk ke telapak).
- Sambungan tidak terlihat: bola sendi di bahu/siku/pergelangan/pinggul/lutut sewarna kulit atau kain, manset lengan
  baju, ujung celana, dan kerah sebagai lingkar kain 3D. Singlet = lathe kedua dengan potongan alpha (lubang lengan,
  leher U, punggung racerback), jadi tepinya rapi dari belakang. Sepatu kets/sandal = telapak diekstrusi dengan sol,
  ujung karet, tumit, tali, jari kaki. Kepala sedikit besar (proporsi cutscene) supaya ekspresi terbaca di layar HP.

## 4. Tempat

- `WarungGang` (`kit/places.tsx`): warung dengan tembok semen bercat hijau mengelupas, rak barang, etalase,
  kaleng kerupuk, toples, termos, atap seng miring, papan nama, renceng sachet berayun; rumah tetangga
  dengan pintu, jendela berteralis, pot, iklan sablon; tiang listrik beton dengan kabel kusut melengkung;
  motor bebek parkir, gerobak bakso; tembok seberang gang dan rumah-rumah latar beratap genteng.
- Semua tekstur dari kanvas (`kit/paint.ts`): tembok, jalan cor retak, papan, seng, papan nama, sachet,
  langit. Tempat baru = kotak/silinder sederhana + satu tekstur dicat per bahan (bukan model detail).
- Dalam ruangan (kamar kos, kantor kelurahan, aula): pakai `paintWall` dengan cat penuh, lantai tegel
  (gambar grid di kanvas), satu jendela terang sebagai sumber cahaya utama.

## 5. Cahaya dan suasana

- `SunRig` + preset: `SIANG` (matahari hangat dari depan-kanan atas, bayangan lembut 2048 px, langit biru,
  pantulan jalan hangat mengisi wajah) dan `SORE` (matahari rendah jingga). Kabut tipis memberi kedalaman.
- Malam: matahari diganti lampu neon putih kebiruan di bawah atap + langit gelap; tetap pakai pengisi
  supaya wajah terbaca. Seram: kurangi `ambient`, satu lampu dari bawah.
- `Grade` (DOM): vignette hangat dan sedikit hangat di highlight, seperti tangkapan layar game.

## 6. Kamera, transisi, caption

- `Shot`: posisi/titik tatap awal -> akhir (dorong pelan), shot medium, dari balik bahu, close-up reaksi.
  Layar vertikal sempit (fov 45 = lebar sudut ~25 derajat): untuk dua orang, letakkan kamera serong supaya
  mereka berjajar dalam kedalaman, bukan berdampingan.
- `punch`: zoom cepat (fov menyempit 6-7 frame, sedikit lewat) ke wajah saat reaksi.
- Pindah shot selalu dengan `whip`: kamera menyapu cepat keluar dan masuk (8 frame) + blur arah gerak (SVG).
  `shake` untuk lompatan/benturan. Tidak ada potong keras tanpa gerak.
- Caption `PopWord`: 1-2 kata, Montserrat 900 putih, garis hitam ~10% ukuran, meletup dari 35% ke 118%
  lalu 100%; diletakkan di y 400-1450, di bagian layar yang tidak ada wajah. `Sfx`: kata kecil miring
  berwarna (Bangers) di dekat sumber bunyi ("MUACH!", "meong~", "BRAK!", "hahaha!").

## 7. Kesalahan umum dan perbaikannya

- Benda tidak masuk frame: lebar sudut layar vertikal kecil. Hitung sudut ke tiap tokoh, atau render still.
- Lengan menutupi wajah di close-up: pindah kamera ke arah wajah menghadap, atau ubah pose lengan.
- Tokoh tembus dinding/atap saat melompat: cek tinggi puncak lompatan (`jumpArc`) dan tinggi atap.
- Tiang/kabel tepat di depan aksi: geser properti tempat, bukan tokohnya.
- Caption menutupi wajah: pindah `y` per shot. Kata terlalu panjang meluber: pecah dua baris atau kecilkan.
- Bisep/benda 3D tambahan terlihat seperti bola terpisah: skala ikut `flex`, sembunyikan saat 0.
- Bintik kulit terlalu kuat terlihat kotor: bintik kanvas kecil dan alpha <= 0.07.
- Benda melayang/tidak menapak: pasang `ContactShadow` di bawah tokoh, benda, dan kaki bangku; `WallAO` di kaki dinding.
- Latar datar: isi dinding dengan jendela/AC/poster/pipa/pot dan beri lapisan kedalaman (jemuran, motor, papan nama).
- Kedip/napas lupa: setiap tokoh tiap frame bergerak (kedip `blinkAt`, napas, kunyah, gemetar, tertawa).

## 8. Peta file

- `kit/rig.tsx` — `Character`, `CharSpec`, `Pose`, `mixPose`, tangan dan benda pegangan.
- `kit/act.ts` — `track` (pose kunci), pose lengan/kaki siap pakai, `seated`.
- `kit/paint.ts` — semua tekstur kanvas: kepala + ekspresi, kain, tempat, kucing, kerupuk, sablon.
- `kit/cast.ts` — tokoh siap pakai (`BANG_KEKAR`, `PAK_KUMIS`, `MAS_PONI`) + `useCastReady`.
- `kit/props.tsx` — `EsTeh`, `Kerupuk`, `Bench`, `Kitten` (kucing 3D berjalan/duduk/mengeong).
- `kit/places.tsx` — `WarungGang`, `SunRig` (`SIANG`, `SORE`), `Motor`, `Gerobak`, `Cable`.
- `kit/dressing.tsx` — `GangDressing` (jendela, AC, poster, pipa, pot, jemuran berayun, motor kedua, pintu, pagar, papan nama), `ContactShadow` (bayangan kontak di bawah tokoh/benda, memudar saat melompat), `WallAO` (gelap di kaki dinding).
- `kit/camera.tsx` — `Shot`, `camAt` (whip, punch, shake), `CutsceneCamera`.
- `kit/overlay.tsx` — `PopWord`, `Sfx`, `WhipFilter`, `Grade`.
- `kit/motion.ts`, `kit/fonts.ts` — easing, kedip, getar, lompatan; font.
- `stories/kucing.tsx` — contoh "Otot Baja" (komedi 18 detik).
