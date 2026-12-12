# Gaya 40 — Denah ke Ruang 3D

Ringkas: Denah rumah 2D menggambar dirinya sendiri di kertas putih bergrid (dinding tinta arang, busur pintu, simbol jendela, nama ruang kapital + luas m² terakota), lalu dinding yang SAMA naik jadi model 3D bersih ala visualisasi arsitek. Perabot jatuh masuk per ruang, kamera turun ke tinggi mata untuk tur, lalu keluar ke tampak depan sore keemasan dengan kartu harga. Rasanya brosur properti modern yang tenang, satu aksen terakota, satu jalur kamera tanpa potong keras.

Cocok untuk: rumah/kos/kontrakan/ruko yang dijual atau disewakan, tur unit apartemen, "kamar 3x4 bisa muat apa saja", ide tata ruang, renovasi denah sebelum-sesudah. Tidak cocok: cerita bertokoh, topik tanpa ruang/bangunan, data angka padat, suasana malam/seram.

## Palet
- Kertas denah `#F7F5F0`, garis grid `rgba(60,70,80,.06)` tiap 0,5 m dan `rgba(60,70,80,.13)` tiap 1 m
- Tinta / potongan atas dinding (poché) `#23272E`; tinta lembut (garis ukuran, keterangan) `#6B717A`
- Aksen terakota `#C8643B` (luas m², harga, titik pena, garis kavling putus-putus), latar lembut aksen `#F3DED2`
- Dinding `#F4F2ED`, lantai kayu oak `#D8B48A` (papan gelap `#8A5B36`), keramik `#EEF0F0`, paving `#B9B3A8`, rumput `#9DB38A`
- Kain sofa sage `#A9B7A6`, linen `#D9CFC0`, logam `#C9CCCF`, kaca `#BFD6DE` (α .32), atap `#5A5F66`, kusen `#3B3F45`
- Langit atas `#A9C8E0` → tengah `#DCE8F0` → cakrawala `#F2EEE8`; alas maket `#E9E5DD`; kartu `#FFFFFF`
- Cahaya: DAY matahari `#FFF3E2` kuat 2,4 dari kiri depan; INTERIOR (tur) pantulan ruang .95, langit 1,15; GOLDEN (tampak depan) matahari `#FFD9A8` lebih rendah, kuat 2,6

## Tipografi
- **Manrope** 600-800: caption, label denah, angka, pil ruang. **Instrument Serif** 400 (biasa + italic): nama ruang di kartu tur, judul blok denah, harga besar.
- Label denah: nama ruang KAPITAL 31 px Manrope 800 spasi 2,5 px `#23272E`, di bawahnya luas "9 m²" 33 px Manrope 600 terakota. Ruang sempit pakai nama pendek ("K. MANDI").
- Pil ruang (tampak potongan): pil putih radius penuh, titik terakota 16 px, nama 34 px 800 + luas 30 px 600 `#6B717A`.
- Kartu ruang (tur): kotak nomor terakota 78×78 px radius 18 ("01" 34 px putih), nama ruang Instrument Serif 74 px, info "3 x 3 m · 9 m²" 30 px Manrope 700.
- Kartu harga: kicker 25 px spasi 6 terakota, judul serif 82 px, chip spesifikasi 30/26 px, harga serif 112 px terakota, tombol kontak pil 32 px.
- Blok judul denah (kanan bawah): "Denah Tipe 36/72" serif 46 px di atas garis tinta 3 px, sub "SKALA 1 : 100 · LT 72 M²" 22 px spasi 4.

## Gerak & kamera
- Satu set mesh untuk semua tahap: dinding mula-mula setinggi 3,5 cm dilihat tegak dari atas (sisi atasnya tinta = tampak seperti garis denah), lalu `rise` 0→1 menaikkan dinding ke 2,8 m. Sisi samping putih muncul, sisi atas tetap gelap seperti potongan maket.
- Menggambar denah: dinding muncul bergiliran sedikit tumpang tindih (`wallProgress`), titik pena terakota 28 px dengan halo 10 px mengikuti ujung dinding yang sedang tumbuh. Busur pintu, simbol jendela, dan garis ukuran masuk setelah ±50 % dinding, hilang lagi saat dinding naik.
- Perabot muncul per ruang sesuai kata di narasi: turun dari 0,9 m, skala .55 → 1 dengan easeOutBack(1,6), jeda 0,5 dtk antar ruang.
- Jalur kamera Catmull-Rom antar titik kunci, easing sinus masuk-keluar per gerak, tidak pernah menyentak:
  1. Tegak dari atas fov 35, tinggi ±25 m di atas tengah rumah (zoom pelan 25,5 → 24 m).
  2. Miring naik ke tampak potongan (dollhouse): elevasi 50-55°, jarak 22-23 m, fov 40, orbit pelan azimut -34° → -24°. Dinding depan bertanda `cut` ditahan 1,05 m.
  3. Turun lewat dinding depan yang dipotong ke tinggi mata 1,55-1,6 m, **fov 80** (ruang 3×3 m terasa sempit kalau fov kecil).
  4. Tur: satu titik kunci per 0,8-1 dtk, lewat pintu/bukaan saja; belok di tempat diberi kunci sendiri.
  5. Naik menembus plafon (plafon hanya terlihat dari bawah), lalu keluar ke jalan: tampak depan fov 40 dari ±21 m, tinggi 1,6 m, dolly mundur sangat pelan. Atap pelana turun (easeOutCubic 1,2 dtk), cahaya bergeser ke GOLDEN.
