# Gaya 19 — Cat Air Dongeng

Ringkas: Halaman buku cerita bergambar yang dilukis cat air transparan di kertas cold-press: tepi basah bergelombang, pigmen menggumpal gelap di tepi, kepekatan tidak rata (mekar basah), butir granulasi, dan sela kertas putih di sekeliling benda. Di atasnya garis tinta sepia longgar dan putus-putus yang digambar ulang 10 fps sehingga "mendidih", tokoh bergerak on twos (15 fps). Ilustrasi setinggi layar dalam vinyet bertepi sobek-basah, teks serif miring di secarik kertas yang ditempel di dalam gambar, pindah shot dengan cat baru yang merembes. Cuaca dan cahaya dilukis sebagai glasir, bukan lampu.

Cocok untuk: kisah haru, kenangan masa kecil, cerita keluarga, dongeng dan buku anak, kampanye sosial yang lembut, refleksi hari besar. Tidak cocok: data/angka, produk teknologi, komedi cepat, aksi penuh ledakan.

## Palet
- Kertas `#FCF7EC`; tinta sepia (garis dan teks) `#3A2620`
- Langit hujan atas / tengah / bawah `#46507A` / `#7A84A6` / `#B8B9C8`; senja `#5E5E9E` / `#E39A7C` / `#F8CE8A`; fajar → pagi `#2A3270` → `#5E74AE`, cakrawala `#8A5E86` → `#F7CB80`
- Aspal basah `#646E8E`, trotoar `#BDBAB8`, genangan `#A7B5D2`; hujan gelap `#55658F` + hujan "dikerok" putih `#FFFFFF`
- Glasir (multiply): hujan `#3A4470` α .18, senja `#F6C987` α .14, malam nila α .5
- Benda kunci hangat: payung kuning `#F2C23A` / panel `#D9962A`; lampu & jendela menyala `#F7C766`, cahaya `#F5B860`
- Tokoh: seragam putih `#E6ECF1` / merah `#C2413A`, kulit anak `#EDB98F`, dewasa `#C98E62`, pipi `#E8806E`, rambut `#2B2230`
- Rumah: genteng `#B2614A`, dinding `#E8D2B0` `#CFD8C4` `#D7D0E2`
- Cipratan di tepi kertas: `#5C6AA8` `#E89A5E` `#C8665B` `#7FA28A`

## Tipografi
- Caption: **Fraunces Italic 500**, 60 px, tinta `#3A2620`, rata tengah, maks 2 baris, lebar maks 880 px.
- Tulisan tangan di dalam gambar (papan sekolah, papan toko, bunyi "tik-tik"): **Caveat 700**, ikut mendidih bersama garis tinta.

## Gerak & kamera
- Vinyet setinggi layar (y 44-1876) dengan tepi kertas tipis sobek-basah; ilustrasi memakai seluruh 9:16.
- Kamera `{cx, cy, z}` hanya geser dan zoom kecil ber-easing sinus: lebar z 1,1-1,2, sedang z ±1,4, dekat z ±3 (wajah). Selalu ada drift pelan.
- Garis tinta: siklus 4 gambar berganti tiap 3 frame (10 fps). Tokoh: pose dihitung dari frame yang dibulatkan ke kelipatan 2 (15 fps). Cat diam tetap halus.
- Tokoh: kepala elips besar (anak: 1 kepala ≈ ¼ tinggi), badan trapesium membulat; lengan pendek berbentuk (anak: atas 62, bawah 54, telapak 25 px dunia), siku bulat, pergelangan meramping; lengan baju menutup 40-60 % lengan atas. Lari: langkah 74-76, angkat kaki 58-60, condong 9°.
- Ekspresi berurutan: kaget = mata `wide` + mulut `o`; sedih = `sad` + `frown` lalu `wobble` + air mata; tekad = `determined` + `set` dengan anggukan; bahagia memeluk = mata tertutup + senyum. Basah (0-1) = noda gelap di baju + tetes jatuh dari rambut, siku, ujung baju.
- Hujan: goresan miring gelap + goresan putih dikerok, cat mengalir turun di langit, mahkota cipratan kecil di tanah, genangan dengan tepi mekar dan riak, kilat = 1-2 kedip putih hanya di 0,5 dtk pertama.
- Reda → senja: satu nilai `clear` 0-1 mencampur semua warna (langit nila → jingga-merah muda, genangan memantul emas, jendela dan lampu menyala, hujan menipis sampai α .04) selama 3-5 dtk.
- Transisi: **cat merembes** 0,8 dtk (24 frame): shot baru muncul dalam lingkaran yang membesar dari titik asal, tepinya digeser noise besar, dengan cincin pigmen basah (warna = warna kunci shot baru). Tidak ada potong keras.

