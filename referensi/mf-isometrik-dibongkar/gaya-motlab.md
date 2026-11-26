# Gaya 7 — Maket Isometrik Dibongkar

Ringkas: Benda atau mesin dilihat dari pojok atas seperti maket, kamera terus mendekat lalu menyelam lewat lingkaran zoom, bendanya dibongkar jadi bagian-bagian berlabel, dibelah lurus, dan cara kerjanya mengalir sebagai cahaya. Satu gerak kamera kontinu yang tenang dan rapi, tanpa potongan keras.

Cocok untuk: cara kerja mesin dan benda (mesin cuci, kulkas, dispenser, pompa air, kipas, kunci, meteran air/listrik, lift, pembangkit), isi bangunan dan infrastruktur (septic tank, saluran, gardu), "apa yang terjadi di dalam ...". Tidak cocok untuk cerita bertokoh, sejarah, atau psikologi.

## Palet
- Studio gelap (latar setelah zoom): radial `#34505C` → `#1D2F37` → `#0F1A20`, grid tipis 64–72 px opasitas 5%, vignette
- Varian studio: dapur `#2A2620` → `#12110D`; grafit `#3B4045` → `#111315`; terakota `#4B3A31` → `#17110E`
- Dunia maket (sebelum zoom): langit `#D9E6E4` → `#ECE6D6`, ubin `#C9BCA6`, cat dinding `#EADCC2`, ubin dinding `#9FC4B8`, bata `#C4673F`, plester `#EFE6D6`, tanah potong `#987649`
- Penampang (bidang belah, hangat): kabinet `#F28C4A`, plastik `#F2C14E`, tembaga `#D9773A`
- Bahan luar: baja `#DBE3E8`, beton `#A8A39A`, karet `#6A6F75`, putih casing `#F2F2EE`
- Aliran bercahaya: air/dingin `#29B6FF` / UI `#8FDCFF`, panas `#EFA63F`, listrik `#ECC875`
- Aksen HUD dan kata kunci `#FFC35A`; teks `#FAFEFF`; titik label cyan `#8EDBF8`

## Tipografi
- Judul/label: sans tebal sistem (Segoe UI Black / Arial 900); label mono: Consolas / Courier New Bold. Tidak ada teks di bawah 30 px.
- Label komponen TANPA kotak: titik bercahaya 10 px (cyan, atau aksen untuk bagian penting) + garis penunjuk 2 px putih + nama 44 px mono KAPITAL tracking 4 px + baris kedua 30–32 px mono huruf kecil + garis bawah 2 px.
- Label cara kerja besar: 64–76 px sans tebal KAPITAL warna aliran/aksen, dengan anak kalimat 34 px putih bergaris bawah ("AIR TERLEMPAR / keluar lewat lubang").
- HUD kiri atas: jejak lokasi mono 30–34 px KAPITAL "BENDA › DIBONGKAR" (bagian terakhir aksen), di bawahnya "×8" 76 px tebal + "ZOOM" mono 30 px; angka berjalan 70 px aksen + satuan mono 30 px.
- HUD kanan atas: peta kecil bulat d 220 px bergaris putih 4 px + nama tempat mono 30 px KAPITAL ("POSISI DI DAPUR").
- Caption: 64–72 px sans tebal putih tanpa kotak, kata baru muncul dari 35% ke 100% opasitas.

## Gerak & kamera
- Proyeksi isometrik di 2D: titik 3D (x,y,z) → layar `X = (x−y)·cos30°`, `Y = (x+y)·sin30° − z`. Garis tegak tetap tegak. Gambar kotak sebagai 3 muka (atas terang, kiri sedang, kanan gelap), urut belakang ke depan.
- Maket: lantai dipotong memperlihatkan ≥4 lapisan (ubin, adukan, beton, tanah), dinding dipotong rendah memperlihatkan bata + plester, 6–10 benda pendukung bertekstur (ember, rak, keset, tanaman pot) + 1–2 gerak kecil.
- Push-in tanpa henti dari frame 0: skala naik eksponensial (0–3 dtk lambat, 3–6 dtk cepat). Goyang halus ±0,05° supaya hidup.
- Lingkaran zoom (tanda tangan gaya): dari bagian target, lingkaran bercincin putih 6 px membesar 0,5–0,9 dtk (`ctx.save(); ctx.arc(...); ctx.clip()`), di dalamnya studio gelap dengan benda yang diperbesar; di luar dunia maket.
- Di studio: benda digambar 3/4 dengan perspektif sempit (hampir isometrik), orbit pelan disimulasikan dengan menggeser sisi samping sedikit demi sedikit; bayangan kontak elips lembut di bawah.
- Bongkar: panel terangkat dan memudar 0,7 dtk (easeInOut), berurutan dengan jeda ±50 ms, bagian-bagian melayang terpisah (exploded view) dengan label masing-masing.
- Belah: bidang potong lurus menyapu dari depan ke tengah dengan bingkai garis bercahaya; bagian yang terpotong menampilkan penampang hangat oranye/kuning, jelas beda dari bahan luar.
- Cara kerja: strip dan butir bercahaya (`globalCompositeOperation='lighter'`, `shadowBlur 16`) mengalir di selang tembus pandang (opasitas 0.38), bagian berputar (kecepatan tampak ≤7 rad/dtk; rpm asli ditulis sebagai angka). Satu push klimaks di fase ini.
- Label: garis dulu (0,25 dtk), teks menyusul, tepat saat kata diucapkan; maks 2–3 label aktif, di y 520–1330, x ≤ 930.
- Opsional di akhir: lingkaran menutup kembali ke maket.
- Satu scene panjang lebih setia daripada banyak scene (gaya ini tanpa potongan); jika dipecah, gerak kamera harus menyambung frame demi frame.

