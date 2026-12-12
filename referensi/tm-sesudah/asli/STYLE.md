# Sebelum–Sesudah: rujukan gaya

## 1. Ciri gaya
Ilustrasi semi-flat yang hangat dan detail (kamar, sepatu, sofa) digambar dengan kode, dengan bayangan lembut, cahaya jendela, dan butir kertas tipis, lalu DIBANDINGKAN: garis geser yang diseret tangan, sapuan diagonal berbusa, layar terbelah, atau barang yang bergerak sendiri ke tempatnya. Keadaan "sebelum" selalu kusam (cahaya abu, debu melayang, barang miring), "sesudah" selalu hangat (sinar matahari, warna jenuh, kilau). Bedanya dengan gaya lain: ceritanya adalah PERUBAHAN satu tempat yang sama, dan alat bandingnya (slider, wipe, split) adalah bintang utamanya, bukan karakter, grafik, atau produk yang berputar.

## 2. Palet dan tipografi
Semua di `kit/tokens.ts`. Ganti di sana untuk usaha lain.

| Token | Hex | Pakai untuk |
|---|---|---|
| paper / paperDeep | #FFF3E3 / #F7E2C8 | latar video, titik pola |
| ink / inkSoft | #2E2A3B / #6A6275 | teks, garis chip, tagline |
| before / beforeDeep | #8C8A93 / #5E5C66 | HANYA chip SEBELUM |
| fresh / freshDeep / freshLight | #2BC4A0 / #14937A / #C9F3E6 | SESUDAH, tombol, lengan petugas, busa tepi, langkah aktif |
| sun / sunDeep | #FFD45C / #F2A93B | stabilo kata kunci, chip waktu, cahaya, kilau |
| coral | #F2785C | aksen (tumit sepatu, bantal, ikon kalender) |
| skin / skinShade | #F2B48C / #D58D63 | tangan |
| mud / stain | #7A5A3A / #8A5A2E | lumpur, noda kopi |

Cahaya adegan dicampur dengan `mix(kusam, hangat, light)`: dinding, lantai, kain, langit. Lapisan suram = rect `#3E4A5C` multiply opasitas 0,2-0,26 x (1 - light).

Font (Google Fonts, OFL):
- `FONT.display` Fredoka 500-700: caption, harga, tombol, chip waktu.
- `FONT.label` Plus Jakarta Sans 600/800: chip SEBELUM/SESUDAH (kapital berspasi), pita langkah, tagline.
- `FONT.hand` Caveat 700: pertanyaan hook ("Ini kamar *kamu*?"), miring -3 derajat.

## 3. Tokoh: tangan petugas
Satu-satunya "tokoh" adalah tangan petugas (`kit/Hand.tsx`), selalu SATU tangan dengan lengan baju mint yang keluar frame.
- `pose="point"`: titik (x, y) = ujung telunjuk. Menyeret kenop slider, menekan tombol. `press` 0..1 memendekkan jari; tambah `TouchRipple` saat menekan.
- `pose="brush"`: sikat kayu dilihat dari atas, empat jari melingkar ke tepi jauh, ibu jari di tepi dekat. Titik = pusat sikat. Goyang kecil `sin(f*1.1)*16` = menggosok.
- `rot` menentukan dari mana lengan masuk: 0 dari bawah, -30 dari kanan bawah, +16 dari kiri bawah. Pilih sisi yang tidak menutupi teks tombol.
- Tangan masuk dengan ease-out (18-22 frame), bekerja, lalu turun keluar ease-in. Jangan biarkan tangan diam mengambang.
- Hitung: satu tangan, lima jari (telunjuk + tiga terlipat + ibu jari, atau empat jari + ibu jari).

## 4. Tempat (adegan)
Setiap adegan memenuhi kontrak `Scene` (`kit/scene.ts`): dua lapisan `before` dan `after` berukuran sama (960x1000). Cara paling enak: tulis satu komponen `MorphProps` dengan `t` 0..1 lalu `sceneFromMorph(Comp, w, h)`.
- Dinding 0-620, lantai 620-1000 (kayu dengan baris makin tinggi ke depan, atau karpet). Satu sumber cahaya (jendela/lampu) yang menyala saat `light` naik.
- Barang yang dirapikan = daftar `Item { messy: Pose, neat: Pose, draw }`. `tidyProgress` memberi giliran, `tidyTransform` melompatkannya dalam busur dan "mendarat". Barang yang dibuang: pose neat dengan `o: 0, s: 0.2`.
- Kain (selimut, gorden, selimut sofa) = daftar titik yang sama jumlahnya untuk kusut dan rapi, `morphPts` + `smoothClosed`. Lipatan kusut digambar terpisah dan memudar.
- Kotoran: `blobPts` + `smoothClosed` (lumpur, noda), klip ke siluet benda supaya tidak keluar garis.
- Detail yang membuat hangat: pola kain (`pattern`), bayangan lembut `feGaussianBlur` di bawah perabot, pantulan cahaya jendela di dinding, tanaman layu vs segar.
- WAJIB `useUid()` untuk semua id gradien/filter/pattern: SEBELUM dan SESUDAH tampil bersamaan, id kembar membuat warna salah ambil.

