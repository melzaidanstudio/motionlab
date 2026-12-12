# Flanel Jahit — rujukan gaya

## 1. Ciri gaya

Semua benda adalah kerajinan kain flanel 3D: bentuk menggembung seperti boneka isi dakron (sedikit benjol, tidak
pernah bersudut tajam), permukaan berserat halus dengan kilau lembut di sudut miring, dan jahitan benang yang kelihatan
di setiap tepi (jelujur, feston, silang, kancing). Wajah dan tulisan dibordir, latar adalah taplak gingham berquilting,
dan gerak dibuat on twos (12 gambar per detik) dengan getar kecil seperti stop-motion. Bedanya dengan gaya lain:
bukan sisi datar (low-poly), bukan kayu keras mengilap (mainan kayu), bukan tokoh 2D di ruang 3D; yang dijual adalah
rasa **lembut, bisa diremas, dijahit tangan**.

## 2. Palet dan tipografi

Semua di `PAL` (`kit/Kitchen.tsx`).

| Peran | Hex |
|---|---|
| Taplak krem / mint gingham | `#fbf1dc` / `#8fcdbb` (garis `#5fae9a`) |
| Koral (mangkuk, tirai, lengan baju) | `#ef7f6c`, `#e05a4f`, gelap `#d45a4a` |
| Talenan | `#c98f5a` |
| Arang (wajan, sutil) | `#454a57` |
| Piring | `#fff6e4`, jelujur biru `#3f5a8a` |
| Pisang / daging / adonan | `#f6cf3a` / `#f7ecc4` / `#f4dfa6` |
| Keemasan goreng | `#e3a33a` -> `#c9772a` |
| Minyak | `#d98a14` (+ kilau bordir `#fff6dc`) |
| Kulit tangan / benang krem / tinta bordir | `#eab48c` / `#fff6e6` / `#3a2420` |

Font Google (OFL): **Baloo 2** 800 untuk judul (diisi pola satin-stitch miring lewat `stitchText()`), **Patrick Hand**
untuk baris kecil. Ukuran judul 70-84 px, sub 46 px, label 50 px.

## 3. Tokoh

- Tokoh utama bisa benda (contoh: potongan pisang) dengan **wajah bordir** `Face`: mata simpul Prancis (bola hitam
  kecil + kilau), mulut dan alis berupa jalur `Embroider`, pipi flanel merah jambu. Ekspresi: `calm`, `happy`,
  `surprised`, `worried`, `bliss` (mata tertutup), `hot` (mata > <, mulut o, keringat), `wink`. Ganti ekspresi
  sesuai kejadian (takut saat pisau datang, kepanasan di minyak, bangga saat matang).
- Juru masak tampil sebagai **dua lengan** `Arm`: sarung tangan (mitten) menggembung dengan jahitan tepi + 3 garis jari
  bordir + jempol, manset krem berjelujur, lengan baju kerucut ke bahu yang selalu **di luar frame bawah**
  (bahu = target kamera + [±3.1, 5.6, 6.4]). Maksimal satu lengan kiri dan satu kanan per shot.
- Memegang benda: hitung pergelangan dari titik pegang dengan `wristFor(titik, yaw, pitch, FINGERTIP | PALM_GRIP, roll)`.
  Ujung jari (`FINGERTIP`) untuk menjepit ujung benda, telapak (`PALM_GRIP`) untuk gagang. Saat benda dimiringkan
  (sendok dituang, gelas ditumpah), putar tangan dengan `roll`/`pitch` yang sama.

## 4. Tempat

- Dalam ruangan: meja panjang bertaplak `TableCloth` (gingham + lembah quilting wajik), stasiun kerja berjarak 8 satuan
  di sumbu x (talenan, mangkuk, wajan, piring). Properti latar (toples berkancing, botol, karung tepung, tandan pisang)
  ~2.4 satuan di belakang benda utama sehingga muncul di belakang caption.
- Luar ruangan (cerita baru): ganti taplak dengan kain rumput hijau berquilting (salin `makeGingham`, warna hijau,
  pola jahitan lurus), awan = `Steam` versi besar, matahari = `Button` kuning besar.
- Membuat benda baru: `latheGeo(profil)` untuk benda bulat (mangkuk, gelas), `puffyGeo(shape)` untuk lembaran
  menggembung (talenan, daun, tisu), lalu tambahkan `RunningStitch` di bibir/tepi dan `Fuzz` di siluet.

## 5. Cahaya dan suasana

