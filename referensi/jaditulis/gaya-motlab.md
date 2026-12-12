# Gaya 177 — JadiTulis (Coretan Tangan)

Ringkas: Video penjelas tegak yang seluruhnya "digambar dengan bolpoin" di halaman buku tulis krem bergaris. Semua garis biru bolpoin, bidang diisi warna pucat dengan arsiran miring, judul ditulis tangan di atas sapuan stabilo kuning, dan caption ditulis tangan di kertas tempel (sticky note) kuning dengan kata yang sedang diucapkan dilingkari merah. Ceritanya dibawakan sepasang tokoh chibi (kepala besar, mata bulat berkilau) berwarna "Merah-Kuning Cabai": "kamu" si cewek berponi bob, dan temannya si cowok berkacamata. Kertasnya tidak pernah bergerak; yang bergerak hanya gambar di atasnya. Suara ceria bertenaga, efek suara hemat, tanpa musik latar, dan video berputar mulus (frame terakhir = frame 0).

Cocok untuk: satu pertanyaan "kok bisa?" dari keseharian (tubuh, rumah, dapur, cuaca, HP, hewan, benda), mitos vs fakta, cara kerja benda, "gimana kalo…" (simulasi), masalah sehari-hari yang perlu solusi, suasana kampung/komplek, cerita lucu berpelajaran. Tidak cocok: berita duka, bencana, kriminal, politik, pengobatan/diagnosis mandiri, topik yang ilmuwan masih berdebat, data yang cepat usang (harga, tren), apa pun yang butuh foto asli atau peta rinci.

Aturan tampilan lengkap: `asli/gaya.md`; rujukan: `asli/referensi/`; kode: `asli/kode/`.

Lisensi: Paket berbayar pemilik: dipakai hanya di komputer ini, jangan dibagikan atau diunggah. (Video hasilnya boleh diunggah pemilik; file paketnya tidak.)

## Palet
Kertas (selalu, di setiap adegan, tidak ikut zoom/geser):
- Kertas krem `#FCFBF4`; garis buku biru `rgba(120,160,215,.55)` 2 px tiap 56 px mulai y 230; garis margin merah `rgba(215,38,61,.55)` 3 px di x 110; enam lubang binder `#E9E6DA` r 16 di x 50, y 300 + i·260. Halaman bersih: tanpa noda kopi, tanpa bintang coretan (pemilik paket, 16-11-2026).

Tinta:
- Bolpoin biru `#2B4C9B` = SEMUA garis tepi, teks biasa, panah. Garis tangan 4–4,5 px, ujung dan sambungan bulat, digambar dua kali (tebal penuh, lalu setengah tebal α .55 dengan goyangan acak ±1–2,5 px) supaya terasa seperti bolpoin.
- Merah `#D7263D` = kata kunci, lingkaran di sekelilingnya, garis bawah judul, peringatan.
- Stabilo kuning `rgba(255,233,60,.78)` = di belakang judul dan label.
- Hijau `#2E9E4A` = "aman/oke", rumput. Oranye `#F08A24` sesekali.
- Arsiran `rgba(43,76,155,.22)`, garis 2,5 px tiap 13 px, miring ±48°.
- Kertas tempel caption `#FFF59A`; iris mata `#3A5BB8`.

Isi bidang: warna benda dicampur 30 % ke putih (versi pucat), digeser (−3, 3) px dari garisnya seperti cat yang meleset, lalu diarsir, lalu garis biru dobel di atasnya.

