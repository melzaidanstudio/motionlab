# Gaya 52 — Poster Sinematik

Ringkas: Tiap beat adalah poster film fakta yang hidup. Langit gradasi dramatis memenuhi layar, satu benda langit raksasa (Bulan, Matahari, Bumi) jadi pahlawan, di depannya siluet berlapis (kota, candi, gunung, perahu, orang) dengan tepi cahaya tipis dari arah benda langit. Atmosfer menumpuk: sinar dewa, garis cahaya diagonal, kabut, debu cahaya, vinyet, grain film. Judul serif kapital raksasa bergradasi emas/krem dengan kilau menyapu. Kamera selalu mendorong pelan dengan paralaks; antar poster zoom-through. Tanpa wajah. Dibangun di canvas 2D.

Cocok untuk: sains "gimana kalau", fakta mengejutkan dengan satu angka kuat, hook sejarah (candi, monumen, peristiwa), teaser, pembuka mini dokumenter, akun tanpa wajah. Tidak cocok: dialog antar tokoh, komedi situasi, tutorial langkah demi langkah, data banyak angka, produk berfoto, cerita yang butuh ekspresi wajah.

## Palet
Langit selalu 6 titik gradasi (atas → cakrawala):
- Malam biasa: `#24104A` → `#4F2475` → `#A2468E` → `#E57390` → `#FFA86E` → `#FFD49A`. Malam pekat (twist): `#0B0420` → `#170A36` → `#36185A` → `#5E2A6C` → `#8A3E70` → `#A85C72`.
- Fajar (sejarah, harapan): `#1E1446` → `#3E2468` → `#8C4A86` → `#E2827C` → `#FFB774` → `#FFE0A6`.
- Bara (api, gunung api, Bumi purba): `#1A0620` → `#3A0E36` → `#7A2440` → `#C4482E` → `#F07A38` → `#FFB060`.
- Badai (laut gelap, ancaman): `#0E0A1E` → `#1C1636` → `#352A55` → `#4E3E6E` → `#6E5A86` → `#9A7EA0`.
- Emas judul (vertikal): `#FFF3CF` 0 % → `#F8D98E` 38 % → `#E3A94F` 62 % → `#F6D489` 82 % → `#B87B33` 100 %. Krem: `#FFFFFF` → `#FFF1E2` → `#F4D6C4`.
- Siluet: depan `#170C1D`, tengah `#2A1730`, jauh `#4A2A52`–`#5A3460` (makin jauh makin terang/ungu). Tepi cahaya `#FFC9B8` / `#FFD6B0` / `#FFC9A0`. Glow hangat `#FFB37A`. Latar dasar `#1A0D24`. Emas penanda (garis ukur, sambungan menyala) `#F8D98E`.

## Tipografi
- Judul poster: Cinzel 700, KAPITAL. Baris emas (kata kunci/angka) 110–190 px, spasi huruf 0,05 em; baris krem (pengantar) 60–80 px, spasi 0,12 em. Diperkecil otomatis agar muat lebar 1000 px. Maks 3 baris, maks ±14 huruf per baris emas. Bayangan ganda ungu gelap: (0, 3) blur 2 `rgba(60,10,50,.6)` + (0, 8) blur 22 `rgba(40,5,40,.65)`.
- Caption dan label: Montserrat 600 (merek 700, spasi huruf 0,42 em).

## Gerak & kamera
- Lapisan paralaks: langit k 0,3; garis cahaya 0,5; benda langit 0,6–0,7; latar jauh 0,85–0,9; aksi utama 1,0–1,1; latar depan 1,3–1,4. Tiap lapis: skala `1 + push·0,1·k` di sekitar titik (540, 1150) + geser `push·dy` (dy −6…14 px). `push` 0..1 sepanjang poster.
- Getar hanya saat hantaman (ombak, teras jatuh, balok mengunci): amplitudo 6–15 px, < 1 dtk.
- Hentakan judul: baris muncul di onset katanya di transcript, skala 1,14 → 1 dalam 12 frame, naik 18 px, spasi huruf menyempit 0,12 em → normal; kilau putih diagonal (105°, lebar ±12 %) menyapu dalam 54 frame.
- Transisi zoom-through: 5 frame maju (skala 1 → 1,28 + blur 7 px, easeInQuad) lalu poster baru 6 frame mundur (1,16 → 1, blur 6 → 0), kilat krem maks α .22. Judul ikut setengah skalanya. Tidak ada potong keras atau fade panjang ke hitam.
- Atmosfer: debu cahaya 80 butir melayang, garis cahaya diagonal panjang 700–1600 px, awan pita melintas Bulan, kabut di kaki bangunan, sinar dewa di belakang benda langit, cahaya hangat layar penuh mode `screen` untuk malam terang/fajar.

