---
name: typemotion-retro50
description: TypeMotion gaya Kartun Retro 50an. Video vertikal gaya kartun retro tahun 50an: kartun datar mid-century dengan cat gouache kering, tokoh tinggi kurus geometris bersendi (kaki dan lengan sangat panjang, hidung segitiga, mata titik), palet kusam oker-teal-karat-krem-navy, tekstur kuas kering dan butir kertas, animasi terbatas "on twos" dengan pose ditahan, arsitektur datar rumah jengki, transisi iris, dan teks besar ala papan nama lama, dibuat dengan Remotion (SVG murni). Pakai saat diminta "video gaya kartun retro", "kartun 50an", "kartun jadul", "kartun klasik", "animasi gaya UPA", "mid-century cartoon", "1950s cartoon style", "retro cartoon reel", "vintage flat animation", "limited animation", atau cerita slapstick sehari-hari. Cocok untuk komedi slapstick dan kejar-kejaran, kehidupan jalanan dan pasar, fabel dengan hewan, cerita nostalgia, dan kisah merek bernuansa retro.
---

# Kartun Retro 50an

## 1. Yang dihasilkan

- Video 1080x1920, 30 fps, MP4, dibuat dengan Remotion + React. Semua digambar dengan SVG dari kode (tanpa gambar luar).
- Tampilan kartun televisi/bioskop tahun 50an: bidang warna rata tanpa garis tepi, tepi bergetar halus seperti
  gouache kering, butir kertas dan bintik cat, tokoh tinggi kurus bersendi yang bergerak "on twos" (gambar berganti tiap
  2 frame) dengan pose kuat yang ditahan, kamera menyamping di jalan panjang, transisi iris lingkaran.
- Cerita contoh: `stories/tukang-bakso.tsx` "Tukang Bakso vs Si Kucing" (34 detik). Kucing mencuri bakso, tukang bakso
  mengejar menabrak jemuran, becak, dan lapak buah; di gang ternyata baksonya untuk tiga anak kucing; penutup lucu.
- Cerita uji: `stories/uji-lift.tsx` "Lift Mogok" (11 detik): pegawai kantor vs lift rusak, dibuat hanya dari kit ini.
- Still `Sampul` 1080x1350 (judul besar + nama gaya) untuk thumbnail feed.
- **Gambar dan animasi saja.** Suara (narasi/VO, efek, musik) dibuat terpisah dan digabung sesudah render
  (mis. `ffmpeg -i video.mp4 -i suara.wav -c:v copy -c:a aac -shortest jadi.mp4`). Teks layar disiapkan per frasa
  (`TEXT` di tiap cerita) supaya mudah diganti atau dicocokkan dengan VO milikmu.

## 2. Pasang

1. Salin folder `template/` di dalam skill ini ke folder project baru.
2. Di folder itu jalankan `npm ci` (Node 20.19+ atau 22.13+).
3. Cek contoh:
   `node node_modules/@remotion/cli/remotion-cli.js still src/styles/retro50/entry.tsx Contoh out/retro50/f10.png --frame=10 --gl=angle`
   Buka PNG-nya. Kalau terlihat tukang bakso jangkung kaget di depan gerobak teal dan kucing oranye menggigit bakso, pemasangan beres.

## 3. Membuat cerita baru

1. **Tulis cerita dulu dalam 4-8 beat** (siapa, mau apa, rintangan, kejutan, penutup) dan minta persetujuan pengguna
   sebelum menggambar. Gaya ini paling hidup dengan slapstick: kejar-kejaran, benda jatuh, salah paham, twist hangat.
   - **Hook di 2 detik pertama = aksi yang sudah berjalan di frame 0** (benda dicuri, tokoh terpeleset, kaget besar
     dengan topi melompat), bukan judul diam.
   - **Rehook tiap 3-4 detik**: rintangan baru, benturan (`Impact` + getar kamera), ekspresi baru, frasa teks baru,
     ganti tempat dengan iris.
2. Hitung durasi: 30 frame = 1 detik. Tulis tabel beat -> rentang frame. Satu frasa teks layar 25-45 frame.
3. Salin `stories/uji-lift.tsx` (paling pendek dan paling bersih) menjadi `stories/<nama>.tsx`. Pakai hanya `kit/`.
4. **Tokoh**: salin pola di `kit/people.tsx`:
   `const BU_SRI: Cfg = { ...VENDOR, torso: 400, look: { skin: SKIN, sleeve: {...}, pants: { kind: "skirt", ... }, shoe: {...}, Torso: blouseTorso(K.teal, K.tealDk, K.rust), Head: longHead({ hair: "sanggul", hat: "none", lips: true }) } };`
   - Ukuran tetap memanjang: torso 380-430, lengan 2 x 250, kaki 2 x 340 (dewasa); anak = setengah (`KID`).
   - Badan: `VendorTorso`, `KidTorso`, `suitTorso(warna, warnaDk, dasi)`, `blouseTorso(warna, warnaDk, rok)`, atau salin salah satunya.
   - Kepala: `longHead({ hair, hairCol, mustache, hat: "peci"|"fedora"|"none", glasses, lips })` atau `RoundHead` (anak).
   - Ekspresi (`face`): `look happy proud soft sly angry search dazed take` (dewasa), `gasp laugh` (anak). `take` = kaget besar.
5. **Hewan**: `Cat` + pose `catWalk / catGallop / catLeap / catSit` (bulu lain lewat `coat`), `Kitten`.
   Hewan baru: salin `Cat` (badan kapsul + 4 kaki IK + ekor 3 ruas), ganti kepala.
