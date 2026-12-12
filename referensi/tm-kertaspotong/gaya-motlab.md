# Gaya 50 — Kertas Potong Berlapis

Ringkas: Dunia dari lembar-lembar kertas berwarna yang dipotong tangan dan ditumpuk seperti kotak bayangan (shadow box). Tiap lapis punya tepi bergerigi halus, serat dan noda kertas, garis terang tipis di tepi atas, dan bayangan lembut yang jatuh ke lapis di belakangnya. Lapis jauh pucat menyatu dengan kabut, lapis dekat pekat berbayangan besar. Kamera paralaks menembus lapisan; teks di kartu kertas krem bertulisan tangan yang katanya menebal saat diucapkan. Dibangun di canvas 2D.

Cocok untuk: dongeng rakyat dan legenda, kisah haru, alam dan hewan (laut, hutan, sawah), cerita anak, puisi atau kutipan puitis, kilas balik kenangan. Tidak cocok: komedi cepat banyak dialog, explainer data/angka, demo produk/aplikasi, kota modern padat detail, aksi cepat dengan banyak potongan.

## Palet
Warna rata per lapis; gradasi hanya untuk langit dan air. Tiap keluarga warna 4–6 nada: makin jauh makin pucat dan makin dekat ke warna kabut.
- Laut fajar: langit `#F3E7DC` → `#FBEFE2` → `#F6E2CE`; matahari `#F7C9A0`, halo `#FADDC2`; awan `#FFF6EC`; air `#D3E8E5` `#A9CDD0` `#86B2BA`; lapis laut jauh → dekat `#B4D1D3` `#86ACB6` `#557F8D` `#2E5664` (bayang `#244653`).
- Malam/badai: `#152330` `#2E4352` `#3F6878`.
- Darat senja: langit `#EFC3A6` → `#F8E2C6`; gunung `#C2B6C8` `#A8A2BF` `#8E93B0`; sawah jauh → dekat `#CCD3A8` `#B5C590` `#9BB57B` `#7FA064` `#638552` `#4A6A40`; pematang `#A27E58`/`#7E6044`; padi `#6F9150`/`#4B6A37`; kelapa `#4D6848`, batang `#806752`.
- Tokoh: kulit `#E5AF86`, baju `#F1DDBB`, celana `#4A6C7A`, caping `#E8C27D`/`#C99A55`, rambut `#3A2E2A`; perahu `#C8764A`/`#E3A06B`/`#9C5535`.
- Hewan: paus `#45707F`, perut `#CFE1DF`, sirip `#7FA8B2`; kerbau `#5F6870`/`#4A535B`, tanduk `#EBDFC6`.
- Satu benda utama per adegan berwarna paling pekat/hangat: layangan `#E25B44` + `#F2C04E`, ubur-ubur `#EE8357`, ikan `#F2AE7C`.
- Bayangan kertas: laut `#0E3442`, darat `#3B2A33`. Kartu teks `#FBF3E6`, tinta `#1F3540`, kartu dialog `#F7D7B4`.

## Tipografi
- Caveat 700 (tulisan tangan) untuk semua teks. Caption 92 px (min. 74 px), tinggi baris 1,05; label kecil 40 px.
- Kata yang belum diucapkan tampil transparan α .12 di tempatnya (tata letak tetap), menebal ke α 1 dalam ±5 frame saat diucapkan.
- Tidak ada huruf lain, tidak ada huruf kapital semua.

## Gerak & kamera
- Selalu ada yang bergerak: ombak/padi bergoyang `sin(f*k)`, awan bergeser, partikel naik/turun (debu, salju laut, hujan), tokoh bernapas.
- Kedalaman lapis d: langit 0, gunung 0,05–0,1, tengah 0,3–0,6, tanah tempat tokoh 0,7–0,85, lapis paling depan 1. Faktor gerak lapis `k = 0,3 + 0,7·d`; geser dan zoom tiap lapis dikali `k`.
- Kamera: `focusCam` (taruh titik dunia di titik layar, zoom 1,0–1,75) atau `parallax`. Dorong pelan 1,00 → 1,12 per beat tenang; tarik mundur untuk membuka dunia; getar hanya saat benturan (amplitudo 12 px menghilang dalam 1 dtk).
- Gerak tokoh halus (bukan patah-patah), easeInOutCubic; easeOutBack hanya untuk sentakan.
- Transisi: dissolve 0,4–0,6 dtk; sapuan kertas sobek krem `#EFE2C8` dari kiri ke kanan (ganti tempat/kilas balik); kilat putih `#FFFDF7` (petir, keluar dari air); bingkai kertas sobek + sepia untuk kenangan. Tidak ada potong keras.
- Malam: langit gradasi tua, vinyet gelap, kabut tinggi; satu sumber terang (kilat, mata bersinar) digambar lagi di atas vinyet supaya menyala.

