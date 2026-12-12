# Gaya 170 — Pentolman (Kartun Pasangan)

Ringkas: Kartun 2D datar bergaris tebal tentang psikologi hubungan sehari-hari. Sepasang tokoh berkepala bulat putih besar dan bertubuh tipis berdiri atau duduk di ruangan yang hangat. Narator tenang menjawab satu pertanyaan "kenapa …?" seputar pasangan. Caption putih tebal per frasa melayang tepat di atas kepala tokoh, dan perasaan digambar dengan ikon kecil (hati, tanda marah, tetes air, uap, awan hujan, kilau). Adegan berganti dengan cut keras tiap ±1,3–8 dtk dan selalu ditutup dengan tokoh tersenyum dikelilingi hati.

Cocok untuk: "kenapa pasangan begini?", beda pacaran dan menikah, mood dan perasaan, kebiasaan kecil yang memicu ribut, cara mendengarkan, rasa nyaman, salah paham suami-istri, hubungan orang tua-anak, persahabatan. Tidak cocok: berita, data dan angka rumit, sains benda/mesin, promo produk, topik duka berat, kekerasan, atau isu yang perlu bukti medis tegas.

## Palet
Gaya datar: bidang warna rata, gradien hanya untuk langit dan cahaya lampu. Satu set latar per adegan, semua hangat.
- Garis tepi (tokoh dan perabot) `#1B1512`, latar memakai versi lebih tipis dan sedikit lebih terang dari warna bidangnya (mis. kayu `#8A5A44` bergaris `#5E3B2C`)
- Kepala dan tangan putih-krem `#FFFDF7`, pipi merah muda `#F2A0A8`, mulut dalam `#C0394A` dengan lidah `#F08A8A`
- Pria: jas `#1E1C20`, kemeja putih `#FFFFFF`, dasi `#B3242F`, sepatu cokelat `#7A4A2A`, rambut `#2E211C`
- Wanita A: gaun merah marun `#A0304A` (atau magenta tua `#A8395E`), sabuk emas `#E0A64A`, rambut `#2B1E1A`, sepatu putih
- Wanita B (variasi): gaun teal `#2F7A78` berkerah silang, sabuk putih, sanggul berpita merah `#E0505A`
- Set ruang tamu (bawaan): dinding krem `#EAD9BC`, lambris kayu `#B98A62`, lantai ubin `#C79A6E`, jendela kuning `#FBE7A6`, gorden salmon `#E59A7A`, karpet bundar `#A23B3F`/`#E8D3A0`
- Set sofa sore: dinding kuning-krem `#F2E3A6` bergaris tegak samar, sofa merah tua `#B0485A`, karpet krem bergaris magenta
- Set kafe/restoran: dinding cokelat `#8A5A44`, lampu gantung glow kuning, jendela kota malam ungu `#3D2F63` berjendela kuning menyala, lantai kotak-kotak cokelat-krem
- Set jalan senja: langit `#EE8A5E` → `#FFE7A8`, matahari putih-kuning bercahaya di tengah, pohon hijau `#7FAE5E`, jalan abu hangat `#9A8C86`
- Set kamar malam: navy `#1F2245`, bulan sabit, jendela kota menyala; set taman: rumput `#6E9A4A`, bunga/sakura `#E98AA8`
- Ikon: hati `#F05A6E`, tanda marah `#E03A3A`, tetes air `#9CCBEB`, kilau `#F6D36B`, uap/awan putih `#FFFFFF` bergaris abu `#8E8E8E`, awan hujan `#8F98A6`
- Caption putih `#FFFFFF` bergaris/bayangan `#111111`