## Tempo & struktur
Video 35–60 dtk, beat 3–4 dtk (±12–14 beat) = ±10–14 poster, tiap poster satu kejadian besar + satu blok judul. Set yang sama (kota + Bulan, candi) dipakai ulang di beberapa poster dengan kamera dan kejadian berbeda.
- Poster 1 (0–2 dtk) hook pertanyaan dengan gerak besar di frame 0: benda langit sudah membesar, teras candi sudah jatuh, ombak sudah bergulung, kamera sudah mendorong. Judul hook dan caption sudah tampil utuh di frame 0. Bandingkan frame 0 dan frame 20: harus jelas beda.
- Pola: hook pertanyaan → akibat 1 → akibat 2 (puncak visual: air/api/runtuh) → twist fakta → bukti skala (penggaris, siluet orang, diagram) → penutup/CTA.
- Rehook tiap 3–4 dtk: poster baru, angka besar terhentak, getar, kilat.
- Penutup opsional: layar meredup, kotak obrolan yang diketik, pertanyaan + merek emas.
- Fakta: tiap angka/klaim didukung DUA sumber yang sepakat (dicatat di naskah). Kalau tidak ada, pakai kalimat kualitatif ("tanpa semen", "berabad-abad"). Dramatisasi visual boleh, angka korban/meter tanpa sumber tidak.

## Caption & teks layar
- Dua lapis teks: (1) judul poster = kata kunci saja, di atas, tepi atas blok y ±318 (rentang 300–700); (2) caption dari `transcript.json` lewat `scenes/caption.js`.
- Caption: Montserrat 600, 52–56 px, `#FFF8F0`, bayangan (0, 2) blur 4 `rgba(30,5,30,.85)` + glow 22 px `rgba(30,5,40,.75)`, di atas elips radial gelap `rgba(25,8,35,.62)` → transparan; 2–4 kata, kata masuk satu per satu (naik 14 px + blur 6 → 0 dalam 10 frame).
- Letak caption: pusat y ±1380, di area siluet/tanah gelap bawah. Jangan di atas cakram terang; jangan menutupi siluet tokoh.
- Judul emas tidak boleh di atas cakram terang: taruh Bulan/Matahari di bawah atau samping judul; bangunan tinggi jangan menembus baris judul.
- Label kecil (nama akun) Montserrat spasi lebar di y ±254 di atas judul.
- Zona aman: atas 180, bawah 1540, kiri 70, kanan 930.

## Suara
- Speko: **serius** (narator dokumenter, dalam, ada jeda dramatis sebelum angka); **tenang** untuk topik sejarah yang hangat.
- Musik: sinematik/trailer — drone rendah, pad orkestra, ±−20 dB di bawah suara; "braam" atau hit di tiap angka besar, riser sebelum puncak visual.
- SFX: whoosh di tiap zoom-through, boom rendah di hantaman, gemuruh air/api, dentum batu mengunci, kilau "shimmer" saat kilau judul menyapu.

## Wajib
- Frame 0 bergerak besar; setiap poster ada gerak di belakang judul.
- Kejadian merusak terbaca di layar HP: air bertepi buih putih tebal, gelombang bergulir ke kamera, cipratan, air menutupi benda yang dikenal, getar saat hantam; api oranye terang + glow + asap; runtuh = debu + getar.
- Siluet bertepi cahaya 2–3 px ke arah sumber cahaya, isi gelap rata, tanpa garis luar hitam.
- Siluet orang (150–300 px, tanpa wajah): satu orang, dua lengan, dua kaki menapak di garis tanah, beraksi (melangkah, menunjuk, takjub).
- Bukti skala tepat (penggaris sentimeter benar, garis emas berhenti tepat di angka).
- Semua poster ditutup debu, vinyet, grain yang sama.

