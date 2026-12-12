# Kartun Datar 2D — rujukan gaya

## 1. Ciri gaya

Animasi kartun 2D modern yang bersih: tokoh bertulang (rig) dari bentuk vektor bulat, warna rata dengan
SATU lapis bayangan dan rim tipis, garis tepi ungu tua, mulut yang bergerak sesuai ucapan (viseme), kedip,
alis yang berakting, squash & stretch, ancang-ancang, dan smear frame pada gerak cepat. Latar jalan 2D
berlapis parallax, kamera pan/zoom kecil, dialog di balon kata yang muncul per kata.
Bedanya dari gaya lain: semuanya datar 2D (bukan tokoh 2D di ruang 3D bertekstur), tanpa titik raster
atau tinta cetak (bukan komik), tanpa tekstur kertas atau tepi basah (bukan cat air); yang menjual adalah
**akting tokoh** (rig, lip-sync, ekspresi), bukan tekstur.

## 2. Palet dan tipografi

Semua di `kit/palette.ts` (`C`).

| Peran | Hex |
|---|---|
| Garis tepi | `#2B2142` |
| Kulit / bayangan / rim | `#F2B98E` / `#D88E68` / `#FFE0C2` |
| Jaket ojek (fiktif) / bayangan / rim | `#2F67C8` / `#2049A0` / `#8DB8FF` |
| Strip kuning | `#FFC93C` |
| Kemeja koral / bayangan | `#F0785A` / `#C9573E` |
| Motor merah / bayangan | `#E8573C` / `#B93F2A` |
| Langit sore (3 pita) | `#9AD3E6`, `#C6E7E8`, `#FFE5B8` |
| Gedung jauh (lilac) | `#B7A6D6`, `#A08FC6` |
| Dinding rumah | `#FFD58A`, `#9ED7C4`, `#F7B7A3`, `#C9D7F2` |
| Atap | `#D9694A` |
| Jalan / trotoar | `#6A6380` / `#E7DCCB` |

- Balon kata: **Fredoka** 700, 54-66 px, warna garis tepi. Label nama penutur: pil berwarna baju tokoh.
- Efek bunyi (HAHAHA!, DUK!, CIIIT!): **Lilita One**, isi kuning/oranye/putih, garis tebal `paint-order: stroke`.
- Tebal garis tepi tokoh 5 satuan lokal (~6 px pada skala 1.25). Garis lipatan/detail 2.5-4.

## 3. Membangun tokoh

- `kit/character.tsx`: `Design` (proporsi, baju, rambut/helm, kacamata, kumis, aksesori) + `Pose` (sudut sendi) + `Face`.
- Hierarki: pinggul -> badan (condong) -> leher -> kepala; badan -> bahu -> lengan atas -> lengan bawah -> tangan;
  pinggul -> paha -> betis -> sepatu (selalu rata tanah). Sudut: 0 = lurus ke bawah, + = ke depan.
- Tampak 3/4: lengan dan kaki JAUH digambar di belakang badan dan sedikit digelapkan; yang DEKAT di depan.
- Kaki menapak otomatis (titik terendah sepatu = garis tanah). Duduk: `sit` + `footN/footF` ke pijakan.
- Tangan memegang benda: pakai IK (`ikN`/`ikF` = titik dunia). Benda yang dipegang digambar di antara lengan
  dan tangan: gambar benda, lalu `layer="hand"` untuk menggambar tangan dekat sekali lagi di atasnya.
- `kit/hands.tsx`: fist, grip, open, spread, point, pinch. Ganti bentuk tangan di tengah transisi (otomatis di `mixPose`/`armTrack`).
- `kit/face.tsx`: mata (open, wide, squint, half, happy, closed) dengan kelopak, pupil melirik (`look`),
  alis (neutral, up, high, angry, worried, skeptic), mulut viseme (X M A E O F) + ekspresi (smile, grin, frown,
  wavy, shock, smirk), pipi merah (`blush`), keringat jatuh (`sweat`). Kedip otomatis tiap 70-120 frame.
- Lip-sync: `speak(teks, frameMulai, kecepatan)` -> `mouthOf([...], frame, cadangan)`. Balon memakai `line` yang sama,
  jadi kata muncul tepat saat mulut mengucapkannya.
- Squash & stretch: `pose.sq` (volume tetap, berporos di kaki/jok). Ancang-ancang: gerak ke arah berlawanan dulu
  4-8 frame, lalu lepas dengan ease "snap"/"in", tahan, lalu overshoot ("back").
- Jalan: `walkPose(fase)`; fase = jarak / panjang langkah supaya kaki tidak meluncur.
- Tiap tokoh selalu berakting: saat tidak bicara ia bereaksi (mendengar, malu, menahan tawa, garuk helm).

## 4. Membangun tempat

- Luar ruangan: `kit/street.tsx` -> `Sky` (pita warna + matahari + awan berjalan), `Skyline` (depth 0.25),
  `Houses` (rumah, warung berkerai, pohon bulat 2 nada, tiang listrik dan kabel; depth 0.75), `Ground`
  (trotoar, kanstin, aspal, marka; depth 1), `Foreground` (pot tanaman lewat cepat; depth 1.35).
  Semua dibangkitkan per petak dengan `random(seed)`, jadi jalan bisa sepanjang apa pun.
