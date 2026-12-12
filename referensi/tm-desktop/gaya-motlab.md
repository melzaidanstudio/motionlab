# Gaya 58 — Desktop Jadul

Ringkas: Seluruh layar adalah monitor tabung yang menampilkan sistem operasi fiktif **KENARI 2000** (logo burung kenari, tombol "Kenari", wallpaper senja ungu berdither, judul jendela biru-hijau). Cerita disampaikan oleh layar itu sendiri: kursor bergerak dan mengklik sendiri, jendela muncul bertangga, chat masuk, foto CCTV piksel termuat baris demi baris, dialog galat berjejer, lalu glitch dan tabung mati. Rasa yang dikejar: "aku kenal layar ini" (warnet, komputer kantor tahun 2000-an) tanpa meniru OS sungguhan mana pun.

Cocok untuk: misteri/horor berbasis bukti digital (folder misterius, chat dari orang yang sudah tidak ada, foto CCTV, login aneh), komedi kantor/sekolah (PC melawan, pop-up konyol, salah kirim, bilah muat mundur, deadline), nostalgia warnet, plot twist berbasis tanggal/jam, tutorial jadul. Tidak cocok: tokoh manusia beraksi di dunia nyata, pemandangan, aksi fisik, wajah close-up, data serius.

## Palet
- Antarmuka (abu hangat, bukan abu netral): permukaan `#C6C3B8`, bevel terang `#FFFEF6` / dalam `#E3E0D6`, bevel gelap dalam `#858173`, garis tergelap `#1C1B17`, isi kolom `#FFFEF6`
- Judul jendela aktif: gradien `#0B4F55` → `#2E9C8F`, teks `#FFFEF6`; tidak aktif `#7F7C70` → `#ADA99C`; sorotan pilihan `#0B4F55`
- Wallpaper senja: tiga pita `#2A1E45` / `#4A2F63` / `#7A4469` + dither papan catur di batas pita. Wallpaper kantor alternatif: `#16352F` / `#21493F` / `#2F5E4E`
- Aksen: kuning kenari `#F5C518` (gelap `#B98A0A`), merah galat/kata kunci `#C8262B`, hijau `#2E9C4F`, biru `#2457B8`, oranye `#E2731C`, tautan `#1D3FA8`
- Catatan kuning (caption) `#FFF2B0` tinta `#1C1B17`; versi gelap `#101410` dengan huruf fosfor
- Monitor: kaca `#0A0B0A`, bingkai plastik `#4A463F` → `#2B2925`; fosfor `#7CFF9B` di atas `#0E120F`
- Foto CCTV 8 nada: `#060907 #111813 #1D2A21 #314436 #516B55 #86A585 #C6E0BF #F1FFEC`; foto hangat (kamera saku): `#120B08 #2A1912 #4A2D1E #74472B #A26B3E #CC9A5E #EBCB93 #FFF3D6`

## Tipografi
- **Pixelify Sans** 400/700: judul jendela, tombol, label ikon, dialog (7,5-10 satuan logis = 22-30 px video) dan caption (700, 70 px; satu kata kejutan 96-120 px).
- **VT323**: chat, alamat folder, billing, cap waktu CCTV, terminal (9,5-16 logis), label akun 44 px.
- Teks penting di dalam jendela (chat, dialog bukti) minimal 16-19 logis, didorong kamera z 1,3-1,5 supaya ≥ 60 px di video.

## Gerak & kamera
- Desktop digambar di layar LOGIS 360×640 yang diperbesar U = 3 ke 1080×1920. Semua garis antarmuka 1 satuan logis, bevel dua lapis, koordinat dibulatkan ke piksel logis. Bayangan jendela = kotak hitam keras bergeser 3 satuan α .35. Tanpa blur, sudut membulat, atau gradasi selain judul jendela dan wallpaper.
- Ikon = peta piksel 16×16, garis luar hitam 1 piksel, maks 4 warna. Kursor panah 12×19 atau jam pasir.
- Antarmuka bergerak BERTANGGA, bukan halus: jendela muncul lewat kotak garis 4 langkah lalu utuh (8 frame); bilah muat bertambah per segmen; kotak teks muncul dalam 3 frame; kata muncul tanpa fade.
- Kursor "hidup sendiri": lintasan ber-easing + gemetar 1-2 satuan. Kursor manusia: lurus tanpa gemetar. Klik = tombol turun 1 piksel + tanda kuning memancar; klik harus mendarat di tombol.
- Dialog galat berjejer: dialog ke-i di (x + 7i, y + 8i), satu baru tiap 3 frame.
- Kamera `{x, y, z}` = titik logis di tengah layar; lebar terlihat 360/z, tinggi 640/z, dijepit agar tidak keluar layar. Dorong pelan ke jendela aktif (z 1,0-1,3), dorong cepat 20 frame ke detail kejutan (z 1,7-2,4), tarik mundur untuk twist; ikuti kursor dengan `lerp(pusat, kursor, 0,3)`.
- Getar `jolt` 12 frame, amplitudo 14 px menyusut, hanya pada kejadian (galat, pesan masuk, kejutan).
- Glitch (sobekan horizontal + pecah RGB) maks 1 dtk sebagai tanda supranatural/rusak; di frame 0 maks kekuatan .45. Tabung mati: susut vertikal ke garis (0-55 %), lalu ke titik (55-90 %), putih `#EFFFF4`, padam; total 16 frame. Tabung nyala = kebalikannya.
- Tekstur monitor selalu aktif: garis pindai tiap 3 px α .32, pita terang 260 px α .06 bergulir 7 px/frame, kedip kecerahan α .035 ± .025, vinyet (bening s.d. 55 %, α .38 di 86 %, α .85 di tepi), kilap kaca diagonal α .09, bloom fosfor (blur 7 px, `screen` α .55), bingkai plastik 16 px dengan sudut kaca r 64.
- Ada yang bergerak tiap 0,5-1 dtk. Bila tidak ada kejadian: kursor gemetar, angka status naik, kamera didorong pelan.

