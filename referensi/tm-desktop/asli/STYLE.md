# STYLE — Desktop Jadul (KENARI 2000)

## Ciri gaya

Cerita yang terjadi di layar komputer tua. Penonton melihat monitor tabung; di dalamnya sistem operasi fiktif
KENARI 2000 lengkap dengan jendela berbevel, ikon piksel 16x16, kursor, dialog galat, chat, penjelajah folder, dan foto
beresolusi rendah. Rasa yang dikejar: "aku kenal layar ini" (warnet, komputer kantor, tahun 2000-an) tanpa meniru OS
sungguhan mana pun. Kamera adalah mata yang mendekat ke detail layar; ketegangan datang dari hal-hal kecil yang
bergerak sendiri (kursor, pesan, bilah muat).

## Palet (`kit/palette.ts`, objek `K`)

| Peran | Hex | Catatan |
|---|---|---|
| Permukaan jendela/tombol | `#C6C3B8` | abu-abu hangat (bukan abu-abu netral) |
| Bevel terang / dalam | `#FFFEF6` / `#E3E0D6` | kiri-atas |
| Bevel gelap / garis | `#858173` / `#1C1B17` | kanan-bawah |
| Judul aktif (gradasi) | `#0B4F55` -> `#2E9C8F` | biru-hijau tua, ciri KENARI |
| Judul tidak aktif | `#7F7C70` -> `#ADA99C` | |
| Wallpaper senja | `#2A1E45` / `#4A2F63` / `#7A4469` | tiga pita + dither papan catur |
| Kuning kenari (logo, tombol CTA) | `#F5C518` | |
| Merah galat / aksen kata | `#C8262B` | |
| Catatan kuning (teks besar) | `#FFF2B0` | tinta `#1C1B17` |
| Fosfor (label merek) | `#7CFF9B` | di atas `#0E120F` |
| Foto CCTV | `CCTV` 8 nada hijau kelabu | `kit/photo.tsx`; `WARM` untuk foto hangat |

Wallpaper lain: `Wallpaper c0 c1 c2` (contoh kantor hijau: `#16352F #21493F #2F5E4E`). Pertahankan judul jendela
biru-hijau dan bevel abu hangat supaya tetap terbaca sebagai KENARI.

## Tipografi

| Pemakaian | Huruf | Ukuran |
|---|---|---|
| Judul jendela, tombol, label ikon, dialog | Pixelify Sans 400/700 (`UI`) | 7,5-10 logis (22-30 px) |
| Chat, alamat folder, billing, cap waktu CCTV, label merek | VT323 (`MONO`) | 9,5-16 logis; label 44 px |
| Teks besar VO | Pixelify Sans 700 | 70 px (kata kejutan 96-120 px) |
| Kartu penutup | Pixelify Sans 700 | 23 / 19,5 / 10,5 logis (69 / 58 / 31 px) |

## Bentuk dan aturan

- Layar logis 360x640, U=3. Semua garis antarmuka 1 satuan logis; bevel dua lapis (luar + dalam).
- Bayangan jendela = kotak hitam keras bergeser 3 satuan, opasitas 0,35. Tidak ada blur, sudut membulat, atau gradasi
  selain judul jendela dan wallpaper berpita.
- Ikon = peta huruf 16x16 (`kit/bitmap.tsx`), garis luar hitam 1 piksel, maksimal 4 warna per ikon.
- Tombol judul KENARI: kecilkan (bar), besarkan (kotak), tutup (silang). Tombol Mulai berlabel "Kenari" + burung.
- Foto = fungsi kecerahan + dither Bayer 4x4 ke 8 nada; termuat baris demi baris dengan garis putih di batas muat.
- Kursor panah 12x19 / jam pasir, bergerak per piksel (dibulatkan). Klik = tombol turun 1 piksel + tanda kuning.

## Gerak dan kamera

- Antarmuka bergerak bertangga, bukan halus: jendela muncul lewat kotak garis 4 langkah; bilah muat bertambah per
  segmen; teks besar muncul per kata tanpa fade; kotak teks muncul dalam 3 frame.