- Dalam ruangan: pola yang sama. Buat komponen lapisan baru (dinding belakang 0.6, perabot 1, benda depan 1.3)
  dengan `Layer depth`; bentuk datar + satu bayangan (`Shaded`), jendela sebagai sumber cahaya.
- Kendaraan: `kit/motorbike.tsx` dengan titik tumpu (`BIKE_ANCHOR`) untuk pinggul, kaki, setang, pegangan belakang.

## 5. Cahaya dan suasana

- Satu arah cahaya untuk seluruh film: `SHADE_DIR` (kanan bawah). `Bone` menyimpan total putaran supaya
  bayangan tetap di sisi yang benar walau lengan berputar atau tokoh berbalik.
- Siang/sore: langit tiga pita terang, matahari besar pucat. Malam: ganti `C.sky*` ke biru tua/ungu,
  `windowLit` menyala, rim lebih terang (biru muda), bayangan lebih lebar (`shadeW` +40%).
- Seram: kurangi saturasi dinding, langit hijau keabu, bayangan lebar, mata `half` + pupil kecil.
- Hangat/haru: pita langit oranye-merah muda, `blush` di pipi.

## 6. Kamera, transisi, caption

- `camPath(frame, kunci)`: pan dan zoom kecil ber-easing (wide 1.05-1.1 -> two-shot 1.4-1.6). Tidak ada orbit.
- Punch-in kecil + `shake` 8-12 px saat benturan/rem. Kamera mengikuti kendaraan dengan latar parallax.
- Transisi: `Swish` (pita warna menyapu layar, ganti adegan saat tertutup) — tidak ada potong keras.
- Balon kata di ruang layar (tidak ikut zoom), y 300-1500, ekor menunjuk mulut (`query().mouth` -> `toScreen`).
  Kata yang belum diucapkan tampil samar 20%, jadi penonton bisa membaca duluan.
- `Card` untuk info singkat (notifikasi fiktif), `Sfx` untuk bunyi. Hook: aksi dalam 0,3 detik pertama.

## 7. Kesalahan yang sering terjadi

| Gejala | Penyebab | Perbaikan |
|---|---|---|
| Tangan dua tokoh bertumpuk/menembus | Tokoh terlalu dekat atau gestur FK menjulur ke depan | Jarak tokoh >= 330 px dunia; gestur kaget/defensif dekat badan sendiri; tunjuk di ketinggian berbeda |
| Tangan tidak menyentuh benda | Memakai sudut FK | Pakai IK ke titik benda; cek jangkauan (lengan atas + bawah) x skala |
| Tangan di belakang benda yang dipegang | Urutan gambar | Gambar benda, lalu `<Character layer="hand">` |
| Tokoh melayang/tenggelam | `y` salah | Berdiri: `y` = tanah; duduk: `sit` + `y` = titik jok |
| Balon menutupi tangan/kepala | Posisi balon tetap | Hitung `toScreen` kepala; balon di atas kepala, dua penutur kiri-kanan, jangan tumpang waktu |
| Tos terasa lemah | Ancang-ancang kecil | Tarik kepalan ke bahu, ease "snap", smear 2 frame, benturan + guncang + bunyi |
| Bayangan di sisi salah | Menggambar bentuk di luar `Bone`/`RigRoot` | Bungkus bentuk dengan `RigRoot flip` + `Bone` |
| Frame putih saat render still | >3 proses sekaligus | Render berurutan, ulangi frame yang putih |

## 8. Peta file

| File | Isi | Dipakai ulang? |
|---|---|---|
| `kit/palette.ts` | warna, huruf, arah bayangan | ya |
| `kit/rig.tsx` | `Bone`, `RigRoot`, `Shaded`, `Stroke`, IK dua tulang | ya |
| `kit/shapes.tsx` | `capsule`, `ellipse`, `rrect`, `Blob` (siluet tanpa garis dalam) | ya |
| `kit/hands.tsx` | 6 pose tangan | ya |
| `kit/face.tsx` | mata, alis, viseme, ekspresi, kacamata, keringat | ya |
| `kit/lipsync.ts` | `speak`, `mouthOf` | ya |
| `kit/character.tsx` | `Character`, `Design` (DODI, BUDI), `POSES`, `mixPose`, `walkPose`, `query`, `Helmet` | ya; tokoh baru = `Design` baru |
| `kit/acting.ts` | `track`, `prog`, `armTrack` (FK/IK campur) | ya |
| `kit/camera.tsx` | `Camera`, `Layer`, `camPath`, `toScreen`, `shake` | ya |
| `kit/street.tsx` | lapisan jalan kampung kota | ya (contoh latar) |
| `kit/motorbike.tsx` | motor matik + titik tumpu | ya |
| `kit/bubble.tsx` | `Bubble`, `Card`, `Sfx` | ya |
| `kit/fx.tsx` | `SmearStreak`, `SpeedLines`, `Dust`, `Impact`, `Echo` | ya |
| `kit/transition.tsx` | `Swish` | ya |
| `stories/ojol-teman-sd.tsx` | cerita contoh (20 detik) + `Sampul` | contoh |
