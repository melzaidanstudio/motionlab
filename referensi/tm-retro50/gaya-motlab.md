# Gaya 51 — Kartun Retro 50an

Ringkas: Kartun bioskop/televisi tahun 50an aliran mid-century (seperti studio UPA): bidang warna rata tanpa garis tepi, bentuk geometris, tokoh jangkung kurus berkaki dan berlengan sangat panjang (hidung segitiga, mata titik, alis tebal yang berakting), dunia datar seperti lukisan latar gouache kering. Tepi bentuk bergetar halus, di atasnya noda, sapuan kuas, butir kertas, bintik cat, dan vinyet hangat. Tokoh bergerak "on twos" (gambar berganti tiap 2 frame) dengan pose kuat yang ditahan; kamera menyamping halus; ganti tempat dengan iris lingkaran. Dibangun di canvas 2D.

Cocok untuk: komedi slapstick dan kejar-kejaran, kehidupan jalanan, pasar, kantor, kampung kota, fabel dengan hewan, nostalgia, kisah merek retro, iklan UMKM bermaskot. Tidak cocok: drama serius/horor, close-up wajah emosional, explainer data/teknis, produk yang harus tampak nyata, lebih dari 3–4 tokoh sekaligus.

## Palet
Hanya warna ini; tiap warna punya sisi terang (Lt) dan sisi bayangan (Dk). Tanpa hitam murni, tanpa neon.
- Langit gradasi: `#264f78` → `#3f6f97` → `#9db8bf`, awan lonjong krem.
- Krem `#e6d6ae` / terang `#efe3c3` / gelap `#cdb68a` / bayangan lis `#b9a073` (dinding, kaus, teks terang).
- Oker `#c8933f` / `#d9b26b` / `#a7742f` (tanah, kayu, tepi plate teks); pasir `#d4ab62` / `#b98a45`.
- Teal `#2f6f6b` / gelap `#21504e` / terang `#4d8c86` (gerobak, panel dinding, daun, blus).
- Karat `#a8492a` / `#76321d` (atap, jas, sepatu, plate teriakan).
- Navy `#1c2130` / `#2a3245` / `#3a4459` (rambut, mata, celana, tiang, plate teks, iris).
- Kulit `#c58a5c` / bayangan `#9d6741` / sisi jauh `#7f5133`; kucing oranye `#c66a2e` / `#8f4420` / `#a3531f`.
- Aluminium `#cbc6b2` / `#9e9a87`; kulit tas `#8f5a32` / `#6a4024`; mulut `#4a1c13`.

## Tipografi
- Limelight: caption, papan nama, judul (huruf papan nama tahun 50an). Isi krem terang `#efe3c3`; ukuran `min(112, 900 / (jumlahHuruf × 0,64))` px.
- Josefin Sans 700: label kecil dan pita, 27–38 px, spasi huruf 1–4 px.
- Teks layar TIDAK diberi efek gouache, supaya tajam.

## Gerak & kamera
- Semua gerak tokoh dari `ts = floor(frame / 2) * 2` (on twos); kamera, iris, dan teks dari frame halus. Lari kucing hanya dua gambar bergantian.
- Pola akting: antisipasi 2–6 frame mundur → aksi cepat 4–8 frame → tahan pose 10–30 frame dengan napas kecil.
- Akting besar: "take" (mata melotot, rahang jatuh, topi melompat), squash & stretch (`sx`, `sy`), salto, nyungsep, bintang pusing berputar di atas kepala.
- Benturan: kilatan `Impact` 10 frame + getar kamera 10–12 frame + benda yang tertabrak bergoyang; garis gerak dan garis kejut; debu di kaki.
- Kamera menyamping mengikuti kejar-kejaran (cx = posisi tokoh), skala 0,8–0,95 untuk lebar (tokoh utuh kepala sampai kaki), 1,1–1,8 untuk close-up; pindah dengan ramp 0,7–1,3 dtk. Tidak ada rotasi kamera.
- Ganti tempat: iris lingkaran navy menutup 12–14 frame lalu membuka 12–14 frame (pusat di kepala tokoh). Tidak ada potong keras.

