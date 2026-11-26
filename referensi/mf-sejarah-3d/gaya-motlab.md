# Gaya 8 — Sejarah Sinematik Berkabut

Ringkas: Cuplikan dokumenter bernuansa film: satu objek bersejarah (kapal, candi, menara, jembatan) muncul dari kabut berlapis di bawah matahari rendah, kamera terus bergerak lalu menembus kulit objek seperti sinar-x untuk memperlihatkan rahasia tekniknya. Judul tahun serif besar dan label bergaris tipis, tanpa kotak.

Cocok untuk: sejarah benda/bangunan Indonesia atau yang dipakai sehari-hari (kapal pinisi, candi, rumah adat, menara/mercusuar, jembatan dan rel tua, irigasi sawah, gedung kolonial), "kenapa X dibuat begini?", dulu vs sekarang, rahasia teknik (sekat kedap air, fondasi, rangka). Tidak cocok untuk biografi tokoh atau konsep abstrak.

## Palet
- Set A fajar laut: langit `#203556` → `#EDB58C`, kabut `#B9A3A0`, kayu `#3A2418`, lak merah `#A3291C`, layar `#93402A`
- Set B batu siang-senja (candi, benteng): batu `#D9C3A0`, bayangan `#5E4330`, langit `#8DB4D6` → `#F2A66B`, rumput `#4E6B34`
- Set C malam biru (kota, menara): navy `#0A1424`, es `#CFE6F2`, lampu `#FFC86B`, logam `#8C6A4A`
- Set D kabut gunung (sawah, candi gunung): granit `#9C9A92`, hijau `#4E7A3A`, awan `#E8EEF2`, langit `#5E8FC8`
- Aksen hangat teks/lampu `#FFC27A` (B: `#F0B35A`, D: `#FFD08A`); aksen dingin sinar-x `#9FE8FF` (C: `#7FE3FF`)
- Pilih satu set per video; 5–7 warna saja.

## Tipografi
- Judul serif display dari font sistem (Georgia, Palatino Linotype, Constantia, atau Cambria): tahun 220–250 px, nama objek 90–110 px, label 56–64 px. Teks sans pendamping: Segoe UI / Arial 800.
- Masuk judul: letter-spacing merapat dari 0,16 em ke 0,07 em, tiap kata dari blur ke tajam (`ctx.filter = blur(8px→0)` + opasitas) 0,6 dtk.
- Tanpa kotak/pil: keterbacaan dari bayangan teks berlapis (dua `shadowBlur` 12 dan 30, hitam 60%) + selubung radial gelap lokal di belakang teks.
- Caption: sans 800 58–64 px putih, kata kunci (angka, tempat, tahun) warna aksen hangat.
- Label: serif 56–64 px putih ber-bayangan, titik bercahaya 10 px + garis siku 2 px warna aksen.
- Sumber klaim: 22–24 px putih 80%, di atas (y ≈ 260).

## Gerak & kamera
- Ganti kedalaman 3D dengan lapisan parallax 2D (dari jauh ke dekat): langit gradien vertikal + matahari rendah berglow → siluet jauh (gunung/pulau/kota) yang dimakan kabut → lapis kabut belakang → objek utama → lapis kabut depan → elemen depan bergerak (ombak, rumput, debu). Kecepatan geser tiap lapis 0.2× / 0.4× / 0.7× / 1× / 1.3× / 1.6×.
- Perspektif atmosfer: makin jauh makin pucat dan mendekati warna kabut (lerp warna ke `#B9A3A0` sesuai jarak), makin blur.
- Objek utama digambar 3/4 agak tinggi (bukan samping lurus) dengan elemen berulang yang bisa dihitung: papan lambung, jendela, pagar, tali, bata, anak tangga (loop `for`), variasi warna per elemen, noda usia (bercak transparan), satu sisi jelas lebih gelap (cahaya dari satu arah).
- Kabut: gumpalan gradien radial putih-krem opasitas 0.15–0.35, digeser pelan, dengan alpha memudar ke bawah supaya tidak terpotong garis lurus.
- Kamera selalu bergerak: daftar kunci `[detik, x, y, skala]` diinterpolasi halus (easeInOutSine), segmen ≥2,5 dtk, goyang genggam kecil (noise ±4 px).
- Pola: 0–2 dtk kamera "rendah" (lapis depan besar dan cepat, objek muncul dari kabut) → crane reveal (skala turun, lapis depan turun keluar layar, objek UTUH tampak, 3–8 dtk) → orbit lambat/time-lapse (langit berubah warna, objek dibangun bertahap) → dolly masuk lalu sinar-x → peristiwa (guncang kecil, ombak tinggi) → crane mundur dengan cahaya emas → dip ke gelap.
- Sinar-x: kulit objek memudar ke opasitas 0.28, garis tepi berglow dingin `#9FE8FF` (`globalCompositeOperation='lighter'`, `shadowBlur 14`), bagian dalam (sekat, rangka, fondasi) menyala berurutan.
- Pasca-proses palsu di 2D: bloom (salin kanvas, blur 20 px, tambahkan dengan 'lighter' 30%), sinar matahari (beberapa trapesium kuning transparan dari matahari), split-tone (bayangan teal, sorot hangat lewat lapisan 'soft-light'), tilt-shift (blur 3–4 px di 15% atas dan bawah), vignette 45%, grain halus 6% (noise ber-seed per frame).
- Dunia selalu hidup: bendera/layar berkibar (sinus), burung kecil (huruf V), percik, kapal/objek mengangguk; tiap ±2 dtk ada perubahan terlihat.
- Transisi antar scene: dip ke gelap atau kamera menembus objek; tanpa kilat putih.

