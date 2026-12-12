# Gaya 27 — Batik Gerak

Ringkas: Gambarnya sendiri dibuat seperti batik tulis. Setiap garis adalah bekas malam bermanik yang keluar dari canting dan tergambar pelan; bidang yang ditutup malam tetap pucat saat pewarna merembes di sekitarnya; warna dibangun lewat celupan (nila, soga); retak malam (remukan) jadi urat halus; isen-isen (cecek, garis) dibangkitkan kode; semua di atas kain katun yang beriak pelan. Perubahan gambar terjadi lewat proses batik itu sendiri: digores, dicelup, dilorod.

Cocok untuk: edukasi budaya dan wastra, proses kerajinan, makna motif, dongeng Nusantara, cerita sejarah lokal, brand lokal yang ingin terasa tradisional. Tidak cocok: teknologi modern, data angka, iklan harga, topik yang butuh tempo sangat cepat.

## Palet
- Mori (kain putih gading) `#F2E8D2`, bayang `#E3D5B8`, benang `#CDBB98`.
- Malam (lilin) `#E2BE6A`, gelap `#B88D3C`, kilap `#FFF1C9`. Garis sesudah dilorod: krem `#F4EAD3`.
- Soga: `#B5713F` `#8A4A22` `#5B3016` `#3B1E0D` (latar, bayangan teks).
- Nila: `#5878A6` `#2E4A7A` `#1C2E52` `#121E38` (celup pertama muda, kedua pekat).
- Kulit (keluarga soga) `#B26C3C`, lipatan `#83461F` `#5E2F12`, terang `#D29763`. Tembaga canting `#B8743A` `#E3A764` `#6E3D17`. Pensil pola `#5F5B57`.
- Tidak ada warna di luar celupan: semua warna harus bisa "dicelup".

## Tipografi
- Judul tahap: Alegreya SC 800, 104 px, tracking 3 px, krem `#F4EAD3`, bayangan `0 4px 0 #3B1E0D` + bayang lembut 18 px. Terasa seperti cap atau ukiran.
- Isi/penjelasan: Alegreya 500 (kata kunci 700 warna malam `#E2BE6A`), 52–56 px, tinggi baris 1,22, bayangan `0 3px 0 #3B1E0D`.
- Lencana nomor: lingkaran 104 px nila `#1C2E52`, tepi titik-titik krem 6 px, angka Alegreya SC 64 px.
- Teks minimal 44 px, lebar maks 960 px.

## Gerak & kamera
- Kamera hampir diam: zoom 0,99–1,05 berpusat di kain, easing sinus, napas pelan. Tidak ada orbit, tidak ada potong keras.
- Kain kerja di tengah: x 110, y 640, 860 × 780 px. Kain yang sama berlanjut dari awal sampai akhir; tahap berubah di atas kain itu.
- Garis canting = rantai manik: titik sampel tiap 3,2 px, jari-jari 2,3 px (garis 4,6 px) bergoyang ±16 % (dua sinus + acak ber-seed), sesekali gumpalan 1,35×, geser acak ±0,45 px. Garis tergambar mengikuti ujung canting.
- Tangan alat (`ToolHand`) ditaruh di ujung alat; ujung dihaluskan rata-rata berbobot 8 frame terakhir supaya meluncur. Alat bergoyang kecil (sudut + sinus). Masuk/keluar layar 14 frame.
- Celupan: garis depan pewarna tidak lurus (gelombang 13 px + 6 px + acak 7 px), naik/turun 1–1,5 dtk; noda nila belang dari tekstur derau. Bagian bermalam tetap pucat.
- Remukan: urat nila tipis 1,7 px muncul di dalam bidang malam setelah celup kedua.
- Lorod: malam luruh (warna malam memudar 1–1,5 dtk), garis berubah jadi krem, uap naik, gelembung di bak.
- Riak kain: amplitudo 5 px saat tenang, 9–12 px saat basah/ramai; lipatan cahaya lembut bergeser pelan. Kain basah lebih gelap (nila tua α .18).
- Bak celup (`Bath`) dilihat dari depan: cairan naik menutupi kain lalu turun. Bisa jadi sungai/laut: bidang warna + garis ombak krem bermanik.
- Pembuka boleh "diputar mundur": celupan surut dari kain jadi, memperlihatkan mori dan garis.

