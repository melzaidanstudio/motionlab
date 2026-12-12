# Cat Air Dongeng (`catair`)

## 1. Ciri gaya

Setiap bidang dilukis seperti cat air transparan di kertas cold-press: tepi basah bergelombang, pigmen menggumpal gelap di tepi, kepekatan tidak rata (mekar basah), butir granulasi di lembah kertas, dan sela kertas putih di sekeliling benda. Di atasnya garis tinta sepia yang longgar dan putus-putus, digambar ulang 10 fps sehingga "mendidih" seperti animasi tangan, sementara tokoh bergerak on twos (15 fps). Komposisinya halaman buku cerita: ilustrasi setinggi layar dalam vinyet bertepi sobek-basah, teks serif miring di secarik kertas yang ditempel di dalam gambar, pindah shot dengan cat baru yang merembes.

Bedanya dengan gaya lain: semuanya 2D SVG dengan filter (bukan 3D), warnanya transparan dan berlapis (bukan palet terbatas seperti piksel, bukan siluet seperti wayang), dan ada kertas putih yang "bernapas" di antara bentuk. Cuaca dan cahaya dilukis sebagai glasir, bukan lampu.

## 2. Palet dan tipografi

| Peran | Hex |
|---|---|
| Kertas | `#FCF7EC` |
| Tinta sepia (garis, teks) | `#3A2620` |
| Langit hujan atas / tengah / bawah | `#46507A` / `#7A84A6` / `#B8B9C8` |
| Langit senja atas / tengah / bawah | `#5E5E9E` / `#E39A7C` / `#F8CE8A` |
| Langit fajar → pagi (adegan uji) | `#2A3270` → `#5E74AE`, cakrawala `#8A5E86` → `#F7CB80` |
| Aspal basah / trotoar / genangan | `#646E8E` / `#BDBAB8` / `#A7B5D2` |
| Hujan gelap / hujan "dikerok" putih | `#55658F` / `#FFFFFF` |
| Glasir hujan (multiply) / glasir senja (multiply) | `#3A4470` 0.18 / `#F6C987` 0.14 |
| Payung kuning / panel gelap | `#F2C23A` / `#D9962A` |
| Seragam: putih / merah | `#E6ECF1` / `#C2413A` |
| Kulit anak / dewasa, pipi | `#EDB98F` / `#C98E62`, `#E8806E` |
| Rambut | `#2B2230` |
| Atap genteng / dinding rumah | `#B2614A` / `#E8D2B0`, `#CFD8C4`, `#D7D0E2` |
| Lampu dan jendela menyala | `#F7C766`, cahaya `#F5B860` |
| Cipratan margin | `#5C6AA8`, `#E89A5E`, `#C8665B`, `#7FA28A` |

Tipografi (Google Fonts, OFL): caption **Fraunces Italic 500**, 60 px, warna tinta, rata tengah, kata muncul satu per satu dari buram ke tajam (tinta meresap), di atas secarik kertas sobek-basah yang ditempel di bidang tenang, dengan sapuan kuas tipis di bawahnya (warna sapuan mengikuti suasana: aprikot, biru sedih, kuning payung). Tulisan tangan di dalam gambar (papan sekolah, papan toko, bunyi) pakai **Caveat 700**.

## 3. Membangun tokoh (`kit/person.tsx`)

- Bentuk buku cerita: kepala elips besar (anak: 1 kepala ≈ 1/4 tinggi), badan trapesium membulat, rok atau celana. Ukuran ada di `Build` (anak `NARA`, dewasa `AYAH` di cerita contoh); warna dan gaya rambut (`pigtails`, `short`, `hijab`) juga di sana.
- Semua sendi dari `Pose`: titik tanah, `lean`, `facing` (-1..1, wajah dan sepatu bergeser), sasaran **telapak tangan** dan **telapak kaki** di dunia. Lengan dan kaki = IK dua tulang (`ik()` di `kit/motion.ts`), arah siku/lutut lewat `elbow`/`knee`.
- Lengan pendek dan berbentuk: lengan atas meruncing ke siku bulat, lengan bawah sedikit menggembung lalu meruncing ke pergelangan, telapak (mitten + ibu jari + garis jari). Anak: atas 62, bawah 54, telapak 25; lengan tergantung = pergelangan setinggi pinggul. Lengan baju pendek menutup 40-60 % lengan atas.
- Tangan memegang: benda digambar di ruang lokal dengan (0,0) di titik genggam (`Umbrella`, `Bag` + `bagGrips`), telapak diarahkan ke titik itu. Benda dipegang masuk lewat slot `held` (digambar sesudah kepala, sebelum lengan depan) sehingga kepalan selalu di atas gagang.
- Ekspresi: `eyes` (`open`, `wide`, `sad`, `happy`, `closed`, `determined`) × `mouth` (`calm`, `smile`, `grin`, `frown`, `wobble`, `o`, `set`) × `brow` × `look`, plus `tear`. Kaget = `wide`+`o`; sedih = `sad`+`frown` lalu `wobble`+`tear`; tekad = `determined`+`set` dengan anggukan; bahagia memeluk = `closed`+`smile`.
- Basah: `wet` 0..1 memberi noda gelap di baju dan lengan baju, tetes air jatuh dari rambut, siku, ujung baju.
- Pelukan: tiap tokoh tetap tepat dua lengan. Lengan yang tertutup badan disembunyikan (`hideArm`), lengan yang memeluk punggung tokoh lain digambar lewat slot `overBody` tokoh itu (`<PersonArm>` memakai sendi yang sama) sehingga lewat di depan badan tetapi di belakang kepalanya.

