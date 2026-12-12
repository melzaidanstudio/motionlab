# Gaya 178 — Kita Bongkar (Diagnosis 3D)

Ringkas: Explainer "kenapa benda ini makin lemah?" dalam SATU tarikan kamera 3D kartun bergaris tinta tanpa potongan: kamera berangkat dari wide ruangan, masuk menembus benda, mampir ke tiap biang kerok, lalu mundur lagi ke wide yang sama. Di pita atas ada HUD satu angka indikator yang terus bergerak dengan badge status (SEHAT/MELEMAH/MACET), dan di bawahnya daftar penyebab bernomor yang bertambah satu kartu setiap kali penyebab disebut. Bagian yang dibahas ditunjuk label panah berwarna makna dan cincin sorot yang menggambar diri; caption per kata bersorot kuning; stiker teks besar di 3-4 momen kunci. Penutup: solusi murah, nomor kartu berubah hijau, angka naik ke SEHAT.

Bedah lengkap: `asli/gaya.md`

Cocok untuk: diagnosis barang rumah/kendaraan yang menurun kinerjanya dan perbaikan murahnya: kipas makin pelan, pompa air makin lemah, kulkas kurang dingin, rice cooker cepat basi, motor boros bensin, setrika kurang panas, keran menetes, AC kurang dingin, charger lambat, sepeda berat dikayuh. Pola judul "Jangan ganti X dulu, [komponen murah] penyebabnya". Tidak cocok untuk: cerita bertokoh, sejarah, psikologi, berita duka, benda tanpa bagian dalam yang bisa dibongkar, atau topik "cara kerja" murni tanpa masalah (itu wilayah gaya saudara `bedah-klasik`).

## Bedanya dengan `bedah-klasik`
Keduanya benda 3D dibelah + HUD + caption kuning, tapi:
- **Kamera:** kita-bongkar = satu tarikan kontinu dari frame 0 sampai akhir, nol cut, bingkai awal dan akhir sama (wide ruangan). Perpindahan topik HANYA lewat dolly, orbit, menembus bagian, x-ray.
- **Cerita:** diagnosis masalah ("kenapa makin lemah"), bukan "kok bisa / cara kerja". Rangka: gejala → dugaan salah → bantahan → penyebab 1-2-3 → twist (bagian yang dikira rusak ternyata sehat) → solusi murah → payoff.
- **Daftar penyebab bernomor** yang bertambah di bawah HUD dan tetap tampil sampai akhir (papan diagnosis), lalu diperbarui di penutup (nomor jadi hijau, teks "BARU").
- **HUD** satu baris lebar penuh dengan badge status berganti warna, tanpa grafik garis; angka naik-turun mengikuti cerita, termasuk lonjakan kecil.
- **Cincin sorot** berwarna makna (kuning komponen, merah masalah, hijau sehat) sebagai penunjuk utama selain label panah.
- Durasi lebih panjang (60-80 dtk) dan latar ruangan dunia nyata (bukan studio).

## Palet
- Dinding ruangan biru-hijau abu `#B4C7C8` (terang `#C3D2D1`, bayangan `#A9BEC0`), lantai krem `#E9E2D2`, pita krem pembuka `#F2EEE3`
- Benda: bagian berwarna utama navy `#2E4266` / biru batu `#4D6188`, logam/plastik terang `#E6E9EE`, rumah mesin abu tua `#4A4D52`, kumparan/kabel tembaga-merah `#D8473A` dengan cincin putih `#F2E6DA`
- Tinta garis `#1B1B1F` (semua siluet dan lipatan)
- UI: kartu krem `#F7F3E8` bergaris tinta, kuning sorot `#E8C35A`, merah tua `#A3243B` (kicker, badge MACET, kontur stiker), oranye peringatan `#C8622B` (badge MELEMAH, label masalah), hijau sehat `#2C7A5A` (badge SEHAT, label kabar baik, nomor kartu setelah diperbaiki)
- Caption: kotak `#1E2126` opasitas .88, huruf `#FFFFFF`, kata belum terucap `#FFFFFF` opasitas .45
- Partikel debu/kotoran `#6F7378` dengan tepi tinta tipis; garis angin/aliran putih putus-putus opasitas .7
- Hindari neon, gradasi mengilap, dan tekstur foto: semua pastel kusam + aksen kuning/merah tua.

