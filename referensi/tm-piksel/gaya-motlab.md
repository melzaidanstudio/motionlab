# Gaya 17 — Piksel 16-bit

Ringkas: Pixel art sungguhan ala game konsol 16-bit. Semua digambar ke buffer nomor warna 180 × 320 lalu diperbesar 6× tanpa penghalusan ke 1080 × 1920, jadi setiap piksel adalah kotak tajam 6 × 6. Cahaya dibuat dengan menukar palet dan kolam cahaya ber-dither Bayer 4 × 4, tokoh bergerak patah-patah 6-10 fps seperti sprite, teks memakai huruf bitmap di kotak dialog RPG yang mengetik huruf demi huruf. Tanpa 3D, tanpa blur, tanpa transparansi.

Cocok untuk: cerita petualangan atau misteri ringan, serial pilihan interaktif (akhir dengan vote A/B di komentar), teaser game, cerita anak, "kalau kamu jadi dia, pilih mana?". Tidak cocok: data/angka detail, produk yang harus tampak realistis, topik serius atau duka.

## Palet
Palet terbatas; tiap warna punya tiga versi (gelap / normal / terang) untuk palette swap. Indeks 0 = hitam/kosong, indeks 1 = garis tepi.
- Garis tepi `#120c1c`; latar kosong di luar adegan `#07060f`
- Batu gua (gelap → terang) `#1a1424 #2c2034 #463244 #684a56 #906a68`; pasir `#352628 #583e34 #85603e`
- Api `#c8382a #f28a2a #ffd65a #fff8dc`
- Tokoh penjelajah: jaket `#b0521c / #e8882e`, syal `#962838 / #d83c4c`, topi `#9a7240 / #d2a864`, ransel `#285446 / #428a6a`, kulit `#b0684a / #e49c70`, rambut `#2a1620 / #52302c`
- Simbol/kristal cyan `#1c7c8c #34d0dc #b0fff6`; suara hantu ungu `#5a4a8a / #b6a6ec`; pintu batu `#22323a #3a5258 #5a7676`; air `#141c2c / #24364c`
- UI (tidak ikut cahaya): kotak `#141230`, gradasi `#26245a`, bingkai emas `#f4c262`, teks krem `#fbf2da`, bayangan `#07060f`; pilihan A cyan `#3cd6dc`, B oranye `#f4903a`
- Tempat baru (hutan, kota, warung) = tambah ramp warna baru dengan aturan yang sama, 3-5 anak tangga per bahan.

## Tipografi
- Huruf bitmap 5 × 7 proporsional buatan sendiri (port `kit/font.ts`), krem `#fbf2da` dengan bayangan 1 piksel. Ukuran 1× di dialog (= 6 px per titik di layar), 2× untuk judul/kartu vote.
- Teks bunyi di atas adegan (`textOutlined`): "GRUDUG!", "ting!", "?!" bertepi gelap, bergetar 2 piksel.
- Tanpa font web, tanpa teks halus (anti-alias).

## Gerak & kamera
- Kamera = geser bilangan bulat 3-12 piksel buffer per shot, ber-easing lalu dibulatkan; `shake()` untuk guncangan (±1-2 piksel). Tanpa zoom, rotasi, atau sub-piksel.
- Paralaks bilangan bulat: latar ×1, latar depan ×1,3-1,5.
- "Mendekat" = shot baru yang digambar ulang dengan skala `s` lebih besar (penjelajah tinggi 45 satuan: `s` 2,2-2,5 untuk shot lebar ≈ 100-110 piksel buffer, 5-5,5 untuk dekat).
- Sprite: frame dibulatkan tiap 3-5 frame (6-10 fps). Napas = naik-turun 0,25 satuan tiap 10 frame; siklus jalan 4 fase.
- Cahaya: `lightAt(t)` memilih tingkat palet 0 (gelap) / 0,5 (normal) / 1 (terang), dibulatkan ke 10 anak tangga. Guncangan = cahaya berkedip 0,4 / 0,5 tiap 4 frame. Obor = dua tingkat terang di dekat api, tiga tingkat gelap ber-dither makin jauh.
- Transisi tanpa transparansi: **iris** lingkaran menutup ke tokoh lalu membuka (16-18 frame), **wipe** bertepi dither (tokoh lama sudah keluar searah sapuan), **fade** lewat palet 4 anak tangga, **dissolve Bayer** hanya bila tokoh tidak ada di kedua shot. Shot berurutan tumpang 12-18 frame.
- Gelembung reaksi: `bang` (!), `ask` (?), `sweat`, `sparkle`, huruf bergelombang untuk suara gaib.

