# Gaya: Piksel 16-bit (`piksel`)

## 1. Ciri gaya

Seluruh gambar benar-benar pixel art: digambar ke buffer **nomor warna** 180x320 lalu diperbesar 6x
tanpa penghalusan ke 1080x1920, jadi setiap piksel adalah kotak tajam 6x6. Cahaya dibuat dengan
**menukar palet** (palette swap) dan **kolam cahaya ber-dither Bayer 4x4**; tokoh bergerak 6-10 fps
seperti sprite game; teks memakai huruf bitmap buatan sendiri di kotak dialog RPG yang mengetik huruf
demi huruf. Bedanya dari gaya lain: tidak ada 3D, tidak ada garis vektor halus, tidak ada blur, tidak
ada transparansi. Semua efek (cahaya, transisi, pantulan, suara) dibuat dari pola piksel.

## 2. Palet dan tipografi

Palet dibuat dengan `definePalette()` (`kit/palette.ts`). Indeks 0 = `NONE` (tembus), 1 = `OUT`
(garis tepi). Tiap warna punya tiga versi untuk tingkat cahaya t = 0 / 0.5 / 1: tulis tiga hex, atau
satu hex saja (versi gelap dan terang diturunkan otomatis). `Palette.at(t, bright)` dibulatkan ke
10 anak tangga cahaya dan 4 anak tangga kecerahan, seperti "palette fade" konsol.

Palet kit (`kit/warna.ts`, versi normal):

| Peran | Hex | Peran | Hex |
|---|---|---|---|
| OUT garis tepi | `#120c1c` | RK0-4 batu gua | `#1a1424 #2c2034 #463244 #684a56 #906a68` |
| SN0-2 pasir | `#352628 #583e34 #85603e` | FR0-3 api | `#c8382a #f28a2a #ffd65a #fff8dc` |
| JK0/1 jaket | `#b0521c #e8882e` | SC0/1 syal | `#962838 #d83c4c` |
| HT0/1 topi | `#9a7240 #d2a864` | BP0/1 ransel | `#285446 #428a6a` |
| SK0/1 kulit | `#b0684a #e49c70` | HR0/1 rambut | `#2a1620 #52302c` |
| RN0-2 simbol cyan | `#1c7c8c #34d0dc #b0fff6` | GH0/1 suara hantu | `#5a4a8a #b6a6ec` |
| DR0-2 pintu batu | `#22323a #3a5258 #5a7676` | WT0/1 air | `#141c2c #24364c` |
| UI (tetap) | `#141230 #26245a #f4c262 #fbf2da #07060f` | UI A / B | `#3cd6dc` / `#f4903a` |

Setiap ramp (gelap -> terang) didaftarkan dengan `KIT.ramp(...)` supaya `light()`/`shade()` bisa
naik-turun satu tingkat. **Menambah tempat baru**: tambah baris warna + ramp di `warna.ts`.

**Tipografi**: huruf bitmap 5x7 proporsional (`kit/font.ts`), krem dengan bayangan 1 piksel.
`text(d, s, x, y, warna, bayangan, sc)`: `sc` = pembesaran bulat (2 untuk judul). `textOutlined` untuk
teks di atas adegan (bunyi "GRUDUG!", suara "Tari..."). Tanpa font web.

## 3. Cara membangun tokoh

Tokoh tidak berupa gambar yang diperbesar, melainkan **bagian** (`part()` di `kit/pix.ts`) yang
dirasterisasi langsung pada ukurannya: topeng bentuk lalu otomatis garis tepi 1 piksel, warna terang,
bayangan tepi kanan-bawah, kilau opsional.

- Satuan `s` = piksel per satuan. Penjelajah (`kit/penjelajah.ts`) tinggi 45 satuan (chibi): `s` 2.2-2.5
  untuk shot lebar (100-110 px), 5-5.5 untuk dekat. "Mendekat" = gambar ulang dengan `s` lebih besar,
  jangan pernah scale CSS.
- Tiga tampak: `penjelajahDepan` (ekspresi penuh), `penjelajahBelakang` (ransel, `look` -1..1 menoleh
  memperlihatkan pipi), `penjelajahSamping` (siklus langkah 4 fase, lengan belakang berayun).