## Tipografi
Font sistem Windows (pengganti sans grotesk tebal + mono pada aslinya):
- Kartu judul pembuka: kicker pil merah tua `#A3243B` tinggi 60 px, teks `Consolas` Bold 30 px putih KAPITAL tracking 6 px, mis. `KITA BONGKAR`. Judul 3 baris `Arial` Bold 84 px tinta, sentence case, tracking -1 px, baris di y ≈ 340 / 435 / 535, x kiri 60. Frasa angka/harga dibungkus kotak kuning `#E8C35A` bergaris tinta 4 px, sudut 14 px.
- HUD: pil kuning `PUTARAN` (nama besaran) `Arial` Bold 30 px tinta; angka `Arial` Bold 56 px dengan titik ribuan (`1.180`); satuan `Consolas` 28 px abu `#7A7D82` tracking 3 px; badge status kanan `Consolas` Bold 26 px putih KAPITAL di pil berwarna.
- Kartu penyebab: lingkaran nomor d 48 px (kuning, `Arial` Bold 28 px tinta), teks `Arial` Bold 50 px: NAMA kapital + ` — ` + akibat/nilai huruf kecil.
- Label panah: `Arial` Bold 32 px KAPITAL di pil tinggi 64 px, `← TEKS` atau `TEKS →`. Label keterangan kecil: `Arial` Bold 30 px putih KAPITAL di pil hitam `#1B1B1F` tanpa panah.
- Caption: `Arial` Bold 52 px (`Segoe UI` Bold boleh).
- Stiker: `Arial Black` / `Segoe UI Black` 120-150 px KAPITAL, isi krem `#F7F3E8`, kontur merah tua 12 px (`strokeText` dulu lalu `fillText`), bayangan geser (6, 8) px `#1B1B1F` opasitas .5, miring ±5°. Varian emas: isi `#E8C35A` dengan kontur coklat `#6B4A12`.
- Tidak ada teks di bawah 26 px.

