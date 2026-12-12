# Gaya 172 — Jadi Lineart (Fabel Garis Emas)

Ringkas: Fabel hewan vertikal di malam hitam pekat. Semua tokoh dan benda hanya berupa garis putih kekuningan tipis berisi gelap, dengan emas untuk bulan/matahari, subjek utama, dan benda rebutan (pisang, telur, jagung). Kamera bergeser di satu dunia 2D yang menyambung, frame pertama sudah memperlihatkan ironi cerita. Caption serif Georgia muncul kata per kata di bagian atas, kata kunci diberi kotak seleksi biru gaya Figma. Di tengah cerita muncul label psikologi emas miring + istilah Inggris + sitasi, lalu cerita dijembatani ke manusia (figur garis, kepala "kita" kuning) dan ditutup kembali di dunia fabel.

Cocok untuk: fabel hewan desa/hutan yang berakhir pada satu konsep psikologi yang valid dan bersumber (takut rugi, agresi yang dialihkan, rasa berhak, efek overjustifikasi), cerita moral kerja dan keluarga, naskah pemilik yang panjang (60–120 dtk) dan bernada tenang-ironis. Tidak cocok: berita, data dan grafik rumit, produk/iklan, tutorial, topik ceria-lucu bertempo cepat, apa pun yang butuh foto atau warna cerah.

Bedah lengkap: `asli/gaya.md`; kode rujukan: `asli/kode/`

## Palet
- Latar hitam `#080808`; panggung radial `#141414` (tengah, ±50 %/55 %) → `#0b0b0b` (55 %) → `#070707` (tepi). Kisi halus 40 px garis putih α .025. Vinyet radial: bening sampai 55 %, lalu hitam α .75 di tepi.
- Tinta garis `INK #f4f1ea` (putih kekuningan); isi bentuk `DARK #0b0b0b`; anggota tubuh "jauh" (kaki belakang) `#cfcac0`.
- Emas `GOLD #ffc53d`: HANYA bulan/matahari, glow, subjek utama (mis. garis telinga dalam gajah), dan benda penting (pisang, telur, jagung). Halo `#ffd36b` α .75 → 0; glow bulan `#ffc53d` α .32 → 0 (radial, jari-jari 230). Bulan: isi `#fff1c2`, garis emas 4 px, kawah `#e0c27a`.
- Merah `RED #e5484d` / `RED2 #ff6369`: HANYA tanda buruk (mata tokoh jahat berpendar merah, alis marah, panah turun, sisi "kehilangan", tanda silang). Tepi layar merah saat ironi: radial bening 55 % → `#8a1218` α .85.
- Hijau `GRN #30a46c` / `GRN2 #3dd68c`: tanda benar/untung, daun "masih hijau".
- Slate `#a7b0c4`: tokoh di latar, "yang lain", sitasi, istilah Inggris, pil netral.
- Amber `#f5a524`: pil ajakan (CTA) dan garis putus "yang ditunggu".
- Lapisan suasana layar penuh: kering/kemarau `#3a1406` α ≤ .16, malam `#000814` α ≤ .18, redup `#060606`.
- Caption: kata belum aktif putih α .45, kata aktif `#ffffff`; kotak seleksi isi `#151e36`, garis `#2f66b8`, handle `#257bff` bercincin putih.

## Tipografi
- Semua teks di video: Georgia (font sistem Windows), cadangan "Times New Roman", serif.
- Caption: 60 px, tinggi baris 1,22, spasi huruf −0,005 em, rata tengah dalam kotak x 80–1000 (lebar 920), puncak blok y 300, maks 2 baris. Kata belum aktif berat 400, kata aktif 700.
- Pil/tag: kapital 28 px tebal, spasi huruf 0,08 em, bingkai 3 px emas, sudut 8 px, padding 6/14 px, isi `#080808` α .6, tengah di y 560 (mis. JATAH, KANTOR, TETANGGA, TAKUT RUGI). Varian slate (PSIKOLOGI, TETANGGA) dan amber (KETIK VIRAL DI KOMENTAR).
- Label psikologi: istilah Indonesia 92 px miring emas di y ±800, istilah Inggris 42 px miring slate di y ±870, sitasi 28 px miring slate "Penulis, tahun" di y ±906.
- Footnote: "Ilustrasi · cerita fabel", 20 px putih α .8 di kotak `#080808` α .72 (padding 4/10, sudut 6), kiri bawah (x 40, y 1820). Disembunyikan selama panggung psikologi.
- Angka dan label kecil di gambar (1 2 3 4 5, "jagung", "untung", "kehilangan"): Georgia 24–32 px, warna sesuai makna.

