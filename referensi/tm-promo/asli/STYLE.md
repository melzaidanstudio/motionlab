# Promo Kilat: rujukan gaya

## 1. Ciri gaya
Energi etalase toko saat obral: label harga kertas yang meledak masuk dan bergoyang di talinya, harga lama dicoret spidol, harga baru disapu stabilo, stiker yang ditempel keras, rolling door yang turun saat batas waktu, konfeti dan pita serpentin. Semua bergaris luar tinta tebal dengan bayangan cetak geser (tanpa blur) di atas latar merah muda bersinar sunburst. Bedanya dengan gaya lain: benda-benda ritel fisik (label, stiker, voucher, pintu toko) yang bertingkah, bukan kotak UI, bukan foto produk 3D, bukan grafik data.

## 2. Palet dan tipografi
Semua di `kit/tokens.ts`. Ganti di sana untuk toko lain.

| Token | Hex | Pakai untuk |
|---|---|---|
| field | #FF3D7F | latar utama |
| fieldDeep | #E5236A | sinar sunburst |
| shadow | #9E0F45 | bayangan cetak kartu, label, stiker |
| acid | #D2FF3C | HANYA harga baru, stiker diskon, tombol, angka hitung mundur |
| paper | #FFF3E4 | label harga, kartu produk, voucher |
| ink | #1A1220 | garis luar, teks, pita berjalan |
| pop / sun | #7A5CFF / #FF8A3D | warna kain produk dan konfeti |
| steel | #2B2631 | rolling door, keping flip |

Font (Google Fonts, OFL):
- `FONT.display` Dela Gothic One: harga, persen, judul slam, kode voucher. Selalu bergaris luar tinta + bayangan geser saat dipakai di atas latar.
- `FONT.label` Space Grotesk 500/700: label kapital berspasi ("HARGA NORMAL"), nama produk, keterangan.
- `FONT.hand` Permanent Marker: catatan tangan ("hemat Rp94.500!", "cuma sampai", "?!").

Rupiah selalu lewat `rp()` dari `kit/format.ts`: `Rp129.500` (titik ribuan, tanpa spasi).

## 3. "Tokoh" = produk dan benda ritel
Gaya ini tanpa manusia; yang beraksi adalah produk dan benda toko. Tiap benda harus bergerak di setiap frame:
- Pakaian (`Shirt`, `Dress`) tergantung di hanger dan diayun `pendulum()` saat kartunya bergeser; rok ikut melambai (`skirtSwing`).
- Sepatu (`Sneakers`) memantul (`hop`) saat kartunya mendarat; kartu sepatu memakai `rod={false}`.
- `PriceTag` diayun dengan `pendulum(... kick)` sejak muncul; tali tergambar dari lubang kartu ke lubang label.
- Stiker burst berputar pelan (`spin`). Tombol CTA berdenyut sampai ditekan.
Foto produk nyata: isi `photo` (path di `public/`) pada `ProductCard`. Foto tampil sebagai cetakan bertepi putih dengan dua selotip acid, miring sedikit (`photoTilt` dari ayunan kartu) dan melayang naik-turun (`photoFloat`), bayangan lembut ikut tinggi melayangnya. Foto yang bagus: satu produk, latar polos terang, tanpa logo/teks, tanpa wajah, 4:5 atau persegi, lebar >= 1000 px. Area foto di kartu standar hampir persegi (450x434), jadi atur `photoPosition` supaya produk tidak terpotong, `photoZoom` (1.1-1.3) bila produk kecil, dan `photoFit: "contain"` + `photoBg` (warna dinding foto) untuk foto yang sangat tinggi seperti gaun panjang. Foto contoh tidak ikut dijual (lisensi stok melarang distribusi ulang); tanpa foto kartu memakai ilustrasi.
Produk baru tanpa foto: salin fungsi di `kit/Clothes.tsx` (viewBox 400x500, pivot hanger di (200,14)), ganti path badan, tambah 2-3 detail khas (kancing, saku, motif, tali). Satu garis luar `STROKE`, bayangan lipatan ink 10%.

