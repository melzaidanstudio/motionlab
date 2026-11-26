# Gaya referensi: mf-promo-produk ("Promo Produk & Iklan", resep kelas Motion Format)
Sumber: Resep Gaya Motion Format (kelas berbayar, PAKAI PRIBADI, jangan dibagikan/diunggah).

Template siap pakai: `pustaka/mf/promo-produk.html` (+ `pustaka/mf/_inti/`). Contoh render mesin studio:
`pustaka/mf/contoh/promo-produk.mp4` (9,6 dtk flash sale "Kopi Teras", merek fiktif contoh kelas) dan still `promo-produk.jpg`.
Catatan: gaya ini **2.5D** (canvas 2D + CSS 3D + GSAP), bukan three.js, tetapi dirender oleh mesin 3D studio (render3d)
dengan kontrak yang sama.

Rasa gaya: iklan yang terasa mahal. Produk jadi bintang di bawah cahaya sungguhan (sinar jendela nako + bayang daun),
kalimat dihentak per kata, harga turun di depan mata, lalu jari mengetuk "Pesan" di HP. Layar padat berlapis, tidak pernah polos.


> **Teks ucapan (keputusan pemilik 8 Nov 2026): pakai font Motion Format, bukan font mesin studio.**
> Subtitle digambar adegan dari `window.CUES` (`SCENE.sub`: font, warna, aksen, `kunci` = kata kunci episode).
> Caption build.py disembunyikan oleh gaya.json (`captionSize 8`, `captionBottom -900`); watermark & sumber tetap dari build.py.
> Isi `SCENE.sub.kunci` dengan kata `highlight` naskah. Promo tanpa VO: `sub:{gaya:'mati'}`; promo dengan VO: `gaya:'pil', y:.80, maks:3`.
> Editor-qc memeriksa subtitle adegan ini (bukan caption build.py): terbaca, di zona aman, sinkron dengan suara.
## Kapan dipakai di akun kita
Akun @jaditauaku adalah akun edukasi. Gaya ini hanya untuk: **konten bersponsor/endorse UMKM, promo produk pemilik
sendiri, pengumuman (kelas, giveaway, kolaborasi)**, atau segmen "produk yang dibahas" di akhir video edukasi.
**Tidak cocok:** explainer edukasi panjang, berita/fakta serius, cerita bertokoh. Konten bersponsor wajib ditandai
(caption "Iklan/Kerja sama berbayar" + label kemitraan IG oleh pemilik).

## Langkah 0 - kartu brand (wajib sebelum kode)
1. Bahan dari pemilik/klien: logo, foto produk PNG transparan (`scenes/assets/gambar/produk.png`, `logo.png`), harga &
   penawaran, batas waktu, rating/terjual ASLI, handle/link pesan. Yang belum ada → tanyakan sekali lewat log/pesanan.
2. **Jangan pernah mengarang angka.** Harga normal, rating, jumlah terjual, testimoni, batas waktu hanya dari pemilik/klien.
   Tanpa data → bukti diganti keunggulan ("Renyah · tanpa pengawet"), `PENAWARAN.jenis:'promo'`, hitung mundur dihapus.
   Angka di template (★4,9, 2.300+ terjual, Rp28.000→18rb, 02:14:xx) adalah CONTOH FIKTIF, wajib diganti/dihapus.
3. Warna dari logo (ffmpeg scale 6x6 → hex), lalu LIHAT logonya. Bagi 5 peran CSS: `--tua --krem --aksen --aksen2 --emas`.
4. Pilih arah visual dari jenis brand (tabel varian). Tulis kartu brand di atas `naskah.md` episode.

## Elemen WAJIB studio
1. **Cover** = still puncak hook (`pustaka/hook/ambil_cover.py`) atau `render3d.py <adegan> --cover` (template:
   `SCENE.sampul` = produk utuh di meja dengan cahaya hangat, teks disembunyikan) + judul cover.
2. **Hook di awal** pakai `pustaka/hook/` (README di sana); blok module sudah ada (dikomentari) di template. Gaya hook
   yang cocok: `bold` (hentakan), `komik` (snack/makanan), `glass` (gadget/skincare premium). Gaya ini sendiri punya
   hook teks kinetik (`#tJam`/`#tNgantuk`, kata pertama ≤ 0,1 dtk): pakai SALAH SATU — hook studio menggantikan teks
   hook MF (kosongkan `TEKS.hook*`) supaya tidak dobel. Kalau pesanan tanpa VO, `kalimat_pembuka` brand ditulis di hook.