Tokoh "Merah-Kuning Cabai" (jangan ditukar):
- Kamu (cewek, tokoh utama): kulit `#FFE6D2`, rambut bob merah bata `#8A2A1A`, atasan merah `#FF2D2D`, bawahan kuning `#FFC400`, pita pink `#E94F64`.
- Teman (cowok): kulit `#F0C8A4`, rambut hitam jabrik `#1A1A1A`, kacamata bulat, atasan kuning `#FFC400`, bawahan merah `#E01E1E`.
- Tetangga siap pakai (satu aksen masing-masing, tidak meniru merah-kuning pasangan): Bu Rini (sanggul `#3B2A20`, atasan teal `#2BB3A3`, bawahan ungu `#6A4FC4`), Pak Darto (rambut abu `#6A6A6A`, kumis, kemeja biru `#3D8BFF`), Mang Ujang tukang sayur (caping bambu, handuk di leher, kaos hijau `#2E9E4A`, celana `#8B5A2B`), Dimas anak kecil (kaos oranye `#FF8A00`, celana `#2B4C9B`).
- Warna rumah contoh: dinding `#7FC8F8 #FFB4A2 #B8E07A #FFD27A`, atap `#D7263D #F08A24 #2BB3A3`.

## Tipografi
- Semua huruf tulisan tangan. Paket aslinya memakai Kalam (unduhan Google, TIDAK dipakai di sini). Di MotionLab pakai font sistem Windows **`"Segoe Print"`** 700 (paling mirip Kalam; sudah dicoba di contoh-5..7), cadangan `"Ink Free"`, `"Comic Sans MS"`, `cursive`. Alternatif dari `<STUDIO>/assets/fonts/`: `"Caveat"` 700 (lebih sempit, untuk judul panjang). Satu keluarga huruf untuk satu video. Segoe Print lebih lebar dari Kalam: ukur teks dengan `measureText` dan kecilkan bila melewati batas.
- Judul (`jtTitle`): baris kecil 48 px biru di atas (y −62), kata besar maks 104 px MERAH di atas sapuan stabilo kuning (miring −0,02 rad, lebar teks + 40), lebar maks 900 px (huruf dikecilkan otomatis), garis bawah merah 4 px tergambar dalam 0,35 dtk. Posisi bawaan y 330 (pusat kata besar ±358). Judul dihitung sebagai satu-satunya label adegan itu.
- Label (`jtTag`): 46 px (40–56) di atas strip stabilo, miring ±0,03; versi `alt` berwarna merah; boleh dengan panah bolpoin ke benda. **Maks satu label per adegan, kebanyakan adegan tanpa label.** Label hanya menambah yang tidak dikatakan gambar dan caption: nama, angka, istilah. Jangan label yang mengulang kata yang diucapkan.
- Tulisan bebas (`jtText`): bunyi "kring! kring!" 58 px merah, isi gelembung 44–64 px, tanda "!" 110 px merah, catatan pinggir kecil miring.
- Caption: 72 px tebal (lihat Caption).
- Sampul: judul 88 px di atas stabilo, satu `*kata kunci*` merah dilingkari, stiker kertas tempel 54 px merah di (700, 1560); boleh pil biru kecil di atas judul (eyebrow 40 px putih).

