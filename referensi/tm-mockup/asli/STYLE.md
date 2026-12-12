# Demo Aplikasi — rujukan gaya

## 1. Ciri gaya

HP 3D sungguhan (badan aluminium bersudut bulat, kaca depan, modul kamera di punggung) melayang di latar gelap
dan miring pelan, sementara layarnya menjalankan UI aplikasi yang hidup: di-scroll, di-tap, berpindah halaman,
lembar bawah naik, notifikasi turun. Bagian penting UI (notifikasi, pilihan warna, total bayar) diangkat keluar
dari kaca sebagai Callout 3D yang ikut paralaks saat HP miring. Bedanya dari gaya lain: "tokohnya" adalah alur
pemakaian aplikasi; layar adalah DOM React yang tajam (bukan gambar tempel), jadi teks, harga, dan tombol
terbaca dan bisa diganti seperti mendesain aplikasi biasa.

## 2. Palet dan tipografi

Semua di `kit/tokens.ts` (`THEME`, `YARN`). Ganti di sana untuk merek lain.

- Latar video: plum gelap `#2a1533` -> `#140a1c`, cahaya lilac `#8b5fbf`, cahaya mentega `#f2c14e`, benang `#c9a8e8`.
- Aplikasi: kertas `#fbf6ee`, kartu `#ffffff`, tinta `#2b1633`, tinta lembut `#7a6684`, garis `#eadfd3`,
  tombol utama plum `#4b2357` + teks krem `#fbf3e4`, aksen mentega `#f2c14e` + teks `#3a2110`.
- Badan HP: bingkai lavender `#cbb8dc` (logam), punggung `#a68cbd` (doff), kaca `#07060a`.
- Warna produk (benang): plum, mentega, langit, mawar, krem, bata (`YARN`, masing-masing body/dark/light/bg).
- Huruf: Fraunces 600 (caption video, judul halaman, logo), Manrope 600-800 (semua UI, harga, tombol).
- UI dirancang di layar logis 360x780 px, ukuran huruf UI minimal 13 px (harga 17-27 px). Caption video 64-70 px.

Larangan warna/tata letak: jangan memakai oranye terang, hijau toko, atau gradasi pink-ungu-oranye milik aplikasi
belanja/sosial terkenal, jangan menyalin logo, ikon, atau susunan layar yang bisa dikenali sebagai merek nyata.
Ikon di `Icon` (Screen.tsx) digambar sendiri dengan garis.

## 3. "Tokoh" = HP, jari, dan elemen UI

- HP (`PhoneBody`): `ExtrudeGeometry` dari persegi bersudut bulat dengan bevel 6 segmen (tepi membulat), kaca depan
  `ShapeGeometry` sedikit lebih kecil dari badan supaya pita logam terlihat, punggung doff, modul kamera 3 lensa,
  tombol samping. Ukuran di `PHONE` (pose.ts): 2.2 x 4.62 x 0.24, layar 2.0 lebar rasio 360:780.
- Layar (`PhoneStage`): DOM 720x1560 px (UI logis 360x780 dengan `zoom: 2` supaya tajam) ditempel ke muka HP lewat
  `matrix3d` yang dihitung dari pose yang sama dengan badan three.js (`screenCss`, `cameraCss`). Layar
  disembunyikan saat muka HP membelakangi kamera (`facesCamera`).
- Jari (`TapRipple`): ujung jari bulat yang melayang 34 px di atas kaca dengan bayangan; saat tap turun, mengecil,
  lalu cincin riak menyebar. `baseZ` = tinggi permukaan yang ditekan (untuk menekan Callout yang terangkat).
- Elemen UI selalu bereaksi: kartu mengecil saat ditekan, tombol menyusut, badge keranjang meloncat, centang
  tergambar, foto produk berganti warna halus.

## 4. "Tempat" = latar dan isi layar

- Latar (`Backdrop`): gradasi gelap, dua cahaya lembut yang bergeser pelan, kisi titik halus bergerak, untaian
  benang (motif merek; matikan `strands` atau ganti bentuknya untuk merek lain).
- Bayangan (`FloorShadow` di Phone.tsx): kolam cahaya lilac + bayangan gelap di "lantai" khayal; makin jauh HP
  naik, bayangan makin besar dan pudar.
- Halaman aplikasi: `ProductGrid` (katalog), `ProductDetail` (produk + warna + tombol), `CartSheet` (keranjang +
  total + metode bayar), `SuccessScreen` (layar sukses + pelacakan), `Toast` (notifikasi). Untuk aplikasi jenis lain
  (booking, kursus, jasa) buat halaman baru dengan pola yang sama: komponen menerima angka 0..1 untuk tiap gerak.

