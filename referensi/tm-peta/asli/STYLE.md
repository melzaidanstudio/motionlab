# Peta Rute: rujukan gaya

## 1. Ciri gaya
Peta kota ilustrasi buatan sendiri, dilihat miring 2.5D: kavling pastel bersudut bulat, jalan putih bertepi dengan hierarki (jalan raya kuning bergaris tengah, jalan sedang, gang), sungai biru muda dengan gelombang yang mengalir, taman hijau berpohon, dan gedung kotak kecil yang menyembul dari tanah dengan bayangan jatuh ke tenggara.
Ceritanya digerakkan oleh benda peta: pin yang jatuh dan memantul, garis rute yang menggambar dirinya, motor antar yang mengikuti rute, lingkaran radius yang meluas, label bertangkai, kompas, legenda, dan kartu info.
Bedanya dari gaya lain: semua digambar oleh satu kamera 2.5D buatan sendiri (`makeProject`) di SVG, jadi jalan, gedung, pin, dan rute selalu menempel di tanah yang sama. Bukan tampilan aplikasi peta mana pun: tidak ada warna, ikon, atau tata letak yang meniru Google Maps, Waze, atau aplikasi ojek. Tidak memakai data tempat nyata.

## 2. Palet dan tipografi
| Token | Hex | Pakai untuk |
|---|---|---|
| paper / paperDeep | #F3EEE2 / #E9E1CF | latar, tanah kosong, kabut cakrawala |
| blocks[0..4] | #F7DCCB #E6DEF3 #DCEBDA #F6E7BE #DDE7F3 | kavling |
| walls / roofs | lihat `tokens.ts` | dinding dan atap gedung (warna sama per gedung) |
| arterial / arterialCasing | #FFE3A3 / #E2B65E | jalan raya |
| lane / casing | #FFFFFF / #D8C8AE | jalan sedang dan gang |
| water / waterDeep / bank | #A9D8EC / #86C3DE / #CFE6C0 | sungai dan tepiannya |
| park / tree | #C3E2A9 / #7DBE6A | taman, pohon |
| brand | #1F7A6D | pin dan label merek (ganti per klien) |
| route | #FF6B4A | garis rute, jaket kurir, tombol ajakan |
| radius | #2FA894 | lingkaran area antar |
| house | #5B6BD6 | pin tujuan / pelanggan |
| ink | #2A2838 | teks utama, bingkai kartu |

- Judul, tag, kartu: Lexend 700/800 (`DISPLAY`).
- Nama jalan dan isi kartu: Nunito 800/900 (`BODY`).
- Nama air (sungai) dan landmark: Nunito italic (`WATER`), kebiasaan kartografi.
- Teks penting minimal 34 px di layar 1080. Label peta memakai `minScale` 1 supaya tidak mengecil saat kamera menjauh.

## 3. Tokoh
Orang kecil tampak depan (`Person`): kepala bulat, badan berbaju, dua lengan, dua kaki, kaki tepat di titik peta (tidak tembus tanah). Pose: `wave` (satu tangan melambai), `cheer` (dua tangan naik, badan memantul), `hold` (tangan kanan memegang cangkir di atas telapak), `idle`. Selalu ada gerak kecil.
Kurir (`ScooterSprite` di `Vehicle`): tampak samping, satu lengan menggenggam setang, satu kaki di pijakan (sisi jauh tertutup badan, jadi tidak dobel). Roda berputar dan garis kecepatan hanya saat bergerak. Motor membalik arah sendiri sesuai arah rute di layar.
Ukuran sprite ikut perspektif lewat `spriteScale`, dibatasi agar tidak terlalu kecil. Geser orang dengan `dx` supaya tidak menutupi pin.

## 4. Tempat
- Cara tercepat: `gridCity({ xs, ys, roadClassX, roadClassY, rivers, parks })` membuat jalan grid, kavling, gedung (otomatis lewat `fillBlock`), taman, dan tepian sungai. Gang berhenti di tepi sungai; jalan sedang dan jalan raya mendapat jembatan berpagar otomatis.
- Bisa juga ditulis tangan: `MapData = { roads, rivers, blocks, buildings, trees, landmarks }`. Jalan = garis titik + kelas, sungai = garis titik + lebar (dihaluskan Catmull-Rom).
- Beri `id` dan `name` pada jalan yang disebut di cerita, lalu tampilkan namanya lewat `roadNames`.
- Kosongkan pelataran di sekitar pin (buang gedung yang terlalu dekat) supaya pin dan orang terbaca.
- Landmark: `sekolah`, `pasar`, `masjid`, `klinik`, `halte`, `taman` (lencana bertiang dengan ikon putih). Nama fiktif.
- Skala bebas, tetapi tetap konsisten. Contoh memakai 250 satuan = 1 km; jarak dan menit di label dihitung dari panjang rute (`routeLength`).

