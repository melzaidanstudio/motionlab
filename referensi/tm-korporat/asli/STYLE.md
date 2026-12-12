# Gaya Profil Perusahaan (korporat)

## 1. Ciri gaya
Tampilan korporat modern yang bisa dipercaya: kertas abu dingin dengan garis kolom grid 6 kolom yang terlihat tipis,
tanda registrasi di sudut, dan semua blok masuk lewat geser + pudar yang rapi. Tanda khasnya adalah **satu bidang
warna merek (MorphBlock) yang berubah bentuk dari bagian ke bagian**: ubin potret, pita angka, garis waktu, garis
kartu aktif, kepala kartu lowongan, panel benefit, kartu kontak. Tim digambar sebagai potret ilustrasi semi-flat
(bukan foto), dengan bayangan lembut, beragam dan selalu berekspresi.
Beda dari gaya lain: bukan kotak kuning di atas navy dengan huruf bulat, bukan grid krem dengan merah vermilion;
satu warna merek saja + netral abu dingin, sans tegas dipasangkan serif italik halus.

## 2. Palet dan tipografi
Ganti semua di `kit/tokens.ts` (`BRAND`, `C`).

| Peran | Hex |
|---|---|
| Merek (`BRAND.color`) | #0B6B55 |
| Merek gelap (`deep`) | #06483A |
| Merek lembut (`soft`, latar ubin) | #DDEEE7 |
| Tint (kartu aktif) | #EEF6F2 |
| Kertas | #F3F4F2 |
| Kartu | #FFFFFF |
| Tinta / tinta 2 / tinta 3 | #111417 / #4E555C / #8E959B |
| Garis | #D7DBD8 |

Huruf: **Geist** (sans 500-800) untuk judul, angka, label, isi; **Spectral italik** (serif) untuk kata kunci di judul,
tahun, tanggal, kalimat penutup. Aturan: tiap judul punya tepat satu kata serif italik warna merek.
Label bagian: huruf kapital, spasi huruf 3-3,5 px, didahului kotak nomor "01".
Ukuran minimum di 1080 px: isi 33-34 px, label 26-30 px (terbaca di layar HP 360 px).

## 3. Tokoh (TeamPortrait)
- Potret sebatas dada, viewBox 300x340. Kepala elips + telinga + leher; bayangan lembut = elips warna `skinShade`
  di sisi kanan wajah (dipotong clipPath) + kilau radial di kiri atas. Badan dengan bayangan sisi kanan.
- Variasi: kulit (6 contoh), rambut `short | bun | curly | long | wavy | crop | hijab`, kerah `tee | shirt | blazer | turtle`,
  kacamata, janggut. Buat tim yang beragam (gender, kulit, kerudung, usia).
- Ekspresi `smile | talk | grin | focus | wow`; kedip otomatis; kepala bergoyang kecil; `nod` untuk angguk, `look` untuk arah pandang.
- Tangan: hanya SATU tangan yang boleh terangkat (`wave`, `raise`, `point`), selalu tangan kanan layar, lengan
  keluar dari bawah potongan. Lengan lain tidak digambar (tertutup badan). `type` = bahu bergoyang (tangan di balik laptop).
- Tokoh duduk/berdiri di balik meja (Office): badan dipotong tepi meja, tidak ada kaki.

## 4. Tempat
- Dalam ruangan: `Office` = jendela kota (gedung tint merek), lampu gantung bergoyang, papan ide dengan catatan
  tempel baru, tanaman, meja panjang, laptop dilihat dari belakang berlogo, cangkir beruap. Tambah ruang lain
  (ruang rapat, lobi) dengan pola sama: dinding #E6EAE7, bidang datar, satu aksen merek.
- Luar ruangan jarang dipakai; kalau perlu, fasad kantor datar dengan jendela grid dan papan nama `BrandMark`.

## 5. Cahaya dan suasana
Tidak ada cahaya dramatis: terang merata, siang. Kedalaman datang dari bayangan kartu (tipis, tajam + lembut jauh,
`SHADOW`) dan bayangan lembut di potret. Hangatnya dari ekspresi tokoh, bukan dari warna. Untuk suasana malam/acara,
ganti kertas ke #14181B dan kartu ke #1D2327, merek tetap.

## 6. Kamera, transisi, caption
- Tidak ada gerak kamera; yang bergerak adalah tata letak. Grid tergambar di 22 frame pertama.
- Pergantian bagian: konten lama naik + pudar (12 f), MorphBlock berubah bentuk (18-20 f, easing S), konten baru
  masuk 8 frame sebelum judul baru. Jangan ada layar kosong lebih dari 6 frame.
- Judul: kata per kata naik dari balik masker (`SectionTitle`). Angka menghitung naik lalu garis bawah tumbuh.
  Ikon tergambar guratan demi guratan. Centang: kotak terisi lalu centang tergambar.
- Teks penting di y 340-1500; kepala merek di y 236; strip kemajuan di y 1548. Tiap bagian 3-3,5 detik (rehook).

## 7. Kesalahan umum
- Judul terbungkus 2 baris lalu menabrak blok di bawahnya: pakai judul 3-4 kata pendek di 92 px.
- Teks putih (kepala JobCard, kontak) muncul sebelum MorphBlock sampai: kunci MorphBlock harus selesai sebelum teks pudar masuk.
- Tangan melambai menutupi wajah: ayunan `wave` dibias menjauhi wajah (6 ± 11 derajat).
- Kisi orang / konten terlalu bawah menabrak strip kemajuan: periksa batas y 1500.
- Layar setengah kosong saat transisi: masukkan konten baru lebih awal (s - 8).
- Kartu nilai tanpa tokoh terasa mati: tiap kartu punya potret kecil yang bereaksi saat kartu aktif.
- Memakai email/telepon sungguhan di contoh: pakai domain `.example`.

## 8. Peta file
| File | Isi |
|---|---|
| `kit/tokens.ts` | MEREK (warna, nama, bentuk logo), netral, grid 6 kolom (`colX`, `span`), zona |
| `kit/motion.ts` | `prog`, `slide` (masuk/keluar blok), `rectAt` (morph), `blink`, `idNum` |
| `kit/Brand.tsx` | `LogoShape` (kite/arch/stack), `BrandMark`, `Stage`, `MorphBlock`, `SectionTitle`, `Progress` |
| `kit/TeamPortrait.tsx` | `TeamPortrait`, tipe `Person`, tim contoh `TEAM` |
| `kit/Data.tsx` | `StatCounter`, `Timeline`, `PeopleGrid` |
| `kit/Cards.tsx` | `ValueCard`, `CheckBox`, `Checklist`, `PenCurve`, `JobCard`, `BenefitTile`, `ApplySteps`, `ContactCard` |
| `kit/Icons.tsx` | ikon garis yang tergambar (`Icon`, daftar `ICONS`) |
| `kit/Office.tsx` | ilustrasi ruang kerja dengan dua tokoh beraksi |
| `stories/nusaKreatif.tsx` | contoh lowongan 20 detik; tabel `MORPH` = jalur bidang merek |
