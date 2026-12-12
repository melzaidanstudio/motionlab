# Gaya 48 — Potongan Tanah 3D

Ringkas: Diorama 3D semi-realistis yang diiris seperti kue. Muka depan dan muka kanan tanah terpotong sehingga lapisan tanah terlihat (rumput, humus berakar, lempung, pasir-kerikil, batu, garis air tanah), sementara ke belakang dan ke kiri dunia berlanjut sampai kabut. Di atas irisan, orang-orang kecil berbadan kapsul membangun sesuatu langkah demi langkah dengan lompatan waktu; apa pun yang terjadi di bawah tanah (lubang, pondasi, pipa, air) tampak di penampang. Dibangun dengan three.js.

Cocok untuk: proses bangun atau renovasi, sumur dan sumur resapan, septic tank, kolam, drainase, pondasi, edukasi banjir dan air tanah, konten kontraktor dan toko bangunan. Tidak cocok: cerita tanpa kerja fisik di tanah, interior penuh, data dan tabel, close-up wajah.

## Palet
- Langit siang (gradasi atas ke bawah): `#8EB8D8` → `#D7E6EE` → `#F4E6CC`; mendung: `#56636F` → `#8A949B` → `#AEB2AD`. Di bawah irisan gradasi coklat gelap `#7A6450` → `#3A2A20`.
- Rumput `#6E8F3A` (kering `#8C9A4A`). Lapisan tanah dari atas: humus `#4A3222`/`#5C3E28` dengan akar `#C9A27A`, lempung `#A2603A`/`#B87448`, pasir `#C8A06A`, kerikil `#8E8576`, batu `#6C6E72`/`#55585E`, tanah urug `#6A4A33`.
- Air: sungai `#4F7F7A`, banjir keruh `#C9A66A` (opasitas ±0,6), buih `#E9E2D2`, tanah jenuh air diberi tint `#2A5A78` (±30 %) + garis putus-putus air tanah putih.
- Bahan: beton `#B9B5AC` (basah/gelap `#8F8B83`), besi `#7A4B32`, kayu `#A87444`/`#C99862`/`#6E4527`, bambu `#D2B26E`/`#A5833F`, seng `#A9B0B4` (karat `#9A5A34`), bata `#B5532F` dengan nat `#D8CDBB`.
- Tokoh: kulit `#C98E62`/`#B07A50`/`#D9A27A`, rambut `#1E1A18`, baju `#2F6E8E`/`#D06A2C`/`#E3C23A`/`#7C4B8C`/`#3E7F55`, celana `#3A3F4A`/`#5A4A3A`, jilbab `#C2546A`, helm proyek `#F2B705`.
- Layar: tinta `#24170F`, aksen kuning `#F2B705`, kertas `#FFF7E8`, bahaya `#E0533D`, aman `#3FA463`.

## Tipografi
- Caption: Archivo Black 400, huruf kecil semua, putih `#FFFFFF`, garis tepi coklat tua `#24170F` 12–14 px (`strokeText` dulu lalu `fillText`), bayangan keras 10 px ke bawah warna sama + bayangan lembut 24 px α .35. Ukuran 92–110 px (kata pendek boleh sampai 150 px).
- Pil langkah: Barlow Condensed 800, 38 px, spasi huruf 3 px, "LANGKAH 2/6" + titik progres (lingkaran 14 px, tepi 3 px), latar kuning `#F2B705` tinta `#24170F`; nada bahaya: pil `#E0533D` teks putih; nada aman: pil `#3FA463` teks putih (tepi caption ikut jadi `#1D2C3A` / `#1F4A2E`).
- Pil lompatan waktu: Barlow Condensed 800, 40 px, latar `rgba(36,23,15,.82)`, teks `#FFF4DD`, ikon jam 44 px dengan jarum kuning berputar.