## Tempo & struktur
Durasi 35–60 dtk, ±2,2 kata/dtk, beat 3–4 dtk (45 dtk ≈ 12–13 beat). Tiap beat = satu perubahan di kain + satu penjelasan baru.
- 0–2 dtk hook: batik jadi yang celupannya surut mundur + pertanyaan di layar sejak frame 0 ("Kenapa garisnya putih?").
- Isi, urut sesuai proses: molani (pola pensil) → nyanting/nglowong (garis malam) → nembok (menutup bidang) → medel (celup nila, bisa dua kali) → remukan → nyoga (bila perlu) → nglorod (rebus, malam luruh). Tiap tahap 1–3 beat; beat kedua di tahap yang sama ganti penjelasan, bukan istilah.
- Untuk topik makna motif: kain yang sama diperbesar ke bagian motif, garis malam menelusuri bentuknya sambil narasi menjelaskan.
- Momen kunci ±2,5 dtk: lorod, garis krem "muncul" di atas nila. Jeda tenang ±1,5 dtk memandangi kain jadi.
- Penutup: fakta penutup (mis. Batik Indonesia di daftar UNESCO 2 Oktober 2009) + kalimat penutup dari data/brand.json.

## Caption & teks layar
- Caption = blok judul tahap di y 300–600 (di atas kain, tidak menutupi tangan yang memegang tepi atas kain di y ±640–760).
- Baris atas: lencana nomor + istilah tahap (dari naskah, mis. "NYANTING"), huruf muncul satu per satu seperti ditulis canting (tiap huruf 1,6 frame, naik 14 px), lalu garis bawah malam bermanik tergambar 560 px. Istilah tetap sepanjang tahap.
- Baris bawah = caption transkrip: frasa dari `transcript.json`, 3–8 kata, maks 2 baris, Alegreya 500 54 px krem; tiap kata muncul (α 0 → 1 dalam 6 frame) tepat saat kata itu mulai diucapkan; kata kunci bold warna malam (tandai `*kata` di naskah). Frasa baru mengganti frasa lama tanpa mengulang istilah.
- Frasa pertama dan istilah pembuka sudah tampil di frame 0. Keluar = larut 8 frame.
- Latar bawah kain (y 1450–1540) boleh untuk sumber kecil Alegreya 500 30 px krem α .7. Zona aman: atas 180, bawah 1540, kiri 70, kanan 930.

## Suara
- Speko gaya **tenang** (bercerita hangat, agak pelan, jelas menyebut istilah Jawa); gaya **serius** untuk bagian sejarah dan fakta.
- Musik: nuansa gamelan lembut (saron/bonang/gender sintetis, gong pelan di pergantian tahap) 70–85 BPM, ±18 dB di bawah suara.
- SFX: desis halus saat canting menggores (noise lembut, bukan per manik), "blub" rendah saat kain dicelup, gelembung + air mendidih pelan saat lorod, kain diangkat (whoosh lembut), tick lembut saat istilah baru tertulis, gong kecil di momen kunci.

## Wajib
- Proses urut: pola → malam → celup → lorod. Pewarna tidak boleh muncul di bagian yang malamnya belum selesai.
- Tangan selalu beraksi dan tepat di ujung alat; satu perajin = paling banyak dua tangan. Jari tebal (≥ 30 px sebelum skala) dan alat terlihat di antara ibu jari dan telunjuk.
- Caption di y 300–600, tidak menutupi tangan, lebar maks 960 px, minimal 44 px.
- Garis malam bermanik terlihat jelas; tidak ada garis tinta atau cat.
- Istilah benar: molani (pola), nyanting/nglowong (garis malam), nembok (menutup bidang), medel (celup nila), nyoga (celup soga), nglorod (rebus, malam luruh). Fakta lain dicek dua sumber.
- Motif yang digambar hanya *terinspirasi* parang/kawung; sebut nama motif daerah hanya bila faktanya sudah dicek.

