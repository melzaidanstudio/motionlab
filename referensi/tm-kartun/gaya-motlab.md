# Gaya 47 — Kartun Datar 2D

Ringkas: Animasi kartun 2D modern yang bersih: tokoh bertulang dari bentuk vektor bulat, warna rata dengan SATU lapis bayangan dan rim tipis, garis tepi ungu tua (bukan hitam), mulut yang bergerak sesuai ucapan, kedip, alis yang berakting, squash & stretch, ancang-ancang, dan smear frame pada gerak cepat. Latar jalan kampung kota 2D berlapis paralaks (langit sore tiga pita, gedung lilac, rumah warna permen, tiang listrik dan kabel), kamera pan/zoom kecil, dialog di balon kata yang muncul per kata. Yang menjual adalah AKTING tokoh, bukan tekstur.

Cocok untuk: komedi situasi sehari-hari, pertemuan tak terduga, cerita dua tokoh, iklan ringan dengan maskot, edukasi bertokoh (tokoh menjelaskan ke temannya), tips yang diperagakan. Tidak cocok: data/diagram padat, gaya bertekstur (komik raster, cat air), topik yang butuh benda nyata yang detail.

## Palet
- Garis tepi semua bentuk `#2B2142` (tokoh 5 satuan lokal ≈ 6 px pada skala 1,25; detail/lipatan 2,5-4); putih `#FFFDF7`
- Kulit `#F2B98E` / bayangan `#D88E68` / rim `#FFE0C2`, pipi `#F28A86`; mulut `#6B2638`, lidah `#EE7D86`
- Tokoh 1 (jaket ojek fiktif) `#2F67C8` / `#2049A0` / rim `#8DB8FF`, strip kuning `#FFC93C`, celana `#3B3A55`, visor `#9FD8F0`
- Tokoh 2 (kemeja koral) `#F0785A` / `#C9573E` / rim `#FFC2A8`, celana krem `#D9C08E` / `#B39765`, rambut `#3A2A33`, tas `#4E8F7A`
- Motor `#E8573C` / `#B93F2A`, jok `#3A3046`, ban `#2E2838`, krom `#E6E9F2`
- Langit sore tiga pita `#9AD3E6`, `#C6E7E8`, `#FFE5B8`, matahari `#FFF2C8`; gedung jauh `#B7A6D6` / `#A08FC6`
- Dinding rumah `#FFD58A`, `#9ED7C4`, `#F7B7A3`, `#C9D7F2` (bayangan `rgba(43,33,66,.16)`), atap `#D9694A` / `#B24F37`, jendela `#5C6FA8` (menyala `#FFE9A8`), pohon `#5DB37E` / `#3F8E60`
- Trotoar `#E7DCCB`, kanstin `#BDB3C9`, jalan `#6A6380`, marka `#F5EFD9`, tiang `#7D7590`, kabel `#3A3150`, bayangan tanah `rgba(43,33,66,.22)`
- Efek: smear `rgba(255,255,255,.75)`, benturan `#FFD23F` / `#FF7A45`, keringat `#8FD3FF`
- Satu arah cahaya untuk seluruh video: dari kiri atas, bayangan ke kanan bawah (arah 0,82 / 0,57).

## Tipografi
- Balon kata: **Fredoka** 700, 54-66 px, warna `#2B2142`, maks 2 baris ±20 huruf. Kata yang belum terucap tampil α .2. Label nama penutur: pil berwarna baju tokoh, Fredoka 700 ±30 px putih, garis 5 px.
- Efek bunyi (CIIIT!, DUK!, HAHAHA!): **Lilita One**, isi kuning/oranye/putih, garis `#2B2142` tebal (stroke dulu, lalu isi).
- Caption narasi: Fredoka 700 (lihat bagian caption).