3. **Watermark** `style.watermark:"auto"` (jaditauaku) tetap tampil, juga di konten klien (kecuali pesanan melarang).
4. **Caption/sumber**: promo tanpa VO → caption build.py tidak ada isinya (teks kinetik = pesan). Dengan VO → caption build.py
   gaya pil di bawah (gaya.json). Klaim manfaat produk (kesehatan, "tanpa pengawet") harus dari klien/label resmi.

## Kontrak mesin (Motion Format → studio)
| Motion Format | Studio |
|---|---|
| `mf.py baru --dasar promo-produk` | salin `pustaka/mf/promo-produk.html` → `scenes/<id>.html` + `pustaka/mf/_inti/` → `scenes/_inti/` |
| GSAP CDN + Google Fonts (Caprasimo + Plus Jakarta Sans) | lokal `_inti/gsap.min.js`, `_inti/fonts.css` (juga Instrument Serif, Onest, Bagel Fat One, Sofia Sans Extra Condensed untuk arah lain) |
| `assets/gambar/produk.png` | path relatif adegan: `scenes/assets/gambar/produk.png` (server render3d melayani folder `scenes/`). Tidak ada → produk digambar kode (`PRODUK.bentuk`) |
| `SCENE.build(tl)` GSAP, `SCENE.frame(t)` | tetap; `mf-boot.js` seek timeline ke t tiap frame (deterministik) + `window.renderFrame/ready/DUR/SFX` |
| `WAKTU` (detik) | tetap satu tempat; dengan VO turunkan dari kata: `WAKTU.tawar = TK('harga') - .2` dst. |
| `SCENE.audio` (mp3 ElevenLabs) | build.py: tanpa VO pakai `music` + `SCENE.SFX` (pop, whoosh, snip, tick, ding). Dengan VO: suara build.py |
| `mf.py potret --t 0.3,1.0,3.5` | `render3d.py scenes/<id>.html --snap 0.3,1.0,3.5 --out out/snaps` lalu Read |
Durasi episode promo bebas dari aturan brand 35–75 dtk bila pesanan menyebut (15/30 dtk umum).

## 7 hal (resep visual)
1. **Kamera.** 3 lapis paralaks: latar (faktor 0,35), dunia/produk (1), depan (tetap). Hook = close-up ×2 yang bergerak
   sejak frame 0 → tarik mundur cepat 0,6 dtk dengan blur 9 px → merayap 3–5% + goyang `nz()`. Kanvas latar lebih besar dari layar.
2. **Cahaya bercerita.** Masalah = dingin redup (latar `#10171E→#27333E`, dunia `saturate(.62) brightness(.8)`). Produk
   muncul = cahaya hangat masuk (sinar jendela nako, pola bilah + bayang daun bergoyang), pola cahaya sama jatuh di produk
   (`source-atop` 20%).
3. **Palet.** Dari brand: tua `#2A1A12` · krem `#F8EBD8` · aksen `#E2913A` · aksen2 `#3E6B4A` · emas `#FFD08A` (contoh).
   Teks krem di atas tua atau tua di atas krem; warna brand pucat hanya untuk blok. Coret harga `#C0392B`.
4. **Bahan/tekstur.** Produk tidak pernah tempel datar: bayangan kontak + bayangan panjang menjauhi jendela + pantulan samar
   + kilau menyapu 2–3 kali + putar 2.5D ±13° (`perspective(1800px) rotateY`). Permukaan bertekstur (tegel kunci, kayu jati,
   marmer, kain batik, rotan), bahan mengorbit (biji, es, daun; depan tajam-kabur, belakang redup), benda kabur di depan
   (daun, bokeh), debu di sinar, grain 0,16, vinyet. Kanvas produk 1,4× supaya tajam saat close-up.
5. **Tipografi (besar sejak awal).** Display berkarakter + UI: Caprasimo (hook 170, nama produk 124/144, harga 230,
   "GRATIS 1" 168, ajakan 104 px) + Plus Jakarta Sans 600–800 (pengantar 72, handle 64, pil 44, label 46, UI HP ≥ 30 px).
   Judul display kontur 2 px + bayangan dua lapis (keras 6 px + lembut 34 px).
