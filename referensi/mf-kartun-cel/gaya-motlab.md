# Gaya 11 — Kartun Cel Bertokoh

Ringkas: Kartun ala anime siang hari dengan garis tinta tegas, bayangan cel 3 nada, dan warna jenuh, dibawakan seorang tokoh remaja/dewasa yang bicara lewat balon kata. Ekspresi berganti cepat, ada zoom kejut ke wajah, dan dunia mikro dibuka lewat lensa pembesar, sehingga penonton merasa diajak ngobrol, bukan diceramahi.

Cocok untuk: "kenapa ...?" sains sehari-hari (bawang bikin nangis, perut keroncongan, kuping berdenging), mitos vs fakta, tips hidup, psikologi perilaku sehari-hari, cerita lucu berpelajaran. Tidak cocok: berita duka, bencana, kriminal, politik, data rumit, mesin yang dibongkar, peta.

## Palet
Set A "Dapur pagi" (bawaan):
- Langit `#2B9BF4 → #7CC8FF → #D4F1FF`, awan `#FFFFFF #DCEBFF #A9C3EE`
- Dinding mint `#CBF2E5`, kayu `#E9A563`, lemari biru `#44A1EE`
- Aksen koral `#FF4F64` + biru `#2EC5FF`
- Kulit (terang/tengah/gelap) `#FFD6B6 #ECA77F #BC7253`
- Garis tinta plum `#2B1A3F` (5 px), HANYA di tokoh dan benda yang disentuh tokoh
Set B "Sore keemasan": langit `#FF9F6B → #FFD2A1`, dinding `#FFE4CF`, tinta `#3A1F2B`, aksen ungu `#7A4DFF`.
Set C "Kelas sains": dinding `#E6ECFF`, papan hijau `#2F6B57`, aksen magenta `#FF4FD8` + cyan `#16D3F0`.
Hindari kombinasi navy + krem + kuning.

## Tipografi
- Judul (kartu penutup atau hook): 3 baris, `"Arial Black"`/`"Segoe UI Black"`, baris 1 dan 3 74 px, kata kunci tengah 158 px berwarna aksen, kapital, kontur tinta 13 px (`strokeText` dulu, lalu `fillText`) + bayangan tinta 11 px. Lebar maks 860 px.
- Balon kata: 56 px, `"Segoe UI"` 800 atau `"Bahnschrift"` Bold, huruf biasa.
- Chip/label: 38-52 px, 800. Label nama tokoh: 40 px tebal kapital di pita warna tokoh, miring −3°.

## Gerak & kamera
- Kamera 2D dengan 7 lapis paralaks: langit .04, matahari .06, awan .12, bukit/kota .22, pohon .4, dinding .88, tokoh & meja 1, daun depan kabur 1,35. Crane/dolly lambat dari tabel kunci, easeInOut.
- Cel 3 nada (terang | tengah | gelap) bertepi keras: gradien dengan stop ganda di posisi yang sama, cahaya dari kiri atas. Latar TANPA garis (bidang 3 nada + kabut biru) supaya tokoh menonjol.
- Tokoh ±6 kepala (bukan chibi), dagu lancip, sendi bersudut, dibangun dari potongan (kepala, badan, lengan atas/bawah, tangan) yang diputar di sendi. Urutan gambar: badan → meja → lengan, supaya tangan di atas meja tidak tertutup.
- Tokoh tidak pernah diam: napas 3 px, kedip tiap ±3 dtk, rambut bergoyang, angguk saat bicara, ganti pose tiap 1-1,5 dtk (peralihan 0,3-0,4 dtk), mata melirik benda yang dibahas.
- Mulut bergerak mengikuti suku kata tiap kata pada 15 fps (`Math.floor(t*15)`), dari waktu kata suara bila tersedia.
- **Zoom kejut** (tanda tangan): masuk 0,3 dtk ke wajah ≥ 35 % lebar layar → tahan ±0,6 dtk → tarik balik 0,45 dtk, dengan garis fokus radial dan ekspresi anime ("> <", air mata, "!"). Sekali per 10-15 dtk. Getar 5 px saat benturan.
- Whip pan + garis kecepatan antar adegan (blur gerak dari beberapa sub-frame).
- Lensa pembesar: lingkaran bergaris tinta 12 px, isi dunia mikro bergerak (sel pecah, gelembung gas), chip judul di atas dan chip hasil di bawah lensa.
- Sinar matahari diagonal `screen`, debu cahaya melayang, bayangan tokoh lembut di dinding, vinyet biru ≤ .22, butiran ringan .05.

