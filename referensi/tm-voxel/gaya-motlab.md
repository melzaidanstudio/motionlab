# Gaya 61 — Dunia Kotak 3D

Ringkas: Seluruh dunia dibangun dari kubus 3D sungguhan: tanah petak-petak, pohon kotak bertingkat, air, rumah, gunung, tokoh chibi berkepala kubus besar, bahkan matahari, bulan, dan bintang. Kubus polos dengan sudut membulat halus (bevel) sehingga tepinya menangkap cahaya seperti mainan balok plastik, tiap kubus sedikit beda terang-gelap. Satu matahari berbayangan lembut + cahaya langit + kabut kedalaman + langit gradasi. Kamera lensa panjang yang mengorbit pelan sehingga dunia terasa seperti diorama isometrik. Ciri utama: kubus **muncul satu per satu** (jatuh-memantul), **dilempar melengkung** ke tempatnya, dan **pecah berhamburan**; suasana bergeser siang → sore → senja → malam.

Cocok untuk: cerita anak dan gamer, petualangan lucu dengan twist, membangun/menghancurkan sesuatu (rumah, jembatan, kota), makhluk lucu, explainer sains sederhana sebagai diorama (gunung api, siklus air, lapisan tanah, tata surya), intro konten gaming, "bagaimana jika" yang visual. Tidak cocok: drama emosional halus (wajah kubus terbatas), komedi banyak dialog, data/angka rumit, produk nyata, wajah orang sungguhan.

## Palet
- Tanah: rumput `#7cc45a` / gelap `#5fa847` / terang `#9bd66b`; tanah `#a8754a` / `#86593a`; pasir `#ecd49a`; batu `#9aa1a8` / `#737b84`; salju `#f3f6fa`
- Air `#4fb3e0` / dalam `#2f86c2` (opasitas .85)
- Tumbuhan: daun `#4fae5a` / `#3a8f4b` / `#6fca6a`, batang `#8a5a3b`, bunga `#ff7aa8` dan `#ffd34d` (kubus 0,3)
- Bangunan: kayu `#d39a5e` / `#b27c45`, bata `#d9674e`, atap `#c94f4f` / `#a43c43`, kaca `#bfe8ff`, lampu `#ffd56b`
- Gunung api: lava `#ff6a1f` / panas `#ffc23a` / magma `#e83a1c` (kubus menyala), batu vulkanik `#5b5463` / `#3d3846`, abu `#8d8790`
- Tokoh contoh (Uli): kulit `#f2c49b` / `#dba57c`, hoodie `#ff8c3a` / `#e2702a`, celana `#3f6fd1`, rambut `#5a3624`, sepatu `#3a3340`, mata `#2a2233`, pipi `#ff9aa2`
- Makhluk contoh: cangkang kura-kura `#5d8a4a` / `#46703a` tepi `#c9b26a`, kulit `#9fe47c` / `#6fc05a`; anak kura-kura cangkang `#ffb43a` / `#f08a24`, mata menyala `#f4ff8a`
- Teks: isi `#ffffff`, sorot `#ffd23f`, tinta `#1d1630`
- Satu benda utama per adegan diberi warna paling hangat/menyala. Variasi warna per kubus ±7 % otomatis.
- Suasana (langit atas/tengah/bawah, kabut, matahari, cahaya langit):
  - siang: `#4aa3ef` / `#8cc8f7` / `#d8efff`, kabut `#cfe8fb`, matahari `#fff5e0` ×2,6 elevasi .95, langit `#cfe6ff` / tanah `#b7d29a` ×1,35
  - sore: `#5b8fdc` / `#f3b58b` / `#ffd9a3`, kabut `#f6caa4`, matahari `#ffd29a` ×2,8 elevasi .42, `#ffd9b8` / `#b9a77a` ×1,2
  - senja: `#3b3f8f` / `#d9708a` / `#ffa35c`, kabut `#c98a8f`, matahari `#ff8a4c` ×2,4 elevasi .14, `#c58fb0` / `#7d6a5a` ×1,0, bintang .15
  - malam (biru terang, bukan hitam): `#121d58` / `#2b3c8c` / `#5262b4`, kabut `#2e3f84`, bulan `#c4d4ff` ×1,9, `#8fa2ea` / `#3e4a78` ×1,45, bintang penuh
  - gua: `#1a1222` / `#3a2030` / `#6a2e2a`, kabut `#2a1820`, cahaya `#ffb27a` ×1,4, `#5a4a6a` / `#2a1a1a` ×0,7