## Tempo & struktur
- 30–45 dtk, 60–80 kata, tempo lega ±2,6 kata/dtk, jeda 0,4 dtk (0,5 setelah pertanyaan).
- 0–3 dtk hook: pertanyaan di atas maket yang sudah bergerak ("Kamu tau ga? [Benda] ini, gimana caranya [hasil]?"), teks hook di tengah layar.
- 3–6 dtk: push-in + 1–2 label nama benda, jejak lokasi ×1 → ×5; "Coba kita bongkar [bagian]." tepat saat lingkaran zoom.
- 6–12 dtk: dibongkar, "Ada A, B, C, dan D." (satu label per nama, nama di narasi = teks label), peta kecil muncul.
- 12–28 dtk: dibelah + bekerja: 4–5 kalimat sebab-akibat, aliran cahaya, angka berjalan bersumber.
- 28–32 dtk: kalimat yang menjawab hook; kalimat penutup brand hanya kalau diminta.

## Caption & teks layar
- Caption di bawah, tengah blok y ≈ 1555–1630, putih tanpa kotak, maks 6 kata / ±30 karakter, 1 baris.
- Kata kunci episode boleh berwarna aksen `#FFC35A`; tanpa kotak highlight.
- HUD kiri atas (jejak + zoom + angka), peta kecil kanan atas; sumber klaim kecil tepat di atas caption.
- Nama akun dari data/brand.json kalau diisi, kecil di kanan bawah.

## Suara
- Speko gaya **tenang** (penasaran seperti dosen muda yang ramah, tempo sedang-lambat, jeda jelas).
- Tanpa musik menonjol: bed ambience pad sangat pelan (±−18 dB) atau tanpa musik.
- SFX kecil sintetis: `synth whoosh long` lembut di lingkaran zoom, `synth pop` saat panel lepas, `synth shutter` saat bidang potong menyapu, `synth tick` hanya untuk 1–2 label penting. Target ±−15 LUFS.

## Wajib
- Pola tetap: jauh → zoom → bongkar → belah → cara kerja, dalam gerak kontinu.
- Sudut isometrik benar (garis tegak tegak), maket berlapis dan bertekstur.
- Label tanpa kotak (titik + garis + teks bergaris bawah) yang muncul tepat di katanya.
- Penampang berwarna hangat yang kontras dengan bahan luar.
- Hal tak terlihat (air, panas, listrik) sebagai aliran cahaya.
- Peta kecil harus benar-benar memperlihatkan letak bagian target.
- Angka hanya yang bersumber.

## Jangan
- Jangan potongan keras atau kamera diam.
- Jangan tokoh/wajah manusia.
- Jangan label berkotak atau lebih dari 3 label aktif sekaligus.
- Jangan teks lebih kecil dari 30 px.
- Jangan benda polos seperti mainan: tambahkan baut, klem, pegas, kabel merah-hitam, lilitan tembaga, tekstur logam disikat.
- Jangan menyalin kalimat atau mengulang topik seri contoh (mesin jet, kincir angin, PLTA, lift, rice cooker, mesin cuci) tanpa sudut baru.

## Contoh frame
- `asli/contoh-1.jpg` — fase cara kerja: benda dibelah dengan penampang oranye, aliran biru bercahaya, label besar "AIR TERLEMPAR", HUD jejak + ×8 + angka 1.000, peta kecil bulat.
- `asli/contoh-2.jpg` — exploded view di studio gelap bergrid: tiap bagian melayang dengan label titik-garis-teks mono, ×16 ZOOM.
- `asli/contoh-3.jpg` — bongkar bertingkat dengan label dua baris (nama + keterangan) dan peta kecil "POSISI DI BUKIT".
- `asli/contoh-4.jpg` — susunan vertikal bagian mesin yang terpisah, titik label cyan vs aksen untuk bagian penting.
- `asli/contoh-5.jpg` — potongan bangunan: dinding terbuka, bagian dalam padat berdetail, caption putih besar di bawah.
- `asli/contoh-6.jpg` — varian studio dapur coklat gelap: benda rumah tangga dibongkar bertumpuk, uap, caption kata baru masih redup.