## Tempo & struktur
Durasi 35-60 dtk narasi (±70-120 kata), beat 3-4 dtk = ±12-14 beat. "Tokoh" adalah kursor, jendela, dan orang di balik chat. Satu desktop dipakai sepanjang video; variasi dari jendela, kamera, dan kejadian.
- 0-2 dtk HOOK: aksi di frame 0 (kursor sudah berlari, benda berkedip muncul, kamera dekat z ≥ 1,7) + kalimat pembuka sudah tampil penuh.
- Rehook tiap 3-4 dtk: pop-up baru, pesan masuk + jendela bergetar, folder muncul berkedip, bilah muat MUNDUR, foto termuat, dorong ke detail, glitch.
- Padatkan: jangan tampilkan proses lambat; unduhan cukup 1 dtk.
- Kejadian paling ramai (tembok galat, glitch penuh) disimpan untuk KLIMAKS di akhir, bukan di awal.
- Akhir: twist yang dibuktikan layar (dialog info, foto, balasan surel), lalu tabung mati, atau dialog penutup berisi kalimat penutup brand.

## Caption & teks layar
- Caption dari `transcript.json`, satu kelompok per frasa: maks 2 baris (3 bila perlu) × ±20 huruf.
- Tampilan "catatan kuning bersudut piksel": kotak `#FFF2B0`, garis `#1C1B17` 6 px, sudut ditakik 9 px, bayangan hitam keras bergeser (12, 12) α .55; Pixelify Sans 700 70 px tinta `#1C1B17`. Kotak muncul bertangga 3 frame (skala .7 → .9 → 1); tiap kata muncul tepat di waktu ucapnya tanpa fade (seperti mesin tik). Kata kunci merah `#C8262B`. Kalimat seram boleh versi gelap (`#101410`, huruf fosfor `#7CFF9B`).
- Hook dan frame 0: mode pratinjau, seluruh kalimat sudah tampil dengan kata yang belum diucapkan α .45, menebal penuh saat diucapkan.
- Posisi: pusat x 540, pusat y ±430 (atas layar); pindah ke y ±1250 bila jendela bukti ada di bagian atas. Tidak pernah menutupi bukti yang sedang dibahas (hitung posisi video jendela: `540 + (x - cam.x)·3z`, `960 + (y - cam.y)·3z`).
- Caption ikut terkena garis pindai dan bloom (digambar di atas desktop, sebelum lapisan CRT), tapi tidak ikut kamera.
- Nama akun (bila diisi di data/brand.json): label fosfor `> nama_akun_` (VT323 44 px, kursor berkedip tiap 10 frame) di kotak `#0E120F` bergaris `#7CFF9B` 3 px, pusat y ±1420.
- Zona aman studio: x 70-930, y 180-1540.

## Suara
- Speko gaya **serius** untuk horor/misteri (pelan, rendah, setengah berbisik di twist); **ceria** untuk komedi kantor.
- Musik: horor = dengung CRT rendah + pad gelap, ±22 dB di bawah suara, hening sesaat sebelum twist; komedi = chiptune ringan bertempo sedang.
- SFX pendek di kejadian: klik tetikus di tiap klik, bunyi galat pendek bernada rendah tiap dialog (variasikan pitch, bukan denting identik), notifikasi chat singkat + getar, gesekan hard disk saat folder terbaca, desis modem singkat saat bilah muat, derau statis saat glitch, "zap" tabung mati. Maks ±25 SFX.

## Wajib
- Setiap beat ada yang BERGERAK; desktop diam lebih dari 1 dtk = video mati.
- Teks penting di jendela terbaca di layar HP (≥ 60 px video); jendela penting muat di lebar terlihat 360/z.
- Info penting (jam, deadline) di jendela sendiri, bukan di taskbar (taskbar keluar bingkai saat zoom).
- Kursor digambar paling atas; klik mendarat di tombol yang ditekan.
- Logo, nama OS, warnet, orang, merek, alamat surel: fiktif.
- Glitch berat maks 1 dtk. Semua gerak dari `t`, deterministik.

