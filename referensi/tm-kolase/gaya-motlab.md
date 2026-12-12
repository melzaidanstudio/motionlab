# Gaya 28 — Kolase Zine

Ringkas: Video adalah zine fotokopi buatan tangan yang difoto dari atas meja: halaman kertas fotokopi di atas alas potong hijau, lalu potongan kertas sobek bertepi serat, selotip dan washi, staples, cap karet, huruf surat kaleng (ransom note) campur font, cetak risograf dua warna bertumpuk, dan coretan spidol ditempel satu per satu dengan hentakan kecil, bergerak "on twos" seperti stop-motion. Halaman berganti dengan cara **disobek**.

Cocok untuk: listicle dan tips ("5 tips hemat anak kos"), daftar langkah, ringkasan, kutipan, opini ringan, brand anak muda, kampanye komunitas. Tidak cocok: produk premium/mewah, data teknis presisi, topik duka atau sangat serius, konten anak balita.

## Palet
Jangan menambah warna di luar daftar ini.
- Alas potong `#2B5547`, garis kisi `#4D7D6C`, angka kisi `#9CC2B2`.
- Kertas fotokopi `#F3EFE4`, kertas kedua `#E2DDD0`, putih slip `#FFFDF7`, kraft `#C9A06E` / `#A87F4F`.
- Toner hitam `#1D1B1B` (spidol, huruf, bintik fotokopi).
- Tinta riso (selalu `multiply` + bintik): pink fluoresen `#FF4F9A`, biru `#2C6FD6`, kuning `#FFD23F`. Pink + biru = ungu, kuning + biru = hijau.
- Cap karet `#E0314B`. Kulit tokoh `#EDB892` / `#D59A70`, rambut `#2A2220`, paku keling `#D9B24C`.
- Selotip kertas `rgba(236,222,180,.86)`, washi pink belang 14 px, washi biru bertitik 26 px. Bayangan kertas `rgba(40,22,8,.42)`.

## Tipografi
- Judul surat kaleng: tiap huruf diberi font, kertas, warna, miring (±8°), dan ukuran (0,86–1,1×) acak dari seed. Font: Abril Fatface, Anton, Archivo Black, Shrikhand, Playfair Display 900, Bebas Neue, Rubik Mono One, Courier Prime 700. Ukuran 90–140 px, maks 10 huruf per baris. Kombinasi kertas/huruf: putih/toner, abu/toner, toner/putih, pink/toner, kuning/toner, biru/putih, kraft/toner, putih/pink, toner/kuning, putih/biru.
- Slip mesin ketik: Special Elite 42–50 px toner di potongan kertas putih.
- Catatan tangan: Permanent Marker 46–84 px (spidol), Gochi Hand untuk tulisan kecil (pulpen).
- Cap: Archivo Black dalam bingkai ganda, tinta belang, `multiply`.

## Gerak & kamera
- Semua gerak on twos: `tp = Math.floor(t·15)/15`. Benda tidak pernah fade: selalu ditempel atau digambar.
- Tempel ("slap"): pegas teredam (damping 11, stiffness 260, mass 0,7), skala 1,42 → 1, putar tambahan ±9° → 0, bayangan dari jauh (geser 19/36 px, blur 17 px) mengecil ke dekat (3/6 px, blur 3 px).
- Getar stop-motion tiap 2 frame: ±0,8 px untuk benda, ±0,7 px untuk huruf, putar ±0,5°.
- Huruf surat kaleng ditempel satu per satu, satu huruf tiap 2 frame. Slip ketik 30 huruf/dtk, spidol 16 huruf/dtk.
- Kamera bernapas on twos: skala 1,03 + 0,02·sin(f/70), geser x 6·sin(f/95), y 5·sin(f/120 + 1), putar 0,35°·sin(f/150), poros (540, 1000). Tidak ada orbit atau zoom besar.
- Sobek halaman (14 frame, easeIn): garis sobek dari (0,58·lebar, −30) ke (0,42·lebar, tinggi + 30), gerigi 22 px, tepi serat putih 22 px. Belahan kiri terlempar −900/+260 px, putar −28°; kanan +950/−180 px, putar +34°; bayangan membesar. Halaman berikut sudah menunggu di bawah.
- Tokoh gunting kertas setengah badan: dipotong di pinggang dengan tepi sobek. Bagian terpisah berbayangan (rambut belakang, telinga, kepala, poni bergerigi, badan piyama bergaris, kerah, saku, dua lengan), paku keling emas di bahu dan siku. Lengan IK dua ruas. Ekspresi spidol: ngantuk, kaget, bingung, minum, fokus (lidah keluar), senang, puas; kedip, lirik, miring kepala supaya tidak pernah diam.

