# Gaya 3 — Kita Bikin Sendiri

Ringkas: Penonton diajak "membangun" sebuah alat rumah tangga dari solusi paling polos; tiap percobaan gagal sebagian dan kegagalannya melahirkan komponen berikutnya, sampai alatnya jadi. Visualnya diorama lembut bercahaya hangat dengan figur manekin, partikel panas/dingin, dan caption polos 1–4 kata.

Cocok untuk: cara kerja alat rumah (kulkas, dispenser, termos, magic com, setrika uap, water heater, panci presto, pompa air, powerbank), membongkar mitos perawatan alat, sains dapur sehari-hari.

## Palet
- Kamar hangat: dinding `#F0D9AD`, cahaya sore `#FFE6B8`, lantai `#F6EEE2`, kayu gelap `#5A3A2A`, kursi hijau `#5FA67A`
- Kamar dingin: dinding `#A9B4C2`, langit-langit `#4E5A6E`, unit putih `#EEF1F4`
- Luar rumah: langit `#4D8FD6` → `#BFE0F7`, awan `#FFFFFF`, rumput `#6FA344` bergaris `#7DB24F`, tanah irisan `#7A4A2E`, dinding rumah `#F2F2F0`, genteng `#C0583A`
- Figur: kayu `#D9A27A` dengan sisi gelap `#B07A55`, kaos mustard `#E8B04A`, celana krem `#CBB89A`; figur kedua seragam biru tua `#2F4A7A`
- `#F28C3A` aksen panas (partikel, pita panas, kata aktif kedua); `#DDEBFA` partikel dingin/uap
- `#FFD27A` kata aktif caption; `#FFFFFF` teks caption

## Tipografi
- Caption: sans sistem tebal (Segoe UI Semibold/Arial 700), 62–70 px, huruf kecil seperti diucapkan, putih, bayangan lembut `0 3px 10px rgba(0,0,0,0.35)`, tanpa kotak dan tanpa outline tebal.
- Label komponen: pil putih 32–36 px weight 700, teks gelap `#2A2A2A`, titik oranye di kiri; muncul hanya saat namanya diucapkan.
- Panel data di dinding (diegetik): angka 44–52 px "30°C / 86%", font sistem tipis, angka naik/turun.
- Catatan kaki sumber (hanya untuk mitos/angka): 24 px, putih 80%, di bawah.
- Tidak ada judul/header tetap; nama akun dari data/brand.json kalau diisi, kecil di pojok bawah.

## Gerak & kamera
- Tiruan render lembut di 2D: semua bentuk punya gradien halus (linear untuk dinding, radial untuk benda bulat), tepi membulat, tanpa garis tinta.
- Cahaya: berkas jendela berupa poligon kuning transparan (`globalCompositeOperation = 'screen'`, opasitas 0.25) yang jatuh miring di lantai; vignette hangat di tepi.
- Bayangan kontak: elips hitam 20–30% dengan `ctx.filter = 'blur(14px)'` di bawah setiap benda dan figur.
- Kedalaman: 3 lapisan (latar dinding, benda tengah, benda depan); lapisan depan di-blur 4–6 px saat kamera fokus ke tengah (kesan depth-of-field).
- Figur manekin: kapsul dan bola bergradien, sendi bulat, diputar per segmen (bahu, siku, leher) untuk pose: kipas-kipas leher, membungkuk, mendongak, berkacak pinggang.
- Cutaway rumah: gambar rumah tampak depan yang dindingnya "dipotong" memperlihatkan isi kamar, dengan irisan tanah coklat di bawah rumput.
- Partikel adalah bahasa utama: titik oranye = panas, titik putih kebiruan = uap/dingin. Mengalir sepanjang jalur pipa (titik bergerak di polyline) dengan garis putus-putus yang berjalan (`lineDashOffset`).
- Pita panas oranye bergaris (strip lebar bertekstur garis yang bergeser) mengalir dari unit dalam ke unit luar di shot tesis.
- Kamera: tiap langkah narasi = satu shot 2,5–4 dtk dengan dolly pelan (scale 1.0 → 1.08); antarshot potongan keras atau whip-pan 0,3 dtk dengan motion blur.
- Penutup kembali ke shot pembuka (loop).

