# Gaya Neon Retro 80-an

## 1. Ciri gaya

Kota malam yang seluruhnya digambar dengan tabung neon: garis warna tajam dengan inti hampir putih,
dibungkus pendar tiga lapis (dekat, sedang, jauh). Di bawahnya ada lantai grid perspektif di atas aspal basah
yang memantulkan papan nama, langit gradasi indigo ke magenta, hujan tipis, lalu seluruh frame dilewatkan
"layar CRT" (aberasi kromatik, garis scan, butir, vinyet). Bedanya dari gaya lain: tidak ada tekstur kertas,
tidak ada bidang warna terang; isian SELALU gelap, cahaya hanya dari garis. Tokoh adalah sosok bertepi neon
dengan wajah yang tetap terbaca, bukan siluet kosong.

## 2. Palet dan tipografi

Semua di `kit/palette.ts` (`C`).

| Peran | Hex |
|---|---|
| Langit atas / tengah / cakrawala | `#0d0730` / `#2a0c5e` / `#b3147a`, pendar `#ff4fa3` |
| Isian gelap | `#07041a`, `#120b33`, `#1d1248`, kaca mati `#2a1840` |
| Tabung | cyan `#29f0ff`, magenta `#ff2bd6`, pink `#ff5fa8`, ungu `#8f5bff`, amber `#ffab3d`, kuning `#ffe14f`, merah `#ff3150`, mint `#45ffbf` |
| Kertas / kardus | `#e9ddf2`, `#3d2531` |

Tipografi (Google Fonts, OFL): **Tilt Neon** untuk papan nama dan kartu judul (bentuk tabung),
**Share Tech Mono** untuk caption (terminal / pesan masuk). Jangan pakai font lain untuk caption.

## 3. Tokoh

- Satuan lokal: kaki di (0,0), tinggi ~1000. Taruh dengan `translate(x y) scale(s)`.
- Isian gelap (`#21164c`) + tepi tabung satu warna khas per tokoh (Raka cyan, pengintai merah).
- Rangka (`kit/rig.tsx`): badan berbahu (tudung bahu bulat, ketiak, pinggang), lengan dua ruas `Segmen`
  (meruncing, tepi neon berpendar, sambungan siku terlihat), kaki dua ruas dengan lutut (`Kaki`), tangan
  `Tangan` lima jari dengan mode `buka` (jari renggang), `telapak`, `pegang` (empat jari melingkar di tepi
  benda, ibu jari di baliknya), `genggam` (kepalan untuk setang dan gagang payung).
- Lengan tampak depan memakai pemecah `lengan()`: siku MENGGANTUNG di sisi badan dulu; lengan atas baru
  diputar keluar kalau tangan terlalu jauh. Tangan dekat siku = lengan bawah mengarah ke kamera. Jangan
  pakai IK murni untuk tampak depan: hasilnya siku terentang seperti sayap.
- Akting lewat POSE, bukan wajah saja. `KurirDepan` menerima `pose` (pinggul, condong, putar badan, angkat
  bahu, kepala menoleh/miring/maju-mundur, kotak, cara memegang, kaki). Pose siap pakai di `POSE`:
  `bawa`, `periksa` (paket diangkat, tangan atas-bawah, `box.balik` memutar kotak sampai muka belakang yang
  polos), `angkatBahu` (paket dikepit di pinggang, tangan kanan terbuka "kosong?"), `dengar` (menunduk ke
  paket), `sentak` (paket ditarik ke dada, bahu naik, kepala berpaling), `tolehBahu` (badan berputar,
  kepala menoleh 3/4 lewat bahu), `mundur` (paket dijauhkan, satu kaki mundur, badan condong ke belakang).
  Peralihan: `mixPose(a, b, ramp(f, a0, a1))`; bisa dirangkai (`mixPose(mixPose(a,b,t1), c, t2)`).
  Satu shot = minimal satu perubahan pose. Mundur dari kamera: kecilkan skala tokoh sambil kotak membesar.
- Kepala menoleh (`head.turn` -1..1) = tampak 3/4: wajah bergeser, mata sisi jauh menyempit, hidung menunjuk
  arah hadap, telinga sisi jauh hilang. Saat bahu naik, kepala TIDAK ikut naik (leher memendek).
- Wajah: gradasi kulit `url(#g-skin)`. Mata putih + pupil + kilau, pupil mengecil saat takut/kaget.
  Ekspresi: `tenang`, `heran`, `curiga` (mata menyipit), `kaget`, `takut` (gigi terkatup).
