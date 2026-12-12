# Gaya 32 — Sketsa Pensil

Ringkas: Gambar grafit di kertas sketsa putih gading yang terasa hidup: garis pensil sedikit goyah dan digambar ulang tiap 2 frame (boil), gelap-terang dibangun dari arsiran dan arsiran silang yang dijepit ke bentuk, bayangan lembut dari usapan jari, titik paling terang dibuat penghapus. Garis bantu konstruksi dan garis lama setengah terhapus sengaja terlihat. Tanpa warna sama sekali; malam dan rasa takut murni dari kepadatan grafit.

Cocok untuk: horor pelan, misteri, cerita seram pendek, kenangan, kisah "pengalaman nyata", cerita bertokoh satu anak/orang di satu tempat. Tidak cocok: promo produk berwarna, data/angka padat, topik ceria yang butuh warna brand.

## Palet
- Kertas `#ECE7DC`, tepi kertas `#E2DCCF` (gradien radial dari tengah ±45 % tinggi: `#F4F0E8` → `#ECE7DC` 70 % → `#E2DCCF` 100 %).
- Kertas terhapus / sorot / halo caption `#F4F0E8`.
- Grafit `#2A2A30` (satu-satunya tinta, beda opasitas saja); grafit lunak `#4A4A52` (jarang).
- Jari pucat makhluk seram `#E8E5DE` (abu-putih, bukan putih kertas).
- Tidak ada warna lain, tidak ada lapisan hitam, tidak ada overlay gelap/opacity layar.

## Tipografi
- Caption: **Nanum Pen Script** 400, 92-110 px (kata pendek tunggal seperti "Kosong." boleh 130 px), warna grafit `#2A2A30` + kontur tipis 1,4 px warna sama, tinggi baris 1,02 × ukuran, rata tengah, miring -0,8° ± 0,5° yang ikut boil.
- Kata bunyi (TOK, krek, tok-tok): Nanum Pen Script 110-150 px, kontur 3 px, `letterSpacing` 6 px, miring -10° sampai +8°, halo hapusan `#F4F0E8` (bayangan blur 14/24/36 px).
- Catatan kecil / coretan di kertas (jarang): **Reenie Beanie** 400, 48-60 px, grafit α .7.
- Angka jam digital = tujuh segmen digambar pensil (`Clock`), bukan font.

## Gerak & kamera
- Kamera = dorong atau geser kecil ber-easing per shot (easeInOutCubic): skala 1,00 → 1,04-1,14, geser x/y maks ±150 px. Tanpa orbit, tanpa whip pan, tanpa potong keras.
- **Kertas dan gigi kertas tidak ikut kamera**: kertas diam, gambarnya yang bergerak.
- Boil: garis, wajah, tangan, caption, kata bunyi digambar ulang on twos (`boilKey = floor(frame/2) % 3`, siklus 3 gambar). Bidang arsiran besar (latar malam) tidak ikut boil.
- Semua gerak tokoh juga on twos (`stepped(frame, 2)`), jangan licin seperti vektor.
- Transisi "hapus lalu gambar": dua shot tumpang 14 frame (±0,47 dtk), opasitas naik/turun bertahap on twos, kertas kosong terlihat sebentar di tengah.
- Kata bunyi: hentak skala 1,18 (frame 0-1) → 1,06 (2-3) → 1, bergetar ±2,5°, pudar mulai 55 % umur, umur 26 frame. Garis getar (`ShakeMarks`) 3 goresan 3,4 px, umur 12 frame.
- Nada `tone` 0..1 = jumlah lapis arsiran: searah 0° → silang -48° → silang +42° → searah rapat → tegak -90° → +20° sangat rapat. Arah utama 38°, jarak 8 px, panjang goresan 90-150 px.
- Tabel suasana: siang latar 0-0,15 subjek 0-0,2; malam kamar latar 0,86-0,9 subjek 0,1-0,5; seram latar 0,9 + celah 1,0 + usapan; cahaya bulan = lubang berkas (`holes`) nada 0,3-0,5 + hapusan lebar di sekitar wajah.

## Tempo & struktur
- 35-60 dtk, ±12-14 beat 3-4 dtk. Satu tokoh, satu kamar/rumah dipakai ulang; variasi dari framing (dekat/sedang/lebar), sudut, nada cahaya, dan aksi, bukan dunia baru tiap beat.
- Hook ≤ 2 dtk: frame 0 sudah tegang (mata tokoh melebar di balik selimut, jam `03:00` berkedip, satu TOK sudah menghentak) dan caption pertama sudah tertulis sebagian.
- Alur horor: tenang → gangguan pertama → periksa (kosong) → lega palsu → gangguan kembali lebih dekat → ancaman terlihat sebagian (celah, jari, bayangan) → penutup menggantung atau pembalikan. Untuk misteri/kenangan: pertanyaan → petunjuk → petunjuk → jawaban.
- Satu jeda sunyi 1,5-2 dtk sebelum twist (hanya boil dan napas tokoh). Ganti informasi tiap 3-4 dtk.

