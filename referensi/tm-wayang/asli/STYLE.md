# Wayang Kelir (id `wayang`)

## 1. Ciri gaya

Seluruh cerita dimainkan sebagai pertunjukan wayang kulit di atas kelir (layar kain krem) yang diterangi
satu blencong. Tokoh, hewan, dan tempat adalah lembaran kulit berukir: tatahan benar-benar berlubang
(cahaya tembus), diwarnai sunggingan bertingkat dan prada emas, bersendi paku kuningan, dipegang gapit dan
tuding. Bayangan berlubang yang jatuh di kain adalah separuh dari gambarnya: tegas, gelap, ikut berkedip
dengan api, dan membesar saat boneka diangkat mendekat ke lampu.

Beda dari gaya lain: tidak ada ruang 3D, tidak ada garis tinta, tidak ada piksel. Kedalaman hanya dari
dua lapis (boneka + bayangan) dan jarak boneka dari kain (`Depth`). Gerak adalah gerak dalang: meluncur,
sendi berayun di paku, sentakan, boneka dibalik (`face` -1..1), ayunan gunungan.

## 2. Palet dan tipografi

| Peran | Hex |
|---|---|
| Kain kelir | `#f6e7c4` / `#efdcb2` (lajur), tenun `wy-weave` |
| Lampu hangat (multiply tengah → tepi) | `#fff0d2` → `#d99a52` → `#4a200a` |
| Lampu tegang / fajar | `#ead8b8` → `#8a6a4a` → `#1e120e` (fajar biru: `#9fb0d4` → `#4b5a86` → `#141a33`) |
| Bayangan | `#120906` alfa 0.86 (inti tajam + penumbra lembut) |
| Emas prada | `#fff2b8` `#e8b648` `#b7791f` (`wy-gold`) |
| Merah sunggingan | `#f6c46a` `#d8662c` `#8a2a1f` |
| Hijau daun / buaya | `#3a7a42` `#3f6b3c`, pita `#f0dc8a` `#86b070` `#2a4a26` |
| Air | `#2f7a86`, pita `#d8f2e0` `#7cc4b8` `#3f8f98`, ombak keriting prada |
| Awan mega mendung | isi `#f4f1e2`, pita ke luar `#d6e6ea` `#a4c4d6` `#6c94ba` `#34557f` |
| Kancil | `#b8732e`, pita `#fff0b0` `#e9a84a` `#8a4a16` |
| Kayu / tanah | `#7a4a22` `#6a4020` `#4a2a12` |
| Garis luar | `#1c0f08` |
| Bingkai: beludru plangitan | `#120604` → `#4a0f0a`, rumbai `#7a1a10` |

Tipografi: caption **Cormorant Garamond 600 italic**, maks 58 px (mengecil otomatis supaya satu baris),
`#f6dc98` dengan glow emas, di palang kayu bawah kelir (y 1396-1496). Kata muncul satu per satu (naik 10 px
+ memudar); kata hitungan bisa diberi frame sendiri (`at`) dan sedikit memantul. Huruf di benda (angka,
papan nama, judul sampul) **Cinzel 700**.

## 3. Membangun tokoh

- Semua bagian dibuat dengan `<Part>`: `d` siluet, `perfs` deret lubang (dot/slit/line), `holes` lubang
  bidang, `lace` bidang renda, `scallop` tepi bergerigi, `bands` sunggingan dari tepi ke dalam, `over` lukisan.
- Lengan dan kaki: `<PuppetArm>` (kit/arm.tsx). Dua ruas MELENGKUNG (`limbSeg`, busur ikut arah tekukan
  siku), meruncing dari bahu ke pergelangan, tonjolan otot halus, kelat bahu + gelang prada, paku di bahu
  dan siku. `reach` 0.985 menjaga siku selalu sedikit menekuk, jadi lengan tidak pernah lurus kaku.
  Sudut tangan: `ang` (absolut, untuk memegang benda) atau `rel` (relatif lengan bawah, dibatasi ±70°).
- Tuding: `rod={{ lean, avoid }}`. `routeRod` mulai dari sudut `lean` lalu didorong menjauhi lingkaran
  `avoid` (wajah sendiri, kepala tokoh lain, benda yang sedang dipakai). Dorongannya kontinu, tidak meloncat.
  Tuding meruncing ke atas (ujung di tangan tipis). Gapit badan berakhir DI DALAM siluet, tidak mencuat.
