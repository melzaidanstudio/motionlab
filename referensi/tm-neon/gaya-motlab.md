# Gaya 23 — Neon Retro

Ringkas: Kota malam 80-an yang seluruhnya digambar dengan tabung neon: garis warna tajam berinti hampir putih, dibungkus pendar tiga lapis (dekat, sedang, jauh). Di bawahnya lantai grid perspektif di atas aspal basah yang memantulkan papan nama, langit gradasi indigo ke magenta, hujan tipis, lalu seluruh frame dilewatkan "layar CRT" (aberasi kromatik, garis scan, butir, vinyet). Isian selalu gelap; cahaya hanya dari garis dan papan. Tokoh bertepi neon dengan wajah yang tetap terbaca, caption berupa pesan terminal yang diketik.

Cocok untuk: teaser dan trailer, cerita misteri bersambung, promo acara malam/kafe/konser, pengumuman jam dan tanggal, "sesuatu yang aneh terjadi tadi malam". Tidak cocok: edukasi anak, konten alam/pagi hari, cerita hangat keluarga, data rinci.

## Palet
- Langit atas / tengah / cakrawala `#0d0730` / `#2a0c5e` / `#b3147a`, pendar cakrawala `#ff4fa3`
- Isian gelap `#07041a`, `#120b33`, `#1d1248`; isian tokoh `#21164c`; tabung mati `#2a1840`
- Tabung neon: cyan `#29f0ff`, magenta `#ff2bd6`, pink `#ff5fa8`, ungu `#8f5bff`, amber `#ffab3d`, kuning `#ffe14f`, merah `#ff3150`, mint `#45ffbf`; inti/teks putih `#fff3fb`
- Kertas/label diterangi neon `#e9ddf2` / redup `#a493b8`; kardus `#3d2531` / atas `#563443`
- Kulit: gradasi diterangi magenta dari satu sisi dan cyan dari sisi lain
- Satu warna tepi khas per tokoh (mis. tokoh utama cyan, sosok misterius merah). Suasana hangat = lebih banyak amber/kuning; bahaya = merah/magenta.

## Tipografi
- Caption/pesan: **Share Tech Mono** (terminal), 58 px, lebar huruf 0,545 × ukuran. Tidak boleh font lain untuk caption.
- Papan nama toko dan kartu judul ("BERSAMBUNG", tanggal acara): **Tilt Neon**, berbentuk tabung dengan pendar.
- Label kecil di benda minimal ±35 px tinggi huruf.

## Gerak & kamera
- Kamera: zoom 1,00 → 1,05-1,10 per shot dan geser kecil, ease halus; titik `y` kamera dipetakan ke tengah layar (960). Hitung posisi tokoh sesudah kamera.
- Kendaraan melaju = paralaks: deret toko ×0,6, siluet kota ×0,25, grid ×1, titik hilang tetap.
- Hujan tipis diagonal di depan tokoh; percikan riak di genangan; pantulan di aspal basah dibelah riak dan diburamkan tegak.
- Kedip papan aman: maks 2 kedipan per ledakan, ledakan berjarak ≥ 1,6 dtk (48 frame), tiap kedip berupa lembah halus ±0,07 dtk; ditambah dengung kecerahan 96-100 %. Tidak pernah lebih dari 3 kedipan/dtk.
- Denyut/detak (paket, jam): naik 0,1 dtk, turun pelan, periode ≥ 0,33 dtk.
- Akting lewat pose, bukan wajah saja: tiap shot minimal satu perubahan sikap tubuh (membawa, memeriksa, angkat bahu, mendengar, tersentak, menoleh lewat bahu, mundur), dicampur halus antar-pose. Napas, kedip mata, lirikan, gemetar selalu ada.
- Kepala menoleh = tampak ¾ (mata sisi jauh menyempit, hidung menunjuk arah hadap); saat bahu naik, kepala tidak ikut naik.
- Reveal sosok misterius = dua shot: (1) tokoh utama menoleh lewat bahu, sosok kecil di belakang; (2) close-up sosok itu (wajah ≥ 150 px lebar), dorongan kamera 1,0 → 1,08, aksi kecil (angkat topi) lalu senyum melebar pelan.
- Transisi "ganti saluran" 0,47 dtk (14 frame): shot baru muncul di atas shot lama, aberasi melonjak sampai ±9 px dan pita CRT terang (pink → cyan) menyapu dari atas ke bawah. Tidak ada potong keras.