## Tempo & struktur
Video 35-60 dtk, beat 3-4 dtk (45 dtk ≈ 12-14 beat), ±2,3 kata/dtk. 4-6 tempat/shot besar, tiap shot 2-3 beat dengan aksi dan ekspresi baru.
- Hook 0-2 dtk: tokoh sudah beraksi (gua berguncang, benda berkilau, "?!" muncul) dan kotak dialog sudah terbuka di frame 0 dengan kalimat pertama.
- Isi: rehook tiap 3-4 dtk (bunyi tertulis, kilau baru, tokoh kaget, jalan bercabang). Ganti tampak tokoh (depan / belakang / samping) antar-beat.
- Format vote (disarankan): 6-8 dtk terakhir = shot terakhir diredupkan (`dimBehind`), kartu "Pilih mana?" A/B masuk dan ditahan minimal 4 dtk, narator mengajak "Tulis A atau B di komentar!". Tanpa vote: akhiri dengan tokoh memegang hasil + fade palet.

## Caption & teks layar
- Caption dari `transcript.json` digambar **di dalam kotak dialog RPG**, bukan teks Verdana: kotak x 6-174, y 214-250 buffer (layar x 36-1044, y 1284-1500), bingkai emas bersudut terpotong, gradasi dither di 10 baris atas, tab ikon kecil di kiri atas (obor, cangkir, dll.).
- Maks 2 baris (±26 huruf per baris). Huruf muncul sinkron suara: tiap kata diketik selama durasi katanya di transcript (paling cepat 30 huruf/dtk); panah "lanjut" berkedip saat baris selesai. Frasa baru = kotak dikosongkan dan mengetik lagi, kotak tidak menutup.
- Kotak membuka (tinggi 4 → 36 piksel, 6 frame) hanya sekali di awal; di frame 0 kotak sudah terbuka dan kata pertama sudah tampil.
- Semua tokoh, wajah, dan aksi di atas y 210 buffer (layar 1260). 20 % bawah (y 256-320 buffer) diisi siluet batu, kristal, genangan, tanpa aksi atau teks.
- Kartu vote di y 52-200 buffer (layar 312-1200): judul huruf 2× jatuh memantul, panel A kiri cyan dan B kanan oranye geser masuk, ikon 44 × 40, label 2 baris, tombol "pilih A/B", kursor tangan pindah tiap 22 frame.

## Suara
- Speko: gaya **ceria** untuk petualangan dan cerita anak; **tenang** (setengah berbisik) untuk misteri. Narator seperti pencerita game.
- Musik chiptune (gelombang kotak + segitiga + derau), loop pendek 8 bar, ±14 dB di bawah suara.
- SFX retro 8-bit: blip pelan tiap kata baru di kotak dialog (sangat pelan, jangan menutupi suara), "ting" untuk kilau, derau "grudug" untuk guncangan, jingle naik untuk penemuan, nada "pilih" saat kursor pindah di kartu vote. Teks bunyi di layar tetap ditulis sesuai SFX.

## Wajib
- Semua gambar berasal dari buffer 180 × 320 yang diperbesar tepat 6× tanpa penghalusan; setiap shot mengisi seluruh buffer.
- Cahaya obor/warna hanya diterapkan ke latar; tokoh digambar di lapisan sprite terpisah lalu ditempel sesudahnya. Benda bercahaya sendiri (pintu, kristal, kilau) digambar sesudah cahaya.
- Detail penting (api, simbol, alis, tetes, teks bunyi) minimal 2 piksel buffer.
- Tangan memegang benda dari titik genggam (gagang dulu, tangan sesudahnya); api selalu naik ke atas. Hitung lengan, tangan, kaki tiap shot.
- Tiap tokoh selalu beraksi dan ekspresinya sesuai situasi.
- Acak hanya dari seed (hash dari nomor frame/benda), tidak pakai `Math.random()`.

