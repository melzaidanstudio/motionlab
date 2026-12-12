# Gaya: Dunia Kotak 3D

## 1. Ciri gaya

Seluruh dunia dibangun dari kubus 3D sungguhan: tanah, pohon, air, rumah, gunung, tokoh, bahkan matahari dan bintang.
Kubusnya polos dengan sudut membulat halus (bevel) sehingga tepinya menangkap cahaya seperti mainan balok plastik,
tiap kubus sedikit beda terang-gelap supaya permukaan tidak datar. Cahaya satu matahari berbayangan lembut +
cahaya langit, kabut kedalaman, langit gradasi. Kamera lensa panjang (fov 22-30) yang mengorbit pelan sehingga dunia
terasa seperti diorama isometrik; untuk momen emosi kamera turun rendah dan mendekat.

Yang membuat penonton langsung mengenali genre "dunia kotak": tanah petak-petak, pohon kotak bertingkat, tokoh
berkepala kubus, dan terutama **kubus yang muncul satu per satu / dilempar ke tempatnya / pecah berhamburan**.

Versi TypeMotion (orisinal): tanpa tekstur piksel, tanpa ikon/antarmuka game, tanpa tokoh atau benda dari game mana pun.
Tokoh chibi berkepala besar dengan wajah kubus kecil (mata berkilau, pipi merah muda), bukan proporsi tokoh game balok.

Inti teknis: `kit/voxel.tsx` (`Voxels` = InstancedMesh RoundedBox, build/crumble deterministik) + `kit/stage.tsx`
(`VoxStage`: satu ThreeCanvas, rig suasana, kamera orbit).

## 2. Palet dan tipografi

Warna rata per kubus (variasi ±7% otomatis). Satu benda utama per adegan diberi warna paling hangat/menyala.

| Nama | Hex | Dipakai untuk |
|---|---|---|
| rumput | `#7cc45a` / gelap `#5fa847` / terang `#9bd66b` | tanah atas |
| tanah | `#a8754a` / `#86593a` | sisi tanah, lapisan bawah |
| pasir, batu | `#ecd49a`, `#9aa1a8` / `#737b84` | tepi kolam, batu |
| air | `#4fb3e0` / dalam `#2f86c2` | kolam (opacity 0,85) |
| daun / batang | `#4fae5a` `#3a8f4b` `#6fca6a` / `#8a5a3b` | pohon, semak |
| bunga | `#ff7aa8`, `#ffd34d` | kubus kecil 0,3 di rumput |
| kayu rumah | `#d39a5e` / `#b27c45` | dinding |
| atap | `#c94f4f` / `#a43c43` | atap bertingkat |
| lampu | `#ffd56b` | jendela menyala, lampu |
| lava / magma | `#ff6a1f` `#ffc23a` / `#e83a1c` | gunung api (kubus glow) |
| batu vulkanik | `#5b5463` `#3d3846`, abu `#8d8790` | gunung api |
| Uli | kulit `#f2c49b`, hoodie `#ff8c3a`, celana `#3f6fd1`, rambut `#5a3624` | tokoh contoh |
| kura-kura | cangkang `#5d8a4a` `#46703a`, tepi `#c9b26a`, kulit `#9fe47c` / `#6fc05a` | makhluk contoh |
| anak kura-kura | cangkang `#ffb43a` / `#f08a24`, mata menyala `#f4ff8a` | kontras dengan rumput saat malam |
| teks | isi `#ffffff`, sorot `#ffd23f`, tinta `#1d1630` | semua teks |

Suasana (rig cahaya) di `MOODS`: `siang`, `sore`, `senja`, `malam`, `gua`; campur dengan `moodAt`.

- Huruf besar: **Lilita One** (Google Fonts, OFL), putih, garis tinta tebal, ekstrusi 5 lapis ke bawah seperti balok
  huruf; ukuran 104 (min 92, kejutan 112-120). Kata muncul "pop" saat diucapkan. Kata kunci kuning.
- Huruf kecil: **Baloo 2** 600/800 (label TypeMotion, sumber, baris kecil CTA), 26-40 px.
- Ikon merek: kubus isometrik kecil (`CubeIcon`).

## 3. Tokoh dan bentuk

- Semua bentuk = kubus/balok. Tidak ada bola, silinder, atau lengkung (kecuali bevel sudut).
- `Hero`: tinggi 1,85 kubus; kepala 0,84 (besar), badan 0,62x0,58, lengan & kaki balok berengsel di bahu/pinggul,
  tangan kubus sewarna kulit. Wajah: dua mata gelap + kilau putih, alis, pipi, mulut dari kubus pipih
  (`senang`, `kaget`, `takut`, `tenang`, `lega`, `fokus`). Ganti warna/rambut untuk tokoh baru (`HeroLook`).
- Makhluk besar: badan dari `dome`/`box` kubus satuan (terlihat "dibangun"), wajah dari `Block` besar dengan mata
  putih besar + pupil + kilau. Kaki = tumpukan kubus 2x3x2.
- Benda besar (rumah, gunung) = kubus satuan 1x1x1 supaya skala dunia konsisten; benda kecil (bunga, partikel)
  boleh kubus 0,3-0,8.

## 4. Gerak dan kamera

