# Gaya 43 — Sebelum–Sesudah

Ringkas: Ilustrasi semi-flat yang hangat dan detail (kamar, sepatu, sofa, kursi salon, mobil) digambar kode dengan bayangan lembut, cahaya jendela, dan pola kain, lalu DIBANDINGKAN dengan alat banding yang jadi bintangnya: slider yang diseret satu tangan petugas berlengan mint, sapuan diagonal berbusa, layar terbelah, dan barang yang melompat sendiri ke tempatnya sementara noda larut di bawah busa. "Sebelum" selalu kusam (abu kebiruan, debu melayang, barang miring), "sesudah" selalu hangat (sinar matahari, warna jenuh, kilau), dan keduanya tempat yang SAMA.

Cocok untuk: jasa kebersihan, cuci sofa/sepatu/karpet, laundry, renovasi, salon, barbershop, cuci mobil, desain interior, tips merapikan rumah, "1 hari beres-beres". Tidak cocok: produk yang berputar, data/angka, cerita bertokoh berwajah, topik tanpa perubahan yang bisa diperlihatkan.

## Palet
- Latar video kertas `#FFF3E3`, titik pola `#F7E2C8` (r 3 px tiap 36 px), dua cahaya kabur: mint `#2BC4A0` α .22 r 260 di kiri atas, kuning `#FFD45C` α .30 r 300 di kanan bawah (melayang pelan)
- Tinta `#2E2A3B` (teks, garis chip), tinta lembut `#6A6275` (tagline, langkah pasif); kartu adegan putih `#FFFFFF`
- SEBELUM (hanya chip SEBELUM): `#8C8A93` / `#5E5C66`
- SESUDAH (chip SESUDAH, tombol, lengan petugas, busa tepi, langkah aktif): `#2BC4A0` / `#14937A` / `#C9F3E6`
- Matahari `#FFD45C` / `#F2A93B` (stabilo kata, chip waktu, cahaya, kilau); koral `#F2785C` (aksen bantal, tumit sepatu, stabilo hook)
- Tangan: kulit `#F7C7A5` → `#F2B48C` → `#D58D63`; lengan `#4FD8B6` → `#2BC4A0` → `#159B7E`, manset `#159B7E`
- Kotoran: lumpur `#7A5A3A` / `#5B3F26`, noda kopi `#8A5A2E`; busa putih α .92 tepi `#BFE6F2`, dalam `#E3F6FB`
- Cahaya adegan selalu `mix(kusam, hangat, light)` untuk dinding, lantai, kain, langit. Lapisan suram: `#3E4A5C` mode multiply α .20-.26 × (1 - light), tidak lebih gelap.

## Tipografi
- **Fredoka** 500-700: caption, harga, tombol, chip waktu (`display`).
- **Plus Jakarta Sans** 600/800: chip SEBELUM/SESUDAH (kapital spasi 3 px, 40 px), pita langkah (28 px, spasi 1), tagline (24 px).
- **Caveat** 700: hanya pertanyaan hook ("Ini kamar *kamu*?") 104 px, miring -3°.
- Chip waktu "2 jam" Fredoka 48 px di pil kuning dengan ikon jam (jarum berputar). Harga: "mulai" 46 px 500 + "Rp75.000" 92 px 700 `#14937A` di kartu putih radius 30. Tombol ajakan: pil mint 64 px putih + lingkaran centang.

## Gerak & kamera
- Kamera hanya zoom kartu 1,00 → 1,05 ber-easing per beat; tidak ada orbit. Kartu adegan 960×1000 di x 60, y 440, radius 44, bingkai putih 14 px, bayangan `0 24px 60px rgba(90,60,30,.28)` + `0 6px 0 rgba(90,60,30,.12)`.
- **Slider**: garis putih 9 px di atas garis bayangan `rgba(46,42,59,.25)` 16 px, kenop putih r 54 garis tinta 6 px dengan dua panah, halo mint saat dipegang. Tangan menyeret kenop (mis. 0,93 → 0,2), lalu kenop menjepret ke tengah dengan pegas (redaman 12, kekakuan 140, massa .9). Boleh miring 8-12°.
- **Sapuan (wipe)**: SESUDAH menyapu masuk dari kiri di belakang garis miring 18-25° bertepi busa (gelembung ±36 px); sikat mengikuti garis, x sikat dijepit di dalam kartu, goyang gosok `sin(f·1,1)·16`.
- **Terbelah (split)**: satu gambar utuh membuka jadi dua panel (atas SEBELUM, bawah SESUDAH) bergaris putih 14 px, tiap panel fokus ke detail yang sama.
- **Transformasi**: `t` adegan dianimasikan langsung: busa tumbuh di atas noda (0-.32), noda memudar (.18-.5), busa pecah bergantian (.45-.68), barang melompat ke tempat (.55-1) dalam busur 120-230 px, berputar tegak, mendarat dengan squash 6 %, bergiliran (stagger .55).
- Kain kusut → rapi = titik berjumlah sama yang di-morph + kurva halus tertutup; lipatan kusut memudar. Noda = gumpalan acak ber-seed, di-clip ke siluet benda.
- Transisi antar layanan: sapuan busa miring 16° melintasi seluruh layar, 24 frame (0,8 dtk). Tanpa potong keras.
- Chip dan stiker pop dengan pegas (redaman 10, kekakuan 200). Kilau: bintang 4 sudut, tumbuh lalu hilang sambil berputar 90°. Tidak ada yang diam mati (wobble kecil di semua benda).
- Tangan masuk ease-out 18-22 frame, bekerja, keluar ease-in; tidak pernah diam mengambang.

