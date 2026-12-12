# Gaya: Denah ke Ruang 3D

## 1. Ciri gaya
Denah 2D tergambar sendiri di kertas putih bergrid (dinding tinta arang, busur pintu, simbol jendela, nama ruang dan luas m²), lalu dinding yang SAMA naik jadi model 3D bersih ala visualisasi arsitek: dinding putih lembut dengan potongan atas berwarna tinta, lantai kayu oak muda, perabot sederhana bersudut bulat, cahaya siang lembut. Kamera berpindah dari tampak atas ke tampak potongan (dollhouse), turun ke tinggi mata untuk tur, lalu keluar ke tampak depan dengan kartu harga.
Bedanya dari gaya lain: bukan kertas biru teknis (blueprint) dan bukan mainan bersisi datar (low-poly); ini brosur properti modern yang tenang, dengan satu aksen terakota. Semua dari data denah, jadi rumah apa pun bisa dibuat dengan mengganti angka.

## 2. Palet dan tipografi
| Peran | Hex |
|---|---|
| Kertas denah | `#F7F5F0` |
| Tinta / potongan dinding | `#23272E` |
| Tinta lembut (ukuran, keterangan) | `#6B717A` |
| Aksen terakota (luas, harga, pena) | `#C8643B` |
| Dinding | `#F4F2ED` |
| Lantai kayu | `#D8B48A` (gelap `#8A5B36`) |
| Kain sofa sage / linen | `#A9B7A6` / `#D9CFC0` |
| Rumput / paving | `#9DB38A` / `#B9B3A8` |
| Langit atas / cakrawala | `#A9C8E0` / `#F2EEE8` |

Huruf (Google Fonts, OFL): **Manrope** 600-800 untuk caption, label denah (kapital berjarak), angka; **Instrument Serif** untuk nama ruang di kartu tur, judul, dan harga besar.

## 3. Tokoh
Gaya ini tanpa tokoh: rumahnya yang "beraksi" (dinding tumbuh, perabot jatuh masuk dengan pantulan, atap turun). Bila perlu orang, pakai siluet maket putih polos setinggi 1,65 m yang berdiri di lantai (y 0), jangan tokoh kartun; tangan memegang benda nyata (gagang pintu, cangkir).
Perabot (`kit/Furniture.tsx`) diukur sungguhan: kasur queen 1,6 x 2,0 m, sofa 2,0 x 0,85 m, kloset, wastafel, dapur, kulkas, mobil 1,76 x 4,2 m. Selalu berdiri di lantai, tidak menembus dinding atau perabot lain.

## 4. Tempat
- **Data**: `Plan` di file cerita. Koordinat meter seperti di kertas: x ke kanan, y ke bawah, depan rumah di bawah (y besar). Dinding diukur di as; tebal luar 0,15, dalam 0,10.
- **Bukaan**: `pintu` (engsel `a`/`b`, `side` +1/-1 = membuka ke kiri/kanan arah a→b), `jendela` (ambang `sill`, atas `top`), `bukaan` (lubang tanpa daun).
- **Ruang**: poligon, jenis lantai `kayu`/`keramik`/`teras`/`paving`/`rumput`. Ruang luar (`outside`) tidak dihitung ke luas bangunan.
- **Luas harus konsisten**: jumlah ruang dalam = luas bangunan (cek `checkPlan()`); kavling = bangunan + carport + taman. Contoh: 9 + 9 + 9 + 6 + 3 = 36 m²; 36 + 30 + 6 = 72 m².
- **Luar**: `kit/Site.tsx` memberi jalan, trotoar, pagar rendah, dan rumah tetangga putih polos (konteks maket, tidak mencuri perhatian).

## 5. Cahaya dan suasana
- `DAY`: matahari putih hangat dari kiri depan, langit lembut, pantulan ruang (`RoomEnvironment`). Bayangan PCF lembut + AO palsu (gradasi di kaki dinding, bayangan kontak bulat di bawah perabot).
- `INTERIOR`: saat tur, pantulan dan langit dinaikkan supaya ruang terang seperti foto arsitek; plafon sedikit bercahaya.
- `GOLDEN`: tampak depan dan harga, matahari lebih rendah dan keemasan.
- Malam / seram tidak cocok untuk gaya ini. Untuk "sore", geser ke `GOLDEN` dan turunkan `sky`.

## 6. Kamera, transisi, caption
- Urutan baku: denah tegak dari atas (fov 35) -> miring naik ke potongan (elevasi 50-55°, jarak 22-23 m, fov 40) -> turun lewat dinding depan yang dipotong -> tur tinggi mata 1,6 m dengan **fov 80** (ruang 3 x 3 m terasa sempit kalau fov kecil) -> naik menembus plafon -> tampak depan fov 40 dari jalan.
- Jalur tur WAJIB lewat bukaan/pintu; daun pintu dibuka ke arah yang tidak menghalangi jalur. Belokan di tempat diberi kunci frame sendiri (lihat `CAM` di cerita).
- Tidak ada potong keras: semua satu jalur kamera. Plafon hanya terlihat dari bawah, jadi kamera boleh naik menembusnya.
- Caption: kartu putih di y 300 dengan kicker terakota. Label denah menempel ke ruang (proyeksi 3D). Pil nama ruang di potongan. Kartu ruang di bawah saat tur. Kartu harga di bawah tampak depan (bawah kartu di y 1480).

## 7. Kesalahan yang sering terjadi
- **Perabot menghalangi kamera** (kulkas tepat di depan kamera dapur). Letakkan perabot tinggi di pojok, render still tiap kunci tur.
- **Daun pintu di depan lensa**: pindah engsel (`hinge`) ke sisi yang jauh dari jalur.
- **Label denah keluar dari ruang sempit**: pakai `short` ("K. Mandi").
- **Pil potongan bertumpuk**: geser dengan `tag`.
- **Denah abu-abu**: material kertas dan tinta harus `toneMapped={false}`.
- **Interior kusam / terlalu putih**: atur `INTERIOR.env` 0,8-1,1.
- **Rumah terlalu besar di potongan**: jarak 22+ m untuk rumah 6 x 6 di layar tegak.
- **Luas tidak cocok**: hitung ulang poligon; jangan tulis angka luas manual di caption tanpa mengecek.
- **Harga/kontak nyata**: selalu fiktif, tanpa nomor telepon.

## 8. Peta file
| File | Isi |
|---|---|
| `kit/plan.ts` | tipe `Plan`, `Wall`, `Opening`, `Room`, `Furniture`; luas, format "9 m²", `checkPlan` |
| `kit/House.tsx` | rumah dari data: dinding tumbuh/naik, jendela, pintu, lantai, plafon, kertas denah, atap, `DimLine`, `LotLine`, `penAt` |
| `kit/Furniture.tsx` | 18 preset perabot + animasi muncul |
| `kit/Scene.tsx` | renderer, cahaya `DAY`/`INTERIOR`/`GOLDEN`, alas, langit, `CameraRig` |
| `kit/Site.tsx` | jalan, pagar, rumah tetangga |
| `kit/camera.ts` | jalur kamera Catmull-Rom per gerak, `orbitPos`, `toScreen` |
| `kit/Overlay.tsx` | caption, label denah, pil, kartu ruang, kartu harga, ikon, `PlanMini` |
| `kit/textures.ts`, `kit/palette.ts` | tekstur canvas, palet, font |
| `stories/rumah-asri.tsx` | contoh lengkap: data denah, waktu, kamera, teks, sampul |
