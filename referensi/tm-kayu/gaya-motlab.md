# Gaya 25 — Mainan Kayu

Ringkas: 3D sungguhan yang terlihat seperti foto mainan kayu di atas meja: balok, roda, dan tokoh pasak (peg doll) bersudut bulat, serat kayu jelas, cat mengilap yang terkelupas di tepi. Cahaya siang hangat dari jendela, bayangan lembut, dan ruang tajam sempit (depth of field) membuat semuanya terasa kecil dan bisa dipegang. Mainan bergerak seperti sedang dimainkan: meloncat kecil, bergoyang di rodanya, roda berputar tepat sesuai jarak.

Cocok untuk: konten anak dan PAUD (berhitung, warna, huruf, bentuk, kebiasaan baik), dongeng ramah keluarga, promo toko mainan. Tidak cocok: topik dewasa atau serius, data, berita, apa pun yang seram.

## Palet
- Kayu (dasar / terang / gelap / serat): beech `#ecc99a` `#f6ddb7` `#d4a571` `#b47d48`; walnut `#7c4a2b` `#9b6640` `#5a3219` `#3a1d0d`; oak meja `#d7a468` `#e6bb84` `#bb8448` `#94602f`; cherry `#c07a4d`.
- Cat angka 1–5: merah `#e2453a`, oranye `#f2961c`, hijau `#3aa65a`, biru `#2f84d4`, ungu `#8a59cf`.
- Tokoh: kuning anak bebek `#ffd23c`, putih Mama `#fbf5ea`, paruh `#ff8a1c` / rahang `#f07414`, mulut dalam `#9e2a22`, pipi `#ff8f8a`.
- Dunia: papan main mint `#a9dcc4`, jalan krem `#f6e7c6` dengan garis putus `rgba(150,95,50,.55)`, dinding gradien `#fff6e4` → `#f1e0c3` → `#dcc4a0`, latar `#efe2cc`.
- Papan caption: kayu `#f2d6ab` → `#e6c08c`, bingkai 7 px `#b07a43`, tebal bawah 16 px `#8f5c2e`, teks kecil `#7a4a24`.
- Cahaya pagi: matahari `#ffe6c2`, langit `#fff3df`, pantulan tanah `#caa078`, isi dingin `#dfe8ff`. Sore: matahari `#ffc58a` dari rendah.

## Tipografi
- Fredoka 600–700 saja (bulat, ramah anak), untuk caption, papan kata, dan angka yang dicat di balok.
- Kata besar di papan 150 px 700; baris kecil di papan 52 px 600; angka di manik penghitung 70 px 700.
- Caption transkrip 68–72 px 700. Tidak ada teks di bawah 50 px.

## Gerak & kamera
- Lensa mainan: fov 30, kamera sedikit di atas mainan seperti foto produk mainan. Dekat: mundur 0,7–1,4, ke samping 4,4–5,4, tinggi 2,5–3,2 satuan, target y 1,2–1,3. Lebar: mundur 5,8–6,4, samping 3,4–3,6, tinggi 4,9–5,4, target y 1,55.
- Ruang tajam: `focus` = tokoh yang sedang beraksi, `aperture` 12–16 untuk dekat, 6–8 untuk lebar, blur maks 16 px. Pindah fokus = tarik fokus bersamaan dengan geser kamera.
- Kamera dari kunci ber-easing + drift kecil (x 0,04·sin(f·0,021), y 0,03·sin(f·0,017)). Tidak ada orbit, tidak ada potong keras.
- Loncat: parabola `h·4u(1−u)` selama 10–14 frame; loncat beruntun tingginya turun 18 % tiap loncat. Setelah mendarat: penyok-pulih `1 − 0,14·e^(−0,28u)·cos(0,75u)` selama 16 frame.
- Kendaraan: pusat roda = jari-jari (roda selalu menyentuh lantai); putaran roda = jarak ÷ jari-jari; saat meloncat badan naik penuh, roda hanya 40 %.
- Tokoh tidak pernah diam: kedip 5 frame tiap 70–110 frame (beda per tokoh), kepala menoleh/mendongak/miring, sayap mengepak, paruh "kwek" buka-tutup 2× tiap 7 frame, goyang di roda.
- Pop papan: skala 0 → 1 dalam 10 frame easeOutBack(1,8), goyang ±1,2° yang meluruh; keluar 7 frame.
- Benda pengisi: manik kayu berjatuhan dan memantul, menara cincin, pohon bola/kerucut, rumah mainan, balok polos.