## Gerak & kamera
- **Satu dunia 2D yang menyambung** dari kiri ke kanan (mis. kebun → pagar → pohon monyet → sungai → pohon seberang), tanah di y 1300 dunia, garis tanah tinta 3,5 px + strip putus-putus α .28 di bawahnya, siluet hutan jauh bergaris slate α .5. Langit (bintang α .15–.5, bulan) di ruang layar, tidak ikut kamera; bulan bergeser pelan 18 px per 6 dtk dan pindah posisi per adegan.
- Kamera = titik fokus dunia (fx, fy) + skala s, dipetakan ke titik layar (540, 1000): `translate(540 − fx·s, 1000 − fy·s) scale(s)`. Skala 0,6 (lebar) sampai 1,25 (dekat). Tabel kunci per adegan dengan tiga jenis peralihan: easeInOut kubik (pan/push-in lembut), linear (drift pelan sambil menunggu), dan "jump" (potong langsung ke tempat lain di dunia yang sama). Tiap kalimat punya gerak: pan lebar, push-in ke subjek, atau tarik mundur.
- Guncang saat benturan/patah: offset sin(70t)·A dan cos(83t)·0,7A, A 6–10 px, 0,3–0,35 dtk, meluruh.
- Pindah ke panggung psikologi (layar kosong tanpa dunia): dunia memudar sambil blur 0 → 14 px dalam ±0,5 dtk, panggung masuk dengan blur 14 → 0; kembali ke dunia dengan cara terbalik.
- Garis: tebal dasar 3,5 px, ujung dan sambungan bulat; detail sekunder (urat daun, lipatan badan, kerutan) 1,4–2 px α .3–.45. Anggota tubuh digambar sebagai "tabung": goresan tinta lebar lalu goresan `DARK` yang lebih sempit (lebar − 7 px) di jalur yang sama.
- Tokoh detail, bukan placeholder: gajah (telinga dalam emas, belalai tabung bergaris ruas, gading, mata buka/tutup, alis), monyet (wajah bertopeng gelap, ekor melingkar, dua tangan IK, mata merah berpendar + alis marah saat jahat), ayam (jengger dan pial merah, paruh dan kaki emas, sisik bulu garis lengkung). Semua menghadap kanan dengan titik kaki di (0, 0); dibalik dengan skala x −1.
- Tokoh selalu hidup: siklus jalan (kaki berayun sin, ±34 px, badan naik-turun 6 px), napas tidur, membungkuk, bersedekap, menunjuk, geleng kepala, lompat; ekspresi lewat mulut (senyum/datar/cemberut/terbuka), alis, dan kelopak.
- Efek dunia: hati mengambang, bintang benturan merah, gelombang teriakan merah, cincin emas/merah/slate berdenyut di sekitar subjek, retak menjalar (dash offset), benda "hilang" jadi garis putus merah (hantu), tanda silang merah pop.
- Gelembung pikiran/ucapan: kotak bergaris tinta dengan ekor, isinya gambar kecil (tandan + "?", pohon gundul, kado vs amplop dicoret), ditempel ke kepala tokoh dalam ruang layar dan dijepit di x 170–910, y ≥ 720 supaya tidak menabrak caption.
- Overlay penghitung (mis. lima bulan purnama bernomor 1–5) di ruang layar saat naskah menghitung.
- Panggung psikologi: lensa lingkaran r 180 bergaris slate putus-putus (12/10) berisi tokoh yang memeluk benda rebutan, cincin emas berdenyut saat istilah diucapkan; timbangan, panah merah turun, batang hijau/merah, kalender + amplop, slip gaji, meja + komputer.
- Adegan jembatan ke manusia: figur garis sederhana (kepala bulat r 36, badan trapesium, lengan IK), kepala "kita"/subjek emas, orang lain kepala putih/gelap; rumah atau kantor bergaris.
- Semua gerak adalah fungsi waktu dari jangkar kata (waktu kata di transcript), tidak pernah detik mentah. Acak dari seed tetap (mulberry32).