## Tipografi
- Caption: `"Arial"` bold (cadangan `"Segoe UI"` 700), 66 px (cap-height ±48 px), putih. Kontur `#111111` 7 px (`ctx.lineJoin='round'`, `strokeText` dulu, lalu `fillText`) + bayangan `rgba(0,0,0,.55)` offset (0, 4) blur 6. Huruf biasa seperti ucapan; frasa lanjutan diawali huruf kecil. Tanda baca dipertahankan (koma, titik, "?", "...").
- Lebar baris maks 900 px (x 90–990). Dua baris hanya kalau frasa tidak muat; jarak baris 74 px.
- Teks di dalam gambar (angka kalender, "KG" di beban) = `"Arial"` bold 34–40 px `#333333`, bagian dari ilustrasi, bukan overlay.
- Tidak ada judul, label, nomor poin, atau chip. Nama akun dari data/brand.json kalau diisi: kecil (26 px, putih 70 %) di pojok kanan atas y ±150, jangan di zona caption.

## Gerak & kamera
**Cara membangun tokoh** (satu fungsi `tokoh(ctx, {jenis, x, yKaki, skala, pose, ekspresi, t})`, ukuran di bawah untuk skala 1 = shot lebar; tinggi total ±740 px, kepala ±28 % tinggi tokoh):
- Kepala: lingkaran diameter 210 px, isi `#FFFDF7`, garis `#1B1512` 6 px. Pusat kepala ±630 px di atas telapak kaki (kerah ±525 px, ujung bawah jas ±275 px di atas telapak). Leher tidak digambar; kepala menempel di kerah.
- Wajah (relatif ke pusat kepala, r = 105): mata = titik hitam bulat diameter 16 px di (±0,32r, −0,05r); alis = garis 5 px panjang 34 px di (±0,32r, −0,32r); mulut = lengkung 5 px lebar 30 px di (0, +0,35r); pipi = elips `#F2A0A8` 34×18 px α .85 di (±0,58r, +0,2r), hanya saat senang/tersipu.
- Rambut pria: tutup gelap `#2E211C` = setengah lingkaran atas kepala yang dipotong garis lurus horizontal di −0,1r (poni rata), dengan garis tepi yang sama.
- Rambut wanita A: bentuk kapsul gelap di BELAKANG kepala, lebar 1,35× kepala, turun sampai pinggang (±330 px di bawah pusat kepala), ujung bawah membulat; poni = dua lengkung dari belahan tengah ke pelipis di depan kepala. Wanita B: rambut sebahu + sanggul (lingkaran 70 px di puncak kepala) + pita merah (dua segitiga dengan titik tengah) di sisi kiri sanggul.
- Badan pria: jas = trapesium 260 px lebar bahu → 200 px di bawah, tinggi 250 px, sudut bahu dibulatkan 20 px; segitiga kemeja putih di kerah, dasi merah (belah ketupat panjang 18×110 px), satu kancing emas kecil. Lengan = kapsul jas `#1E1C20` tebal 40 px bergaris tepi, dua ruas (bahu→siku→pergelangan) yang diputar di sendi. Kaki = kapsul hitam 40 px dua ruas, lutut sedikit membuka keluar (gaya kaki "O"), sepatu = elips cokelat 72×38 px.
- Badan wanita: bodis = persegi panjang 130×110 px, sabuk 12 px, rok = trapesium melebar (130 → 250 px, tinggi 200 px) dengan 4–6 garis lipit tegak tipis. Lengan = garis putih 14 px dengan tepi gelap 4 px (lebih ramping dari pria). Kaki = garis hitam 12 px, sepatu = elips putih 50×30 px.
- Tangan: lingkaran putih diameter 36 px bergaris tepi, tanpa jari. Bayangan: elips `rgba(0,0,0,.22)` 220×36 px di bawah kaki.
- Pose (sudut sendi dari tabel kunci, peralihan 0,25 dtk easeInOut): berdiri tangan turun; tangan di pinggang (siku keluar); satu tangan melambai/menggaruk kepala; menunjuk; tangan menyilang di dada; tangan menempel di telinga (mendengarkan); duduk di sofa (paha horizontal, betis tegak); bergandengan (tangan dalam saling menyentuh di antara tokoh); bersandar ke pasangan (kepala miring 8° ke arah pasangan).
- Ekspresi (ganti per frasa, bukan per kata): netral (titik + lengkung kecil); senang (titik + senyum + pipi); bahagia (mata lengkung "^ ^" + pipi); tertawa (mata "^ ^" + mulut D terbuka berlidah); kaget (mata lingkaran putih berpupil + mulut "o"); sedih (alis miring naik ke tengah + mulut lengkung turun + tetes air); marah (alis miring turun ke tengah + mulut lengkung turun/gigi terkatup + tanda marah); gugup (mulut zig-zag + tetes keringat di pelipis); datar/kesal (mata garis setengah + mulut garis lurus).
- Tokoh tidak pernah beku: goyang badan ±2° sinus 0,5 Hz, kepala mengangguk 3 px saat narator bicara, kedip (titik mata jadi garis 3 frame) tiap ±3 dtk. Tokoh masuk dari tepi kanan dengan jalan langkah kecil 0,8–1 dtk.
- Wajah berubah warna untuk emosi kuat: isi kepala diganti merah muda `#F4A0A0` (marah) atau hijau muda `#B8D8A0` (cemburu) selama satu frasa.

