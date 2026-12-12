# Tutorial Layar: rujukan gaya

## 1. Ciri gaya
Rekaman layar yang disutradarai: laptop datar 2D di atas meja grafit bertitik, di dalamnya jendela aplikasi fiktif yang digambar dengan kode (bukan tangkapan layar).
Kamera zoom-dan-geser halus ke bagian yang sedang dijelaskan, kursor bergerak di jalur melengkung lalu mengklik (riak lime), huruf terketik satu per satu, dan sorotan menggelapkan semua kecuali target.
Bedanya dari gaya lain: ini bukan demo HP 3D yang mengambang; ini layar desktop yang datar, jujur, dan bisa diikuti langkah demi langkah, dengan dua dunia warna yang tegas: aplikasi (abu terang + biru) dan suara pengajar (lime di atas grafit).

## 2. Palet dan tipografi
| Token | Hex | Pakai untuk |
|---|---|---|
| desk | #15171B | meja / latar video |
| marker | #C8F03C | HANYA lapisan tutorial: badge, sorotan, callout, riak klik, tuts aktif, peta layar |
| markerInk | #141A05 | teks di atas lime |
| text / textSoft | #F3F5F7 / #A3AAB5 | judul langkah / sub judul |
| appBg / surface | #F4F5F7 / #FFFFFF | latar & kartu aplikasi |
| ink / ink2 / ink3 | #161A22 / #5A6372 / #97A0AD | teks aplikasi |
| brand | #2F5BEA | warna aplikasi fiktif (tombol utama, fokus, sorot huruf) |
| ok / warn | #169A54 / #B7791F | status Lunas / Belum, centang |
| dim | rgba(7,9,13,0.68) | gelap sorotan |

- Lapisan tutorial: Onest 800-900 (`HEAD`). Judul langkah 60 px, sub 32 px, callout 34 px.
- Di dalam aplikasi: Inter (`UI`), 22-26 px di koordinat desktop (jadi 30-45 px setelah zoom).
- Tuts keyboard, timecode, bar langkah: IBM Plex Mono (`MONO`).
- Rupiah: `rp(129500)` → "Rp129.500".
- Lime tidak pernah masuk ke dalam aplikasi; biru aplikasi tidak pernah dipakai untuk lapisan tutorial.

## 3. "Tokoh"
Pemerannya kursor dan antarmuka. Semuanya selalu beraksi:
- `Cursor`: panah putih bergaris hitam + lingkaran lime samar. Bergerak lewat `cursorAt(keys)` (kurva kuadrat, easing pelan-cepat-pelan, sedikit miring saat bergerak, jitter tangan kecil saat diam). Menekan (mengecil) saat klik.
- `Click`: dua cincin lime mengembang + titik. Selalu di titik ujung kursor pada frame klik.
- Tombol (`Button`) punya hover (terangkat) sebelum klik dan press (mengecil, menggelap) saat klik.
- `Field` menyala biru saat fokus, kursor teks berkedip, centang hijau saat terisi.
- Ketik: `typed(text, at, every, f)`; tombol yang ditekan tampil di `Keystrokes` (tuts terbaru lime). Klik mouse juga tampil sebagai tuts "Klik".
- Sesudah klik, pindahkan kursor ke area kosong supaya tidak menutupi dropdown atau teks yang sedang dibaca.

## 4. Tempat
- Meja: `Backdrop` (grafit + titik + vinyet) dengan `RecBar` (titik merah REC + timecode) di atas.
- Laptop: `Laptop` membingkai `VIEW` (1000x860 di y 540) dengan bezel hitam dan alas aluminium.
- Dunia desktop di dalam `ZoomTo`: `Wallpaper` + `Window` (bilah judul dengan logo fiktif, kotak cari, tombol jendela abu netral) + `Sidebar` + halaman.
- Semua komponen UI diposisikan ABSOLUT dalam koordinat desktop (x, y, w, h). Simpan tiap target sebagai konstanta `Rect` supaya kursor, sorotan, callout, dan kamera memakai angka yang sama.
- Jendela sempit (konten ±820 px) supaya satu baris tabel muat di layar HP pada zoom 1,2.
- Jangan meniru aplikasi nyata: tanpa logo merek, tanpa tombol lampu lalu lintas berwarna, tanpa tata letak yang bisa dikenali.

