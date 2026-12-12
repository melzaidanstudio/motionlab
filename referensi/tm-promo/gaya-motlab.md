# Gaya 37 — Promo Kilat

Ringkas: Energi etalase toko saat obral: label harga kertas yang meledak masuk dan bergoyang di talinya, harga lama dicoret spidol, harga baru disapu warna acid, stiker yang ditempel keras, rolling door yang turun saat batas waktu, konfeti dan pita serpentin. Semua bergaris luar tinta tebal dengan bayangan cetak geser (tanpa blur) di atas latar merah muda panas bersinar sunburst. Yang beraksi adalah benda ritel fisik (label, stiker, voucher, pintu toko, baju di hanger), bukan kotak UI atau grafik.

Cocok untuk: flash sale, diskon akhir pekan, promo seller marketplace/toko online, kode voucher, peluncuran koleksi, "stok terbatas". Tidak cocok: edukasi, cerita, testimoni, merek mewah/tenang.

## Palet
- Latar `#FF3D7F`, sinar sunburst `#E5236A`, bayangan cetak `#9E0F45`.
- Acid `#D2FF3C`: HANYA harga baru, stiker diskon, tombol, angka hitung mundur.
- Kertas `#FFF3E4` (label harga, kartu produk, voucher), kertas dalam `#F1DFC8`.
- Tinta `#1A1220` (garis luar, teks, pita berjalan), tinta lembut `#5B4A5E`.
- Kain produk dan konfeti: ungu `#7A5CFF` (lembut `#E4DCFF`), oranye `#FF8A3D`.
- Baja (rolling door, keping flip) `#2B2631`, terang `#4A4352`; satu-satunya adegan gelap.
- Garis luar standar 6 px; bayangan cetak = salinan geser 12 px ke kanan-bawah warna `#9E0F45`, tanpa blur.

## Tipografi
- **Dela Gothic One** 400: harga, persen, judul slam, kode voucher, 90-330 px ("DISKON" 168 px, "50%" 300 px). Selalu bergaris luar tinta + bayangan geser bila di atas latar.
- **Space Grotesk** 500/700: label kapital berspasi ("HARGA NORMAL"), nama produk (maks ±20 huruf), keterangan, caption; 26-48 px.
- **Permanent Marker**: catatan tangan ("hemat Rp94.500!", "cuma sampai", "?!"), 62-220 px, miring -8° sampai +12°, tergambar kiri → kanan 6-16 frame, kadang bergaris bawah.
- Rupiah selalu lewat `rp()`: `Rp129.500` (titik ribuan, tanpa spasi). Ukuran minimum: label 26 px, kalimat 44 px, harga 60 px.

## Gerak & kamera
- Kamera diam. Energi dari benda: `pop` (pegas overshoot ±1,15 → 1; damping 9, stiffness 190, massa 0,8), `glide` (pegas kalem tanpa overshoot; damping 18, stiffness 120), `slap` stiker (skala 2,1 → 1, putar -24° → 0, bayangan dari tinggi ke rapat; damping 11, stiffness 260), getar layar `shake` 10 frame amplitudo 14 px hanya saat hantaman besar.
- Semua benda bergerak tiap frame: baju di hanger diayun `pendulum` (periode 34 frame, redaman 0,09, batas lunak 14°), rok ikut melambai, sepatu memantul saat kartunya mendarat, label harga berayun di talinya sejak muncul, stiker burst berputar pelan, tombol berdenyut sampai ditekan.
- Sunburst berputar pelan dari titik fokus; `pulse` menerangi tengah sesaat saat slam atau tombol ditekan.
- Pita berjalan (`Ticker`) miring -4° di y ±150 dan -6° di y ±1700: tinta `#1A1220` tinggi 110 px, teks acid 48 px + bintang, bergeser terus ("FLASH SALE ✦ DISKON 50% ✦ ...").
- Jadwal satu produk (detik relatif): 0 kartu masuk dari kanan (glide), 0,53 label meledak, 1,0 coretan spidol pada harga lama (satu sapuan 8 px), 1,4 harga baru acid, 1,33-1,53 catatan "hemat", 1,47 stiker -50% ditempel, 2,0 stiker stok menipis.
- Transisi: kartu berjalan seperti di rel (masuk kanan, keluar kiri, tumpang 8-16 frame); ke hitung mundur rolling door turun dengan pantulan; kembali pintu naik. Tanpa potong keras.
- Konfeti kertas + pita serpentin hanya dua kali: hook dan penutup.