## Gerak & kamera
- Satu arah kamera untuk seluruh video: arah `DIR = [0.45, 0.27, 0.85]` (3/4 depan-kanan, agak tinggi), posisi = titikPandang + DIR × jarak, fov 32. Kedua muka potongan (depan dan kanan) sama-sama terlihat.
- Langkah sempit (gali, pondasi): jarak 11–13 m, titik pandang di permukaan tanah. Langkah tinggi (dinding, atap): 17–20 m. Garis tanah selalu di tengah layar (y ±800–1000).
- Tiap beat: satu dorong pelan (jarak berkurang 0,5–1,5 m, easeInOutCubic) atau bingkai ulang. Tidak ada orbit, tidak ada goyang tangan.
- Pindah posisi kamera hanya di bawah kilat lompatan waktu: kilat krem lembut (radial `rgba(255,250,235,1)` → `rgba(255,240,215,.6)`, puncak α .72) naik 8 frame, turun 7 frame; pil waktu ("kembali ke awal", "+3 hari", "beberapa bulan kemudian") tampil ±1 dtk.
- Bagian bangunan muncul dengan nilai 0..1 per bagian (`HouseState`): tiang berdiri dari rebah, papan turun ke tempat, lembar seng turun mengikuti lereng atap. Gumpalan tanah dilempar dari sekop dengan lintasan parabola.
- Matahari bergeser sedikit tiap lompatan waktu (`sunShift`) supaya terasa hari berganti. Hujan: langit mendung, garis hujan 2D, riak di air, kilat; tetap terang.
- Vignet halus: radial α 0 di 55 % → `rgba(20,12,6,.28)` di tepi.

## Tempo & struktur
Video 35–60 dtk, beat 3–4 dtk (±12–14 beat). Satu dunia, satu lokasi kerja; variasi dari langkah kerja dan jarak kamera, bukan dunia baru.
- Beat 1 (0–3 dtk) hook: hasil akhir atau masalahnya dulu (air naik di bawah rumah, sumur kering, halaman tergenang) dan sudah bergerak di frame 0, caption tampil di frame 0, pil merah berisi pertanyaan.
- Beat 2: kilat + pil "kembali ke awal", tanah kosong dengan rumput.
- Beat 3–10: 4–7 langkah kerja, tiap langkah 1–2 beat (lebar: semua tokoh beraksi; lalu dorong ke detail bawah tanah). Tiap langkah ganti pil "LANGKAH n/N".
- Beat 11–12: kejadian akhir yang terlihat di irisan (hujan, air naik, air meresap, pipa mengalir).
- Beat 13–14: penutup nada aman (hijau), orang-orang di hasil kerja, shot mirip hook (terasa loop).
- Naskah: kalimat utuh 6–14 kata, satu langkah = satu ide. Tanpa angka teknik yang tidak pasti (ukuran besi, mutu beton); kalau ada angka, harus bersumber.

## Caption & teks layar
- Caption dari `transcript.json` lewat `scenes/caption.js`: 2–4 kata, satu baris, gaya Archivo Black di atas, masuk dengan pegas (skala 0,6 → 1, putar −4° → 0) ±0,25 dtk.
- Letak: pusat y ±1400 (rentang 1330–1480), di atas lapisan kerikil/batu, bagian layar yang paling tidak penting. Tidak pernah menutupi tokoh atau lubang galian; kalau aksi turun ke bawah, naikkan titik pandang kamera, bukan caption.
- Pil "LANGKAH n/N" tepat di atas caption (y ±1260). Pil lompatan waktu di atas (y ±300). Tidak ada teks lain.
- Zona aman: atas 180, bawah 1540, kiri 70, kanan 930.

## Suara
- Speko: **tenang** (jelas, runtut, seperti tukang senior menjelaskan) untuk edukasi; **semangat** untuk konten toko bangunan/kontraktor.
- Musik: akustik ringan + perkusi kayu, hangat dan optimis, ±−20 dB di bawah suara; berubah mendung di bagian hujan.
- SFX: sekop menancap + gumpalan tanah jatuh, palu "tok-tok", adukan dituang, papan diletakkan, seng dipaku; tiap lompatan waktu: whoosh lembut + detak jam; hujan, guntur pelan, gemericik air naik; "ding" kecil di penutup aman.

## Wajib
- Garis tanah dan penampang terlihat di setiap beat; kejadian penting bawah tanah benar-benar tampak dalam irisan.
- Lubang yang terbelah muka depan punya takik di muka depan DAN lubang di permukaan.
- Tiap tokoh beraksi (gali, tuang, angkat, palu, pikul, tunjuk); tangan memegang gagang; kaki menapak; dua tangan, dua kaki, satu kepala.
- Kamera dari arah yang sama; pindah hanya di bawah kilat lompatan waktu.
- Banjir dan hujan tetap terang: air keruh lebih terang dari tanah di belakangnya, exposure tetap.
- Tiang pakai tekstur serat vertikal (`postTex`), bukan tekstur papan.

## Jangan
- Jangan kamera terlalu dekat sampai bangunan terpotong dan irisan hilang.
- Jangan orbit, jangan goyang kamera, jangan pindah sudut tanpa kilat.
- Jangan caption di atas menutupi tokoh di teras atau lantai.
- Jangan banjir gelap pekat; jangan turunkan cahaya langit saat hujan.
- Jangan tiang/papan menembus badan pengangkat (taruh pengangkat 0,5 m di belakang garis tiang).
- Jangan lembar atap meluncur dari balik bubungan; turunkan dari atas mengikuti lereng.
- Jangan pakai balok pastel melayang (itu gaya lain) atau rumah putih tanpa tanah.