## Tempo & struktur
Durasi 40-55 dtk, ±12-14 beat 3-4 dtk; 3 layanan + penutup, tiap layanan alat banding BERBEDA:
- Beat 1 (0-3,5 dtk) hook: frame 0 kamar SEBELUM + tangan sudah menyeret kenop + caption tulisan tangan "Ini kamar *kamu*?". Beat 2: kenop menjepret ke tengah, chip SEBELUM/SESUDAH + chip waktu. Beat 3: kenop diseret penuh ke kiri, kilau.
- Beat 4-6 layanan 2 (sapuan): masuk dengan sapuan busa, sikat menyapu diagonal, kilau + chip SESUDAH.
- Beat 7-9 layanan 3 (transformasi): busa tumbuh di noda, noda larut, busa pecah, barang melompat ke tempatnya.
- Beat 10-12 penutup: layar terbelah ringkasan, chip harga "mulai Rp…", tangan menekan tombol ajakan (tombol mengecil + riak), logo usaha.
- Tiap 3-4 dtk rehook: tangan masuk, sapuan, barang melompat, chip muncul. Satu jeda tenang ±1,5 dtk di hasil SESUDAH terbaik.

## Caption & teks layar
- Caption dari `transcript.json` di **pita atas y 300-430** (di atas kartu, tengah x 540): Fredoka 600 64-72 px tinta `#2E2A3B`, satu baris maks ±22 huruf, tanpa kotak, masuk 0,4 dtk naik 30 px. Ini pengecualian sengaja dari posisi caption studio (1260-1520) karena kartu adegan mengisi y 440-1440.
- Kata yang sedang diucapkan disapu stabilo kuning `#FFD45C` α .9 (pita 44 % tinggi huruf di 52 % ke bawah, radius 10, miring -1,5°, menyapu dari kiri 0,2 dtk). Kata kunci naskah (layanan, harga, waktu) stabilonya tetap.
- Kalimat hook pertama memakai Caveat 104 px miring -3° dengan stabilo koral α .35.
- Chip SEBELUM kiri atas kartu (miring -2°), SESUDAH kanan atas (miring +2°) atau menggantikan SEBELUM di transformasi; chip waktu kanan bawah kartu. Pita langkah (ikon + nama layanan, aktif mint, selesai `#C9F3E6`) di **y 1470-1535**, satu-satunya teks di bawah kartu.
- Tangan masuk dari bawah/samping dan tidak menutupi caption, teks tombol, atau chip. Teks penting di x 60-920.

## Suara
- Speko gaya **ceria** (ramah, menawarkan bantuan); untuk renovasi/interior boleh **tenang**.
- Musik: pop akustik riang (ukulele, tepuk, siul), ±14 dB di bawah suara. SFX: geser slider (swish halus), klik jepret kenop, "squish" + gelembung busa, sikat menggosok, ting kilau, pop chip, whoosh basah di sapuan transisi, tap tombol + chime sukses.

## Wajib
- SEBELUM jelas lebih kusam, SESUDAH hangat dan berkilau, tapi tempat yang SAMA: perabot tidak pindah posisi (hanya barang berantakan yang dirapikan).
- Satu tangan saja, lengan keluar frame, lima jari (telunjuk + tiga terlipat + ibu jari, atau empat jari + ibu jari di sikat).
- Tiap layanan memakai alat banding berbeda (slider, sapuan, transformasi, terbelah).
- Noda tidak tertutup barang lain di pose berantakan; busa menutupi noda sebelum noda larut.
- Nama usaha, harga, dan ajakan dari pemilik/pesanan atau fiktif.