## Caption & teks layar
- Caption dari `transcript.json`: frasa 2-6 kata, maks 2 baris, maks ±38 huruf. Tiap kata "ditulis" huruf demi huruf on twos mulai `word.start` (selesai ≤ 0,25 dtk), frasa pudar 10 frame terakhir. Frame 0: kata pertama sudah tertulis penuh.
- Di belakang caption selalu ada **lapangan hapusan**: awan `#F4F0E8` α .94 blur 14 px, lebar ±940 px, tinggi = teks + 92 px, tepi goyang, plus 3 bekas sapuan penghapus melintang (30 px, α .5). Inilah yang membuat teks terbaca di arsiran pekat.
- Posisi: zona bawah pusat y 1300-1480 (bawaan, di atas selimut/lantai) atau zona atas y 300-420 bila wajah/tangan ada di sepertiga bawah. Pilih zona yang tidak menutupi wajah atau tangan; jangan di y 480-1250 saat wajah ada di sana.
- Zona aman studio: atas 180, bawah 1540, kiri 70, kanan 930. Kata bunyi boleh di luar zona caption tapi tetap di dalam zona aman.
- Nama akun dari data/brand.json kalau diisi: Reenie Beanie 40 px grafit α .6 di kanan bawah (x ±900, y ±1500), seperti tanda tangan di pojok sketsa.

## Suara
- Speko: gaya **tenang** untuk horor/misteri (pelan, berbisik di belokan, jeda panjang sebelum twist); **serius** untuk kisah nyata atau kenangan.
- Musik: drone rendah tanpa melodi (pad gelap, sesekali nada piano tunggal), ±20 dB di bawah suara; hening hampir total di jeda sebelum twist.
- SFX hemat (±8-12): ketukan kayu tiap TOK (pas dengan hentak kata bunyi), derit pintu/lemari, kain disibak, goresan pensil/kertas halus di setiap transisi hapus-gambar, detak jam pelan. Tanpa jumpscare keras yang memekakkan.

## Wajib
- Latar malam `NightFill` 0,85-0,9; subjek 0,1-0,3. Sisi bayangan benda pakai `Tone` dengan `within` (setengah bidang gelap dijepit ke garis luar benda), bukan arsiran rata.
- Gelap = grafit lebih rapat; terang = kertas atau penghapus (`Erase`). Kilau mata dan tepi cahaya bulan = hapusan.
- Wajah dan leher hanya diusap (`Smudge`) di sisi jauh dari cahaya, tidak diarsir (arsiran wajah hanya bila `shade` > 0,35).
- Tokoh selalu bergerak dan ekspresinya sesuai: takut = mata wide + alis fear + mulut tight + bahu naik; lega = mata relief + mulut exhale lalu smile + bahu turun.
- Hitung lengan tiap shot: bahu → siku → tangan, siku dari IK (`reachArm`, lengan atas 172 + bawah 158 unit). Lengan yang tak tampak tertutup benda atau terpotong frame. Tangan di atas selimut/kusen digambar sesudah bendanya.
- Tangan = jari terpisah (ruas, buku, kuku). Mencengkeram tepi = pose `hook`.
- Benda kotak (lemari, ranjang, meja) pakai proyeksi 3D dua titik hilang seperti `Wardrobe`, satu `horizon` per shot.
- Gigi kertas hanya di nada tengah; bidang paling gelap pekat tanpa bintik putih.
- Ancaman selalu sebagian (celah gelap pekat, jari pucat panjang, bayangan); ruang di belakang tokoh selalu terlihat.

## Jangan
- Jangan warna apa pun, overlay hitam, vignette hitam, atau menggelapkan layar dengan opacity.
- Jangan semua benda diberi `tone` sama (semua abu-abu rata); jangan arsiran sudut ekstrem yang terlihat seperti jaring.
- Jangan arsiran diagonal panjang rata di seluruh dada/baju; bahu tidak lebih lebar dari ±1,25 × lebar kepala.
- Jangan tangan seperti sarung tangan/kaus kaki, lengan seperti pipa, atau lengan dobel.
- Jangan lemari/ranjang tampak depan datar.
- Jangan teks langsung di atas arsiran tanpa hapusan.
- Jangan luka, darah, atau makhluk utuh close-up; jari seram jangan pendek-tebal seragam seperti kait kartun.
- Jangan gerak licin tanpa boil.

