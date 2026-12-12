# Gaya: Vox new (dari skill vox-explainer)

Dipilih di aplikasi sebagai **"Vox new"**. Diambil dari skill `vox-explainer` (github.com/CK42BB/vox-explainer-skill, lisensi MIT). Salinan dokumennya ada di `skill/` di sebelah file ini: `skill/SKILL.md` dan `skill/references/vox-style-guide.md`.
Panduan ini **menggantikan** bagian "Standar visual" dan patokan `pola/mutu/` di `CLAUDE.md`. Standar riset, fakta & sumber, anti-jiplak, jebakan teknis, area aman teks, dan thumbnail tetap berlaku.

Bedanya dengan gaya **"Explainer ala Vox"** (`../vox/`): gaya lama memakai satu papan kolase raksasa dengan kamera yang menyusuri papan dan dokumen yang distabilo. **Vox new** memakai **satu panel kolase per ketukan naskah** yang dirancang seperti halaman majalah. Kamera bergerak pelan di dalam panel, dan antar-ketukan disambung dengan cut.

## Yang TIDAK diikuti dari skill
- Alur dan alatnya: Atlas Cloud API, Seedream (gambar AI), Gemini Omni Flash (video AI), xAI TTS, MiniMax Music, dan resep rakit ffmpeg. Videostory tidak memakai API itu, jadi jangan mencari `ATLASCLOUD_API_KEY` dan jangan memanggil API apa pun.
- Di Videostory: naskah ditulis di `storyboard.json`, suara dibuat aplikasi (sudah jadi sebelum animasi, timing di `timing.json`), animasi ditulis di `scene.tpl` (HyperFrames + GSAP: `drive()`, `W(id, "kata")`, `life()`), lalu aplikasi yang merender. Musik dipilih dari `music.lib`.
- Rasio 16:9 milik skill tidak dipakai. Ikuti rasio dari aplikasi (bawaan 9:16, 1080×1920). Untuk 9:16, susun ulang komposisinya secara vertikal.
- Logo, nama, dan font Vox tidak boleh muncul di video, cover, maupun caption.

## Untuk tahap naskah
Ikuti "Part 1: Writing" di `skill/references/vox-style-guide.md`, diterjemahkan ke Bahasa Indonesia yang natural:
- **Alur Vox:**
  1. **Cold open** (1 segmen): fakta, gambar, atau pertanyaan konkret yang mengejutkan. Langsung masuk cerita, jangan memakai "Di video ini kita akan…".
  2. **Belokan ke konteks** (1 segmen), dengan kalimat khas genre seperti "Untuk memahaminya, kita harus mundur ke…" atau "Tapi itu baru separuh cerita."
  3. **Penjelasan bertingkat** (50–70 % segmen). Satu benang merah, tiap segmen membuat penonton sedikit lebih paham. Gunakan angka, perbandingan skala yang akrab ("seluas…"), dan nama spesifik, bukan kategori.
  4. **Komplikasi** (1–2 segmen): ketegangan, harga yang harus dibayar, atau ironinya ("Tapi semua ini bergantung pada satu hal yang rapuh…").
  5. **Resolusi dan reframe** (1–2 segmen): kembali ke cold open dengan makna baru. Kalimat terakhir harus layak dikutip.
- **Kalimat:**
  - Pakai kala kini untuk cerita sejarah ("Pedagang Persia datang…").
  - Pakai "kamu" sesekali dan dengan sengaja.
  - Pilih yang konkret, bukan abstrak ("dua juta orang", bukan "sangat banyak").
  - Variasikan ritme: kalimat panjang diikuti kalimat tiga kata.
  - Penulisan angka mengikuti aturan di `CLAUDE.md`.
- **Satu segmen = satu ketukan = satu ide = satu panel visual.** Kalau satu kalimat memperkenalkan konsep kedua, pecah segmennya. Panjang ketukan ideal 4–10 detik (±10–22 kata). Durasi pilihan tim tetap menang.
- Tiap segmen boleh punya **satu frasa layar** (≤ 5 kata) untuk angka atau istilah kunci. Kebanyakan segmen tidak perlu frasa layar.
- Penutup bawaan skill adalah kalimat reframe yang bisa dikutip. Kalau tim memilih penutup lain di aplikasi, pilihan tim yang dipakai.