## Tempo & struktur
Durasi 35–60 dtk, kalimat anak 4–8 kata, ±2 kata/dtk, beat 3–4 dtk (45 dtk ≈ 12–13 beat). Pakai ulang meja, jalan, dan tokoh yang sama di semua beat.
- 0–2 dtk hook: mainan meluncur masuk atau meloncat sambil "kwek", papan caption sudah di frame 0.
- Isi: satu hal baru per beat (satu angka, satu warna, satu huruf): tokoh masuk → aksi → papan kata besar pop → manik penghitung bertambah. Tiap 3 beat satu variasi kamera (dekat → lebar → dekat dari sisi lain).
- Rehook: kuis kecil ("Yang mana warna merah?") lalu jeda tenang ±1,5 dtk supaya anak sempat menjawab, baru jawabannya.
- Momen kunci ±2,5 dtk: hitung ulang semua (manik menyala satu per satu), lalu semua tokoh bersorak dan manik berjatuhan.
- Penutup: shot lebar semua mainan di jalan, ajakan sederhana ("Ayo hitung lagi bareng!"), kalimat penutup dari data/brand.json.

## Caption & teks layar
- Caption transkrip = papan kayu kecil: lebar maks 900 px, sudut 54 px, bingkai 7 px `#b07a43`, bawah tebal 16 px `#8f5c2e`, kilap atas krem; teks Fredoka 700 70 px cokelat `#7a4a24`, kata kunci (angka, warna) diwarnai catnya. 2–4 kata, satu baris, frasa dari `transcript.json`; tanpa karaoke, frasa muncul utuh dengan pop papan.
- Saat kata kunci diucapkan, papan yang sama berganti ke papan kata besar (150 px, lingkaran angka bercat 0,95× ukuran huruf di kiri) selama 1–1,5 dtk.
- Manik penghitung (5 manik 104 px, kosong = putus-putus `rgba(140,90,45,.55)`) di atasnya kalau topiknya berhitung.
- Letak: manik y 330–450, papan caption y 480–660 (zona teks 300–700). Kepala tokoh di y 800–1300, badan dan roda sampai y ±1750. Papan tidak boleh menutupi kepala; kalau tumpang, naikkan target kamera atau mundurkan kamera.
- Papan pertama sudah tampil di frame 0. Zona aman: atas 180, bawah 1540, kiri 70, kanan 930.

## Suara
- Speko gaya **ceria** (hangat, pelan, jelas untuk anak; jeda setelah pertanyaan).
- Musik: marimba/xilofon + ukulele + glockenspiel 100–110 BPM, ringan, ±18 dB di bawah suara.
- SFX: ketukan kayu (tick/tap kayu) setiap mainan mendarat, pop untuk papan dan manik, derak roda halus saat meluncur, "kwek" (pop bernada), denting kecil saat jawaban benar, riser pendek sebelum hitung ulang, gemerincing manik jatuh di penutup.

## Wajib
- Frame 0 sudah ada mainan bergerak dan papan caption; bukan judul diam.
- Tiap tokoh beraksi tiap saat (kedip, kepala, sayap, goyang) dengan ekspresi yang cocok: gembira saat bergabung.
- Roda menyentuh lantai, mainan tidak tembus papan atau satu sama lain. Hitung sayap, mata, roda tiap shot.
- Satu titik fokus tajam (tokoh yang beraksi), latar kabur; shot lebar pakai aperture kecil supaya semua terbaca.
- Caption di y 300–700 dan tidak menutupi kepala tokoh; tokoh tidak terpotong tepi kiri/kanan.
- Teks minimal 50 px dan terbaca saat frame diperkecil ke lebar 360 px. Bahasa sederhana untuk anak.
- Luar ruangan tetap "di meja": papan hijau (rumput) atau biru (sungai) + pohon mainan, tidak pernah alam sungguhan.