## 5. Cahaya dan suasana
- Sebelum: abu kebiruan, debu melayang (`dustSpecks`), tanaman layu, bingkai miring, lampu mati.
- Sesudah: sinar matahari dari jendela (poligon kuning blur), lampu menyala, warna jenuh, `SparkleBurst`.
- Untuk salon/barbershop: "sebelum" rambut kusut dan lampu redup, "sesudah" lampu cermin menyala. Untuk cuci mobil: debu dan cipratan lumpur vs kilap garis putih.

## 6. Kamera, transisi, caption
- Kamera: hanya `Card zoom` 1,00-1,05 ber-easing di tiap beat. Tidak ada orbit.
- Alat banding (pilih yang cocok per beat, jangan satu alat untuk semua):
  - `Slider` (garis tegak atau miring `tilt`), kenop diseret tangan, lalu menjepret ke tengah (`snap`). Paling kuat untuk hook.
  - `SplitWipe mode="wipe"`: sapuan diagonal 18-25 derajat dengan busa di tepi; sikat mengikuti `wipeLine()`.
  - `SplitWipe mode="split"`: dua panel (atas/bawah) dengan titik fokus; untuk ringkasan di penutup.
  - Varian transformasi: animasikan `t` adegan langsung (busa tumbuh di atas noda, noda larut, busa pecah, barang melompat ke tempatnya).
- Transisi antar-beat: `WipeReveal` (sapuan busa miring seluruh layar, 24 frame). Tanpa potong keras.
- Caption di y 300-430, satu kalimat pendek, kata kunci di antara `*bintang*` disapu stabilo. Hook memakai `kind="hand"`.
- Chip: SEBELUM kiri atas, SESUDAH kanan atas (slider) atau di tempat SEBELUM tadi (transformasi). `TimerChip` kanan bawah kartu. `StepBar` di y 1530 menunjukkan bagian yang sedang tampil.

## 7. Kesalahan umum
- Gradien "sesudah" ikut warna "sebelum": lupa `useUid`.
- Tangan menutupi tulisan tombol: pindahkan titik tekan ke ikon dan masukkan lengan dari sisi yang kosong.
- Sikat tertinggal di luar kartu saat garis wipe masih di luar: klamp x sikat (`Math.max(190, ...)`).
- Panel split menyisakan putih: untuk `axis="y"` zoom minimal 1 dan `fx = w/2`.
- Noda tertutup barang lain (selimut, bantal): cek posisi noda terhadap pose berantakan semua barang.
- `interpolate` dengan rentang turun (0,9 -> 0,5) error: pakai `1 - ramp(...)`.
- Adegan "sebelum" terlalu gelap sampai tidak terbaca: lapisan suram maksimal 0,26.
- Bagian bawah layar kosong: `StepBar` atau logo kecil di y 1530-1650, bukan teks penting.

## 8. Peta file
| File | Isi |
|---|---|
| `kit/tokens.ts` | BRAND, palet `C`, `FONT`, `LAYOUT` (kartu 960x1000 di y 440) |
| `kit/motion.ts` | `ramp`, `pop`, `snap`, `keys`, `wobble`, `rightOfLine`/`leftOfLine`/`lineXAt` (garis potong) |
| `kit/draw.ts` | `mix`, `morphPts`, `smoothClosed`, `blobPts`, `useUid` |
| `kit/scene.ts` | kontrak `Scene`, `sceneFromMorph`, TidyMotion (`tidyProgress`, `tidyTransform`, `tidyOpacity`), `dustSpecks` |
| `kit/Slider.tsx` | `Slider`, `sliderKnob` |
| `kit/SplitWipe.tsx` | `SplitWipe` (wipe/split), `wipeLine` |
| `kit/LabelChip.tsx` | `LabelChip`, `TimerChip`, `PriceChip`, `CTAButton` |
| `kit/Sparkle.tsx`, `kit/Foam.tsx` | `Sparkle`, `SparkleBurst`, `Bubble`, `Foam`, `FoamEdge` |
| `kit/Hand.tsx` | `Hand` (point/brush), `TouchRipple` |
| `kit/Stage.tsx` | `Backdrop`, `Card`, `Caption`, `Logo`, `WipeReveal`, `StepBar` |
| `kit/scenes/` | `Bedroom`, `Sneakers` (+`Sneaker`), `Sofa` (+`sofaPt`, `SOFA_PHASE`) |
| `stories/rapikilat.tsx` | contoh 18 detik: kamar (slider), sepatu (wipe), sofa (transformasi), penutup (split + harga + tombol) |