## 4. Membangun tempat (`kit/places.tsx`, `kit/rain.tsx`)

- Bidang besar = `Wash wa` pucat bergradasi (langit `SkyWash`, tembok `Wall`, trotoar) + 1-3 kembang air; benda = `Part` (cat + garis siluet); detail = `Ink` putus-putus (serat genteng, ubin).
- Luar ruangan dibangun berlapis dari belakang: langit, awan sapuan (`Cloud`), pohon gumpal (`Tree`), deretan rumah (`House`, jendela bisa menyala), tembok, trotoar, pinggir jalan, jalan basah (`WetRoad`), genangan, pantulan, tokoh, cipratan, hujan paling depan.
- Jalan basah: setiap shot luar memberi seperempat bawah layar ke aspal yang memantulkan dunia (`Reflect` mencerminkan tokoh dan rumah terhadap garis tanah, diseret tegak dan bergelombang mendatar). Bidang bawah tidak pernah kosong.
- Dalam ruangan (adegan uji): lihat lewat bukaan yang di-clip, dinding dalam bergradasi, rak dan benda kecil.

## 5. Cahaya dan suasana

Cahaya dilukis sebagai **glasir**, tidak pernah lampu 3D: bayangan = lapisan nila `multiply`, sinar = bidang `screen` lembut bergradien (`ws`).
- Hujan: glasir nila 0.18 seluruh halaman, `SkyStreaks` (cat mengalir turun di langit), `Rain` = goresan miring gelap + goresan putih "dikerok", `GroundSplash` mahkota kecil, `Puddle` dengan tepi mekar dan riak, kilat = satu-dua kedip putih di 0,5 detik pertama.
- Reda menjadi senja: satu nilai `clear` 0..1 mengubah semua warna (`interpolateColors`): langit nila → jingga-merah muda, genangan memantulkan emas, jendela dan lampu menyala, hujan menipis sampai 0.04, glasir emas `multiply` 0.14.
- Malam: glasir nila 0.5, satu sumber hangat (lampu, jendela) bergradien `screen`.
- Seram: palet hijau-abu, mekar basah lebih kuat, kembang air gelap.
- Siang cerah: kertas lebih banyak terlihat, glasir bayangan tipis.

## 6. Kamera, transisi, caption

- Vinyet setinggi layar (`FULL_PAGE` y 44-1876): ilustrasi memakai seluruh 9:16, hanya tepi kertas tipis bertepi sobek. Dunia digambar seskala layar; kamera `{cx, cy, z}` hanya bergeser dan zoom kecil ber-easing sinus (lebar z≈1.1-1.2, sedang z≈1.4, dekat z≈3). Filter cat dibuat ulang per shot sesuai zoom sehingga tekstur seukuran layar.
- Shot dekat bisa memakai dunia yang sama dengan kamera lain (gerbang lebar → wajah Nara).
- Transisi: **cat merembes**: shot baru muncul dalam lingkaran yang membesar dan digeser noise besar, cincin pigmen basah di depannya (warna cincin = warna kunci shot baru), 24 frame. Tidak ada potong keras.
- Caption di dalam gambar: secarik kertas di y 300-480, di bidang tenang (langit, tembok), tidak pernah di atas wajah. Atur `cy` kamera supaya tokoh dan benda kunci (payung) mulai di bawah y 500. Satu caption per beat, ganti tiap 2-3 detik (rehook).
- Bunyi dan nama tempat ditulis tangan di dalam gambar (Caveat, ikut mendidih).

## 7. Kesalahan yang sering terjadi

