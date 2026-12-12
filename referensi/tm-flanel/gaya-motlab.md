# Gaya 26 — Flanel Jahit

Ringkas: Semua benda adalah kerajinan kain flanel 3D: bentuk menggembung seperti boneka isi dakron (sedikit benjol, tidak pernah bersudut tajam), permukaan berserat halus dengan kilau lembut di sudut miring, dan jahitan benang yang kelihatan di setiap tepi (jelujur, feston, silang, kancing). Wajah dan tulisan dibordir, latarnya taplak gingham berquilting, dan geraknya stop-motion "on twos" dengan getar kecil. Rasanya lembut, bisa diremas, dijahit tangan.

Cocok untuk: resep langkah demi langkah, kuliner rumahan, kerajinan dan DIY, konten anak, dongeng lembut, iklan produk rumahan. Tidak cocok: teknologi, data dan angka, berita serius, topik yang butuh kesan mewah atau tajam.

## Palet
- Taplak: krem `#fbf1dc` dengan kotak gingham mint `rgba(95,174,154,.42)`; mint `#8fcdbb`, garis mint tua `#5fae9a`.
- Koral (mangkuk, tirai, transisi) `#ef7f6c`, koral tua `#d45a4a`, lengan baju juru masak `#e05a4f`.
- Talenan `#c98f5a` / `#a86e3e`; arang (wajan, sutil) `#454a57`; baja `#c9d1d8`; piring `#fff6e4` berjelujur biru `#3f5a8a`; daun `#5fa04a` / `#3f7f35`.
- Makanan contoh: pisang `#f6cf3a` (ujung `#7a5a2a`), daging buah `#f7ecc4`, adonan `#f4dfa6`, keemasan goreng `#e3a33a` → `#c9772a`, minyak `#d98a14` (+ kilau bordir `#fff6dc`), api `#ff8a2a` / inti `#ffd23a`, air `#8fd0f0`.
- Kulit tangan `#eab48c`, benang krem `#fff6e6`, tinta bordir `#3a2420`.
- Latar panggung siang `#f3e6cf`; malam `#2b2f45`. Warna tirai transisi bergantian: koral `#ef7f6c`, mint `#8fcdbb`, mustard `#f2b83f`.

## Tipografi
- Baloo 2 800 untuk judul dan caption, isinya pola satin-stitch: garis miring 62° selebar 3 px warna benang diselingi 1,5 px warna bayang, kontur gelap 3,5 % ukuran huruf, bayang timbul 5 % ukuran ke bawah.
- Patrick Hand untuk baris kecil (46 px), seperti tulisan tangan di tag.
- Ukuran: caption 64–72 px, label bahan 50 px, kata bunyi ("kriuk!", "sreng!") 120 px, judul di tirai transisi 190–300 px.

## Gerak & kamera
- Semua gerak dihitung dari waktu "on twos": `tp = Math.floor(t·15)/15` (15 gambar per detik di video 30 fps). Tidak ada gerak licin 30 fps.
- Getar stop-motion: benda yang dipegang ±0,008 satuan, kamera ±0,012 satuan, acak ber-seed yang berganti tiap gambar.
- Kamera meja hampir dari atas: elevasi 1,02–1,14 rad, fov 28, jarak 9–11,6 satuan. Target ±0,5 satuan di belakang benda utama supaya benda jatuh di y 1100–1400 layar. Tiap beat dorong/geser kecil ber-easing (jarak berubah 0,6–1 satuan, azimut ±0,08 rad). Geser panjang hanya untuk mengikuti benda.
- Muncul: `popIn` 0 → 1,12 → 1 dalam 8 frame. Lonjakan sekali: sinus 0 → 1 → 0.
- Transisi antar stasiun = tirai flanel (FeltWipe): lembar kain selebar layar + 260 px, tepi gerigi gunting zigzag (36 gigi, dalam 26 px), jelujur di tepi, bayangan ke kiri. Durasi 18 frame: masuk 0–42 %, menutup penuh 42–58 %, keluar. Ganti warna tiap kali. Tirai pertama boleh membawa judul besar.
- Uap naik menjauh ke belakang (−z), bukan lurus ke atas, supaya tidak menutupi makanan. Gelembung minyak on twos.
- Wajah bordir berganti ekspresi sesuai kejadian: tenang, senang, kaget, khawatir, bahagia (mata tertutup), kepanasan (mata > <, mulut o, keringat), mengedip.

