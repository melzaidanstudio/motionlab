# Undangan Elegan: rujukan gaya

## 1. Ciri gaya
Undangan digital premium: kartu kertas katun bertepi sobek halus (deckle) di atas linen gelap, ornamen bunga yang menggambar dirinya (garis tinta tumbuh dulu, lalu cat air lembut mengisi sedikit meleset dari garis), dan emas foil dengan pita kilau yang menyapu.
Cerita dibuka dengan amplop: segel lilin retak, tutup amplop berputar terbuka, kartu naik keluar lalu membesar memenuhi layar; sesudah itu kamera meluncur pelan menyusuri kartu panjang, bagian demi bagian.
Bedanya dari gaya lain: tidak ada tokoh; "pemeran"-nya adalah benda mewah (amplop, lilin, foil, bunga) dan tipografi script + serif. Gerak selalu lambat, ber-easing, tidak pernah memantul keras.

## 2. Palet dan tipografi
Semua warna lewat token tema (`kit/theme.tsx`). Tiga palet siap pakai:

| Token | sageEmas | mawarDebu (dusty rose) | navyEmas | Pakai untuk |
|---|---|---|---|---|
| backdrop | #46523F | #7A5558 | #1B2846 | linen di luar kartu |
| paper | #F8F4EA | #FCF6F2 | #F7F3EA | kertas kartu |
| ink | #34402F | #5B3B3E | #1E2A47 | teks utama |
| line | #4E5E48 | #7E5558 | #2C3D60 | garis tinta ornamen |
| leaf / leafDeep | #93AA8B / #5D7A59 | #A9B59E / #73846B | #8AA0B5 / #41597A | cat air daun |
| flower / flowerDeep | #EED6C4 / #D2A48A | #E9BDB5 / #C98C86 | #F4ECDD / #CDB78C | cat air bunga |
| envelope | #C7D1BA | #E6C8C2 | #243461 | amplop |
| wax | #7B2F31 | #8E3A46 | #B08A3E | segel lilin |
| gold[0..4] | emas | rose gold | emas | foil: gelap, sedang, terang, sedang, gelap |

Set ornamen (`ORNAMENTS`): `mawar` (daun lancip + mawar), `melati` (daun lancip + bunga 5 kelopak), `eukaliptus` (daun bulat berpasangan + kuncup + beri).
Set font (`FONT_SETS`, semua Google Fonts OFL):
- `klasik`: Pinyon Script (nama) + Cormorant Garamond (kalimat) + Cinzel (label kapital). Pernikahan formal.
- `modern`: Great Vibes + Playfair Display + Jost. Ulang tahun, acara kantor.
- `lembut`: Parisienne + Cormorant Garamond + Marcellus. Aqiqah, khitanan, tasyakuran.

Ukuran minimum di 1080 px: label kapital 32-34 px, kalimat 44-48 px, nama 130-190 px. Angka memakai `lining-nums` (angka gaya lama Cormorant membuat "14" terbaca "I4").

## 3. "Tokoh": benda yang beraksi
Tidak ada orang. Setiap layar harus punya satu benda yang sedang bergerak:
- `Envelope` + `WaxSeal`: amplop masuk miring lalu menetap, segel bergoyang, retak bergerigi tergambar, separuh atas segel ikut tutup amplop yang berputar 180 derajat (sisi dalam menunjukkan kertas pelapis bermotif), kartu naik keluar.
- `Botanical`: ranting tumbuh dari pangkal ke ujung; daun dan bunga digambar berurutan sepanjang batang, lalu cat air mekar. Daun bergoyang halus terus (tidak pernah beku).
- `WriteOn`: nama "ditulis" dengan topeng yang menyapu kiri ke kanan, lalu pita kilau dan bintang kilau (`Sparkle`) lewat.
- `Countdown`: detik berkurang tiap 30 frame, angka lama naik keluar, angka baru naik masuk, kotak yang berubah berdenyut; saat detik 00 ke 59 menit ikut berganti.
- `MiniMap`: jalan tergambar, pohon muncul, rute emas putus-putus tumbuh, pin emas jatuh memantul dengan riak.
- `Petals`: kelopak melayang di tiga kedalaman (belakang kartu, di atas kartu di tepi, depan buram).

## 4. Tempat
- Luar kartu: `Linen` (anyaman halus + cahaya jendela miring + vinyet), bergeser 25% dari gulir kamera (paralaks jauh).
- Kartu: `Card` (butir katun bertekstur cahaya, serat kapas, tepi deckle, bingkai foil tipis ganda, bayangan dua lapis). Kartu panjang (8000 px) dibagi menjadi bagian: nama, tanggal, hitung mundur, tempat + peta, penutup. Ranting tepi di sambungan bagian ikut bergulir bersama kartu.
- Peta: ilustrasi sendiri (blok kota, sungai cat air, taman, gedung bertiang). Jangan meniru tampilan aplikasi peta.

