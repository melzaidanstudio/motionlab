# Gaya: Komik Halftone

## 1. Ciri gaya

Video adalah halaman komik cetak yang hidup: panel bertepi tinta tebal muncul satu per satu di atas kertas,
kamera berpindah dari panel ke panel lalu masuk ke dalamnya, dan halaman baru diletakkan di atas halaman lama.
Semua nada warna dibangun dari **titik raster sungguhan** (grid titik diputar, ukuran titik berubah untuk gelap-terang),
dengan lapisan warna yang sedikit bergeser dari garis tinta seperti salah cetak. Bedanya dengan gaya lain:
tidak ada gradasi halus, tidak ada cahaya 3D, tidak ada blur; cerita dibaca lewat panel, balon kata, kotak narasi,
dan efek bunyi tulisan tangan.

## 2. Palet dan tipografi

Hanya tinta cetak (lihat `kit/palette.ts`). Warna baru dibuat dengan titik di atas kertas atau di atas tinta lain.

| Nama | Hex | Dipakai untuk |
|---|---|---|
| kertas | `#F2E6CC` | dasar semua bidang, warna kulit = kertas + titik merah |
| tinta | `#16120E` | garis, rambut, bayangan titik |
| merah | `#D8392B` | ikat kepala, dasi, api, titik kulit, sinar splash |
| kuning | `#F3C21F` | celemek, meja, kotak narasi, isi efek bunyi |
| biru | `#2B66B0` | rompi, titik dinding, bayangan kain putih |
| putih | `#FFFBF0` | isi balon, kaus, piring |

- Efek bunyi: **Bangers** (OFL), huruf satu-satu dengan ukuran dan tinggi acak, isi kuning bertitik merah, tepi tinta, bayangan blok.
- Balon kata: **Comic Neue Bold** kapital. Kotak narasi: Comic Neue Bold Italic kapital.
- Ukuran huruf balon 40-58 satuan halaman (dengan kamera 1.1-1.9x jadi 45-100 px di layar).

## 3. Tokoh

- Dibangun dari bentuk `<Ink>`: isi rata + titik raster + garis tinta 5-7 px (garis kedua lebih tipis bergeser ke kanan-bawah = bobot tinta).
- Setengah badan saja. Badan bawah selalu tertutup meja, atau dipotong tegas oleh tepi panel. Jangan menggambar kaki melayang.
- Titik (0,0) = pangkal leher. Kepala ±y -40..-250, badan sampai +380. Kepala dan badan satu grup, jadi tidak lepas.
- Lengan bersendi (`kit/body.tsx`): bahu - siku - pergelangan, dihitung dengan `ik()` ke titik sasaran.
  Benda dipegang dengan `holdDir()`: benda digambar di bawah jari di koordinat tangan, jadi kepalan menutupi gagang.
- Tangan: `fist` (menggenggam), `point` (menunjuk), `open` (terbuka/kaget), `flat` (telapak menekan).
- Tiap tokoh punya dua lengan saja. Lengan belakang digambar di belakang badan, lengan depan di depan.
  Untuk tangan di atas meja: gambar `part="back"`, lalu meja, lalu `part="front"` (lengan depan saja).
- Ekspresi lewat alis tebal, mata, mulut: Juri `jijik | marah | curiga | kunyah | senyum | datar`,
  Koki `senyum | sabar | kaget | gugup | syok | haru`. Keringat, pipi menggembung, bahu naik (`shrug`) memperkuat akting.
- Animasi tokoh "on twos" (`stepped(frame, 2)`) supaya terasa digambar, kamera tetap halus.

## 4. Tempat

- Dalam ruangan: `Wall` (papan bertitik biru, makin rapat ke bawah), `Counter` (kuning bertitik merah, serat tinta),
  `Sign`, `KerupukTin`, `Lamp`, `Stove`, `Flames`. Tidak ada perspektif rumit; kedalaman dari tumpang-tindih.
- Luar ruangan: pakai `Wall` dengan nada biru lebih jarang sebagai langit, bidang kuning bertitik merah sebagai tanah,
  dan bangunan dari `rr()`/`poly()` dengan `T.shade()`.
- Panel ketegangan: `DarkBg` (hitam dengan titik biru memusat). Panel kejutan: `FocusLines` atau `Burst`.

## 5. Cahaya dan suasana