## Jangan
- Jangan scale, zoom, rotasi, blur, transparansi, atau posisi pecahan.
- Jangan dissolve/wipe antara dua shot yang sama-sama memuat tokoh di tempat mirip (tokoh dobel).
- Jangan pantulan berupa cermin adegan (jadi noda); pakai garis putus pantulan cahaya.
- Jangan biarkan 20 % bawah kosong, dan jangan taruh aksi atau teks penting di sana.
- Jangan garis 1 piksel untuk detail penting; jangan font halus di atas adegan.

## Membangun di motlab
- Pakai **2D canvas**. Setiap adegan punya buffer `Uint8Array(180 * 320)` berisi nomor warna dan palet `Uint32Array`. Tiap frame: gambar ke buffer, ubah ke `ImageData` 180 × 320 di kanvas kecil, lalu `ctx.imageSmoothingEnabled = false; ctx.drawImage(kecil, 0, 0, 1080, 1920)`.
- Port dari `asli/kode/piksel/kit/` (tulis ulang jadi JS biasa):
  - `palette.ts` (`definePalette`, palette swap 10 anak tangga) dan `warna.ts` (palet kit + `KIT_UI` + ramp).
  - `pix.ts`: kelas buffer (`rect`, `set`, `stamp`), `part()` (topeng bentuk → garis tepi 1 piksel otomatis, bayangan kanan-bawah, kilau), `light/shade/tint`, `bay()` Bayer 4 × 4, IK `elbow`.
  - `font.ts` (huruf bitmap 5 × 7, `text`, `textOutlined`, `measure`, `wrap`), `sprite.ts` (`anim`, `limb`, `hand` grip/open/point/rest, `face` dengan mata dan mulut).
  - `penjelajah.ts` (tokoh 3 tampak + `torch`) sebagai pola tokoh baru; `gua.ts` (batu bernoise, stalaktit, lantai, mulut gua, pintu simbol, lorong, kristal, langkan) sebagai pola tempat; `pilot/sari.ts`, `pilot/cat.ts`, `pilot/props.ts` untuk tokoh berkerudung, kucing, dan langit luar 4 pita ber-dither.
  - `fx.ts` (`shake`, `rubble`, `sparkle`, `bang`, `ask`, `sweat`, `torchLight`, `rimLight`, `ghostVoice`, `puddle`), `transitions.ts` (`composeShots`: iris, wipe, fade, dissolve), `dialog.ts` (`dialogBox`, ikon), `votecard.ts` (`voteCard`, `dimBehind`), `canvas.tsx` (cara blit).
  - Urutan gambar per shot ikuti `stories/gua.tsx`: latar → tokoh ke lapisan sprite → cahaya latar → stamp lapisan → efek → latar depan 20 % bawah → genangan → teks bunyi → kotak dialog.
- Caption: ambil waktu frasa dari `scenes/caption.js` (`CAP.active(tv)`), tapi ganti fungsi gambarnya dengan `dialogBox` + font bitmap di buffer.
- Waktu shot dari `window.WAKTU` (detik narasi); frame = `Math.floor(t * 30)`.
- Font: tidak perlu memuat font; `window.ready` cukup menunggu palet dan sprite siap.
- Performa: sangat ringan (buffer kecil). Simpan latar statis per shot di buffer cache dan salin tiap frame; jangan pakai `ctx.filter`.

## Contoh frame
- `asli/contoh-1.jpg` — tiru: penjelajah chibi bertopi, jaket oranye, syal merah memegang obor menyala dan menunjuk ke kanan dengan mulut "o" kaget; dinding gua ungu gelap ber-dither, mulut gua dengan langit siang dan sulur di kiri; teks "ting!" krem bertepi gelap dengan kilau bintang; kotak dialog biru tua berbingkai emas di bawah tokoh sedang mengetik "Lalu... ad"; kristal cyan dan ungu serta genangan gelap mengisi bagian bawah.
