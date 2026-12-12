# Gaya 54 — Balapan Grafik

Ringkas: Grafik batang mendatar yang berpacu sepanjang waktu (bar chart race) dengan tampilan gelap premium. Tiap peserta satu bar berwarna jenuh; panjang bar mengikuti nilai, posisinya mengikuti peringkat; saat peringkat berubah bar MELUNCUR melewati bar lain, nilai berdetak di ujung bar, sumbu ikut melebar, dan angka periode raksasa transparan berganti di kanan bawah. Lapisan cerita: kalimat narasi besar yang katanya menyala, sorotan satu peserta (lainnya meredup), kamera mendorong ke momen penting, tanda "SALIP!", cap angka, latar memerah saat anjlok, pita linimasa dengan penanda peristiwa. Dibangun di canvas 2D.

Cocok untuk: perbandingan negara/provinsi/kota sepanjang waktu (ekonomi, penduduk, produksi, ekspor), peringkat merek/aplikasi/klub/atlet, statistik olahraga, survei atau penjualan per minggu/bulan, edukasi "dulu vs sekarang", kuis "tebak siapa nomor satu". Tidak cocok: data satu titik waktu, lebih dari ±10 peserta, cerita bertokoh, data yang urutannya hampir tidak berubah, data harian bergejolak (ratakan dulu).

## Palet
- Latar gradasi radial yang bergeser pelan: tengah `#0F1834` → tepi `#060A15`; pola titik halus, vinyet, butir film α .05.
- Teks utama `#F3F5FF`; teks kedua `#A9B3D8`; teks kecil (satuan, sumber, linimasa) `#6C77A3`; garis sumbu `rgba(150,170,255,.13)`.
- Sorotan `#FFD23F` (kata kunci, cincin, "SALIP!", kepala linimasa, CTA). Krisis `#FF4D5E`, latar memerah `#5A0F1E`. Naik `#38E08C`.
- Warna peserta berurutan, satu per peserta, tidak berganti sepanjang video: `#FF4B55` `#8C73FF` `#FF5FA2` `#4FA9FF` `#22C3A6` `#FFC93C` `#FF8A3D` `#9BE15D` `#5CE1E6` `#C084FC`.

## Tipografi
- Inter Tight 800–900: nama peserta, judul (40 px, spasi huruf 2), subjudul 600 28 px, kalimat narasi 68 px, tanda dan cap.
- Barlow Condensed 700–800: semua angka — nilai di ujung bar 48 px, sumbu 28 px, periode raksasa 230 px (α .17–.2, rata kanan di x 1030, y ±1275), linimasa 30 px.
- Angka gaya Indonesia: titik ribuan, koma desimal (1.396; 2,5). Satuan hanya di subjudul, bukan di tiap bar.

## Gerak & kamera
- Selalu ada yang bergerak: periode berjalan, nilai berdetak, latar bergeser, cincin berdenyut.
- Kecepatan waktu diatur kunci `[detik, periode]`: cepat di tahun tenang (±5 tahun/dtk), lambat (0,2–0,5 tahun/dtk) menjelang dan sesudah momen penting. Periode dihaluskan ±6 frame (bobot segitiga), peringkat ±9 frame, jadi bar meluncur ±0,6 dtk saat bertukar.
- Kamera hanya menggeser/memperbesar area grafik (dipotong ke y 580–1315); judul, caption, linimasa tidak ikut. Hook tanpa zoom; dorong 1,1–1,3 ke beat drama (ikuti bar dengan `q.y = cy` bar, kolom nama tetap terlihat: q.x ±470–500); getar 12–16 px hanya untuk anjlok.
- "SALIP!": pil kuning teks gelap, miring −4°, melompat dari ujung bar penyalip (easeOutBack 2,4 dalam 7 frame), naik dan memudar ±34 frame. Cap angka ("−56%", "NO. 2"): menghantam dari skala 2,4 ke 1 dalam 8 frame, miring 4–6°, lalu hilang (beri umur).
- Anjlok: bar peserta jadi merah, latar diberi tint merah, getar + kilat singkat.
- Masuk/keluar teks: naik 18 px + pudar 5–6 frame.