## Jangan
- Jangan poster diam di 2 dtk pertama; jangan judul tanpa gerak di belakangnya.
- Jangan kejadian samar (air tipis, api titik kecil).
- Jangan kalimat panjang di judul; jangan lebih dari 3 baris; jangan teks di luar y 300–1450 (label dan sumber kecil boleh sampai y 1540, tidak lebih bawah).
- Jangan angka tanpa dua sumber.
- Jangan wajah detail, garis tepi kartun, warna neon jenuh, logo, atau landmark yang meniru foto/merek nyata (gambar generik).
- Jangan potong keras atau fade panjang ke hitam.

## Membangun di motlab
- Pakai **canvas 2D** (`templates/template-2d.html`). Gradasi langit `createLinearGradient` 6 titik; benda langit digambar di lingkaran r=100 lalu `scale(r/100)`.
- Judul emas: `fillText` dengan `createLinearGradient` vertikal setinggi huruf (5 titik emas di atas); kilau: gambar pita putih diagonal di kanvas cadangan teks dengan `source-atop`; bayangan ganda lewat `shadowBlur/shadowOffsetY` dua kali gambar. Spasi huruf lewat `ctx.letterSpacing`.
- Blur dan glow (aslinya filter b1/b2/b6/b18/b40): pakai `ctx.filter = 'blur(Npx)'` hanya pada kanvas cadangan halo/sinar yang dibuat sekali per poster, bukan tiap frame. Grain film: siapkan 6 kanvas grain berbiji, putar sesuai `floor(t·30) % 6`, overlay α .09.
- Port dari `asli/kode/poster/kit/`: `palette.ts` (`skyOf`, `SKY`, `GOLD`, `CREAM`, `P`), `frame.tsx` (`camT`, `shakeT`, `zoomThrough`, susunan `Frame`), `atmosphere.tsx` (`Stars`, `Streaks`, `Dust`, `CloudBands`), `celestial.tsx` (`Moon`, `Sun`, `Earth`, `GodRays`), `city.tsx` (`makeCity` jendela menyala deterministik + glow, `City`, `Monument`, `Plaza`), `kota.tsx` (`CityPoster` set lengkap), `water.tsx` (`Water`, `Flood`, `WaveWall`, `WaterSheet`, `Spray`, `wavyEdge`, `crestPts`), `landscape.tsx` (`Volcano`, `Embers`, `ForeRocks`, `Ridge`, `Mist`, `Sea`), `landmark.tsx` (`Candi` balok `stoneLit/stoneShade` sisi kanan lebih gelap, lis atas bercahaya; `Stupa`, `StoneBlock`, `DustPuff`), `figure.tsx` (`Siluet` + `POSE` berdiri/menunjuk/takjub/melangkah/rentang + `mixPose`), `props.tsx` (`Crane`, `Boat`, `Ruler`), `split.tsx` (`SplitScreen` SEKARANG vs KALAU), `text.tsx` (`Title`, `Caption`, `Billing`), `closing.tsx` (`ChatBox`, `CloseShade`, `Cta`).
- Cerita contoh: `stories/bulan-dekat.tsx` (8 poster) dan `stories/uji-candi.tsx` (3 poster). Satu fungsi gambar per poster menerima `t`; waktu potong poster dari `window.WAKTU`.
- Font: Cinzel (700) dan Montserrat (600, 700) dari Google Fonts lewat `get_font.py` ke `assets/fonts/`; tunggu `document.fonts.load` di `ready`.
- Performa: kota, langit, dan halo per poster digambar sekali ke kanvas cadangan; per frame hanya transform paralaks, debu, air/api, judul. Blur besar (18–40 px) jangan dihitung ulang tiap frame.

## Contoh frame
- `asli/contoh-1.jpg` — tiru: Bulan raksasa pucat di langit ungu-merah muda dengan garis cahaya diagonal, siluet kota ungu berjendela menyala di depannya, monumen tugu putih bertepi cahaya dengan titik api di puncak, taman gelap dengan lampu-lampu kecil di bawah, judul Cinzel emas "BULAN 2X / LEBIH DEKAT?" di atas, label kecil berspasi lebar di atas judul, grain dan vinyet ungu.