## Gerak & kamera
- **Kertas diam.** Zoom dan geser hanya gambar di atasnya (`ctx.translate/scale` di sekitar isi, atau kamera kunci). Dorong masuk (push-in) ke kata kunci; tarik mundur untuk "gong".
- **Muncul = digambar**: garis, panah, dan lingkaran tergambar dari ujung ke ujung (progres 0→1 pada kata), stabilo menyapu dari kiri, benda kecil "pop" dengan lonjakan (back ease, 0,25–0,3 dtk). **Hilang = dicoret** beberapa goresan cepat lalu pudar, atau memudar. Tidak ada yang muncul dalam satu frame.
- **Tokoh chibi** (`chibi(x, tanahY, H, o)`): kepala ±47 % tinggi badan (r = H·0,235), badan pendek, selalu bersepatu. Mata besar berkilau iris biru, pipi merona, tanpa hidung. Ekspresi angka 0..1 yang dibaurkan: `happy` (mata ^ ^, senyum lebar), `shock` (mata bulat pupil kecil, mulut O), `sad` (alis cemas, cemberut), `blink`, `mouth` (bicara mengikuti waktu kata), `look:[x,y]`, `tilt`, `bob`, `lean`, plus `sweat` dan `steam`.
- **Lengan**: dua ruas, `a` = ayunan lengan atas (0 diam … 2,8 lurus ke atas), `b` = tekukan siku. Pose siap pakai: `rest hip chest chin wave cheer point present up fan shrug`. Ganti pose selalu dibaurkan (`jtArmMix`), tidak pernah lompat dalam satu frame. Benda dipegang di tangan sisi benda itu, tangan di samping kepala atau di bawah dagu, tidak pernah menutup wajah.
- **Selalu hidup**: tiap tokoh punya napas/ayun 4 px, kedip acak, miring kepala ±0,03 (`jtIdle(t, seed)`, seed berbeda tiap tokoh); minimal satu gestur per kalimat.
- **Ukuran tokoh**: berdua di belakang meja H 520–600; berdua badan utuh H 600–650; satu tokoh besar H ±860; close-up H 800–1100 (wajah di y 700–900); grup enam = dua baris (belakang H ±440 kaki di y ±960, depan H ±500 kaki di y ±1230).
- **Adegan luar ruang (aturan contoh yang disetujui)**: badan utuh dengan sepatu di atas garis tanah bolpoin; gambar diletakkan rendah (geser semua ke bawah 150–200 px, kaki di y ±1400–1430); langit digambar di atas (awan garis, burung "^ ^", kabel listrik dengan burung, layangan, matahari); jalan (garis tengah putus-putus, tutup got, trotoar, paving) atau rumput (rumput "^", batu pijakan, bunga kecil) diisi sampai bawah halaman. Tidak ada setengah halaman kosong. Badan hanya terpotong bila ada alasan nyata: meja, pagar/gerobak padat di depan, atau close-up.
- **Tempat** (warung, kamar, laut, sekolah) digambar dengan bolpoin di kertas: beberapa garis, papan nama, jendela, ombak. Jangan pernah langit berwarna, gradien, atau foto di belakang halaman.
- **Diagram/mekanisme** seperti catatan buku sekolah: potongan benda digambar bolpoin, panah tergambar pada kata, angka tulisan tangan, lingkaran merah di bagian kunci, catatan pinggir kecil miring. Informasi duduk di kertas, bukan di kartu putih atau pil HUD.
- **Benda tidak boleh placeholder**: tiap benda utama punya ≥ 3 bagian bernama, isi pucat + arsiran; kalau hidup, beri wajah (dua titik mata + senyum biru) dan gerak kecil.
- **Transisi antar babak**: halaman dibalik (halaman lama naik dengan bayangan lengkung, halaman baru di bawahnya), sapuan coretan bolpoin, atau zoom masuk ke lubang/lingkaran yang digambar; crossfade ≥ 0,3 dtk bila komposisi sangat beda. Jangan whip pan. Ganti adegan di jeda suara.
- **Loop**: frame terakhir = frame 0 (kamera, pose, judul hook sama; caption sudah hilang). Gerak kembali ke frame 0 dikunci ke akhir video, bukan detik tetap. Tanpa kartu penutup dan tanpa "ting" penutup.