## Tempo & struktur
- Durasi mengikuti suara pemilik apa adanya; panjang 60–120 dtk wajar. Durasi video = waktu akhir kata terakhir + 2,2 dtk.
- Satu adegan per kalimat (kata jangkar → gerak), ganti gerak kamera tiap kalimat, potong ke tempat lain di dunia tiap 6–12 dtk.
- Alur tipikal (dari BEATS): 
  1. Hook 0–5 dtk: frame 0 sudah menunjukkan ironi (pemberi + penerima + benda emas), lalu push-in ke "penjahat", mata memerah, layar meredup, tepi merah.
  2. Latar: pan lebar dunia, kebiasaan baik si tokoh utama.
  3. Eskalasi berhitung ("Sekali… Kedua kali… Kelima kali…") dengan overlay angka.
  4. Krisis (kemarau, telur diambil) → tuduhan → puncak kejam (guncang, merah).
  5. Twist "bagian paling ngeri": pan ke pembanding yang tenang (cincin slate) lalu kembali ke yang mengamuk (cincin merah).
  6. Panggung psikologi: pil PSIKOLOGI → istilah emas + Inggris + sitasi → mekanisme dengan satu diagram (timbangan, panah, batang).
  7. Jembatan ke manusia (pil KANTOR/TETANGGA): figur garis mengulang pola cerita.
  8. Pesan penutup kembali ke dunia fabel, kamera mundur pelan; ajakan penutup bila naskah memintanya.

## Caption & teks layar
- Sumber: waktu kata dari `transcript.json`. Kelompokkan jadi frasa maks 5 kata (kata majemuk seperti "loss aversion", "murah hati" boleh dihitung satu), mengikuti `phrases.txt`: `|` = batas frasa, `_` = gabung token, `*` = kata berkotak (±1 kotak per 1–2 kalimat).
- Frasa tumbuh kata demi kata: saat kata ke-k diucapkan, baris menampilkan kata pertama frasa sampai kata ke-k. Kata yang sedang diucapkan putih tebal, masuk dengan blur 8 px → 0 dan α .6 → 1 dalam 0,05 dtk; kata sebelumnya kembali abu α .45 tipis. Kata berkotak tetap putih tebal sampai frasa selesai.
- Frasa hilang 0,05 dtk sebelum kata pertama frasa berikutnya (frasa terakhir bertahan sampai akhir).
- Kotak seleksi Figma (digambar 0,05 dtk setelah kata mulai): kotak = batas kata diperlebar 9 px kiri-kanan, 3 px atas, 5 px bawah. Handle bulat 14 px `#257bff` bercincin putih 2 px di pojok kiri atas dan kanan bawah, muncul skala 0 → 1 easeOutBack(2,4) dalam 4 frame/60. Garis 2 px `#2f66b8` tergambar searah jarum jam: atas (dari kiri) dan bawah (dari kanan) mulai +2/60 dtk selama 3/60 dtk, kanan (dari atas) dan kiri (dari bawah) mulai +5/60 dtk. Isi `#151e36` memudar masuk 6/60 dtk di belakang huruf.
- Tirai atas: gradien gelap `#080808` α .92 (0 %) → α .84 (22 %) → 0 (30 % = y 576) supaya caption selalu terbaca di atas gambar apa pun.
- Pil di y 560, label psikologi y 800–906; benda penting jangan ditaruh di y 280–600.
- Semua teks di layar (caption, label, gelembung) harus sama persis dengan naskah. Angka di layar hanya yang ada di naskah atau tahun sitasi.
- Nama akun dari data/brand.json kalau diisi: kecil di kartu penutup atau pojok bawah, Georgia, slate.