**Latar**: dibangun dari bentuk datar (persegi panjang dinding, lambris, jendela dengan kusen, gorden berlipit garis tegak, rak buku berisi persegi warna-warni, bingkai foto berisi gambar sederhana, tanaman pot, lampu lantai/gantung). Lantai = ubin perspektif (garis menuju titik hilang di tengah, y ±1300) atau papan kotak-kotak. Karpet = elips bertingkat. Glow lampu/jendela = gradien radial kuning `rgba(255,230,160,.45)` dengan `globalCompositeOperation='screen'`. Vinyet gelap tipis α .18 di tepi. Butiran halus α .04 opsional.

**Kamera**: hampir selalu diam, setinggi mata, framing seluruh badan. Push-in pelan skala 1,00 → 1,10 sepanjang shot (easeInOut) untuk shot pertanyaan, shot penegasan, dan shot penutup; push-in sangat halus 1,00 → 1,03 boleh di shot lain. Close-up = tokoh diskala 2,2–2,6× sampai badan keluar tepi bawah, latar diblur (`ctx.filter='blur(14px)'` pada lapisan latar) atau diganti bokeh oranye (lingkaran lembut `#F2B080` α .25).

**Ikon emosi** (di sekitar kepala, pita y 750–1150 pada shot lebar):
- Hati: dua lingkaran + segitiga, 30–60 px, muncul di antara/atas pasangan, naik 60 px/dtk sambil goyang kiri-kanan ±10 px dan memudar dalam 1,5 dtk; 4–7 hati bergiliran.
- Tanda marah: empat lengkung "urat" merah membentuk silang, 60 px, di atas kepala; pop skala 0 → 1,15 → 1 dalam 0,2 dtk, berdenyut 2 Hz.
- Uap: 3–4 gumpalan lingkaran putih bergaris abu di samping kepala, berdenyut dan berganti bentuk tiap 0,2 dtk.
- Tetes air: bentuk tetes `#9CCBEB` 22×32 px di pelipis atau pipi, jatuh pelan 40 px/dtk.
- Awan hujan: awan abu 180×90 px di atas kepala dengan 5–7 tetes yang jatuh berulang.
- Kilau: bintang 4 sudut kuning 24–40 px, berkedip (skala 0 → 1 → 0 dalam 0,6 dtk), 2–3 sekaligus.
- Tanda tanya: lencana lingkaran putih 70 px bergaris gelap berisi "?" hitam, bertambah satu per satu (1 → 3) tiap 0,3 dtk.
- Lencana ikon: lingkaran putih-krem 120 px bergaris gelap berisi ikon sederhana (kaus kaki, koin, sapu, baterai lemah, bulan, awan petir, beban "KG"), muncul pop 0,2 dtk tepat di frasa yang menyebutnya; untuk daftar, lencana bertambah satu per satu dan yang lama tetap tinggal.
- Perangkat cerita lain (pilih sesuai isi): kalender dinding berheader merah yang diisi tanda X bertahap; jam dinding; topeng wajah bulat kuning tersenyum yang dipegang di depan wajah ("sisi yang ditunjukkan ke orang lain"); panah tebal semi-transparan kuning/biru dari tepi menunjuk kepala ("banyak hal"); roda gigi oranye berputar pelan 20°/dtk di sekitar kepala ("pikiran bekerja keras"); balon "..." di atas kepala yang diam; tanda larangan merah di antara dua tokoh; lengkung suara jingga di dekat telinga; langit jendela yang berganti siang → senja → malam dalam satu shot; layar terbelah dua dengan garis putih 8 px di x 540 ("dua dunia berbeda").

