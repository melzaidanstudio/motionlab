# Gaya 36 — Peta Rute

Ringkas: Peta kota ilustrasi buatan sendiri, dilihat miring 2.5D: kavling pastel bersudut bulat, jalan putih bertepi dengan hierarki (jalan raya kuning bergaris tengah, jalan sedang, gang), sungai biru muda dengan gelombang mengalir, taman hijau berpohon, dan gedung kotak kecil yang menyembul dari tanah dengan bayangan jatuh ke tenggara. Ceritanya digerakkan benda peta: pin jatuh dan memantul, garis rute menggambar dirinya, motor antar mengikuti rute, lingkaran radius meluas, label bertangkai, kompas, legenda, kartu info. Bukan tampilan aplikasi peta mana pun dan tanpa data tempat nyata.

Cocok untuk: kuliner/katering dengan area antar, kurir, toko buka cabang, "lokasi kami di mana", jangkauan layanan, ongkir gratis radius X km, rute ke acara. Tidak cocok: cerita bertokoh close-up, produk yang harus terlihat detail, topik tanpa unsur tempat/jarak.

## Palet
- Kertas `#F3EEE2`, kertas dalam/kabut cakrawala `#E9E1CF`.
- Kavling: `#F7DCCB`, `#E6DEF3`, `#DCEBDA`, `#F6E7BE`, `#DDE7F3`. Dinding gedung `#F2B9A0`, `#C9B9E6`, `#A9D3B3`, `#EFCB7C`, `#A9C3E6`; atap (pasangannya) `#FCE6DA`, `#F1ECFB`, `#E7F4E6`, `#FFF3D2`, `#EAF1FB`.
- Jalan raya `#FFE3A3` tepi `#E2B65E` garis tengah `#F1C766`; jalan sedang `#FFFDF6`; gang `#FFFFFF`; tepi jalan `#D8C8AE`; jembatan `#C9B597`.
- Sungai `#A9D8EC`, dalam `#86C3DE`, tepian `#CFE6C0`; taman `#C3E2A9` / `#9FCF85`; pohon `#7DBE6A` / `#5EA352`, batang `#9A7356`.
- Merek (pin, label usaha, ganti per klien) `#1F7A6D`, gelap `#155A50`, lembut `#CFEAE3`, krem `#FFF6E6`.
- Rute, jaket kurir, tombol ajakan `#FF6B4A` (gelap `#D9482A`); radius antar `#2FA894`; pin tujuan/pelanggan `#5B6BD6`.
- Tinta `#2A2838`, tinta 2 `#5E5A6E`, tinta 3 `#9C97A8`; bayangan `rgba(70,55,40,.20)`.

## Tipografi
- Judul, tag, kartu: **Lexend** 700/800 (kicker 34 px huruf kapital spasi lebar, judul 92 px, hook 112 px, judul kartu info 50 px).
- Nama jalan, isi kartu, caption: **Nunito** 800/900 (nama jalan 26-30 px kapital kecil, isi kartu 36 px 700).
- Nama sungai dan landmark: **Nunito italic** 700 (kebiasaan kartografi).
- Teks penting minimal 34 px; label peta tidak mengecil saat kamera menjauh (`minScale` 1).

## Gerak & kamera
- Satu kamera 2.5D (`makeProject`): bidang peta dilihat dari atas yang dimiringkan, jarak fokus F = 2600. Kunci `{t, cx, cy, zoom, tilt, rot, sy}` dengan easeInOutCubic, zoom diinterpolasi logaritmik.
- Tilt 34-44°, rot maks ±10°, zoom 0,55 (lihat radius) sampai 1,55 (hook); `sy` (titik layar pusat kamera) 1060-1120 supaya fokus di bawah kartu judul. Tanpa orbit, tanpa potong keras; kamera selalu bergeser pelan walau beat diam.
- Pin jatuh dari atas dengan bounceOut ±0,5 dtk + gelombang tanah (cincin) + denyut berkala; pin berdiri tegak menghadap kamera.
- Rute menggambar diri sendiri: bayangan `rgba(42,40,56,.18)` +14 px geser 5 px, tepi putih +10 px, garis `#FF6B4A` 12 px (×0,75-1,3 ikut zoom), kepala bulat putih bertepi; durasi 1,5-2,5 dtk.
- Motor mengikuti rute (`routeProgress`), roda berputar dan garis kecepatan hanya saat bergerak, membalik arah sesuai arah layar.
- Radius meluas 1 dtk easeOutCubic + penggaris berlabel jarak; `RadiusDim` meredupkan luar area.
- Gedung "pop" naik bergelombang dari satu titik asal (0,3 dtk per gedung, jeda bertingkat jarak).
- Cahaya dari barat laut: dinding menghadap tenggara lebih gelap, bayangan gedung jatuh ke tenggara; kabut kertas di cakrawala, sudut sedikit gelap, butir kertas tipis.
- Orang kecil selalu bergerak: `wave`, `cheer` (memantul), `hold` (cangkir di telapak), `idle`.