## Tipografi
- **Lilita One**: caption dan judul, putih, garis tinta tebal, ekstrusi balok 5 lapis ke bawah; 104 px (min 92, kejutan 112-120). Kata kunci kuning.
- **Baloo 2** 600/800: label kecil (nama akun, sumber, baris kecil penutup) 26-40 px.
- Ikon kecil: kubus isometrik 3 sisi (atas `#ffd23f`, kiri `#e0a21c`, kanan `#b97e0f`) bergaris tinta 2 px.

## Gerak & kamera
- Kubus muncul: kubus ke-o mulai di `from + o·every`, durasi 9 frame, skala easeOutBack, jatuh dari 2,5 satuan easeOutCubic; urutan bawah-ke-atas atau acak. Dilempar: terbang dari tangan tokoh dengan busur `arc 3` (y + 3·4k(1-k)), berputar sampai mendarat, skala .5 → 1.
- Kubus pecah: t = (frame - mulai)/30; terlempar menjauh dari titik pecah dengan kekuatan 5, naik 6, gravitasi 22, berputar acak sampai ±7 rad, mengecil setelah t .6. Partikel asap/lava juga kubus.
- Tokoh selalu bergerak: lari (fase langkah 0,42/frame), melempar dengan tangan bergantian, menoleh, berkedip, melompat kecil, melambai. Makhluk: langkah diagonal (kaki depan-kiri bersama belakang-kanan), badan naik-turun, menguap, anak-anak mengintip bergantian.
- Kamera orbit `K(target, jarak, azimut, elevasi, fov)`: posisi = target + jarak·(sin az·cos el, sin el, cos az·cos el). fov 22-30 = lensa panjang terasa isometrik, 34-40 untuk dekat. Jarak 7-10 = wajah, 18-25 = tokoh + rumah, 40-70 = seluruh dunia. Elevasi .04-.1 = sinematik rendah (momen emosi), .15-.25 = normal, .4-.55 = diorama dari atas. Kunci kamera per adegan, meluncur ber-easing.
- Getar kamera hanya untuk gempa/letusan.
- Transisi: **BlockWipe** (petak 120 px warna `#1d1630` / `#2c2550` / `#3a3170` pop diagonal menutup layar lalu membuka, total ±24 frame, potong tempat/kamera tepat di tengahnya), kilat putih untuk kejutan, atau kamera menyapu. Tidak ada dissolve dua dunia.
- Pergantian suasana dengan mencampur dua suasana (warna dan intensitas diinterpolasi) selama 1-3 dtk.

## Tempo & struktur
Durasi 35-60 dtk narasi (±70-120 kata), beat 3-4 dtk = ±12-14 beat. **Satu dunia, satu kamera**: semua tempat dibangun di satu adegan 3D, pindah tempat dengan kunci kamera + BlockWipe.
- 0-2 dtk HOOK: aksi terlihat sejak frame 0 (tokoh berlari, kubus berjatuhan, sesuatu meledak/pecah) + kalimat pembuka sudah tampil.
- Isi: tokoh punya tujuan (membangun sebelum malam, mencari sesuatu) → rintangan → suasana bergeser → kejutan → twist/payoff. Explainer: diorama dibangun kubus demi kubus mengikuti penjelasan, potongan melintang dengan kubus pecah.
- Rehook tiap 3-4 dtk: tempat baru (BlockWipe), kubus pecah, kilat, mata menyala, suasana berganti, kamera menyapu.
- Satu jeda tenang ±1,5 dtk (kamera rendah, tokoh menatap matahari terbenam) sebelum twist.
- Penutup: twist/payoff, lalu kalimat penutup brand di atas dunia yang masih bergerak.