## Gerak & kamera
- Tokoh bertulang: pinggul → badan (condong) → leher → kepala; bahu → lengan atas → lengan bawah → tangan; pinggul → paha → betis → sepatu (selalu rata tanah). Sudut 0 = lurus ke bawah, + = ke depan. Tampak 3/4: lengan/kaki JAUH di belakang badan dan sedikit digelapkan.
- Bayangan rata: tiap bentuk di-clip ke dirinya, diisi warna rim, lalu bayangan digeser 3,5 satuan, lalu warna dasar digeser 11 satuan ke arah cahaya, lalu garis tepi. Arah bayangan dihitung dari total putaran tulang supaya tetap di sisi yang benar.
- Wajah: mata (open, wide, squint, half, happy, closed) dengan kelopak dan pupil melirik, alis (neutral, up, high, angry, worried, skeptic), mulut viseme (X M A E O F) + ekspresi (smile, grin, frown, wavy, shock, smirk), pipi merah, keringat jatuh. Kedip otomatis tiap 70-120 frame.
- Tangan: fist, grip, open, spread, point, pinch. Tangan yang memegang/menyentuh benda WAJIB IK dua tulang ke titik benda; benda digambar, lalu tangan dekat digambar sekali lagi di atasnya.
- Squash & stretch dengan volume tetap (poros di kaki/jok); ancang-ancang 4-8 frame ke arah berlawanan, lepas dengan ease "snap", tahan, overshoot ("back"); smear 2 frame + garis laju pada gerak cepat; jalan dengan fase = jarak / panjang langkah (kaki tidak meluncur).
- Kamera `camPath` (x, y, zoom) ber-easing: lebar 1,05-1,1 → dua tokoh 1,4-1,6. Paralaks: langit tetap, gedung jauh kedalaman .25, rumah .75, jalan 1, benda depan 1,35. Punch-in kecil + guncang 8-12 px saat benturan/rem. Tidak ada orbit.
- Ganti adegan hanya dengan **Swish**: 6 pita warna rata (kuning, biru, putih, koral, mint, kuning) menyapu dari kanan ke kiri dengan garis tepi miring dan garis putih, 16 frame, adegan diganti saat layar tertutup (frame 6-9).

## Tempo & struktur
Durasi 35-50 dtk, ±12-14 beat 3-4 dtk, 1-2 tempat:
- Beat 1 (0-2 dtk) hook: aksi dalam 0,3 dtk pertama (motor mengerem dengan debu dan "CIIIT!", benda jatuh, teriakan) + balon/caption yang memancing tanya sudah tampil di frame 0.
- Beat 2-4: perkenalan dua tokoh dan tujuannya, dialog pendek bergantian.
- Beat 5-8: kejutan (sadar kenal, salah paham, rahasia terbongkar), reaksi besar (mata wide, alis high, mulut shock, keringat), punch-in.
- Beat 9-11: canggung → tawa (HAHAHA!), aksi fisik dengan ancang-ancang (tos kepalan: tarik ke bahu, snap, smear 2 frame, benturan + guncang + bunyi).
- Beat 12-14: penutup hangat/lucu, tokoh bergerak pergi dengan paralaks cepat (kalimat penutup brand bila ada).
- Rehook tiap 3-4 dtk: ucapan baru, reaksi besar, bunyi, perubahan ekspresi. Satu jeda tenang ±1,5 dtk (tatapan canggung).

## Caption & teks layar
- Naskah ditulis dengan dialog dalam tanda kutip. Saat narasi membacakan **dialog**, frasa itu tampil sebagai balon kata di atas kepala penutur (y 300-1000, ekor menunjuk mulut lewat proyeksi kamera), kata muncul tepat pada waktu kata di `transcript.json`, dan mulut tokoh itu bergerak (viseme dari huruf kata, dibagi rata di rentang waktunya). Caption bawah disembunyikan agar tidak dobel.
- Frasa **narasi** (bukan dialog): caption di pita bawah **y 1440-1530**, di atas aspal yang datar: kotak putih `#FFFDF7` radius 28, garis `#2B2142` 6 px, bayangan keras `translate(8, 10)` α .25 (seperti balon tanpa ekor), Fredoka 700 50-54 px `#2B2142`, maks 1 baris ±26 huruf. Kata yang sedang diucapkan kuning `#FFC93C` di balik kata (pita stabilo) atau kata berwarna `#2F67C8`. Masuk pop skala .85 → 1 (0,15 dtk).
- Kamera membingkai supaya kaki dan bayangan tanah tokoh berada di atas y 1420; balon tidak menutupi wajah/tangan, dua penutur kiri-kanan, tidak dua balon bertumpuk waktu.
- `Card` (notifikasi aplikasi fiktif buatan sendiri) dan efek bunyi di y 300-1400, x 70-920.

## Suara
- Speko gaya **ceria** (pendongeng santai, membaca dialog dengan nada sedikit beda per tokoh lewat tanda baca); cerita haru boleh **tenang**.
- Musik: kartun ringan (ukulele, glockenspiel, pizzicato), mengikuti emosi (berhenti sejenak saat canggung), ±14 dB di bawah suara. SFX: rem "ciiit", langkah kecil, whoosh smear, "duk"/tepuk benturan, swish transisi, tawa kecil, pop balon, klakson motor ringan.