## Tempo & struktur
Video 35-60 dtk, beat 3-4 dtk (45 dtk ≈ 12-14 beat), narasi pelan ±2 kata/dtk. 5-7 shot, satu tempat utama yang dilihat dari beberapa kamera.
- Hook 0-2 dtk: aksi sudah berjalan (hujan turun deras, anak mengangkat tas ke atas kepala), caption sudah tampil di frame 0.
- Isi: tiap beat ada perubahan kecil yang terasa (ekspresi berganti, tokoh mengambil keputusan, benda kunci muncul). Satu momen hening ±2 dtk sebelum titik balik.
- Puncak emosi di shot dekat (z ±3), lalu cuaca/cahaya berubah (hujan reda, senja) sebagai tanda lega.
- Penutup 4-5 dtk: shot lebar tokoh pulang/bersama dalam cahaya hangat + kalimat yang menyentuh.

## Caption & teks layar
- Caption dari `transcript.json` di **secarik kertas sobek-basah** yang ditempel di bidang tenang (langit/tembok): kertas `#FCF7EC` α .94 + lapis `#F3E6CC` α .35, tepi bergerigi lembut, miring -1,2°, padding 26 / 54 px, bayangan tipis `#B79A78` α .55. Di bawah teks ada sapuan kuas tipis (warna mengikuti suasana: aprikot `#F0A469`, biru sedih, kuning payung) α .6.
- Posisi: tepi atas kertas y 300, area kertas y 300-480, tengah x 540. Tokoh dan benda kunci mulai di bawah y 500: geser `cy` kamera, bukan captionnya.
- Kata muncul satu per satu di waktu katanya, dari buram ke tajam (blur 6 → 0 px dalam 0,25 dtk, seperti tinta meresap). Satu frasa 4-9 kata (maks 2 baris). Kertas tetap di tempat selama satu shot; ganti frasa = kata lama memudar 0,2 dtk.
- Zona aman: atas 180, bawah 1540, kiri 70, kanan 930.

## Suara
- Speko: gaya **tenang** (lembut, pelan, seperti membacakan buku sebelum tidur).
- Musik piano tipis atau gitar petik + cello lembut, ±15 dB di bawah suara; masuk lebih hangat di titik balik.
- SFX lembut: hujan stabil sebagai ambiens (turun saat reda), tetes, cipratan langkah di genangan, guntur jauh sekali di awal, angin kecil di setiap cat merembes. Tanpa whoosh keras.

## Wajib
- Ilustrasi memenuhi 9:16; seperempat bawah layar shot luar = jalan basah, genangan, dan pantulan dunia (tidak pernah kertas kosong).
- Setiap bidang berupa cat air basah (tepi menggelap, mekar, butir), benda dan tokoh punya sela kertas putih dan garis tinta sepia yang putus-putus dan mendidih.
- Hitung anggota tubuh: tepat dua lengan, dua kaki per tokoh. Pelukan: lengan yang tertutup disembunyikan, lengan pemeluk lewat di depan badan tokoh yang dipeluk tetapi di belakang kepalanya.
- Tangan benar-benar di gagang/benda; kepalan digambar di atas gagang. Telapak kaki di garis tanah.
- Garis tegak/datar tanpa lebar (batang payung, tiang) digambar sebagai bentuk tipis, bukan garis.
- Pindah shot selalu cat merembes.