## Tempo & struktur
- 40–60 dtk, 95–150 kata, tempo sedang, jeda 0,35 dtk (0,5 dtk sebelum angka/peristiwa).
- 0–2 dtk hook di atas kamera rendah: "Kamu tau ga? Kenapa [objek] [keanehan]?"
- 2–8 reveal objek utuh + judul tahun serif + label angka pertama → 8–16 latar sejarah (dibangun bertahap, dulu vs sekarang) → 16–26 inti mekanisme (sinar-x, 1–2 label) → 26–36 peristiwa → 36–45+ jawaban + penutup (kalimat penutup brand bila diminta), dip ke gelap.
- Satu scene panjang dengan kunci kamera per bagian lebih setia daripada banyak potongan.

## Caption & teks layar
- Caption dekat kaki objek di area gelap (air, bayangan), tengah blok y ≈ 1540–1600, 1 baris, maks 4 kata / ±26 karakter.
- Kata kunci warna aksen; tanpa kotak, dibantu selubung gelap lokal.
- Satu label per momen, menempel titik objek, muncul tepat di kata kuncinya, tampil ±2,5 dtk; x 200–900, titik tidak tertutup objek lain.
- Judul tahun besar hanya di reveal (2–8 dtk) dan boleh sekali di peristiwa.
- Nama akun dari data/brand.json kalau diisi, kecil di kanan bawah.

## Suara
- Speko gaya **serius** (narator dokumenter hangat dan tenang, jeda dramatis sebelum angka).
- Musik: pad ambient sinematik sintetis pelan (akor minor panjang, filter rendah), ±16 dB di bawah suara.
- SFX sintetis: `synth thud` saat judul tahun masuk, `synth whoosh long` di crane reveal, nada ding lembut + `synth riser` pendek saat sinar-x, `synth air bed` sebagai angin/ombak di jeda; derit kayu dari noise bandpass pendek bila perlu.

## Wajib
- Satu objek fisik dari bagian berulang, skala terasa nyata.
- Lapisan kabut di belakang DAN di depan objek; cahaya dari satu arah, satu sisi gelap.
- Kamera tak pernah diam; objek ditampilkan utuh dulu baru didekati.
- Sinar-x/penampang untuk rahasia teknik.
- Setiap tahun, jumlah, dan nama wajib bersumber (ensiklopedia, jurnal, situs resmi museum/UNESCO).
- Manusia hanya siluet kecil di kejauhan.

## Jangan
- Jangan wajah tokoh atau manusia dekat kamera; sejarah keagamaan tanpa sosok.
- Jangan kotak/pil di belakang teks.
- Jangan kilat putih saat transisi; jangan bloom berlebihan.
- Jangan objek terlihat seperti mainan: tambah detail skala nyata, kurangi tilt-shift bila terlalu "miniatur".
- Jangan memakai objek seri contoh dengan sudut sama (Titanic, Piramida Giza, Eiffel, Pisa, Colosseum, Stonehenge, Machu Picchu, Tembok Besar, Chichen Itza) atau contoh armada kapal beserta angkanya tanpa cek ulang.

## Contoh frame
- `asli/contoh-1.jpg` — kapal kayu berlayar merah 3/4 agak tinggi di laut fajar, armada memudar dalam kabut, siluet gunung jauh, label serif "317 kapal" dengan titik + garis siku, caption putih dengan kata tempat berwarna aksen hangat (angka di contoh belum terverifikasi).