## Tempo & struktur
- 30 fps (paket asli 60 fps dan dipercepat 1,15x; di MotionLab tidak, tempo mengikuti narasi dari aplikasi). Target bawaan **±60 dtk** (±110 kata pada tempo ekspresif ±1,9 kata/dtk); lebih panjang hanya kalau rantai sebab-akibatnya memang tidak muat 2–3 langkah; ikuti batas maksimal di `data/brand.json`.
- Kerangka lima bagian: Pertanyaan 0–5 dtk (hook, pertanyaan jelas terdengar sebagai pertanyaan: situasi → jeda pendek → "Kok bisa?!") · Jawaban singkat 5–15 dtk (1–2 kalimat) · Penjelasan 15–40 dtk (2–3 langkah, satu kalimat per langkah, berupa aksi bukan daftar) · Contoh sehari-hari 40–50 dtk (perbandingan yang mekanismenya benar-benar sama) · Penutup 50–60 dtk (satu kalimat, tanpa fakta baru, punchline yang menyambung ke kalimat pertama; jangan berakhir dengan kata sambung menggantung, loop lewat gambar).
- Satu "gong" (momen paling mengejutkan, sekitar 60–75 % durasi): adegan tenang sebelumnya, jeda, lalu gambar terbesar + lingkaran merah + efek benturan.
- Kail kecil baru tiap 10–15 dtk ("tapi…", pertanyaan baru). Gambar berubah kira-kira tiap 2 dtk; tidak ada adegan informasi < 1,5 dtk; tidak ada ≥ 2,5 dtk yang hanya bergerak diam-diam.
- Tabel adegan: tiap baris menyebut ukuran shot (Sangat jauh / Jauh / Sedang / Dekat / Sangat dekat); dua adegan bertetangga tidak boleh sama; tiap video punya satu Sangat dekat dan satu Sangat jauh. Satu ide per adegan; **gambar menunjukkan apa yang sedang diucapkan**, bukan adegan berikutnya.
- **Energi**: tiap adegan diberi satu energi (penasaran · tegang · kaget · heboh · misterius · lega · lucu · kagum); dua adegan bertetangga tidak boleh sama. Naskah tidak boleh datar: satu kata KAPITAL per adegan, `!`/`?!`, `...`, bunyi tiruan (DUAR, SYUUUT), reaksi ("Lho?!", "Hah?!"), tag ekspresi ±1 per 8–9 dtk dan tidak bertumpuk. Tidak ada bisik-bisik.
- **Cek fakta bertingkat** sebelum naskah: tiap angka/klaim diberi tingkat RESMI (sumber asli: standar, lembaga, jurnal, manual), MEDIA (berita/ulasan; boleh diucapkan longgar "sekitar", sumber di caption), atau DIMODELKAN (hitungan sendiri untuk animasi: tidak pernah diucapkan sebagai fakta, di layar hanya dengan "≈" atau "*ilustrasi"). Persen dibaca sesuai arah aslinya. Angka selalu diberi padanan gambaran; satuan angka (per sesi/per hari/total) digambar.
- **Uang selalu rupiah** di suara, layar, dan caption (konversi diberi "≈ Rp…"), tidak pernah dolar.
- **Video memberi solusi**: kalau penonton punya masalah (tubuh, uang, keseharian), video itu sendiri menyebut 1–3 hal konkret yang bisa dicoba, diucapkan dengan gambarnya, sesudah jawaban dan sebelum penutup ("periksa ke dokter" saja tidak cukup). Topik penasaran murni tidak perlu.
- Bahasa sehari-hari ("kamu", "nggak", "kayak"), hanya istilah/mitos yang memang dipakai orang awam; latar dan benda lokal Indonesia (kucing dulu baru anjing, layangan, warteg). Hindari pembuka klise "Tahukah kamu…", "Pernah perhatiin…?" dan hitungan "Satu… Dua… Tiga…".