## Jangan
- Jangan lengan seperti pipa panjang; kalau tangan tidak sampai, pindahkan benda.
- Jangan lengan baju menggembung seperti balon (lebar ≤ 1,1 × lengan, panjang ≤ 0,5).
- Jangan caption menutupi wajah atau payung/benda kunci.
- Jangan tekstur terlalu kasar seperti spons; jangan warna jenuh neon atau hitam pekat.
- Jangan lampu 3D, bayangan keras, atau efek kilau digital; cahaya = glasir.
- Jangan potong keras atau crossfade biasa.

## Membangun di motlab
- Pakai **2D canvas**. Kuncinya filter SVG asli: taruh `<svg width="0" height="0"><defs>…</defs></svg>` berisi filter dari `kit/paint.tsx` di halaman adegan, lalu gambar tiap bagian ke kanvas cadangan dan tempel dengan `ctx.filter = 'url(#wb-c1)'`. Chrome menerapkan filter SVG di canvas 2D; uji satu still dulu. Bila tidak jalan, buat ulang efeknya di canvas: geser tepi dengan peta noise ber-seed, tepi gelap = bentuk dikurangi versi blur-nya, butir = pola noise α .1-.2.
- Port dari `asli/kode/catair/`:
  - `kit/paint.tsx`: `washFilter` (tepi basah, pita tepi, mekar, granulasi, geser warna, sela kertas) dengan setelan `wa` (latar), `wb` (tokoh/benda), `ws` (cahaya/uap); `outlineFilter` (garis siluet putus, siklus 4 `boil`); filter `ik` untuk goresan tinta; `Part`, `Ink`, `Brush`. Buat set filter per zoom kamera (`z` mengubah frekuensi noise).
  - `kit/page.tsx` (`FULL_PAGE`, tepi vinyet sobek, masker + cincin cat merembes, `Splatter`, `PaperGrain`), `kit/Reel.tsx` (daftar shot, transisi, glasir), `kit/Caption.tsx` (kertas sobek `capLabel` + sapuan `capSwash` + kata meresap).
  - `kit/person.tsx` (`Build`, `Pose`, `joints`, `stepCycle`, `hangHands`, ekspresi, `wet`, `hideArm`/`overBody`), `kit/props.tsx` (`Umbrella`, `Bag` dengan titik genggam di 0,0), `kit/rain.tsx` (`Rain`, `SkyStreaks`, `Puddle`, `GroundSplash`, `Reflect`), `kit/places.tsx` (`SkyWash`, `Cloud`, `House`, `Wall`, `LampPost`, `Tree`, `Sign`, `WetRoad`), `kit/motion.ts` (`ik`, `key`, `ramp`, `stepped`, `hash`). Koreografi contoh: `stories/payung-kuning.tsx`; kucing dan interior: `cat.tsx`, `world.tsx`.
- Caption: ganti `draw()` di `scenes/caption.js` dengan kertas sobek + Fraunces Italic (kata meresap dari waktu kata transcript).
- Font: unduh Fraunces `ital,wght@1,500` dan Caveat `wght@700` ke `assets/fonts/` (lihat `references/fonts.md`); tunggu `document.fonts.load('italic 500 60px "Fraunces"')` dan `'700 48px "Caveat"'` di `window.ready`.
- Performa: filter SVG mahal. Lapisan statis (langit, rumah, tembok, jalan) per shot difilter sekali lalu disimpan (4 versi untuk siklus tinta mendidih); tokoh difilter ulang hanya tiap 2 frame (on twos). Hujan dan riak digambar tanpa filter di atasnya. Pantulan = salinan dunia dicerminkan di garis tanah, diregang tegak dan digeser gelombang mendatar.

## Contoh frame
- `asli/contoh-1.jpg` — tiru: gerbang "SD Negeri Melati" (tulisan tangan hijau) dengan pagar hijau dan atap genteng; anak berseragam putih-merah di tengah mengangkat tas biru di atas kepala dengan wajah cemas, dua anak lain tertawa; hujan miring di langit nila; seperempat bawah aspal basah memantulkan tokoh terbalik dengan genangan; kertas sobek di atas "Bel pulang. Hujan langsung deras." serif miring dengan sapuan aprikot; tepi kertas sobek dan cipratan kecil di margin.