## 4. Tempat
Bukan ruang, tapi "etalase": latar `Backdrop` (sunburst berputar pelan dari titik fokus) dengan dua `Ticker` miring di atas dan bawah (zona yang tertutup UI aplikasi, jadi aman untuk dekorasi). Untuk adegan "toko tutup" pakai `Shutter` (rolling door) sebagai latar gelap; isi tercat di pintu dan ikut turun.

## 5. Cahaya dan suasana
- Ramai/obral: latar merah muda, `pulse` pada `Backdrop` menerangi tengah sesaat saat slam atau tombol ditekan.
- Mendesak/malam: rolling door baja gelap, angka flip warna acid, teks cream. Ini satu-satunya adegan gelap; perubahan terang-gelap itu sendiri jadi rehook.
- Merayakan: konfeti kertas + pita serpentin, hanya dua kali (hook dan penutup).

## 6. Kamera, transisi, caption
- Kamera diam. Energi datang dari benda: pop dengan overshoot (`pop`), slap (`slap`), getar layar 10 frame (`shake`) hanya saat hantaman besar.
- Transisi antar-produk: kartu berjalan seperti di rel (masuk dari kanan, keluar ke kiri, saling tumpang 8-16 frame). Ke hitung mundur: rolling door turun dengan pantulan. Kembali: pintu naik. Tidak ada potong keras.
- Teks di layar = caption. Teks penting di y 300-1500. Ukuran minimum: label 26 px, kalimat 44 px, harga 60 px ke atas. Cek di lebar 360 px.
- Jadwal satu produk (frame relatif): 0 kartu masuk, 16 label meledak, 30 coretan, 42 harga baru, 40-46 "hemat", 44 stiker -50%, 60 stiker stok.

## 7. Kesalahan yang sering terjadi
- Harga lama tidak terbaca karena coretan terlalu tebal: `HandSlash` satu sapuan 8 px, harga lama tetap kelihatan.
- Angka meluap dari label/voucher: pakai `fitSize()`; nama produk maks ~20 huruf.
- Ayunan berlebihan (baju terbalik): `pendulum` sudah dibatasi lunak (`limit` 14 derajat); jangan naikkan `gain`.
- Konfeti menutupi tombol atau logo: konfeti penutup digambar DI BELAKANG tombol, logo di atas kartu kertas.
- Teks slam dan "?!" bertabrakan: hitung lebar `displayWidth()` sebelum menaruh elemen di sampingnya.
- Lebih dari 3 still sekaligus bisa menghasilkan frame putih; render berurutan dan ulang yang putih.
- Foto dengan latar ramai atau produk kecil di tengah bingkai: potong dulu ke 4:5 dengan produk memenuhi ~80% tinggi.
- Warna acid dipakai untuk dekorasi: jangan. Acid = "ini yang harus dilihat".
- Jangan meniru tata letak atau warna marketplace nyata; tombol dan voucher di sini buatan sendiri.

## 8. Peta file
```
kit/tokens.ts       BRAND, C (palet), FONT, STROKE, printShadow  <- re-skin di sini
kit/format.ts       rp(), ribuan(), rbSingkat(), jam()
kit/motion.ts       pop, glide, slap, shake, pendulum, ramp, hash
kit/Backdrop.tsx    Backdrop (sunburst), Ticker (pita berjalan)
kit/Clothes.tsx     Shirt, Dress, Sneakers (+ Hanger)
kit/ProductCard.tsx kartu lookbook, rel gantungan, pita nama, lubang tali; ProductPhoto (foto nyata, prop photo)
kit/PriceTag.tsx    PriceTag, HandSlash, displayWidth, fitSize
kit/Sticker.tsx     Sticker: burst | scallop | circle | label
kit/Countdown.tsx   Countdown (HH:MM:SS), FlipDigit
kit/Shutter.tsx     rolling door
kit/VoucherCode.tsx tiket voucher, kode dicap, tombol SALIN
kit/CTAButton.tsx   CTAButton, HandCursor
kit/Confetti.tsx    konfeti + pita serpentin deterministik
kit/Type.tsx        SlamText, MarkerNote, StoreLogo, WardrobeIcon
stories/flashsale.tsx  contoh: jadwal T, data PRODUCTS, susunan adegan
entry.tsx           "Contoh" 1080x1920 30 fps, "Sampul" 1080x1350
```