- Lengan IK dua ruas (`limb()` di `kit/sprite.ts`), tangan `hand()`: grip / open / point / rest.
  Benda dipegang dihitung DARI tangan: `torch(d, grip, sudut, s, frame)` menggambar gagang dari titik
  genggam lalu tangan digambar sesudahnya, di depan gagang. Api selalu naik ke atas.
- Wajah `face()`: mata open / wide / happy / squint / worried / closed (2x3 dengan kilau), alis
  tebal 2 piksel (angka atau `"worry"`), mulut line / smile / o / grin / wobble / bite.
- Animasi: `anim(f, 3..5)` membulatkan frame; napas = `dy` 0.25 satuan tiap 10 frame.
- **Lapisan sprite**: gambar tokoh ke `Pix` terpisah, terapkan cahaya ke latar saja, lalu
  `d.stamp(lapisan)`. Tokoh tetap bersih, tidak berbintik dither. `rimLight(lapisan, arah, warna)`
  memberi tepi bercahaya (cyan dari pintu, krem dari siang).

## 4. Cara membangun tempat

- **Gua** (`kit/gua.ts`): `rock()` batu bertekstur (noise 2 oktaf, strata, retakan), `stalactite()`
  dengan tetes air, `floor()` pasir + kerikil, `entrance()` mulut gua berlangit siang dan sulur,
  `caveArt()` lukisan oker, `runeDoor()` + `runeGlow()` pintu bersimbol, `tunnel()` lorong gelap
  berdebu ungu, `ledge()` langkan untuk shot dekat, `crystals()` kristal bercahaya sendiri.
- **Kamera = parallax bilangan bulat**: latar ox x1, latar depan ox x1.3-1.5.
- **20% bawah layar diisi** (y 256-320 dalam): siluet batu/stalakmit gelap (`dark = true`), kristal
  berwarna, genangan (`puddle`) dengan pantulan cahaya. Bagian itu tertutup UI ponsel, jadi jangan
  menaruh aksi atau teks penting di sana, tapi jangan dibiarkan kosong.
- Pola untuk tempat lain (hutan, kota): sama seperti `gua.ts`: fungsi isi area bertekstur + benda
  `part()` + latar depan siluet. Luar ruangan pakai langit 4 pita ber-dither (lihat `pilot/props.ts`).

## 5. Cahaya dan suasana

- **Palette swap**: `lightAt(f)` per cerita memilih t (0 gelap, 0.5 normal, 1 terang). Guncangan =
  t berkedip 0.4/0.5 tiap 4 frame. Pagi/siang = t naik pelan.
- **Obor**: `torchLight(d, [api], r, kedip)`: dua tingkat terang di dekat api, tiga tingkat gelap
  ber-dither makin jauh. Gua terasa gelap tapi tokoh tetap terbaca.
- **Cahaya berwarna**: `d.tint()` / `runeGlow()` menimpa batu dengan warna simbol secara ber-dither.
  Benda yang bercahaya sendiri (pintu, kristal, kilau) digambar **sesudah** cahaya supaya tajam.
- Hangat: api, krem. Misterius: cyan + ungu. Seram: t rendah, `torchLight` r kecil, `dark` 1.

## 6. Kamera, transisi, caption

- Kamera geser bilangan bulat, 3-12 piksel per shot ber-easing, `shake()` untuk guncangan.
  Tanpa zoom, rotasi, sub-piksel.
- Transisi (`kit/transitions.ts`, `composeShots`), tidak ada transparansi:
  - `iris` lingkaran menutup ke tokoh lalu membuka di shot baru (16-18 frame).
  - `wipe` sapuan bertepi dither. Pakai saat tokoh di shot lama keluar bingkai searah sapuan.
  - `fade` ke hitam lewat palet (4 anak tangga).
  - `dissolve` larut Bayer: HANYA bila tokoh tidak ada di kedua shot.
- Caption = `dialogBox()` (`kit/dialog.ts`): x 6-174, y 214-250 dalam (layar 1284-1500), maks 2 baris,
  ikon tab (`ICON_TORCH`, `ICON_CUP`), mengetik 30 huruf/detik, panah berkedip. Tokoh di atas y 210.
