# Studio Produk 3D — rujukan gaya

## 1. Ciri gaya

Render iklan produk premium yang seluruhnya dibuat dengan kode: botol kaca sungguhan (transmisi, pembiasan,
clearcoat) di atas alas putar, latar seamless yang berganti warna per beat, lampu studio dengan pantulan softbox.
Bahan (cabai, bawang) dan percikan saus bergerak slow-motion, kamera mendorong pelan ke detail makro.
Bedanya dari gaya lain: tidak ada tokoh dan tidak ada gambar datar; "bintangnya" adalah benda dan cahaya,
dan teks iklan (callout bergaris, kartu harga, tombol) menempel di atas render seperti iklan TV.

## 2. Palet dan tipografi

Latar per beat (satu warna kuat per beat, jangan gradasi pelangi):
`#33030a` gelap pembuka, `#8a0b12` merah, `#d9561e` oranye, `#d99a1f` mustard, `#1f5a37` hijau cabai,
`#1c2846` biru tua (penawaran), `#a10f16` merah (ajakan).
Merek: merah `#c8161d` / `#b3161b`, krem `#f8eedb`, emas `#d8aa52`, tinta `#1d0f0c`, hijau tangkai `#2f7a2a`.
Huruf: Anton (judul besar, harga), DM Serif Display (nama merek, label), Plus Jakarta Sans 600-800 (callout, tombol).
Ukuran minimum 40 px di kanvas 1080 (masih terbaca di ponsel 360 px).

## 3. "Tokoh" = produk dan bahan

- Botol: `LatheGeometry` dari profil (`rOuter(y)` di `kit/geometry.ts`), dinding luar + dalam supaya kaca punya tebal.
  Kaca `meshPhysicalMaterial` transmission 1, ior 1.5, thickness 0.35, roughness 0.03, clearcoat 1.
- Isi: lathe sedikit lebih kecil dari dinding dalam, tekstur kanvas serpih cabai + biji (`getSauceTexture`).
- Label: silinder terbuka 1.45π di luar kaca, kanvas 2048x576. Tengah label (u = 0.5) menghadap +Z saat rot = 0.
  Kiri = komposisi, tengah = merek, kanan = level/netto/kode batang. Isi dari `LabelSpec`, merek fiktif.
- Tutup: lathe dengan gerigi (72 alur) dan cincin emas.
- Bahan: cabai (lathe dibengkokkan + kelopak lima lobus + tangkai tabung), siung bawang putih, bawang merah bergaris.
  Semua punya aksi: dilempar, berputar, jatuh, memantul, lalu rebah (`fall()` di `kit/Ingredients.tsx`).
- Pita sambal (`SauceRibbon`): tabung dengan jari-jari berubah sepanjang kurva, kepala bulat, ekor runcing,
  permukaan bergoyang, tetes lepas dari kepala dan terbang balistik.

## 4. Tempat

Selalu studio: `Backdrop` (cyclorama, lantai melengkung jadi dinding tanpa garis sudut), `Pedestal` (alas putar
mengilap, warna = latar x 0.62, cincin emas), `ContactShadow` di bawah tiap benda. Bahan yang jatuh mendarat di
lantai di luar alas (r > 1.7), jangan di tepi alas. Produk tambahan (varian, paket) berdiri di lantai di belakang
alas, skala 0.8.

## 5. Cahaya dan suasana

`StudioEnv` = ruang gelap dengan panel softbox (atas, strip kiri, strip kanan, kunci depan) dirender ke PMREM:
inilah sumber strip putih panjang di kaca. `StudioLights`: lampu kunci kiri-atas dengan bayangan tajam
(PCF, map 2048, radius 2), dua rim dari belakang, satu lampu dinding untuk halo di belakang produk.
Pembuka dramatis: kunci 0.12 (hanya rim), lalu naik ke 1 dalam ~20 frame = reveal. Rim hangat `#ffe2c8`
untuk makanan; dingin `#e8f0ff` untuk beat harga di latar biru.