## Tempo & struktur
- 35-60 dtk, ±12-14 beat 3-4 dtk. Satu kota fiktif dipakai sepanjang video; variasi dari kamera (zoom, tilt, rot) dan benda peta baru, bukan peta baru.
- Hook ≤ 2 dtk: pin merek sudah jatuh di frame 0 dengan zoom 1,55, kartu judul muncul di frame 10; caption sudah tampil di frame 0.
- Satu benda peta baru tiap 3-4 dtk: pin lama → pin baru → rute antar keduanya (jarak + menit) → label jalan/landmark → radius antar → motor mengantar ke rumah pelanggan → orang bersorak → kartu info (jam buka, ongkir, cara pesan) → ajakan.
- Satu momen kunci (radius meluas atau motor tiba) dan satu jeda tenang ±1,5 dtk (kamera melayang pelan di atas kota).

## Caption & teks layar
- `Headline` = kartu pesan utama beat (3-5 kata, bukan transkrip): kertas putih, bingkai tinta 4 px radius 26 + bingkai dalam putus-putus 3 px `#9C97A8` radius 18, miring ±1,5-2°, kata naik satu per satu (40 px → 0), bayangan warna aksen; masuk easeOutBack(1,8) 12 frame. Di y 330-680, ganti tiap 2-3 beat.
- Caption narasi dari `transcript.json`: pil putih radius 24, bingkai tinta 3 px, bayangan keras 0 6 px 0 warna aksen α .35, Nunito 900 50 px `#2A2838`, satu baris 2-5 kata, maks ±38 huruf; frasa baru masuk naik 20 px dalam 6 frame. Angka jarak/menit di caption diberi warna rute `#FF6B4A`. Frame 0: frasa pertama sudah tampil.
- Posisi caption: pusat y ±1440. Kartu info di y 860-1260, tombol ajakan di y 1180-1320 pada beat penutup (dinaikkan dari aslinya supaya tidak bertabrakan dengan caption).
- Pin dan orang tidak pernah di atas y 700 (tertutup judul) atau di bawah y 1380 (tertutup caption): atur `cx/cy/sy`.
- Zona aman studio: atas 180, bawah 1540, kiri 70, kanan 930; kompas dan legenda di dalam zona (kompas kanan y ±1100-1300 atau kiri bawah).
- Nama akun dari data/brand.json kalau diisi: kicker kecil di kartu judul pertama dan di tombol ajakan.

## Suara
- Speko: gaya **semangat** untuk promo area antar/ongkir/cabang baru; **ceria** untuk kuliner santai.
- Musik: pop ringan ceria (marimba, petikan, ketukan bersih), ±15 dB di bawah suara.
- SFX (±15-20): "plunk" pin jatuh + pantulan kecil, goresan spidol saat rute menggambar, dengung motor kecil saat antar, "wuung" sonar saat radius meluas, pop gedung bertingkat halus, desir kartu, klik tombol, sorakan kecil saat orang `cheer`.