## Caption & teks layar
- Caption dari `transcript.json`, satu kelompok per frasa: maks 3 baris × ±16 huruf (104 px). Satu kelompok per layar.
- Tampilan: Lilita One putih `#ffffff`, garis tinta `#1d1630` setebal 11 % ukuran (±11 px), ekstrusi 5 lapis tinta bergeser 2/4/6/8/10 px ke bawah + bayangan lembut (0, 18, blur 18, `rgba(10,6,30,.45)`). Kata kunci kuning `#ffd23f`. Tiap kata "pop" saat diucapkan: 7 frame, naik dari 26 px di bawah, skala .5 → 1 easeOutBack(2,6).
- Posisi: pusat x 500, pusat y ±560 (rentang aman 400-1300), di langit/ruang kosong di atas tokoh. Tidak pernah menutupi wajah tokoh atau benda utama: atur target kamera supaya tokoh berada di y 900-1500.
- Frame 0: frasa pertama sudah tampil penuh.
- Sumber (explainer): Baloo 2 800 26 px putih bertepi tinta, y ±1480.
- Nama akun (bila diisi di data/brand.json): pil putih kecil bergaris tinta dengan ikon kubus, Baloo 2 800 30 px, pusat y ±268.
- Zona aman studio: x 70-930, y 180-1540.

## Suara
- Speko gaya **ceria** (pendongeng anak yang hangat dan bersemangat); **semangat** untuk intro gaming dan explainer.
- Musik: chiptune lembut/marimba + synth bulat bernuansa game petualangan, 110-120 BPM, ±18 dB di bawah suara; versi lebih pelan saat malam, naik di payoff.
- SFX: "tok" plastik kecil tiap kubus mendarat (pitch naik bertahap, jangan setiap kubus kalau rapat; satu per 3-4 kubus), whoosh pendek kubus dilempar, rontokan balok saat pecah, "dum" rendah saat letusan, sapuan petak saat BlockWipe, jangkrik/angin malam tipis. Maks ±25 SFX.

## Wajib
- Semua bentuk kubus/balok bersudut membulat (radius .08); benda besar dari kubus satuan 1×1×1 supaya skala konsisten, benda kecil boleh .3-.8.
- Tokoh: dua lengan dua kaki, kaki di tanah; kubus yang dipegang di antara kedua tangan. Kura-kura/hewan empat kaki.
- Tiap tokoh beraksi di tiap adegan; ekspresi sesuai situasi (`senang`, `kaget`, `takut`, `tenang`, `lega`, `fokus`).
- Malam tetap terbaca: cahaya pinggir kebiruan dari belakang benda (`#a8c8ff` ×1,6), gambar sedikit dicerahkan (×1,12), bulan kubus putih, sumber hangat (lampu titik di dalam rumah, kubus menyala di jendela), makhluk berwarna kontras dengan rumput.
- Nama tokoh, tempat, merek fiktif; fakta explainer dicek ke dua sumber.
- Semua gerak dari `t`, deterministik.

## Jangan
- Jangan tekstur piksel, kubus bergambar, ikon/hotbar/antarmuka game, atau tokoh/makhluk/benda/nama dari game balok mana pun.
- Jangan bola, silinder, atau lengkung (kecuali bevel sudut).
- Jangan kamera di dalam pohon/semak/bukit (kubus raksasa buram di depan) dan jangan tokoh terpotong tepi layar 9:16.
- Jangan lebih dari satu lampu berbayangan, dua renderer bertumpuk, atau ribuan mesh lepas.
- Jangan teks lebih dari satu kelompok sekaligus atau menutupi wajah.
- Jangan menampilkan label "TypeMotion" atau kartu "Komen MAU" dari kode asli.