## Caption & teks layar
- Caption = tulisan tangan 72 px tebal di kertas tempel `#FFF59A` (miring −0,015 rad, bayangan `rgba(0,0,0,.18)` blur 12, turun 6 px), pusat di **y 1360**, lebar = teks + 80 px (baris maks 820 px, tinggi baris 84, maks 2 baris), muncul membesar 0,85 → 1 dalam 0,2 dtk.
- Potongan maks 3 kata / ±17 huruf; putus di tanda baca, di ganti kalimat, dan di jeda > 0,35 dtk. Potongan bertahan sampai potongan berikut (kalau jedanya < 0,8 dtk) atau 0,6 dtk sesudah kata terakhir.
- Kata biasa biru bolpoin `#2B4C9B`; **kata yang sedang diucapkan merah `#D7263D` dan dilingkari elips merah 4 px yang tergambar dalam 0,22 dtk** (mulai dari arah jam 11, sedikit lebih dari satu putaran).
- Caption dimatikan ±0,35 dtk sesudah kata terakhir supaya frame akhir = frame 0.
- Zona aman: wajah, judul, label di y 250–1250 dan x 60–960; caption memiliki y 1250–1500. Kertas tempel di tengah boleh menutup sebagian garis tanah/sepatu, tidak boleh menutup wajah atau benda topik: letakkan tokoh kiri-kanan dari tengah saat ada caption.
- Tidak boleh label, judul, atau gelembung di atas wajah. Teks layar sama persis dengan naskah; angka di layar hanya yang ada di tabel fakta.
- Gelembung pikiran/ucapan: awan bolpoin putih (`jtCloud`) dengan dua lingkaran kecil sebagai ekor; ukur teks dulu supaya muat.
- Nama akun dari `data/brand.json` kalau diisi: kecil, tulisan tangan biru, di sampul atau pojok bawah, bukan di zona caption.

## Suara
- Narasi dari aplikasi MotionLab (`audio/narasi.wav` + `transcript.json`). Arah suaranya: Bahasa Indonesia logat Jakarta netral (tanpa logat daerah), sangat ceria, cerah, tersenyum, tempo hidup seperti kreator sains muda di TikTok; mengikuti tanda ekspresi. Tidak pernah berbisik.
- **Tanpa musik latar** (kecuali pemilik memberi file musiknya sendiri).
- **Efek suara hemat**: kira-kira satu per 5 dtk (video 60 dtk ≈ 8–12), pelan −14 s/d −20 dB, hanya di: ketukan pertama hook, tiap ganti babak (balik halaman = whoosh rendah), gong (benturan keras + jeda hening sesaat sesudahnya, satu-satunya yang keras), dan paling banyak satu momen lucu. Bunyi "pena menggores/kertas" = gemeresik kertas. Tidak ada pop di label, judul, atau caption; tidak ada bunyi di setiap gerakan; tidak ada bed suasana sepanjang video. Bunyi besar ditaruh di jeda suara.

## Wajib
- Latar halaman buku tulis krem bergaris di SETIAP adegan, kertasnya diam.
- Semua garis biru bolpoin dobel bergoyang; bidang pucat + arsiran miring.
- Tokoh chibi pasangan "Merah-Kuning Cabai" (kamu = cewek bob merah bata, teman = cowok berkacamata), badan utuh bersepatu di luar ruang, selalu hidup (napas, kedip, gestur dibaurkan), wajah memerankan perasaan yang diucapkan.
- Judul tulisan tangan merah di atas stabilo kuning + garis bawah merah; caption tulisan tangan di kertas tempel kuning dengan kata aktif dilingkari merah.
- Tiap ukuran shot berganti; satu Sangat dekat dan satu Sangat jauh; satu gong.
- Fakta bertingkat, rupiah, solusi bila ada masalah, jawaban judul terucap jelas.
- Frame terakhir = frame 0.