## Jangan
- Jangan potong keras antar layanan; selalu sapuan busa.
- Jangan lapisan suram lebih dari .26 (SEBELUM masih harus terbaca).
- Jangan warna mint di keadaan SEBELUM atau abu SEBELUM di SESUDAH.
- Jangan meniru aplikasi atau merek nyata; logo sepatu/produk bentuk generik.
- Jangan panel terbelah yang menyisakan putih (zoom panel ≥ 1).
- Jangan teks penting di bawah y 1540.

## Membangun di motlab
- **2D canvas** (`template-2d.html`), tanpa three.js. Setiap adegan = fungsi `gambarAdegan(g, t, frame)` (t 0 = sebelum, 1 = sesudah) yang menggambar ke canvas cadangan 960×1000. Slider/sapuan/terbelah: gambar SEBELUM dan SESUDAH ke dua canvas cadangan, lalu tempel dengan clip poligon garis miring (`rightOfLine`/`leftOfLine` jadi `ctx.beginPath(); moveTo/lineTo; clip()`). Masalah id SVG kembar (`useUid`) tidak ada di canvas.
- Port dari `asli/kode/sesudah/kit/`:
  - `tokens.ts` (palet `C`, `BRAND`, `LAYOUT`), `motion.ts` (`ramp`, `pop`/`snap` jadi pegas teredam, `keys`, `wobble`, `lineXAt`), `draw.ts` (`mix`, `morphPts`, `smoothClosed` → `Path2D`, `blobPts`), `scene.ts` (`tidyProgress`, `tidyTransform`, `tidyOpacity`, `dustSpecks`).
  - `Slider.tsx` (garis + kenop + `sliderKnob`), `SplitWipe.tsx` (`wipe`/`split`, `wipeLine`), `Foam.tsx` (`Bubble`, `Foam` tumbuh/pecah, `FoamEdge`), `Sparkle.tsx` (`Sparkle`, `SparkleBurst`), `Hand.tsx` (pose `point`/`brush`, `press`, `TouchRipple`), `LabelChip.tsx` (`LabelChip`, `TimerChip`, `PriceChip`, `CTAButton`), `Stage.tsx` (`Backdrop`, `Card`, `Caption`, `Logo`, `WipeReveal`, `StepBar`).
  - Adegan contoh di `kit/scenes/`: `Bedroom.tsx` (kamar: gorden, rak buku, ranjang, karpet, daftar barang messy→neat: bantal, kaos, jins, kaus kaki, buku, mug), `Sneakers.tsx` (sepatu lumpur → kinclong), `Sofa.tsx` (noda kopi + `SOFA_PHASE`). Adegan baru (kursi salon, mobil, dapur) dibuat dengan pola yang sama: dinding 0-620, lantai 620-1000, satu sumber cahaya.
  - Urutan cerita dari `stories/rapikilat.tsx`, tapi waktu beat dari `window.WAKTU`.
- Font: unduh Fredoka (`wght@500..700`), Plus Jakarta Sans (`wght@600;800`), Caveat (`wght@700`) dengan `C:/Users/Zai/MotionLab/.claude/skills/motlab/scripts/get_font.py` ke `C:/Users/Zai/MotionLab/assets/fonts/`; tunggu `'600 72px "Fredoka"'`, `'800 40px "Plus Jakarta Sans"'`, `'700 104px "Caveat"'` di `ready`.
- Performa: ringan. Latar titik + cahaya kabur digambar sekali; bayangan lembut pakai `shadowBlur` (bukan `ctx.filter` blur tiap benda); gelembung busa maks ±40 per gumpalan.

## Contoh frame
- `asli/contoh-1.jpg` — tiru: latar krem bertitik dengan cahaya mint dan kuning kabur, caption tulisan tangan "Ini kamar *kamu*?" miring dengan stabilo koral, kartu putih bersudut bulat berisi kamar: kiri SEBELUM (abu kusam, gorden hijau kusut, lampu miring, baju dan kaus kaki di lantai), kanan SESUDAH (hangat, rak buku rapi, tanaman segar, ranjang rapi, karpet pink), garis slider putih dengan kenop panah ganda yang ditekan telunjuk tangan berlengan mint dari bawah, pita langkah KAMAR (aktif mint) · SEPATU · SOFA · PESAN di bawah kartu.