## Tempo & struktur
Durasi 30–40 dtk, 65–95 kata, 6–9 shot. Satu shot ≈ satu kalimat; panjang shot 1,3–8 dtk, median ±5 dtk (versi cepat: median ±2,7 dtk). Cut keras di jeda antarkalimat (0,2–0,45 dtk), boleh di koma. Caption berganti tiap 1–3 dtk. Kerangka ±36 dtk:
- 0–5 dtk, hook: adegan lengkap sudah tampil di frame 0 (tanpa intro/judul). Dua tokoh di ruangan, konflik/paradoks langsung terlihat lewat ekspresi dan ikon. Narasi: "Kenapa [perilaku pasangan] …?" atau paradoks "[A], tapi [B]."
- 5–6,5 dtk (opsional): close-up satu tokoh bingung, tanda tanya bertambah, push-in.
- 6,5–14 dtk: jawaban "Karena …" / "Sebenarnya …". Satu tokoh di tengah, ekspresi berganti per frasa.
- 14–19 dtk: penjelasan kedua; pasangan berdampingan, satu efek suasana (langit berganti, split screen).
- 19–26 dtk: contoh/daftar konkret, lencana ikon bertambah satu per satu atau ekspresi berganti tiap item.
- 26–31 dtk: kontras "bukan …, tapi …" (close-up dengan latar blur, atau dua tokoh duduk di sofa).
- 31–37 dtk: penutup hangat (saling memahami, mendengarkan, perhatian); tokoh tersenyum, hati melayang, push-in pelan, tahan sampai narasi selesai + 0,5 dtk, lalu berhenti (tanpa kartu akhir).

## Caption & teks layar
- Satu-satunya lapisan teks. Rata tengah, tanpa kotak/pita latar, tanpa sorotan kata, tanpa karaoke.
- Posisi: pusat baris y 640–825 (33–43 % tinggi), tepat di ruang kosong di atas kepala tokoh. Pilih y per adegan supaya dasar caption ±60 px di atas puncak kepala tertinggi atau ikon di atasnya. Close-up/tokoh besar: naik ke y 330–560.
- 1–5 kata per halaman, 1 baris (2 baris maks). Halaman muncul utuh dengan fade-in 0,2 dtk (6 frame) tepat di awal frasa (dari waktu kata whisper); hilang seketika saat halaman berikut datang.
- Jaga zona caption bersih: jangan menaruh benda terang/putih atau ikon di y ±60 px dari baris caption; kalau latar di sana terang (jendela, langit), tambahkan bayangan caption lebih tebal (blur 10, α .7).
- Bawah layar (y > 1730) kosong dari teks.

## Suara
- Speko gaya **tenang** (bertutur hangat dan santai seperti teman yang menjelaskan, bahasa sehari-hari "nggak", "kok"; jeda 0,2–0,45 dtk antarkalimat; nada naik di pertanyaan pembuka, melunak di kalimat penutup). Satu narator, tanpa dialog tokoh.
- Musik: piano/akustik lembut hangat disintesis lokal (akord mayor pelan, ±80 BPM), sekitar −20 dB, turun 8 dB di bawah suara, fade-out 1 dtk di akhir.
- SFX ringan (dugaan, satu per momen, di jeda suara): synth pop kecil saat lencana ikon/tanda tanya muncul, tick lembut untuk tanda X kalender, nada "ding" lembut saat hati besar di penutup. Tanpa whoosh (tidak ada transisi bergerak).