## 5. Cahaya dan suasana

Ruang softbox PMREM (`Env`): panel atas, strip kiri putih, strip kanan hangat, strip depan lilac -> garis kilau di
bingkai logam. Lampu arah kunci hangat kiri-atas, rim lilac kanan-belakang, rim mentega kiri-bawah. Di layar:
`GlassSheen` (pita kilau diagonal yang bergeser mengikuti kemiringan HP). Suasana sukses: layar penuh plum dengan
lingkaran mentega; suasana hook: HP masih jauh, layar diredupkan (`dim`).

## 6. Kamera, transisi, caption

- Kamera three.js diam; yang bergerak adalah HP (`POSE` = daftar kunci `[frame, pose, easing?]`, `float` menambah
  goyang mengambang). Mendekat (z naik) dan miring lebih tajam (ry 0.2-0.3) saat ada Callout supaya kedalaman
  terlihat. Tidak ada orbit selain putaran masuk di hook.
- Hook: HP berputar masuk dari jauh (punggung dan lensa terlihat dulu), notifikasi turun lalu terangkat.
- Transisi di dalam aplikasi: halaman baru mendorong dari kanan (halaman lama bergeser -28% dan meredup), lembar
  bawah naik dengan ease-out, layar sukses membuka sebagai lingkaran dari titik tap. Tidak ada potong keras.
- Callout: naik dengan ease-back, tahan, turun; sembunyikan elemen asli selama terangkat (prop `hide`) supaya
  tidak dobel. Label kecil (`tag`) di bawah elemen.
- Caption (`Caption`): satu kalimat di y 300-380, kata demi kata naik, nomor langkah dalam bulatan mentega.
  Ajakan (`CtaButton`) di y ~1430 sesudah HP mundur ke atas.
- Rehook tiap 2-3 detik: scroll, tap, halaman baru, callout, item terbang, lembar naik, centang.

## 7. Kesalahan yang sering terjadi

- Layar tidak pas dengan badan: ubah ukuran hanya lewat `PHONE` dan `SCREEN_*`, jangan mengubah salah satunya saja.
- Teks UI kabur: jangan menskala layar dengan transform 2D tambahan; pakai `zoom` seperti di `PhoneStage`.
- `overflow: hidden` pada elemen yang membawa anak 3D meratakan 3D: Callout dan jari ada di lapisan `pop`, bukan di
  dalam kotak layar yang terpotong.
- HP menutupi caption: jaga puncak HP di bawah y ~420 (pakai `BASE` z sekitar -1.7 atau lebih jauh).
- Jari menekan di tempat yang salah: ambil posisi dari `cardRect`, `DETAIL`, `CART`, dan untuk Callout hitung
  posisi yang sudah diskala dari tengah Callout (lihat `tapOnLifted` di cerita contoh).
- Notifikasi transparan memperlihatkan UI di belakangnya: latar kartu harus penuh (tidak alfa).
- Harga tidak konsisten: total = subtotal + ongkir dihitung oleh `cartTotal`, jangan diketik manual.
- Lebih dari 3 proses still sekaligus bisa memberi frame putih; render still berurutan.

## 8. Peta file

- `kit/tokens.ts` — THEME, YARN, font, ukuran layar logis, `rupiah()`.
- `kit/pose.ts` — kamera, ukuran HP, `poseAt`, `float`, `screenCss`/`cameraCss` (layar hidup), `project`.
- `kit/Phone.tsx` — `PhoneBody` (three.js), `PhoneStage` (latar + bayangan + kanvas + layar DOM + lapisan pop).
- `kit/Screen.tsx` — `StatusBar`, `Icon`, `Logo`, `AppBar`, `BottomNav`, `Page` (transisi halaman).
- `kit/ProductGrid.tsx` — katalog + `cardRect`. `kit/ProductDetail.tsx` — detail, `Swatches`, `AddButton`, `DETAIL`.
- `kit/CartSheet.tsx` — keranjang, `TotalRow`, `PayButton`, `CART`, `cartTotal`.
- `kit/Toast.tsx` — `Toast`, `ToastCard`, `SuccessScreen`.
- `kit/Callout.tsx` — `Callout`, `TapRipple`.
- `kit/KnitBag.tsx` — gambar produk SVG (ganti untuk produk lain).
- `kit/Overlay.tsx` — `Backdrop`, `Caption`, `CtaButton`.
- `stories/rajut-nina.tsx` — cerita contoh (tabel beat di kepala file), juga sampul.
