# Gaya 12 — Peta Relief Sinematik

Ringkas: Peta timbul ala dokumenter: garis pantai asli, gunung dengan bayangan jatuh, laut bergradasi kedalaman dengan gema garis pantai gaya atlas, dan kamera yang terbang tanpa putus dari bola dunia, menukik menembus awan, ke peta dari atas, lalu condong menyusuri selat atau rute. Rute digambar sebagai garis emas bercahaya, angka besar menghitung naik.

Cocok untuk: sejarah dan geografi (selat, pulau, gunung api, zaman es, muka laut), jalur dagang/migrasi/penerbangan, "kenapa kota X ada di situ", perbandingan luas wilayah, bencana berlokasi (gempa, letusan, rob). Tidak cocok: topik tanpa lokasi, cerita bertokoh, proses di dalam benda, peta skala kota/jalan.

## Palet
Set A "Siang tropis" (bawaan):
- Hutan `#2B5226` / `#41702D`; kebun `#8A9450`; sawah `#9AA65A`; dataran tinggi `#6D6447`; batu `#8C8270`; pasir `#D8C99A`
- Laut dangkal → paparan → dalam → palung: `#4FB7BD → #1F7F9C → #0F3C66 → #0A2547`; buih pantai `#D9F4EE`
- Langit/kabut udara `#3D6680 → #86A6B0 → #C5C8B8 → #D6C6A2`; angkasa (bola dunia) radial `#17305A → #0B1730 → #050A16`
- Teks krem `#FFFAF0` / `#FFF6E6`; aksen emas `#FFC76E`; garis emas `#C98A2C`; bayangan teks navy `rgba(6,20,32,.6)`
Set B "Malam bercahaya" (gunung api, gempa): darat `#1E2A3A / #2C3B4F`, laut `#050D1C → #0D2340`, pendar `#FF8A3D / #FFD27A`.
Set C "Senja membara" (letusan, perubahan zaman): langit indigo `#2B2350` → jingga `#E9925A`.
Set D "Atlas pagi" (perbandingan, edukasi ringan): laut `#7CC4D0 → #2F7FA8`, darat `#9DB37A`, teks navy `#16324A` di krem.
Warna rute: emas (dagang), putih putus-putus (migrasi), merah (ancaman).

## Tipografi
- Kicker: 40 px, `"Bahnschrift"` SemiBold, KAPITAL, spasi .12em, garis emas tipis di bawahnya.
- Judul tempat: 94 px, `"Bahnschrift"` Bold Condensed atau `"Arial Black"`, KAPITAL; judul panjang pecah 2 baris.
- Angka besar: 168 px, 800, digit (bukan kata); keterangan angka 54 px 600 warna emas.
- Nama wilayah: 50 px 700 KAPITAL spasi .22em; nama laut 46 px italic 600.
- Semua teks berbayangan navy berlapis, TANPA kotak. Keterbacaan dibantu gradasi gelap tipis di atas layar dan di belakang angka.

## Gerak & kamera
Ini gaya yang paling banyak "dipalsukan" di 2D canvas:
- **Bola dunia**: proyeksi ortografis dari titik garis pantai (lon/lat) ke lingkaran di canvas, hanya titik di belahan depan yang digambar; bola diputar dengan mengubah bujur pusat. Atmosfer = cincin radial biru tipis. Jarak kamera turun eksponensial (zoom terasa konstan).
- **Garis pantai asli**: pakai data domain publik (mis. Natural Earth) atau jiplak dari peta referensi yang diberi pengguna, simpan sebagai daftar titik di aset proyek. Jangan menggambar pulau dari ingatan.
- **Relief palsu**: gambar daratan ke canvas cadangan; tambah noise bertingkat untuk tekstur; bayangan bukit = salinan punggung gunung digeser ke arah jauh dari matahari, diblur, `multiply`; sisi terang `screen`. Lebih-lebihkan relief supaya terbaca di HP. Laut: gradien kedalaman + 3 gema garis pantai (stroke berulang makin pudar). Panggang sekali saat muat.
- **Menukik menembus awan**: gumpalan awan gelap kebiruan membesar keluar layar + selubung biru laut gelap (maks 90 %), adegan berganti di baliknya. Tanpa kilatan putih.
- **Peta miring 40-50°**: gambar peta yang sudah dipanggang ke layar dalam irisan horizontal tipis, tiap irisan diskalakan makin kecil ke atas (perspektif), plus kabut udara di bagian jauh. Tahap awal tegak lurus dari atas, lalu condong pelan.
- Kunci kamera `[detik, lon, lat, jarak, arah°, miring°]` dihaluskan Catmull-Rom melintasi semua kunci (bukan ease per segmen), goyang maks ±0,6°.
- Rute = garis emas bercahaya mengalir (`lineDashOffset = -t*60`), kapal/kapsul terang dengan halo dan jejak buih, ukuran minimal 10 px.
- Kota/pelabuhan = titik cahaya hangat berdenyut. Kilau matahari bergerak di laut, bayangan awan hanyut, kabut tipis lewat depan lensa.
- Lapisan sinematik: tilt-shift (blur tepi atas-bawah), vinyet, butiran .16.

