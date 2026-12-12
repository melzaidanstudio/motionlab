# Gaya Kapur Papan Tulis

## 1. Ciri gaya

Semua yang terlihat adalah goresan kapur di papan tulis hijau batu tulis: garis menggambar dirinya sendiri
(stroke-dashoffset di sepanjang jalur buatan tangan), tulisan muncul huruf demi huruf, dipegang tangan guru
yang benar-benar terlihat menulis. Kapur punya butir pecah-pecah, debu yang rontok dari ujung kapur, arsiran
zig-zag untuk mewarnai, dan bekas hapusan samar dari papan sebelumnya. Bedanya dari gaya lain: tidak ada
bidang warna penuh, tidak ada kamera ruang 3D; ceritanya maju dengan *menggambar lalu menghapus*, persis
seperti guru menjelaskan di kelas.

## 2. Palet dan tipografi

| Peran | Hex |
|---|---|
| Papan atas / tengah / bawah | `#2C3F37` / `#243530` / `#1B2925` |
| Kapur putih (garis utama, tokoh) | `#F1EFE4` |
| Kuning (matahari, baju tokoh) | `#F4D86A` |
| Biru (langit, kata kunci "dingin") | `#79C6EA` |
| Jingga / merah / pink (senja, peringatan) | `#F59A45` / `#EE6F68` / `#F2A2BE` |
| Hijau / ungu (rumput, spektrum) | `#9DD48A` / `#BC9BE3` |
| Kayu bingkai & rak | `#A9774A` `#8A5B33` `#5C3A1F` |

Warna kapur sengaja pucat. Jangan memakai warna jenuh penuh atau putih murni `#FFFFFF`.

- Judul: **Cabin Sketch 700** (huruf berongga seperti kapur), 90-230 px.
- Isi dan label: **Kalam 700** (tulisan tangan guru), 40-84 px. Di bawah 66 px otomatis memakai filter
  kapur halus (`kp-chalk-fine`) supaya tetap terbaca di HP.
- Kata kunci diberi warna lewat markup: `write("Kenapa langit [blue:BIRU?]", ...)`.

## 3. Tokoh

Tokoh adalah gambar kapur, bukan boneka: `kid()` di `kit/Kid.tsx` (anak berambut jabrik, baju kuning diarsir).
- Badan: kepala lingkaran, baju trapesium, lengan dan kaki dua ruas. Sudut sendi ABSOLUT terhadap layar
  (0 = ke bawah, 90 = kanan, -90 = kiri, 180 = atas). Pose siap pakai di `POSE` (`lookUp`, `scratch`,
  `pointUpR`, `pointR`, `pointL`, `shadeEyes`, `cheer`, `wave`).
- Kaki selalu menapak: tokoh digeser otomatis supaya kaki terendah tepat di `feet`. Gambar garis tanah
  pendek di bawahnya, atau letakkan di atas garis bumi (`feet` dihitung dari busur).
- Ekspresi: `curious`, `puzzled` (alis miring sebelah), `wow` (mata besar, mulut O), `happy`, `grin`.
  Ganti ekspresi saat informasi baru muncul (`exprAt`).
- Gerak: `poseAt` dengan kunci frame, dibulatkan per 2 frame (rasa digambar tangan). Bungkus dengan `alive()`
  supaya selalu bernapas. Tokoh digambar ulang di tiap papan baru (garis per garis, 10-14 frame).
- Tangan memegang/menunjuk: arahkan lengan bawah ke benda; untuk menggaruk kepala atau menaungi mata,
  ujung tangan berada di tepi kepala (`scratch`, `shadeEyes`). Satu tokoh = dua lengan, dua kaki: jangan
  menambah lengan untuk aksi lain.
- Tangan guru (`ChalkInHand`) adalah satu-satunya benda "nyata" selain penghapus: muncul hanya saat ada
  garis yang sedang digambar, pindah sambil terangkat di antara garis, lalu ditarik keluar ke kanan bawah.

## 4. Tempat

Tempat digambar sebagai diagram, bukan latar penuh.
- Luar ruangan: busur bumi besar (`arc` dengan pusat jauh di bawah layar), rumput diarsir hijau (`shade`),
  matahari (lingkaran + jari-jari + arsiran), awan satu goresan, burung "v".