## Gerak & kamera
- **Mesin:** motlab, kanvas 1080x1920, 30 fps. 3D lewat three.js (`.claude/skills/motlab/references/engine-3d.md`, `templates/template-three.html`): render three.js disalin ke kanvas 2D `#c`, lalu SEMUA UI (judul, HUD, kartu, label, cincin, caption, stiker) digambar 2D di atasnya. Semua dihitung dari `t` (tanpa Clock/state antar-frame). Benda dibangun dari primitif three.js (silinder, kotak membulat, tabung, torus, lathe) — tanpa unduhan model, tanpa AI gambar/video.
- **Kit yang bisa dipinjam:** gaya saudara `referensi/bedah-klasik/asli/kode/kit/` — `look.js` (shading Lambert dari kiri atas + garis tinta di siluet/lipatan + tutup penampang berarsir + ruangan), `camera.js` (jalur kamera dari keyframe `{t,pos,target}` dengan kurva PCHIP: melewati tiap kunci, kecepatan kontinu, tanpa overshoot — pas untuk satu tarikan), `motion.js` (`sm`, `ease`, `spring`, `pulse`), `parts.js` (pegas, roda gigi, dll.), `runtime.js` (label yang dipaku ke titik 3D). Kit itu memuat three.js lewat import CDN; arahkan import map ke salinan three.js lokal studio bila ada. Jangan mengubah file di folder bedah-klasik: salin yang perlu ke folder episode.
- **Tampilan toon:** material Lambert/Toon warna rata dengan 2-3 nada, cahaya kunci kiri atas, outline tinta 2,5-3,5 px (EdgesGeometry ambang 30° + hull terbalik untuk siluet). Tanpa pantulan, tanpa tekstur foto. Ruangan sederhana bergaris tinta: dinding berpanel, lantai, jendela bergorden, 3-5 properti (sofa, meja kecil + pot, stopkontak berwajah dua titik yang lucu, karpet).
- **Satu tarikan kamera (tanda tangan):** 0 cut. Keyframe dikunci ke waktu kata. Urutan: wide ruangan (benda ≈ 45 % tinggi layar, sedikit di tengah-kanan) → push-in ke muka benda → orbit 30-60° ke samping → menembus lapisan luar ke bagian dalam → close-up tiap komponen → x-ray (lapisan luar jadi transparan .25 dengan tinta tetap) untuk bagian tersembunyi → dolly out melewati bagian → wide ruangan yang sama. Easing `ease` (cubic in-out) per segmen, 1,5-4 dtk per gerak, drift pelan (±2 %/dtk) saat diam supaya tidak pernah beku. FOV 28-34°, `setViewOffset` agar benda duduk di antara pita atas dan caption.
- **Benda hidup:** bagian berputar ikut angka HUD (kecepatan tampak ≤ 7 rad/dtk; tulis angka asli di HUD). Saat sehat: garis aliran putih putus-putus keluar dari benda; saat melemah garis memudar. Partikel kotoran melayang (20-40 butir, drift Perlin pelan) selama bab penyebab "kotor".
- **Bongkar:** penutup/lapisan terangkat atau memudar 0,6-0,8 dtk (easeInOut) saat kamera menembus; bagian tidak "meledak" terpisah jauh — tetap di tempat, dibuka/ditembus.
- **Kartu judul pembuka:** pita krem di sepertiga atas (y 0-580) dengan kicker + judul; tampil ±1 dtk lalu memudar 0,4 dtk sementara kamera mulai push-in.
- **HUD masuk** di dtk ±1,8: pop skala .9→1 + fade 0,25 dtk (`spring` f 2.4, z .6).
- **Kartu penyebab masuk:** turun dari y-30 + fade 0,35 dtk (easeOut) tepat di kata nama penyebab; kartu lama tetap. Nilai di kartu boleh berjalan (mis. `1,5 → 1,3 → 1,0 → 0,9`).
- **Cincin sorot:** lingkaran/elips garis 6-8 px dipaku ke titik 3D (`project()` posisi bagian), menggambar diri 0,5 dtk (busur 0→360°, ujung bulat) dengan sedikit goyang ±3 px; warna kuning (komponen), merah `#C0392B` (bagian rusak), hijau `#2C7A5A` (bagian sehat). Varian: lingkaran merah transparan .3 berisi titik-titik oranye berkedip untuk gesekan/panas.
- **Label panah:** pil masuk geser 20 px + fade 0,25 dtk tepat di katanya, garis tipis tinta 2 px + titik 10 px ke bagiannya; maks 2 label aktif; ikuti titik 3D saat kamera bergerak.
- **Stiker teks:** pop skala 1.25→1 (spring) + fade 0,2 dtk, tahan 1,5-2,5 dtk, keluar fade 0,3 dtk; satu stiker saja dalam satu waktu; di y 700-1000 (tengah) atau 1300-1500 (payoff).

