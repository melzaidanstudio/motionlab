# Logo Reveal — rujukan gaya

## 1. Ciri gaya

Intro dan outro logo premium yang dibuat seluruhnya dari kode untuk logo apa pun: pembeli memberi path SVG,
nama merek, tagline, dan warna; kit menghidupkannya. Ada tiga resep yang tekniknya berbeda: garis bercahaya
(pena menelusuri garis lalu warna naik seperti cairan), kepingan menyatu (bentuk terbang di lintasan melengkung
lalu "klik"), dan timbul 3D (ExtrudeGeometry dari path SVG di studio dengan pantulan lantai), ditambah kartu penutup.
Bedanya dari gaya lain: tidak ada tokoh dan tidak ada cerita adegan; bintangnya satu logo, pusatnya selalu di titik
yang sama, dan setiap gerakan berakhir dengan logo yang diam dan terbaca.

## 2. Palet dan tipografi

Palet diambil dari `LogoSpec.colors` dan warna tiap keping. Contoh Kopi Teduh:
latar gelap `#160d09`, kertas `#f4e9d6`, tinta `#3b2116`, aksen karamel `#e2a25e`, teks terang `#f6ead6`,
studio 3D `#16191b`. Keping punya dua warna: `fill` (di latar terang) dan `fillDark` (versi negatif di latar gelap).
Aturan: latar tiap resep harus berbeda jelas (gelap hangat, kertas terang, studio arang, kertas + pita tinta),
supaya pergantian resep terasa. Aksen dipakai untuk pena, cincin, garis tagline, kilau; jangan untuk blok besar.

Huruf (`kit/fonts.ts`): Fraunces 600 untuk nama merek, Manrope 600-800 untuk tagline, label, kontak.
Minimum: nama 64 px, tagline 34 px, label 40 px pada kanvas 1080 (masih terbaca saat diperkecil ke 360 px).

## 3. "Tokoh" = logo

- Logo = daftar `LogoPart` di kotak desain 0..200 (y ke bawah). Tiap keping satu path tertutup.
  Keping dengan lubang (huruf O, cincin) boleh: tulis lingkaran dalam berlawanan arah di path yang sama.
- Urutan `parts` = urutan pena di resep garis. Urutan mendarat di resep kepingan = kebalikannya (bawah ke atas),
  bisa diganti dengan prop `order`.
- Path diukur di browser (`sampler()` di `kit/spec.ts`: panjang, titik di t, kotak batas). Semua posisi pena,
  pusat putar keping, dan sumber uap memakai ukuran ini, jadi logo apa pun langsung jalan.
- Bahan 3D per keping: `finish` = `metal` (logam emas/karamel), `gloss` (keramik mengilap), `satin` (cat setengah kilap).
- Logo yang tidak punya cangkir: kartu penutup pakai `steamFrom` = id keping lain, atau hapus uap (`steamFrom` ke id
  yang tidak ada akan memakai keping terakhir).

## 4. Tempat

- Garis: latar gelap radial (cahaya hangat di belakang logo), debu cahaya naik pelan, butiran film halus.
- Kepingan: kertas terang dengan lingkaran panggung lembut di belakang logo, bentuk geometri tipis melayang
  di pinggir (lingkaran, segitiga, kotak) yang terus berputar.
- Timbul 3D: studio arang, latar belakang bergradasi yang menyatu dengan lantai (tanpa garis cakrawala keras),
  lantai gelap memantulkan, kolam cahaya hangat di lantai, kerucut cahaya dari atas, debu emas.
- Kartu penutup: kertas terang, pita tinta + garis aksen di bawah.

## 5. Cahaya dan suasana

- Garis: semua cahaya berasal dari pena (halo + inti putih + bintang berputar + bunga api yang jatuh berat).
  Saat warna penuh, logo "mekar" (glow kabur sekali) dan cincin denyut keluar.
- Kepingan: cahaya rata siang hari; bayangan jatuh tiap keping makin jauh dan kabur saat keping masih "tinggi".
  Sesudah lengkap: satu sapuan cahaya diagonal, dipotong bentuk logo, lalu kilau bintang di ujung keping kedua.
