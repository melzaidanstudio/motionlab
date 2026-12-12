# Gaya 45 — Karakter 3D Game

Ringkas: Skit komedi sehari-hari dengan orang 3D semi-realistis yang terlihat seperti tokoh cutscene game dunia terbuka konsol lama: proporsi sedikit gempal, siluet bersisi halus (sedikit segmen), tekstur dicat tangan (lipatan baju, batik, flanel, jeans), wajah dicat per ekspresi, akting agak kaku (pose ditahan lalu pindah cepat), di tempat nyata Indonesia (warung, gang, kabel listrik kusut, tembok semen) di bawah matahari hangat. Bahasa layarnya bahasa reel komedi: kata putih bergaris hitam tebal yang meletup, efek bunyi kecil miring berwarna, close-up reaksi dengan zoom cepat, pindah shot dengan whip.

Cocok untuk: storytime komedi, plot twist sehari-hari, reaksi lucu, "tipe-tipe orang di warung", iklan bercerita ringan, salah paham antar tokoh. Tidak cocok: penjelasan ilmiah detail, data, tutorial, topik serius/duka, cerita yang butuh banyak tempat berbeda.

## Palet
- Kulit: sawo `#b97a52` (bayangan `#7d4a2c`, terang `#d39a6e`, bibir `#8c4636`), kuning langsat `#d8a27a` (`#a26e4c`), gelap `#9a6040` (`#5f3520`)
- Baju contoh: singlet marun `#8e1f2b` sablon `#f4e8cf`, batik kawung `#7a4a22` / `#2c170b` / `#e4c58c`, flanel `#a8262a` / `#1d1a1c`, jeans `#35507a`, chino `#c2ab82`, celana olahraga `#1f2124` strip `#e9e4d8`
- Tempat: tembok semen `#b9b09e`, cat bawah tembok warung hijau `#3e8c6c`, rumah tetangga kuning `#e8d68e`, jalan cor `#a59e90`, papan nama biru `#1f5f9c`, seng `#8e9496` karat `#8a4f25`
- Cahaya SIANG: matahari `#ffe1b0` kuat 3,1 dari depan-kanan atas, langit `#cfe3ff`, pantulan tanah `#a88a62`, kabut `#efe3c8` (16-48 m). SORE: matahari `#ffb36b` rendah, langit `#f6cfa0`, kabut `#f3c99a`
- Grade akhir: vinyet radial `rgba(40,20,5,.42)` multiply di tepi + lapisan hangat `rgba(255,214,150,.10)` soft-light (seperti tangkapan layar game)
- Caption putih `#ffffff` garis hitam `#000`; kata penutup boleh kuning `#ffe14a`. Efek bunyi: kuning `#ffd23a`, pink `#ff8fb0`/`#ffb4c8`, putih; garis `#111`

## Tipografi
- Caption: **Montserrat** 900, KAPITAL, putih, garis hitam 10 % ukuran huruf (`strokeText` lalu `fillText`, `lineJoin = 'round'`) + bayangan keras ke bawah 8 % ukuran `rgba(0,0,0,.85)`, spasi -1 px.
- Efek bunyi: **Bangers** 70-110 px, miring ±6-12°, bergetar ±2°, garis `#111` 9 %: "MUACH!", "meong~", "BRAK!", "PLAK!", "hahaha!".
- Papan nama warung, sablon baju, kemasan (tekstur kanvas): **Oswald** 600-700. Semua nama, merek, nomor di tempat fiktif.

