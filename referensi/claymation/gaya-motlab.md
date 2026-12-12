# Gaya 176 — Claymation (Fakta Plastisin)

Ringkas: Video fakta "Tahukah kamu?" sekitar 40 dtk yang seluruh dunianya tampak dibuat dari plastisin: satu maskot hewan berbulu cokelat bermata besar, hewan pendukung yang lucu, dan diorama warna-warni yang berganti suhu warna (hangat ↔ dingin) tiap adegan. Enam adegan sama panjang disambung potong langsung, narasi ceria berjalan terus di atasnya, dan caption kapital putih bergaris hitam terisi kuning mengikuti suara.

Cocok untuk: fakta unik yang membalik anggapan umum (alam, hewan, bumi, tubuh, benda sehari-hari), "ternyata bukan X tapi Y", perbandingan dua hal (panas vs dingin, besar vs kecil). Tidak cocok: berita duka, bencana, kriminal, politik, kesehatan serius, data rumit berangka banyak, tokoh nyata (butuh wajah asli), produk jualan.

Bedah lengkap: `asli/gaya.md`

## Palet
Tiap adegan memakai SATU suhu warna yang kuat dan berlawanan dengan adegan sebelumnya. Set adegan (perkiraan hex dari bedah):
- **Interior hangat** (hook, ruang kerja maskot): kayu tua `#3B2418`, lampu meja merah `#D8452E` dengan cahaya oranye `#FFB066`, kertas krem `#E8D9B5`, jendela salju biru `#6E8DB5`.
- **Gurun/panas**: langit `#3E8FD6`, pasir oranye `#E8A33A` berlapis `#D9762E` `#C9553A`, matahari `#F6C337`, kaktus `#4E9A4A`.
- **Es/dingin**: salju `#EEF3F8`, es `#A9CBE8`, awan lavender `#C9B8E0`, bayangan biru `#7FA9D6`.
- **Benda vs benda** (close-up metafora): latar biru muda polos `#9CCBEB`, benda dingin `#E8F3FA`, benda hangat `#F2B233`.
- **Senja penutup**: langit pink `#E86A8A` → oranye `#F59A5A`, ungu `#6A4C8C`, pantulan cyan `#8FD3E8`.
Maskot (tetap di semua adegan): bulu `#6B4A35`, bayangan bulu `#4A3022`, moncong/perut lebih terang `#8A6450`, hidung pink `#C9767A`, pipi `#F2A0A8` α .5, mata `#1A1210` dengan kilau putih. Pipi pink `#F2A0A8` juga dipakai di semua hewan pendukung.
Caption: putih `#FFFFFF`, sorotan kuning `#FFE600`, garis hitam `#000000`.
Hindari warna neon, hitam pekat sebagai latar, dan abu-abu kusam: plastisin selalu berwarna jenuh tetapi matte.

## Tipografi
- Hanya caption. `"Arial Black"` (cadangan `"Segoe UI Black"`), KAPITAL SEMUA, 58 px, tinggi baris 1,12, rata tengah, lebar maks 860 px (x 110–970), maks ±20 huruf per baris.
- Garis hitam 11 px (`lineWidth` 11, `lineJoin` round, `strokeText` dulu lalu `fillText`), plus bayangan lembut `rgba(0,0,0,.45)` blur 6 px geser (0, 3).
- Tulisan di dalam dunia 3D (label peta, papan, map) hanya hiasan kecil buatan sendiri; papan kayu yang dipegang maskot dibiarkan kosong.

