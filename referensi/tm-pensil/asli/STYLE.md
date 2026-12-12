# Gaya Sketsa Pensil

## 1. Ciri gaya

Gambar grafit di kertas sketsa putih gading: garis pensil yang sedikit goyah dan digambar ulang tiap 2 frame
(boil), nada gelap-terang dibangun dari arsiran dan arsiran silang yang dijepit ke bentuk, bayangan lembut dari
usapan jari, dan titik paling terang dibuat dengan penghapus. Garis bantu konstruksi dan garis lama yang setengah
terhapus sengaja dibiarkan terlihat, jadi penonton merasa melihat lembar sketsa yang hidup.
Bedanya dari gaya lain: tidak ada warna sama sekali dan tidak ada lapisan hitam; malam, bayangan, dan ketegangan
murni hasil kepadatan grafit. Cocok untuk horor pelan, misteri, kenangan, cerita tanpa kata.

## 2. Palet dan tipografi

| Peran | Hex |
|---|---|
| Kertas | `#ece7dc` (tepi `#e2dccf`) |
| Kertas terhapus / sorot | `#f4f0e8` |
| Grafit | `#2a2a30` |
| Grafit lunak (jarang) | `#4a4a52` |

Hanya satu warna tinta: grafit dengan opasitas berbeda. Jangan menambah warna.

- Caption: **Nanum Pen Script** (Google, OFL), 92-130 px, ditulis huruf demi huruf on twos, berdiri di atas
  "lapangan hapusan" (awan kertas terhapus di tengah arsiran).
- Kata bunyi (TOK, krek): Nanum Pen Script tebal (`WebkitTextStroke` 3 px) dengan halo hapusan, hentak lalu pudar.
- Catatan kecil / coretan: Reenie Beanie.

## 3. Tokoh

- `kit/girl.tsx` `<Girl>`: koordinat lokal, pusat kepala (0,0), wajah ~200 x 250 unit; taruh dengan `x, y, s`.
  Tebal garis dan rapat arsiran dikompensasi `1/s`, jadi tokoh besar dan kecil tetap satu goresan pensil.
- Proporsi anak: bahu di (±`SHOULDER_X` = 124, 212), kira-kira 1.25x lebar kepala. Bahu lebih lebar dari itu
  langsung terbaca kotak dan berat.
- Tampak: `view="front"` atau `"back"`. Menoleh: `turn` (-1..1) menggeser fitur wajah.
- Ekspresi: `eyes` (open, wide, closed, relief), `look` (arah bola mata), `brows` (calm, fear, up),
  `mouth` (neutral, tight, open, smile, exhale), `shrug` (bahu naik saat takut, turun saat lega).
  Takut = mata wide + brows fear + mouth tight + shrug. Lega = eyes relief + mouth exhale lalu smile + bahu turun.
- Kulit wajah dan leher tidak diarsir; diusap (`Smudge`) di sisi yang jauh dari cahaya. Kilau mata = titik yang
  dihapus. Leher melebar ke dada (bukan kotak yang berujung datar).

### Badan dan baju

- Garis badan: pangkal leher -> trapezius miring -> bahu bulat (deltoid) -> ketiak -> pinggang -> pinggul.
  Jangan trapesium lurus.
- Nada baju = `FormHatch` (arsiran lintas-kontur): busur pendek melintang badan, mulai dari tepi gelap dan menipis
  ke arah cahaya. Bidang yang kena cahaya hampir kertas. JANGAN arsiran diagonal panjang rata di seluruh dada
  (membuat dada berat dan datar).
- Lipatan mengikuti badan: tarikan dari ketiak ke tengah dada saat tangan di depan, lipatan jatuh dari dada ke
  bawah, tiap lipatan = satu garis tipis + usapan sempit di sisi gelapnya. Garis leher bulat dua lapis + pita kecil.
- Siluet di bayangan (`shade` > 0.55): tambah `Tone` rata di bawah busur lintas-kontur.

### Lengan (`kit/arm.tsx`)