- Kepala selalu profil. Ekspresi: mata (`eye` kaget, `sly` licik setengah tertutup, `laugh` melengkung),
  alis, mulut/rahang berengsel, telinga bersendi (`ear` rebah/tegak), kepala menunduk/mendongak,
  badan disentak (`rot`), getar, lompat, goyang tertawa.
- Memegang benda: target pergelangan DIHITUNG dari titik benda dikurangi offset telapak (lihat `poses.ts`).
- Hewan: `Kancil` (kaki IK ke titik kuku: lari = elips, `tuck` lipat, `leap` rentang, `crouch` merendah;
  kaki depan dekat bertuding untuk menunjuk/melambai), `Buaya` (rahang berengsel, ekor dua ruas, `sink`
  0 punggung timbul / 1 tinggal mata / 2 tenggelam), `Kucing` (pilot). Kaki jauh lebih gelap (`dim`).
- Membalik arah = `face` dari 1 ke -1 lewat 0 (boneka tipis sesaat), persis cara dalang membalik wayang.

## 4. Membangun tempat

- Tempat = properti berukir. Luar ruangan: `Pohon` (kayon kecil: rumpun daun `blob` berlubang),
  `Tepian` (tanah bergerigi rumput), `AirBelakang` + `AirDepan` (air depan menutup bawah buaya, ombak
  keriting prada bergulir), `Gelagah`, `Awan` (mega mendung), `Burung` (sayap mengepak), `LatarHutan`
  (siluet jauh: blur 9, opasitas 0.3, parallax 0.75).
- Dalam ruangan (pilot): `Meja`, `Teko`, `Gelas`, `WarungDinding` + `DaunPintu` + `WarungAtap`.
- Urutan lapis sungai: awan, burung, pohon, air belakang, buaya (kanan dulu), kancil, air depan, tepian,
  gelagah, medali angka, percikan. Air depan dan tepian menutup gapit/tuding di bawah: layar lebih bersih.
- Kelir vertikal punya banyak ruang kosong di atas: isi dengan awan dan burung yang bergerak, jangan
  dibiarkan kosong lebih dari sepertiga layar.

## 5. Cahaya dan suasana

- Satu sumber: blencong di atas tengah. Semua warna lewat satu lapis `multiply` radial (`wy-light`), tiga
  warna `LightMix` dicampur per frame. Kedip `flicker` dua noise lambat menggerakkan api, bayangan, glow.
- Bayangan (`World`): adegan digambar dua kali; salinan bayangan diperbesar 1.075x dari titik lampu dan
  digeser 10 px, filter `wy-shadow` = inti tajam (blur 1.6, tatahan terbaca) + penumbra (blur 13, alfa 0.5).
- `Depth z` (0..1): boneka diangkat dari kain → bayangannya membesar (1+0.45z) dan kabur (blur 9z). Pakai
  untuk terkaman, lompatan, kemunculan mengejutkan.
- Tegang: lampu `#ead8b8/#8a6a4a/#1e120e`, lalu menghangat ke `#fff0d2/#d99a52/#4a200a` saat cerita lega.
  Malam: tengah `#ffd88a`. Seram: tepi `#05040a`, `Depth` besar, kedip lebih cepat (tetap halus).
- Cahaya tambahan (matahari, sinar pintu) setelah multiply dengan `mix-blend-mode: screen`.

## 6. Kamera, transisi, caption

- Kamera = memperbesar kelir. `camKeys(f, [[frame, {cx, cy, s}], ...])`: tiap ruas ber-easing sinus,
  skala dicampur logaritmik. Dekat s 1.2-1.3, sedang 0.9-1.05, lebar jangan di bawah 0.8 (boneka jadi kecil).
  Menyusuri sungai = geser `cx` pelan. Hentakan = `shake(f, at)` kecil yang cepat reda.
- Pembuka: gunungan dicabut 10 frame sementara aksi sudah berjalan di belakangnya (`gunPull`).
  Ganti tempat: `gunSweep` 40 frame + kelir meredup. Penutup: `gunPlant` (tancep kayon) di 1 detik terakhir.
- Caption selalu di palang bawah kelir (`CaptionBar`), tidak pernah di atas boneka.
- Sisi dalang di bawah (`Frame`) bereaksi pada `hits`: cempala mengetuk kotak, kepyak bergetar, gong
  berayun dengan gelang suara. Isi `hits` dengan frame aksi penting (gigitan, hitungan, pendaratan).

## 7. Kesalahan yang sering terjadi