## Tempo & struktur
Durasi 40-60 dtk, ±2,7 kata/dtk (105-155 kata). Satu terbang panjang tanpa potongan keras; pindah lokasi = kamera bergeser 3-6°.
- 0-2,5 dtk, hook: bola dunia berputar ke lokasi, rute dunia menyatu ke satu titik bercahaya. "Kamu tau ga? [fakta lokasi mengejutkan]."
- 2,2-3 dtk: tembus awan. "[Pertanyaan]? Yuk, kita bongkar."
- 3-8 dtk: peta dari atas, nama tempat + judul, rute mulai tergambar.
- 8-20 dtk: fakta 1, angka besar menghitung naik, kapal/titik bergerak, crane turun.
- 20-35 dtk: fakta 2-3, label kota, perubahan peta (laut surut, titik menyala berantai).
- 35-50 dtk: puncak "aha": semua rute/titik menyala, sebelum ↔ sesudah, mundur lebar.
- 50-58 dtk: satu kalimat kesimpulan, crane naik pelan, keadaan akhir stabil.

## Caption & teks layar
- Subtitle tanpa kotak/pita: 70 px 800, 1-3 kata per potongan (satu baris), muncul per kata dengan "pop" kecil.
- Karaoke: kata kunci emas `#FFC76E`, kata lain krem.
- Posisi subtitle BERPINDAH per frasa ke ruang kosong (di atas laut, jauh dari label/judul/angka); pilih slot secara deterministik dari daftar slot yang sudah ditentukan.
- Nama wilayah menempel ke lon/lat (ikut kamera), naik 24 px sambil memudar 0,6 dtk saat hilang; jangkar di daratan yang terlihat.
- Zona aman: atas 180, bawah 1540, kiri 70, kanan 920. Nama akun dari data/brand.json kalau diisi, kecil di pojok bawah.

## Suara
- Speko: gaya **serius** dengan nada hangat (narator dokumenter, terdengar seperti membuka rahasia, tegas di angka).
- Musik: ambient sinematik disintesis lokal (pad lebar + denyut perkusi lembut), sekitar -15 dB, turun 8 dB di bawah suara.
- SFX satu per momen di jeda: whoosh long saat menembus awan, whoosh short tipis saat rute tergambar, tick saat angka mulai menghitung, thud rendah saat wilayah menyatu/laut surut atau setelah "bongkar". "Air bed" pelan bisa jadi suara angin/laut.

## Wajib
- Garis pantai dari data atau peta referensi asli; bentuk pulau/selat cocok dengan peta sungguhan.
- Gunung punya sisi terang dan gelap; laut dangkal lebih terang dari laut dalam.
- Kamera terbang bersambung, tanpa potong keras atau fade hitam; masih bergerak di detik terakhir.
- Setiap angka/tanggal di layar bersumber; bentuk garis pantai purba ditandai "perkiraan".
- Kapal/titik terlihat sebagai benda (halo + jejak), bukan debu.

## Jangan
- Jangan kotak di belakang teks; pakai bayangan berlapis dan gradasi gelap.
- Jangan transisi awan berkilat putih.
- Jangan peta tampak seperti aplikasi peta datar: akhiri condong 38-45°, ada tilt-shift dan kabut.
- Jangan sebut pulau kecil yang tidak terlihat, jangan gunung api di laut (cek titik darat/laut).
- Jangan tepi kotak relief terlihat di layar.
- Jangan pakai contoh (Selat Malaka + penghitung kapal yang sama) sebagai video jadi; angka contoh bukan fakta terverifikasi.

## Contoh frame
- `asli/contoh-1.jpg` — tiru: peta condong dengan hutan bertekstur dan bayangan bukit, laut toska bergema garis pantai, rute putus-putus bercahaya, kicker kapital berjarak + judul tebal, nama wilayah KAPITAL berjarak lebar menempel di daratan, kata kunci emas, angka raksasa krem dengan keterangan emas, semuanya tanpa kotak.