## Untuk tahap animasi
Baca "Part 2: Visual Grammar" di `skill/references/vox-style-guide.md` sebelum menulis `scene.tpl`. Prompt Seedream/Gemini di sana adalah **spesifikasi tampilan**, bukan perintah yang dijalankan. Terjemahkan ke HTML/SVG + GSAP.

### Ciri wajib
1. **Panel kolase per ketukan.**
   - Bingkai luar berupa bidang warna aksen solid atau kertas krem. Di dalamnya ada panel kertas krem tua (mis. `#EDE3CC`) dengan margin lega, grain halus, dan sedikit noda cetak.
   - Tiap segmen naskah punya panelnya sendiri, dengan satu titik fokus yang jelas: subjek besar di tengah dan pendamping di sisi.
   - Ganti panel dengan **cut keras** di awal segmen (`W(id, kata pertama)`). Jangan crossfade.
2. **Guntingan kertas.**
   - Subjek (tokoh, bangunan, benda) tampil sebagai guntingan ilustrasi atau foto arsip dengan **tepi stiker putih** (±4–6 px pada skala 1080, sedikit lebih tebal juga boleh) dan bayangan jatuh lembut.
   - Guntingan disusun berlapis dengan kedalaman dangkal dan sedikit miring (−6°…6°).
   - Pakai aset nyata lewat `pola/gaya/aset.py` (lihat Aset). Objek utama jangan digambar dengan SVG polos.
3. **Tanda cetak.**
   - Titik **halftone** (pola titik `radial-gradient`) sebagai isian aksen atau bayangan.
   - **Selotip washi** semi-transparan bertepi sobek di sudut panel atau foto.
   - **Satu atau dua bentuk geometri datar** (segitiga, lingkaran, titik) berwarna aksen, ditaruh asimetris.
4. **Palet terbatas.** Krem, tinta arang (`#1E1E1C`), dan **SATU warna aksen** yang dipilih per topik dari isi topiknya (mis. merah vermilion untuk sejarah Tiongkok, hijau-kuningan untuk keuangan, biru cetak biru untuk antariksa). Warna aksen dipakai di semua panel dan tidak boleh bergeser. Subtitle memakai warna sorot dari aplikasi, sedangkan bentuk geometri dan bingkai memakai warna aksen.
5. **Tipografi editorial.**
   - Judul dan frasa layar memakai **Bebas Neue** (condensed tebal, ≥ 90 px, maksimal 5 kata), di panel atas atau dalam kotak label.
   - Label kecil memakai Inter berhuruf kapital kecil dengan tracking lebar.
   - Untuk topik sejarah, motif **cap/stempel** cocok dipakai.
6. **Adaptasi budaya.**
   - Bahan kolase menyesuaikan subjeknya, misalnya: ukiran uang dan pita ticker untuk Wall Street; foto arsip dan grid cetak biru untuk antariksa; tinta-cuci dan cap untuk sejarah Asia.
   - Tepi putih, halftone, selotip, dan satu warna aksen **selalu sama**. Keempatnya adalah gaya ini.
7. **Bukan:** fotorealisme, render 3D, gradient mesh, cahaya mengilap, anime, atau cat air tanpa struktur. Patokannya: kalau satu frame bisa jadi still film, salah; kalau bisa jadi halaman majalah, benar.

### Gerak (tabel "Motion grammar" di style guide)
- **Boleh:**
  - Push-in 2D pelan, 3–5 % skala sepanjang panel.
  - Parallax antar lapisan: latar bergeser lebih lambat dari guntingan depan.
  - Satu elemen yang "hidup" per panel, misalnya awan, asap, air, atau bendera.
  - Elemen meluncur masuk dari tepi lalu mengendap (spring lembut), diikat ke `W()` saat kata itu diucap.
  - Tekstur halftone berkilau halus.
