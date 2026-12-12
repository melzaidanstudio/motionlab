# Gaya 41 — Tutorial Layar

Ringkas: Rekaman layar yang disutradarai, tetapi semuanya digambar kode: laptop datar 2D di atas meja grafit bertitik, di dalamnya jendela aplikasi fiktif (abu terang + biru). Kamera zoom-dan-geser halus ke bagian yang dijelaskan, kursor bergerak di jalur melengkung lalu mengklik dengan riak lime, huruf terketik satu per satu, dan sorotan menggelapkan semua kecuali target. Dua dunia warna yang tegas: aplikasi = abu + biru, suara pengajar (lapisan tutorial) = lime di atas grafit.

Cocok untuk: cara pakai aplikasi/web buatan sendiri, langkah daftar/isi formulir, tips fitur tersembunyi, materi pelatihan kasir/CS, guru TIK (cara pakai spreadsheet fiktif). Tidak cocok: aplikasi nyata yang bisa dikenali (logo, tata letak), cerita bertokoh, topik tanpa langkah klik/ketik.

## Palet
- Meja / latar video `#15171B` dengan titik `rgba(255,255,255,.07)` r 2 px tiap 36 px + vinyet radial ke hitam α .55 di tepi
- Laptop: bezel `#0A0B0D` (tepi `#30343B`, radius 30), alas aluminium gradasi `#BFC4CB` → `#8D939B`, wallpaper desktop `#C7CFDA` / `#AEB9C8`
- **Lapisan tutorial saja**: lime `#C8F03C` (badge, sorotan, callout, riak klik, tuts aktif, kotak peta layar), lime dalam `#9FC71A`, teks di atas lime `#141A05`, teks putih `#F3F5F7`, teks lembut `#A3AAB5`, gelap sorotan `rgba(7,9,13,.68)`, titik REC `#FF4D4D`
- **Aplikasi saja**: latar `#F4F5F7`, sidebar `#F8F9FB`, kartu `#FFFFFF`, garis `#E1E5EB` / `#C9CFD8`, teks `#161A22` / `#5A6372` / `#97A0AD`, brand biru `#2F5BEA` (dalam `#2147C4`, lembut `#E7EDFD`), sukses `#169A54` / `#E1F4E9`, peringatan `#B7791F` / `#FDF1DC`
- Lime tidak pernah masuk ke dalam aplikasi; biru aplikasi tidak pernah dipakai di lapisan tutorial.

## Tipografi
- Lapisan tutorial: **Onest** 600-900. Judul langkah 60 px 800 (kata kerja: "Klik …", "Pilih …", "Ketik …"), sub 32 px 600 `#A3AAB5`, callout 34 px 800, toast 44/30 px.
- Di dalam aplikasi: **Inter** 400-800, 22-26 px dalam koordinat desktop (jadi 30-45 px setelah zoom). Huruf UI × zoom ≥ 30 px.
- Tuts keyboard, timecode REC, label bar langkah: **IBM Plex Mono** 500-600 (tuts 36 px, label langkah 25 px).
- Rupiah selalu "Rp129.500" (titik ribuan, tanpa spasi).

## Gerak & kamera
- Kamera = kunci `{at, x, y, s, dur}` dalam koordinat desktop: tiba di `at`, berangkat `dur` (16-36 frame = 0,5-1,2 dtk) sebelumnya, easing bezier (.62, 0, .28, 1), zoom dihitung di ruang log supaya terasa rata. Tidak ada potong keras, tidak ada orbit.
- Zoom 1,5-1,7 untuk tombol dan isian; 1,2 untuk tabel + total; 0,86 (seluruh jendela) hanya ±1 dtk di awal.
- Pola tiap langkah: zoom ke target → kursor bergerak → sorotan + callout → klik → hasil muncul → kamera mundur sedikit agar akibatnya terlihat.
- Kursor: panah putih bergaris `#111318` 1,5 px (Path2D `M3 2 L3 19.5 L7.6 15.4 L10.6 22 L13.6 20.7 L10.7 14.2 L17 14 Z`, skala 62 px) + lingkaran lime 88 px α .22, bayangan jatuh 0 4 6 px. Jalur kurva kuadrat dengan `bend` ±0,1-0,2, miring -6° saat bergerak, jitter tangan 1,6 px saat diam, mengecil 14 % saat menekan.
- Klik: dua cincin lime mengembang r 14 → 84 px dalam 0,6 dtk (cincin kedua telat 0,15 dtk, tebal 7 → 1 px) + titik lime 24 px; tombol naik (hover) sebelum klik dan mengecil + menggelap saat ditekan (sin 0→1→0 dalam 10 frame).
- Ketik: satu huruf tiap 4-6 frame, kursor teks berkedip, isian menyala biru saat fokus dan dapat centang hijau saat terisi. Setiap tuts muncul di baris `Keystrokes` (tuts terbaru lime, pop easeOutBack).
- Sorotan: seluruh layar laptop digelapkan `rgba(7,9,13,.68)` kecuali lubang bulat (pad 14, radius 18) di target; bingkai lime 5 px + cahaya 14 px α .18 berdenyut ±1,2 Hz.
- Callout: panah lime 7 px tergambar menuju target, lalu label lime 2-4 kata pop easeOutBack; tidak menutupi target, tidak terpotong tepi.
- Halaman berganti dengan geser + pudar (daftar keluar ke kiri, form masuk dari kanan, 0,4 dtk); modal naik dari bawah; kertas/modal pudar cepat supaya tidak ada bayangan ganda.