## Gerak & kamera
Aslinya kemungkinan klip video AI. Di MotionLab semuanya dibangun dengan kode, TANPA AI gambar/video dan tanpa model/tekstur/HDR unduhan:
- **Mesin**: motlab, kanvas 1080x1920, 30 fps. Dunia 3D dengan three.js lewat `templates/template-three.html` (lihat `.claude/skills/motlab/references/engine-3d.md`): `MODEL` dikosongkan, semua bentuk dari primitif three.js; three.js digambar ke kanvas WebGL lalu disalin ke `#c`, caption digambar 2D di atasnya. Pustaka three.js dimuat lewat import map template (kalau tersedia salinan lokal `three.module.min.js`, arahkan import map ke sana); selain pustaka itu tidak ada yang diambil dari luar.
- **Bentuk bulat empuk**: semua benda dari `SphereGeometry`, `CapsuleGeometry`, `TorusGeometry`, `LatheGeometry` (badan buah pir), `ExtrudeGeometry` dengan `bevelEnabled` dan bevel tebal (awan pipih, sinar matahari, papan, peta). Tidak ada sudut tajam: kotak pun diberi bevel ≥ 8 % sisinya. Skala tiap bagian sedikit tidak simetris (mis. 1,00 / 0,96 / 1,03) supaya terasa dibentuk tangan.
- **Permukaan "bekas jari"**: (1) geser verteks dengan noise 3D berbenih tetap, amplitudo 1–2 % jari-jari (segmen bola ≥ 48 supaya halus); (2) `bumpMap` dari `CanvasTexture` buatan sendiri: busur-busur tipis melengkung seperti sidik jari + noise halus + goresan alat pahat pendek searah (untuk "bulu" maskot), `bumpScale` kecil; (3) variasi warna sangat tipis (±3 % terang) lewat tekstur warna yang sama. Langit = bidang lengkung besar di belakang dengan tekstur gradien + bekas oles horizontal (lihat contoh-2).
- **Material matte**: `MeshStandardMaterial` `roughness` .85–.95, `metalness` 0; hanya bola mata yang mengilap (`roughness` .15) dengan titik kilau putih kecil. Es: `roughness` .6, warna putih-biru, tanpa transparansi berlebihan.
- **Cahaya lembut**: `HemisphereLight` (warna langit / warna tanah adegan) intensitas ±1,1 + satu `DirectionalLight` kunci bayangan lembut (`PCFSoftShadowMap`, `shadow.radius` 6–8, `mapSize` 2048) + satu lampu tepi dari belakang (hangat di senja `#FF9A7A`, dingin di salju `#BFDFFF`). Interior: `PointLight` oranye di lampu meja sebagai lampu kunci. `ACESFilmicToneMapping`, eksposur ±1,0. Kabut `scene.fog` warna langit supaya latar jauh lembut (pengganti fokus dangkal; `BokehPass` boleh dipakai bila lancar).
- **Gerak stop-motion**: semua gerak TOKOH dan benda dihitung dari waktu bertangga `tq = Math.floor(t*15)/15` (pose ditahan 2 frame; boleh 12 fps untuk adegan tenang). Tiap pose baru diberi "getar tangan" kecil berbenih nomor pose: posisi ±0,003 unit, rotasi ±0,4°, supaya terasa dipegang tangan. Tanpa motion blur (`SUB` = 1). Partikel salju juga bertangga 15 fps.
- **Kamera**: satu gerak kontinu per adegan, pelan dan hampir linear (easeInOutSine sepanjang 6,67 dtk), boleh halus (tidak bertangga): dorong maju 6–10 %, geser menyamping pelan, atau tarik mundur dari wajah ke setengah badan (adegan kesimpulan). Sudut setinggi mata tokoh, lensa ±35°, subjek mengisi 50–70 % layar, sering sedikit terpotong di sisi kiri.
- **Maskot (buatan studio, bukan tiruan aslinya)**: default "Bimo", kukang cokelat (hewan asli Indonesia, mata besar); boleh diganti hewan cokelat lain (beruang madu, berang-berang) asal SATU maskot tetap dalam satu seri. Dibangun dari ±15 primitif: badan pir (Lathe), kepala bulat menyatu dengan badan, moncong elips lebih terang, hidung bola pipih pink, dua bola mata besar (putih + iris gelap + kilau), lingkar mata gelap khas kukang, telinga bola pipih dengan cakram pink, lengan & kaki kapsul pendek, dua gigi kecil putih. Kedip = kelopak setengah bola turun 3 pose (±0,2 dtk) tiap 2,5–4 dtk; napas = skala badan 1–1,5 %; kepala menoleh/miring tiap 1,5–2 dtk. Kostum boleh berganti sesuai topik (topi penyelidik + kaca pembesar dari torus, payung dari setengah bola + gagang J, syal) tetapi wajah tetap.
- **Hewan pendukung**: maks 8 primitif per hewan, mata besar, pipi pink, senyum; gerak sederhana (berjalan bergoyang kiri-kanan, mengangguk). Boleh berkelompok dengan `InstancedMesh` atau salinan, ukuran berbeda (keluarga).
- **Diorama**: tanah = `PlaneGeometry` bersegmen rapat dengan noise (bukit pasir, salju) dan pita warna berlapis menurut ketinggian; awan = 4–6 bola pipih bergerombol; matahari berwajah ramah dengan sinar zig-zag. Satu subjek utama per adegan, latar penuh, 0–35 % atas layar berisi langit/suasana saja.