## Tempo & struktur
Video 35-50 dtk (teaser lebih baik pendek), beat 3-4 dtk (45 dtk ≈ 12-14 beat), ±2,3 kata/dtk, banyak jeda tegang. 8-11 shot.
- Hook 0-2 dtk: aksi (skuter melaju, paket berdetak) dengan benda kunci besar dan tanda bunyi "tik" (≥ 100 px, cincin gelombang) terbaca di detik pertama; pesan terminal sudah mengetik di frame 0.
- Isi: kejadian baru tiap 3-4 dtk; set diredupkan (25-45 %) saat tegang, satu sumber warna kuat berdenyut di benda kunci.
- Puncak: reveal dua shot (lihat atas) atau info kunci (nama, jam, tempat) dalam papan neon besar.
- Penutup 3-4 dtk: kartu Tilt Neon besar ("BERSAMBUNG", atau tanggal + jam acara) menyala dengan kedip aman.

## Caption & teks layar
- Caption dari `transcript.json` = **kotak pesan terminal**: x 80, lebar 920, tepi atas y 300, isi `#07041a` α .82, sudut 14 px, tepi tabung 4 px berpendar kecil. Kepala pesan Share Tech Mono 30 px magenta `#ff2bd6`, jarak huruf 3 px (mis. "▸ PESAN MASUK" atau "▸ ORDER #0213 · NAMA"), garis pemisah magenta α .5, lalu teks 58 px putih `#fff3fb` berpendar, maks 2 baris ±26 huruf.
- Huruf diketik sinkron suara (tiap kata selesai saat diucapkan), kursor blok warna tepi berkedip 1×/dtk. Kotak membuka (skala tegak 0 → 1, 0,27 dtk) hanya di awal shot; frasa baru = isi dihapus dan diketik ulang.
- Warna tepi kotak mengikuti suasana: cyan biasa, merah bahaya, pink misteri. Shot close-up reveal boleh tanpa kotak (teks ada di frasa sebelumnya).
- Kotak di y 300-560; puncak kepala tokoh di bawah y ±640 sesudah kamera. Zona aman: atas 180, bawah 1540, kiri 70, kanan 930.

## Suara
- Speko: gaya **serius** (rendah, pelan, setengah berbisik) untuk misteri/teaser; **semangat** untuk promo acara malam.
- Musik synthwave: bas arpeggio analog, pad gelap, drum gated-reverb pelan, ±13 dB di bawah suara; hening 0,5 dtk sebelum reveal.
- SFX: dengung listrik neon, klik ketik terminal (pelan, per kata), statis "ganti saluran" di setiap transisi, "tik" berdetak untuk benda kunci, hujan ambiens, motor skuter lewat, riser sebelum kartu penutup.

## Wajib
- Isian selalu gelap; cahaya hanya dari garis neon, papan, dan pantulannya.
- Pendar besar hanya untuk judul dan benda kunci; set lain pendar kecil/sedang.
- Kedip hanya dengan fungsi kedip aman dan denyut, maks 3 kedipan/dtk.
- Bagian bawah frame berisi aspal basah, grid, genangan berpantulan; tidak pernah jalan kosong.
- Tangan memegang dari tepi benda (digambar sesudah benda, ikut rotasinya); lima jari per tangan (atau empat bila ibu jari di balik benda). Siku menggantung di sisi badan. Hitung kepala, lengan, kaki tiap shot.
- Kaki utuh di lantai atau terpotong tepi frame dengan jelas.
- Papan nama dan merek fiktif bernuansa lokal (warung, apotek, hotel melati).

## Jangan
- Jangan bidang warna terang besar atau tekstur kertas.
- Jangan kedip buatan dengan `frame % n` (strobo).
- Jangan siku terentang seperti sayap (bukan IK murni untuk tampak depan); jangan tangan seperti jempol "oke" saat memegang.
- Jangan reveal tokoh misterius di shot lebar.
- Jangan meniru poster film/game: tanpa matahari bergaris, mobil sport kromium, atau logo terkenal.
- Jangan semua dibuat silau sampai tidak ada yang menonjol.