## Tempo & struktur
Video 35–60 dtk, beat 3–4 dtk (±12–14 beat). 2–4 tempat (jalan, gang, kantor) dipakai ulang; variasi dari rintangan, akting, dan jarak kamera.
- Beat 1 (0–2 dtk) hook: aksi sudah berjalan di frame 0 (benda dicuri, tokoh terpeleset, kaget besar dengan topi melompat), caption plate sudah tampil di frame 0 tanpa animasi masuk.
- Tiap 3–4 dtk rehook: rintangan baru, benturan + getar, ekspresi baru, ganti tempat dengan iris.
- Tengah: kejar-kejaran dengan rintangan beruntun (jemuran, becak, lapak buah).
- Penutup: twist hangat (ternyata untuk anak kucing), lalu satu lelucon kecil; iris menutup ke titik di wajah tokoh.
- Naskah: kalimat utuh pendek, gaya narator kartun lama ("Kabar siang ini: ..."), 6–12 kata.

## Caption & teks layar
- Caption dari `transcript.json` lewat `scenes/caption.js`, dalam bentuk plate papan nama: kotak navy `#1c2130` sudut 18 px, bayangan plate navy α .5 digeser (10, 12) px, garis tepi dalam oker `#d9b26b` 4 px (inset 12 px), huruf Limelight krem; tinggi plate = 1,42 × ukuran huruf, lebar maks 1010 px. Frasa yang diucapkan berteriak (KAPITAL atau diakhiri "!") memakai plate karat `#a8492a`.
- 2–4 kata per plate; muncul "pop" on twos (skala 0,55 → 1 dalam 6 frame, easeOutBack 2,2), miring bergantian −2° / +2°.
- Letak: pusat y ±400 (di atas kepala tokoh, seperti contoh). Atur kamera supaya kepala tokoh di layar y > 520; kalau tidak bisa (tokoh melompat tinggi), pindah plate ke y ±1420.
- Label kecil (nama akun) pita navy Josefin Sans 27 px di kiri atas y ±252.
- Zona aman: atas 180, bawah 1540, kiri 70, kanan 930.

## Suara
- Speko: **ceria** (narator kartun lama yang riang, sedikit berlebihan).
- Musik: swing/jazz big band 50an instrumental atau ragtime piano + xylophone, ±−20 dB di bawah suara, berhenti sejenak di momen "take".
- SFX kartun: slide whistle saat jatuh, "boing" squash, simbal di benturan, langkah lari "tik-tik-tik" cepat, klakson sepeda/becak, desis kucing, "poof" debu, kicau burung pusing.

## Wajib
- Proporsi memanjang: dewasa torso ±430, lengan 262 + 250, kaki 345 + 335 (tinggi ±1050 px), bahu 2 × 62, pinggang 2 × 44; anak setengahnya dengan kepala bulat besar.
- Kepala elips miring −6°, hidung segitiga panjang, mata titik; satu bidang bayangan Dk di sisi kiri badan/kepala; lengan dan kaki sisi jauh pakai warna lebih gelap.
- Tiap tokoh tepat dua lengan + dua kaki (IK dua ruas); benda dipegang dengan kepalan di gagang tangan aslinya, bukan tangan tambahan.
- Kaki menapak (tokoh depan di y 1700 dunia; tokoh di dalam pintu/lift y 1600 skala 0,86).
- Semua dunia diberi efek gouache + lapisan kertas; teks di atasnya tajam.
- Tokoh selalu beraksi (bicara, menunjuk, gemetar, mengunyah, mengibas ekor).

## Jangan
- Jangan garis tepi hitam, gradasi di tokoh, bayangan lembut/blur, cahaya 3D, warna neon atau hitam murni.
- Jangan proporsi realistis atau gemuk-pendek ala kartun modern; jangan mata besar berkilau ala anime; jangan memendekkan kaki.
- Jangan gerak tokoh halus tiap frame (merusak rasa on twos); jangan kamera berputar; jangan potong keras.
- Jangan plate teks menutupi kepala tokoh atau papan nama penting.
- Jangan merek, tokoh, atau tempat nyata; papan nama fiktif.