| Gejala | Perbaikan |
|---|---|
| Lengan seperti tongkat lurus | Pakai `PuppetArm` (ruas melengkung), `reach` < 1, target jangan di luar jangkauan. |
| Tuding memotong wajah / aksi | Isi `avoid` dengan wajah sendiri, kepala lawan, benda yang dipegang. |
| Gapit mencuat di atas punggung | Ujung atas gapit di dalam siluet (mis. y -150 kancil, -58 buaya). |
| Bayangan pucat, tidak terasa | Jangan turunkan `shadowAlpha` di bawah 0.8; pakai `Depth` di momen besar. |
| Kaki depan menutupi wajah saat melambai | Kaki hewan pendek: target lambaian di depan dada (y ≈ -150), bukan di atas kepala. |
| Moncong buaya menembus tokoh | Hitung `buayaSnout`; beri jarak ≥ 40 px dari hidung tokoh. Buaya besar butuh tepian lebih jauh. |
| Kepala buaya hilang di balik tepian | Tepian digambar di depan air: ujung kepala buaya terakhir harus < `EDGE_R`. |
| Rumpun daun seperti rantai lingkaran | Pakai `blob` (satu siluet bergerigi), bukan gabungan lingkaran. |
| Layar atas kosong | Tambah `Awan`, `Burung`, pohon tinggi; kamera jangan terlalu lebar. |
| Teks caption terpotong | Kalimat ≤ 38 huruf; ukuran mengecil otomatis, tapi pendek lebih terbaca. |
| Renda tampak seperti raster komik | Pakai pola `wy-lace` (belah ketupat + bulat + bulan sabit). |
| Id mask bentrok | Tiap `Part` butuh `name` unik per tokoh (`id` prop), `World` memberi awalan bayangan/warna. |
| Kedip jadi strobo | Hanya `noise2D` lambat (0.06 dan 0.17 per frame). |
| Tokoh dobel lengan | Satu tokoh = satu lapis `back` + satu `front`; jangan render dua kali. |

## 8. Peta file

| File | Isi | Dipakai ulang? |
|---|---|---|
| `kit/core.tsx` | `Part`, `Rivet`, `Rod`, `routeRod`, `Gapit`, matriks 2D, `ik2`, `PAL`, `BANDS`, pola & gradien `SharedDefs`, `Pfx` | Ya, inti |
| `kit/carve.ts` | Generator tatahan: `circ`, `petals`, `diamond`, `leaf`, `sawtooth`, `slitGrid`, `dotRow`, `quadPts` | Ya |
| `kit/arm.tsx` | `limbSeg`, `PuppetArm` (lengan/kaki melengkung + tuding), `solveArm` | Ya, untuk semua tokoh |
| `kit/stage.tsx` | `STAGE`, kamera (`camKeys`, `camStr`, `shake`), `flicker`, `World`, `Depth`, `ColorOnly`, `StageDefs`, `KelirCloth`, `KelirLight`, `Debu` | Ya, wajib |
| `kit/frame.tsx` | `Frame` (plangitan, blencong, palang caption, sisi dalang yang bereaksi `hits`), `Blencong` | Ya, wajib |
| `kit/gunungan.tsx` | `Gunungan`, `GununganLayer`, `gunPull`, `gunSweep`, `gunPlant` | Ya, wajib |
| `kit/caption.tsx` + `fonts.ts` | `CaptionBar` (baris + kata berwaktu), `SERIF`, `CINZEL` | Ya |
| `kit/kancil.tsx` | Kancil berkaki IK + ekspresi | Ya, templat hewan berkaki empat |
| `kit/buaya.tsx` | Buaya + `buayaSnout`, `buayaBack`, 5 warna | Ya, templat hewan air / reptil |
| `kit/alam.tsx` | Air, `Tepian`, `Pohon`, `blob`, `Gelagah`, `Awan`, `Burung`, `LatarHutan`, `Cipratan`, `Angka` | Ya |
| `stories/kancil.tsx` | Cerita contoh "Kancil Menghitung Buaya" (koreografi + adegan + film) | Contoh pola cerita baru |
| `BuSari.tsx`, `Kucing.tsx`, `Props.tsx`, `poses.ts`, `Film.tsx` | Adegan uji (perempuan berkerudung, kucing, warung) | Templat tokoh manusia & dalam ruangan |
| `entry.tsx` | `Contoh` 1080x1920 30 fps, `Sampul` 1080x1350, `Gaya` + `SampulGaya` (adegan uji) | Ya |
| `stills.mjs` | Bundel sekali, render still satu per satu | Ya |