- Dalam ruangan: garis lantai, kotak jendela dengan arsiran langit, meja dari garis patah (`poly`).
- Diagram sains: gelombang (`wave`), panah (`arrowWings`), molekul (dua lingkaran menempel), garis
  putus-putus (`dash`) untuk batas tak terlihat (lapisan udara, orbit).
- Sisakan ruang kosong. Papan penuh coretan sulit dibaca di layar HP.

## 5. Cahaya dan suasana

Papan tidak "dinyalakan" seperti panggung; suasana datang dari warna kapur dan rona tipis di atas papan:
- Siang / langit biru: `cool` (rona biru dari atas) + arsiran biru.
- Senja / hangat: `warm` (rona jingga dari kanan) + arsiran jingga-pink dekat cakrawala.
- Malam / seram: kapur putih tipis saja, `alpha` 0.6, vinyet lebih berat, sedikit debu.
- Bahagia: lebih banyak warna, ekspresi `grin`, tokoh `cheer`.

## 6. Kamera, transisi, caption

- Kamera: dorongan pelan 2-3 % per papan ke `focus`, kembali ke 1 saat hapusan supaya sambungan mulus.
  Tanpa orbit, tanpa potong keras.
- Transisi: penghapus dipegang tangan guru menyapu zig-zag dari atas ke bawah (24 frame), meninggalkan
  kabut kapur dan bekas samar (ghost) papan lama yang memudar di papan berikutnya. Debu tebal rontok
  dari penghapus.
- Caption = tulisan kapur di papan itu sendiri. Judul papan di y 330-520, isi dan label di y 600-1500.
  Tiap papan dibuka dengan pertanyaan atau pernyataan baru (rehook tiap 3-4 detik). Tulisan tidak boleh
  menimpa kepala tokoh.

## 7. Kesalahan yang sering terjadi

| Masalah | Perbaikan |
|---|---|
| Arsiran lebar (`shade`) terlihat seperti semut TV | Pakai `hatchFill(hatch(...))` untuk bidang kecil-sedang; `shade` hanya untuk pita lebar (rumput). |
| Tulisan kecil berubah bentuk ("siang" terbaca "siqng") | Ukuran < 66 px sudah memakai filter halus; jangan memakai ukuran < 40 px. |
| Tangan guru melompat ke tempat lain saat dua hal digambar bersamaan | Jadwalkan berurutan, atau beri `noTip: true` pada hiasan sekunder (matahari, awan). |
| Tangan transparan menggantung | Jangan memudarkan tangan; sudah ditarik keluar layar oleh `Tip`. |
| Lebar tulisan melebihi papan | Lebar ditaksir 0.5 x ukuran x jumlah huruf (Kalam) / 0.56 (Cabin Sketch). Maksimal ~960 px. |
| Tokoh melayang / tembus tanah | Selalu pakai `feet`; untuk bumi melengkung hitung `feet` dari busur. |
| Bekas hapusan terlalu kuat, papan baru jadi kotor | `GHOST` di `Lesson.tsx` 0.13; jangan dinaikkan. |
| Garis lurus sempurna seperti vektor | Selalu lewat `line`/`poly`/`arc`/`circle` (sudah diberi goyangan tangan dan boil). |

Cek still: frame pertama (hook harus sudah terbaca dalam 1 detik), tengah tiap papan, saat penghapus lewat,
dan frame terakhir. Kecilkan ke lebar 360 px: judul dan kata kunci harus tetap terbaca.

## 8. Peta file

```
kit/palette.ts   warna papan, kapur, kayu; font HEAD/BODY; ukuran kanvas
kit/defs.tsx     filter SVG: kp-chalk, kp-chalk-fine, kp-halo, kp-side, kp-ghost, tekstur papan dan kayu
kit/geom.ts      jalur buatan tangan: line, poly, arc, circle, wave, arrowWings, hatch, ring, boil, slice
kit/chalk.tsx    Item (garis/tulisan), stroke, shade, hatchFill, write, ChalkLayer (gambar + debu + tangan)
kit/Kid.tsx      tokoh kapur: kid(), POSE, poseAt, exprAt, alive
kit/Board.tsx    papan, bingkai, rak kapur, EraserBlock, ChalkStick
kit/Lesson.tsx   SceneDef + Lesson: urutan papan, kamera, hapusan, bekas hapusan, debu penghapus
stories/langit.tsx  contoh: kenapa langit biru dan senja jingga (5 papan, 19,5 detik)
entry.tsx        komposisi "Contoh" (1080x1920, 30 fps) dan "Sampul" (1080x1350)
```