`Stage` memakai satu matahari studio hangat dari kiri-belakang (bayangan lembut PCF radius 7) + lampu isi biru dari
kanan-depan + hemisfer krem. Rig `DAY` (`warm 0.5`). Malam: `warm 0.1, key 1.2, fill 0.6, bg "#2b2f45"` dan beri
benda sumber cahaya `emissive` (lidah api, lampu). Hangat: `warm 0.9`. Seram: taplak ungu tua, key rendah dari samping.
Api dan minyak boleh sedikit `emissive`; flanel lain tidak.

## 6. Kamera, transisi, caption

- Kamera meja hampir dari atas (el 1.05-1.14 rad, fov 28, jarak 9-11.6), target ~0.5 satuan di belakang benda utama
  supaya benda jatuh di y ~1100-1400 dan caption di y 300-560 tidak menutupinya. Dorong/geser kecil ber-easing tiap
  beat; geser panjang hanya untuk mengikuti benda (langkah 5).
- Semua gerak memakai `twos(frame)`; benda yang dipegang diberi `jit3(seed, f, 0.008)`; kamera bergetar 0.012.
- Transisi antar tempat = `FeltWipe`: lembar flanel bergerigi (gunting zigzag) dengan jelujur, menutup penuh di frame
  potong. Ganti warna tiap kali (koral, mint, mustard). Tidak ada potong keras.
- Caption = `CaptionPatch` (tambalan flanel krem, tepi jelujur, lencana angka `StepBadge` berjahit feston), label bahan
  = `Tag` (label flanel tergantung tali benang dan peniti), kata bunyi = `SoundWord`.

## 7. Kesalahan umum

| Gejala | Perbaikan |
|---|---|
| Benda tampak "dalamnya" (pucat, berlubang) | Urutan segitiga terbalik; ikuti urutan di `bananaGeo`. |
| Daging pisang menembus lapisan adonan | Sembunyikan daging saat `coat > 0.5` (sudah di `Piece`). |
| Uap menutupi makanan dari kamera atas | Uap "naik" menjauh ke -z (`Steam`), bukan hanya ke +y. |
| Bagian bawah layar kosong / benda terlalu bawah | Atur offset target kamera (~-0.5 dari benda), bukan zoom (lebar frame vertikal sempit). |
| Label keluar layar | Tempatkan lewat `toScreen(cam, titik)` dan cek still; `dir` -1 untuk label di sisi kanan layar. |
| Minyak terlihat seperti adonan | Minyak lebih tua (`#d98a14`), clearcoat, dan garis kilau bordir. |
| Tangan dobel / lengan tidak keluar frame | Satu `Arm` per sisi per frame; bahu jauh di bawah-samping kamera. |
| Frame putih saat render still | Lebih dari ~3 proses render sekaligus; render berurutan dan ulangi. |

## 8. Peta file

| File | Isi yang dipakai ulang |
|---|---|
| `kit/motion.ts` | `twos`, `kf`, `kf3`, `ramp`, `jit`, `jit3`, `popIn`, `bump` |
| `kit/felt.ts` | `felt(color)` material flanel, `thread`, `lumpify`, `fibreTexture` |
| `kit/Stitch.tsx` | `RunningStitch`, `BlanketStitch`, `CrossStitch`, `Embroider`, `Fuzz`, `Button`, `ringPath`, `roundRectPath` |
| `kit/Kitchen.tsx` | `PAL`, `TableCloth`, `Board`, `Bowl`, `Wok`, `Plate`, `BananaLeaf`, `Napkin`, `Knife`, `Whisk`, `Spatula`, `Cup`, `Spoon`, `Jar`, `Bottle`, `FlourSack`, `BananaBunch`, `latheGeo`, `puffyGeo` |
| `kit/Food.tsx` | `Banana` (kulit bisa dikupas, dipotong), `Piece` (adonan, goreng), `Face`, `FlourMound`, `Batter`, `Falling`, `Stream`, `Bubbles`, `Steam` |
| `kit/Hand.tsx` | `Arm`, `wristFor`, `handPoint`, `FINGERTIP`, `PALM_GRIP` |
| `kit/Stage.tsx` | `Stage` (kanvas + lampu + kamera), `camAt`, `toScreen`, rig `DAY` |
| `kit/Overlay.tsx` | `CaptionPatch`, `StepBadge`, `Tag`, `SoundWord`, `FeltWipe`, `Vignette`, `stitchText` |
| `stories/pisangGoreng.tsx` | cerita contoh: pola stasiun, kamera per beat, lengan per beat |