- **Jangan:**
  - Dolly, orbit, atau rotasi 3D.
  - Getar kamera.
  - Wajah atau teks yang bergerak, melengkung, atau berubah bentuk.
  - Dissolve atau morph di dalam satu panel.
  - Elemen yang terlepas lalu beterbangan.
- Supaya panel 4–10 detik tidak terasa diam, isi panel dibangun bertahap mengikuti kata VO (guntingan, selotip, bentuk aksen, frasa layar), dengan push-in yang berjalan terus.

### Subtitle
- Teks narasi per frasa (potong di batas klausa, jangan di tengah frasa).
- Teks putih tebal dengan outline hitam tebal (3–4 px) atau bayangan slab, maksimal 2 baris (±28 huruf per baris di 9:16), rata tengah di bawah (y ±1450–1600).
- Satu kata kunci per frasa berwarna sorot.
- Zona subtitle dikosongkan dari label dan guntingan penting.

## Aset

**Secukupnya, sesuai storyboard.** Cari gambar SETELAH naskah selesai.
1. Dari storyboard, tulis dulu daftar gambar yang dibutuhkan (segmen → objek).
2. Cari hanya gambar di daftar itu: satu `cari` per gambar. Ganti kueri hanya kalau tidak ada kandidat yang cocok.
3. Satu gambar boleh dipakai di beberapa segmen.

```bash
python3 pola/gaya/aset.py cari "<objek, bahasa Inggris>" --ke projects/<p>/aset
python3 pola/gaya/aset.py ambil <tag> <no> <nama> --ke projects/<p>/aset
python3 pola/gaya/aset.py gunting <nama> --ke projects/<p>/aset      # cut/<nama>.png = guntingan bertepi stiker
```

- Rinciannya (mode `ink`/`photo`, kredit, foto berlatar ramai jadi polaroid berselotip) sama dengan `../kolase/PANDUAN.md`.
- Gravur dan foto arsip hitam-putih cocok dengan gaya ini. Beri sedikit warna aksen lewat bentuk geometri di belakangnya, bukan dengan mewarnai fotonya.

## Font
`BebasNeue-Regular.ttf` (judul dan frasa layar) dan `Inter.ttf` (label dan subtitle) ada di `assets/fonts/`. Jangan menambah font lain.

## Thumbnail
- Satu guntingan besar bertepi putih di panel krem.
- Bidang dan bentuk geometri berwarna aksen, ditambah selotip washi.
- Judul Bebas Neue besar yang langsung menyebut topiknya.
- Semua teks di area aman y 300–1620.

## QC tambahan
- [ ] Setiap panel punya satu titik fokus jelas dan minimal 1 guntingan nyata yang besar (≥ 35 % lebar).
- [ ] Warna aksen sama persis di semua panel. Hanya ada 1 warna aksen; krem dan arang bukan aksen.
- [ ] Tepi stiker putih, halftone, dan selotip terlihat di contact sheet.
- [ ] Antar-panel cut keras, jatuh tepat di awal segmen. Tidak ada crossfade, rotasi 3D, atau getar kamera.
- [ ] Frasa layar ≤ 5 kata dan tidak menabrak subtitle.

## Patokan tampilan

`mutu/*.jpg` (3 gambar): tiga panel contoh 9:16 yang dibuat dari spesifikasi di atas. Isinya bidang aksen vermilion `#C8432B` sebagai bingkai luar, panel krem tua `#EDE3CC` bergrain, guntingan gravur CC0 bertepi stiker putih dengan bayangan lembut, halftone aksen, selotip washi, satu–dua bentuk geometri, judul Bebas Neue dengan satu kata aksen, label Inter berhuruf kapital renggang, dan subtitle putih bergaris tepi hitam dengan satu kata kunci berwarna aksen. **Lihat semua sebelum mulai.**

Tiru tata bahasa visualnya. Topik contohnya (kopi dari Etiopia ke Jawa), gambar arsipnya, dan warna aksennya jangan disalin: warna aksen dipilih per topik. Kredit gambar arsip ada di `mutu/CREDITS.json`.

Mutu tetap wajib: objek utama besar, teks judul ≥ 60 px, label ≥ 26 px, gerak mulus dan terikat narasi, semua elemen sementara hilang tepat waktu.