- `armL` / `armR` = `Arm`. Jangan menebak titik siku: pakai `reachArm(bahu, pergelangan, bend, arahJari, {pose})`.
  Fungsi ini menjepit pergelangan ke jangkauan lengan (172 + 158 unit), menghitung siku dengan IK dua ruas, dan
  menekuk pergelangan (maks ~80 derajat) supaya jari menghadap arah yang diminta. `bend` 1/-1 = sisi siku menonjol
  (lengan kiri layar yang memeluk ke tengah: 1; kanan: -1; lengan yang meraih ke atas-kiri dari belakang: -1).
- Bentuk lengan: bulatan bahu, deltoid, menyempit ke siku; tonjolan tulang siku di sisi LUAR tekukan, lipatan
  pendek di sisi DALAM; lengan bawah menggembung di bawah siku lalu meruncing ke pergelangan. Lengan baju pendek
  menutup 40% lengan atas dengan keliman melengkung (penampang tabung).
- Garis bantu sendi (lingkar siku dan pergelangan, sumbu bahu-siku-pergelangan) tetap samar terlihat bila `guides`.
- Lengan yang tidak tampak harus tertutup benda (selimut, bingkai) atau terpotong frame, jangan dihilangkan.
- Tangan menimpa benda di depan badan (selimut, ambang jendela): gambar `<Girl>` dulu, lalu bendanya, lalu
  `<Girl ... only="arms" />` dengan props yang sama. Tampak belakang: lengan digambar sebelum kepala.

### Tangan (`kit/hand.tsx`)

- Tangan = punggung tangan/telapak + empat jari terpisah (tiga ruas, meruncing, buku jari sedikit menggembung,
  lipatan di tiap buku) + ibu jari dua ruas. Panjang tangan ~ 0.45 tinggi wajah (`size` 1-1.1 di lengan).
- Pose: `open` (terbuka), `relax` (menggantung), `grip` (genggaman dari samping, jari huruf C di sekeliling benda
  yang menembus layar), `wrap` (dari punggung tangan: jari melingkari benda TEGAK seperti gumpalan tirai, ujung jari
  ditutup kain yang digambar SESUDAH tokoh), `hook` (jari mengait tepi selimut/ambang dari depan: buku jari tepat di
  tepi, ruas tengah dan ujung jatuh di muka benda, kuku terlihat).
- Mencengkeram tepi = `hook`. Hitung pergelangan dari tepi: `pergelangan = tepi - arahJari * 57` (unit lokal).
  Tangan tanpa lengan (lengan di bawah selimut): `<Hand pose="hook" palm={false} size={2} ... />` dengan pergelangan
  `tepi - arah * 55 * size`. `curl` naik saat takut (cengkeraman mengerat tiap ketukan).
- Jari menunjuk MELINTANG benda yang digenggam. Benda tegak (tirai) + jari menunjuk ke atas = tangan tertutup kain.

## 4. Tempat

- `kit/room.tsx`: `NightFill` (seluruh bingkai diarsir + sudut diusap + debu grafit di bawah arsiran; `holes` untuk
  berkas cahaya), `Window` (langit, bulan terhapus, ranting, atap jauh = lantai atas, kilau kaca), `Curtain`
  (tertutup -> disibak, `dir` left/right, bayangan tangan mengetuk `knockOn`), `Pillow`, `Blanket` (lipatan),
  `Clock` (angka tujuh segmen pensil).
- `kit/wardrobe.tsx` `Wardrobe`: kotak 3D sungguhan (W 1, H 1.95, D 0.58 unit) diputar `yaw` lalu diproyeksikan =
  perspektif dua titik hilang. Taruh dengan sudut bawah-depan-kiri `x, y`, skala `s` (px per unit), `horizon`
  (y garis mata), `persp` (jarak kamera; kecil = perspektif kuat). Muka samping yang terlihat dipilih otomatis:
  lemari di kiri layar pakai `yaw` negatif (sisi kanan terlihat), di tengah/kanan pakai `yaw` positif. Arsiran tiap
  muka sejajar tepi perspektifnya; garis bantu ke titik hilang dan horizon dibiarkan samar. Pintu kanan berengsel
  di 3D (`open`, `rattle`), celah = grafit paling pekat, jari pucat `fingers` + `t` (frame).
- Perspektif: benda kotak (lemari, ranjang, meja) dibuat dengan proyeksi seperti `Wardrobe`, bukan persegi tampak
  depan. Satu `horizon` per shot dan semua benda di shot itu memakai horizon yang sama.
