# Gaya: Kolase Zine

## 1. Ciri gaya

Video adalah zine fotokopi buatan tangan yang difoto dari atas meja: halaman kertas fotokopi tergeletak di alas potong
hijau, lalu potongan kertas sobek, selotip, cap karet, huruf surat kaleng, dan coretan spidol ditempel satu per satu
dengan hentakan kecil, bergerak "on twos" seperti stop-motion. Warna hanya toner hitam dan tiga tinta risograf
(pink fluoresen, biru, kuning) yang dicetak bertumpuk sehingga irisannya jadi ungu atau hijau.
Bedanya dengan gaya lain: tidak ada panel atau titik raster (komik), tidak ada cahaya 3D; kedalaman hanya dari
lapisan kertas dan bayangannya, teks adalah benda fisik yang ditempel, dan halaman berganti dengan **disobek**.

## 2. Palet dan tipografi

Lihat `kit/palette.ts`. Jangan menambah warna.

| Nama | Hex | Dipakai untuk |
|---|---|---|
| mat | `#2B5547` | alas potong di meja (latar) |
| paper | `#F3EFE4` | halaman fotokopi |
| paperGrey | `#E2DDD0` | kertas kedua, huruf potongan |
| kraft | `#C9A06E` / `#A87F4F` | meja, kepala ranjang, kardus |
| toner | `#1D1B1B` | garis spidol, huruf, partikel fotokopi |
| pink | `#FF4F9A` | tinta riso, kerah, catatan spidol |
| blue | `#2C6FD6` | tinta riso, piyama, air |
| yellow | `#FFD23F` | tinta riso, catatan tempel, matahari |
| stampRed | `#E0314B` | cap karet, bunyi |
| skin | `#EDB892` / `#D59A70` | kulit tokoh (kertas) |

- Judul: `Ransom` (surat kaleng). Tiap huruf dapat font, kertas, warna, miring, dan ukuran acak dari seed:
  Abril Fatface, Anton, Archivo Black, Shrikhand, Playfair Display 900, Bebas Neue, Rubik Mono One, Courier Prime.
  Ukuran 90-140 px; maksimal 10 huruf per baris.
- Slip mesin ketik: Special Elite 42-50 px di potongan kertas putih (`Typed`).
- Catatan tangan: Permanent Marker (spidol) 46-84 px, Gochi Hand (pulpen) untuk tulisan kecil (`Hand`).
- Cap: Archivo Black di bingkai ganda, tinta belang (`Stamp`).

## 3. Tokoh

- `kit/figure.tsx`: tokoh gunting kertas setengah badan, dipotong di pinggang dengan **tepi sobek** (guntingan majalah).
  Jangan menggambar kaki; badan bawah ditutup benda (ranjang, meja) atau berakhir di sobekan.
- Tiap bagian potongan sendiri dengan bayangan (`kz-shadow`): rambut belakang, telinga, kepala, poni bergerigi,
  sanggul, badan piyama bergaris spidol, kerah, saku, dua lengan. Paku keling emas di bahu dan siku.
- Lengan: IK dua ruas (`ik2`); berikan `target` = pergelangan dalam koordinat lokal. Pakai `toLocal(fig, titikHalaman)`.
- Memegang: `hold` digambar di bawah tangan, di koordinat telapak; `holdRot` memutar benda. Gelas: `GlassG`
  (air tetap datar dengan `tilt`), pensil: `PencilG` (ujung di +120).
- Tangan di depan benda (selimut, catatan): render tokoh dua kali, `part="body"` di belakang benda dan `part="arms"` di depan.
- Ekspresi spidol: `ngantuk` (menguap, mata sayu), `kaget`, `bingung`, `minum`, `fokus` (lidah keluar), `senang`, `puas`.
  `messy` = rambut baru bangun. `blink`, `look`, `tilt` supaya tokoh tidak pernah diam.

## 4. Tempat

- Selalu: `Desk` (alas potong bergaris kisi + angka) + `DeskClutter` (sisa kertas, pensil) + `PageSheet` (halaman).
- Dalam ruangan dibangun dari potongan di halaman, bukan ruangan: `Headboard` + `Bed` (selimut `messy` 1->0) + `Pillow`,
  `TableTop` + `StickyNote`, `AlarmClock`. Latar ilustrasi: `RisoBlobs` dua warna bertumpuk.