## Tempo & struktur
Durasi 35-55 dtk, ±12-14 beat 3-4 dtk:
- 0-2 dtk hook: layar sudah gelap, hasil akhir (dokumen jadi) terbang keluar dari laptop dengan garis laju, pertanyaan besar lime ("30 detik jadi?"). Caption narasi tampil di frame 0.
- Beat 2: pandangan penuh jendela (zoom 0,86) ±1 dtk lalu langsung zoom ke langkah 1.
- Beat 3-11: 3-5 langkah, tiap langkah 2 beat (zoom + kursor + sorotan; klik/ketik + hasil). Satu langkah = satu aksi.
- Beat 12-13: sukses: cap hijau "TERKIRIM"/"BERHASIL" di dokumen, toast putih centang hijau, semua segmen bar langkah penuh, kamera mundur pelan ke seluruh jendela.
- Angka (total, subtotal) melompat ke nilai benar dengan kilau + denyut; tidak pernah menggulung lewat nilai antara.

## Caption & teks layar
- Tata letak (y): REC + timecode 244 (dekoratif), bar langkah 284, kepala langkah (badge lime 100 px + judul 60 px + sub 32 px) 340-470, laptop `VIEW` x 40, y 500, 1000×820 (alas sampai ±1350), **caption 1390-1480**, tuts keyboard 1490-1540.
- Caption dari `transcript.json`: pil grafit `rgba(21,23,27,.94)` radius 22, garis `#30343B` 2 px, padding 18/32 px, tengah x 540, pusat y 1435. Teks Onest 800 50 px `#F3F5F7`, maks 26 huruf satu baris (dua baris hanya bila perlu, naik ke atas, tidak ke bawah 1480). Kata yang sedang diucapkan = blok lime `#C8F03C` di belakang kata, teks `#141A05`. Masuk 0,2 dtk naik 12 px. Sembunyikan di jeda > 0,6 dtk.
- Caption dan kursor tidak boleh menutupi target: kalau target ada di bawah jendela, geser kamera supaya target berada di atas y 1300.
- Peta layar (`Inset`): kartu kecil wallpaper radius 22 berisi seluruh jendela + kotak lime bagian yang sedang di-zoom, di pojok kanan atas laptop (x ≤ 920), hanya saat zoom ≥ 1,5. Toast sukses di tengah bawah layar laptop (y ±1180).
- Teks penting di x 70-920, y 240-1540.

## Suara
- Speko gaya **tenang** (pengajar sabar dan jelas); untuk tips singkat aplikasi boleh **ceria**. Satu kalimat per langkah, sebut kata kerja yang sama dengan judul langkah.
- Musik: beat lo-fi/elektronik ringan bersih, ±16 dB di bawah suara. SFX: klik mouse kecil tiap klik, ketik keyboard halus per huruf (dipadatkan), whoosh pendek di tiap gerak zoom, swoosh halaman, ding/chime sukses saat toast, pop kecil saat callout.