## Tempo & struktur
- 35-60 dtk, ±12-14 beat 3-4 dtk. Satu etalase; variasi dari produk, label, stiker, dan pintu, bukan latar baru.
- Hook ≤ 2 dtk: "DISKON" + "50%" acid menghantam layar di frame 0-5 dengan getar dan konfeti, "?!" spidol menyusul; caption sudah tampil di frame 0.
- Isi: 3-5 produk, tiap produk 1-2 beat (kartu + label meledak → coret → harga baru → hemat → stiker). Lalu rolling door turun: "cuma sampai JAM 12 MALAM" + hitung mundur flip HH:MM:SS. Pintu naik: voucher dicap + tombol SALIN. Penutup: tombol "Checkout sekarang" diketuk kursor tangan + konfeti.
- Perubahan terang (merah muda) → gelap (pintu baja) → terang adalah rehook utama; pakai sekali.

## Caption & teks layar
- Teks slam, label, dan stiker adalah pesan utama; caption narasi dari `transcript.json` tampil sebagai **label kertas**: kotak `#FFF3E4` radius 18, garis luar tinta 6 px, bayangan cetak 8 px `#9E0F45`, miring -2°, Space Grotesk 700 46 px tinta, satu baris 2-5 kata (maks ±38 huruf). Frasa baru = `pop` kecil (0,9 → 1). Angka harga/diskon di caption diberi chip acid bertinta. Frame 0: frasa pertama sudah tampil.
- Posisi: pusat caption y ±1460. Isi utama (judul slam, kartu produk, stiker, voucher, tombol) di y 280-1380; kartu produk standar x 60, y 380, 560 × 660. Pita berjalan di y ±150 dan ±1700 = dekorasi di zona yang tertutup UI aplikasi.
- Logo toko + "S.D. 23.59 WIB" di y ±268-358 (kiri/kanan).
- Konfeti digambar di belakang tombol, logo, dan caption.
- Harga di caption, label, dan voucher harus sama persis.
- Zona aman studio: atas 180, bawah 1540, kiri 70, kanan 930.

## Suara
- Speko: gaya **semangat** (cepat, mendesak, penuh energi, tapi jelas saat menyebut harga dan kode).
- Musik: dance/funk cepat 120-128 BPM dengan drop di hook, ±12 dB di bawah suara; berhenti sesaat (hanya detak jam) saat pintu turun.
- SFX padat (±20-25): dentum slam + getar, "ctak" stiker ditempel, decit spidol saat mencoret, "ka-ching" harga baru, ayunan kecil hanger, gemuruh rolling door + pantulan, tik flip tiap detik, stempel voucher, klik tombol, letupan konfeti.

## Wajib
- Acid hanya untuk yang harus dilihat: harga baru, stiker diskon, tombol, angka hitung mundur.
- Harga lama tetap terbaca setelah dicoret (satu sapuan 8 px, bukan coretan tebal).
- Semua benda bergerak terus; tidak ada frame yang diam.
- Angka muat di label/voucher (`fitSize()`; ukur lebar `displayWidth()` sebelum menaruh elemen di samping teks slam).
- Foto produk hanya milik pemilik/klien (taruh di `<video>/assets/produk/`), tampil sebagai cetakan bertepi putih dengan dua selotip acid, miring sedikit ikut ayunan kartu, melayang naik-turun. Foto bagus: satu produk, latar polos terang, tanpa logo/teks/wajah, 4:5 atau persegi, lebar ≥ 1000 px; area foto kartu ±450 × 434.
- Tanpa foto: produk digambar kode (baju, gaun, sepatu, atau bentuk baru dengan pola yang sama).
- Merek, toko, harga fiktif atau milik pengguna.