## Tempo & struktur
Durasi 30-50 dtk, ±2,2 kata/dtk (65-110 kata). Jeda pendek (≤ 0,3 dtk). Ganti pose/ekspresi tiap 1-2 dtk, ganti sudut kamera tiap 4-8 dtk.
- 0-2 dtk, hook aksi: close-up tangan/benda (zoom 2×) lalu crane naik ke wajah. Tokoh: "Kamu tau ga? [aksi sehari-hari] bikin [akibat aneh]."
- 2-5 dtk: masalah. "Aduh... kok [akibat]?! Yuk, kita bongkar." Tanda "!".
- 5-6 dtk: punchline emosi, zoom kejut ke wajah.
- 6-16 dtk: penjelasan 1. Tarik balik lebar, tokoh menunjuk, lensa pembesar ke dunia mikro, label.
- 16-28 dtk: penjelasan 2 langkah demi langkah; whip pan ke lokasi/diagram kedua.
- 28-40 dtk: satu angka bersumber di chip besar.
- 40-48 dtk: tips, tokoh mempraktikkan dengan ekspresi senang.
- 48-52 dtk: kalimat pamungkas + "Kamu tim ...?", crane mundur.

## Caption & teks layar
- Subtitle = balon kata: kotak putih sudut bulat, garis tinta 7 px, bayangan tinta geser (8, 12) px, lebar 860 (x 70-930), dasar balon di y 1540. Ekor ≤ 95 px menunjuk mulut pembicara.
- Maks 8 kata per balon (2 baris), kalimat pendek 4-10 kata.
- Karaoke: kata yang diucapkan menyala koral `#FF4F64`, kata berikut pudar 32 %, sisanya tinta.
- Label nama tokoh di pita warna di sudut kiri atas balon. Dua tokoh: label, warna pita, dan arah ekor berpindah per giliran.
- Nama akun dari data/brand.json kalau diisi, kecil di pojok atau di kartu penutup. Sumber kecil di atas (y ±200), bukan di zona balon.

## Suara
- Speko: gaya **ceria** (tokoh kartun ekspresif, kaget dan penasaran terdengar jelas, tempo sedikit cepat). Default satu tokoh/satu suara; dua suara hanya kalau diminta.
- Musik: pop anime/lo-fi ceria disintesis lokal (ketukan ringan, akord mayor), volume rendah sekitar -18 dB, fade-in 1,5 dtk, turun 8 dB di bawah suara.
- SFX (satu bunyi per momen, di jeda suara): tick untuk "tok" pisau/benturan (jangan di setiap potongan), pop saat tanda "!" atau chip muncul, pop/tick saat lensa muncul, whoosh short saat zoom kejut dan whip pan, thud setelah "bongkar".

## Wajib
- Tokoh 6 kepala dengan ekspresi terbaca di ukuran kecil; benda topik ≥ 1/4 lebar layar saat adegan dekat.
- Garis tinta hanya pada tokoh dan benda yang disentuh; latar tanpa garis.
- Zoom kejut + garis fokus minimal sekali; lensa pembesar untuk dunia mikro.
- Tokoh selalu bergerak (napas, kedip, pose).
- Tokoh studio satu wajah berulang (maskot) dengan nama Indonesia sendiri.

## Jangan
- Jangan tokoh bulat/chibi, dan jangan meniru karakter anime terkenal atau wajah orang nyata.
- Jangan meja setinggi dada (siku menembus meja); permukaan meja ±1,6 kepala di bawah bahu.
- Jangan asap/gas berupa gumpalan hijau di wajah (terbaca muntah); pakai pita meliuk tipis.
- Jangan ekor balon menusuk badan; jangan balon menutup wajah atau benda topik.
- Jangan topik sedih/serius dengan tokoh ceria.
- Jangan pakai tokoh, dapur, dan topik bawang dari contoh sebagai video jadi.

## Contoh frame
- `asli/contoh-1.jpg` — tiru: tokoh bergaris tinta plum dengan ekspresi "> <" dan air mata, latar dapur cerah tanpa garis (jendela, rak toples, kota di luar), pita gas meliuk tipis berlabel kecil, balon kata putih bergaris tebal dengan label nama di pita koral dan kata aktif berwarna koral.