## Membangun di motlab
- Pakai **canvas 2D** (`templates/template-2d.html`). Path SVG asli jadi `new Path2D(d)`; anggota tubuh = ruas meruncing berujung bulat (`Seg`) digambar sebagai poligon/kapsul.
- Efek gouache (pengganti filter `#gouache`: displacement kasar 8 px + halus 3,5 px): gambar dunia ke kanvas cadangan, lalu salin ke `#c` dalam pita-pita horizontal 4–6 px yang digeser ±2–4 px oleh noise berbiji, ATAU goyangkan titik-titik path dengan noise berbiji (lebih murah). Pola noise tetap (tidak berubah tiap frame) supaya tepi tidak "mendidih".
- Lapisan kertas (`PaperOverlay`): buat sekali kanvas 1080×1920 berisi noda besar (overlay α .45), sapuan horizontal (noise 0,006 × 0,12, overlay α .32), butir (α .4), bintik cat coklat (α .35), lalu vinyet radial α 0 di 60 % → `rgba(28,20,8,.35)` di tepi. Gambar di atas dunia tiap frame dengan `globalCompositeOperation = 'overlay'` / `multiply`.
- Port dari `asli/kode/retro50/kit/`: `palette.ts` (`K`), `rig.tsx` (`ik`, `Seg`, `basePose`, `standHip`, `armIK`, `legIK`, `plant`, `runLegs`, `talkAt`, `Person` dengan urutan gambar tetap), `hands.tsx` (`Hold` + `grip`), `people.tsx` (`VENDOR`, `KID`, `longHead()`, `RoundHead`, `VendorTorso`, `suitTorso()`, `blouseTorso()`, `Peci`, `Fedora`), `cat.tsx` (`Cat` + `catWalk/catGallop/catLeap/catSit`, `Kitten`), `props.tsx`, `street.tsx` (`ScreenSky`, `House` rumah jengki atap miring tak simetris + jendela roster, `StreetRow`, `Buildings`, `Palm`, `Pole`, `WideGround`, `AlleySet`), `stalls.tsx` (`Cart`, `Laundry`, `Becak`, `Parasol`, lapak), `interior.tsx` (`RoomWall`, `Floor`, `LiftDoors`, `WallClock`), `fx.tsx` (`Shadow`, `Dust`, `Stars`, `Impact`, `MotionLines`, `ShockLines`, `Steam`, `Sweat`), `canvas.tsx` (`World`, `camMove`, `shakeAt`, `Iris`, `BigText`, `StyleLabel`).
- Cerita contoh: `stories/tukang-bakso.tsx` (34 dtk, kejar-kejaran) dan `stories/uji-lift.tsx` (pola terpendek). Satu fungsi pose per tokoh, dipecah per beat dari `window.WAKTU`. Mulut buka-tutup mengikuti jendela kata transcript.
- Font: Limelight (400) dan Josefin Sans (700) dari Google Fonts lewat `get_font.py` ke `assets/fonts/`; tunggu `document.fonts.load` di `ready`.
- Performa: ringan untuk GTX 1650. Latar diam (langit, gedung, tanah) digambar + diberi efek gouache sekali per tempat lalu disimpan; hanya tokoh dan benda bergerak yang dibuat ulang (dan cukup tiap 2 frame).

## Contoh frame
- `asli/contoh-1.jpg` — tiru: jalan kampung siang, langit biru bertekstur kuas, rumah jengki krem beratap karat dengan jendela roster teal, tukang bakso jangkung bertopi peci dalam pose "take" lengan terangkat tinggi, anak kecil di belakangnya, kucing oranye berlari dengan garis gerak, gerobak bakso teal "BAKSO" di kanan dengan uap, plate navy berbingkai oker "Kabar siang ini:" miring di atas, label kecil di kiri atas.