## Tempo & struktur
Sumber terukur: 74,0 dtk, **0 cut, 1 shot**; ritme datang dari grafis: perubahan kecil (label, cincin, angka, kartu) tiap 2-4 dtk, stiker tiap ±15-20 dtk. Target 60-80 dtk, 150-200 kata (±2,6 kata/dtk), jeda antarkalimat 0,3-0,6 dtk.
- 0-1,5 dtk — kartu judul pola "Jangan ganti [benda] dulu / [komponen murah + harga] penyebabnya." di atas wide ruangan, benda bekerja normal, garis aliran tampak.
- 1,5-6 dtk — gejala: HUD muncul di angka sehat (badge SEHAT hijau), kamera push-in; angka mulai turun.
- 6-14 dtk — dugaan salah ("dikira [bagian mahal] sudah rusak, harus beli baru") → bantahan; angka ke MELEMAH oranye; **stiker 1** (bantahan).
- 14-25 dtk — "Ada tiga biang kerok." Orbit samping. **Penyebab 1**: kartu 1 turun, partikel/gejala, cincin kuning, label masalah oranye + label keterangan hitam.
- 25-47 dtk — **Penyebab 2** (yang paling sering, bab terpanjang): tembus ke komponen, **stiker 2** = nama komponen, close-up dengan tulisan spesifikasi terbaca di badannya, kartu 2 dengan nilai yang turun, badge ke MACET merah tua; satu lonjakan kecil angka saat gejala unik disebut.
- 47-55 dtk — **Penyebab 3**: x-ray bagian tersembunyi, cincin merah, label oranye + keterangan, **stiker 3** (gejala satu kata), kartu 3.
- 55-64 dtk — **Twist**: bagian yang tadi dicurigai diberi cincin hijau + label hijau "[BAGIAN] MASIH SEHAT →".
- 64-69 dtk — **Solusi murah**: dolly out, kartu yang diperbaiki diperbarui (`[KOMPONEN] BARU — nilai normal`), nomor kartu berubah kuning→hijau satu per satu, angka naik.
- 69-74 dtk — **Payoff**: wide ruangan yang sama dengan pembuka, angka di atas nilai awal, badge SEHAT, garis aliran kembali, **stiker 4** payoff; diam ±0,7 dtk di ujung.

## Caption & teks layar
- Tata letak tetap: **atas = data, tengah = benda, bawah = kata yang diucapkan.**
- HUD: kartu krem `#F7F3E8`, garis tinta 3 px, sudut 18 px, x 90-990, y 150-255. Isi kiri→kanan: pil kuning nama besaran, angka, satuan mono, badge status rata kanan (x ≈ 960). Angka berjalan terus (interpolasi `sm` antar nilai kunci + goyang ±1-3 satuan supaya hidup), dibulatkan, titik ribuan.
- Ambang badge: SEHAT hijau `#2C7A5A` (≥ 80 % nilai normal), MELEMAH oranye `#C8622B` (30-80 %), MACET merah tua `#A3243B` (< 30 %). Ganti teks status sesuai benda (SERET, PANAS, BOCOR, LEMAH).
- Kartu penyebab: sama gaya dengan HUD, tinggi 105 px, jarak 27 px: y 281-386, 413-518, 546-651. Maks 3 kartu (4 kalau benar-benar perlu; geser benda lebih ke bawah).
- Label panah: oranye `#C8622B` = masalah, kuning `#E8C35A` (huruf tinta) = nama komponen, hijau `#2C7A5A` = kabar baik; huruf putih kecuali kuning. Label hitam kecil = keterangan akibat. Semua di zona y 680-1500, x 30-1050, tidak menutup bagian yang disorot.
- Caption: satu baris, 3-5 kata, pusat y ≈ 1655 (kotak y ≈ 1615-1697), kotak gelap sudut 16 px padding 18×10 px, lebar menyesuaikan. Kata aktif dalam kotak kuning `#E8C35A` sudut 10 px dengan huruf tinta; kata berikut redup; kata sudah terucap putih. Ganti per frasa; kata pendek (dan, di, yang) ikut tetangganya. Tanda baca ikut tampil.
- Tulis data teknis yang BENAR dan bersumber di badan komponen dan label (kode tipe umum, nilai, satuan) supaya kredibel; jangan mengarang angka. Harga sebagai kisaran umum ("belasan ribu") kalau tidak ada sumber pasti.
- Nama akun dari data/brand.json kalau diisi: kecil di kanan bawah di atas caption, atau di wide penutup. Tanpa logo/watermark lain.

