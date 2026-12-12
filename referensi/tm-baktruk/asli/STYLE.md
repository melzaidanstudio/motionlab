# Gaya: Lukisan Bak Truk

## 1. Ciri gaya

Video adalah lukisan tukang cat Indonesia yang hidup: bak truk kayu, papan nama warung, sisi gerobak, sandaran becak.
Cat enamel rata dan jenuh, **garis hitam tebal di semua bentuk**, satu bayangan rata lebih gelap di sisi kanan-bawah,
dan sapuan highlight terang di sisi kiri-atas. Huruf dilukis tangan: blok tebal membulat dengan outline, bayangan blok,
dan garis kilau tipis. Lukisan selalu dibingkai pita kuning bermotif belah ketupat merah-hijau, diapit pita garis
merah-kuning-hijau dan baut krom. Seluruh permukaan berbintik cat (grain) dan tepinya sedikit bergetar seperti kuas.

Yang membuatnya beda dari gaya kartun lain: tokoh **sadar dirinya lukisan**. Lelucon datang dari bingkai (ditampar,
dilewati), slogan yang hurufnya copot dan tersusun jadi plesetan, tulisan yang dicat ulang, dan tokoh yang keluar dari
lukisan ke dunia nyata (lalu kembali jadi lukisan di tempat lain).

## 2. Palet dan tipografi

Semua di `kit/palette.ts` (`C`). Jangan menambah hex baru di tokoh; untuk bayangan pakai pasangan gelapnya.

| Nama | Hex | Dipakai untuk |
|---|---|---|
| ink | `#141014` | semua outline, loreng, pupil, papan caption |
| red / red2 | `#D7262E` / `#9E1620` | syal, jengger, spakbor, bayangan huruf, isi mulut |
| yellow | `#FFD21F` | pita bingkai, isi slogan, kuas, bintang |
| green / green2 | `#1E9E57` / `#127040` | sawah, belah ketupat, motor, dinding warung |
| blue | `#1F5FB8` | kabin truk, helm, papan caption tokoh kedua |
| cream | `#FFF4DA` | perut, moncong, isi tulisan latin, badan ayam |
| orange / orangeHi / orangeDk | `#F2861E` / `#FFC27A` / `#C45E14` | macan; highlight; bayangan rata |
| wood / woodLine | `#7A4A24` / `#5A3418` | papan kayu bak / papan nama |
| chrome | `#D9DEE5` (+ gradien `chrome`) | baut, bemper, kaleng cat |
| pink, skin | `#FF7FA8`, `#E0A574` | lidah, pipi, hati; kulit manusia |

Gradien hanya: langit senja `sky`, krom `chrome`, lampu rem `tail`, kap merah `hood`. Langit lain: `BandSky` (garis datar).

- **Lilita One**: slogan papan, caption, plat, kartu. Selalu kapital untuk slogan dan caption.
- **Pacifico**: baris latin miring kecil di bawah lukisan ("jalan bareng, rejeki bareng"), huruf kecil, rot -2.
- `Letter`: bayangan blok (geser 7%/9% ukuran), outline 12% ukuran, kilau putih 2.5%. Slogan 110-120, latin 48-58,
  caption 76-88 (teriak 128, bunyi 120).

## 3. Tokoh dan bentuk

- Titik (0,0) tokoh = tengah kepala. Kepala besar (±430 lebar) dibanding badan (proporsi maskot), mata putih besar.
- Urutan gambar (lihat `kit/characters.tsx`): ekor/benda belakang, `Legs`, badan, perut, pakaian, telinga/jengger,
  kepala (isi, bayangan rata di-clip ke kepala, outline lagi), `Highlight`, moncong/paruh, `Eye`, `Brow`, `Mouth`,
  aksesori (kacamata `Shades`), benda dipegang, lalu dua `Arm` paling depan.
- Lengan dan kaki = pipa cat (`Limb`) tanpa siku; lengan melengkung ke luar badan, boleh memanjang (gaya kartun),
  tapi jangan menyeberangi wajah. Tangan: `fist`, `flat`, `point`, `thumb`, `open`; `hs` mengecilkan tangan tokoh kecil.
- Ekspresi: `brow` 1 marah / 0 datar / -1 memelas, `eye` 1.2+ melotot (pupil mengecil), `blink` mata lengkung
  (ketawa/bangga), `wink`, `smile`, `open` (dari `talk()`), `tongue` (jijik/ngejek).
- Semua akting dari satu fungsi `pose(f)` per tokoh yang dibagi per beat (`if (f < ...) return {...base, ...}`).
- Tokoh di dalam bingkai: grup `inner` di-clip hanya di tepi bawah lukisan, supaya tangan dan benda boleh keluar ke
  samping/atas bingkai, tapi badan bawah terpotong tegas oleh bingkai.
- Tokoh baru yang sudah dibuktikan: macan (`Tiger`), ayam jago dan tahu goreng (di `stories/uji-papan-warung.tsx`),
  pengendara motor (`Motor`, sederhana, profil samping).

## 4. Tempat

- `Truck`: bak belakang truk penuh layar (koordinat 1080x1920, dasar ban y ±1830), lukisan 120,700 840x700.
- `PaintedBoard`: papan lukis serbaguna dengan `box` bebas; isi lukisan lewat `panel={(a) => ...}`.
- `Landscape`: lukisan khas (langit senja bergaris, matahari, gunung ungu, sawah berundak, dua kelapa). `FishPanel`: ikan mas.
- `Road`: jalan senja satu titik hilang; `persp(z, lajur)` mengecilkan benda ke kejauhan. `Bonnet`/`BonnetBig`: kap mobil POV.
- Warung malam (contoh di cerita uji): `BandSky` + bintang `Sparkle`, tenda garis merah-krem, `Bulb`, meja + toples.

