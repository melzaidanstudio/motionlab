# Gaya 4 — Potongan Gadget Gelap Bercahaya Emas

Ringkas: Satu benda yang dipegang tiap hari dibelah dan dilihat dari dalam, di dunia gelap ala trailer produk; hal yang tak terlihat (arus, suara, muatan) digambar sebagai garis dan debu emas yang menyala. Layarnya bersih: caption kecil di atas yang terbangun kata per kata, label tipis kapital, dan angka hidup bersumber.

Cocok untuk: cara kerja gadget dan alat elektronik (getar HP, layar sentuh, charger nirkabel, kartu NFC, kunci mobil remote, sensor otomatis, kompor induksi, rice cooker), benda yang punya "ilusi" (yang dirasa beda dengan yang terjadi).

## Palet
- `#0E1114` latar void gelap (hitam diangkat, bukan #000); `#13171C` lapisan kedua; grid samar `#1A1E22`
- `#F5C24A` energi emas (busur medan, debu, arus); `#FFE08A` emas pucat untuk kilau dan kata kunci
- `#4C8DFF` biru lawan (gelombang tandingan); `#3B82F6` kotak seleksi kata kunci
- `#F2F2F0` plastik putih satin; `#2B2F3A` aluminium gelap; `#C9CCD1` aluminium perak; `#B86A3C` tembaga
- `#15171A` PCB + sablon putih; `#C9A14A` pad emas
- Strip subpiksel: `#E2403A` `#3FC25A` `#3D6BE0`
- Dunia hangat alternatif per topik: anatomi `#C5927F` `#966D5F` `#E0D5CF`, atau kayu malam `#5A3622`
- Teks: putih `#FFFFFF`, kata lampau putih 45%, sumber `#A9AEB6`

## Tipografi
- Font: sans geometris membulat dari sistem (Segoe UI / Arial), tanpa outline.
- Caption: 64–66 px, line-height 84 px, kata aktif weight 700 putih, kata yang sudah lewat weight 500 putih 45%, kata yang belum diucapkan TIDAK tampil. Bayangan `0 2px 8px rgba(0,0,0,.45)`.
- Kotak kata kunci (±1 per kalimat): garis biru `#3B82F6` 2,5 px di atas dan bawah kata, padding 6 px, titik pegangan bulat r 8 px biru bergaris putih di kiri-atas dan kanan-bawah (mirip seleksi teks).
- Label komponen: 31 px weight 800 KAPITAL, tracking 0,5 px, putih + bayangan gelap; garis penunjuk 2 px putih 90%, titik 6 px di ujung objek.
- Label bersumber: istilah 40 px 700 + sumber 28 px 500 `#C9CDD3`.
- Angka besar: 105–120 px 800 putih, satuan 30 px di kanan, sumber 22 px `#A9AEB6` di bawah.
- Angka sensor: monospace (Consolas) 32 px `#C9CED6`, nilai yang berubah 105 px putih.
- Disclaimer kecil: 23 px 500 putih 85% ("Warna diberi, aslinya tak terlihat", "Ilustrasi diperbesar").

## Gerak & kamera
- Kesan 3D di 2D: benda digambar sebagai potongan melintang datar (seperti gambar teknik berwarna) yang mengisi 80–100% layar. Kedalaman dari gradien halus, highlight satin (gradien putih tipis di tepi atas), bayangan dalam di lekukan (radial gelap lembut = ambient occlusion palsu).
- X-ray: cangkang benda digambar opasitas 0.1–0.2 dengan tepi putih tipis (stroke 2 px, 60%), isi di dalamnya tajam. Ganti solid ↔ x-ray dalam 2–3 frame.
- Energi: puluhan busur tipis 1–3 px berderet (kurva kuadratik), warna emas, `globalCompositeOperation='lighter'` + `shadowBlur 12` sebagai glow; kilau berjalan lewat `lineDashOffset` 0,5–1 siklus/dtk.
- Debu emas: 2000–5000 titik 2–3 px additive, melayang dengan noise; "ledakan" mengisi layar dalam 1,2 dtk.
- Atmosfer selalu hidup: 150–300 debu putih samar (beberapa besar dan kabur di depan = bokeh palsu), grid latar tipis, vignette kuat.
- Kamera tak pernah diam: push 1,5–3% skala per dtk (easeInOutSine). Gerak cepat hanya di transisi.
- Transisi (pakai `motionBlur` motion.js untuk coretan):
  - Cut keras tepat di suku kata pertama kalimat baru, skala beda minimal 1,5×.
  - Whip-slide horizontal A/B: geser satu lebar layar 0,35 dtk easeInOutExpo, mendarat 0,3–0,5 dtk.
  - Zoom-through: scale makin cepat 0,4–0,6 dtk (easeInCubic) sampai permukaan memenuhi layar, cut 1 frame ke bagian dalam yang masih bergerak maju.
  - Defocus cut: `ctx.filter = blur()` naik ke 20 px dalam 2 frame, cut, shot baru mundur cepat.
  - Tarik mundur reveal 0,4–0,8 dtk easeOutCubic dari makro ke konteks.
- Satu "panggung rumah" (potongan benda) dipakai ≥60% durasi; kamera terus kembali ke sana.
- Angka hidup: hitung naik/turun 0,4–0,6 dtk easeOutCubic, dibulatkan tiap frame.

## Tempo & struktur
- 72–88 dtk, 195–235 kata, rapat ±3,9 kata/dtk. Shot 3,2–5,5 dtk.
- 0–1,5 dtk kartu judul diam (opsional): kicker pil, judul 3 baris "[Benda] [kerja] bukan karena [asumsi]", latar = shot x-ray terindah.
- 1,5–5,5 dtk hook paradoks: "[Benda] kamu bisa [efek], padahal [yang dikira] nggak ada" atau "bereaksi ke yang paling ringan, cuek ke yang paling kuat".
- Pertanyaan ("Terus, itu apa?") → tesis terbalik ("Dia nggak beneran A. Dia B.") → "Bayangin ..." → mekanisme komponen per kalimat + nama resmi fitur sekali → batasan ("Tapi ...") → konsekuensi yang bisa dicek sendiri → coba sendiri → rumus penutup → ajakan + loop ke frame pembuka.

## Caption & teks layar
- Caption di ATAS: blok y 312–480, rata tengah, lebar maks ±780 px (±18 karakter per baris), maks 2 baris, 3–5 kata per potongan.
- Subjek ditaruh di bawah zona caption (y ≥ ±1050) supaya tidak tertimpa.
- Tidak ada header, kartu, atau stempel. Hanya: caption atas, label tipis, angka hidup, disclaimer kecil (y ±1450–1500, x 60 px).
- Ikon kecil (tetes, petir, mic) boleh digambar di samping kata, bukan emoji di teks narasi.
- Nama akun dari data/brand.json kalau diisi, kecil di kanan bawah; boleh juga sebagai grafir kecil di PCB/benda.

## Suara
- Speko gaya **semangat** (teman antusias, rapat, jeda 0,2–0,4 dtk, intonasi naik di kata kunci).
- Tanpa musik latar: keheningan di sela kalimat bagian dari gaya.
- SFX sintetis: `synth thud` keras sesudah hook ("kita bongkar") lalu 3–5 kali di reveal komponen/nama resmi; `synth whoosh short` di setiap whip/zoom-through; `synth tick` untuk tekan, haptik, angka berganti; `synth shutter` untuk klik tombol.
- Loudness akhir sekitar −14 LUFS (suara dikompres rapat).

## Wajib
- Subjek mengisi 80–100% layar; tidak ada frame >50% kosong.
- Setiap frame punya ≥3 skala detail (bentuk besar, komponen sedang, mikro-teks/nomor part/titik solder).
- Hal tak terlihat = cahaya emas + disclaimer jujur.
- Satu panggung rumah yang berulang; maksimal 2–3 set tambahan, dimasuki lewat zoom-through.
- Minimal 1 zoom-through, 2 whip-slide A/B, 1 tarik mundur reveal per video.
- Angka resmi hanya dengan sumber yang bisa dibuka.
- Frame terakhir = frame pembuka (loop).

## Jangan
- Jangan latar terang atau alas berwarna jenuh; jangan 5+ warna sekaligus.
- Jangan properti "mainan" balok polos atau benda kecil melayang di tengah layar kosong.
- Jangan garis tinta tebal atau kartu skema 2D; jelaskan di dalam dunia.
- Jangan logo merek asli, UI sistem operasi/aplikasi asli; buat UI sendiri.
- Jangan tangan utuh menggenggam; tampilkan satu jari dari tepi layar, diagonal, dengan kuku dan kerutan sendi.
- Jangan meniru topik dan komposisi contoh (earbud di potongan telinga, trackpad di meja kayu, sidik jari merah) atau satire politik.

## Contoh frame
- `asli/contoh-1.jpg` — potongan anatomi hangat mengisi layar, benda x-ray dengan isi tajam, caption atas dengan kotak seleksi biru, label bersumber.
- `asli/contoh-2.jpg` — void gelap `#0E1114`, jari besar berisi ion, deretan busur medan emas di atas strip subpiksel RGB, disclaimer kecil.
- `asli/contoh-3.jpg` — kumparan tembaga menyala emas dengan tekstur mengalir, mikro-teks di PCB, caption dua nada (lampau abu, aktif putih).
- `asli/contoh-4.jpg` — sama dengan contoh-3: acuan tingkat detail mikro dan kilau logam.
- `asli/contoh-5.jpg` — lembar kontak: kembali ke panggung rumah berulang kali, insert kilat, angka hidup "230", defocus cut, label kapital tipis.
- `asli/contoh-6.jpg` — lembar kontak lanjutan: benda solid putih satin, garis gelombang emas vs biru, panel HP slide dari kiri, whip ke set lain.