## Suara
- Speko gaya **semangat** yang akrab (bercerita ke "kamu", sedikit membantah di bagian dugaan salah, tempo sedang-cepat); **tenang** kalau pemilik ingin lebih lembut. Satu narator.
- Musik latar ringan disintesis lokal (pad + ketukan lembut, akord mayor), terus berjalan di bawah narasi ±−20 dB, turun 8 dB di bawah suara, tanpa jeda hening.
- SFX sintetis (satu per momen, di sela kata): `pop` saat stiker, `tick` saat kartu penyebab turun, `whoosh` lembut saat kamera menembus lapisan, `ding` kecil saat nomor kartu jadi hijau. Target akhir ±−14 LUFS.

## Wajib
- Nol potongan: satu kamera kontinu, wide awal = wide akhir.
- Toon bergaris tinta di benda dan ruangan; warna rata pastel kusam + aksen kuning/merah tua.
- HUD dari dtk ±2 sampai akhir, angka tidak pernah diam, badge berganti mengikuti ambang.
- Kartu penyebab bernomor bertambah tepat di kata namanya dan tetap tampil; diperbarui (hijau/"BARU") di penutup.
- Setiap penyebab: kamera mendekat + kartu + cincin sorot + 1-2 label.
- Twist "bagian yang dikira rusak ternyata sehat" dengan cincin dan label hijau.
- 3-4 stiker teks di momen kunci (bantahan, nama komponen utama, gejala, payoff).
- Solusi murah dan bisa dikerjakan sendiri; angka hanya yang bersumber.

## Jangan
- Jangan hard cut, jump cut, footage stok, atau foto; semua dari satu adegan 3D.
- Jangan shading realistis, tekstur foto, neon, atau pantulan mengilap.
- Jangan lebih dari satu stiker sekaligus, lebih dari 2 label aktif, atau caption lebih dari satu baris/5 kata.
- Jangan menutup bagian yang sedang dibahas dengan kartu, label, atau caption.
- Jangan wajah narator/talking head atau tokoh manusia.
- Jangan HUD diam atau badge yang tidak cocok dengan angkanya.
- Jangan menutup dengan CTA panjang atau layar logo.
- Jangan memakai kipas angin dan kalimat dari video contoh sebagai video jadi; jangan menyalin logo, watermark, atau nama akun sumber.
- Jangan saran perbaikan yang berbahaya (listrik tegangan tinggi, gas) tanpa kalimat "matikan dan cabut dulu"/"panggil teknisi".

## Contoh frame
- `asli/contoh-1.jpg` — pembuka: pita krem atas dengan kicker pil merah tua mono, judul 3 baris sans tebal dengan frasa harga di kotak kuning bergaris tinta, benda utuh di ruangan toon (dinding berpanel, jendela bergorden, stopkontak lucu, meja kecil + pot), garis aliran putus-putus.
- `asli/contoh-2.jpg` — penyebab 1: HUD MELEMAH + kartu 1, kamera sudah mengorbit dekat, cincin kuning menggambar diri di bagian, label keterangan hitam dengan garis+titik, partikel kotoran, caption satu kata di kotak kuning.
- `asli/contoh-3.jpg` — penyebab 2: badge MACET merah tua, dua kartu (nilai di kartu 2 hidup), komponen close-up dengan tulisan spesifikasi terbaca, label kuning `← NAMA KOMPONEN`.
- `asli/contoh-4.jpg` — x-ray + twist: tiga kartu penuh, bagian dalam tembus pandang dengan lingkaran merah berisi titik panas, label hijau `[BAGIAN] MASIH SEHAT →`, stiker gejala di belakang.
- `asli/contoh-5.jpg` — solusi: kamera mundur, nomor kartu 3 sudah berubah hijau, caption kata kerja solusi dengan sorot kuning, komponen pengganti terlihat di samping.