- Luar ruangan: `Sun` (riso kuning + cincin pink salah daftar), langit = `Scrap` biru sobek lebar, tanah = `Scrap` kraft,
  pohon/rumah = beberapa `Scrap` kecil bertumpuk. Tetap datar, kedalaman dari tumpukan.

## 5. Cahaya dan suasana

Tidak ada cahaya; suasana dari warna kertas dan tinta.
- Pagi/hangat: banyak kuning dan pink, `Sun`, kertas `paper`.
- Malam: halaman `paperGrey`, `RisoBlobs` biru + toner, bintang dari `Doodle shapes.star`.
- Seram/tegang: huruf surat kaleng hitam-putih saja, toner lebih rapat (opacity `Toner` naik), coretan merah.
- Gembira: `Burst` garis spidol, cap, bintang kuning.

## 6. Kamera, transisi, caption

- Kamera `Camera`: napas kecil (skala 1.01-1.05, geser <8 px), on twos. Tidak ada orbit atau zoom besar.
- Transisi: `Rip` (halaman lama disobek dua dan terlempar, halaman berikut sudah menunggu di bawahnya), 14 frame.
  Tidak ada potong keras.
- Semua benda masuk dengan `Place at=...` (tempel + pantul + bayangan mengecil), getar stop-motion `jit`.
- Teks layar di y 300-1500 layar. Halaman berada di layar x 50-1030, y 75-1845, jadi titik halaman (x, y) ~ layar (x+50, y+75).
  Judul halaman di y halaman 250-620, ilustrasi 850-1500, catatan spidol di sela kosong, tidak menutupi wajah.
- Rehook tiap 3-4 detik: huruf baru, cap, slip mesin ketik, coretan panah, atau sobekan halaman.

## 7. Kesalahan yang sering terjadi

- Tekstur kertas terlalu kuat (bergaris atau seperti loreng): kecilkan alpha di `kz-tex`. Huruf harus tetap terbaca di HP.
- Terlalu halus: lupa `twos()`/`step()`, gerak jadi licin seperti vektor. Semua gerak benda dihitung on twos.
- Benda muncul dengan fade: salah gaya. Benda selalu ditempel (`slap`) atau digambar (`Doodle`, `Hand`).
- Tangan tertutup selimut/catatan: pakai `part="body"` + `part="arms"`.
- Tangan tidak memegang: `hold` harus di dalam `ArmSpec`, bukan benda terpisah yang kebetulan berdekatan.
- Halaman kosong di tengah: isi celah dengan slip ketik, catatan spidol, atau panah, bukan memperkecil judul.
- Ransom terlalu panjang satu baris: pecah manual, maksimal ~10 huruf pada ukuran 100.
- Gumpalan riso terlalu berduri: amp `tornBlob` 0.05-0.06.
- Lebih dari ~3 proses still sekaligus bisa menghasilkan frame putih: render berurutan.

## 8. Peta file

- `kit/palette.ts` warna dan font.
- `kit/motion.ts` `twos`, `step`, `slap`, `jitter`, `shake`, `rnd`.
- `kit/geom.ts` sobekan (`tearLine`, `paperRect`, `tornBlob`), guntingan (`cutBlob`), kurva, `ik2`, `boil`.
- `kit/paper.tsx` `KolaseDefs` (wajib sekali di akar), `Place`, `Scrap`, `Tape`, `Staple`, `Stamp`, `Riso`, `Desk`,
  `DeskClutter`, `Pencil`, `Toner`, `PageSheet`.
- `kit/letters.tsx` `Ransom`, `Typed`, `Hand`, `Doodle` + `shapes`, `Burst`.
- `kit/figure.tsx` `Figure`, `toLocal`.
- `kit/props.tsx` `GlassG`, `AlarmClock`, `Bed`, `Headboard`, `Pillow`, `Sun`, `RisoBlobs`, `StickyNote`, `TableTop`, `PencilG`.
- `kit/stack.tsx` `Rip`, `ripProgress`, `Camera`, `PageSlot`.
- `stories/pagi-ringan.tsx` contoh listicle 5 halaman; `entry.tsx` komposisi "Contoh" dan "Sampul".
