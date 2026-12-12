# Gaya 31 — Teks Kinetik

Ringkas: Tipografi kinetik murni, tanpa tokoh dan tanpa ilustrasi: kata-katalah pemerannya. Kata menghantam masuk, remuk, pecah lalu berkumpul, melebar dan menebal (sumbu font variabel benar-benar dianimasikan), dan berputar seperti ubin. Semua kata hidup di SATU dunia tipografi raksasa yang dijelajahi kamera: kata kunci tiap kalimat menjadi anak tangga yang disambung garis volt, dan kamera memanjatnya. Hitam pekat, putih tulang, satu warna listrik.

Cocok untuk: kutipan dan motivasi, pengumuman, manifesto brand, teaser acara, ringkasan satu gagasan, pesan yang kuat dibaca tanpa gambar. Tidak cocok: tutorial yang perlu memperlihatkan benda, data banyak angka, konten anak, produk yang harus dilihat bentuknya.

## Palet
- Latar hitam `#0A0A0B`, selalu. Bidang kedua `#161618`.
- Kata hantu (garis huruf di bidang jauh) `#1C1C20`, tidak pernah lebih terang dari `#222226`.
- Kata remuk / sudah lewat `#6E6E73` (redup α .3–.5).
- Kata utama dan kalimat pelan: putih tulang `#EEEDE8`.
- Volt `#C6FF1A` HANYA untuk kata kunci tiap beat, garis tangga, dan angka penghitung. Satu kata volt terang per layar.
- Vinyet elips 80 % × 60 %: transparan sampai 55 %, lalu hitam α .55 di tepi.

## Tipografi
- DISPLAY = Archivo variabel, sumbu `wght` 100–900 dan `wdth` 62–125. Selalu KAPITAL, tinggi baris 0,8, tracking −0,02em. Ukuran 180–460 px di dunia; setelah mengendap harus muat 880 px (margin 100 px kiri-kanan pada zoom 1), cek di lebar paling lebar.
- LIGHT = Newsreader italic 300, 90–120 px, tidak pernah kapital semua. Suara pelan di samping kata besar.
- Pasangan wajib tiap beat: satu kalimat LIGHT (pembuka) + satu kata DISPLAY (pukulan), mis. "Mulai dari" + SATU.
- Penghitung kecil: label LIGHT 56 px + angka DISPLAY volt dengan garis volt 56 × 7 px di kiri.

## Gerak & kamera
- Semua gerak ber-easing, tidak ada linear: hentak = easeOutExpo, pop = easeOutBack(1,7), pindah = easeInOutCubic, keluar = easeInCubic.
- Aksi kata sesuai artinya:
  - Hentak (Slam): skala 2,6–2,8 → 1 dalam 8 frame easeOutExpo, opasitas mulai .55, poros 50 % / 60 %, dibarengi guncangan kamera.
  - Remuk: `wght` 900 → 120 dan `wdth` 125 → 62 sambil mengecil dan berubah ke `#6E6E73` (kata "besar" yang mengempis).
  - Pecah/kumpul: kata dipecah per huruf, tiap huruf terlempar sejauh ±900 px dengan arah, putar, dan skala dari seed; berkumpul = jalankan terbalik.
  - Kata tangga: huruf jatuh satu per satu ke tapaknya sendiri, tiap huruf lebih tinggi (`wght` 900, `wdth` 80), tapak volt di bawahnya.
  - Ubin balik (Flip): berengsel di tepi bawah, berputar dari −100° ke 0 dengan overshoot. Untuk pengulangan ("LAGI. LAGI. LAGI."), tiap ulangan lebih tebal dan lebih lebar.
  - Melebar pelan: `wdth` 62 → 125 dan tracking naik selama 2–3 dtk (kata yang artinya lambat).
  - Menebal sambil masuk: `wght` 100 → 900 selama geser masuk (kata gerak).