- Dalam ruangan: dinding belakang = `NightFill`, lantai = satu garis + garis perspektif bantu (`Guide`) ke titik hilang.
- Luar ruangan: langit = arsiran tipis (nada 0.25-0.35), benda jauh lebih pekat dari langit, siluet pohon = garis tebal.
- Urutan gambar benda: `PaperFill` (menutup arsiran di belakangnya) -> `Tone` -> garis `Line`.
- Sisi bayangan benda: `Tone shape={setengah bidang} within={garis luar benda}`. Jangan mengarsir benda rata.

## 5. Cahaya dan suasana

Nada `tone` 0..1 = jumlah lapis arsiran (searah, silang, silang lawan, searah rapat, tegak, sangat rapat).

| Suasana | Latar (`NightFill`) | Subjek | Catatan |
|---|---|---|---|
| Siang | tanpa / 0.15 | 0-0.2 | garis lebih banyak bicara daripada arsiran |
| Malam kamar | 0.86-0.9 | 0.1-0.5 | subjek tetap terang supaya terbaca |
| Seram | 0.9 + celah 1.0 + usapan | siluet 0.9 | ruang kosong yang gelap, benda biasa jadi ancaman |
| Cahaya bulan | `holes` berkas + nada 0.3-0.5 | hapusan lebar di sekitar wajah | tepi rambut dihapus (rim) |
| Hangat / lega | turunkan nada 0.05-0.1 | | lebih banyak kertas terlihat |

Gelap selalu dari grafit lebih rapat, tidak pernah dari overlay hitam atau opacity layar.
Gigi kertas (bintik kertas di sela grafit) hanya di nada tengah: bidang paling gelap tetap pekat tanpa bintik putih,
kertas kosong tetap bersih. Ini diurus filter `toothMid` di `Shot`; jangan menabur bintik rata di atas gambar.

## 6. Kamera, transisi, caption

- Kamera: dorong atau geser kecil ber-easing per shot (`Shot cam={[[s,x,y],[s,x,y]]}`, `camSpan`). Kertas dan gigi
  kertas tidak ikut kamera. Tanpa orbit, tanpa potong keras.
- Transisi "hapus lalu gambar": dua shot tumpang 14 frame, opasitas bertahap on twos. Di tengah transisi kertas
  terlihat sebentar, seperti lembar lama dihapus dan yang baru ditebalkan.
- Boil: garis, wajah, tangan, caption bergetar on twos (siklus 3 gambar). Bidang arsiran besar tidak ikut boil.
- Caption di y 300-1500, tidak menutupi wajah atau tangan. Dua baris maksimum. Ganti caption tiap 2-3 detik.
- Horor: bingkai kosong, siluet, ruang di belakang tokoh selalu terlihat. Ancaman ditunjukkan sebagian (celah, jari, bayangan).
- Jari seram (`CreepFingers` di wardrobe.tsx): terlalu panjang (~2x jari biasa), kurus, LIMA ruas tiap jari, abu-putih
  (`#e8e5de`, bukan putih kertas), lipatan buku tiga garis + usapan abu di tiap buku, kuku panjang, bayangan usapan
  jatuh di permukaan. Tiap jari punya panjang, arah, dan lengkung sendiri; melengkung PELAN (goyang kecil per ruas
  dengan fase berbeda) dan keluar satu per satu. Pangkalnya tenggelam di gelap (arsiran + usapan menutup pangkal).
  Hindari: empat jari sama panjang dengan lengkung seragam (terbaca kait kartun), luka atau darah.

## 7. Kesalahan yang sering terjadi