- Kursor yang "hidup sendiri": jitter 1-2 satuan + lintasan ease. Kursor manusia: lurus, tanpa jitter.
- Kamera: dorong pelan ke jendela aktif (z 1,0-1,3), dorong cepat (20 frame) ke detail kejutan (z 1,7-2,4), tarik
  mundur untuk twist. Getar `jolt` hanya pada kejadian (galat, DING, kejutan).
- Glitch (sobekan horizontal + pecah RGB) sebagai tanda supranatural/rusak, maks 1 detik. Tabung mati (`off`):
  susut ke garis putih lalu titik, 16 frame. Nyala (`on`) untuk kartu berikutnya.

## Tekstur monitor (`kit/crt.tsx`, otomatis)

Garis pindai tiap 3 px (opasitas 0,32), pita terang bergulir, kedip kecerahan halus, vinyet, kilap kaca diagonal,
bloom fosfor (blur 7 px di-screen), bingkai plastik gelap bersudut 64 px.

## Larangan

- Meniru logo, nama, warna khas, bunyi, atau tata letak persis sistem operasi/aplikasi chat sungguhan.
- Asisten berbentuk klip kertas atau maskot OS sungguhan. Merek, warnet, orang, alamat surel nyata.
- Teks besar menumpuk (lebih dari satu Caption sekaligus) atau menutupi bukti yang sedang dibahas.
- Desktop diam lebih dari 1 detik. Glitch terus-menerus. `Math.random()`.
- Gambar dari luar (foto, PNG). Semua harus dari kode.

## Cocok

- Misteri/horor berbasis bukti digital: folder misterius, chat dari orang yang sudah tidak ada, foto CCTV, login aneh.
- Komedi kantor dan sekolah: PC melawan, pop-up konyol, salah kirim, bilah muat mundur, deadline.
- Nostalgia warnet/2000-an, cerita "found footage" layar, teaser game/aplikasi retro, plot twist berbasis tanggal/jam.

## Kurang cocok (jujur)

- Cerita yang butuh tokoh manusia beraksi di dunia nyata (kit tidak punya rig tokoh; orang hanya muncul lewat chat,
  nama, atau foto piksel kecil yang harus kamu tulis sebagai fungsi adegan).
- Pemandangan luas, aksi fisik, emosi wajah dekat. Data/grafik serius (bisa, tapi gaya ini terasa main-main/horor).
- Penonton yang tidak pernah memakai komputer lama mungkin kehilangan rasa nostalgianya (genre tetap terbaca).
- Huruf antarmuka kecil: shot tanpa zoom sulit dibaca di HP; andalkan teks besar + dorong kamera.

## Peta file

| File | Isi |
|---|---|
| `kit/palette.ts` | `K`, `UI`, `MONO`, `U`, `LW`, `LH`, `W`, `H` |
| `kit/bitmap.tsx` | `Bitmap`, `ICON` (folder, computer, trash, doc, image, chat, clock, error, warn, info, kenari, cursor, busy), `PIX` |
| `kit/os.tsx` | `Bevel`, `Btn`, `Window`, `clientOf`, `Dither`, `Wallpaper`, `DesktopIcon`, `Taskbar` |
| `kit/widgets.tsx` | `Dialog`, `Progress`, `Explorer`, `ChatWin`, `Field`, `typed`, `wrap` |
| `kit/photo.tsx` | `PixelPhoto`, `boothScene`, `CCTV`, `WARM`, `bayer`, `hash` |
| `kit/cursor.tsx` | `Cursor`, `cursorAt`, `isClick` |
| `kit/crt.tsx` | `Screen` (monitor + kamera + glitch + mati/nyala), `camAt`, `clampCam`, `toVideo`, `jolt`, `glitchPulse`, `FULL` |
| `kit/text.tsx` | `Caption`, `words`, `Brand`, `CtaCard` |
| `stories/bilik7.tsx` | cerita contoh + `Bilik7Sampul` |
| `stories/uji-kirim.tsx` | cerita uji komedi kantor |
