# Gaya referensi: ac-bikin-sendiri (Gaya 3, "Kita bikin sendiri")
Diambil dari: 1 video, `Pantes outdoor AC niupin angin panas- AC nggak bikin dingin, dia mindahin panas dari kamarmu ke .mp4`
(81,3 dtk, 720x1280, 30 fps), topik cara kerja AC. Dibedah dari transkrip, info.json (29 potongan shot),
2 lembar frame tiap 1,5 dtk, lembar potongan, dan 4 frame penuh.

## Ringkasan
Kekuatan video ini ada di PERANGKAT NARASINYA: penonton tidak diceramahi "AC itu terdiri dari...", tapi
diajak MEMBANGUN AC sendiri. Setiap langkah adalah solusi yang gagal sebagian, dan kegagalannya memaksa
langkah berikutnya: es balok + kipas (cair, becek, beli lagi) -> kain basah, menguap seperti keringat
(kamar jadi lembap) -> cairan yang gampang menguap dikurung di pipa (refrigeran) -> kompresor -> kipas luar
membuang panas -> tekanan diturunkan -> muter lagi. Karena tiap komponen lahir dari masalah, penonton
paham KENAPA komponen itu ada, bukan sekadar namanya. Setelah mesinnya jadi, video memanen tiga hadiah:
mitos yang runtuh beserta manfaat praktisnya (freon tidak habis, hanya bocor), fakta kecil sehari-hari
(air yang menetes = embun seperti gelas es teh), dan satu kalimat tesis yang bisa diceritakan ulang
("AC nggak bikin dingin, dia mindahin panas"). Penutupnya payoff yang memberi rasa pencapaian:
"Selamat, kamu udah bikin AC." Visual 3D render lembut (kamar hangat, figur kayu low-poly, cutaway rumah)
berganti shot cepat (rata-rata 2,7 dtk) mengikuti tiap langkah.

## Format
| Ciri | Referensi | Untuk kita |
|---|---|---|
| Durasi | 81,3 dtk | **55-75 dtk** (target sekitar 68), padatkan langkah naif |
| Kata | 208 | 145-175 kata, **maksimal 175** termasuk kalimat pembuka dan penutup brand |
| Tempo | 3,16 kata/dtk saat bicara, 2,56 rata-rata | sama: cepat-santai, jeda pendek |
| Jeda | 0,3-0,6 dtk antarkalimat | `pauses`: default 0,3, setelah tanya 0,5, akhir adegan 0,25 |
| Kata pertama | detik 0,0, tanpa kartu judul | `intro_cover.sec` 0 (tanpa kartu judul di video; kalau mesin menolak 0, pakai 0,8) |
| Shot | 29 potongan, 2,7 dtk per shot | ganti shot tiap 2,5-4 dtk, satu shot per langkah narasi |
| Ekor | 0,6 dtk | `tail` 1,2 (setelah kalimat penutup brand) |

## Struktur naskah (template, tiru polanya, jangan kalimatnya)
Aturan studio menimpa referensi: kalimat pembuka brand (`brand.json produksi.kalimat_pembuka`, sekarang
"Kamu tau ga?") selalu PERTAMA, lalu hook "kita bikin sendiri". Payoff "Selamat, kamu udah bikin X"
tepat SEBELUM kalimat penutup brand (`produksi.kalimat_penutup`). Pertanyaan "habis ini mau kita bongkar
apa?" dari referensi DIBUANG karena sudah diwakili kalimat penutup brand ("follow buat bongkar benda lainnya").