## Membangun di motlab
- Pakai **three.js** dari `templates/template-three.html`. Ubah `W, H` jadi 1080 × 1920, `END` = durasi narasi. Langit: gambar gradasi di `#c` dulu lalu render three.js dengan `alpha: true` + `setClearColor(0, 0)`, atau jadikan `scene.background` sebuah `CanvasTexture` gradasi. `scene.fog = new THREE.Fog(warnaCakrawala, 20, 60)`.
- Port dari `asli/kode/potongan/kit/`:
  - `palette.ts` → objek `PAL` di atas (hex sama persis).
  - `textures.ts` → tekstur prosedural canvas 2D jadi `THREE.CanvasTexture`: `strataTex` (muka potongan: humus tebal ±0,42 m dari permukaan, lempung sampai ±−1,75 m, pasir-kerikil sampai ±−2,55 m, lalu batu), `soilTex`, `backfillTex`, `concreteTex`, `brickTex`, `plankTex`, `floorTex`, `bambooTex`, `zincTex`, `grassTex`, `dirtTex`, `postTex`. Ganti `random()` Remotion dengan hash berbiji (mis. mulberry32) agar deterministik.
  - `GroundBlock.tsx` → `World` (x0, x1, zBack, z1, bottom, `profile` titik permukaan; sungai = titik di bawah 0) jadi `THREE.Shape` dari garis muka depan (dengan takik lubang) lalu `ExtrudeGeometry`; lubang = kotak `BackSide` bertekstur tanah yang dalamnya ikut `dig` 0..1; `waterTable` menggelapkan tanah jenuh.
  - `Water.tsx` → air dalam potongan + `RainRings`. `Worker.tsx` → rig kapsul (paha 0,42, betis 0,42, lengan atas 0,27, lengan bawah 0,25 m; tinggi panggul dihitung dari sudut kaki), wajah kecil (mata, alis, mulut), `Look` (helm, caping, peci, jilbab, anak skala 0,62), aksi `dig/hammer/pour/walk/wave/point/hold` sebagai fungsi dari `t`; benda di tangan lewat slot `holdR/holdL/shoulder`.
  - `Props.tsx` (sekop, palu, ember, papan, tiang, tumpukan bata, gerobak, tangga), `Building.tsx` (`HouseState` 0..1 per bagian), `Scene.tsx` (`camAt` kunci ber-easing, `Lights`, `Rain`, `Kampung` + pohon icosahedron flat), `Overlay.tsx` (`StepCaption`, `TimeJump`, `Vignette` digambar 2D di `#c` setelah salinan 3D).
  - `stories/rumah-panggung.tsx` sebagai contoh susunan `WORLD`, `SPEC`, `STEPS`, `JUMPS`, `houseAt/groundAt/waterAt/weatherAt`, `CAM`, `cast(t)`; ganti frame tetap dengan waktu beat dari `window.WAKTU`.
- Font: Archivo Black (400) dan Barlow Condensed (600, 800) dari Google Fonts lewat `get_font.py` ke `assets/fonts/`, tunggu `document.fonts.load` di `ready`.
- Performa (GTX 1650): satu lampu matahari ber-bayangan, `shadow.mapSize` 1024 (bukan 2048), kamera bayangan ±9 m di sekitar lokasi kerja, `PCFShadowMap`; hanya tokoh, bangunan, dan properti yang `castShadow`, kampung latar tanpa bayangan. Kapsul tokoh 4×8 segmen, pohon icosahedron detail 1, tekstur maks 1024–2048 px dibuat sekali. Maks ±8 tokoh. `SUB = 1` (kamera pelan, tidak perlu blur gerak).

## Contoh frame
- `asli/contoh-1.jpg` — tiru: tiga pekerja kapsul (satu berhelm kuning, satu bercaping) menggali di tanah lapang berumput, irisan depan memperlihatkan humus berakar, lempung oranye, kerikil berbintik, batu abu bersudut, dengan garis putus-putus air tanah; rumah panggung kayu dan pohon low-poly di latar yang memudar ke kabut; pil gelap "kembali ke awal" ber-ikon jam di atas; pil kuning "LANGKAH 1/6" dan kata putih tebal bertepi coklat di sepertiga bawah, di atas lapisan batu.