Cahaya tidak dihitung; nada dibuat dari ukuran titik.
- Siang/hangat: dinding nada 0.15-0.25, banyak kuning.
- Malam: `Wall` nada 0.5-0.7, tambah titik tinta (`T.shade(0.5)`) di semua bidang, lampu kuning polos.
- Seram/tegang: `DarkBg`, tokoh close-up, garis fokus.
- Kemenangan/kejutan: `Burst` merah-kuning berputar pelan, titik merah memusat.
- Arah bayangan default kiri-atas terang, kanan-bawah gelap (tone `lin` tanpa p0/p1).

## 6. Kamera, transisi, caption

- `Page` = halaman 1080x1920 dengan kamera (x, y, skala). Kamera tidak pernah keluar halaman (di-clamp), skala 1.0-1.9.
  Masuk ke panel aktif (1.5-1.9 untuk panel kecil) lalu mundur ke 1.1 saat panel berikutnya muncul.
- Gerak kamera ease in-out 14-18 frame. Getar singkat (`shakes`) hanya pada benturan (BRAK!).
- Panel muncul dengan geser + overshoot (`from="left|right|top|bottom|pop"`), 12 frame.
- Ganti halaman: `PageSlide` (halaman baru geser masuk dari kanan, miring sedikit, bayangan jatuh). Tidak ada potong keras.
- Narasi: `CaptionBox` kuning (atau putih untuk pertanyaan/rehook). Dialog: `Balloon` (oval, `shout` berduri, `whisper` putus-putus).
  Ekor balon menunjuk mulut, berhenti sebelum kepala. Balon boleh melewati tepi panel.
- Teks narasi dan balon berada di y 300-1500 layar. Hitung: `layar_y = (halaman_y - kamera_y) * s + 960`.

## 7. Kesalahan yang sering terjadi

| Masalah | Perbaikan |
|---|---|
| Titik raster membesar di close-up | Grup diperbesar harus `Scaled`, bukan `<g scale>`; raster lalu tetap ukuran cetak |
| Tangan "melayang" di depan benda | Benda lewat `holdDir()` (di bawah kepalan), sasaran tangan lewat `ik()` |
| Tangan di bawah meja hilang | Pisahkan `part="back"` dan `part="front"` di sekitar `Counter` |
| Balon menutupi wajah | Pusat balon di atas kepala; cek tepi bawah balon < puncak kepala |
| Kertas kosong besar di layar | Masukkan kamera ke panel aktif (skala lebih besar) atau munculkan panel berikutnya lebih cepat |
| Teks terpotong tepi layar | Pada skala s, layar hanya melihat 1080/s lebar halaman di sekitar kamera_x |
| Raster moire/berkedip | Jangan menganimasikan skala bentuk bertitik terus-menerus; sudut layar per tinta beda (`ANGLE`) |
| Bentuk bertitik dengan bbox salah | Path untuk `<Ink>` hanya M/L/C/Q/Z absolut (pakai helper `geom.ts`) |
| Karakter aneh "Ã" di teks | Simpan file UTF-8; pakai ASCII untuk pemisah (/) |

## 8. Peta file

| File | Isi | Dipakai ulang |
|---|---|---|
| `kit/palette.ts` | palet, huruf, salah cetak | ya |
| `kit/geom.ts` | ell, rr, rect, poly, blob, capsule, bboxOf, dir | ya |
| `kit/halftone.tsx` | `Ink`, `Dots`, `Line`, `Scaled`, nada `T`, `dotsPath` | ya, inti gaya |
| `kit/page.tsx` | `Page` + kamera, `PageSlide`, `Panel`, `FocusLines`, `SpeedLines`, `Burst`, `Paper` | ya |
| `kit/lettering.tsx` | `Balloon`, `CaptionBox`, `Sfx` | ya |
| `kit/body.tsx` | `Arm`, `Hand`, `ik`, `holdDir` | ya |
| `kit/characters.tsx` | `Juri` (kurus, kacamata, rompi), `Koki` (bulat, ikat kepala, celemek) | ya, atau tiru polanya untuk tokoh baru |
| `kit/props.tsx` | sendok, sutil, wajan, api, garam, buku catatan, pena, piala, pita, tas | ya |
| `kit/set.tsx` | dinding, papan nama, kaleng kerupuk, meja, lampu, kompor, uap, latar gelap | ya |
| `stories/juri-warung.tsx` | cerita contoh 20 detik, 4 halaman | contoh pola |
| `entry.tsx` | komposisi `Contoh` dan still `Sampul` | daftarkan cerita baru di sini |