## Tempo & struktur
Video 35–60 dtk, beat 3–4 dtk (±12–14 beat). Satu grafik untuk seluruh video; variasi dari kecepatan waktu, sorotan, kamera, dan tanda.
- Beat 1 (0–2 dtk) hook: GRAFIK PENUH terbaca sejak frame 0, caption sudah tampil di frame 0, ada gerak. Pola terbaik: spoiler hasil akhir ±0,5 dtk ("Sekarang, 2024: X di sini.") lalu tanda "MUNDUR KE 1990" dan waktu diputar mundur ke periode awal.
- Momen besar pertama paling lambat di detik 4–5. Tahun tenang dilewati cepat.
- Satu momen = satu tanda. Duel bolak-balik dilewati cepat; lambatkan hanya di salip terakhir dan beri satu cap.
- Rehook tiap 3–4 dtk: salip, anjlok, cap angka, ganti sorotan, kamera dorong/mundur.
- Twist: peserta yang tidak disangka naik ke atas. Payoff: juara + pembanding ("2× nomor dua"). Penutup: kartu CTA gelap ≥ 3,5 dtk.
- **Data harus asli dan bersumber.** Tim riset menyiapkan angka per periode untuk 4–10 peserta dari sumber resmi (Bank Dunia, BPS, PBB, IMF, laporan resmi) beserta nama sumber, kode indikator, dan tanggal akses; angka kunci yang diucapkan dicek ke sumber KEDUA. Klaim yang dua sumber tidak sepakati tidak diucapkan. Tidak ada data karangan di video MotionLab.

## Caption & teks layar
- Caption dari `transcript.json` lewat `scenes/caption.js`: Inter Tight 900, 68 px, spasi huruf −0,5, putih `#F3F5FF` dengan garis gelap `#050814` 12 px di belakang huruf; maks 3 baris × ±24 huruf (tinggi baris 1,14); kata belum diucapkan α .22, menyala ke α 1 dalam 5 frame saat diucapkan; kata kunci (nama peserta yang disorot, angka) kuning `#FFD23F`.
- Letak: baris pertama di y ±380, di antara judul dan grafik; tidak pernah masuk area grafik (mulai y 580). Satu kalimat besar per layar.
- Judul + subjudul satuan di kiri atas (y ±220/264, x 60), pil merek/akun di kanan atas. Linimasa di y ±1365 (penanda peristiwa 26 px). Sumber data WAJIB tampil kecil (Inter Tight 600 26 px `#6C77A3`) di tengah bawah y ±1450.
- Zona aman: atas 180, bawah 1540, kiri 70, kanan 930 (nilai pemimpin boleh sampai x 1000 karena bagian grafik).

## Suara
- Speko: **semangat** (seperti komentator balapan, tapi jelas saat menyebut angka); **serius** untuk data krisis/bencana.
- Musik: elektronik bertenaga dengan pulsa stabil, ±−20 dB di bawah suara; naik intensitas menjelang salip besar.
- SFX: detak halus tiap pergantian periode, "wus" di setiap salip yang diceritakan (waktunya dari daftar momen salip), hantaman di cap angka, alarm rendah + dentum saat anjlok, "ding" untuk juara.

## Wajib
- Angka di layar dan di narasi sama dengan data; jangan mengucapkan angka tahun tertentu saat grafik di tahun lain ("sejak 1990" untuk perbandingan 1990→2024).
- Sumber data selalu tampil.
- Bar meluncur saat bertukar peringkat (tidak melompat).
- Lencana di ujung bar: lingkaran r 37 dengan cincin putih 3,5 px, bayangan gelap, kilau kaca; isi bendera disederhanakan (garis + 1–2 lambang), ikon 2–3 bentuk rata, atau inisial tebal.
- Cap dan sorotan berakhir sebelum beat berikutnya.
- Efek tetap di dalam layar saat kamera mendorong: "SALIP!" di `x = min(nilaiX + 60, 800)`, cap di tengah bar, teks panah di tengah grafik (x 450–650).