## 5. Suasana
- Netral/instruksi: laptop terang, lapisan tutorial tenang.
- Fokus: `Spotlight` menggelapkan seluruh layar kecuali target, bingkai lime berdenyut.
- Hook: layar digelapkan, hasil akhir (dokumen jadi) terbang keluar dari layar dengan garis laju, pertanyaan besar lime.
- Sukses: cap hijau "TERKIRIM" di dokumen, `Toast` putih dengan centang hijau, semua segmen `StepProgress` penuh.

## 6. Kamera, transisi, caption
- Kamera = `camAt(CAM, f)` dengan kunci `{at, x, y, s, dur}`: tiba di `at`, bergerak `dur` frame sebelumnya, zoom di ruang log. Gerak 16-36 frame. Tidak ada potong keras, tidak ada orbit.
- Pola tiap langkah: zoom ke target → kursor bergerak → sorotan + callout → klik → hasil muncul → kamera mundur sedikit agar akibatnya terlihat.
- Zoom 1,5-1,7 untuk tombol dan isian, 1,2 untuk tabel + total, 0,86 hanya untuk pandangan awal (sedetik).
- `project(cam, titik)` / `projectRect` mengubah koordinat desktop ke kanvas; lapisan tutorial digambar di kanvas supaya ukurannya tetap.
- Halaman berganti dengan geser + pudar (daftar keluar ke kiri, form masuk dari kanan); modal naik dari bawah.
- "Caption" = `StepHeader` (badge nomor + judul kata kerja + sub penjelas) dan `StepProgress` (segmen langkah). Judul selalu kata kerja: "Klik …", "Pilih …", "Tambah …".
- `Inset` dengan `frame` = peta layar: seluruh jendela kecil + kotak lime bagian yang sedang di-zoom, supaya penonton HP tahu di mana posisinya.
- Zona: REC y 290, bar langkah y 330, judul y 404, laptop y 540-1400, tuts/peta/toast y 1462. Teks penting di y 300-1520.

## 7. Kesalahan yang sering terjadi
- Teks UI terlalu kecil di HP: zoom kurang. Cek still 360 px; huruf UI harus ≥ 30 px di kanvas (26 px × zoom 1,2).
- Angka total menggulung lewat nilai antara (Rp54.000): nilai yang salah terlihat saat dijeda. Biarkan angka melompat ke nilai benar, tandai dengan kilau + denyut.
- Kamera menggeser sampai nama barang hilang dari layar: pakai zoom mundur yang memuat satu baris utuh, bukan pan.
- Kursor diam menutupi dropdown atau teks: tambah kunci kursor ke area kosong sesudah klik.
- Callout menutupi target atau terpotong tepi kanvas: hitung posisi label (dx, dy) dari titik target yang diproyeksikan, cek di still.
- Dua hal yang sama tampil dua kali (inset memperbesar total yang sudah terlihat): inset harus menambah informasi.
- Kertas/modal setengah transparan saat masuk membuat bayangan ganda: pudar cepat (t × 4), gerak dari translate.
- Lebih dari 3 still diproses bersamaan bisa menghasilkan frame putih: render still berurutan.

## 8. Peta file
| File | Isi |
|---|---|
| `kit/tokens.ts` | font, palet `C`, `VIEW`, zona `Z`, tipe `Rect` |
| `kit/motion.ts` | `ramp`, `visible`, `press`, `camAt`/`project`/`projectRect` (kamera), `cursorAt` (jalur kursor), `typed`/`keysOf` (ketik), `rp` |
| `kit/Icon.tsx` | ikon garis buatan sendiri |
| `kit/ui.tsx` | `Window`, `Sidebar`, `Field`, `Button`, `Table`, `Dropdown`, `Chip`, `Initials`, `Paper`, `Caret`, `Wallpaper`, `AppLogo` |
| `kit/overlay.tsx` | `Cursor`, `Click`, `Spotlight`, `Callout`, `StepBadge`, `StepProgress`, `StepHeader`, `Keystrokes`, `Toast` |
| `kit/Stage.tsx` | `Backdrop`, `RecBar`, `Laptop`, `ZoomTo`, `Inset` (juga peta layar) |
| `stories/invoice.tsx` | contoh: invoice KasirKu 4 langkah (19 dtk) |
| `entry.tsx` | komposisi "Contoh" dan still "Sampul" |