- Bunyi ditulis (video tanpa suara): teks bergetar 2x bertepi gelap, mis. "GRUDUG!", "ting!", "?!".
- Gelembung `bang` (!), `ask` (?), `sweat`, `sparkle`, `ghostVoice` (huruf bergelombang).
- **Kartu vote** (`kit/votecard.ts`, bagian kit yang dipakai ulang):
  `dimBehind(d, k)` lalu `voteCard(d, f, { from, ui, a, b, title })`. Judul "Pilih mana?" huruf 2x jatuh
  memantul, panel A (kiri, cyan) dan B (kanan, oranye) geser masuk, tiap panel: lencana huruf besar,
  ikon 44x40 (fungsi gambar sendiri), label 2 baris, tombol "pilih A/B", kursor tangan berpindah tiap
  22 frame. Pelat gelap di belakang panel. Tata letak y 52-200 dalam (layar 312-1200). Tampilkan di
  atas shot terakhir (tanpa transisi) dan tahan minimal 60 frame sesudah masuk (contoh: 136 frame).
  Dialog di bawahnya: ajakan "Tulis A atau B di komentar!".

## 7. Kesalahan yang sering terjadi

- **Tokoh dobel saat transisi**: larut atau sapuan antara dua shot yang sama-sama memuat tokoh di
  tempat mirip. Pakai iris/fade, atau buat tokoh keluar bingkai sebelum sapuan mencapainya, atau
  munculkan kartu di atas shot yang sama.
- **Detail tipis tak terbaca di ponsel**: garis 1 piksel = 6 px layar, hilang di layar 360 px. Detail
  penting (api, simbol, alis, bara, tetes, pantulan, teks bunyi) minimal 2 piksel. Cek still 360 px.
- **Pantulan jadi noda**: jangan mencerminkan piksel adegan; pakai garis putus pantulan cahaya.
- **Tokoh berbintik**: cahaya obor diterapkan ke tokoh. Pakai lapisan sprite.
- **Bawah layar kosong**: isi dengan siluet, kristal, genangan.
- **Celah hitam**: setiap shot harus mengisi seluruh 180x320 (indeks 0 = hitam).
- **Pintu/kilau pudar**: benda bercahaya sendiri digambar ulang sesudah cahaya.
- **Tangan lepas dari benda**: jarak bahu-tangan > 2 x 6.2 x s. Dekatkan benda.
- Render still paralel bisa memberi frame putih: render berurutan, cek ukuran file, ulangi.

## 8. Peta file

| File | Isi | Dipakai ulang? |
|---|---|---|
| `kit/palette.ts` | `definePalette`, palette swap, ramp | ya |
| `kit/warna.ts` | palet kit + `KIT_UI` | ya, tambah warna tempat baru |
| `kit/pix.ts` | buffer, primitif, `part`, `light`/`shade`/`tint`, `bay`, IK `elbow` | ya |
| `kit/font.ts` | huruf bitmap, `text`, `textOutlined`, `measure`, `wrap` (skala bulat) | ya |
| `kit/sprite.ts` | `anim`, `limb`, `hand`, `face` | ya |
| `kit/penjelajah.ts` | tokoh penjelajah 3 tampak + `torch` | ya, pola untuk tokoh baru |
| `kit/gua.ts` | batu, stalaktit, lantai, mulut gua, pintu simbol, lorong, kristal, langkan | ya |
| `kit/fx.ts` | `shake`, `rubble`, `sparkle`, `bang`, `ask`, `sweat`, `torchLight`, `rimLight`, `ghostVoice`, `puddle` | ya |
| `kit/transitions.ts` | `composeShots`: iris, wipe, fade, dissolve | ya |
| `kit/dialog.ts` | kotak dialog RPG + ikon | ya |
| `kit/votecard.ts` | kartu vote A/B + `dimBehind` | ya |
| `kit/canvas.tsx` | `PixelFrame`: buffer + palet -> kanvas 6x | ya |
| `stories/gua.tsx` | cerita contoh "Dua Jalan di Gua" (18 dtk) | contoh pola cerita |
| `pilot/` | film uji lama (warung, Bu Sari, kucing): pola tokoh berkerudung, hewan, luar ruangan | rujukan |
| `entry.tsx` | `Contoh`, `Sampul`, `Gaya`, `SampulGaya` | ya |

Cerita baru: salin `stories/gua.tsx`, tulis satu fungsi `drawXxx(d, f)` per shot, isi `SHOTS`
(dengan transisi masuk), `CAPTIONS`, `lightAt`, lalu daftarkan di `entry.tsx`.