## Jangan
- Jangan acid untuk dekorasi; jangan warna/tata letak marketplace nyata (oranye, hijau, ikon keranjang khas, logo).
- Jangan foto dari marketplace atau internet.
- Jangan ayunan berlebihan (baju terbalik); jangan naikkan penguat pendulum.
- Jangan teks slam dan "?!" bertabrakan; jangan angka meluap dari label.
- Jangan konfeti menutupi tombol, logo, atau caption; jangan konfeti lebih dari dua kali.
- Jangan potong keras; jangan kamera bergerak.

## Membangun di motlab
- **Canvas 2D** (`#c` 1080×1920), tanpa three.js.
- Port dari `asli/kode/promo/`: `kit/tokens.ts` (BRAND, palet `C`, FONT, `STROKE` 6, `printShadow`) dan `kit/format.ts` (`rp`, `ribuan`, `rbSingkat`, `jam`) apa adanya. `kit/motion.ts`: `ramp`, `shake`, `pendulum` (simulasi per frame dari `from`, deterministik), `hash` langsung; `pop`/`glide`/`slap` dari `spring()` Remotion diganti pegas teredam (lihat `docs/TYPEMOTION.md`) dengan angka damping/stiffness di atas.
- `kit/Backdrop.tsx` → sunburst (sinar segitiga berputar di sekitar titik fokus, kanvas 3400 tinggi) + `Ticker` (pita miring, teks bergeser). `kit/Clothes.tsx` → `Shirt`, `Dress`, `Sneakers`, `Hanger` (viewBox 400 × 500, pivot hanger (200,14)); path SVG langsung `new Path2D(d)`, putar di pivot dengan sudut pendulum.
- `kit/ProductCard.tsx` (kartu lookbook, rel gantungan, pita nama, lubang tali, `ProductPhoto` foto dengan `photoPosition`/`photoZoom` 1,1-1,3/`contain`), `kit/PriceTag.tsx` (`PriceTag` + tali dari lubang ke lubang, `HandSlash`, `fitSize`, `displayWidth`), `kit/Sticker.tsx` (burst, scallop, circle, label), `kit/Countdown.tsx` (`FlipDigit` keping atas-bawah), `kit/Shutter.tsx` (rolling door bergaris, isi tercat ikut turun), `kit/VoucherCode.tsx` (tiket bertakik, kode dicap, tombol SALIN), `kit/CTAButton.tsx` (+ `HandCursor`), `kit/Confetti.tsx` (letupan deterministik + pita serpentin), `kit/Type.tsx` (`SlamText`, `MarkerNote`, `StoreLogo`). `stories/flashsale.tsx` = contoh jadwal `T` dan posisi (baca saja).
- Teks bergaris luar: gambar bayangan cetak dulu (teks geser 12 px warna bayangan), lalu `strokeText` lebar 12 px `lineJoin='round'`, lalu `fillText`.
- Font: `python "C:/Users/Zai/MotionLab/.claude/skills/motlab/scripts/get_font.py" get "Dela Gothic One" "wght@400"`, `"Space Grotesk" "wght@500;700"`, `"Permanent Marker" "wght@400"`; tunggu ketiganya di `window.ready`.
- Performa: ringan. Sunburst dan butir dibuat sekali ke canvas cadangan lalu diputar; konfeti maks ±100 keping + 8 pita; foto produk di-`decode()` di `ready`. `pendulum` menghitung ulang dari `from` tiap frame: batasi jendela simulasi ±140 frame.

## Contoh frame
- `asli/contoh-1.jpg` — tiru: latar merah muda dengan sinar sunburst, dua pita tinta miring bertulisan acid "CUMA HARI INI ✦ TOKO LEMARI KITA" di atas dan bawah; logo "Toko Lemari Kita / BAJU HARIAN, HARGA TEMAN" kiri atas dan pil "S.D. 23.59 WIB" kanan atas; "DISKON" krem dan "50%" acid raksasa bergaris tinta dengan bayangan cetak merah tua, "?!" spidol putih; catatan spidol "semua koleksi pilihan" bergaris bawah; stiker scallop hitam "FLASH SALE" acid dan stiker bulat krem "CUMA HARI INI"; konfeti dan pita serpentin beterbangan.