- Teks yang menempel di ruang (label, pil) diproyeksikan dari titik 3D ke layar tiap frame (`toScreen`).

## Tempo & struktur
Durasi 35-55 dtk, ±12-14 beat 3-4 dtk, semua dalam satu jalur kamera:
- 0-2 dtk hook: frame 0 sudah memperlihatkan ±16 % dinding tergambar + pena bergerak + caption tampil ("Kamar kos 3x4, muat apa aja?"). Dinding mulai naik sebelum detik 2,5.
- Beat 2-3: dinding naik + kertas memudar jadi lantai kayu/keramik. Beat 4-6: perabot masuk ruang demi ruang, kamera ke dollhouse, pil nama ruang.
- Beat 7-10: turun dan tur 2-4 ruang, kartu ruang bawah tiap ruang (masuk 0,3 dtk, tahan ≥2,5 dtk).
- Beat 11-12: naik keluar, tampak depan, atap turun. Beat 13-14: kartu harga + ajakan, kamera hampir diam tapi tetap dolly pelan.
- Jeda tenang ±1,5 dtk saat masuk ruang paling menarik (kamar utama). Tiap 3-4 dtk ada hal baru (ruang baru, perabot, kartu).

## Caption & teks layar
- Caption dari `transcript.json`: kartu putih `rgba(255,255,255,.96)` radius 26, padding 22/40 px, bayangan `0 18px 50px rgba(30,35,45,.16)`, lebar maks 900 px, tengah x 540, **tepi atas y 300** (bawah ≤ y 470). Ini pengecualian sengaja dari posisi caption studio (1260-1520), karena bawah layar dipakai kartu ruang dan kartu harga.
- Isi: baris atas kicker terakota 26 px Manrope 800 spasi 6 (nama tahap dari rencana beat: "RUMAH TIPE 36", "TUR RUMAH"), baris bawah 2-5 kata narasi 56 px Manrope 800 `#23272E`, maks 2 baris. Kata yang sedang diucapkan berubah terakota `#C8643B`; tanpa kotak per kata.
- Masuk 0,3 dtk naik 18 px + fade, keluar 0,3 dtk. Sembunyikan di jeda > 0,6 dtk.
- Kartu ruang dan kartu harga berakhir di atas y 1480; teks penting di x 70-920 (160 px kanan untuk tombol aplikasi). Rumah di tampak depan tidak boleh tertutup kartu harga.

## Suara
- Speko gaya **tenang** (agen properti ramah, yakin, tidak berteriak); untuk kos/kontrakan anak muda boleh **ceria**.
- Musik: piano/gitar akustik lo-fi hangat, ±14 dB di bawah suara. SFX: gores pena halus saat denah tergambar, "thud" lembut + pop kecil tiap perabot mendarat, whoosh pelan di gerak kamera besar, ketuk kayu saat atap turun, chime lembut saat harga muncul.

## Wajib
- Frame 0: dinding sudah sebagian tergambar dan caption sudah tampil; dinding naik sebelum detik 2,5.
- Data denah konsisten: jumlah luas ruang dalam = luas bangunan; kavling = bangunan + carport + taman. Angka luas = luas poligon, bukan ketikan bebas.
- Label denah tidak keluar dari ruangnya; ruang sempit pakai nama pendek.
- Kamera tur hanya lewat pintu/bukaan; daun pintu dibuka ke arah yang tidak menghalangi jalur. Tidak ada perabot tinggi atau daun pintu menutup lensa.
- Tiap ruang yang disebut narasi benar-benar terlihat saat disebut.
- Satu jalur kamera dari awal sampai akhir (adegan berikutnya mulai persis di posisi kamera terakhir adegan sebelumnya).
- Perabot ukuran nyata (kasur queen 1,6×2,0 m, sofa 2,0×0,85 m, mobil 1,76×4,2 m), berdiri di lantai, tidak menembus dinding.
- Material kertas dan tinta tanpa tone mapping (`toneMapped: false`) supaya denah tidak abu-abu.