- Tangan memegang: digambar SESUDAH benda. Pegangan `sisi` memegang sudut ATAS kotak supaya jari tidak
  menutup label. Hitung jari: lima per tangan (empat + ibu jari, atau empat bila ibu jari di balik benda).
- Skuter (`KurirMotor`): skuter tampak samping, pengendara tampak 3/4: dada dan papan nama terlihat, dua
  mata (yang jauh lebih sempit), dua lengan ke dua ujung setang, kaki jauh lebih gelap di belakang kaki dekat.
- Pengintai: `angkat` = tangan naik ke pinggir topi dan mengangkatnya (bayangan topi menipis, mata merah
  terlihat), `senyum` 0..1 melebar pelan (kelopak bawah naik, gigi tampak > 0,6, garis pipi), `tetes` =
  air menetes dari pinggir payung. Wajahnya baru terbaca di skala >= 1,3: reveal selalu dengan shot dekat.
- Hitung anggota tiap shot: satu kepala, dua lengan, dua kaki, tidak ada dobel.
- Tokoh selalu bergerak: napas, kedip, lirikan, ganti pose, gemetar (`gemetar` ikut menggoyang paket dan tangan).

## 4. Tempat

- `Kota` = set lengkap: langit, siluet kota jauh (jendela redup), deret toko neon dengan papan nama fiktif,
  aspal basah + pantulan (`Reflect`), lantai grid (`GridFloor`), percikan (`Ripples`).
- `horizon` = titik hilang; `base` = kaki gedung. Kamera di tengah jalan: `base = horizon`.
  Gedung di seberang jalan: `base` lebih rendah dari `horizon` (contoh shot pengintai: 900 / 1390).
- Kendaraan melaju: `slide` menggeser deret toko (x0,6), siluet (x0,25) dan grid (x1): paralaks benar,
  titik hilang tetap.
- Shot dekat: ganti latar dengan `Bokeh` (lampu kota di luar fokus) supaya wajah menonjol.
- Genangan di bagian bawah frame (contoh shot `Senyum`): tokoh berdiri di trotoar seberang, tepi trotoar
  (garis magenta) memotong kakinya, di bawahnya genangan berisi pantulan tokoh + papan + kota yang
  DIMAMPATKAN (`scale(1 -0.45)` di sekitar garis trotoar, filter `nb-refl`) supaya payung dan wajah ikut
  masuk, ditambah gradasi ungu, kilau garis mendatar, dan `Ripples` merah. Bagian bawah frame tidak boleh
  berupa jalan kosong.
- Dalam ruangan: pakai `NeonFacade` sebagai dinding (isian gelap, tepi tabung), `NeonSign` sebagai papan
  di dinding, lantai `GridFloor` dengan `horizon` tinggi. Tetap isian gelap.

## 5. Cahaya dan suasana

- Malam biasa: semua papan menyala, `flicker()` bawaan (aman: maks. 2 kedipan per ledakan, ledakan berjarak
  >= 48 frame, jadi tidak pernah lebih dari 3 kedipan/detik; tiap kedip adalah lembah halus, bukan potong).
- Seram/tegang: redupkan set (`dim` 0,25-0,45), satu sumber warna kuat (paket berdenyut merah/magenta)
  dan `Wash` (cahaya lembut blend screen) di wajah.
- Hangat: amber dan kuning lebih banyak, kurangi merah.
- Denyut/detak: `pulse(f, periode)` (naik 3 frame, turun pelan). Periode minimal 10 frame.

## 6. Kamera, transisi, caption

- Reveal tokoh misterius: dua shot, bukan satu shot lebar. (1) tokoh utama menoleh lewat bahu, sosok kecil
  di belakang; (2) close-up sosok itu (wajah >= 150 px lebar di frame 1080) dengan dorongan kamera pelan
  1,0 -> 1,08, aksi kecil (angkat topi) lalu senyum melebar. Shot (2) boleh tanpa caption; caption shot (1)
  sudah menjelaskan.
- Hook: benda kunci harus terbaca di detik pertama. Paket di rak skuter dibuat besar (`labelK` 1,45), tanda
  `TikMark` ukuran >= 100 dengan tepi gelap dan cincin gelombang (`ring`) dari kotak, `Wash` di belakangnya.
- Kamera: `camera(f, dur, a, b)` zoom 1,0 -> 1,05-1,10 dan geser kecil. Titik `y` kamera dipetakan ke
  TENGAH layar (960), jadi pakai y sekitar 960-1050 kalau tidak mau semuanya bergeser.