## Suara
- Suara narasi pemilik dipakai apa adanya: jangan dibuat ulang, jangan dipercepat, jangan dirapatkan jedanya, jangan diubah katanya.
- Musik latar tenang dan pelan (pad/piano lembut yang disintesis lokal, atau musik milik pemilik bila disediakan), di-duck di bawah suara: suara ±−15 LUFS, musik ±−27 LUFS, fade-in 0,8 dtk, fade-out 1,5 dtk di ujung, sidechain kompresi (ambang .05, rasio 4, attack 20 ms, release 300 ms).
- SFX hemat: paling banyak dentum pelan saat guncang/patah. Tidak ada whoosh di setiap pindah adegan.
- Loudness akhir −14 LUFS, puncak ≤ −1 dBTP.

## Wajib
- Latar hitam dengan vinyet; semua tokoh dan benda garis putih tipis berisi gelap, digambar detail.
- Emas hanya untuk cahaya langit, subjek utama, dan benda penting; merah hanya untuk tanda buruk; hijau untuk tanda benar/untung; slate untuk yang lain dan sitasi.
- Caption Georgia per kata di atas dengan kotak seleksi biru pada kata kunci.
- Frame pertama sudah memperlihatkan ironi cerita.
- Satu dunia 2D yang menyambung dengan kamera bergerak di setiap kalimat.
- Satu konsep psikologi yang valid: istilah Indonesia emas miring + istilah Inggris + sitasi "Penulis, tahun".
- Adegan jembatan ke manusia dengan figur garis, kepala "kita" emas.
- Footnote "Ilustrasi · cerita fabel".
- Durasi = kata terakhir + 2,2 dtk.

## Jangan
- Jangan langit berwarna, gradien cerah, atau bidang warna penuh pada tokoh (kecuali benda emas kecil seperti pisang/telur, kepala "kita", dan bulan).
- Jangan tokoh placeholder (lingkaran + garis) untuk hewan; hanya manusia di adegan jembatan yang sederhana.
- Jangan font sans untuk caption; jangan caption di bawah layar; jangan lebih dari 5 kata per frasa.
- Jangan teks layar yang berbeda dari naskah, jangan klaim psikologi tanpa sitasi.
- Jangan mempercepat atau memotong jeda suara pemilik.
- Jangan tokoh atau benda terpotong tepi layar, menumpuk, atau menabrak caption/pil; jangan subjek terlalu kecil atau adegan kosong.
- Jangan memakai cerita gajah-monyet atau ayam dari contoh sebagai video jadi; tokoh dan dunia dibuat baru untuk tiap cerita.

## Contoh frame
- `asli/contoh-1.jpg` — sampul gajah: gajah garis bertelinga emas, tandan pisang emas, enam monyet bermata merah berpendar di pohon dan tanah, bulan emas berpendar di kiri. (Judul sampul sans tebal putih/emas hanya untuk sampul, bukan untuk video.)
- `asli/contoh-2.jpg` — sampul ayam: ayam garis besar dengan jengger merah dan kaki emas, ayam "kita" berkepala kuning, telur emas berkelompok di tanah, pagar runcing bergaris.
- `asli/contoh-3.jpg` — strip gajah: caption Georgia dengan kotak biru, overlay lima bulan bernomor, gelembung "tandan + ?", panggung timbangan TAKUT RUGI, figur TETANGGA kepala kuning dengan kado, penutup kebun pisang di bawah bulan.
- `asli/contoh-4.jpg` — strip ayam: kandang dan petani bergaris, pil JATAH, tangan menabur jagung dengan halo emas, kotak jagung vs untung + panah merah, label "agresi yang dialihkan / displaced aggression / Marcus-Newhall dkk., 2000" dengan lensa ayam, slip gaji KANTOR (batang hijau-merah), figur kepala kuning mematuk rekan (panah putus merah).