```
0,0-1,2   PEMBUKA BRAND     "[kalimat_pembuka]"
1,2-6     HOOK PERTANYAAN   "Kenapa [fenomena sehari-hari yang ditanya judul]?" + "Yuk, kita bikin [benda] sendiri."
                            (pertanyaan = judul/cover; JANGAN buka dengan "X + Y = [benda]" kalau secara teknis
                             itu benda lain, misal es + kipas sebenarnya pendingin evaporatif, bukan AC)
6-13      PERCOBAAN 1 NAIF  "Cara paling gampang: [solusi polos]. Tapi [masalah 1], [masalah 2]."  (maks 2 kalimat)
13-21     PERCOBAAN 2       "Jadi kamu ganti pakai [solusi lebih pintar]. [Prinsip], kayak [analogi tubuh/dapur].
                             Masalahnya, [efek samping yang membuat prinsip itu macet]."
21-44     SOLUSI ASLI       satu kalimat per komponen, tiap komponen menjawab masalah sebelumnya:
                             "Jadi kamu pakai [bahan/komponen], terus kamu [aksi], biar [alasan]."
                             -> "[Komponen 2] [aksi]..." -> "[Komponen 3]..." -> "...begitu terus." (loop siklus)
                             nama teknis (freon, kompresor, termostat) disebut SETELAH fungsinya dijelaskan
44-48     JAWAB HOOK        "Makanya [fenomena di hook]."  (tepat saat shot menunjukkan bagiannya)
48-55     MITOS + MANFAAT   "Jadi [mitos populer] itu nggak benar. [Fakta]. Kalau [situasi praktis], [tindakan bijak]."
                             nada netral, tanpa menuduh profesi ("teknisinya nakal" DILARANG)
55-61     BONUS SEHARI-HARI "Terus [hal kecil yang tiap hari dilihat]? Itu [penjelasan], kayak [analogi benda dapur]."
61-65     TESIS             "Jadi [benda] nggak [anggapan umum], dia [kerja sebenarnya dalam satu kalimat]."
65-67,5   PAYOFF            "Selamat, kamu udah bikin [benda]."
67,5-72   PENUTUP BRAND     "[kalimat_penutup]"  -> kamera kembali ke shot pembuka (loop)
```
Hitungan kata per bagian (patokan): hook 12, naif 15, percobaan 2 25, solusi asli 55, jawab hook 6,
mitos 20, bonus 18, tesis 12, payoff 5, pembuka + penutup brand 13. Total sekitar 180, pangkas ke <=175.

### Pemadatan dibanding referensi (wajib)
- Referensi memakai 20 dtk untuk es + kain basah + kelembapan. Kita maksimal 15 dtk: percobaan naif cukup
  "solusi + 2 masalah" dalam 1-2 kalimat; percobaan 2 memuat prinsip DAN masalahnya.
- Gabungkan langkah yang bersebelahan dalam satu kalimat kalau tidak butuh visual baru.
- Mitos dan bonus masing-masing maksimal 2 kalimat.

### Slot "mitos yang dibongkar + manfaat praktis"
Wajib ada satu. Polanya: mitos populer -> fakta dari mesin yang barusan "kita bangun" -> apa gunanya buat
penonton (hemat uang, aman, awet). Klaim mitos harus lolos pemeriksa-fakta dengan sumber.
Contoh pola netral untuk AC: "Freon itu nggak kepakai, cuma muter. Jadi kalau dibilang freonnya habis,
wajar kalau kamu tanya dulu: bocornya di mana? Bocornya yang perlu ditambal, bukan cuma diisi ulang."

### Contoh pola hook (bahasa Indonesia, bukan kalimat referensi)
- AC: "Kamu tau ga? Kenapa unit AC di luar malah niupin angin panas? Yuk, kita bikin AC sendiri."
- Kulkas: "Kamu tau ga? Kenapa belakang kulkas anget? Yuk, kita bikin kulkas sendiri."
- Termos: "Kamu tau ga? Kenapa air di termos masih panas sampai besok pagi? Yuk, kita bikin termos sendiri."
- Magic com: "Kamu tau ga? Gimana magic com tahu nasinya udah matang? Yuk, kita bikin sendiri."
- Dispenser: "Kamu tau ga? Kenapa galon di dispenser suka bunyi blubuk sendiri? Yuk, kita bikin dispenser sendiri."

### Contoh rangka singkat untuk benda lain (kulkas)
naif: kotak + es batu (es cair, harus diganti) -> percobaan 2: dinding tebal biar dingin awet (tapi lama-lama
tetap hangat, panas masuk terus) -> solusi asli: cairan gampang menguap di pipa dalam kotak, kompresor,
kisi-kisi di belakang membuang panas, tekanan diturunkan, muter -> jawab hook: "Makanya belakang kulkas
anget." -> mitos + manfaat (kandidat, wajib dicek fakta: jarak kulkas ke tembok, makanan panas dimasukkan
langsung) -> bonus (bunga es di freezer = uap air dari udara yang membeku) -> tesis "kulkas nggak bikin
dingin, dia mindahin panas dari dalam kotak ke dapurmu" -> payoff -> penutup brand.

## Gaya bahasa
- Sapaan "kamu" dan sudut pandang orang kedua yang AKTIF: "kamu taruh", "kamu ganti", "kamu kurung",
  "kamu teken". Penonton adalah pembuatnya, bukan pendengar.