## Membangun di motlab
- **three.js** (`templates/template-three.html`). Ubah ukuran ke `W = 1080, H = 1920`. Buang `RoomEnvironment` dan lantai `ShadowMaterial` bawaan; tanah kubus yang menerima bayangan. Pakai `DirectionalLight` (matahari/bulan, `castShadow`, bias -0,0006, normalBias .03) + `HemisphereLight` per suasana + `scene.fog = new THREE.Fog(warnaKabut, 60, 150)`. Langit gradien (atas/tengah/bawah suasana) digambar di `#c` dulu, lalu renderer `alpha: true` dengan `scene.background = null` disalin di atasnya. Tone mapping ACES + sRGB (sudah di template). Caption, BlockWipe, kilat, vinyet digambar 2D setelah salinan.
- Port dari `asli/kode/voxel/kit/`:
  - `voxel.tsx` → tipe `Vox {p, c, s, o, glow}`; `Voxels` = satu `InstancedMesh` per daftar dengan `RoundedBoxGeometry(1, 1, 1, 2, 0.08)` (sudah diimpor template), `MeshStandardMaterial` roughness .82, warna per instance ±7 %; salin loop matriks build/crumble apa adanya (fungsi dari frame). Kubus menyala = `InstancedMesh` kedua dengan `MeshBasicMaterial` (tanpa cahaya, tanpa kabut). `Block` untuk bagian tunggal. `box`, `shell`, `move`, `orderBottomUp`, `orderScatter`, `hash`.
  - `world.tsx` → `terrain` (hanya kubus permukaan, fungsi tinggi + fungsi warna berlapis), `water`, `tree`, `bush`, `flowers`, `cloud`, `dome` (bukit/cangkang/kepala), `cone` (gunung, kawah), `house` (lantai, dinding, atap bertingkat, pintu, lampu).
  - `hero.tsx` → `Hero`: grup berengsel, kepala kubus .84, badan .62×.58×.42, lengan/kaki balok berengsel di bahu/pinggul, tangan kubus sewarna kulit, wajah dari kubus pipih (mata gelap + kilau, alis, pipi, mulut per ekspresi); pose `walk`, `armL/armR {raise, out}`, `head {yaw, pitch, roll}`, `lean`, `jump`, `hold`; `blinkAt`, `handLocal`; tampilan `ULI`, `SITI`, `PAK_ILMU` (rambut `jambul`, `kuncir`, `topi`, `botak`).
  - `creatures.tsx` → `GiantTurtle` (punggung = bukit berumput, kaki, kepala, mata, menguap; benda di punggung jadi anak grupnya) dan `BabyTurtle` (skala, kepala miring, mata menyala) sebagai pola makhluk baru.
  - `stage.tsx` → `MOODS`, `moodAt` (campur warna), `K`, `camPath`, `shakeCam`, `skyPoint` + `SkyCube` (matahari/bulan kubus), `worldToScreen` (cek caption vs wajah), `Vignette` (α .32, lebih gelap di malam). `text.tsx` → `Say` ke caption 2D, `BlockWipe`, `Flash`; `Badge` jadi label akun; `CtaCard` tidak dipakai.
  - Pola cerita: `stories/uji-gunungapi.tsx` (explainer pendek), `stories/rumah.tsx` (cerita panjang: membangun rumah sebelum malam, twist kura-kura raksasa). Jangan menjalankan apa pun dari folder asli.
- Performa GTX 1650: satu lampu berbayangan, `shadow.mapSize` 2048 (turunkan ke 1024 kalau satu frame > 0,3 dtk), kamera bayangan rapat di benda yang dilihat (setengah lebar 15 dekat, 22-26 lebar); tanah hanya kubus permukaan; ±6000 kubus terlihat paling banyak (RoundedBox segmen 2 ≈ 300 segitiga per kubus, ×2 untuk bayangan); kubus jauh/datar boleh `BoxGeometry` biasa. `setPixelRatio(1)`, `SUB = 1` (tanpa motion blur). Semua daftar kubus dibuat sekali di `ready`, per frame hanya matriks yang dihitung ulang. Uji `?scale=0.5`.
- Huruf: `get_font.py get "Lilita One"` dan `"Baloo 2" "wght@600;800"`; tunggu di `window.ready`.

## Contoh frame
- `asli/contoh-1.jpg` — tiru: diorama rumput kotak hijau dengan bevel yang menangkap cahaya sore, pohon kotak di kanan dan kiri, fondasi rumah dari balok kayu oranye-coklat setengah jadi, tokoh chibi Uli (hoodie oranye, celana biru, rambut coklat) memegang balok gelap, kubus bunga merah muda kecil di rumput, langit sore biru → jingga lembut dengan kabut, caption Lilita putih berekstrusi "Matahari mau tenggelam..." di sepertiga atas. Pil "TypeMotion" di atas diganti nama akun atau dihapus.
