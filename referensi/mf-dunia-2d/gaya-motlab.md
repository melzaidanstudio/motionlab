# Gaya 10 — Dunia 2D Berlapis

Ringkas: Dunia 2D yang dilukis ulang tiap frame dari banyak lapisan (langit, gunung jauh, medan tengah, subjek, tokoh siluet, rumput depan), kaya kabut, sinar, dan tekstur, dengan kamera 2,5D yang tidak pernah diam. Penjelasan sains digambar di dalam dunia itu, sehingga penonton merasa "pergi ke sana".

Cocok untuk: sejarah, legenda, alam, geografi, asal-usul tempat, misteri, sains yang punya "tempat" (gunung, laut, gua, langit, cuaca: kenapa langit biru, kenapa hujan berbau). Tidak cocok: perbandingan angka padat, tutorial aplikasi, daftar tips, mesin yang dibongkar.

## Palet
Satu keluarga, empat cara melukis. Pilih satu suasana per video:
- **Anime fajar** (alam, legenda, perjalanan): langit `#1E2753 → #4A4C8C → #B97498 → #F2A47C → #FFDDA4`; gunung `#8A84B3 #6F6A9D #55598B`; subjek `#5D5677 #44556B`; kabut `#F6D2C2`; rim cahaya `#FFBF86`; aksen `#FFD27A`.
- **Anime siang** (sains sehari-hari + diagram): langit `#2A64B8 → #93C4EC → #DDF0F8`; hijau `#5E93A6 #4E7A5E #2F5D45`; pasir `#C9B48F`; air `#3F86C4`; aksen `#FFE27A`.
- **Anime malam**: langit `#070B1E → #26305E → #3E4878`; darat `#2D3664 #1B2342`; lampu `#FFC870`; bulan di kanan + bintang.
- **Noir malam** (misteri, kejadian malam): `#04060B → #0A1426 → #11223B → #1E2F49`; pasir `#3B4F6C`; kabut `#6A83A0`; bulan `#EEF2F5`; SATU warna hangat `#FFC84A`.
- **Cat air** (puitis: cuaca, aroma, musim): kertas `#F4EFE4`; biru `#7F9CC8 #5B77AE`; hijau `#6D8C7B`; oker `#DCC29C`; tinta `#2B2B35`; aksen `#A4553A`.
- **Ukiran** (sejarah abad 17-19, penjelajah): kertas `#E9DCC0`; tinta `#2B1D14`; sepia `#8E8272 #5C5247`; matahari vermilion `#B5442A`.
Perspektif udara: lapisan jauh pucat mendekati warna langit, lapisan dekat gelap dan kontras.

## Tipografi
- Judul/kicker: 84-150 px, serif berkarakter. Anime: `"Georgia"` bold atau `"Palatino Linotype"`, warna `#FFF5E6`, baris kedua `#FFD889`, bayangan ungu + pendar. Noir: `"Rockwell"`/`"Georgia"` 800 `#EEF2F5`, bayangan tinta keras offset (6, 7) px, baris 2 `#FFC84A`. Cat air: `"Constantia"` `#2B2B35`, baris 2 `#A4553A`, halo kertas. Ukiran: `"Cambria"` huruf kapital kecil `#2B1D14`, baris 2 `#B5442A`.
- Subtitle: 56-62 px, 700-800, `"Segoe UI"` atau `"Trebuchet MS"`, huruf biasa.
- Label: minimal 44 px, 700. Jangan font teknis, kondensed, atau mono.

## Gerak & kamera
- Kamera 2,5D: setiap lapisan punya faktor paralaks `p` (langit .03, gunung jauh .1, medan .4, subjek .7, punggung dekat .9, rumput depan 1,15). Posisi layar = `pusat + (dunia - kamera) * p`, skala ikut `1 + (zoom-1) * p`.
- Dasar: dolly-in pelan + goyang noise 6-8 px. Tidak ada frame diam; satu benda bergerak di setiap lapisan (awan hanyut, asap, burung jauh, kendaraan berdebu, rumput bergoyang).
- Hook: sesuatu menutup lalu tersibak (lautan awan, kabut, tirai) sambil kamera turun/mundur dan sinar menyala.
- Cahaya satu sumber (matahari/bulan/lampu). Sisi terang tiap bentuk = isi warna rim lalu bentuk yang sama digeser (14, 5) px diisi warna dasar → pita terang di sisi cahaya; sisi bayangan diberi poligon gelap α .28. Kaki gunung memudar ke kabut.
- Pasca per varian (di canvas, setelah semua lapisan): anime = sinar dewa ±15 berkas (`lighter`/`screen`) + bloom murah + noda `soft-light` + vinyet; noir = goresan kuas bertirus di punggung + raster titik `multiply` + vinyet kuat, cahaya hangat digambar paling akhir; cat air = isi α .86 + rembesan bergeser α .22 + granulasi `multiply` + tepi basah; ukiran = arsiran garis (tebal = gelap), garis langit mendatar, foxing tipis.
- Tekstur ikut lapisan (bukan stiker di layar). Bentuk berat (gunung bertekstur) digambar sekali ke canvas cadangan lalu ditempel.
- Transisi khas varian (layar tertutup penuh, adegan baru terbuka ≤ 0,2 dtk): anime = hembusan pasir/cahaya dari kanan; noir = cipratan tinta; cat air = satu tetes cat mekar; ukiran = tirai arsiran bergaris merah.
- Easing: easeInOut untuk kamera, easeOut untuk teks masuk. Acak dari benih tetap.