- **Bawah layar kosong (kertas putih)**: vinyet terlalu pendek. Pakai `FULL_PAGE`, isi bawah dengan jalan basah, genangan dan pantulan, atau turunkan kamera.
- **Lengan seperti pipa panjang, siku terlalu rendah**: pakai ukuran `Build` contoh (lengan atas ≈ 0.44 badan, bawah ≈ 0.38), lengan meruncing dengan siku bulat; kalau tangan harus di atas kepala, turunkan bendanya (tas menutupi puncak kepala) daripada memanjangkan lengan.
- **Lengan baju seperti balon**: lebar lengan baju ≤ 1.1 × lengan, panjang ≤ 0.5.
- **Garis lurus tegak/datar hilang**: `Ink` dan `Wash` pada garis tanpa lebar (batang payung, tiang) terpotong area filternya. Gambar sebagai `rect`/bentuk tipis di dalam `Part`.
- **Kaki menyilang saat berlari menyamping**: `joints` sudah menyempitkan pinggul sesuai `facing`; perbesar langkah (`stepCycle` stride 74-76, lift 58-60) dan beri `lean` 9.
- **Lengan pemeluk menutupi wajah**: gambar lengan lewat `overBody` tokoh yang dipeluk, sasaran telapak di punggung bawah, siku ke bawah.
- **Tokoh setengah berlutut terlihat jongkok mengangkang**: pakai `knee` yang sama di pose berdiri dan berlutut, dan percepat transisi (12 frame).
- **Kumis/benda kecil berpinggir putih**: `wb` memberi sela kertas; untuk detail gelap kecil pakai `Ink fill`.
- **Caption menutupi payung atau wajah**: geser `cy` kamera, bukan caption.
- **Terlihat kotor / seperti spons**: noise terlalu kuat; turunkan `hue`, naikkan batas bawah `grain`.
- **Sampul kosong**: berikan frame lewat prop (`<PayungKuning at={450} />`), jangan `<Freeze>` di dalam `<Still>`.

## 8. Peta file

| File | Isi | Untuk cerita baru |
|---|---|---|
| `kit/paint.tsx` | `Wash`, `Part`, `Ink`, `Brush`, `PaintDefs` (cat air, garis siluet, tinta mendidih, hujan, pantulan) | Pakai apa adanya. Inti teknik gaya. |
| `kit/page.tsx` | `FULL_PAGE`, tepi vinyet, masker & cincin cat merembes, `pagefx`, `Splatter`, `PaperGrain` | Pakai apa adanya. |
| `kit/Reel.tsx` | `Reel` (daftar shot → halaman + transisi + glasir), `Camera`, `viewOf` | Isi `ShotSpec[]`: `from`, `origin`, `ring`, `cam`, `render`. |
| `kit/Caption.tsx` | `Captions`: secarik kertas + kata meresap | Isi `Cap[]` sesuai beat. |
| `kit/person.tsx` | Tokoh: `Build`, `Pose`, `Person`, `PersonArm`, `joints`, `mixPose`, `stepCycle`, `hangHands` | Buat `Build` baru (ukuran, warna, rambut), tulis pose per frame. |
| `kit/props.tsx` | `Umbrella`, `Bag`, `bagGrips` (titik genggam di 0,0) | Contoh membuat benda yang dipegang. |
| `kit/rain.tsx` | `Rain`, `SkyStreaks`, `Puddle`, `GroundSplash`, `Reflect`, `Spray` | Cuaca basah apa pun. |
| `kit/places.tsx` | `SkyWash`, `Cloud`, `House`, `Wall`, `LampPost`, `Tree`, `Sign`, `WetRoad` | Susun tempat baru. |
| `kit/motion.ts` | `key`, `keyPt`, `ik`, `ramp`, `stepped`, vektor, `hash` | Pakai. |
| `kit/fonts.ts` | Fraunces Italic, Caveat | Pakai. |
| `stories/payung-kuning.tsx` | Cerita contoh 18,8 detik, 5 shot | Templat: salin, ganti tokoh, tempat, pose, caption. |
| `entry.tsx` | `Contoh` (1080x1920, 30 fps), `Sampul` (still 1080x1350), `Gaya` (film uji pilot) | Daftarkan cerita baru di sini. |
| `Film.tsx`, `sari.tsx`, `cat.tsx`, `world.tsx`, `props.tsx`, `timeline.ts`, `page.tsx`, `Caption.tsx` | Film uji pilot "Gaya" (warung kopi). `paint.tsx`, `fonts.ts` hanya meneruskan ke `kit/` | Rujukan tambahan: kucing (`cat.tsx`), interior, cahaya fajar. |

Render: `node scripts/render.mjs Contoh out/catair/contoh.mp4 --entry=src/styles/catair/entry.tsx --concurrency=2` (sekitar 2 menit untuk 19 detik).