## Membangun di motlab
- Pakai **2D canvas** (tanpa three.js; grid perspektif cukup dihitung 2D dari titik hilang).
- Port dari `asli/kode/neon/kit/`:
  - `palette.ts` (`C`, `mix`, `hot`), `flicker.ts` (`flicker` kedip aman ber-seed, `pulse`), `glow.tsx` (resep pendar `nb-s` [1,5 / 5 / 12], `nb-m` [3 / 10 / 26], `nb-l` [5 / 18 / 48] ×1,4; `Tube`, `Limb`, `rectD`/`ellD`/`lineD`; aberasi `nb-ca` 2,5 px; pantulan `nb-refl`).
  - `city.tsx` (`Sky`, `Skyline`, `NeonFacade`, `NeonSign`, `GridFloor`, `WetGround`, `Reflect`, `Rain`, `Ripples`), `kota.tsx` (`Kota` dengan `horizon`/`base`/`slide`, `FASAD_BAWAAN`, `Bokeh` untuk close-up), `props.tsx` (`Paket` dengan label KEPADA/ALAMAT, LED, cahaya bocor, putar; `TikMark`).
  - `rig.tsx` (`Segmen` ruas meruncing bertepi neon: poligon + dua lingkaran sebagai path terpisah, `Tangan` mode buka/telapak/pegang/genggam, `Kaki`, `ik`, `rotP`), `tokoh.tsx` (`Pose`, `POSE`, `mixPose`, `lengan()` siku menggantung, `KurirDepan`, `KurirMotor` ¾, `Pengintai` dengan angkat topi/senyum/tetes, ekspresi tenang/heran/curiga/kaget/takut), `layar.tsx` (`Pesan`, `camera()`, `CRT`, transisi ganti saluran). Contoh 7 shot: `stories/kurir-malam.tsx`.
- Pendar di canvas: gambar semua tabung satu ukuran pendar ke kanvas lapis, lalu tempel ke frame dengan `globalCompositeOperation = 'lighter'`: tiga salinan `ctx.filter = 'blur(a)'`, `'blur(b)'`, `'blur(c)'` + garis tajam berinti putih di atas.
- CRT di akhir frame: aberasi = salin frame ke kanvas cadangan, pisahkan kanal merah/biru (`multiply` dengan isi `#ff0000` / `#0000ff`), geser -2,5 / +2,5 px, gabung `lighter`; garis scan tiap 6 px (3 px bersih, 2 px hitam α .26) sebagai pola sekali buat; pita terang menggulung pelan; vinyet radial ke `rgba(4,0,16,.85)`; butir ber-seed α .07 `screen`.
- Caption: ganti `draw()` di `scenes/caption.js` dengan `Pesan` (digambar dengan pendar kecil yang sama).
- Font: unduh Share Tech Mono dan Tilt Neon ke `assets/fonts/` (lihat `references/fonts.md`); tunggu `document.fonts.load('400 58px "Share Tech Mono"')` dan `'400 120px "Tilt Neon"'` di `window.ready`.
- Performa: latar kota statis per shot (langit, siluet, fasad) beserta pendarnya dirender sekali ke kanvas cadangan; tiap frame hanya papan yang berkedip (atur kecerahan lewat `globalAlpha` salinan cadangan), tokoh, hujan, dan CRT. Blur 48 px cukup di kanvas setengah ukuran lalu diperbesar.

## Contoh frame
- `asli/contoh-1.jpg` — tiru: kurir berhelm bertepi cyan dengan wajah ungu-pink, mulut kecil terbuka heran, naik skuter bertepi pink dengan lampu depan menyorot; kardus besar di rak belakang dengan label "KEPADA: / ALAMAT:" kosong; gedung "HOTEL MELATI" dan toko neon di belakang, lantai grid magenta, langit indigo-magenta, hujan tipis; kotak terminal di atas "02.13 — paket terakhir. Tanpa alamat." dengan kepala pesan magenta dan kursor cyan; garis scan dan aberasi tipis di seluruh frame.