## Tempo & struktur
Terukur dari aslinya: 6 adegan, 5 potong langsung, rata-rata 6,71 dtk per adegan (rentang 6,68–6,72), 7,46 potongan/menit. Di motlab: 6 adegan × 200 frame (6,67 dtk) = 40 dtk. Kalau narasi lebih panjang, tambah adegan dengan panjang yang SAMA (7 adegan = 46,7 dtk), jangan memendekkan.
Narasi 70–90 kata, ±2–2,5 kata/dtk, satu jalur suara tanpa henti; potongan TIDAK diselaraskan ke kalimat (caption boleh menyeberang potongan).
- 0–6,7 dtk, **hook**: maskot di ruang hangat bersama properti topik (peta, bola dunia, buku, toples), menunjuk/mengamati. "Tahukah kamu? [anggapan umum] ternyata [kebalikannya]!" Frame pertama langsung gambar, tanpa judul/intro.
- 6,7–13,3 dtk, **pelurusan**: diorama bersuhu warna berlawanan (mis. gurun panas) dengan hewan pendukung; definisi yang meluruskan anggapan.
- 13,3–20 dtk, **bukti**: diorama kedua (mis. es) dengan sekelompok hewan berjalan; satu bukti sederhana.
- 20–26,7 dtk, **skala/angka**: close-up metafora dua benda berdampingan di latar polos (mis. balok es vs gundukan pasir); satu angka.
- 26,7–33,3 dtk, **kesimpulan**: maskot close-up wajah lalu kamera mundur, memegang papan kosong; kesimpulan bernuansa ("yang X tetap ...").
- 33,3–40 dtk, **penutup**: wide shot senja hangat, maskot bersama hewan pendukung; satu kalimat pembeda dua istilah. 1–1,5 dtk terakhir tanpa caption, tanpa kartu penutup.

## Caption & teks layar
- Posisi tetap: pusat blok 2 baris di y ±1555 (zona 1500–1610, 78–84 % tinggi), tidak pernah pindah. Tidak ada teks di sepertiga atas; caption boleh menimpa badan/papan tetapi tidak menimpa wajah (atur kamera supaya wajah di atas y 1400).
- 4–7 kata per layar, 2 baris, dipotong per napas (boleh memutus kalimat). Tanda baca dipertahankan ("?", "!", ".", ":").
- Karaoke: frasa muncul sekaligus putih; kuning `#FFE600` menyapu kiri → kanan, baris atas lalu bawah, PER HURUF (bukan per kata utuh), dari waktu kata suara bila tersedia (dalam satu kata, bagi waktunya rata per huruf; gambar putih dulu, lalu `clip` sepanjang bagian yang sudah dibaca dan gambar kuning). Frasa selesai = dua baris kuning penuh, lalu diganti frasa berikut seketika (tanpa pudar, tanpa pantul).
- Angka ditulis dengan huruf seperti hasil transkripsi ("TIGA BELAS JUTA"); di naskah bulatkan angka besar ("hampir empat belas juta") supaya caption pendek.
- Tanpa judul tetap, stiker, panah, ikon, label, bilah progres, logo, atau tanda air. Nama akun dari data/brand.json hanya kalau pemilik meminta, kecil di pojok atas.