## Wajib
- Tokoh dibangun dari fungsi yang sama di setiap shot (ukuran kepala, garis 6 px, warna baju) supaya konsisten; pasangan tetap sama sepanjang video.
- Kepala bulat putih besar dengan wajah sederhana (titik, garis, lengkung); ekspresi dan pose berganti per frasa sesuai kalimat.
- Shot lebar: kepala di y 860–1290, kaki di y 1340–1690, lantai/karpet mengisi y 1340–1920, ruang di atas kepala kosong untuk caption.
- Setiap shot = lokasi atau framing baru (ruang tamu, kafe, jalan senja, taman, kamar, dapur); setiap adegan berpencahayaan hangat, malam pun diberi lampu/jendela kuning.
- Minimal satu ikon emosi per shot, dan penutup selalu positif dengan hati melayang.
- Alur naskah: pertanyaan/paradoks → "Karena…"/"Sebenarnya…" → 2–5 contoh konkret → "bukan …, tapi …" → penutup hangat.

## Jangan
- Jangan kotak di belakang caption, kata berwarna, karaoke, atau caption di setengah bawah layar.
- Jangan transisi dekoratif (whip, kilat putih, glitch, zoom blur, fade ke hitam); hanya cut keras.
- Jangan judul pembuka, nomor poin, progress bar, label bergaris, CTA teks, atau logo.
- Jangan foto, footage, wajah orang sungguhan, render 3D, atau gambar AI; semuanya bentuk kanvas datar.
- Jangan shot lebih pendek dari 1,3 dtk atau montase cepat; jangan palet dingin/monokrom sepanjang video.
- Jangan menggurui atau menyalahkan satu jenis kelamin; bingkai sebagai "memahami", bukan "menghakimi".
- Jangan menyalin kalimat, topik persis, atau tokoh dari video sumber; buat pasangan studio sendiri dengan warna baju yang sama gayanya.

## Contoh frame
- `asli/contoh-1.jpg` — tiru: shot lebar ruang tamu hangat (gorden, lukisan bentuk geometris, rak buku, lampu lantai bercahaya, karpet bundar bertingkat), pasangan berdiri kiri-kanan dengan proporsi kepala besar, pria jas berkaki "O" tebal, wanita gaun marun berlengan putih tipis, bayangan elips di kaki.
- `asli/contoh-2.jpg` — tiru: dua tokoh marah bertangan di pinggang, tanda marah merah di atas kepala, lencana lingkaran putih berisi ikon kaus kaki di antara mereka, caption dua baris di atas kepala, barang berserakan di lantai.
- `asli/contoh-3.jpg` — tiru: variasi wanita bersanggul berpita merah dan gaun teal, ekspresi tertawa "^ ^" bermulut terbuka, berkas cahaya diagonal dari jendela senja, lampu gantung, kilau kecil.
- `asli/contoh-4.jpg` — tiru: close-up wanita sampai keluar tepi bawah, latar ruang tamu diblur kuat, awan hujan abu dengan tetes biru di atas kepala, air mata, caption tetap di atas kepala.
- `asli/contoh-5.jpg` — tiru: pasangan duduk di sofa merah tua, pipi merah muda, hati kecil melayang di antara mereka, dinding kuning-krem bergaris tegak dengan glow lampu gantung.
- `asli/contoh-6.jpg` — tiru: layar terbelah dua oleh garis putih tegak (kiri taman senja dengan lampu untai, kanan dapur), satu tokoh di tiap sisi, caption dua baris tepat di tengah garis.

Bedah lengkap: `asli/gaya.md` (baca seluruhnya bila perlu detail)