## Jangan
- Jangan meniru logo, nama, warna khas, bunyi, atau tata letak persis OS/aplikasi chat sungguhan; jangan asisten klip kertas atau maskot OS nyata.
- Jangan lebih dari satu caption sekaligus, dan jangan menutupi bukti yang sedang dibahas.
- Jangan glitch terus-menerus; jangan gambar dari luar (foto, PNG), semua dari kode.
- Jangan menampilkan label "TypeMotion" atau kartu "Komen MAU" dari kode asli.

## Membangun di motlab
- **2D canvas** (`templates/template-2d.html`). Desktop digambar dengan `ctx.setTransform(3z, 0, 0, 3z, 540 - 3z·cam.x + jolt, 960 - 3z·cam.y)` sehingga satuan = piksel logis; garis 1 satuan digambar sebagai `fillRect` (bukan stroke) agar tajam kotak-kotak. Lalu caption (koordinat video), lalu lapisan CRT, lalu bingkai.
- Port dari `asli/kode/desktop/kit/`:
  - `palette.ts` → `K`, `U = 3`, `LW = 360`, `LH = 640`.
  - `bitmap.tsx` → `ICON` (folder, computer, trash, doc, image, chat, clock, error, warn, info, kenari, cursor, busy) sebagai peta huruf 16×16; render tiap ikon sekali ke kanvas kecil, gambar dengan `imageSmoothingEnabled = false`.
  - `os.tsx` → `Bevel` (dua lapis), `Btn`, `Window` (judul bergradien + tombol kecilkan/besarkan/tutup, pop bertangga), `Dither`, `Wallpaper` (3 pita), `DesktopIcon`, `Taskbar` (tombol "Kenari" + burung, jam).
  - `widgets.tsx` → `Dialog` (galat/peringatan/info), `Progress` (bersegmen), `Explorer` (daftar/thumbnail), `ChatWin` (pesan masuk, pesan sendiri diketik dulu di kolom bawah, "X sedang mengetik...", getar), `Field`, `typed`, `wrap`.
  - `photo.tsx` → `PixelPhoto`: fungsi adegan `(x, y) → kecerahan 0-7` di 96×72, dither Bayer 4×4 ke palet `CCTV`/`WARM`; hitung SEKALI ke `ImageData` kecil di `ready`, lalu tampilkan baris 0..rows dengan garis putih di batas muat. Contoh fungsi adegan: `boothScene` (dinding, sekat, meja, monitor, kursi).
  - `cursor.tsx` → `Cursor`, `cursorAt` (lintasan + jitter dari hash), `isClick`.
  - `crt.tsx` → `Screen` (urutan lapisan), `camAt`, `clampCam`, `toVideo`, `jolt`, `glitchPulse`, mati/nyala tabung. `text.tsx` → `Caption` (catatan kuning) ke `scenes/caption.js` versi gaya ini; `Brand` jadi label akun; `CtaCard` jadi dialog penutup berisi kalimat penutup brand.
  - Pola cerita: `stories/uji-kirim.tsx` (pendek, komedi kantor, wallpaper hijau), `stories/bilik7.tsx` (panjang: tiap beat satu shot, fungsi `plan(f)` memilih shot + kamera + glitch). Jangan menjalankan apa pun dari folder asli.
- Efek CRT di kanvas: garis pindai = pola kanvas 4×3 (baris bawah hitam) diulang α .32; bloom = salin frame ke kanvas 540×960, `ctx.filter = 'blur(3.5px)'`, gambar kembali diperbesar dengan `screen` α .55; glitch = potong layar jadi 8-14 pita horizontal (tinggi dan geser dari `hash(floor(frame/2))`), geser ±g·60 px, plus salinan merah digeser g·14 px dicampur `screen`.
- Huruf: `get_font.py get "Pixelify Sans" "wght@400;700"` dan `"VT323"`; tunggu keduanya di `window.ready`.
- Performa: ringan; satu-satunya bagian mahal adalah bloom, jadi kerjakan di setengah resolusi. Uji `?scale=0.5`.

## Contoh frame
- `asli/contoh-1.jpg` — tiru: monitor tabung berbingkai gelap bersudut membulat, wallpaper ungu senja dengan pita dan dither, logo burung kenari piksel besar yang pudar dan tulisan piksel "KENARI 2000", ikon folder kuning berlabel "BILIK_7", kursor panah putih di atas burung, catatan kuning bersudut piksel di atas "Kursor di bilik tujuh... bergerak sendiri." dengan "sendiri." merah dan kata yang belum diucapkan masih redup, garis pindai di seluruh layar. Label fosfor di tengah bawah berisi nama akun (atau dihapus).
