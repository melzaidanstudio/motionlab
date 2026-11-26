# Gaya referensi: whatsapp-video-2026-10-27-at-13-01-11
Diambil dari: 1 video, `WhatsApp Video 2026-10-27 at 13.01.11.mp4` (105,27 dtk, 464x832, 30 fps)
Bahan yang dilihat: info.json, transkrip.txt, lembar_01-03.jpg (70 tile per 1,5 dtk), frame_1-4.jpg.

Catatan penting: video ini adalah video "kenapa pelari nerobos pagar cut-off JRF" yang juga menjadi
referensi awal skill reel-explainer (`references/style-dna.md`, video 1). Artinya mesin kita sudah
dirancang untuk gaya ini. Resep di bawah lebih konkret dan menambal bagian yang belum persis sama.

## Ringkasan satu paragraf (apa yang membuat referensi ini efektif)
Video ini mengambil satu kejadian viral yang baru terjadi (pelari menerobos pagar), lalu memakai
pertanyaan "kenapa orang biasa bisa nekat?" sebagai mesin rasa penasaran. Jawabannya dipecah jadi
5 dorongan psikologi bernomor. Setiap poin langsung dijembatani ke pengalaman yang semua orang
punya (keranjang belanja, gratis ongkir, posting di medsos), jadi penonton yang bukan pelari tetap
merasa "itu aku banget". Setiap poin ditutup satu footnote riset yang membuatnya terasa kredibel.
Setelah itu ada rem etis ("tetap nggak boleh") lalu twist sudut pandang bisnis yang merangkum 5 poin
jadi 5 pemicu beli, sehingga video layak disimpan. Secara visual semuanya terjadi di SATU diorama
isometrik 3D bergaya mainan; variasi datang dari gerak kamera, kartu UI yang muncul tepat saat
kalimatnya diucapkan, dan caption karaoke berlatar merah dengan kata aktif kuning.

## Format (durasi target, tempo, kata maksimal untuk naskah kita)
| Ciri | Referensi | Untuk kita |
|---|---|---|
| Durasi | 105,3 dtk | **70-85 dtk** (batas brand 90 dtk, sisakan ruang aman) |
| Kata total | 313 kata | **maks 210 kata** (target 185-210) |
| Tempo bicara | 3,65 kata/dtk saat bicara, 2,97 kata/dtk rata-rata video | target 2,6-3,0 kata/dtk total |
| Kata pertama | detik 0,0 (tanpa intro, tanpa salam) | wajib mulai detik 0 |
| Jeda antarkalimat | 0,2-0,5 dtk; jeda sedikit lebih panjang (0,4-0,5) di pergantian poin | `pause` default 0,25; 0,45 sebelum ganti poin |
| Panjang baris | 2-12 kata, banyak penggalan pendek ("Rasa telanjur," "takut ketinggalan,") | 4-12 kata per `line` |

Hitungan: 210 kata / 2,6 kata/dtk (edge-tts) = sekitar 81 dtk; dengan ElevenLabs speed 1,1 sekitar
70-75 dtk. Kalau hasil TTS melewati 88 dtk, potong satu poin (jadi 4) daripada mempercepat suara.