- Guncangan setelah hentakan: sinus meluruh `exp(−d/3,2)·16–18 px` selama 14 frame.
- Kamera = kunci {t, x, y, zoom, putar, miring}: antar kunci easeInOutCubic, zoom diinterpolasi logaritmik, terbang ke pusat beat berikutnya dalam 0,8–1,2 dtk. Putar maks 2°. Tidak ada orbit, tidak ada potong keras.
- Dunia: koordinat px, y negatif = naik. Tiap beat lebih tinggi dan sedikit ke kanan dari sebelumnya, jadi kamera memanjat. Bidang jauh (kedalaman 0,45) berisi 2–3 kata hantu raksasa bergaris tipis yang bergerak lebih pelan (paralaks: zoom × (0,35 + 0,65 × kedalaman)).
- Kata yang sudah lewat tidak dihapus, hanya diredupkan. Satu tarikan mundur besar menjelang akhir (zoom ±0,45, miring 8–14°) memperlihatkan seluruh tangga, lalu dorong masuk ke kata terakhir.

## Tempo & struktur
Durasi 35–60 dtk, ±2,3 kata/dtk, beat 3–4 dtk (45 dtk ≈ 12–14 beat). Musik 120 BPM: satu ketukan = 15 frame; hentakan, flip, dan huruf jatuh di ketukan atau setengahnya, dan sekaligus tepat di waktu kata pukulan diucapkan.
- 0–2 dtk hook: kata pukulan pertama sudah menghantam (atau pertanyaan) dengan kalimat LIGHT-nya di frame 0.
- Isi: tiap beat = kalimat LIGHT + kata pukulan dengan aksi yang cocok artinya. Variasikan aksi; jangan hentak di semua beat.
- Momen kunci ±2,5 dtk: tarikan mundur memperlihatkan kalimat menjadi tangga. Jeda tenang ±1,5 dtk sebelum kata terakhir.
- Penutup: kata terakhir paling besar dan volt + ajakan pendek LIGHT + kalimat penutup dari data/brand.json.
- Tegas/motivasi: banyak hentak, ketukan 15 frame. Tenang/haru: lebih banyak MaskLine dan melebar pelan, ketukan 30 frame, volt hanya di akhir. Tegang: `wdth` 62, tracking rapat, guncang kecil tapi sering.

## Caption & teks layar
- Teks adalah caption; tidak ada pil caption terpisah. Naskah dari `transcript.json`: kalimat LIGHT = frasa transkrip (3–7 kata), kata DISPLAY = kata pukulan yang ditandai KAPITAL di naskah.
- Kalimat LIGHT masuk dengan MaskLine (naik dari balik garis potong, 0,3 dtk) tepat saat kata pertamanya diucapkan; kata pukulan beraksi tepat di awal kata itu diucapkan (dari waktu kata di transcript). Kalimat LIGHT keluar ke atas sesudah beat-nya; kata pukulan tetap di dunia (diredupkan) sebagai anak tangga.
- Letak di layar setelah kamera tiba: kalimat LIGHT y ±780–850, kata pukulan y ±950–1150. Kata penting selalu di y 300–1500.
- Penghitung kecil (mis. "langkah ke-007") di layar, tidak ikut kamera, kiri atas y ±200; naik satu tiap hentakan.
- Frame 0 tidak boleh kosong. Tidak ada wajah. Zona aman: atas 180, bawah 1540, kiri 70, kanan 930.

## Suara
- Speko gaya **semangat** (tegas, berirama, jeda singkat sebelum kata pukulan) untuk motivasi dan pengumuman; gaya **tenang** untuk kutipan haru.
- Musik 120 BPM: elektronik/hip-hop minimal dengan kick dalam; drop di tarikan mundur. ±14 dB di bawah suara.
- SFX: hit/impact rendah di tiap hentak, whoosh medium di tiap terbang kamera, swish terbalik saat huruf berkumpul, klik kayu per ubin flip, tick per angka penghitung, riser sebelum tarikan mundur, low hit di kata terakhir.

