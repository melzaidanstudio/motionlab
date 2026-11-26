# Gaya 9 — Tubuh Anime

Ringkas: Organ tubuh dilukis dengan kode seperti ilustrasi film anime (bervolume, berkilau basah, garis tepi berwarna tua, bukan hitam), melayang di latar yang hangat. Kamera membuka dari close-up dinding organ, tarik mundur ke organ utuh yang bernapas/berdenyut, lalu menembus ke jaringan.

Cocok untuk: cara kerja organ dan indra (paru, jantung, lambung, kulit, mata, telinga, gigi, rambut), fakta unik tubuh, seri bernomor tentang tubuh; juga tumbuhan/hewan "dari dalam" (daun, akar). Tidak cocok: penyakit dan pengobatan, darah/luka/operasi, berita, data murni, tokoh berwajah.

## Palet
Latar dipilih dari topik (jangan selalu langit):
- `tubuh` (organ dalam): dinding jaringan merah tua `#3C0626` → `#7A0F36`, pembuluh berpendar `#CF3446`, sel darah melayang.
- `mikro` (kuman, kulit dari dekat): toska `#0E3B44` → `#2E8A8C`, gelembung bening `#BFF4EE`.
- `polos` (rangkuman, penutup): gradasi ungu lembut `#2A2270` → `#563A96` + bokeh.
- `langit` (hanya napas/udara/tidur): senja `#120D36 #2A2270 #563A96 #9A58A6 #E07F9C #FFB289 #FFDCAE`, awan `#FFF0D6 / #F7AAB4 / #9A78C4`.

Organ (5 nada: terang, dasar, gelap, bayang 1, bayang 2):
- Paru/lambung `#FFC1C9 #F27393 #B8406E #922F6C #4E1248`
- Jantung/otot `#F46A70 #CF3446 #9A1A3C #7A0F36 #3C0626` (rim `#E2B8FF`)
- Vena/pembuluh biru `#8384F2 #4B47C4 #28237F #2A2384 #181255`
- Lemak `#FFF2B8 #F1C35C #C98C34 #C27A30 #8A4C20`
- Tulang rawan/gigi `#FFE6EA #F2B2C2 #CF7C9C #A25486 #5E2A62`

Peran lain: garis tepi organ `#4A1034` (keluarga warna organ), rim cahaya `#FFE4C4`, pantulan hangat dari bawah `#FF9878`, aksen teks `#FFD27A`, teks `#FFF6EE`, pil gelap `rgba(36,10,46,.78)`, partikel udara masuk `rgb(160,236,255)`, keluar `rgb(255,200,150)`.

## Tipografi
- Judul nama organ: 140-150 px, `"Segoe UI Black", "Arial Black"`, huruf kapital, spasi huruf 10 px, isi gradasi `#FFFFFF → #FFF3E4 → #FFC39E`, bayangan keras ungu (0, 6 px) + pendar peach lembut. Huruf masuk satu per satu dari blur 12 px ke tajam dalam 0,5 dtk.
- Chip fakta: 50 px, `"Segoe UI"` 800 (atau Bahnschrift Bold), huruf kecil, di pil gelap berbingkai peach 2 px; kata kunci 900 warna `#FFD27A`.
- Label bagian: 46 px (minimal 44), 800, huruf kecil, pil gelap + titik warna di kiri.
- Maksimal 2 keluarga font. Tanpa font teknis/mono.

## Gerak & kamera
- Kamera 2D virtual: `ctx.translate/scale/rotate` dari satu tabel kunci `[detik, skala, fokusX, fokusY, putar°]`, dihaluskan easeInOut, plus goyang noise ±6 px dan ±0,6°. Tidak pernah diam.
- Pola wajib tiap masuk/keluar: close-up dinding organ (skala ±3,2, putar 6-7°, sisi bayangan dengan rim peach menyala di tepi) → tarik mundur mulus ±3 dtk ke organ utuh (skala ±0,9) → dorong pelan 5-8 %.
- Paralaks dari skala kamera: latar ×0,04, lapis jauh ×0,03, tengah ×0,08, depan ×0,2, partikel debu masing-masing berbeda.
- Organ selalu hidup: napas (periode ±4,6 dtk, mengembang 3-6 %), atau detak "lub-dub" ±0,86 dtk, atau gelombang remasan.
- Kuas organ (fake 3D di canvas): isi gradasi 3 warna, pita bayangan inti bertepi tegas (cel), bayangan tepi tergelap, pita terang lebar tapi lemah (α .2), pantulan hangat dari bawah, rim tipis di tepi kanan. Garis tepi tebal di sisi bayangan, tipis di sisi terang (2-4 px).
- Cahaya utama dari kiri atas. Kilau basah: 2-3 guratan pendek kabur + titik tajam + bintang kilau 4 sudut berkedip bergiliran.
- Aliran (udara, darah, makanan) = ±100 partikel 3-6 px bercahaya menempuh jalur sungguhan, memudar setelah setengah jalur.
- Transisi = gerak kamera: zoom menembus permukaan (dua adegan digambar bersamaan, adegan dalam memudar masuk 0,4-0,8 dtk), ikuti aliran, tarik jauh dari sel.
- Bloom murah: gambar ulang organ kecil, blur 10 px, tempel mode `screen` α .3. Vinyet ungu tua `rgba(14,4,30,.55)`.
- Semua acak dari benih tetap (tanpa `Math.random`), semua posisi dihitung dari `t`.