| Gejala | Penyebab | Perbaikan |
|---|---|---|
| Semua abu-abu rata | semua benda diberi `tone` sama | latar 0.85+, subjek 0.1-0.3, bayangan pakai `within` |
| Arsiran terlihat seperti jaring | sudut lapis terlalu jauh / goresan terlalu panjang | pakai `LAYERS` bawaan, `len` 90-150 |
| Wajah kotor bergaris | wajah diarsir | wajah hanya `Smudge`; arsiran wajah hanya bila `shade` > 0.35 |
| Teks hilang di area gelap | teks langsung di atas arsiran | caption bawaan punya hapusan; kata bunyi pakai halo |
| Tangan tenggelam di balik selimut | urutan gambar | `<Girl only="arms" />` sesudah benda |
| Mata kaku segi lima | titik kelopak terlalu sedikit | pakai `spline` (sudah di `LC` untuk fitur wajah) |
| Bintik putih seperti salju di bidang gelap | gigi kertas ditabur rata di atas semua gambar | gigi kertas lewat filter `toothMid` per shot (sudah di `Shot`): hanya di nada tengah. `PaperTooth` tinggal serat. `NightFill` punya debu grafit di bawah arsiran |
| Gerak licin seperti vektor | lupa boil / pakai frame mentah | `boilKey`, `stepped(frame, 2)` |
| Lengan/tangan dobel | lengan digambar dua kali tanpa `only` | hitung lengan tiap shot: bahu -> siku -> tangan |
| Tangan seperti sarung tangan/kaus kaki | satu bentuk tertutup untuk telapak + jari | pakai `Hand` (jari terpisah, ruas, buku, kuku) dengan pose yang cocok |
| Lengan seperti pipa kaku | dua persegi panjang + siku bulat | `ArmDraw` lewat `reachArm`: lebar meruncing, tonjolan siku, lipatan dalam |
| Lengan molor / siku aneh | titik siku ditebak | `reachArm` (IK, panjang tetap, pergelangan dijepit ke jangkauan) |
| Dada berat dan kotak | arsiran diagonal panjang rata + bahu lebar | `FormHatch` di sisi gelap saja, bahu `SHOULDER_X` 124 |
| Tangan menggenggam tirai tertutup kain | jari menunjuk sejajar gumpalan kain | jari menunjuk melintang kain; kain digambar sesudah tokoh di ujung jari saja |
| Lemari tampak depan datar | persegi panjang | `Wardrobe` 3D dengan `yaw` dan `horizon` |
| Pintu terbuka nyaris tak terlihat | daun pintu terlihat dari tepi | celah gelap lebar + tebal daun pintu; pilih `yaw` yang memperlihatkan celah |
| Jari pucat seperti kait kartun | jari pendek, tebal, lengkung seragam | `CreepFingers`: panjang, lima ruas, watak tiap jari beda, pangkal tenggelam di gelap |

Periksa still: 6 frame (satu per shot + twist), juga diperkecil 360 px. Di ukuran kecil: wajah, tangan, dan teks
harus tetap terbaca; latar harus jelas lebih gelap dari subjek.

## 8. Peta file

```
kit/pencil.ts   warna, boilKey, wobble, smooth, spline, ellipse, rect, bbox, safeId
kit/marks.tsx   MarkDefs (+ filter toothMid), Line, Guide, GuideEllipse, Ghost, Tone (+within, holes),
                FormHatch (arsiran lintas-kontur), Smudge, Erase, PaperFill
kit/paper.tsx   PaperBase (di bawah), PaperTooth (serat kertas, paling atas; `speckle` = cara lama)
kit/girl.tsx    Girl (kepala, wajah, rambut, badan dan baju), SHOULDER_X, re-export Hand, Arm, reachArm
kit/arm.tsx     Arm, ArmDraw (lengan berartikulasi + lengan baju), ikElbow, reachArm
kit/hand.tsx    Hand (pose open/relax/grip/wrap/hook), Finger, fingerChain, fingerOutline
kit/wardrobe.tsx Wardrobe (perspektif dua titik), CreepFingers (jari pucat)
kit/room.tsx    NightFill, Window, Curtain, Pillow, Blanket, Clock (+ re-export Wardrobe)
kit/text.tsx    Caption, SoundWord, ShakeMarks, font HAND / SCRAWL
kit/shot.tsx    Shot (kamera + transisi hapus-gambar)
stories/ketukan.tsx   cerita contoh "Ketukan Jam Tiga"
entry.tsx       komposisi Contoh (1080x1920, 30 fps) dan Sampul (1080x1350)
```

Cerita baru: salin pola `stories/ketukan.tsx` (satu komponen per shot yang menerima frame, lalu `Shot` di film),
pakai hanya `kit/`. Tokoh baru: salin `girl.tsx` dan ubah bentuk rambut/badan, pertahankan sistem `s`, `shade`, lengan.