- Transisi "ganti saluran": shot baru muncul di atas shot lama selama 14 frame, aberasi melonjak sampai
  ~9 px dan pita CRT terang menyapu dari atas ke bawah. Tidak ada potong keras.
- Caption `Pesan`: kotak terminal gelap bertepi neon, kepala pesan magenta (`head`), teks diketik huruf demi
  huruf, kursor blok berkedip 1x/detik. Tepi atas di y 290-320, 1-2 baris, maks. ~26 huruf per baris di
  ukuran 58. Warna tepi mengikuti suasana (cyan biasa, merah bahaya, pink misteri).

## 7. Kesalahan yang sering terjadi

| Masalah | Perbaikan |
|---|---|
| Kepala tokoh tertutup caption | Turunkan tokoh: puncak helm harus di bawah y ~640 SESUDAH kamera. Ingat kamera memetakan `y` ke 960. |
| Garis neon hilang / terpotong | Filter pakai kotak objek; garis tunggal datar tanpa tinggi tidak berpendar. Bungkus beberapa garis dalam satu `<Glow>`. |
| Semua silau, tidak ada yang menonjol | Kurangi `Glow size="l"`; pakai `l` hanya untuk judul dan benda kunci. Set di-`dim`. |
| Kedip terasa strobo | Jangan buat kedip sendiri dengan `frame % n`; pakai `flicker()` atau `pulse()`. |
| Teks label kecil tidak terbaca di ponsel | Cek still di lebar 360 px. Label paket minimal ~35 px tinggi huruf di frame 1080. |
| Tangan melayang | Tangan harus di atas tepi benda dan ikut rotasinya (`rotP`); pakai `hold` di pose, jangan titik tangan manual. |
| Lengan seperti sayap / siku terangkat | Pakai `lengan()` (siku menggantung) untuk tampak depan; turunkan kotak; titik tangan jangan di atas tinggi bahu. |
| Tokoh kaku, pose sama tiap shot | Ganti pose per shot dari `POSE` dan campur dengan `mixPose`; tiap shot satu perubahan sikap tubuh. |
| Tangan seperti jempol "oke" | Mode `pegang` menyembunyikan ibu jari di balik benda; jangan pakai `buka` untuk memegang. |
| Ujung ruas berlekuk / bolong | `Segmen` menggambar poligon + dua lingkaran sebagai path terpisah; jangan gabung dalam satu path (arah lilitan membuat lubang). |
| Leher memanjang saat kaget | Saat `shrug` naik, kepala jangan dinaikkan; pakai `head.dy` kecil (-4..-10). |
| Pengintai kecil, ekspresi tidak terbaca | Close-up skala >= 1,3, angkat topi (`angkat`) supaya mata keluar dari bayangan, lalu `senyum`. |
| Huruf caption menimpa kursor | Lebar huruf Share Tech Mono = 0,545 x ukuran. |
| Mirip poster film / game tertentu | Jangan pakai matahari bergaris, mobil sport, atau logo kromium. Kota di sini: warung, apotek, hotel melati. |

## 8. Peta file

```
kit/palette.ts   warna C, mix(), hot()
kit/fonts.ts     NEON (Tilt Neon), MONO (Share Tech Mono)
kit/flicker.ts   flicker() kedip aman, pulse() denyut
kit/glow.tsx     NeonDefs (pasang sekali), Glow, Tube, Limb, rectD/ellD/lineD
kit/city.tsx     Sky, Skyline, NeonFacade, NeonSign, GridFloor, WetGround, Reflect, Rain, Ripples
kit/kota.tsx     Kota (set lengkap), FASAD_BAWAAN (deret toko), Bokeh
kit/props.tsx    Paket (label KEPADA/ALAMAT, LED, cahaya bocor, balik = putar 3D, labelK), TikMark (cincin)
kit/rig.tsx      rotP, ik, Segmen (ruas meruncing bertepi neon), Tangan (lima jari, 4 mode), Kaki (lutut)
kit/tokoh.tsx    Pose, POSE, resolvePose, mixPose, KurirDepan (pose), KurirMotor (3/4), Pengintai, ekspresi
kit/layar.tsx    Pesan (caption), camera(), ShotSvg (aberasi), CRT, transitionState, shotOpacity
stories/kurir-malam.tsx   cerita contoh 18 detik (7 shot) + sampul
entry.tsx        komposisi "Contoh" dan still "Sampul"
```