## Wajib
- Hitam, putih tulang, SATU warna volt hanya untuk kata kunci, garis tangga, dan penghitung.
- Satu kata volt terang per layar; kata yang lewat diredupkan, tidak dihapus.
- Sumbu font dianimasikan (`wght`, `wdth`), bukan hanya skala.
- Pindah beat = kamera terbang ber-easing; tidak ada potong keras, tidak ada gerak linear.
- Kata muat layar setelah mengendap, termasuk di lebar paling lebar; kata penting di y 300–1500.
- Garis tangga lewat di samping teks, tidak menembusnya; maks 2–3 kata hantu terlihat sekaligus, tidak di belakang kata kunci.

## Jangan
- Jangan kotak warna di belakang teks, font bulat, gradien warna, kertas, navy, atau warna kedua selain volt.
- Jangan kata lama bertumpuk dengan kata baru (geser beat baru lebih tinggi atau redupkan yang lama).
- Jangan hantu lebih terang dari `#222226`.
- Jangan `Math.random()` atau jam; semua acak dari seed.
- Jangan menjalankan `npm`, `remotion`, atau perintah apa pun dari `asli/`.

## Membangun di motlab
- **2D canvas** dari `templates/template-2d.html` (W 1080, H 1920, POSES 0). Dunia digambar dengan `ctx.setTransform` per bidang: geser ke (540 + guncang, 960 + guncang), putar `r·kedalaman`, skala zoom bidang, geser −(x, y)·kedalaman. Miring 3D kamera ditiru dengan skala vertikal `cos(miring)`; ubin balik ditiru dengan skala vertikal `cos(sudut)` berporos garis dasar (sembunyikan sisi belakang saat sudut > 90°).
- Port dari `asli/kode/kinetik/`:
  - `kit/tokens.ts` → `C`, `BEAT = 15`, `SAFE`, dan ganti `vf(wght, wdth)` dengan fungsi `setFont(ctx, wght, wdth, size)`.
  - `kit/motion.ts` → easing `E`, `ramp`, `lerp`, `shake`, `rnd`, `camAt` (zoom logaritmik).
  - `kit/World.tsx` → `Stage` (latar + vinyet), `Plane` (bidang + paralaks), `At` (jangkar c/bl/l/bc diukur dengan `measureText`).
  - `kit/Type.tsx` → `Word`, `Light`, `Slam`, `MaskLine` (clip persegi + geser), `Letters` + `scatterPose`, `Flip`.
  - `kit/Stair.tsx` → `StairLine` (garis volt 8 px tapak + tegak, tergambar sesuai `progress`, tidak digambar saat 0), `StairWord`. `kit/Counter.tsx` → `StepCounter` (odometer volt, angka depan `#1C1C20`).
  - `stories/langkah.tsx` → pola saja: pusat beat S1–S5 naik ke atas, `TREADS`, `CAM`, `HITS`, `GHOSTS`.
- Font variabel: `get_font.py get "Archivo" "wdth,wght@62..125,100..900"` dan `get "Newsreader" "ital,wght@1,300"`. Tebal: angka di `ctx.font` (mis. `ctx.font = '640 300px Archivo'`), halus per frame. Lebar: `ctx.fontStretch` hanya menerima kata kunci (`extra-condensed` 62,5 %, `condensed` 75 %, `semi-condensed` 87,5 %, `normal` 100 %, `semi-expanded` 112,5 %, `expanded` 125 %); untuk `wdth` halus, ukur lebar kata di dua kata kunci tetangga, gambar di kata kunci terdekat, lalu skala horizontal ke lebar hasil interpolasi. Tunggu `'900 300px Archivo'` dan `'italic 300 100px Newsreader'` di `ready`.
- Kinerja (GTX 1650): ringan. Batasi kata yang digambar ke yang terlihat di layar (cek kotak batas setelah transform); hantu digambar `strokeText` 2 px sekali per frame. Blur gerak tidak perlu.

## Contoh frame
- `asli/contoh-1.jpg` — tiru: latar hitam pekat dengan vinyet, penghitung "— langkah ke- 000" kecil di kiri atas (angka terakhir volt), kata hantu raksasa bergaris tipis "LAGI", "KECIL", "MULAI" di bidang jauh, kalimat LIGHT miring "Nggak harus langsung" putih tulang, dan kata pukulan "BESAR." Archivo tebal lebar putih tulang di tengah.