6. **Pose per waktu**: satu fungsi per tokoh, `if (t < ...) { const p = basePose(x, standHip(c), flip, {...}); ...; return plant(c, p, 70, -60); }`.
   - Tangan ke benda: `p.nA = armIK(c, p, tanganX, tanganY)`; benda dipegang: `nH: "grip", nItem: <Briefcase />`.
   - Kaki: `plant()` (berdiri), `runLegs()` (jalan/lari), `legIK()` (duduk, menendang).
   - Squash/stretch: `sx`, `sy`; badan condong `lean`; kepala `head`; topi melompat `hat`/`hatRot`; terlempar `rot`.
   - Mulut bicara: `talk: talkAt(t, [[awal, akhir], ...])`.
7. **Tempat**: dinding/gedung datar di x dunia; alas bangunan y 1400, kaki tokoh y 1700 (`GROUND`).
   Luar: `ScreenSky` + `Buildings`/`StreetRow`/`House`/`Palm`/`Pole` + `WideGround`. Gang: `AlleySet`.
   Dalam ruangan: `kit/interior.tsx` (`OfficeWall`, `Floor`, `LiftDoors`, `Clock`, `WallPlant`, ...). Bangunan baru: salin `House`.
8. **Komposisi frame** (lihat komponen `Uji`):
   `<RetroCanvas><Paint>latar + <World cam>...</World></Paint><PaperOverlay/><Iris/><StyleLabel/><BigText/></RetroCanvas>`.
   Di dalam World: latar -> properti belakang -> `Shadow` -> tokoh -> properti depan -> efek (`Impact`, `ShockLines`,
   `MotionLines`, `Dust`, `Stars`). Semua gerak tokoh pakai `t = stepped(frame, 2)`; kamera pakai `frame` halus.
9. **Kamera**: `camAt(frame)` mengembalikan `{cx, cy, s}`; `camMove()` untuk pindah, `shakeAt()` untuk getar benturan.
   s 0.8-0.95 untuk lebar (tokoh utuh dari kepala sampai kaki), 1.1-1.8 untuk close-up.
10. Daftarkan di `entry.tsx` (`Composition` dengan `durationInFrames`), render still di 6 frame, periksa, baru render penuh.

## 4. Aturan yang paling sering dilanggar (periksa tiap still)

- **Tidak ada anggota tubuh dobel atau hilang**: tiap tokoh = 2 lengan + 2 kaki (Person menggambar otomatis).
  Jangan menggambar tangan tambahan untuk memegang benda: pakai `grip` + `nItem`/`fItem` di tangan aslinya.
- **Tangan benar-benar di benda**: sasaran `armIK` = pergelangan di gagang/tombol (jari `point` menambah ~50 px searah
  lengan bawah); kepalan menutupi gagang. Kalau tokoh di-squash/diperkecil, set `sx`/`sy` dulu, baru `armIK`.
- **Tokoh di dalam pintu/lift**: berdiri di lantai kabin (`ROOM_BASE`, `plant(..., ANKLE - 100)`) dengan skala 0.86,
  supaya kepalanya muat di bawah kusen dan terasa lebih jauh.
- **Kaki menapak**: pinggul y = `standHip(c)` saat berdiri, kaki lewat `plant()`. Kalau badan diturunkan (jongkok),
  tetap `plant()` supaya lutut menekuk, jangan biarkan kaki menembus lantai. Duduk: kaki ke pijakan dengan `legIK`.
- **Tokoh selalu beraksi** di tiap shot (bicara, menunjuk, gemetar, mengunyah, mengibas ekor), ekspresi sesuai situasi.
- **Animasi on twos**: semua pose dari `t = stepped(frame, 2)`; pose kunci ditahan beberapa frame, jangan melayang terus.
- **Palet hanya dari `K`** (oker, teal, karat, krem, navy). Tanpa hitam murni, tanpa warna neon, tanpa gradasi di tokoh.
- **Semua dunia di dalam `<Paint>`** (filter gouache) dan `<PaperOverlay/>` di atasnya; teks layar di luar Paint supaya tajam.
- **Teks layar di y 300-1450** (plate default y 400, label y 252). Kepala tokoh jangan di bawah plate teks:
  `layar_y = (dunia_y - cam.cy) * cam.s + 960`.
- **Tanpa `Math.random()`**: semua dari nomor frame (sin, modulo, tabel angka).
- **Nama tokoh, merek, papan nama fiktif.**

Cara periksa: render still di 6 frame (hook frame 0-10, tiap beat, twist, akhir) lalu lihat juga versi kecil 360 px
(seukuran layar HP): tokoh harus terbaca sebagai siluet, teks tetap terbaca.

## 5. Perintah render

```
node node_modules/@remotion/cli/remotion-cli.js still src/styles/retro50/entry.tsx Contoh out/retro50/f120.png --frame=120 --gl=angle
node scripts/render.mjs Contoh out/retro50/contoh.mp4 --entry=src/styles/retro50/entry.tsx --concurrency=2
node node_modules/@remotion/cli/remotion-cli.js still src/styles/retro50/entry.tsx Sampul out/retro50/sampul.png --gl=angle
```

Jalankan `node` langsung (bukan `npx`). Pilot cepat: tambahkan `--frames=0-90` pada perintah render.
Cerita sendiri: ganti `Contoh` dengan id Composition-mu. Sampul cerita sendiri: salin `CeritaSampul` (pakai `CoverTitle`).
Lembar kontak: `ffmpeg -i f1.png -i f2.png ... -filter_complex hstack=inputs=6 sheet.jpg`.

## 6. Rujukan

Palet, tipografi, aturan bentuk tokoh, gerak dan kamera, tekstur, larangan, jenis cerita yang cocok, dan peta file
ada di `references/STYLE.md`.