- Kubus muncul: jatuh 2-3 kubus + memantul (`build`), urutan bawah-ke-atas atau acak; atau terbang melengkung dari
  tangan tokoh (`origin`, `arc`). Kubus pecah: `crumble` (terlempar, berputar, mengecil). Partikel asap/lava = kubus.
- Gerak kecil lucu supaya adegan tenang tidak datar: makhluk menguap (`yawn`), anak kura-kura mengintip (`headTilt`,
  bergantian menoleh ke kamera), tokoh melambai.
- Tokoh selalu bergerak: lari (`walk` 0,42/frame), melempar dengan tangan bergantian, menoleh, berkedip (`blinkAt`),
  melompat kecil. Makhluk: langkah diagonal (kaki depan-kiri bersama belakang-kanan), badan naik-turun.
- Kamera: `camPath` kunci per adegan, meluncur ber-easing; el 0,04-0,1 = sinematik rendah, 0,15-0,25 = normal,
  0,4-0,55 = diorama dari atas. Getar (`shakeCam`) hanya untuk gempa/letusan.
- Transisi: `BlockWipe` (petak-petak menutup diagonal, potong di tengahnya), `Flash` (kejutan), atau kamera menyapu.
  Tidak ada dissolve dua canvas.

## 5. Cahaya dan tekstur

- Tekstur hanya dari bevel kubus + variasi warna + bayangan. Jangan menambah tekstur gambar/piksel.
- Bayangan: satu `directionalLight` 2048, kotak bayangan dipusatkan di benda yang dilihat (`shadowCenter`, `shadowExtent`
  15 dekat / 22-26 lebar).
- Malam: `MOODS.malam` (biru terang, bukan hitam) + bintang kubus + bulan kubus putih + `rim` (cahaya pinggir kebiruan
  dari belakang benda, 1,6) + `brighten` (1,12) di `VoxStage` + sumber hangat (`pointLight` di dalam rumah, kubus `glow` di jendela).
  Kubus glow digambar tanpa pencahayaan (warna aslinya menyala).
- Vinyet lembut di atas canvas (`Vignette`, lebih gelap di malam).

## 6. Larangan

- `Math.random()`, `Date`, atau gerak yang tidak dari nomor frame.
- Tekstur piksel, kubus bergambar, ikon/hotbar/antarmuka game, tokoh, makhluk, benda, atau nama dari game balok mana pun.
- Dua ThreeCanvas bertumpuk, ribuan `<Block>` lepas (pakai `Voxels`), lampu berbayangan lebih dari satu.
- Teks di luar y 300-1450, lebih dari satu teks besar per layar, teks menutupi wajah/benda utama.
- Anggota tubuh dobel, kaki melayang, kubus yang "dipegang" tidak di antara tangan.
- Angka/fakta yang belum dicek dua sumber. Merek/tokoh/tempat nyata.

## 7. Cocok / kurang cocok

Cocok: cerita anak dan gamer, petualangan lucu dengan twist, membangun/menghancurkan sesuatu, makhluk lucu,
explainer sains sederhana sebagai diorama (gunung api, siklus air, lapisan tanah, tata surya), intro/teaser gaming,
"bagaimana jika" yang visual.
Kurang cocok: drama emosional halus (wajah kubus terbatas, akting kecil sulit), komedi banyak dialog, data/angka rumit
(grafik lebih jelas di gaya infografis), produk nyata/demo aplikasi, wajah orang sungguhan. Adegan malam cenderung
gelap-hijau: selalu beri lampu hangat atau benda menyala. Layar 9:16 sempit untuk lensa panjang: dunia lebar harus
dipotret dari jauh (tokoh jadi kecil).

## 8. Peta file

| File | Isi |
|---|---|
| `kit/palette.ts` | `W`, `H`, `FPS`, huruf `BLOCK` (Lilita One) dan `ROUND` (Baloo 2), palet `C` |
| `kit/voxel.tsx` | `Vox`, `Voxels` (build, crumble, glow), `Block`, `box`, `shell`, `move`, `orderBottomUp`, `orderScatter`, `hash`, `lerp`, easing |
| `kit/stage.tsx` | `VoxStage` (`rim`, `brighten`), `MOODS`, `moodAt`, `K`, `camPath`, `shakeCam`, `skyPoint`, `SkyCube`, `worldToScreen`, `Vignette` |
| `kit/world.tsx` | `terrain`, `water`, `tree`, `bush`, `flowers`, `cloud`, `dome`, `cone`, `house` |
| `kit/hero.tsx` | `Hero`, `HeroPose`, `HeroLook`, `ULI`, `SITI`, `PAK_ILMU`, `blinkAt`, `handLocal` |
| `kit/creatures.tsx` | `GiantTurtle` (`yawn`), `BabyTurtle` (`scale`, `headTilt`), `SHELL_R`, `SHELL_TOP` |
| `kit/text.tsx` | `Say`, `words`, `Badge`, `CtaCard`, `BlockWipe`, `Flash`, `SampulTitle`, `CubeIcon` |
| `stories/rumah.tsx` | cerita contoh 34,3 dtk + `RumahSampul` |
| `stories/uji-gunungapi.tsx` | cerita uji explainer 11 dtk (pola terpendek untuk disalin) |
| `entry.tsx` | `Contoh`, `Sampul`, `Uji`, `Cerita`, `Pilot` (Pilot = 3,5 dtk pertama cerita) |