## Membangun di motlab
- Pakai **canvas 2D** (`templates/template-2d.html`), W 1080, H 1920, 30 fps. Semua dari `t` dan jangkar kata; tanpa unduhan, tanpa AI gambar/video, font Georgia sistem (tunggu `'700 60px Georgia'` di `ready`).
- Port dari `asli/kode/` (asli berupa SVG + DOM + GSAP; di motlab ganti jadi gambar kanvas per frame):
  - `style.css` → semua ukuran dan warna latar, vinyet, tirai atas (`#scrim`), caption (`#cap`, `.cl`, `.w`, `.box`), pil (`.tag`, `.pill`, `.slate`, `.amber`), `#cite`, `#foot`. Latar + kisi + vinyet digambar sekali ke kanvas cadangan.
  - `captions.js` → mesin caption per kata + kotak seleksi Figma, dipakai lewat `scenes/caption.js` dengan `transcript.json`. Ganti `root.set/fromTo` GSAP dengan fungsi `t`: baris aktif = frasa yang `W[a].start ≤ t < akhir`, kata aktif = kata terakhir yang sudah dimulai; blur kata aktif via `ctx.filter = 'blur(Npx)'`; ukur lebar kata dengan `ctx.measureText` lalu bungkus ke 2 baris dalam 920 px. Pengelompokan frasa dan tanda `*`/`_` mengikuti format `phrases.txt`; jangkar adegan mengikuti format `anchors.spec` ("nama: konteks [kata] konteks").
  - `helpers.js` → konstanta warna (`INK`, `DARK`, `GOLD`, `RED`, `RED2`, `AMB`, `GRN`, `GRN2`, `SLATE`, `SW = 3.5`), easing (`io`, `eOut`, `backOut`, `seg`, `win`, `pop`, `keys`, `keys2`), `mulberry32`, `cubic`/`cubicPath`/`arrowHead` (panah), `tube` (anggota tubuh tabung: stroke INK lebar lalu stroke DARK lebar − 2·SW), `redX`, `starPath`, `heartPath`, `ik` (lengan dua ruas). Langsung jadi JS biasa.
  - `art.js` → cara menggambar tokoh garis: `banana`/`bunch`, `bananaTree` + `poseTree`, `elephant` + `poseEle` (jalan, belalai, tidur, sedih), `monkey` + `poseMonkey` (pose tangan, membungkuk, mata merah, alis), `bigTree`, `person` + `posePerson` (figur garis, kepala emas), `giftBox`, `envelope`, `house`. String `d` dipakai apa adanya lewat `new Path2D(d)`; `fill(DARK)` lalu `stroke(INK)` dengan `lineJoin/lineCap = 'round'`; `transform` jadi `ctx.translate/rotate/scale`; `opacity` jadi `globalAlpha`; glow mata dan halo jadi `createRadialGradient`. Tokoh cerita baru dibuat dengan pola yang sama (titik kaki di 0,0, menghadap kanan, fungsi pose dari state).
  - `story.js` → pola dunia + kamera: `C(t, x, s, e)` dan `CAMK`, `cam(t)` (ease io/lin/jump + guncang), `camT`, `w2s` (dunia → layar untuk gelembung), `moonPos`, `placeBubble`, `render(t)` yang memudar-blurkan dunia ↔ panggung psikologi, serta lapisan tint/night/dim/edgeR. Tulis ulang isinya untuk cerita baru; pertahankan strukturnya.
  - `body.html` → urutan lapis: latar → langit (ruang layar) → kamera {belakang, pohon, fx belakang, aktor, fx depan} → tint/night/dim/tepi merah → overlay layar → panggung 2 → vinyet → tirai atas → pil → sitasi → footnote → caption. Gradien `gHalo`, `gMoonGlow`, `gRed`, `gEdgeR` jadi gradien kanvas.
  - `BEATS.md` → contoh tabel adegan (kalimat | kata jangkar | teknik | teks di layar); tulis tabel serupa sebelum membangun.
- Kinerja: 2D ringan. Latar, bintang, siluet hutan, dan pohon statis digambar sekali ke kanvas cadangan; `Path2D` tokoh dibuat sekali, hanya pose yang dihitung per frame. Blur transisi panggung hanya selama ±0,5 dtk.