## Wajib
- Hitung tiap shot: dua lengan, dua kaki per tokoh; tangan tokoh lain tidak menembus. Jarak dua tokoh ≥ 330 px dunia; gestur kaget/defensif dekat badan sendiri; saling tunjuk di ketinggian berbeda.
- Tangan yang memegang benda memakai IK ke titik benda dan digambar di atas benda.
- Tokoh berdiri menapak tanah; tokoh duduk memakai titik jok + pijakan kaki.
- Tiap tokoh selalu berakting; mulut hanya bergerak saat tokoh itu bicara (dialognya sedang dibacakan).
- Warna rata + satu bayangan + rim; garis tepi ungu tua.
- Merek, aplikasi, tempat, dan tokoh fiktif.

## Jangan
- Jangan gradasi, blur, tekstur kertas, titik raster, atau tinta cetak (itu gaya lain).
- Jangan potong keras; selalu Swish.
- Jangan balon di atas wajah atau dua balon bersamaan; jangan caption narasi saat balon dialog tampil.
- Jangan bayangan di sisi yang salah (selalu dari arah cahaya yang sama).
- Jangan tos/benturan tanpa ancang-ancang (terasa lemah).
- Jangan `Math.random()`; semua dari `t` dan acak ber-seed.

## Membangun di motlab
- **2D canvas** (`template-2d.html`), tanpa three.js. Tidak perlu `puppet.js` (itu untuk potongan PNG); rig vektor di-port langsung: setiap `Bone` = `ctx.save(); translate; rotate` dengan total sudut dibawa untuk arah bayangan, setiap path SVG = `new Path2D(d)`.
- Port dari `asli/kode/kartun/kit/`:
  - `palette.ts` (palet `C`, `LINE_W`, `SHADE_DIR`), `rig.tsx` (`Bone`, `RigRoot`, `Shaded`, `Stroke`, IK dua tulang, `along`), `shapes.tsx` (`capsule`, `ellipse`, `rrect`, `Blob`).
  - `character.tsx` → `Design` (`DODI`, `BUDI`: proporsi, baju, rambut/helm, kacamata, kumis), `POSES`, `mixPose`, `walkPose`, `solve`/`query` (titik mulut, tangan, kepala untuk balon dan IK), `Helmet`, `GroundShadow`. `hands.tsx` (6 tangan), `face.tsx` (`FACE`, `Mouth`, `FaceFeatures`).
  - `lipsync.ts` → `speak`/`mouthOf`: ubah supaya waktu kata diambil dari `transcript.json` (bukan `rate` tetap), viseme dibagi di dalam rentang tiap kata.
  - `acting.ts` (`prog`, `track`, `armTrack` FK/IK campur), `camera.tsx` (`camPath`, `Layer` paralaks, `toScreen`, `shake`), `street.tsx` (`Sky`, `Skyline`, `Houses`, `Ground`, `Foreground`, dibangkitkan per petak dengan acak ber-seed), `motorbike.tsx` (`BIKE_ANCHOR`), `bubble.tsx` (`Bubble`, `Card`, `Sfx`), `fx.tsx` (`SmearStreak`, `SpeedLines`, `Dust`, `Impact`, `Echo`), `transition.tsx` (`Swish`).
  - Cerita contoh `stories/ojol-teman-sd.tsx` sebagai pola tabel waktu `T`, pose per tokoh, dan `camPath`; waktu dari `window.WAKTU`.
- Font: unduh Fredoka (`wght@600;700`) dan Lilita One (`wght@400`) dengan `C:/Users/Zai/MotionLab/.claude/skills/motlab/scripts/get_font.py` ke `C:/Users/Zai/MotionLab/assets/fonts/`; tunggu `'700 56px "Fredoka"'` dan `'400 90px "Lilita One"'` di `ready`.
- Performa: ringan. `Path2D` tiap bentuk dibuat sekali (cache per string `d`); latar rumah per petak di-cache ke canvas cadangan per lapisan lalu digeser untuk paralaks. Clip per bentuk untuk bayangan cukup murah di 1080×1920.

## Contoh frame
- `asli/contoh-1.jpg` — tiru: jalan kampung sore dengan langit biru muda, awan putih, matahari pucat, rumah warna permen beratap terakota, pagar putih, tiang listrik dan kabel; kiri Budi (kemeja koral, kacamata, tas selempang hijau, memegang HP) dengan balon "Iya, saya!" (kata belum terucap samar) dan pil nama BUDI koral; kanan Dodi di motor matik merah (jaket ojek biru strip kuning, helm biru, kumis) dengan balon "Mas Budi, ya?" dan pil nama DODI biru; jalan aspal ungu keabu dengan marka putih di bawah.