6. **Subtitle & label.** Tanpa VO: subtitle mati, teks kinetik = pesan. Dengan VO: caption build.py gaya pil ≤3 kata
   (gaya.json). Label titik+garis ke titik produk (`TITIK.label1/2`), teks ≤ 10 huruf di 46 px, di area meja.
   Bukti = pil gelap (rating/terjual asli). Penawaran: kartu krem sudut 52 px, harga lama dicoret garis yang menggambar
   sendiri, harga baru menghitung turun 0,5 dtk dengan blur lalu berdenyut, lencana bintang bergerigi "HEMAT xx%" berputar,
   pil hitung mundur. Semua teks & tombol HP dalam zona aman (atas 180, bawah 1540 studio, kiri 70, kanan 930).
7. **Tanda tangan gerak.** Kata kunci dihentak (skala 2,3→1 dalam 0,3 dtk + blok aksen menyapu + guncang kecil); masuk
   blur 12–18 px → tajam `back.out` 0,3–0,45 dtk, keluar 0,2–0,3 dtk `power2.in`; produk tak pernah diam (sinus ±13°,
   melayang ±10 px, kilau terjadwal); BENDA SAMA berpindah (meja → melayang → terbang masuk HP), bukan ganti latar;
   CTA: HP naik dari bawah, produk terbang ke kartu menu, jari (lingkaran putih) mengetuk, tombol berubah warna + troli,
   logo + handle, tahan 0,8 dtk.

## Varian (tiga arah visual; ganti minimal 3 dari palet, font, permukaan, pola cahaya, tanda gerak)
| Arah | Brand cocok | Latar, cahaya, permukaan | Palet awal (ganti dgn brand) | Font (lokal) | Tanda gerak |
|---|---|---|---|---|---|
| **Hangat lokal** (template) | kopi, makanan rumahan, kue, batik, kerajinan, warung | dinding terakota, sinar nako + bayang daun, tegel kunci/kayu jati, monstera kabur di depan | `#2A1A12 #F8EBD8 #E2913A #3E6B4A #FFD08A` | Caprasimo + Plus Jakarta Sans | lampu "menyala" saat produk muncul |
| **Bersih premium** | skincare, parfum, gadget, klinik, jasa, SaaS | studio putih hangat, podium silinder, sorot lembut + kaustik, kabut tipis | latar `#F4F1EC` tinta `#1D1D1F` perak `#C9CCD1` aksen=brand | Instrument Serif + Onest | produk naik dari podium, kilau lambat |
| **Pop berani** | flash sale, snack, fashion muda, event, aplikasi | blok warna jenuh berganti di ketukan, halftone, stiker, bayangan keras 18 px | `#FFE14D #FF3D7F #2D5BFF #141414` | Bagel Fat One + Sofia Sans Extra Condensed | squash & stretch, layar terbelah |
Permukaan lain: anyaman rotan, kain batik, marmer, beton, kertas kraft. Cahaya lain: kerai bambu, lampu gantung, neon toko.
**Aplikasi/SaaS:** produk = HP; isi layar dibangun ulang dengan HTML (data contoh yang saling cocok, tanpa UI/logo
Instagram/TikTok/GoFood asli), maks satu aksi per 1,5 dtk.

## Kerangka 30 dtk (15 dtk: `WAKTU={hook:0,kunci:.5,buka:1.6,produk:2.2,bukti:5.5,tawar:8.5,cta:12,dur:15}`; flash sale 10 dtk = template)
| Detik | Adegan | Isi |
|---|---|---|
| 0–2 | Hook masalah/angka | close-up bergerak, kata pertama ≤ 0,1 dtk, kata kunci dihentak (atau hook studio) |
| 2–3 | Buka | tarik mundur + blur, cahaya hangat masuk |
| 3–9 | Produk | putar 2.5D, nama 2 baris, bahan mengorbit, 2 label |
| 9–15 | 3 keunggulan | satu keunggulan = satu kata besar + satu detail produk |
| 15–20 | Bukti (tenang ±2 dtk) | rating/kutipan ASLI per kata |
| 20–25 | Penawaran | coret, hitung turun, lencana, hitung mundur (bila ada data) |
| 25–30 | CTA | HP naik, produk masuk HP, jari mengetuk, logo + handle, tahan 0,8 dtk |

