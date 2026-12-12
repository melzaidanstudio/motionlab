# Gaya 22 — Cukil Kayu

Ringkas: Setiap frame tampak seperti cetakan blok kayu atau linoleum: tiga tinta datar (indigo, merah vermilion, hitam) di atas kertas cetak krem, dengan cahaya dan bayangan dari guratan pahat (garis putih runcing di kedua ujung tempat kayu dibuang). Tinta tidak rata (bintik kertas, bercak tipis, serat), tiap warna sedikit salah register, dan gerak dibulatkan ke kelipatan 3 frame seperti cetakan yang diganti satu per satu. Teks adalah huruf putih yang dicungkil di papan tinta. Tanpa gradasi, tanpa garis luar, tanpa bayangan lembut.

Cocok untuk: puisi visual, kutipan dan renungan, kisah rakyat, cerita nelayan/petani/pekerja, kampanye seni dan budaya, kisah perjuangan. Tidak cocok: produk teknologi, data/angka rinci, komedi cepat, konten yang butuh warna banyak.

## Palet
Hanya kertas + tiga tinta, tidak ada warna lain.
- Kertas dasar `#EEE3C9`, terang `#F5EDDA`, serat `#BFA77E`
- Indigo `#203062`: langit, laut, kain bertitik
- Merah `#C63F27`: matahari, lentera, sarung/kerudung, papan huruf penutup, cap
- Hitam `#18140F`: tokoh, perahu, papan huruf
- Pensil margin `#7D766B`: judul kecil, nomor edisi, coretan tanda tangan
- Salah register per tinta (px): hitam (0, 0), indigo (-3 ± 1,5, +2,5), merah (+6 ± 2, -4 ± 1,5), berubah sedikit tiap cetakan.
- Area pelat bertinta x 34-1046, y 40-1788; di luarnya kertas polos dengan tanda pensil.

## Tipografi
- Papan huruf (caption): **Alfa Slab One**, 74-84 px, huruf kertas terang dicungkil di papan hitam atau merah bertepi kasar; padding 0,55 × ukuran (kiri-kanan) dan 0,38 × ukuran (atas-bawah), jarak baris 1,18, lebar maks 980 px, miring 0 sampai -1°.
- Tanda pensil di margin bawah: **IM Fell English italic** 28-32 px `#7D766B` (mis. "4/20", judul, coretan tanda tangan).

## Gerak & kamera
- Semua gerak (tokoh, ombak, kamera, cahaya) memakai waktu yang dibulatkan per 3 frame (10 cetakan per detik). Gerak halus 30 fps merusak rasa cetakan.
- Kamera: zoom 1,00-1,08 dan geser kecil, juga per 3 frame. Tidak ada orbit.
- Tokoh siluet hitam berotot (lengan dan paha menggembung), wajah besar dicungkil putih (alis tebal runcing, mata putih berpupil, hidung, mulut, kerut). `turn` 0,4-0,6 (tiga perempat) untuk tokoh yang ekspresinya penting; jari-jari kepala di layar ≥ 60 px. Siku dan lutut selalu sedikit menekuk, punggung membungkuk (`hunch`).
- Gerak kerja berbobot, bukan bolak-balik sinus: ancang-ancang pelan ±50 % siklus (merendah, ease in-out) → aksi cepat ±15 % (ease out cubic) → tahan. Benda yang didorong/ditarik bergerak hanya saat aksi. Benda sekitar ikut bereaksi (perahu oleng, lentera berayun).
- Ekspresi ikut fase: tekad saat bersiap, tegang (gigi terkatup) saat mengejan, teriak saat lepas tenaga, kaget, senyum, rindu.
- Langit: guratan memancar dari bulan/titik di bawah cakrawala, atau busur konsentris; laut: guratan mendatar mengikuti ombak. Garis cakrawala putih tegas.
- Transisi `roller` (±0,6 dtk): brayer karet bertinta indigo dengan gagang kayu merah lewat dari atas, cetakan baru tertinggal di belakangnya dengan kilap tinta basah.
- Transisi `press` (±0,5 dtk): lembar baru yang sudah bertinta diletakkan dari kanan di atas cetakan lama (sedikit miring, bayangan guratan hitam), ditekan (zoom 1,2 % selama 4 frame). Pakai untuk pindah ke shot dekat atau suasana baru. Tidak pernah ada frame kertas kosong.

## Tempo & struktur
Video 35-60 dtk, beat 3-4 dtk (45 dtk ≈ 12-14 beat), narasi pelan ±2 kata/dtk dengan jeda puitis. 6-9 shot; tiap shot satu kejadian dan tokoh terus beraksi.
- Hook 0-2 dtk: buka dengan aksi (tokoh mendorong, berlari, melempar), papan huruf pertama sudah mulai dicungkil di frame 0.
- Isi: ganti kejadian tiap 3-4 dtk; suasana bergerak (malam → subuh → fajar) lewat `press`. Satu shot `Potret` (kepala-bahu sebesar layar, r 220-260, diterangi satu sisi, tepi wajah merah) di momen paling emosional, 3-4 dtk.
- Penutup 4-5 dtk: shot hangat (merah lebih luas), baris penutup di papan merah, diakhiri cap merah (`Seal`).

## Caption & teks layar
- Caption dari `transcript.json` = **papan huruf pahat** di y 250-560 (pusat x 540), satu kalimat per papan, maks 2 baris ±20 huruf per baris. Papan hitam atau merah bergantian; jangan indigo di atas langit indigo. Papan tidak pernah menutupi wajah: tokoh dan kepala mulai di bawah y 600 (di `Potret`, caping/kepala di bawah papan).
- Huruf dicungkil kiri ke kanan sinkron waktu kata (tiap kata selesai saat kata itu diucapkan), dengan serpihan kayu kecil terlempar dari ujung pahat. Papan baru muncul tiap kalimat; papan lama hilang bersama ganti cetakan (per 3 frame), bukan memudar.
- Tanda pensil di margin bawah (y ±1830-1880) hanya hiasan, di luar zona aman. Zona aman: atas 180, bawah 1540, kiri 70, kanan 930.