## Tempo & struktur
Durasi 35–60 dtk, ±2,5 kata/dtk, beat 3–4 dtk (45 dtk ≈ 13 beat). Satu halaman zine per butir; satu halaman dipakai 2 beat (±7 dtk), sobekan di akhir tiap halaman.
- 0–2 dtk hook: aksi + pertanyaan, bukan judul diam (jam weker bergetar, tokoh menguap, huruf "PAGIMU BERAT?" tertempel) dan slip caption sudah ada di frame 0.
- Isi: 4–6 butir. Beat pertama halaman: angka besar sobek + judul surat kaleng (0–1 dtk) lalu aksi tokoh (1–3 dtk). Beat kedua: rehook (cap, catatan spidol, panah, stiker) dan aksi kedua tokoh.
- Satu momen kunci ±2,5 dtk (mis. tokoh berubah dari "ngantuk" ke "puas" dengan burst spidol dan cap). Satu jeda tenang ±1,5 dtk di halaman ringkas.
- Penutup: halaman ringkasan satu kalimat surat kaleng ("HAL KECIL, HARI RINGAN.") + kalimat penutup dari data/brand.json.

## Caption & teks layar
- Halaman 980 × 1770 berada di layar x 50–1030, y 75–1845 (titik halaman (x, y) ≈ layar (x + 50, y + 75)).
- Judul surat kaleng (kata kunci beat, dari naskah) di layar y 325–695. Ilustrasi dan tokoh di y 925–1575.
- Caption transkrip = slip mesin ketik: potongan kertas putih `#FFFDF7` sobek di kiri-kanan, lebar maks 860 px, ditempel washi pink di ujung kiri, miring −1° sampai 1°. Teks Special Elite 48 px toner; frasa dari `transcript.json` (2–6 kata, maks 2 baris × 28 huruf). Huruf diketik, tetapi tiap kata lengkap saat kata itu mulai diucapkan. Slip baru ditempel (slap) di atas slip lama, slip lama dicabut ke atas tiap 3 frasa.
- Letak slip: layar y 740–860, di antara judul dan kepala tokoh; kepala tokoh mulai y ±900, jadi slip tidak pernah menutupi wajah. Kalau slip 2 baris, tumbuh ke atas.
- Slip pertama sudah lengkap di frame 0. Catatan spidol hanya di sela kosong, tidak menutupi wajah. Zona aman: atas 180, bawah 1540, kiri 70, kanan 930.

## Suara
- Speko gaya **semangat** (santai, cepat, seperti teman sebaya); gaya **ceria** untuk tips ringan pagi hari.
- Musik: lo-fi/indie DIY beat 95–110 BPM dengan desis kaset tipis, ±16 dB di bawah suara.
- SFX: tap/pop kertas setiap benda ditempel (maks satu per ±0,4 dtk), sobek kertas (whoosh medium + kresek) di tiap sobekan halaman, thud cap karet, klik staples, tick mesin ketik per kata (bukan per huruf), gesek spidol lembut, dering weker di hook.

## Wajib
- Semua gerak on twos (tempel, gambar, sobek); benda tidak pernah fade.
- Hanya toner + pink, biru, kuning riso (+ kraft, kulit, merah cap). Tinta riso pakai `multiply`.
- Teks terbaca di layar 360 px: surat kaleng ≥ 90 px, slip ketik ≥ 42 px, catatan spidol ≥ 46 px.
- Teks layar di y 300–1500 dan tidak menutupi wajah tokoh.
- Hitung anggota tubuh: satu kepala, dua lengan; badan bawah ditutup benda atau berakhir di sobekan pinggang. Benda yang dipegang menempel di telapak; tangan di depan selimut/catatan digambar di lapis paling atas.
- Tokoh selalu beraksi (menguap, mengucek mata, minum, menulis, merentang tangan) dengan ekspresi yang cocok.
- Merek dan tokoh fiktif; tips umum tanpa klaim angka kesehatan.