## Tempo & struktur
Durasi 45-60 dtk, ±2,6 kata/dtk (110-150 kata). Satu adegan panjang dengan kamera bersambung lebih baik daripada banyak potongan; ganti fokus tiap 3-6 dtk.
- 0-3 dtk, hook: close-up dinding organ yang sudah bergerak di frame pertama. "Kamu tau ga? [organ]-mu [fakta yang membalik dugaan]."
- 3-6 dtk: "Kok bisa? Yuk, kita bongkar." Tarik mundur ke organ utuh, judul nama organ masuk.
- 6-14 dtk: kenalan bagian, 2-4 label bergiliran, partikel aliran mulai.
- 14-28 dtk: zoom menembus ke jaringan/penampang berlabel.
- 28-42 dtk: inti jawaban, satu angka besar menghitung naik (1,5-2 dtk).
- 42-50 dtk: rangkuman "Jadi [organ] itu bukan [A], tapi [B]." Tarik jauh.
- 50-56 dtk: penutup seri: nama organ + "Part N" + nama akun dari data/brand.json kalau diisi.

## Caption & teks layar
- Subtitle pil gelap `rgba(36,10,46,.78)` bingkai peach, 54 px 800, maks 4 kata per baris, satu baris, pusat y ±1490 px.
- Karaoke: kata yang sedang diucapkan putih penuh, kata kunci `#FFD27A`, kata yang belum diucapkan redup 35 %.
- Organ, label, dan angka tetap di atas y ±1420 supaya pita subtitle bersih. Kalau organ butuh bagian bawah, pindahkan subtitle ke y ±290 khusus adegan itu.
- Label: garis putih tipis tumbuh dulu dari pil ke titik organ (ikut kamera), pil menyusul 0,2 dtk. Maks 3 label sekaligus, x 70-920, pil di celah kosong (bukan menimpa organ).
- Zona aman: atas 180 px, bawah 1540 px, kiri 70, kanan 920.

## Suara
- Speko: gaya **tenang** (pencerita sains yang ramah dan kagum, jeda singkat sebelum fakta penting).
- Musik: pad lembut ±70 BPM disintesis lokal (akord sinus/segitiga berlapis + "air bed"), tanpa vokal, sekitar -16 dB dan turun 8 dB di bawah suara. Satu musik untuk satu seri.
- SFX pelan dan jarang (maks 5), dari kit sintetis motlab, diletakkan di jeda suara: whoosh medium saat zoom menembus, pop lembut atau tick saat judul organ muncul, thud rendah tepat setelah "bongkar", tick saat angka mulai menghitung. Detak jantung cukup visual.

## Wajib
- Organ minimal 5 nada (pita cel + rim + pantulan), garis tepi berwarna tua tebal-tipis.
- Buka dengan close-up dinding organ yang bergerak, lalu tarik mundur ke organ utuh.
- Organ selalu bernapas/berdenyut; kamera selalu bergerak.
- Latar dipilih dari topik; dalam satu seri rotasi latar, jangan kembar semua.
- Fakta rentang ditulis jujur ("sekitar", "ratusan juta"); setiap angka di layar punya sumber.
- Seri (Part N) konsisten: palet, font, posisi subtitle, pembuka, penutup sama.

## Jangan
- Jangan organ chibi bermata besar, kartun datar berwajah, atau diagram vektor di latar navy bergrid ("buku pelajaran").
- Jangan garis tepi hitam, rim tebal seperti stiker, atau partikel berderet seperti lampu natal.
- Jangan darah, luka, cairan menetes, atau saran/klaim medis.
- Jangan teks/label menutupi organ; jangan lebih dari 3 label sekaligus.
- Jangan pakai judul/komposisi contoh (paru-paru "ratusan juta kantong udara" dengan label yang sama) sebagai video jadi.

## Contoh frame
- `asli/contoh-1.jpg` — tiru: paru utuh di tengah dengan bayangan cel kanan-bawah, garis tepi plum, kilau dan bintang kecil; judul kapital besar bergradasi di atas, chip fakta di pil gelap, satu label bertitik dengan garis ke organ, awan senja di bawah, subtitle pil gelap dengan kata kunci kuning.