## Gerak & kamera
- Tokoh: rangka akar → panggul → pinggang → dada → leher → kepala; bahu → siku → pergelangan → telapak + 4 jari (3 ruas) + jempol; pinggul → lutut → pergelangan → sepatu. Badan, kepala, lengan, kaki = `LatheGeometry` 9-14 segmen (siluet bersisi halus khas game lama). Kepala sedikit besar supaya ekspresi terbaca di HP.
- Wajah = tekstur kepala yang dicat per ekspresi: `netral, cium, senyum, kaget, takut, teriak, ketawa, marah, malu, sombong`, masing-masing ada versi kedip. Hidung kerucut 4 sisi + telinga 3D.
- Akting cutscene: pose kunci ditahan lalu pindah cepat (`track`), plus hidup tiap frame: kedip 3 frame tiap ±3-4 dtk (beda per tokoh), napas, kunyah, menoleh, gemetar (`shiver`), tertawa. Lompatan = busur parabola, kaki menapak otomatis (tinggi akar dari sudut kaki, atau tinggi dudukan).
- Pose siap pakai: lengan `bisep`, `tepukLengan`, `angkatTinggi`, `kepalDagu`, `peluk`, `tutupMuka`, `tunjuk`, `jempol`, `pegangPerut`, `gelasMinum`, `gigit`; kaki `berdiri`, `kuda`, `duduk`, `jongkok`, `jinjit`.
- Kamera shot: posisi/tatap/fov awal → akhir (dorong pelan), napas genggam kecil (±8 mm). fov 33-56; layar tegak sempit, jadi dua orang = kamera serong supaya berjajar dalam kedalaman, bukan berdampingan.
- `punch`: zoom reaksi, fov menyempit dalam 6-7 frame (easeOutCubic + lewat 12 %) ke 16-28° sambil menggeser tatap ke wajah.
- Pindah shot SELALU `whip`: total 8 frame (4 keluar + 4 masuk), tatap menyapu 1,1× jarak ke samping, roll ±0,05 rad, blur arah gerak horizontal (setara blur 38 px). `shake` untuk lompatan/benturan (amplitudo 0,006-0,03 m, meluruh). Tidak ada potong keras tanpa gerak.

## Tempo & struktur
Durasi 35-50 dtk, ±12-14 shot/beat 3-4 dtk, satu tempat dipakai ulang dengan sudut kamera berbeda:
- Beat 1 (0-2 dtk) hook: tokoh sudah beraksi di frame 0 (menepuk lengan, menoleh) + kata caption pertama sudah meletup + efek bunyi.
- Setup (beat 2-4): siapa dan apa yang ia banggakan/rencanakan, medium 3/4 dan dari balik bahu teman, satu `punch` ke muka sombong.
- Pemicu (beat 5-6): kamera rendah, kejadian datang (kucing, telepon, tamu). Satu jeda tegang ±1,5 dtk.
- Reaksi (beat 7-10): close-up kaget dengan `punch`, lebar untuk aksi fisik (lompat, jatuh, muncrat) dengan `shake`, teman tertawa.
- Punchline (beat 11-13): sudut serong rendah, kalimat penutup 2 baris ("OTOT BAJA / NYALI KERUPUK"), kejadian kecil terakhir sebagai loop.
- Narasi bercerita (orang ketiga) atau sebagai tokoh; kata yang paling lucu jatuh tepat saat punch/whip.

## Caption & teks layar
- Caption dari `transcript.json` dalam potongan pendek 1-3 kata (maks ±14 huruf per baris, 2 baris bila perlu), Montserrat 900 110-150 px (kata pendek boleh sampai 200 px untuk punchline), meletup skala 35 % → 118 % → 100 % dalam 9 frame (easeOutBack), keluar 4 frame mengecil + pudar.
- Posisi per shot, di bagian layar tanpa wajah: **pita atas y 420-640** atau **pita bawah y 1240-1460** (pilih saat menulis rencana shot dari posisi wajah di still). Tidak pernah menutupi wajah atau tangan yang sedang beraksi.
- Efek bunyi Bangers kecil di dekat sumbernya (x 120-920), 0,5-1,5 dtk, bukan bagian transcript; boleh lebih dari satu per shot.
- Teks penting di x 70-920 (lebar caption maks 850 px), y 240-1540.

## Suara
- Speko gaya **ceria** untuk storytime komedi (santai, ada jeda sebelum punchline); bagian heboh boleh ditulis dengan tanda seru, tidak berteriak.
- Musik: beat komedi ringan (pizzicato/funk kecil), berhenti mendadak 0,3 dtk tepat sebelum punchline lalu masuk lagi, ±14 dB di bawah suara. SFX sesuai kata efek bunyi: tepuk "plak", whoosh tiap whip, "dug" zoom punch, meong, brak/benturan, tawa kecil, cipratan es teh, ting kilau sombong. Rekam kata efek bunyi = SFX yang benar-benar terdengar.

## Wajib
- Tiap tokoh beraksi tiap frame (kedip, napas, kunyah, menoleh, tertawa, gemetar); ekspresi sesuai situasi.
- Hitung tiap still: dua lengan, dua kaki, satu kepala per tokoh; tangan benar-benar menggenggam benda (gelas tetap tegak); kaki menapak lantai/dudukan, tidak tembus.
- Semua tokoh penting masuk frame layar tegak; close-up reaksi wajah terlihat, tidak tertutup lengan atau tiang.
- `ContactShadow` di bawah tiap tokoh, benda, kaki bangku; `WallAO` di kaki dinding. Latar berlapis (jemuran, motor, papan nama, kabel), tidak datar.
- Pindah shot selalu whip atau zoom; frame 0 sudah ada aksi.
- Gerak hanya dari `t` dan acak ber-seed.