## Tempo & struktur
Video 35–60 dtk, beat 3–4 dtk (±12–14 beat). Gaya ini bernapas pelan: 4–6 tempat (set lapis) yang dipakai ulang, variasi dari kamera paralaks dan aksi tokoh.
- Beat 1 (0–2 dtk) hook: AKSI sudah terjadi di frame 0 (ombak menghantam, tali layangan putus, benda jatuh), kartu teks sudah tampil di frame 0.
- Tiap 3–4 dtk kejadian baru: kilat, benda nyangkut, mata terbuka, potongan kertas berhamburan.
- Satu momen hening ±2 dtk (dorong pelan, tanpa kejadian) sebelum klimaks haru.
- Penutup: tarik mundur membuka dunia, matahari/bulan, shot mirip pembuka (terasa loop).
- Naskah: kalimat utuh puitis tapi sederhana, 6–12 kata, gaya bercerita ("Malam itu, laut marah besar.").

## Caption & teks layar
- Caption dari `transcript.json` lewat `scenes/caption.js`, dalam gaya kartu kertas: kotak `#FBF3E6` sudut 6 px dengan tepi sobek halus + bayangan kertas (8 px, α .35), miring −1° (kartu dialog `#F7D7B4` miring +1,5°). Maks 2 baris × ±20 huruf; kata menebal mengikuti waktu kata di transcript.
- Kartu masuk 6 frame (skala 0,85 → 1, easeOutBack 1,6), keluar memudar 6 frame. Kartu pertama sudah tampil di frame 0.
- Letak: pusat y ±440 (di atas, seperti contoh) saat aksi ada di tengah/bawah; pindah ke y ±1350 saat benda utama di atas. Selalu di y 300–1450 dan tidak menutupi wajah, mata hewan, atau benda utama.
- Label akun (opsional) kartu kecil 224×52 px, Caveat 40 px, di y ±1420.
- Zona aman: atas 180, bawah 1540, kiri 70, kanan 930.

## Suara
- Speko: **tenang** (pelan, hangat, seperti mendongeng sebelum tidur); untuk bagian badai tetap tenang, tegang lewat jeda.
- Musik: piano atau kalimba lembut + string tipis, ±−20 dB di bawah suara; naik pelan di momen haru.
- SFX: kertas berdesir di setiap sapuan/transisi, ombak, hujan, guntur jauh, angin di sawah, burung, dengus kerbau, napas paus; lembut, tidak ada hit keras.

## Wajib
- Semua benda (kecuali langit, partikel, sinar) adalah lembar kertas: tepi bergerigi, serat, garis terang tepi atas, bayangan jatuh.
- Kedalaman terbaca: lapis jauh pucat + kabut 0,2–0,4; lapis dekat gelap + bayangan besar (jauh 6 px/α .12, tengah 10/.3, depan 16–20/.4).
- Tokoh = bentuk kertas rata tanpa garis luar (badan, kepala bulat, lengan/kaki goresan tebal berujung bulat); lengan dan kaki yang jauh 10–15 % lebih gelap.
- Hitung anggota tubuh: manusia dua lengan dua kaki, hewan empat kaki (dua jauh gelap di belakang badan). Tangan benar-benar di benda yang dipegang.
- Kaki berdiri di tanah, atau terpotong jelas oleh lapis air/rumput di depannya.
- Tiap tokoh beraksi di tiap beat (berlari, meraih, kaget, berkedip, mendengus).

## Jangan
- Jangan bentuk tanpa efek kertas (terlihat seperti vektor datar biasa). Kalau still terlihat seperti ilustrasi vektor, naikkan bayangan lapis dekat dan kabut lapis jauh.
- Jangan gradasi di benda, garis luar hitam, atau blur di luar bayangan kertas.
- Jangan teks lebih dari 2 baris, teks di luar y 300–1450, atau kartu menutupi wajah/benda utama.
- Jangan anggota tubuh dobel, kaki melayang, tangan tidak sampai ke benda.
- Jangan tokoh realistis berlekuk detail: siluet harus terbaca seperti potongan gunting.
- Jangan merek, tokoh, atau tempat nyata (kecuali legenda/tempat umum yang memang jadi topik).