## 5. Suasana
- Hangat/formal (pernikahan): sageEmas atau navyEmas, set `klasik`, ornamen mawar atau eukaliptus.
- Lembut/keluarga (aqiqah, khitanan): mawarDebu atau sageEmas, set `lembut`, ornamen melati, kata "Tasyakuran"/"Aqiqah" di label.
- Ceria (ulang tahun): set `modern`, palet mawarDebu, kepadatan ornamen 0.8.
- Korporat (gala, peluncuran): navyEmas, set `modern`, ornamen eukaliptus kepadatan 0.6, monogram = inisial perusahaan.
Cahaya selalu lembut: tidak ada hitam pekat di kartu, tidak ada neon, tidak ada kilat.

## 6. Kamera, transisi, teks
- Kamera: dorongan pelan 2% saat amplop, lalu gulir kartu dengan easing S selama ~30 frame antar bagian; di tiap bagian kamera melayang 60 px. Blur gerak tipis (maks 3 px) hanya saat meluncur.
- Tidak ada potong keras. Pindah bagian = gulir. Amplop ke kartu = kartu membesar sambil amplop jatuh keluar layar.
- Teks muncul dengan `Reveal` (naik 24 px, buram ke tajam), berurutan 6-8 frame. Nama dengan `WriteOn`. Label kapital berjarak lebar.
- Rehook tiap 3 detik: segel retak, kartu keluar, nama ditulis, tanggal besar, hitung mundur berganti menit, pin jatuh, penutup + monogram.
- Teks penting di y 300-1500 layar.

## 7. Kesalahan yang sering terjadi
- Hari dan tanggal tidak cocok. Selalu cek: `new Date(Date.UTC(2027,1,14)).toLocaleDateString('id-ID',{weekday:'long',timeZone:'UTC'})` (14 Februari 2027 = Minggu).
- Kutipan kitab suci ditulis persis: jangan. Pakai sapaan netral kecuali pemesan memberi teks resmi sendiri.
- Bunga krem di atas kertas krem hilang: pastikan `flower` cukup berbeda dari `paper`.
- Kilau putih di atas kertas terang menghapus huruf: pita kilau memakai gold[2] dengan inti `glint` sempit.
- Kartu mengintip di atas amplop di frame 0: posisi kartu dalam amplop harus ikut gerak masuk amplop.
- Bagian kartu kosong separuh layar: jarak antarbagian ±1500 px, isi blok ±900 px; ranting bagian berikut mulai tergambar sebelum kamera tiba.
- Kelopak menutupi teks: lapis tengah dan depan hanya di sepertiga kiri/kanan.
- Tutup amplop terbuka menutupi teks pembuka: teks pembuka memudar sebelum tutup melewati 90 derajat.
- Label teks di bawah 30 px tidak terbaca di HP (cek versi 360 px).

## 8. Peta file
| File | Isi |
|---|---|
| `kit/theme.tsx` | token palet, set ornamen, `makeTheme`, `ThemeProvider`, `useTheme` |
| `kit/fonts.ts` | tiga set font Google |
| `kit/motion.ts` | `prog`, `keyframes`, `glintPos`, `rnd` |
| `kit/Paper.tsx` | `Card`, `usePaperStyle` (butir katun + serat), `deckle` |
| `kit/Gold.tsx` | `useFoilText`, `GoldText`, `GoldDefs` (SVG), `Sparkle` |
| `kit/Botanical.tsx` | `Botanical`, `SprigSpec`, susunan `wreath`, `corner`, `divider` |
| `kit/Envelope.tsx` | `Envelope`, `WaxSeal` |
| `kit/Atmosphere.tsx` | `Linen`, `Petals` |
| `kit/Type.tsx` | `Reveal`, `WriteOn`, `Caps`, `Serif`, `FoilRule` |
| `kit/Countdown.tsx` | hitung mundur 4 kotak |
| `kit/MiniMap.tsx` | peta ilustrasi + pin |
| `kit/Monogram.tsx` | cincin foil + inisial |
| `stories/rani-dimas.tsx` | cerita contoh: data `INV`, tata letak `SEC`, kamera `SCROLL_KEYS`, `CardPeek` untuk sampul |
| `entry.tsx` | "Contoh", "ContohMawar", "ContohNavy" (video), "Sampul" (still) |