## Jangan
- Jangan sisi datar low-poly, tokoh 2D, lempung, kayu tanpa serat, atau cat tanpa kilap dan tanpa kelupas.
- Jangan paruh atas-bawah sama besar (terlihat seperti burger): rahang bawah lebih kecil dan terselip.
- Jangan semuanya tajam (aperture terlalu kecil) atau semuanya kabur (`focus` bukan di tokoh).
- Jangan orbit, potong keras, suasana seram, atau warna neon.
- Jangan `Math.random()` atau jam; semua dari `t` dan seed.
- Jangan menjalankan `npm`, `remotion`, atau perintah apa pun dari `asli/`.

## Membangun di motlab
- **three.js** dari `templates/template-three.html`: ubah `W = 1080, H = 1920` (dan CSS kanvas ke 9:16). Lensa DOF menggambar adegan ke render target, lalu caption digambar di kanvas 2D `#c` setelah salinan WebGL.
- Port dari `asli/kode/kayu/`:
  - `kit/wood.ts` → tekstur kanvas 512 px: serat dan cincin tahun (`woodCanvas` per spesies), cat terkelupas (`paintCanvas` + `chipPath`), muka balok angka (`numberFaceCanvas`, dibuat SESUDAH font siap), bump dari tekstur. Material: kayu `MeshPhysicalMaterial` roughness .58, clearcoat .25 (cr .45), bump 1,2; cat roughness .32, clearcoat .9 (cr .12), bump 2,2; mengilap roughness .25, clearcoat 1 (cr .08); muka angka roughness .5, clearcoat .45. Simpan di cache per warna, jangan buat material baru tiap frame.
  - `kit/toys.tsx` → `PegDuck` (badan = satu `LatheGeometry` profil 10 titik; kepala bola r 0,152 terpisah supaya bisa menoleh; mata bola gepeng + kilau, pipi, paruh dua bagian, sayap elipsoid berengsel di bahu, syal torus, ekor kerucut), `Wheel`, `NumberCar` (balok 0,6 bersudut bulat), `MamaCart`, `Rope`, `ToyTree`, `ToyHouse`, `RingTower`, `PlainBlock`, `Bead`.
  - `kit/world.tsx` → `SoftRoom` (RoomEnvironment lewat PMREM, intensitas .45), `DaylightRig` + `MORNING` (matahari dari [−4, 7, 2,5] daya 2,6, hemisphere 1,05, isi biru .35), `Tabletop` (meja papan oak, papan mint, jalan bercat, dinding krem).
  - `kit/lens.tsx` → shader DOF apa adanya (64 sampel golden-angle dari depth, tone map ACES, hangat ×(1,03, 1, 0,95), vinyet .32). Karena shader sudah melakukan ACES + sRGB, set `toneMapping = NoToneMapping` pada renderer.
  - `kit/motion.ts` → `hop`, `hops`, `squash`, `quack`, `blink`, `bez`. `kit/overlay.tsx` → `WordPlaque` dan `BeadCounter` digambar ulang dengan canvas 2D (gradien serat, `roundRect`, bayangan tebal).
  - `stories/bebek.tsx` → pola saja: tata letak jalan, jadwal masuk tiap tokoh, kunci kamera, pose per frame.
- Font: `get_font.py get "Fredoka" "wght@600;700"`; tunggu `'700 150px "Fredoka"'` di `ready` sebelum membuat tekstur angka.
- Kinerja (GTX 1650): shadow map 1024 (bukan 2048), hanya matahari yang memberi bayangan, `PCFShadowMap` dengan `shadow.radius` 4–6 (three 0.186 tidak punya lagi PCFSoftShadowMap). Lathe 32 segmen, bola 24×16, tekstur 512 px, maks ±7 tokoh di layar. DOF 32 sampel untuk pilot, 48–64 untuk render akhir; render target tanpa MSAA atau `samples: 2`. `SUB = 1` (mainan bergerak pelan, tidak perlu blur gerak).

## Contoh frame
- `asli/contoh-1.jpg` — tiru: manik penghitung 1–5 di papan kayu di atas, papan caption "Ayo berhitung! / Kwek! Ikut Mama!" (kata besar biru), Mama Bebek pasak putih bertopi merah dan syal biru di gerobak walnut beroda tajam di kanan bawah, menara cincin warna-warni kabur di belakang, dinding kayu krem kabur, jalan krem bergaris putus di papan mint.