- Sangat santai: "kalo", "nggak", "nguap", "kebuang", "netes", "teken", "muter", "diturunin", "begitu terus".
- Kalimat pendek 5-12 kata, satu aksi per kalimat. Penghubung khas: "Tapi ...", "Jadi kamu ...",
  "Terus ...", "Makanya ...", "Habis ..., ...", "Kayak ...".
- Analogi dari tubuh dan dapur: keringat, gelas es teh. Satu analogi per konsep, tidak ditumpuk.
- Tanpa angka teknis berat, tanpa nama ilmiah sebelum fungsinya dipahami.
- Tanpa menuduh atau merendahkan profesi/kelompok. Kritik diarahkan ke kebiasaan, bukan ke orang.

## Visual dan kamera (sutradara-3d)
- Gaya 3D: **lembut** (`templates/three/chair-example.html`): bahan matte, cahaya hangat, DOF, blur gerak.
  Bukan toon-hud: referensi tidak memakai garis tinta, HUD, atau panel skema; tampilannya render realistis-lembut.
- Tiga dunia, berganti sesuai babak narasi:
  1. **Kamar hangat** (percobaan naif dan percobaan 2): dinding krem jingga (#F0D9AD, cahaya matahari sore
     dari jendela kayu berteralis), lantai keramik terang, jam dinding, kalender dinding, kipas berdiri,
     meja kayu gelap, kursi hijau (#5FA67A). Panel digital di dinding "30°C / 86%" yang angkanya naik
     saat kamar lembap (data diegetik, mudah dibaca, layak ditiru).
  2. **Kamar dingin** (solusi asli bagian dalam): dinding abu kebiruan (#A9B4C2, langit-langit #4E5A6E),
     unit AC dalam yang bisa tembus pandang memperlihatkan pipa/sirip.
  3. **Cutaway rumah** (bagian luar dan tesis): rumah putih atap genteng, pipa menempel di dinding, unit
     outdoor di atas alas beton, rumput bergaris, irisan tanah cokelat di bawah, langit biru berawan.
     Tesis memakai potongan melintang rumah: figur rebahan di dalam, PITA PANAS jingga bergaris (#F28C3A)
     keluar dari unit dalam lalu turun ke unit luar (shot paling kuat, wajib ditiru dengan cara kita).
- Karakter: referensi memakai manekin kayu. Kita pakai figur low-poly gaya mainan (kepala bola, badan kapsul,
  kaos kuning mustard #E8B04A supaya beda dari referensi, celana krem, tanpa topi pantai). Ekspresi lewat pose: kipas-kipas leher, membungkuk
  ke ember, mendongak ke AC, berkacak pinggang. Figur kedua (seragam biru tua) untuk adegan teknisi,
  netral, berdiri berdampingan, tidak dijadikan "penjahat".
- Partikel = bahasa visual utama: titik jingga/krem = panas, titik putih kebiruan = uap/dingin. Partikel
  mengalir sepanjang pipa menunjukkan siklus. Pipa diberi tanda putus-putus bergerak (arah aliran).
- Kamera: tiap langkah narasi = satu shot (2,5-4 dtk), dolly pelan di dalam shot, potongan keras atau
  whip-pan pendek antarshot. Sudut setinggi mata di kamar, 3/4 atas untuk cutaway rumah.
- Close-up WAJIB terbaca: jangan close-up abstrak (kompresor referensi tampak seperti mata). Tampilkan
  kompresor dalam unit outdoor yang tembus pandang, dari jarak yang masih memperlihatkan pipa masuk/keluar,
  plus label pil "kompresor" dan partikel yang memadat (gas ditekan) lalu berubah jingga (panas).
- Pembuka dan penutup memakai shot yang sama (atau shot cutaway rumah) supaya video berputar ulang.

## Teks di layar (script.json)
- `layout: "full"`, `style`: `captionStyle "text"`, `captionSize 50`, `captionMaxWords 4`,
  `captionMaxChars 26`, `captionBottom 600`, `watermark "auto"`, `highlight "#FFD27A"`, `accent "#F28C3A"`.
- Caption referensi: putih tebal sans, bayangan tipis, per frasa 1-4 kata, tanpa kotak, letak sekitar 65%
  dari atas (di dada figur), satu baris. Kata aktif kita beri highlight kuning lembut (referensi polos).
  Tanpa `shade` (latar sudah terang dan hangat).
- Tanpa header, tanpa kartu UI, tanpa stamp: video ini bersih, informasinya ada di dunia 3D.
- Label 3D: pil putih kecil dengan nama komponen ("kompresor", "kipas luar", "pipa dingin"), muncul
  HANYA saat komponen itu diucapkan. **Larangan: label/caption tanpa konteks** (referensi menulis
  "AC pertama · Willis Carrier, 1902" tanpa disebut di narasi, membingungkan). Setiap teks di layar
  harus diucapkan atau langsung dijelaskan di detik yang sama.
- Footnote sumber kecil di bawah hanya untuk klaim mitos/angka (`sourceBottom 205`).

## Suara
Suara dipilih di aplikasi studio (Gemini lewat akun), jadi di sini hanya arah:
- Energi: santai, ramah, seperti teman yang sedang ngajak ngoprek; sedikit tersenyum, tidak hype.
- Tempo: cepat-santai (sekitar 3,1 kata/dtk saat bicara), jeda pendek antarlangkah, jeda sedikit lebih
  panjang setelah pertanyaan hook dan sebelum tesis. Nada naik di "Tapi ..." (masalah), turun mantap di
  tesis, hangat di "Selamat, kamu udah bikin ...".
- Nilai `elevenlabs` (speed 1,05) dan edge (`+8%`) di gaya.json hanya untuk cadangan.
- Musik: pad hangat tipis dari awal (`ambient`), sekitar 15 dB di bawah suara. SFX lembut otomatis
  (`sfx_auto`): whoosh saat ganti dunia, pop saat label muncul, desis pelan saat gas ditekan, tetes air
  di bagian bonus, ding lembut di payoff.

## Caption dan cover
- Video referensi tidak punya kartu judul; judul unggahannya berbentuk "Pantes [fenomena]: [tesis]".
  Kita: cover Instagram `classic` dari shot cutaway rumah dengan pita panas, judul berbentuk pertanyaan
  hook ("Kenapa **[fenomena]**?"), kicker opsional "KITA BIKIN SENDIRI".
- Baris pertama caption IG: pertanyaan hook atau tesis ("[Benda] nggak [anggapan], dia [kerja sebenarnya]").
  CTA tambahan sesuai brand.json di caption, bukan di video.

## Topik
Benda/alat rumah tangga yang bekerja lewat proses yang bisa "dibangun bertahap" dari solusi polos, dan
punya miskonsepsi populer: kulkas, dispenser panas-dingin, termos, magic com, kipas angin, setrika uap,
water heater, kompor gas, panci presto, mesin cuci (pengering), toren air, pompa air, lampu LED, powerbank.
Syarat: ada fenomena sehari-hari untuk hook, ada mitos yang bisa dicek, ada fakta kecil untuk bonus.

## Yang tidak bisa ditiru persis dan penggantinya
- Render referensi tampaknya dari mesin path-tracing (GI, bayangan lembut, rumput detail). Kita pakai
  template render lembut Three.js: hemisphere + directional hangat, DOF, rumput sebagai bidang hijau
  bertekstur garis; mirip pada jarak normal, kurang detail di close-up (makanya close-up dibatasi).
- Manekin kayu berengsel: diganti figur mainan low-poly dengan pose sederhana (rotasi lengan/kepala).
- Pita panas jingga bergaris: dibuat dengan TubeGeometry + tekstur garis bergerak; bisa ditiru.
- Branding "HOWCOME" di kaos dan kalender: diganti watermark teks akun (`watermark "auto"`).
- Musik dan suara asli tidak dianalisis mendalam; diganti pad sintetis dan suara pilihan aplikasi.

## Larangan (anti jiplak)
- Jangan memakai kalimat referensi: "Kalo kamu taruh es balok di depan kipas, kamu udah punya AC",
  "dia nakal tuh", "kayak gelas es teh, tinggal dialirin keluar", judul "Pantes outdoor AC niupin angin panas".
  Tesis dan payoff boleh mengikuti POLA ("[benda] nggak ..., dia ..."; "Selamat, kamu udah bikin ...")
  dengan kata-kata sendiri.
- Kalau membuat ulang topik AC, ubah urutan percobaan (misal mulai dari kipas + air, bukan es balok),
  ganti analogi bonus, dan ganti set (bukan kamar jendela kayu + kalender + kursi hijau yang sama persis).
- Jangan memakai nama "HOWCOME", topi pantai + kaos biru yang identik sebagai figur utama, atau rumah
  dengan panel surya yang sama sebagai shot tesis; bedakan warna dan bentuk.
- Jangan menuduh profesi, jangan menampilkan label sejarah/nama orang tanpa konteks.