## Tempo & struktur
Durasi 35–60 dtk, ±2,3 kata/dtk, beat 3–4 dtk (45 dtk ≈ 12–13 beat). Satu meja panjang dengan 4–5 stasiun (talenan, mangkuk, wajan, piring) berjarak 8 satuan di sumbu x; pakai ulang di banyak beat.
- 0–2 dtk hook: hasil akhir di piring + aksi (dicelup, digigit, uap) + kata bunyi "kriuk!" + caption pertanyaan ("Cara bikinnya?") sudah tampil di frame 0.
- Isi: 5–8 langkah, tiap langkah 1–2 beat. Satu kejadian baru tiap 3–4 dtk: langkah baru, label bahan muncul, ekspresi tokoh berubah.
- Tirai flanel hanya saat pindah stasiun (paling sering tiap 6–8 dtk); di dalam satu stasiun cukup geser kamera kecil.
- Momen kunci ±2,5 dtk (mis. masuk minyak: tokoh kepanasan, gelembung, "sreng!"). Jeda tenang ±1,5 dtk saat hasil disajikan.
- Penutup: hasil di piring, tokoh "bahagia", ajakan ("Selamat mencoba!") + kalimat penutup dari data/brand.json.

## Caption & teks layar
- Caption = tambalan flanel krem `#fff6e4` (sudut 40 px, jelujur putus 16/11 px tebal 4 px di dalam tepi, bayangan bawah 9 px), miring −2°. Isinya frasa dari `transcript.json`, 2–5 kata, Baloo 2 800 68 px satin-stitch dengan benang `#c2493c` dan kontur `#5a1d16`. Muncul dengan popIn on twos, keluar naik 40 px sambil mengecil.
- Lencana nomor langkah (lingkaran koral 150 px, feston benang krem, angka satin-stitch) menempel di kiri tambalan selama langkah itu. Baris kecil opsional Patrick Hand 46 px `#5a3a2a` di bawah frasa = nama langkah.
- Tanpa karaoke: frasa tampil utuh tepat saat kata pertamanya diucapkan; frasa pertama sudah tampil di frame 0.
- Label bahan = tag flanel mint `#8fcdbb` (teks `#1f4a40` Baloo 2 800 50 px, jelujur di dalam) tergantung benang putus-putus dari peniti merah `#e8463c`, ditaruh di samping bendanya lewat proyeksi titik 3D ke layar; tag di sisi kanan menggantung ke kiri.
- Letak: tambalan y 300–560, benda utama y 1100–1400, tag di sela y 600–1450 tanpa menutupi wajah bordir atau makanan. Zona aman: atas 180, bawah 1540, kiri 70, kanan 930.

## Suara
- Speko gaya **ceria** (hangat, seperti ibu mengajari resep di dapur; jelas saat menyebut bahan).
- Musik: akustik ringan, ukulele/gitar petik + glockenspiel 95–105 BPM, ±18 dB di bawah suara.
- SFX: pop lembut setiap kain/bahan ditempel, whoosh kain untuk tirai flanel, tick kecil saat tag muncul, desis goreng sebagai ambience pelan di stasiun wajan, ketuk pisau di talenan, denting kecil saat matang, riser pendek sebelum momen kunci.

## Wajib
- Semua benda flanel: bulat menggembung, ada jahitan di tepi, serat terlihat. Permukaan licin hanya kancing, minyak, air.
- Gerak on twos + getar kecil di semua benda yang bergerak dan di kamera.
- Hitung tangan: paling banyak satu lengan kiri dan satu kanan; lengan baju keluar frame bawah dengan jelas. Benda yang dipegang tepat di ujung jari atau di bawah telapak.
- Wajah tokoh berganti ekspresi sesuai kejadian, tidak tersenyum terus.
- Caption di y 300–560, tidak menutupi benda utama; label tidak keluar layar. Cek juga versi lebar 360 px.
- Transisi hanya tirai flanel atau geser kamera kecil.
- Keamanan: minyak panas pakai sutil, bukan tangan; beri tag "awas, panas!". Resep umum dan aman; jangan menulis takaran atau suhu yang tidak pasti.

## Jangan
- Jangan permukaan plastik licin, sisi datar low-poly, kayu keras mengilap, atau tokoh 2D.
- Jangan potong keras, orbit kamera, atau gerak mulus 30 fps.
- Jangan tangan dobel atau bahu terlihat di dalam frame.
- Jangan uap atau tag menutupi makanan dari kamera atas.
- Jangan minyak terlihat seperti adonan (minyak lebih tua `#d98a14`, clearcoat, garis kilau bordir).
- Jangan menjalankan `npm`, `remotion`, atau perintah apa pun dari `asli/`.