## Wajib
- Aplikasi, merek, orang, harga, dan logo FIKTIF; tombol jendela abu netral (bukan lampu merah-kuning-hijau).
- Semua target sebagai konstanta `Rect` (x, y, w, h) desktop; kursor, sorotan, callout, dan kamera memakai angka yang sama.
- Jendela sempit (konten ±820 px) supaya satu baris tabel muat di layar HP pada zoom 1,2.
- Kursor mendarat tepat di target saat klik; sesudah klik kursor pindah ke area kosong.
- Judul langkah selalu kata kerja dan cocok dengan kalimat narasi saat itu.
- Angka selalu benar di setiap frame (dicek dengan still).
- Uji 360 px: teks UI, judul langkah, dan caption tetap terbaca.

## Jangan
- Jangan lime di dalam aplikasi atau biru aplikasi di lapisan tutorial.
- Jangan tangkapan layar atau meniru aplikasi nyata (WhatsApp, Shopee, Excel, dll.).
- Jangan pan yang membuat nama barang/baris hilang; pakai zoom mundur yang memuat satu baris utuh.
- Jangan kursor diam menutupi dropdown atau teks yang sedang dibaca.
- Jangan inset yang mengulang hal yang sudah terlihat besar.
- Jangan pandangan penuh jendela lebih dari ±1 dtk (huruf terlalu kecil di HP).

## Membangun di motlab
- **2D canvas** (`template-2d.html`), tanpa three.js. Dunia desktop digambar dengan `ctx.save(); ctx.beginPath(); ctx.roundRect(VIEW…); ctx.clip(); ctx.translate/scale` dari kamera, jadi teks tetap tajam di zoom berapa pun. Lapisan tutorial digambar sesudahnya di koordinat kanvas lewat `project()`/`projectRect()`.
- Port dari `asli/kode/tutorial/kit/`:
  - `tokens.ts` → palet `C`, `VIEW`, zona (geser sesuai tata letak di atas). `motion.ts` → `ramp`, `visible`, `press`, `camAt`, `project`, `projectRect`, `cursorAt`, `typed`, `keysOf`, `rp`: fungsi murni, salin ke JS hampir apa adanya (ganti `interpolate`/`Easing` dengan clamp + bezier sendiri).
  - `ui.tsx` → fungsi gambar `Window` (bilah judul + logo fiktif + kotak cari), `Sidebar`/`NavItem`, `Field` (fokus biru, caret, centang), `Button` (hover/press), `Table`, `Dropdown`, `Chip` status Lunas/Belum, `Initials` (avatar inisial), `Paper` (dokumen/PDF), `Wallpaper`, `AppLogo`.
  - `overlay.tsx` → `Cursor`, `Click`, `Spotlight` (path evenodd: kotak penuh + lubang), `Callout`, `StepBadge`, `StepProgress`, `StepHeader`, `Keystrokes`, `Toast`. `Stage.tsx` → `Backdrop`, `RecBar`, `Laptop`, `ZoomTo`, `Inset`. `Icon.tsx` → ikon garis sebagai `Path2D`.
  - Pola cerita dari `stories/invoice.tsx`: tabel `T`, `CAM`, `CURSOR`, `CLICKS`, `PRESSES`, `STEPS`, tapi waktunya diambil dari `window.WAKTU` (kata kerja di narasi = saat klik).
- Font: unduh Onest (`wght@600..900`), Inter (`wght@400..800`), IBM Plex Mono (`wght@500;600`) dengan `C:/Users/Zai/MotionLab/.claude/skills/motlab/scripts/get_font.py` ke `C:/Users/Zai/MotionLab/assets/fonts/`; tunggu `document.fonts.load('800 60px "Onest"')`, `'500 24px "Inter"'`, `'600 36px "IBM Plex Mono"'` di `ready`.
- Performa: ringan. Pola titik meja dan vinyet digambar sekali ke canvas cadangan lalu `drawImage`; wallpaper dan bagian jendela yang statis boleh di-cache per halaman.

## Contoh frame
- `asli/contoh-1.jpg` — tiru: meja grafit gelap bertitik, baris "● REC 00:02:00" + "KasirKu · Tutorial" mono, empat segmen bar langkah (1 Buat, 2 Pelanggan, 3 Barang, 4 Kirim), badge lime berikon + judul putih tebal "Bikin invoice di KasirKu" + sub abu "4 langkah · ikuti kursornya", laptop datar dengan jendela aplikasi abu-putih (sidebar ikon, tabel invoice dengan chip Lunas hijau / Belum kuning, tombol biru "+ Invoice Baru"), kursor putih bercincin lime di kanan bawah.