## Suara
- Speko: gaya **ceria** (pembawa fakta yang riang dan sedikit takjub, kalimat pendek, nada naik di "Tahukah kamu?" dan di tanda "!"), tempo sedang-cepat.
- Musik: latar ringan dan lucu disintesis lokal (petikan ukulele/pizzicato atau xylophone, akord mayor), rendah sekitar -20 dB, turun lagi di bawah suara. (Dugaan; audio asli tidak didengar.)
- SFX: hampir tidak ada. Paling banyak desir angin pelan di adegan salju dan satu "pop" lembut saat maskot muncul kembali. Tidak ada bunyi di setiap potongan.

## Wajib
- Semua benda, termasuk langit dan awan, terlihat seperti plastisin: bulat, matte, bertekstur bekas jari, sedikit tidak simetris.
- Satu maskot hewan cokelat bermata besar milik studio, tampil minimal di 3 dari 6 adegan (pembuka, kesimpulan, penutup).
- Adegan sama panjang (200 frame) dengan potong langsung; suhu warna bergantian hangat ↔ dingin.
- Gerak tokoh bertangga 15 fps dengan getar kecil per pose; kamera pelan satu arah per adegan.
- Caption karaoke kapital putih bergaris hitam, isian kuning per huruf, posisi tetap.
- Struktur naskah: hook membalik anggapan → pelurusan → bukti → angka → kesimpulan bernuansa → pembeda istilah. Semua fakta bersumber dan dibulatkan jujur.

## Jangan
- Jangan menyalin maskot, kostum penyelidik dengan peta yang sama, topik, atau kalimat dari video sumber; jangan logo, tanda air, atau nama akun asli.
- Jangan pakai AI gambar/video, model 3D unduhan, atau foto; jangan gaya realistis, 2D datar, atau anime.
- Jangan material mengilap/plastik keras (`metalness` > 0, `roughness` < .7 selain mata) dan jangan bola mulus sempurna tanpa noise (terlihat seperti CGI biasa, bukan tanah liat).
- Jangan transisi efek (pudar, sapuan, zoom), jangan potongan di bawah 3 dtk atau panjang adegan tidak seragam.
- Jangan motion blur dan jangan gerak tokoh yang mulus 30 fps penuh (hilang rasa stop-motion).
- Jangan teks di sepertiga atas, caption lebih dari 2 baris, huruf kecil, atau caption menutup wajah.
- Jangan kartu penutup, logo, atau ajakan follow lisan kecuali diminta.
- Jangan topik sedih/serius dengan maskot ceria.

## Contoh frame
- `asli/contoh-1.jpg` — tiru: ruang kerja hangat yang padat properti (lampu meja merah menyala, rak, jendela bersalju) dengan latar buram, maskot di kiri bawah menunjuk papan topik di kanan; bulu bertekstur pahatan. Jangan tiru tokoh, kostum, dan peta yang sama.
- `asli/contoh-2.jpg` — tiru: dunia plastisin murni: langit dioles, awan pipih, matahari berwajah dengan sinar zig-zag bermotif, pasir berlapis pita oranye-merah, hewan pendukung bermata besar di kiri tengah; caption 2 baris dengan kata pertama sudah kuning.
- `asli/contoh-3.jpg` — tiru: padang salju pastel putih-biru-lavender, barisan hewan kecil berpipi pink di kiri bawah; isian kuning berhenti di tengah kata (bukti sapuan per huruf).
- `asli/contoh-4.jpg` — tiru: close-up metafora dua benda berdampingan (dingin tinggi di kiri, hangat bergelombang di kanan) di latar biru muda polos, permukaan seperti krim/tanah liat yang dioles; caption terisi penuh kuning.
- `asli/contoh-5.jpg` — tiru: wajah maskot memenuhi layar, mata besar mengilap, hidung pink, payung merah rajut, salju turun, papan kayu kosong di bawah wajah tempat caption menimpa.
- `asli/contoh-6.jpg` — tiru: penutup senja pink-oranye-ungu dengan pegunungan es, maskot bersama keluarga hewan berbagai ukuran di tengah bawah, lampu tepi hangat di bulu dan es.