## Suara
- Speko: gaya **tenang** (pelan, puitis, banyak jeda); **serius** untuk kisah perjuangan.
- Musik sangat tipis: perkusi kayu, kecapi atau suling bambu pelan, atau drone cello, ±16 dB di bawah suara.
- SFX bertekstur: gesek pahat pelan saat huruf dicungkil, desis rol tinta untuk `roller`, "dug" tekan untuk `press`, ambiens alam (ombak, angin, ayam berkokok saat fajar).

## Wajib
- Hanya kertas + indigo + merah + hitam; terang-gelap dari lebar dan rapat guratan.
- Setiap tinta digambar sebagai lapis terpisah dengan geser salah register; tinta tidak rata (bintik kertas, bercak, serat).
- Waktu dibulatkan per 3 frame untuk semua gerak.
- Tokoh hitam di atas indigo diberi garis putih pemisah; lengan/kaki dekat punya garis putih sendiri.
- Tangan menyentuh benda (benda ditaruh di titik tangan, digambar di bawah lengan dekat); hitung lengan dan kaki tiap shot. Tokoh duduk di perahu tanpa kaki; kaki tokoh berdiri tertutup lambung depan.
- Langit selalu terisi (bulan, awan guratan, pulau, burung) dan arah guratannya beda dari laut.
- Satu shot dekat wajah di momen emosional.

## Jangan
- Jangan gradasi, blur, bayangan lembut, atau garis luar.
- Jangan guratan langit mendatar seperti laut; guratan tegak pendek terbaca hujan, hindari kecuali memang hujan.
- Jangan tokoh kaku dengan sendi lurus dan gerak sinus.
- Jangan lengan dekat diangkat lurus ke atas menutupi wajah (arahkan ke depan-atas); jangan kepala menoleh lebih dari 0,6 rad.
- Jangan frame kertas kosong saat transisi; jangan papan indigo di langit indigo.

## Membangun di motlab
- Pakai **2D canvas**. Tiap shot digambar ke tiga kanvas lapis (indigo, merah, hitam) + kertas; tiap lapis diberi tekstur cetak lalu ditempel ke `#c` dengan geser registernya.
- Port dari `asli/kode/cukil/kit/`:
  - `palette.ts` (`PAPER`, `INK`, `PLATE`), `gouge.ts` (generator guratan `hatch`, `flow` mengikuti `curve(u,v)`, `rings`, `rays`, `chips`, `taper`, `roughPoly`): di canvas, isi bentuk dengan tinta lalu `clip()` ke bentuk dan isi guratan runcing berwarna kertas.
  - `print.tsx` (`onThrees`, `misreg` per shot, `Ink`, `PrintShot`, resep filter `rough`/`speck`/`blot`/`fibre`, `InkLoad`, `PencilMarks`), `reel.tsx` (`sequence`, `PrintReel` dengan `roller` + brayer dan `press`, `Cam`).
  - `figure.tsx` (`Orang` bapak/ibu/anak, `Pose` dengan `lean`/`hunch`/`tilt`/`turn`, `joints` → `handN`/`handF`/`footDrop`, `held`, `between`, `noLegs`, `Face` dan ekspresi, `Potret` dengan `FaceLayout`), `scene.tsx` (`NightSky` center/dome, `Moon`, `NightCloud`, `Island`, `DawnSky`, `Cloud`, `Sea`, `Swell`, `Splash`, `Beach`, `Jukung` back/front, `Lantern`, `LanternGlow`, `Net`, `Fish`, `Basket`, `Palm`, `Hut`, `Gull`), `lettering.tsx` (`Plank`, `InkWords`, `Seal`). Pola siklus gerak dan urutan lapis: `stories/nelayan.tsx`.
- Tekstur cetak di canvas: buat sekali 3 versi kanvas noise ber-seed (bintik kertas, bercak, tepi goyah) dan pakai bergiliran per cetakan (`floor(frame / 3) % 3`); bintik = `destination-out` pada lapis tinta, serat = pola tipis di kertas.
- Caption: ganti `draw()` di `scenes/caption.js` dengan `Plank` (papan + huruf dicungkil sinkron kata).
- Font: unduh Alfa Slab One dan IM Fell English `ital@1` ke `assets/fonts/` (lihat `references/fonts.md`); tunggu `document.fonts.load('400 80px "Alfa Slab One"')` dan `'italic 400 30px "IM Fell English"'` di `window.ready`.
- Performa: karena gambar hanya berubah tiap 3 frame, simpan hasil frame per nomor cetakan dan salin ulang untuk dua frame berikutnya. Latar statis per shot (langit, laut jauh, pulau) dirender sekali per versi tekstur.

## Contoh frame
- `asli/contoh-1.jpg` — tiru: langit indigo dengan guratan putih memancar dari bulan sabit bercincin, bintang delapan sudut; pulau hitam kecil di cakrawala; laut indigo bergurat mendatar; nelayan hitam bercaping dan sarung merah mendorong jukung berpita merah dengan lengan lurus ke depan, wajah tiga perempat dicungkil putih sedang berteriak; papan hitam "Subuh belum bangun," dan papan merah "Bapak sudah mendorong perahu." huruf slab dicungkil; tanda pensil "4/20", "Subuh", dan tanda tangan di margin bawah.