## Jangan
- Jangan langit berwarna, gradien, foto, atau bidang penuh di belakang halaman; jangan kartu putih/pil HUD di atas kertas.
- Jangan huruf poster tebal berkontur (Poppins, Arial Black) atau tokoh kartun gaya lain; gaya ini harus beda dari kanal pertama pemilik paket.
- Jangan tokoh placeholder (lingkaran + garis) atau benda polos tanpa bagian dan arsiran.
- Jangan lebih dari satu label per adegan; jangan label yang mengulang ucapan atau isi gambar.
- Jangan label/judul/gelembung menutup wajah; jangan tangan menembus benda atau menutup wajah; jangan pose berganti dalam satu frame.
- Jangan meja di adegan luar ruang; jangan badan terpotong tanpa alasan; jangan gambar menggantung tinggi dengan setengah halaman kosong.
- Jangan whip pan, kartu penutup, atau bunyi "ting" penutup; jangan efek suara di setiap gerakan; jangan musik latar bawaan.
- Jangan bisik-bisik, dolar, angka hitungan sendiri yang diucapkan sebagai fakta, atau istilah teknis yang tidak dipakai orang awam.
- Jangan memakai cerita "Suasana Komplek Perumahan" dan tokoh tetangganya sebagai video jadi; itu contoh gaya. Tetangga boleh dipakai ulang sebagai pemeran pendukung.

## Contoh frame
- `asli/contoh-1.jpg` — lembar storyboard 8 panel "Suasana Komplek Perumahan" yang disetujui pemilik paket (tiap panel bernomor + ukuran shot). Patokan semua adegan luar ruang: badan utuh, gambar rendah, langit di atas, jalan/rumput sampai bawah.
- `asli/contoh-2.jpg` — panel 2 (Jauh): kamu menyiram bunga, Bu Rini menyapu; dua rumah, pagar, kabel listrik dengan burung, rumput dan batu pijakan sampai bawah.
- `asli/contoh-3.jpg` — panel 6 (Dekat): dua wajah besar di balik pagar kayu padat (badan boleh terpotong karena pagar), gelembung "psst… tau nggak?", tanda "!" merah.
- `asli/contoh-4.jpg` — panel 8 (Jauh): judul "RAME & RUKUN" merah di atas stabilo dengan garis bawah, enam warga dua baris, jalan + trotoar paving di bawah.
- `asli/contoh-5.jpg` — frame render 1080x1920 dari kode demo (font Segoe Print): adegan halaman dengan caption kertas tempel kuning, kata aktif merah dilingkari.
- `asli/contoh-6.jpg` — render panel 3 (Sedang): Pak Darto mencuci motor di garasi, label "cuci motor tiap sore" di stabilo, jalan dan paving sampai bawah, caption.
- `asli/contoh-7.jpg` — render panel 8 dengan caption "Rame tapi rukun." (kata aktif dilingkari).
- `thumb.jpg` — dari render panel 2.
- Catatan: di contoh-5..7 caption berisi kalimat uji, bukan naskah.