## Jangan
- Jangan potong keras atau fade ke hitam di tengah video.
- Jangan pakai kertas biru blueprint atau perabot low-poly bersisi datar; ini maket putih lembut bersudut bulat.
- Jangan tokoh kartun. Kalau perlu orang: siluet maket putih polos 1,65 m.
- Jangan suasana malam/seram; "sore" = GOLDEN.
- Jangan harga, nama perumahan, atau nomor telepon nyata kecuali dari pemilik; tanpa logo/UI aplikasi nyata.
- Jangan rumah terlalu besar di tampak potongan (jarak ≥ 22 m untuk rumah 6×6 m di layar tegak).

## Membangun di motlab
- **three.js** lewat `templates/template-three.html` (ubah `W = 1080, H = 1920`). Satu halaman adegan boleh memuat seluruh video (satu jalur kamera), waktu beat dari `window.WAKTU`; kalau dipecah, kamera dihitung dari waktu video supaya potongan menyambung.
- Port dari `asli/kode/denah/kit/`:
  - `plan.ts` → data `PLAN` (meter; x kanan, y ke bawah = z dunia, depan rumah di z besar; dinding luar tebal .15, dalam .10, tinggi 2,8), fungsi luas, `checkPlan`, `wallPieces` (potong dinding di bukaan jadi bagian solid/ambang/atas).
  - `House.tsx` → dinding = `BoxGeometry(1,1,1)` diskala per potongan, material 6 sisi `[dinding, dinding, tinta(atas), dinding, dinding, dinding]`; state `draw/ink/rise/cutH/sheet/roof`; kusen + kaca jendela, daun pintu berengsel, AO palsu (gradasi di kaki dinding), lantai bertekstur per ruang, atap pelana dari `Shape` segitiga; `DimLine`, `LotLine`, `penAt`.
  - `Furniture.tsx` → 18 preset dari kotak bulat `RoundedBoxGeometry` (sudah ada di `three/addons/geometries/`) dan silinder, cache geometri/material, bayangan kontak bulat (`blobTex`), animasi muncul `Piece`.
  - `Scene.tsx` → ACES, RoomEnvironment, cahaya DAY/INTERIOR/GOLDEN + `mixLight`, alas lingkaran r 90, langit bola dalam (BackSide). `camera.ts` → `camAt` (Catmull-Rom + easing), `orbitPos`, `toScreen`; salin hampir apa adanya ke JS.
  - `Site.tsx` → jalan, trotoar, pagar rendah, rumah tetangga putih polos. `textures.ts` → kayu, keramik, paving, rumput, kertas grid, langit dari canvas; ganti `random()` Remotion dengan acak ber-seed.
  - `Overlay.tsx` → semua kartu/label digambar ulang di `ctx` 2D setelah salinan WebGL (`roundRect`, `shadowBlur`).
- Font: unduh sekali Manrope (`wght@500..800`) dan Instrument Serif (`ital@0;1`) dengan `C:/Users/Zai/MotionLab/.claude/skills/motlab/scripts/get_font.py` skill motlab ke `C:/Users/Zai/MotionLab/assets/fonts/`, tautkan `fonts.css`, tunggu `document.fonts.load('800 56px "Manrope"')` dan `'400 74px "Instrument Serif"'` di `ready` (gagal keras kalau tidak ada).
- Performa (GTX 1650): `setPixelRatio(1)`, `PCFShadowMap` (0.186 tidak punya PCFSoft) peta bayangan 2048 (bukan 4096), kamera bayangan ±11 m; `RoundedBoxGeometry` segmen 2-3; tekstur canvas 512-1024; tanpa `MeshPhysical` transmisi; `SUB = 1` (kamera pelan, tanpa blur gerak). Perabot di ruang yang tidak terlihat boleh `visible = false` saat tur.

## Contoh frame
- `asli/contoh-1.jpg` — tiru: denah tampak atas di kertas krem bergrid, dinding tinta tebal dengan simbol jendela tipis dan busur pintu, nama ruang kapital + "9 m²" terakota di tengah tiap ruang, garis kavling terakota putus-putus memanjang ke carport dan taman, garis ukuran "6,00 m" tipis, kartu caption putih di atas dengan kicker "PERUMAHAN ASRI" dan teks hitam tebal, blok judul serif "Denah Tipe 36/72" di kanan bawah.