## Jangan
- Jangan titik raster atau panel komik, cahaya 3D, gradien halus, atau warna di luar palet.
- Jangan gerak licin 30 fps, fade masuk/keluar, atau potong keras; ganti halaman = sobek.
- Jangan tekstur kertas terlalu kuat sampai huruf sulit dibaca.
- Jangan halaman kosong di tengah: isi dengan slip, catatan spidol, panah, bukan memperkecil judul.
- Jangan menggambar kaki tokoh.
- Jangan menjalankan `npm`, `remotion`, atau perintah apa pun dari `asli/`.

## Membangun di motlab
- **2D canvas** dari `templates/template-2d.html` (W 1080, H 1920); pakai waktu on twos `tp` untuk semua benda (kamera boleh dari `tp` juga). Bayangan kertas: `ctx.shadowColor/Blur/OffsetX/Y` dari nilai `lift`.
- Port dari `asli/kode/kolase/`:
  - `kit/palette.ts` → `C` dan daftar font surat kaleng. `kit/motion.ts` → `twos`, `rnd`, `rr`, `pick`, `jitter`, `step`, `slap` (pegas ditulis ulang dengan rumus pegas teredam dari `docs/TYPEMOTION.md`), `shake`.
  - `kit/geom.ts` → `tearLine` (sobekan: dua sinus + acak, amplop sinus), `cutLine`, `paperRect` (tepi sobek/gunting per sisi), `cutBlob`, `tornBlob` (amp 0,05–0,06), `ik2`, `boil`. Semua jadi `Path2D`.
  - `kit/paper.tsx` → `Place`, `Scrap` (kertas + tepi serat putih: gambar tepi tebal putih lalu kasarkan dengan tekstur derau sekali buat), `Tape`, `Staple`, `Stamp`, `Riso` (`globalCompositeOperation = 'multiply'` + bintik dari tekstur derau, geser salah daftar 2–4 px), `Desk`, `DeskClutter`, `Toner`, `PageSheet`.
  - `kit/letters.tsx` → `Ransom` (ubin huruf: kertas acak dengan sudut terpotong 0–7 %, huruf, bayangan), `Typed`, `Hand`, `Doodle` + `shapes` (bintang, panah, lingkaran), `Burst`.
  - `kit/figure.tsx` → `Figure`, `toLocal`. `kit/props.tsx` → `GlassG`, `AlarmClock`, `Bed`, `Headboard`, `Pillow`, `Sun`, `RisoBlobs`, `StickyNote`, `TableTop`, `PencilG`.
  - `kit/stack.tsx` → `Rip` (dua belahan di-clip `Path2D`, isi halaman digambar dua kali), `ripProgress`, `Camera`, `PageSlot`. `stories/pagi-ringan.tsx` → pola halaman dan urutan lapis saja.
- Font: unduh dengan `get_font.py get` Abril Fatface, Anton, Archivo Black, Shrikhand, Playfair Display (`wght@900`), Bebas Neue, Rubik Mono One, Courier Prime (`wght@700`), Special Elite, Permanent Marker, Gochi Hand; tunggu semuanya di `ready` (daftar `FONTS`, gagal kalau ada yang hilang).
- Kinerja (GTX 1650): 2D sedang. Gambar halaman yang sudah tertempel penuh ke kanvas cadangan per halaman (bangun ulang dari awal kalau `t` mundur), buat tekstur serat/riso/toner sekali, batasi `shadowBlur` ≤ 20 px.

## Contoh frame
- `asli/contoh-1.jpg` — tiru: halaman fotokopi krem di atas alas potong hijau, judul surat kaleng "PAGIMU BERAT?" dari ubin kertas warna-warni campur font, slip ketik "coba" dengan washi pink di kiri, tokoh guntingan kertas berpiyama biru bergaris dengan rambut berantakan dan ekspresi bingung di depan gumpalan riso pink + biru (irisan ungu), jam weker pink di kanan.