## Membangun di motlab
- Pakai **canvas 2D** (`templates/template-2d.html` dari skill motlab): kanvas `#c` 1080x1920, **30 fps**, `window.renderAt(t)`, `window.TOTAL`, `window.ready` (tunggu `document.fonts.load('700 72px "Segoe Print"')` atau Caveat dari `assets/fonts/huruf.css`). Semua gerak fungsi murni dari `t` dan waktu kata (`transcript.json` → `scenes/waktu.js`); acak hanya dari `rand(i)` tetap, tanpa `Math.random()`. Tanpa unduhan; hapus `<link>` Google Fonts dari template asli. Supersampling `?ss=` di template asli tidak perlu (motlab memakai `--scale`).
- Port dari `asli/kode/` (JS kanvas biasa, hampir bisa disalin apa adanya ke `<EP>/scenes/`; jangan menjalankan atau menyalin skrip Python apa pun dari paket):
  - `template.html` → ambil hanya mesin: `clamp lerp p eo eio back elastic rand bell`, `camAt` (kamera kunci `[t,cx,cy,skala]`), `wt/Wd` (ganti jadi pencarian waktu dari `transcript.json`: `segments[].words[]` `start/end`), dan **caption**: blok `CHUNKS` + `drawCaption(t)` (kertas tempel, lingkaran merah) → pindahkan ke `scenes/caption.js`, ganti `WORDS[i].t0/t1/li` dengan `start/end` + id narasi. Ganti `HF`/font ke Segoe Print. Bagian "STYLE 1" (Poppins, `textOut`, `headline`, `pill`, `tag`, `drawStamp`, dll.) adalah gaya lama: jangan dipakai.
  - `kit.js` → hanya pembantu mesin yang dipakai gaya ini: `clearAll`, `blinkAt` (kedip acak; butuh `TIME.blink`), `talkAt` (gerak mulut dari waktu kata, ±1 buka per 0,16 dtk), `shake`, `xfade`/`iris`/`snap` + kanvas `OFF` (transisi), `cam`/`camApply` (kamera). Sisanya (gradien, cahaya, `grade`, `grain`, `SEM`) jangan dipakai di gaya ini: kertas tidak diberi grading.
  - `Jatul-coretan.js` → **inti gaya, salin utuh**: konstanta `JT`, `JT_HAND` (ganti ke `"Segoe Print", "Ink Free", "Comic Sans MS", cursive`), `JT_CEWEK`, `JT_COWOK`; pena `jtFill` (isi pucat + arsiran + garis dobel), `jtMix`, `jtPen` (garis bolpoin bergoyang, `k` = progres tergambar), `jtText`, `jtTextW`, `jtHighlight` (stabilo), `jtArrow`, `jtCircle` (lingkaran merah tergambar), `jtStar`, `jtSweat`, `jtSteam`; latar **`notebook(t)`** (halaman buku, ruang layar, panggil pertama di setiap adegan) dan `jtTable(y)` (meja yang menyembunyikan kaki, digambar sesudah tokoh); teks `jtTitle`, `jtTag`, `jtCloud`; tokoh **`chibi()`** + `jtFace` + `JT_ARM` + `jtArmMix` + `jtIdle`; benda `jtChili`, `jtPlate`; sampul **`posterHeader()`**; OUTDOOR KIT: tetangga `jtIbu` `jtBapak` `jtTukang` `jtAnak`, tempat/benda `jtHouse jtFence jtTree jtSun jtLampPost jtGate jtMotor jtBike jtCart jtWateringCan jtDrops jtFlowerPot jtBroom jtSponge jtBubbles jtBall jtSpeed jtDust`, tanah `jtStreet jtGrass jtKerb jtRoadFill jtLawnFill`, langit `jtSkyCloud jtBirds jtPowerLine jtKite`, dan `jtShift(dy, fn)` (menurunkan seluruh gambar; judul dan langit digambar di luarnya). Benda baru dibuat dengan pola yang sama: `Path2D` + `jtFill` + detail `jtPen`.
  - `demo-contoh-komplek/scenes-a.js` → contoh pola adegan: satu fungsi per adegan `pN(t)`, urutan lapis langit → `jtShift(…){ rumah/pohon → tanah → tokoh (+ benda dipegang lewat `hold`) }` → judul/label; `render(t)` = `clearAll()` → `notebook(t)` → adegan → caption. `words.json` di sana hanya kata pengganti (satu per panel, 3 dtk).
- Urutan muat di satu halaman adegan: mesin (dari template) → pembantu `kit.js` yang dipakai → `Jatul-coretan.js` → `waktu.js` → `caption.js` → kode adegan. Jangan mendefinisikan ulang nama yang sudah ada (`const` ganda = halaman kosong).
- Port yang sudah dicoba: halaman uji (template + kit + Jatul-coretan + demo) dirender dengan `motlab stills` tanpa error dan hasilnya = `asli/contoh-5..7.jpg`.
- Periksa still pada skala 1,5: wajah tidak tertutup, kaki dan sepatu rapi di garis tanah, tangan menyambung lengan, teks gelembung muat, tidak ada benda placeholder; bandingkan dengan `asli/contoh-2..4.jpg`.
- Kinerja ringan: halaman buku bisa digambar sekali ke kanvas cadangan; `jtPen` memakai goyangan dari `rand` tetap, jadi garis tidak "bergetar" antar frame.