## Gaya bahasa & cara bicara (resep kelas)
- **Default promo/flash sale/launching: tanpa VO.** Teks kinetik yang membawa pesan, ditambah musik + SFX. Dengan VO (iklan 15–30 dtk):
  ramah-yakin, kalimat ≤ 8 kata, sedikit bersemangat di harga, jeda tepat sebelum harga.
- Alur: hook masalah/keinginan → produk sebagai bintang → 1–3 bukti/keunggulan → tawaran (harga turun) → ajakan + logo.
- Kata kunci (nama produk, angka harga) dihentak per kata. Semua merek, harga, rating dari klien; tandai sebagai iklan/kerja sama.
- Kalimat pembuka/penutup brand edukasi ("Kamu tau ga?") TIDAK dipakai di promo kecuali pemilik minta.
- **Suara**: `gemini_style` di gaya.json.

## Gambar uji adegan 1
`render3d.py scenes/<id>.html --snap 0.3,1.0,3.5`
- 0,3: frame sudah sibuk & bergerak (cipratan/kilau, benda melintas), close-up tajam, nuansa dingin, kata pertama muncul.
- 1,0: kalimat hook utuh, kata kunci tersorot aksen, terbaca di HP, di zona aman, tidak menutupi produk.
- 3,5: cahaya hangat, produk utuh + bayangan + pantulan + logo terbaca, nama 2 baris, 2 label tidak tindih/tidak pindah sisi,
  warna sesuai kartu brand. Nol error JS.

## Detail lagi (putaran wajib)
- [ ] embun/tetes di kemasan, kilau menyapu, pantulan di meja, bayangan kontak gelap
- [ ] bahan mengorbit sesuai produk (cabai, bunga, koin, remah) + debu di sinar
- [ ] benda kabur di depan (daun/bokeh), tekstur permukaan meja jelas
- [ ] logo & tulisan kemasan tajam (kanvas 1,4×), harga/tombol ≥ 38 px
- [ ] tidak ada area polos > 20% frame

## Revisi cepat
- **Teks kurang gede/nendang** → ×1,3 semua teks, kontur 2→4 px, kata kunci dari skala 3,2, guncang ×2, cek sisi label.
- **Kurang menjual/wah** → `BOX.sc` 1,1→1,25, tambah satu kilau, hentak kata kunci, harga 230→260 px, potong bagian lambat.
- **Terlalu ramai** → buang bahan mengorbit & daun depan, maks 2 aksen, satu fokus per adegan.
- **Warna bukan brand** → ekstraksi warna logo, ganti `MEREK` + variabel CSS + `LATAR.hangat` + `PRODUK.warna`.
- **Foto produk kelihatan tempelan** → bayangan kontak lebih gelap, pantulan, cahaya `source-atop`, putar kecil.

## Jebakan teknis
- **Mesin studio (lihat `data/log_produksi.md` → Bug mesin):** halaman ini tidak memakai three.js; jangan menambah addon
  `/lib` r170 (tanpa RoomEnvironment/Line2/SimplexNoise). Semua pustaka lokal di `_inti/`.
- Semua detik relatif ke `WAKTU` (`T.tawar + .62`), detik mentah = bug saat durasi diubah.
- `fromTo` di `build()` langsung menerapkan keadaan awal → elemen yang awalnya terlihat beri `opacity:0` di CSS +
  `immediateRender:false`. Blok sorot `--k` dipadamkan sebelum `wOut`; teks hook keluar ≥ 0,2 dtk sebelum tarik kamera.
- `label()` membalik sisi diam-diam bila teks tidak muat → teks pendek, `dx` 20–40, `dy` 140–300, snap ulang tiap ubah label.
- Produk terbang tertutup HP → salinan di `#cvUI` lalu serah-terima ke `#thumb` dalam 0,1 dtk (sudah di template).
- Komentar `//` di tengah ekspresi satu baris mematikan sisa ekspresi tanpa error.
- Foto tidak muncul → nama persis `assets/gambar/produk.png` (huruf kecil, PNG RGBA) relatif ke file adegan.
- Grain 0,16 + gerak padat membuat MP4 besar (contoh 9,6 dtk ±58 MB pada crf 18); normal untuk berkas antara.
- Hitung mundur di template memakai `t` (deterministik), bukan jam asli.

## Larangan
Jangan memakai merek/kalimat contoh kelas ("Kopi Teras", "Jam 2 siang, masih ngantuk?") untuk konten sungguhan, jangan
mengarang angka/testimoni, tanpa logo platform asli. File kelas tidak boleh dibagikan.