## Tempo & struktur
- 55–75 dtk (target ±68), 145–175 kata, kata pertama di detik 0, tanpa kartu judul.
- 0–3 dtk: kalimat pembuka dari data/brand.json kalau diisi, lalu pertanyaan fenomena ("Kenapa ...?") + "Yuk, kita bikin sendiri."
- Percobaan naif (±7 dtk): solusi polos + 2 masalah. Percobaan kedua (±8 dtk): solusi lebih pintar + analogi tubuh/dapur + masalahnya.
- Solusi asli (±20 dtk): satu kalimat per komponen, tiap komponen menjawab masalah sebelumnya; nama teknis disebut setelah fungsinya jelas; ditutup "begitu terus" (siklus).
- Jawab hook ("Makanya ..."), mitos + manfaat praktis, bonus fakta kecil, tesis satu kalimat, payoff "Selamat, kamu udah bikin ...", lalu kalimat penutup dari data/brand.json.
- Shot rata-rata 2,7 dtk; 3 dunia berganti: kamar hangat → kamar dingin → luar/cutaway rumah.

## Caption & teks layar
- Caption di tengah, sekitar 62–66% tinggi layar (y ≈ 1200–1270), di dada figur.
- 1–4 kata per potongan, satu baris, maks ±26 karakter.
- Kata aktif kuning lembut `#FFD27A`; tanpa redup untuk kata lain.
- Tanpa kartu UI, tanpa stempel, tanpa header: informasi ada di dalam dunia (label pil, panel suhu).
- Setiap teks di layar harus sedang diucapkan atau dijelaskan di detik yang sama.

## Suara
- Speko gaya **ceria** yang santai (teman yang ngajak ngoprek, sedikit tersenyum); tesis diucapkan mantap.
- Tempo cepat-santai ±3 kata/dtk saat bicara, jeda 0,3 dtk; 0,5 dtk setelah pertanyaan.
- Musik: pad hangat tipis dari awal, ±15 dB di bawah suara.
- SFX sintetis lembut: `synth whoosh medium` saat ganti dunia, `synth pop` saat label muncul, desis (noise bandpass pendek) saat gas ditekan, `synth tick` untuk tetes air, nada ding lembut di payoff.

## Wajib
- Penonton sebagai pembuat: "kamu taruh", "kamu ganti", "kamu pakai".
- Setiap komponen lahir dari masalah langkah sebelumnya.
- Satu mitos yang dibongkar + manfaat praktisnya, nada netral.
- Partikel panas/dingin konsisten warnanya sepanjang video.
- Close-up harus tetap terbaca: tunjukkan komponen bersama pipa masuk/keluarnya + label.
- Payoff "Selamat, kamu udah bikin ..." sebelum penutup.

## Jangan
- Jangan close-up abstrak yang tidak bisa dikenali.
- Jangan label atau nama tokoh sejarah yang tidak diucapkan.
- Jangan menuduh profesi (mis. teknisi) atau merendahkan kelompok.
- Jangan garis tinta tebal atau HUD; tampilannya lembut dan bersih.
- Jangan meniru set video contoh persis (jendela kayu berteralis + kalender + kursi hijau yang sama, kaos biru bertopi pantai) atau kalimatnya.
- Jangan pakai merek/tulisan di kaos atau kalender selain nama akun dari data/brand.json.

## Contoh frame
- `asli/contoh-1.jpg` — kamar dingin abu-biru, figur mendongak, partikel putih keluar dari unit AC, caption polos satu kata di dada figur.
- `asli/contoh-2.jpg` — lembar kontak awal: kamar hangat bercahaya sore, pose figur berganti tiap shot, panel suhu di dinding, perpindahan ke kamar dingin dan pipa luar.
- `asli/contoh-3.jpg` — lembar kontak akhir: unit luar tembus pandang dengan partikel oranye, figur kedua berseragam, cutaway rumah dengan panah panas oranye, irisan tanah.
- `asli/contoh-4.jpg` — palet hangat penuh: gradien dinding krem jingga, bayangan lembut di lantai, ukuran dan posisi caption.