## Struktur naskah (template per detik + contoh pola hook dalam bahasa Indonesia)
Peta referensi (dari transkrip):
```
0,0-3,9    HOOK fakta     kejadian viral + angka besar ("ratusan ...")
4,2-7,7    KONTRAS        "Padahal kebanyakan dari mereka orang biasa yang ..."
8,0-10,1   PERTANYAAN     "Terus kenapa bisa ...?" + ajakan pendek ("Yuk, kita ulik.")
10,4-12,0  JANJI          "Ini 5 [dorongan] psikologi di baliknya."
12,3-24,5  POIN 1         nama poin -> rincian konkret (checklist) -> isi kepala tokoh -> prinsip
24,5-39,1  POIN 2         nama poin -> angka konkret -> ANALOGI belanja online -> prinsip
39,4-52,5  POIN 3         nama poin -> "bukan X, tapi Y" -> feed medsos -> prinsip (+riset)
52,8-60,6  POIN 4         nama poin dalam bentuk kutipan ("Yang lain juga ... kok") -> kerumunan
61,0-69,4  POIN 5         nama poin -> larangan -> "makin dibatasi, makin ..."
69,7-78,1  REM ETIS       "Tapi jelas ya, X tetap nggak boleh." + 2 alasan + kalimat sikap
78,5-94,8  TWIST BISNIS   "Tapi sebagai pebisnis, ini menarik." -> rangkum 5 poin jadi 5 pemicu
                          (dibacakan sebagai daftar penggalan) -> sikap: bantu, bukan jebak
95,2-98,3  TIPS           1 saran praktis 2-3 penggalan
98,5-104,4 CTA            simpan + share ke [profil spesifik] + follow biar [manfaat]
```
Rata-rata 12 dtk per poin; tidak ada loop eksplisit, tapi shot terakhir zoom-out kembali ke
diorama lebar yang sama dengan shot pembuka (terasa seperti menutup lingkaran).

Template untuk kita (total sekitar 80 dtk, 4 poin; 5 poin hanya kalau tiap poin muat 8 dtk):
```
0-7     HOOK      fakta/kejadian konkret + kontras "padahal ..."            (2 baris, ~18 kata)
7-10    TANYA     "Terus kenapa ...?" + janji jumlah poin                     (2 baris, ~10 kata)
10-58   POIN 1-4  tiap poin 11-12 dtk, 3-4 baris (~32 kata):
                  header "N · nama poin" -> kasus konkret (+kartu) -> analogi sehari-hari
                  -> prinsip 1 kalimat (+footnote riset)
58-64   REM       "Tapi jelas ya, ..." (disclaimer etis/fakta penyeimbang)   (~15 kata)
64-76   TWIST     ganti sudut pandang ("Buat penjual/buat dompetmu, ini menarik")
                  -> rangkum poin jadi daftar penggalan (kartu list) -> sikap   (~35 kata)
76-82   CTA       CTA brand: "Simpan biar nggak lupa, kirim ke teman yang ..." (~15 kata)
```

Pola hook (pola, bukan kalimat referensi) untuk tema "psikologi belanja online":
- Pola: [angka/kejadian nyata yang ramai] + [perilaku yang kelihatan tidak masuk akal] ->
  "Padahal [mereka/kita] [sifat yang berlawanan]." -> "Terus kenapa bisa ...?"
- Contoh: "Tiap tanggal kembar, jutaan orang begadang cuma buat nunggu jam dua belas malam.
  Padahal besoknya banyak barang yang harganya sama aja. Terus kenapa kita tetap ikut?"
  (angka "jutaan" dan klaim harga harus dicek pemeriksa-fakta; ganti kalau tidak ada sumber).
- Contoh lain: "Keranjang belanjamu isinya puluhan barang, tapi yang dibayar cuma satu.
  Itu bukan kebetulan. Ada 4 trik psikologi yang bikin keranjang jadi 'lemari kedua'."
- Bentuk nama poin: frasa 2-4 kata, sebagian berbentuk kutipan isi kepala
  ("'Sayang, udah dimasukin keranjang'", "Takut kehabisan", "'Yang lain udah beli kok'").

## Gaya bahasa
- Indonesia percakapan, sopan, tanpa umpatan: "udah", "nggak", "kerasa", "nekat", "ngotot",
  "kok", "jelas ya", "rame-rame", "simpen", "temenmu".
- Sapaan: tidak menyapa penonton di awal; "kita" dan "-mu" muncul di analogi dan CTA.
- Kalimat pendek, sering dipotong koma jadi penggalan yang dibacakan berirama
  ("Rasa telanjur, tujuan yang kerasa dekat, takut ketinggalan, ...").
- Pola retoris khas: "makin X, makin Y" (dipakai 3 kali), "bukan X, tapi Y",
  "Sama kayak ...", "Yang tadinya ..., jadi/malah ...".