## 5. Gerak dan kamera

- Tokoh selalu "hidup": ayun kepala `sin(f/9)*4`, miring `sin(f/23)*2`, ekor/syal bergoyang.
- Pose berganti dengan `ramp()` 6-16 frame; aksi besar pakai `Easing.out(Easing.back(1.5-2.2))` (memantul).
- Kamera = satu `<g transform>`: dorong pelan (skala 1.0 ke 1.07 di cerita pendek), mundur besar untuk membuka adegan
  (1.0 ke 0.6 dalam ±30 frame), getar `shake()` 7-12 px hanya pada benturan/teriakan.
- Slogan berganti: `SwapLetter` (huruf copot berputar ke atas, huruf baru jatuh memantul). Tulisan latin: `ScriptWipe`.
- Ganti adegan: `PaintSplat` (cipratan cat) atau gerak kamera. Tidak ada potong keras.
- Caption `SignCaption`: muncul memantul (6 frame), miring bergantian ±1.6°, teriak bergetar.

## 6. Tekstur

- `Grain` (bintik cat, multiply 0.4-0.5) di atas bidang besar: papan, kap, tenda, meja. `PaintedBoard` dan `Truck` sudah memakainya.
- `filter="url(#brush)"` di grup tokoh dan benda: tepi bergetar halus. Jangan pakai di huruf kecil (jadi kabur).
- Highlight = garis lengkung tebal warna terang di sisi kiri-atas bentuk; bayangan = bidang rata gelap di sisi kanan-bawah (clip).

## 7. Larangan

- Gradasi di tokoh, blur, bayangan lembut, cahaya 3D, tekstur kertas/raster (itu gaya lain).
- Bentuk tanpa outline hitam; outline tipis (< 5) di bentuk utama.
- Huruf polos tanpa outline+bayangan di dalam lukisan.
- Lebih dari dua tokoh berbicara di satu adegan; caption menutupi wajah.
- `Math.random()`, potong keras, merek/plat/nama warung asli.
- Lengkung kecil tunggal di perut/badan (terbaca sebagai wajah kedua); pakai baris sisik bergelombang.

## 8. Cerita yang cocok dan kurang cocok

Cocok:
- Komedi jalanan dan humor sehari-hari Indonesia (macet, parkir, ojek, warung, tetangga).
- Papan nama warung/UMKM yang hidup: maskot protes, menu berganti, promo plesetan.
- Slogan, pantun, dan plesetan kata (slogan yang berganti adalah senjata utama gaya ini).
- Maskot di kendaraan (truk, becak, gerobak, angkot) atau papan; iklan usaha kecil dengan tokoh.

Kurang cocok (jujur):
- Horor serius, drama sedih, atau cerita yang butuh suasana gelap halus: palet enamel selalu riang.
- Explainer data/proses yang padat: tidak ada komponen grafik atau diagram.
- Tokoh manusia yang realistis atau banyak tokoh manusia berdialog: rig di kit berbentuk maskot (macan, ayam, tahu);
  manusia baru ada versi sederhana (pengendara motor), jadi perlu digambar sendiri dengan pola yang sama.
- Adegan dalam ruangan dengan perspektif rumit; gaya ini paling kuat di bidang datar (papan, bak, kap) yang dilihat lurus.

## 9. Peta file

| File | Isi | Dipakai ulang |
|---|---|---|
| `kit/palette.ts` | `C`, `OUT`, font `LILITA`, `SCRIPT` | ya |
| `kit/paint.tsx` | `Defs` (grain, brush, gradien), `Grain`, `Sparkle`, `Heart`, `Star5`, `PaintSplat` | ya |
| `kit/frame.tsx` | `Border`, `Stripes`, `Bolts`, `Planks`, `PaintedBoard`, `paintArea` | ya, inti gaya |
| `kit/lettering.tsx` | `Letter`, `ScriptLine`, `CharLetter`, `SwapLetter`, `ScriptWipe` | ya, inti gaya |
| `kit/body.tsx` | `Limb`, `Hand`, `Arm`, `Legs`, tipe `HandP` | ya |
| `kit/face.tsx` | `Eye`, `Brow`, `Mouth`, `Shades`, `Highlight` | ya |
| `kit/characters.tsx` | `Tiger`, `Pose`, `basePose`, pola tokoh baru | ya / tiru polanya |
| `kit/props.tsx` | `ToaSide`, `ToaFront`, `Brush`, `PaintCan`, `Bulb` | ya |
| `kit/vehicles.tsx` | `Truck`, `Motor`, `MotorBox`, `Bonnet`, `BonnetBig` | ya |
| `kit/scenes.tsx` | `Road`, `Landscape`, `FishPanel`, `BandSky` | ya |
| `kit/caption.tsx` | `SignCaption` + tipe `Cap`, `CornerTag`, `boardStyle`, `StripeRule` | ya |
| `kit/motion.ts` | `talk`, `persp`, `shake`, `between`, `clamp01` | ya |
| `stories/macan-bak-truk.tsx` | cerita contoh 30,7 detik + still `MacanCover` | contoh pola panjang |
| `stories/uji-papan-warung.tsx` | cerita uji 11 detik (papan warung, tokoh baru Jago & Tahu) | contoh pola pendek |
| `stories/pilot.tsx` | pilot 9 detik (kepala macan, kamera mundur) | referensi |
| `entry.tsx` | `Contoh`, `Sampul`, `Uji`, `Cerita`, `Pilot` | daftarkan cerita baru di sini |