## Membangun di motlab
- Pakai **canvas 2D** (`templates/template-2d.html`). Satu lapis = satu kanvas cadangan seukuran bidangnya; gambar bentuknya, beri efek kertas, lalu `drawImage` ke `#c` dengan transform paralaks lapis itu.
- Efek kertas (pengganti filter `Paper` di `kit/paper.tsx`, versi murah):
  1. Tepi potong: pecah path jadi titik-titik rapat, geser tiap titik dengan noise berbiji (amplitudo = `rough`/2: 1–2 px tokoh, 3–4 px latar, 7–8 px sobek).
  2. Serat + noda: dua kanvas noise berbiji dibuat sekali (halus 0,85 dan kasar 0,006), digambar di atas lapis dengan `source-atop` + `multiply` α .15–.25.
  3. Kabut: `source-atop` isi warna kabut α `haze`.
  4. Garis terang tepi atas: salinan lapis digeser 2,5 px ke bawah dipotong `destination-out` dari salinan putih α `edge` 0,25–0,8.
  5. Bayangan: saat `drawImage` lapis, set `shadowColor` (laut `rgba(14,52,66,α)`, darat `rgba(59,42,51,α)`), `shadowBlur = 2·shadow`, `shadowOffsetX = 0,25·shadow`, `shadowOffsetY = 0,75·shadow`.
  Lapis yang diam (langit, gunung, sawah jauh) diberi efek sekali saja lalu disimpan; hanya tokoh dan benda bergerak yang dibuat ulang per frame.
- Port dari `asli/kode/kertaspotong/kit/`: `palette.ts` (`C`, `LAND`), `util.ts` (`hash`, `ik` dua tulang, `mixC`, `pulse`), `camera.tsx` (`focusCam`, `focusToScreen`, `parallax`, `shake`, `PaperWipe`, `TornFrame`, `Flash`), `atmosphere.tsx` (`Particles`, gradasi langit/laut, vinyet, sepia), `shapes.ts` (`waveStrip`, `ridge`, `cliff`, `cloudBank`: tepi atas dari `sin()` + `hash(seed)`), `land.tsx` (`mountain`, `Terrace`, `RiceRows`, `Dike`, `Palm`, `Bird`, `SunDisc`, `Cloud`, `WindStreaks`), `sea.tsx` (`Kelp`, `SeaFan`, `Jelly`, `Fish`), `sets.tsx` (`DawnBack`), `kid.tsx` (`Kid`: asal di pinggul, menghadap kanan, tinggi ±170 satuan, lengan 48+46, kaki 34+34, IK dua tulang, jangkauan lengan 94; ekspresi scared/calm/closed/awe/smile/talk/cough; `runCycle`), `whale.tsx`, `kerbau.tsx` (`NECK`, `HORN_TIP`, `kerbauToWorld`), `props.tsx` (`Hull`, `Caping`, `Kite`), `text.tsx` (`Caption` kartu + kata menebal).
- Cerita contoh: `stories/paus.tsx` (laut, panjang) dan `stories/uji-layangan.tsx` (darat, pendek). Urutan gambar tiap adegan dari JAUH ke DEKAT: langit → matahari/awan → gunung/tebing → lapis tengah → tanah tokoh → tokoh → lapis paling depan (rumput/padi besar, bayangan 16–20) → partikel → vinyet → butiran.
- Font: Caveat (700) dari Google Fonts lewat `get_font.py` ke `assets/fonts/`; tunggu `document.fonts.load` di `ready`.
- Performa: jangan pakai `ctx.filter = 'url(#...)'` dengan filter SVG per lapis (aslinya 1–3 dtk per frame). Dengan cara murah di atas, maks ±10 lapis aktif per frame; tekstur noise dibuat sekali.

## Contoh frame
- `asli/contoh-1.jpg` — tiru: malam badai di laut, langit biru tua, tebing gelap berlapis, ombak raksasa melengkung di kanan, anak bercaping berdiri di perahu kayu oranye di atas lapis-lapis ombak bertepi putih, garis hujan tipis, kartu kertas krem miring di atas bertulisan Caveat "Malam itu, laut marah besar." dengan kata terakhir masih pudar, label kertas kecil di bawah.