- Timbul 3D: lampu kunci (titik + arah) dari kiri atas, dua rim (hangat kanan belakang, dingin kiri belakang),
  lingkungan softbox PMREM untuk pantulan logam, lampu sapuan yang lewat kiri ke kanan, rotasi lingkungan ikut
  bergeser. Kunci naik dari redup ke penuh dalam 40 frame.
- Logo gelap di latar gelap tidak boleh: pakai `fillDark` di resep gelap.

## 6. Kamera, transisi, teks

- Logo selalu di pusat yang sama (`layout()` di `kit/spec.ts`) untuk 9:16, 1:1, 16:9. Di 16:9 logo di kiri,
  nama di kanan rata kiri. Kamera 3D dihitung dari tata letak yang sama (`ppu`, `screenUp`), jadi logo 3D jatuh
  di tempat logo 2D; resep 3D memakai `lift` 0.12 supaya ada ruang pantulan.
- Tidak ada orbit: logo yang berputar (dari samping ke depan), kamera hanya mendorong pelan 12%.
- Transisi antar resep (`Iris` di `kit/Reel.tsx`): lingkaran membuka dari pusat logo, 16 frame, dengan cincin aksen
  bercahaya. Tidak ada potong keras.
- Nama merek: "glow" (huruf menyala dari kabur), "slide" (naik dari masker), "metal" (gradasi emas dengan sapuan).
  Tagline masuk 6 frame sesudah huruf terakhir, diapit dua garis aksen.
- Label resep (`StyleTag`) di y ≈ 300 pada 9:16, hanya untuk video pamer beberapa resep.
- Rehook: tiap 3-4 detik ada peristiwa baru (pena, kopi mengisi, keping klik, kilau, putaran 3D, sapuan, kartu).

## 7. Kesalahan yang sering terjadi

- Hook kosong di frame 0: pena harus sudah menggambar (progres awal 0.09), keping sudah terbang (`flight` > `firstLand`).
- Path tidak tertutup atau memakai stroke saja: extrude 3D gagal / isi kosong. Ubah garis jadi bentuk (outline stroke)
  di editor vektor dulu, simpan sebagai path `d`.
- Logo di luar kotak 0..200 atau tidak di tengah: geser/skala di editor vektor, atau ubah koordinat sebelum masuk spec.
- Pantulan 3D menimpa nama: naikkan `lift`, atau perkuat lantai (alpha dasar 0.72, kemiringan 0.03 di `floorAlpha`).
- Lantai 3D terlihat hitam pekat / garis cakrawala: lantai `toneMapped={false}`, latar belakang harus pudar ke `studio`.
- Logam terlihat cokelat gelap: naikkan `roughness` (0.3-0.4) atau `environmentIntensity`.
- Frame putih saat render still banyak sekaligus: render still berurutan (maks 3 proses), ulang yang kosong.
- Jangan meniru ikon aplikasi nyata di kartu penutup (ikon @ dan bola dunia di kit sengaja generik).

## 8. Peta file

```
kit/spec.ts       LogoSpec/LogoPart, layout() 9:16/1:1/16:9, sampler() pengukur path, ramp/lerp/easing
kit/fonts.ts      Fraunces + Manrope
kit/Wordmark.tsx  nama + tagline, mode glow / slide / metal
kit/LineDraw.tsx  RESEP 1 garis bercahaya (+ Grain), prop t (waktu), at (paksa frame untuk still)
kit/Assemble.tsx  RESEP 2 kepingan menyatu, prop order, t
kit/Emboss3D.tsx  RESEP 3 timbul 3D (SVGLoader + ExtrudeGeometry, studio, pantulan), prop t
kit/EndCard.tsx   kartu penutup (logo, tagline, sosial, situs, uap), prop steamFrom
kit/Reel.tsx      Iris (transisi) + StyleTag (label "Gaya 1/3") untuk video gabungan
stories/kopiTeduhLogo.ts  data logo contoh (path, warna, teks)
stories/kopiTeduh.tsx     video contoh 18 dtk + sampul
entry.tsx         Contoh, Sampul, Garis, Kepingan, Timbul, Penutup, GarisKotak (1:1), GarisLebar (16:9)
```