## 5. Cahaya dan suasana
Siang lembut tanpa bayangan keras: cahaya dari barat laut, dinding yang menghadap tenggara lebih gelap, bayangan gedung jatuh ke tenggara. Cakrawala hilang ke dalam kabut kertas (`haze`), sudut layar sedikit gelap, butir kertas tipis. Untuk fokus: `RadiusDim` meredupkan luar area, `dim` meredupkan seluruh peta di bawah kartu.
Malam (opsional): turunkan palet kavling ke biru keunguan dan beri jendela kuning (ganti warna garis jendela di `BuildingShape`).

## 6. Kamera, transisi, caption
- Kamera: `camAt(keys, frame)` dengan kunci `{f, cx, cy, zoom, tilt, rot, sy}`. Tilt 34-44, rot paling banyak ±10, zoom 0,55 (lihat radius) sampai 1,55 (hook). Gerak antar kunci di-easing; tidak ada orbit, tidak ada potong keras.
- Gedung "pop" naik bergelombang dari titik `pop.origin`.
- Hook: pin jatuh di frame 0, judul muncul di frame 10. Satu benda peta baru tiap 3-4 detik (pin kedua, rute, radius, motor, kartu).
- Caption = `Headline`: kartu kertas bingkai ganda, miring ±2°, kata naik satu per satu, bayangan warna aksen. Di y 330-680. Kartu info di y 880-1300, tombol ajakan di y 1330-1480.
- Label peta (`Label`) menempel di titik dunia; pakai `below` kalau di atasnya ada pin atau motor yang harus terlihat.

## 7. Kesalahan yang sering terjadi
- Label menutupi aksi (motor, pin tujuan): sembunyikan dengan `hideAt` saat aksi mulai, atau pakai `below`.
- Lingkaran radius tidak terbaca di peta yang ramai: pakai `RadiusDim` dan zoom 0,55-0,6.
- Label jarak di tanah tertutup gedung: taruh di lapisan atas (`<Radius layer="top">`, bukan hanya `ground`).
- Sungai terpotong-potong oleh banyak jalan: hanya jalan besar yang menyeberang (gang otomatis putus).
- Motor tampak "di atas air": akhiri rute di jalan, bukan di tengah kavling dekat sungai; turunkan tilt di adegan antar.
- Pin hook tidak kelihatan karena kabut: anak MapView digambar di atas kabut; jangan menaruh pin di atas y 250.
- Angka menit tidak cocok dengan jarak: hitung dari `routeLength` dan kecepatan motor (± 18-20 km/jam di kota).

## 8. Peta file
```
kit/tokens.ts     palet, font, ukuran layar
kit/geom.ts       titik, panjang garis, potong garis, haluskan, garis->poligon, lingkaran
kit/camera.ts     Cam, makeProject (proyeksi 2.5D), camAt (kunci kamera), spriteScale, useMap
kit/mapdata.ts    tipe MapData, gridCity, fillBlock, fillPark, lebar jalan
kit/Map.tsx       MapView: tanah, sungai, jembatan, jalan, gedung, pohon, landmark, kabut
kit/Road.tsx      Roads (hierarki), RoadName
kit/Pin.tsx       Pin jatuh + pantul + gelombang tanah
kit/Route.tsx     Route (menggambar diri), routeProgress, routeLength
kit/Vehicle.tsx   Vehicle (ikut rute), ScooterSprite
kit/Radius.tsx    Radius (lingkaran meluas + penggaris), RadiusDim
kit/Label.tsx     label bertangkai di titik peta
kit/Person.tsx    orang kecil dengan pose
kit/Overlay.tsx   Headline, Compass, Legend, InfoCard, CTA (lapisan layar)
kit/Icons.tsx     ikon landmark, cangkir, rumah
stories/kedaiTeduh.tsx   contoh: Kedai Teduh buka cabang (19 detik)
```