## Jangan
- Jangan boneka pasak kayu, diorama pastel low-poly, atau tokoh 2D di ruang 3D; ini manusia 3D utuh bersendi.
- Jangan potong keras tanpa gerak; jangan kamera diam tanpa napas.
- Jangan caption panjang satu kalimat penuh; jangan caption di atas wajah.
- Jangan bintik kulit kuat (α ≤ .07); jangan bisep/benda tambahan terlihat seperti bola terpisah.
- Jangan tiang/kabel tepat di depan aksi (geser properti, bukan tokoh).
- Jangan nama, merek, atau nomor telepon nyata; jangan menertawakan kelompok tertentu.

## Membangun di motlab
- **three.js** lewat `templates/template-three.html` (`W = 1080, H = 1920`, `setPixelRatio(1)`). Caption, efek bunyi, grade, dan blur whip digambar di `ctx` 2D setelah salinan WebGL.
- Port dari `asli/kode/game3d/kit/`:
  - `rig.tsx` → `Character` (hierarki `Group` per sendi, lathe 9-14 segmen, bola sendi, manset/kerah lingkar kain, singlet lathe kedua dengan `alphaTest .5`, tangan 6 bentuk, `holdL/holdR` + `upright`), `CharSpec`, `Pose`, `mixPose`, `basePose`.
  - `paint.ts` → sudah canvas 2D: `paintHead` (wajah per ekspresi + kedip), `paintTorso/Limb/Hips/Singlet`, `fillFabric` (batik, plaid, jersey, denim, chino), `paintWall/Ground/Planks/Zinc/Sign/Sachets/Tin/Sky`, kucing, kerupuk; salin hampir apa adanya, ganti `random()` Remotion dengan PRNG ber-seed, gambar sesudah font siap.
  - `act.ts` (`track`, `ARM`, `LEG`, `seated`), `motion.ts` (`ramp`, `hold`, `bounce`, `blinkAt`, `shiver`, `jumpArc`), `camera.tsx` (`Shot`, `camAt` dengan whip/punch/shake, lampu pengisi `#fff1dc` .55 dari arah kamera), `cast.ts` (`BANG_KEKAR`, `PAK_KUMIS`, `MAS_PONI`), `props.tsx` (`EsTeh`, `Kerupuk`, `Bench` 0,46 m, `Kitten`), `places.tsx` (`WarungGang`, `SunRig` SIANG/SORE, `Motor`, `Gerobak`, `Cable`), `dressing.tsx` (`GangDressing`, `ContactShadow`, `WallAO`), `overlay.tsx` (`PopWord`, `Sfx`, `Grade`; blur whip).
  - Tabel shot contoh di `stories/kucing.tsx` (`SHOTS`, `Words`) sebagai pola; waktu shot dari `window.WAKTU`.
- Font: unduh Montserrat (`wght@800;900`), Bangers (`wght@400`), Oswald (`wght@600;700`) dengan `C:/Users/Zai/MotionLab/.claude/skills/motlab/scripts/get_font.py` ke `C:/Users/Zai/MotionLab/assets/fonts/`; tunggu `'900 140px "Montserrat"'`, `'400 90px "Bangers"'`, `'700 60px "Oswald"'` di `ready` SEBELUM melukis tekstur papan nama.
- Performa (GTX 1650): satu lampu matahari ber-bayangan saja, peta bayangan 2048 (1024 kalau berat), `PCFShadowMap` radius 4, kamera bayangan sempit di sekitar tokoh; benda latar jauh `castShadow = false`. Tekstur ekspresi dicat malas (hanya ekspresi yang dipakai), kepala 1024×512 maks, kain 512. `SUB = 1`; blur whip dibuat di 2D: gambar salinan frame 6-8 kali bergeser horizontal (±38 px × kekuatan) dengan α rata. Maks 3-4 tokoh di layar.

## Contoh frame
- `asli/contoh-1.jpg` — tiru: close-up dari belakang-samping cowok kekar berkulit sawo, rambut cepak dicat, hidung kerucut, singlet marun bersablon "BESI" dengan lipatan dicat, lengan kanan diangkat pamer bisep, tembok semen bertekstur dan rumah kuning berjendela teralis di belakang, caption "OTOT ASLI" putih bergaris hitam tebal di bawah tengah tanpa menutupi wajah.