## Jangan
- Jangan data tanpa sumber, data karangan, atau klaim yang dua sumber tidak sepakati.
- Jangan berhenti (waktu lambat) tepat saat dua bar bertumpuk; lambat sebelum dan sesudah silang.
- Jangan "SALIP!" untuk setiap salip kecil; pilih yang diceritakan.
- Jangan lebih dari satu kalimat besar; jangan teks besar di luar y 300–1450.
- Jangan warna peserta yang mirip; jangan ganti warna di tengah video.
- Jangan kamera dorong yang memotong kolom nama atau nilai pemimpin (cek tiap zoom > 1,15).
- Jangan emoji, logo merek asli, angka acak.

## Membangun di motlab
- Pakai **canvas 2D** (`templates/template-2d.html`). Tidak ada filter berat; semua bentuk sederhana.
- Port dari `asli/kode/barrace/kit/`:
  - `race.ts` → `makeRace(data, kunci)` hampir apa adanya (murni JS): `period(f)`, `value(id, f)`, `order`, `rank` (peringkat pecahan berbobot segitiga), `max`, `events` (siapa menyalip siapa di frame berapa — dipakai untuk waktu "wus" dan tanda). Kunci waktu diambil dari waktu kata di `transcript.json` / `window.WAKTU`, jadi salip jatuh tepat di kata yang menyebutnya.
  - `chart.tsx` → `LAYOUT` (top 650, rowH 108, barH 78, 6 baris, nameX 246 rata kanan, x0 266, xMax 770, badgeR 37, gridTop 618; 4–5 peserta perbesar rowH/barH, 8–10 peserta rowH 76), `barGeometry` (posisi tiap bar untuk kamera dan efek), bar sudut 12 px dengan kilau gradasi atas-bawah dan glow warna sendiri saat disorot.
  - `badges.tsx` → `Badge`, `Flag` (IDN THA SGP PHL MYS VNM JPN IND CHN USA; negara lain dengan `Stripes` + bentuk dasar), `Icon`, `Initials`, `star`. `period.tsx` → `BigPeriod`, `Ticker`. `fx.tsx` → `camTo`/`camMix`/`CAM_REST`, `shake`, `Flash`, `pulse`, `OvertakeTag`, `Ring`, `Callout` (panah melengkung + kepala segitiga), `Stamp`, `Marker`, `Rewind`. `text.tsx` → `Header`, `Brand`, `Source`, `CtaCard`, `BigNumber`, gaya caption. `stage.tsx` → latar, vinyet, butir, tint merah. `format.ts` → `angka`, `ringkas`, `persen`.
  - Contoh: `stories/data-pdb-asean.ts` (pola dataset `{ start, series: [{ id, name, color, values }] }`, `null` = belum ada data) dan `stories/ekonomi-asean.tsx` (hook spoiler + putar mundur, sorotan, cap). Data cerita baru diisi tim riset, bukan disalin dari contoh.
- Font: Inter Tight (600, 800, 900) dan Barlow Condensed (700, 800) dari Google Fonts lewat `get_font.py` ke `assets/fonts/`; tunggu `document.fonts.load` di `ready`.
- Performa: sangat ringan untuk GTX 1650. `rank()` memanggil `order()` 19× per frame; cukup cepat untuk ≤ 10 peserta. Butir dan pola titik dibuat sekali.

## Contoh frame
- `asli/contoh-1.jpg` — tiru: latar biru malam, judul "EKONOMI ASIA TENGGARA" + subjudul satuan di kiri atas, pil merek di kanan atas, caption tiga baris "Tahun 1990, Vietnam paling buncit di antara enam negara ini." dengan kata kunci kuning, bar-bar meredup kecuali Vietnam yang disorot dengan bendera bulat, pil kuning "MUNDUR KE 1990" di tengah grafik, angka tahun raksasa transparan di kanan bawah, linimasa dengan penanda merah "Krisis 1998", sumber Bank Dunia kecil di bawah.