## Jangan
- Jangan garis tinta, cat, gradien digital, lampu 3D, atau warna di luar celupan.
- Jangan potong keras atau ganti kain di tengah video.
- Jangan tangan "sumpit" (jari tipis), lengan dobel, atau alat yang melayang lepas dari tangan.
- Jangan riak yang membuat garis tegak bergerigi atau teks yang keluar layar.
- Jangan menjalankan `npm`, `remotion`, atau perintah apa pun dari `asli/`.

## Membangun di motlab
- **2D canvas** dari `templates/template-2d.html` (W 1080, H 1920, POSES 0). Semua dari `t`; acak dari seed.
- Port dari `asli/kode/batik/`:
  - `kit/palette.ts` → `MORI`, `MALAM`, `SOGA`, `NILA`, `KULIT`, `TEMBAGA`, `PENSIL`, `KREM`, dan `CLOTH = {x:110, y:640, w:860, h:780}`.
  - `kit/geom.ts` → `resample`, `bez`, `ellipse`, `beads` (garis canting) dan `beadD`. Ganti `beadD` dengan `Path2D` berisi `arc` per manik.
  - `kit/motif.ts` → `buildMotif` (pita miring berisi rantai S, baris bunga empat kelopak selang-seling tembokan/cecek, cecek sepanjang pita, jalur remukan; `period` 300, `line` 4,6), `waxSoFar`, `tipAt`, `pencilSoFar`, `pencilTip`. Bangun sekali di `ready`; simpan `Path2D` tiap goresan supaya goresan yang selesai tidak dihitung ulang.
  - `kit/Cloth.tsx` → lapisan kain digambar ke kanvas cadangan 860 × 780: mori + belang, pensil, celup 1 dan 2 (isi poligon pewarna, lalu buang bagian malam dengan `destination-out`), remukan (hanya di dalam malam dan di dalam celupan), malam tiga lapis (bayang `#B88D3C` α .35 geser (1,4, 2), kilap `#FFF1C9` α .7 geser (−0,9, −1,1), dasar α .72), basah, tenunan (pola 6 px), lipatan cahaya. Ganti `feTurbulence` dengan tekstur derau yang dibuat sekali.
  - Riak: gambar kanvas kain ke layar dalam pita mendatar 4 px, tiap pita digeser x = ripple·sin(y·0,012 + t·1,6), lalu pita tegak digeser y dengan cara sama (lewat kanvas cadangan kedua). Pakai gelombang frekuensi rendah dan geseran sub-piksel supaya tepi pita tidak terlihat bergerigi.
  - `kit/Hand.tsx` → `ToolHand` (pensil, canting, kayu; urutan lapis punggung tangan → jari menekuk → alat → ibu jari → telunjuk; kulit rata, tepi krem bermanik, lengan kebaya nila bercecek), `HoldHand` kiri+kanan menjepit tepi kain, `Steam`. `kit/motion.ts` → `smoothTip`, `slide`.
  - `kit/Bath.tsx` → bak nila/air. `kit/Backdrop.tsx` → latar soga dengan sulur bermanik samar dan pinggiran atas-bawah; statis, gambar sekali ke kanvas cadangan.
  - `kit/Title.tsx` → tampilan caption di `scenes/caption.js`. `stories/tahapBatik.tsx` → pola jadwal `T` dan `state(t)` (pencil, wax, flood1/2, waxTint, crackle, ripple, wet).
- Font: `get_font.py get "Alegreya SC" "wght@800"` dan `get "Alegreya" "ital,wght@0,500;0,700;1,500"`; tunggu `'800 104px "Alegreya SC"'` dan `'500 54px "Alegreya"'` di `ready`.
- Kinerja (GTX 1650): 2D sedang. Latar, tenunan, dan derau dibuat sekali; manik malam yang selesai di `Path2D` tersimpan; riak dengan pita (bukan filter SVG per frame). Jika render lambat, pita riak 6 px.

## Contoh frame
- `asli/contoh-1.jpg` — tiru: latar soga dengan pinggiran atas-bawah berisi pita lengkung krem bermanik dan sulur samar, judul Alegreya SC krem "MUNDUR DU..." sedang tertulis dengan garis bawah malam, kain dijepit dua tangan soga di sudut atas, celupan nila surut dari atas dengan tepi bergelombang, motif pita miring + bunga empat kelopak krem dengan remukan dan cecek.