## Wajib
- Semua benda (jalan, gedung, pin, rute, motor, orang, label) memakai satu proyeksi yang sama, jadi selalu menempel di tanah.
- Rute selalu lewat jalan; motor berhenti di jalan depan tujuan, bukan di tengah kavling atau dekat air.
- Jarak dan menit dihitung dari panjang rute (`routeLength`, skala tetap mis. 250 satuan = 1 km) dan kecepatan motor 18-20 km/jam.
- Satu fokus per beat; yang lain diredupkan (`RadiusDim`, `dim`) atau disembunyikan.
- Label tidak menutupi aksi: sembunyikan saat motor mulai jalan, atau pakai label di bawah titik.
- Pelataran di sekitar pin dikosongkan (gedung terlalu dekat dibuang); hanya jalan besar menyeberang sungai (gang putus, jalan besar dapat jembatan berpagar).
- Orang: dua lengan, dua kaki, kaki tepat di titik peta; kurir tampak samping dengan satu lengan di setang dan satu kaki di pijakan.
- Nama jalan, sungai, landmark, dan usaha fiktif (atau milik klien sendiri).

## Jangan
- Jangan meniru Google Maps, Waze, atau aplikasi ojek (warna, ikon pin tetes, tata letak kartu, logo).
- Jangan memakai peta atau data tempat nyata, tangkapan layar, atau gambar dari internet.
- Jangan label jarak tertutup gedung (taruh di lapisan atas); jangan motor "di atas air".
- Jangan peta ramai tanpa fokus; jangan lingkaran radius tanpa peredupan luar.
- Jangan angka menit yang tidak cocok dengan jarak.

## Membangun di motlab
- **Canvas 2D** (`#c` 1080×1920). 2.5D-nya proyeksi buatan sendiri, tidak perlu three.js.
- Port dari `asli/kode/peta/`: `kit/camera.ts` (`makeProject`, `camAt`, `spriteScale`) dan `kit/geom.ts` (titik, panjang garis, potong garis, Catmull-Rom, garis → poligon, lingkaran) apa adanya — matematika murni. `kit/tokens.ts` → palet `C`. `kit/color.ts` → `bounceOut`, `mix`, `clamp01`.
- `kit/mapdata.ts` (`gridCity`, `fillBlock`, `fillPark`, lebar jalan per kelas) → bangun data kota sekali di `ready`. `kit/Map.tsx` (`MapView`: tanah, sungai bergelombang, jembatan, jalan, gedung kotak dengan dinding gelap tenggara + atap + bayangan, pohon, landmark, kabut) → fungsi `drawMap(ctx, project, t)` yang memproyeksikan poligon tiap frame; gedung diurutkan jauh → dekat dengan kedalaman `d`.
- `kit/Road.tsx` (`Roads`, `RoadName`), `kit/Pin.tsx`, `kit/Route.tsx` (`Route`, `routeProgress`, `routeLength`), `kit/Vehicle.tsx` (`ScooterSprite`), `kit/Radius.tsx` (`Radius`, `RadiusDim`), `kit/Label.tsx` (label bertangkai), `kit/Person.tsx`, `kit/Icons.tsx` (sekolah, pasar, masjid, klinik, halte, taman, cangkir, rumah): path SVG langsung jadi `new Path2D(d)`.
- `kit/Overlay.tsx` → `Headline`, `Compass`, `Legend`, `InfoCard`, `CTA` digambar di atas peta (lapisan layar, tidak ikut proyeksi). `stories/kedaiTeduh.tsx` = contoh data kota, rute, dan kunci kamera (baca saja).
- Font: `python "C:/Users/Zai/MotionLab/.claude/skills/motlab/scripts/get_font.py" get "Lexend" "wght@500;700;800"` dan `"Nunito" "ital,wght@0,600;0,800;0,900;1,700"`; tunggu di `window.ready`.
- Performa: kota grid ±20 × 28 blok = ratusan poligon; buang yang di luar layar (cek hasil proyeksi), bangun Path2D statis bila kamera tidak berubah, gelombang sungai cukup 2-3 garis bergeser. Butir kertas dan vignette dibuat sekali di canvas cadangan. Target `renderAt` < 30 ms.

## Contoh frame
- `asli/contoh-1.jpg` — tiru: kota pastel miring ±42° dengan jalan raya kuning "Jl. Raya Kenari" menyerong, Kali Jernih biru muda melintang di tengah dengan nama miring, gedung kotak kecil berbayang tenggara, kabut kertas di atas; pin hijau merek berikon cangkir dengan label bertangkai "Kedai Teduh 2 / Tepi Kali Jernih", orang kecil melambai di sampingnya; kompas kanan; kartu judul putih bingkai ganda miring "KEDAI TEDUH / Cabang baru! / Buka minggu ini" di y ±330-640.
