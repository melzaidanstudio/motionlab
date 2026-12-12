# Gaya Cetak Biru (blueprint)

## 1. Ciri gaya
Semua terjadi di satu lembar gambar teknik berwarna biru Prusia yang berserat dan berlipat; benda digambar
dengan garis putih yang tergambar sendiri, lengkap dengan garis konstruksi, garis sumbu, ukuran berpanah,
potongan berarsir, tampak urai, callout bernomor, dan kotak judul. Kamera bergeser dan memperbesar antar
gambar di lembar yang sama, bukan berganti adegan. Bedanya dari gaya lain: tidak ada tokoh dan tidak ada
ruangan; "aktornya" adalah mekanisme yang bergerak di dalam gambar potongan, dan bahasanya bahasa
juru gambar (tampak, potongan, skala, catatan).

## 2. Palet dan tipografi
| Peran | Hex |
|---|---|
| Meja di luar lembar | `#061A30` |
| Kertas tengah / tepi | `#0F4274` / `#0A3260` |
| Garis utama | `#EEF6FF` |
| Sorotan (hal yang sedang dijelaskan) | `#8FE8FF` |
| Garis bantu (opasitas 0.25-0.7) | `#BFD9F2` |
| Pensil merah koreksi (salah/tertahan) | `#FF7E6B` |
| Latar label di atas arsiran | `#0E3D6B` |

Font Google: IBM Plex Mono (label gambar, angka ukuran, nomor catatan, huruf berjarak 0.06-0.16em) dan
Barlow Condensed 600-700 (teks catatan dan judul besar). Label gambar selalu HURUF BESAR.

## 3. "Tokoh" = benda dan mekanisme
- Bangun benda dari path sederhana di `kit/geom.ts` (`rect`, `rrect`, `circle`, `poly`, `spring`, `shackle`).
- Bagian padat diberi isian tipis (`C.fill`), garis tepi 3-4.5, detail 1.5-2.5.
- Bagian yang dipotong diarsir (`Hatch`); dua bagian bersebelahan diberi arah arsir berlawanan (`a` vs `b`),
  pin/poros/pegas TIDAK diarsir (aturan gambar teknik).
- Bagian di dalam benda lain digambar garis tersembunyi (`dash="12 9"`, warna `C.faint`).
- Gerak benda dihitung dari geometri, bukan disetel per frame: mis. tinggi pin = permukaan kunci di bawahnya
  (`keyProfile`). Dengan begitu tidak ada benda yang tembus satu sama lain.
- Benda yang "berakting" (sedang dijelaskan) berubah ke cyan; yang salah/tertahan diberi lingkaran pensil merah.

## 4. Tempat = lembar
- Satu `Sheet` besar (mis. 2300 x 3600) berisi 3-5 gambar, masing-masing ±1000 lebar di koordinat dunia,
  dengan judul tampak di bawahnya ("TAMPAK DEPAN", "POTONGAN A-A", "SKALA 2:1").
- Lipatan (`creases`) jatuh di sela antar gambar. Bingkai dobel dan huruf zona otomatis.
- Kotak judul (`TitleBlock`) dan catatan umum di pojok bawah, tergambar saat kamera mundur di akhir.
- Luar ruangan / benda besar (jembatan, mesin) sama saja: gambar tampak samping + detail diperbesar.

## 5. Cahaya dan suasana
Tidak ada cahaya adegan. Suasana diatur lewat warna garis: putih = netral, cyan = berhasil/sedang dibahas,
merah pensil = salah/bahaya. Pendar tipis otomatis di `Line` (`glow`). Untuk nuansa "malam/serius", kurangi
sorotan cyan; untuk "berhasil", nyalakan garis kunci dengan pendar lebar (lihat garis geser saat sejajar).

## 6. Kamera, transisi, caption
- Kamera: daftar kunci `{f, x, y, s}` lewat `camAt()`; easing S, napas kecil otomatis. Pindah antar gambar
  25-35 frame, tahan 60-100 frame. Akhiri dengan mundur ke seluruh lembar (s ≈ 0.45).
- Transisi = geser kamera + gambar baru tergambar saat kamera tiba. Tidak ada potong keras.
- Urutan gambar tiap tampak: garis konstruksi → garis sumbu → garis tepi → arsiran (sapuan) → benda kecil →
  label/callout → ukuran.
- Caption = kartu `Note` di layar (y 292 ke bawah, ±230 tinggi), label "CATATAN 0n · TAG", teks 1-2 baris
  64 px diketik ±3 huruf/frame. `[c:..]` cyan, `[r:..]` merah. Catatan bersambung tanpa celah.
  Subjek ditaruh di bawah kotak (`focus` = [540, 1150]).

## 7. Kesalahan umum
- Caption hilang di frame 0: mulai catatan pertama di `from: -8` supaya kotak sudah ada saat video mulai.
- Label keluar layar: pada skala 1 lebar layar = 1080 unit dunia; jaga callout dalam ±470 dari pusat kamera.
- Tepi lembar terlihat di awal: beri ruang lembar ±500 di atas gambar pertama.
- Garis putus-putus tidak bisa "tergambar"; ia memudar. Untuk garis putus panjang pakai `CLine` (memanjang).
- Lubang arsiran tumpang tindih: pakai `holes` (mask), jangan evenodd.
- Terlalu banyak teks kecil: di ponsel (360 px) label < 24 px tidak terbaca; yang penting harus di caption.
- Lebih dari ±3 proses still sekaligus bisa memberi frame putih; render still berurutan.

## 8. Peta file
- `kit/palette.ts` warna, ukuran, font.
- `kit/geom.ts` bentuk path (persegi, lingkaran, pegas, gagang U, busur).
- `kit/draw.tsx` `Line`, `Hatch`, `Txt`, `Dim`, `Callout`, `CLine`, `Guides`, `Arrow`, `ArcArrow`, `TitleBlock`, `Stamp`.
- `kit/Sheet.tsx` lembar, tekstur serat, lipatan, bingkai zona, kamera `camAt`.
- `kit/Note.tsx` kartu catatan (caption).
- `kit/anim.ts` `span`, `keys`, `pop` (lompatan pegas), `ramp`.
- `stories/gembok.tsx` contoh: 4 tampak + kotak judul, pola komponen per tampak `({ f }) => <g>`.
- `entry.tsx` komposisi `Contoh` (540 f) dan still `Sampul`.