## 6. Kamera, transisi, teks

- Satu kamera kontinu (`camAt` dari daftar kunci), semua besaran ber-easing. Tidak ada potong keras; pergantian
  beat = warna latar larut 20 frame + kamera bergeser. Yang berputar adalah alas, bukan kamera (jangan orbit).
- Pola shot: makro dekat (dist 3.5-5.5) untuk detail, hero (dist ~10) untuk merek, lebar (dist 13-14) untuk paket.
  Target kamera lebih tinggi = produk tampak lebih rendah di layar (beri ruang judul di atas).
- Slow-motion: `simTime(frame, [[f, speed]...])`, kecepatan 0.3-0.45 saat benda di udara, naik ke 1 sesudahnya.
- Teks: `Headline` (Anton, kata per kata naik dari masker, satu kata aksen berblok merah), `BrandLockup`,
  `Callout` (titik berdenyut di benda -> garis -> kartu bernomor; ujung garis dari `toScreen`), `PriceCard`,
  `CtaButton` (denyut + riak ketukan). Semua di y 300-1500; jangan menutup nama merek di label.
- Rehook tiap 3-4 detik: tiap beat membawa peristiwa baru (bahan jatuh, pita lewat, botol masuk, ketukan).

## 7. Kesalahan yang sering terjadi

- Label hitam: tekstur kanvas digambar sesudah frame dirender. `useLabelTexture` menunggu font lalu memanggil
  `advance()` sebelum `continueRender`. Jangan menggambar label di luar hook itu.
- Still putih kosong saat banyak still dirender paralel: GPU kehabisan konteks. Render maksimal 3 sekaligus.
- Kamera terlalu dekat: fov 30 di dist 4.3 sudah memenuhi layar dengan botol. Hitung: tinggi pandang = 0.536 x dist.
- Bahan menembus alas: titik jatuh harus r > 1.7 dari pusat alas (alas r 1.29, cabai rebah setengah panjang ~0.46).
- Kilatan putih terlalu kuat membuat latar gelap jadi abu-abu: maks 0.2, 8 frame.
- Teks rusak (`â€“`): file diedit lewat PowerShell `Get-Content/Set-Content`. Simpan selalu UTF-8.
- Callout menutupi merek: taruh kartu di sisi yang kosong (atas kiri atau bawah kiri) dan tarik garis ke benda.

## 8. Peta file

```
kit/core.ts         kf, ramp, simTime (slow-motion), colorAt (latar per beat), Cam/camAt, toScreen, rotY
kit/fonts.ts        Anton, DM Serif Display, Plus Jakarta Sans + fontsReady()
kit/textures.ts     LabelSpec + useLabelTexture, getSauceTexture, getContactShadow, drawChiliIcon
kit/geometry.ts     BOTTLE, rOuter, kaca/isi/tutup, cabai/kelopak/tangkai, bawang, cyclorama
kit/Bottle.tsx      <Bottle label rot position scale capColor level sheen/>
kit/Studio.tsx      StudioEnv, Backdrop, CameraRig, StudioLights (LightRig), Pedestal, ContactShadow
kit/Ingredients.tsx Ingredient, Drop + fall(), FallingIngredients, scatter, SauceRibbon (RibbonSpec)
kit/Overlay.tsx     Headline, BrandLockup, Callout, LevelMeter, PriceCard, CtaButton, Vignette, Flash
stories/sambal.tsx  contoh lengkap: beat, warna latar, kunci kamera, putaran alas, slow-motion, teks
entry.tsx           komposisi "Contoh" (1080x1920, 30 fps, 540 f) dan still "Sampul" (1080x1350)
```

Produk lain (kopi botol, kecap, madu, minyak): ganti `LabelSpec`, warna isi (`getSauceTexture`), dan bila perlu
profil `rOuter`; bahan diganti dengan geometri lathe sendiri di `kit/geometry.ts`.