## Membangun di motlab
- **Canvas 2D** (`#c` 1080×1920), tanpa three.js. Satu halaman per beat atau beberapa beat per halaman; semua dari `t`, frame = `round(t*30)`.
- Port dari `asli/kode/pensil/`: `kit/pencil.ts` (warna, `boilKey`, `resample`, `wobble`, `smooth` Catmull-Rom → Bezier, `spline`, `ellipse`, `place`) apa adanya ke JS; ganti `random(seed)` Remotion dengan PRNG berseed dari hash string (mis. mulberry32), dan `noise2D` dengan value noise kecil buatan sendiri. String path dari `smooth()` langsung dipakai dengan `new Path2D(d)`.
- `kit/marks.tsx`: `Line` (sapuan utama + sapuan kedua 0,55× tebal α .45, ujung bentuk tertutup "lewat" 8 %), `Guide` (garis bantu α .16 lewat 8-18 %), `Ghost` (garis lama terputus α .12), `Tone` (lapis arsiran `LAYERS`, `ctx.clip(path, 'evenodd')`, 3 tebal goresan 1,2/1,7/2,3 px), `FormHatch` (busur lintas-kontur di sisi gelap), `Smudge` (isi grafit α .25 dengan `ctx.filter = 'blur(6|16|38px)'`), `Erase` (garis `#F4F0E8` blur 6 px), `PaperFill`.
- `kit/paper.tsx` → kertas gradien + serat (pola noise yang dibuat sekali di `ready`). Filter `toothMid` (bintik kertas hanya di nada tengah): gambar shot ke canvas cadangan, ambil luminansi versi kecil 270×480 (`getImageData`), jadikan masker pita nada tengah, perbesar halus, lalu tumpuk pola bintik yang sudah dibuat sekali. Kertas digambar di luar transform kamera.
- `kit/girl.tsx` (kepala pusat 0,0, wajah ±200×250 unit, bahu ±124/212, `turn`, `eyes`, `brows`, `mouth`, `shrug`, `shade`), `kit/arm.tsx` (`reachArm`, `ikElbow`, `ArmDraw`), `kit/hand.tsx` (`Hand` pose open/relax/grip/wrap/hook, `Finger` 3 ruas): port bentuknya, tebal garis × `1/s`.
- `kit/room.tsx`: `NightFill`, `Window` (bulan terhapus, ranting), `Curtain` (disibak, bayangan tangan mengetuk), `Pillow`, `Blanket`, `Clock`. `kit/wardrobe.tsx`: `Wardrobe` (kotak 1 × 1,95 × 0,58 unit, `yaw`, `horizon`, `persp`, pintu berengsel) dan `CreepFingers` (5 ruas, ±2× jari biasa).
- `kit/text.tsx`: `Caption` (hapusan + huruf demi huruf), `SoundWord`, `ShakeMarks`. `kit/shot.tsx`: kamera `[skala,x,y]` awal→akhir + transisi 14 frame. `stories/ketukan.tsx` = contoh susunan shot (baca saja untuk pola).
- Font: `python "C:/Users/Zai/MotionLab/.claude/skills/motlab/scripts/get_font.py" get "Nanum Pen Script" "wght@400"` dan `"Reenie Beanie"` ke `<video>/assets/fonts`, tautkan `fonts.css`, tunggu `document.fonts.load('400 104px "Nanum Pen Script"')` di `window.ready`.
- Performa: arsiran berisi ribuan goresan. Bangun Path2D tiap lapis sekali di `ready` (kunci = seed + boil 0/1/2), simpan di Map; bidang besar tanpa boil cukup satu versi. Usapan blur 38 px gambar sekali ke canvas cadangan, jangan blur ulang tiap frame. Target `renderAt` < 40 ms.

## Contoh frame
- `asli/contoh-1.jpg` — tiru: anak perempuan mengintip dari balik selimut (hanya kepala dan dua tangan pose `hook` mencengkeram tepi selimut), mata melebar melirik ke samping, rambut gelap arsiran rapat, wajah polos hanya diusap; latar dinding arsiran silang pekat; jam `03:00` tujuh segmen di kanan atas; selimut arsiran searah dengan lipatan garis tipis; caption tulisan tangan dua baris "Jam 3 pagi. / Ada yang mengetuk jendela." di atas awan hapusan di y ±1390.