## Membangun di motlab
- **three.js** dari `templates/template-three.html`: ubah `W = 1080, H = 1920` (CSS kanvas 9:16), latar `#f3e6cf`. Tambalan caption, tag, kata bunyi, dan tirai digambar dengan canvas 2D di `#c` setelah salinan WebGL. Hitung `tp` on twos sekali di awal `render(t)` dan pakai untuk semua gerak.
- Port dari `asli/kode/flanel/`:
  - `kit/felt.ts` → tekstur serat 512 px (bercak + 14.000 serat pendek melengkung, dibuat sekali), `felt(color)`: `MeshPhysicalMaterial` roughness .96, sheen 1, warna sheen = warna kain dicampur putih 55 %, sheenRoughness .55, map + bumpMap serat (repeat 2, bump 2,2); `thread` (roughness .55, sheen .6); `button` (roughness .25, clearcoat 1); `lumpify` (dorong titik sepanjang normal, amp 0,01–0,04). Cache per warna.
  - `kit/Stitch.tsx` → `RunningStitch` (kapsul panjang 0,09, jarak 0,06, r 0,013 dalam satu `InstancedMesh`), `BlanketStitch`, `CrossStitch`, `Embroider` (jalur bordir wajah/tulisan), `Fuzz` (bulu tepi), `Button`, `ringPath`, `roundRectPath`.
  - `kit/Kitchen.tsx` → `PAL`, `TableCloth` (tekstur gingham 1024 px + lembah quilting wajik), `latheGeo` (mangkuk, gelas), `puffyGeo` (extrude ber-bevel bulat: talenan, daun, tisu), properti `Board`, `Bowl`, `Wok`, `Plate`, `Spatula`, `Jar`, `Bottle`, `FlourSack` dll.
  - `kit/Food.tsx` → `Face` (mata simpul Prancis + kilau, alis/mulut bordir, pipi), `Banana`/`Piece` sebagai pola benda berlapis, `Steam`, `Bubbles`, `Stream`, `Falling`.
  - `kit/Hand.tsx` → `Arm` (sarung tangan menggembung + jahitan tepi + 3 garis jari bordir + jempol, manset krem, lengan baju kerucut; bahu = target kamera + [±3,1, 5,6, 6,4]), `wristFor`, `FINGERTIP`, `PALM_GRIP`.
  - `kit/Stage.tsx` → `camAt` (target, jarak, elevasi, azimut, fov), `toScreen`, lampu `DAY` (kunci hangat dari kiri-belakang daya 2,6, isi `#dfefff` .55, hemisphere `#fff8ec`/`#d8c2a2` 1,25, ACES exposure 1,05).
  - `kit/Overlay.tsx` → `CaptionPatch`, `StepBadge`, `Tag`, `SoundWord`, `FeltWipe` ke canvas 2D. Satin-stitch: `fillStyle` = pola dari kanvas kecil bergaris 62°, lalu `strokeText` kontur. Serat di tambalan = tekstur serat yang sama dengan `multiply`.
  - `stories/pisangGoreng.tsx` → pola saja: posisi stasiun, frame potong tirai, kunci kamera per beat, lengan per beat.
- Font: `get_font.py get "Baloo 2" "wght@800"` dan `get "Patrick Hand" "wght@400"`; tunggu `'800 68px "Baloo 2"'` dan `'400 46px "Patrick Hand"'` di `ready`.
- Kinerja (GTX 1650): shadow map 1024, satu lampu berbayangan (`PCFShadowMap`, radius 5–7), jahitan selalu `InstancedMesh`, bola wajah 14×8, lathe 48 segmen, tekstur serat dan gingham dibuat sekali. Sheen agak berat: cukup satu material flanel per warna. `SUB = 1` (on twos tidak butuh blur gerak).

## Contoh frame
- `asli/contoh-1.jpg` — tiru: frame tirai flanel koral `#ef7f6c` yang menutup penuh dengan tekstur serat, baris kecil "resep kain flanel" Patrick Hand krem, judul "Pisang Goreng" Baloo 2 besar berisi satin-stitch krem dengan kontur merah tua dan bayang timbul. Untuk adegan meja, pakai susunan di bagian Gerak & kamera dan Caption.