## Tempo & struktur
Durasi 40-60 dtk, ±2,4 kata/dtk (95-140 kata). Tempo pelan seperti mendongeng; adegan 5-12 dtk, kamera terus bergerak di dalamnya.
- 0-3 dtk, hook: dunia tersingkap. "Kamu tau ga? [fakta tempat yang mengejutkan]."
- 3-9 dtk: "[Pertanyaan]? Yuk, kita bongkar." lalu "Di [tempat]..."; dolly-in + 1-2 label.
- 9-20 dtk: "Ternyata..." masuk ke mekanisme (menyelam/menembus objek, malam ke siang, zaman lampau).
- 20-35 dtk: puncak, satu momen wow dengan gerak paling besar (guncang, kilat, crane naik) + satu bunyi.
- 35-45 dtk: jawaban, kata kunci beraksen, tarik mundur memperlihatkan semuanya.
- 45-55 dtk: penutup bertanya ke penonton; mundur jauh, cahaya menjadi titik kecil.

## Caption & teks layar
- Subtitle per frasa 2-4 kata, satu baris, pusat y ±1480 px, di atas lapisan depan yang gelap.
- Karaoke: kata aktif putih krem, kata kunci kuning `#FFD27A` (noir: distabilo `#FFC84A`, cat air/ukiran: `#A4553A`/`#B5442A`). Kata belum diucapkan redup 40 %.
- Bentuk subtitle per varian: anime teks polos berbayang lembut; noir kotak komik putih garis 5 px + bayangan offset 11 px; cat air sobekan kertas krem; ukiran label krem bingkai ganda.
- Label menunjuk benda yang sedang disebut, garis tipis ke benda, ikut paralaks lapisannya. Minimal 44 px, x 70-920.
- Diagram sains di dalam dunia: berkas cahaya, molekul (r ≥ 30), partikel (r ≥ 14), panah tebal ≥ 14 px, selalu bergaris tepi gelap + cincin putih, maks 3 jenis benda, tiap benda berlabel.
- Zona aman: atas 180, bawah 1540, kanan 920. Tokoh hanya siluet tanpa wajah, kecil, sebagai pembanding skala.

## Suara
- Speko: gaya **tenang** (pencerita hangat yang mendongeng, pelan, jeda sebelum kejutan). Noir: gaya **serius**, lebih rendah dan berbisik.
- Musik: ambient sinematik disintesis lokal (pad panjang + nada lonceng/celesta jarang); noir = drone rendah + petikan pelan. Sekitar -15 dB, turun 8 dB di bawah suara. "Air bed" pelan bisa jadi angin.
- SFX jarang: whoosh medium/long saat awan tersibak atau transisi khas, pop/tick lembut saat sinar menyala atau label emas muncul, thud saat angka/cap mendarat atau setelah "bongkar".

## Wajib
- Minimal 3 kedalaman di setiap frame, kabut di kaki tiap kelompok gunung, satu sumber cahaya yang jelas.
- Hook = sesuatu tersibak + kamera bergerak sejak frame pertama.
- Satu benda bergerak di setiap lapisan.
- Legenda selalu diberi penanda ("menurut cerita rakyat", "konon"); angka di layar bersumber.
- Ganti varian/suasana, transisi, atau arah cahaya supaya dua video berurutan tidak kembar.

## Jangan
- Jangan dunia datar seperti vektor tanpa kabut dan rim; jangan bentuk 3D primitif polos.
- Jangan awan/asap dari lingkaran transparan bertumpuk ("sosis"): gambar opak di canvas cadangan lalu tempel sekali.
- Jangan titik putih kecil di langit siang (terbaca salju); pakai daun/kelopak berwarna ≥ 10 px.
- Jangan sinar dewa menyapu lapisan paling depan; jangan kilatan putih saat transisi.
- Jangan darah atau jenazah; korban cukup siluet yang memudar.
- Jangan pakai komposisi contoh (gunung berasap di lautan pasir + tokoh di batu yang sama) sebagai video jadi.

## Contoh frame
- `asli/contoh-1.jpg` — tiru: berlapis jelas (langit senja bergaris awan, matahari pucat kiri, gunung berasap, gunung jauh pucat, pohon pinus siluet, tokoh siluet di batu depan, rumput gelap), kabut di kaki gunung, label tipis dengan garis ke kawah, subtitle polos dengan kata kunci kuning, tekstur butiran halus.