- Angka konkret di hampir tiap poin: jam 3 pagi, km 10,5, Rp15.000, separuh jalan.
- Analogi selalu ke pengalaman HP/belanja/medsos; untuk tema belanja online kita, BALIK arahnya:
  fenomena belanja online dijelaskan dengan analogi dunia nyata (antre konser, warung, ojol, kos).
- Kata yang di-highlight: angka, kata kerja nekat, kata kunci perasaan ("nekat", "ngotot", "FOMO").
- Kata khas akun referensi yang JANGAN dipakai: nama bisnis "Bertindak Digital", frasa
  "Menurut kami di ...", "biar makin jago bisnis".

## Visual dan kamera (arahan konkret untuk sutradara-3d)
Gaya dunia:
- SATU diorama isometrik 3D low-poly gaya mainan/clay untuk seluruh video, mengambang di ruang
  krem: lempeng tanah dengan sisi coklat (#825F5C) terlihat saat zoom-out, permukaan rumput
  (#B2B79C / #D3DABB), jalan abu (#8A8F8C), trotoar abu terang, pohon bola hijau, tiang lampu,
  gedung kaca biru yang memudar ke krem di bagian atas (fog krem #F6E3D3).
- Tokoh: figur mainan kepala bola, badan kapsul, kaos warna-warni (merah, kuning, hijau, ungu,
  oranye), sebagian berhijab (kepala bola + kerudung kerucut), petugas rompi oranye. Nomor dada
  putih kecil = identitas peran. Tanpa wajah detail, cukup dua titik mata atau polos.
- Objek kunci di tengah (di referensi: gerbang merah + spanduk putih, barikade merah, cone oranye,
  jam digital). Untuk tema belanja online, padanan objek kunci: etalase/lapak raksasa berbentuk
  HP, troli/keranjang raksasa, kurir motor, gerbang "FLASH SALE" dengan jam hitung mundur,
  antrean figur di depan kasir. Semua tetap satu diorama (misal: jalan pertokoan + gudang + rumah).

Kamera (detektor shot mencatat 0 potongan karena perpindahan sudut dilakukan dengan gerak kamera
kontinu dan whip-pan berblur, bukan cut):
- Detik 0-10: wide isometrik tinggi (sekitar 45 derajat dari atas, FOV sempit, ortografis atau
  telefoto) memperlihatkan seluruh diorama; push-in pelan ke objek kunci.
- Tiap poin: 2-3 sudut, ganti sudut setiap 3-6 dtk. Jenis sudut yang dipakai: medium dekat
  rendah ke kerumunan tokoh (setinggi dada figur), sudut miring 3/4 ke spanduk, top-down ke jalan
  saat kartu muncul (latar tenang supaya kartu terbaca).
- Transisi antarsudut: whip-pan cepat 0,3-0,5 dtk dengan motion blur (di referensi terlihat di
  detik ~20, ~57, ~70). Tiru dengan tween kamera ease-in-out cepat + blur pass/afterimage ringan.
- Gerak di dalam shot: dolly pelan 1.0 -> 1.15, tokoh bergerak sederhana (melompat pagar,
  mengangkat tangan, berjalan beriringan).
- Saat kartu UI tampil, kamera bergeser sehingga objek penting ada di sisi kiri/kanan kartu dan
  latar agak blur (depth-of-field ringan).
- Penutup (CTA): zoom-out ke diorama utuh mengambang di krem, sama dengan pembukaan.
- Teks 3D di dunia: spanduk dengan tulisan (di referensi "CUT-OFF POINT 1 / KM 10,5 · TUTUP 06.30");
  kita pakai label 3D sendiri (misal "FLASH SALE 00:00", "GRATIS ONGKIR*", "STOK TINGGAL 3").
- Stamp 3D: kata besar merah tebal dengan outline putih, miring, pop di tengah (referensi:
  hook detik ~1,5, poin kerumunan, dan "FOLLOW" di akhir). Tiru dengan `stamp` script.json.

Palet adegan 3D (dari `palet` info.json): krem #F8E7D6 (29%), coklat tanah #825F5C (23%),
abu jalan #8A8F8C (21%), hijau rumput #B2B79C (18%), hijau muda #D3DABB (6%), kulit #F5D2AF (2%).
Aksen objek: merah #E63946 (gerbang/barikade), oranye #F4A261 (cone/rompi), biru kaca #7FB3E0.

## Teks di layar (nilai konkret untuk script.json: layout, style, captionStyle, warna hex)
```json
"layout": "framed",
"style": { "bg": "#F6E3D3", "accent": "#E63946", "highlight": "#FFD400", "captionStyle": "bg" }
```
- Layout `framed`: referensi punya pita krem di atas (sekitar 13%) berisi header hitam tebal,
  adegan memenuhi bagian tengah-bawah, footnote di bawah. Ini paling cocok dengan `framed`
  (imgbox top 250 px, tinggi 1430 px). Adegan 3D tetap bisa dipakai: frame 1080x1920 di-crop
  cover ke 1080x1430, jadi **sutradara-3d harus menjaga subjek di 70% tengah vertikal**
  (sekitar 245 px atas dan bawah akan terpotong).
  Catatan: ini berbeda dari default brand (`full` + `text`). Untuk video gaya referensi ini pakai
  `framed` + `bg`; kalau ingin konsisten dengan brand, `full` + `text` tetap boleh tapi hasilnya
  kurang mirip (header jadi kotak putih bertitik merah).
- Header per bagian (ganti setiap poin, `**..**` = merah):
  - hook: `"Kenapa **[subjek]** [kata kerja] **[kata kunci]**?"` (dua frasa merah, 2 baris)
  - janji: `"**4 trik psikologi** di baliknya"`
  - poin: `"**1** · [nama poin]"` (nomor merah, judul hitam)
  - rem: `"Tapi [X] tetap **[sikap]**"`
  - twist: `"Buat [penjual/dompetmu]: **ini menarik**"`
  - CTA: `"**Simpan** & **share** ke temanmu"`
- Caption: karaoke 2-4 kata per potongan, maksimal 2 baris, kata aktif berlatar kuning #FFD400
  teks hitam (`captionStyle: "bg"`). Kata beban makna masuk `highlight`.
- Kartu (muncul pop tepat saat kalimat dimulai, di tengah atas, menutupi sekitar 55% lebar):
  | Kegunaan di referensi | Jenis kartu kita | Contoh untuk belanja online |
  |---|---|---|
  | daftar yang sudah dikorbankan, item muncul berurutan | `checklist`, `reveal: "sequential"` | "UDAH DI KERANJANG": 3-4 barang |
  | isi kepala tokoh + stamp kecil | `note` | "DI KEPALA PEMBELI": "\"Sayang kalau nggak.\"" |
  | bar progres + angka merah besar | `progress` | "MAKIN DEKAT, MAKIN NGOTOT" diganti judul sendiri, misal hitung mundur flash sale |
  | feed teman + kartu "Kamu" abu-abu | `feed` | ulasan/unboxing teman vs "Kamu: belum checkout" |
  | tanda larangan | `sign` | "STOK HABIS" / "TERBATAS" |
  | alasan aturan (judul hijau, ikon centang) | `checklist` dengan `ttlColor: "green"` | "KENAPA ADA BATAS?" |
  | rangkuman pemicu dengan ikon bulat warna-warni | `list` | "4 PEMICU CHECKOUT" |
- Bubble tokoh (`bubble`): kalimat pendek 2-4 kata ("Ya udah, ikut...", "Tinggal dikit lagi...").
- Footnote (`source`): selalu ada di adegan yang membuat klaim. Format: `"Riset: [temuan singkat]
  ([Penulis], [tahun])"` atau `"Kejadian: [apa], [tanggal] ([media])"`. Hanya yang lolos
  pemeriksa-fakta.
- Stamp: hook (1 kata, contoh `"CHECKOUT **LAGI?**"`) dan 1 kali di tengah untuk poin paling
  emosional; tidak lebih dari 3 stamp per video.

## Suara (arahan untuk ElevenLabs: energi, tempo, saran speed)
- Audio referensi tidak bisa didengar langsung oleh agent ini (hanya transkrip). Dari transkrip:
  satu narator, tempo cepat (3,65 kata/dtk saat bicara), jeda pendek, intonasi bercerita
  dengan penekanan di angka dan kata "nekat/ngotot". Kesalahan transkripsi yang konsisten
  ("takat", "airabli", "elat-letelat") menandakan bicara cepat dan padat.
- Arahan: narator pria hangat-energik seperti teman yang cerita, bukan penyiar berita.
  Energi naik di hook dan twist, turun sedikit (lebih tenang) di bagian rem etis.
- ElevenLabs (`eleven_multilingual_v2`): `speed 1.1`, `stability 0.40`, `similarity_boost 0.8`,
  `style 0.30`. Kalau pelafalan kata asing ("checkout", "FOMO") kacau, turunkan speed ke 1.05.
- Cadangan edge-tts: `id-ID-ArdiNeural`, rate `+15%`.
- Musik: tidak terkonfirmasi dari bahan analisis. Kalau dipakai, backsound instrumental ringan
  (lo-fi/ukulele) dengan volume rendah (`--music`, otomatis 0,12); suara tetap dominan.

## Caption dan cover (pola yang terlihat, kalau ada)
- Caption Instagram referensi tidak tersedia (sumber hanya file video dari WhatsApp).
- Cover yang paling kuat dari referensi: frame hook, yaitu diorama wide + header pertanyaan
  dua baris dengan 2 frasa merah ("Kenapa [subjek] nekat [aksi]?") di pita krem atas.
  Rekomendasi tim-sosmed: cover = frame detik 0,5-1,5 dengan header pertanyaan, tanpa caption
  karaoke, tanpa stamp yang menutupi objek.
- Caption posting: buka dengan pertanyaan hook yang sama, lalu daftar singkat nama poin, ajakan
  komentar "Kamu paling sering kena yang nomor berapa?", lalu CTA brand dan maks 5 hashtag
  (wajib #faktaunik).

## Topik (jenis topik yang cocok dengan gaya ini)
- Kejadian/kebiasaan massal orang Indonesia yang terlihat tidak masuk akal, lalu dijelaskan dengan
  3-5 bias psikologi yang punya riset jelas.
- Untuk pesanan ini (psikologi belanja online), sudut yang cocok:
  - kenapa kita begadang demi flash sale tanggal kembar (urgensi waktu, kelangkaan, ikut-ikutan);
  - kenapa keranjang penuh tapi jarang dibayar (keranjang sebagai "wishlist" dan rasa memiliki);
  - kenapa "gratis ongkir minimal belanja" bikin nambah barang (goal-gradient, ambang)
    (hati-hati: analogi ini sudah dipakai referensi, jadi kalau dipakai harus jadi topik utama
    dengan contoh, angka, dan visual sendiri, bukan meniru adegan keranjang Rp15.000);
  - kenapa paylater/cicilan 0% bikin belanja kerasa nggak sakit (pain of paying);
  - kenapa ulasan bintang 4,8 lebih dipercaya daripada 5,0.
- Twist yang pas untuk akun kita: "Buat penjual ini menarik" (sesuai pilar bisnis) atau
  "Buat dompetmu: ini cara nangkisnya" (sudut konsumen). Pilih salah satu per video.

## Yang tidak bisa ditiru persis dan penggantinya
| Ciri referensi | Kendala di mesin | Pengganti terdekat |
|---|---|---|
| Caption berupa pil merah (latar #E5484D) per baris, teks putih, kata aktif kuning | `frame.html` hanya punya teks putih ber-outline hitam + kata aktif kuning (`bg`) | pakai `captionStyle: "bg"`; selisih kecil. Usulan ke pemilik: tambah opsi captionStyle `pill` (jangan ubah skill dari episode) |
| Caption di sekitar 65% tinggi layar, tepat di bawah kartu | posisi caption tetap (framed: bottom 330 px, sekitar 83%) | terima posisi bawaan; sutradara menjaga objek penting di atas garis 75% |
| Footnote dalam kotak putih membulat di atas adegan | framed menaruh source di pita krem bawah | sudah setara secara fungsi, tetap terbaca |
| Judul kartu oranye (feed) dan hitam/merah/hijau | `ttlColor` hanya `red`/`green`, feed dan list otomatis merah | feed pakai merah; tidak ada oranye |
| Stamp 3D miring dengan outline putih ("NEROBOS!") | `stamp` adalah teks 2D datar di tengah | `stamp` script.json, atau label 3D teks extrude di scene kalau sutradara sempat |
| Stamp kecil di dalam kartu ("FOMO", "SUSAH BERHENTI", "TELAT YA TELAT") | kartu tidak punya slot stamp | tulis di field `sub`/`big` kartu, atau `stamp` pendek bersamaan |
| Whip-pan berblur antarsudut | tidak ada efek blur bawaan | tween kamera cepat 0,35 dtk + afterimage/blur pass di Three.js |
| Ilustrasi berdetail tinggi (outline halus, ratusan figur) | render Three.js otomatis, waktu render terbatas | 15-30 figur instanced low-poly, outline lewat EdgesGeometry atau toon material |
| Suara asli | tidak bisa dicek telinga dari bahan analisis | ElevenLabs pria energik, speed 1.1 |

## Larangan (agar tidak menjiplak: kalimat, judul, dan visual khas yang harus diubah)
- Jangan memakai kejadian JRF/pelari/pagar cut-off, gerbang "CUT-OFF POINT 1", spanduk
  "KM 10,5 · TUTUP 06.30", jam digital lomba, atau barikade lari sebagai set.
- Jangan menyalin kalimat referensi, termasuk: "Ratusan ... dikabarkan ...", "Ini 5 jebakan
  psikologi di baliknya", "makin banyak yang udah dikorbankan, makin susah berhenti",
  "tinggal belanja 15 ribu lagi, gratis ongkir", "Telat ya telat", "Tapi sebagai pebisnis,
  kejadian ini menarik", "pakai ini buat bantu pelanggan ambil keputusan, bukan buat jebak mereka",
  "share ke temenmu yang punya usaha tapi masih rugi", "Follow, biar makin jago bisnis".
  "Yuk, kita ulik" juga diganti (misal "Kita bedah satu-satu.").
- Jangan memakai judul kartu referensi persis: "YANG UDAH DIKORBANKAN", "DI KEPALA PELARI",
  "MAKIN DEKAT, MAKIN NGOTOT", "FEED APLIKASI LARI", "KENAPA ADA CUT-OFF?", "5 PEMICU ORANG BELI".
- Jangan memakai urutan 5 poin yang sama (sunk cost -> goal-gradient -> FOMO/loss aversion ->
  ikut kerumunan -> reaktansi) dengan sitasi yang sama (Arkes & Blumer 1985; Kivetz, Urminsky &
  Zheng 2006; Kahneman & Tversky 1979; Milgram, Bickman & Berkowitz 1969; Brehm 1966).
  Bias yang sama boleh muncul kalau relevan, tapi maksimal 2 dari daftar itu per video, dengan
  contoh dan sumber yang sudah diverifikasi ulang oleh pemeriksa-fakta.
- Jangan menyebut nama bisnis referensi ("Bertindak Digital") atau meniru sikap "menurut kami di
  ..."; pakai suara brand "Studio Kenapa" dan CTA dari brand.json.
- Yang BOLEH ditiru: struktur (hook kontras -> pertanyaan -> poin bernomor -> rem etis -> twist
  -> CTA), ritme, tata letak, palet, jenis kartu, dan gaya dunia diorama mainan.
