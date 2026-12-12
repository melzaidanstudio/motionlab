# Gaya 62 — 3D Toon

Ringkas: Reel cerita bertokoh: set 3D bertekstur (ruangan dan tempat luar) di bawah cahaya dan bayangan sungguhan, dengan tokoh toon 2D datar yang berakting di dalamnya. Satu rig cahaya bernama per beat sesuai situasi (tempat gelap tetap gelap, tempat terang tetap terang), kamera kecil dan tenang (mendarat, melayang, paling banyak satu gerak ber-easing per shot), semua pergantian gambar lewat dissolve, dan caption SATU KATA yang muncul tepat di waktu ucapnya. Tidak ada yang kaku: tangan berayun melengkung, pose terus melambat sepanjang tahan, kain dan rambut berayun telat, lampu gantung bergoyang, daun bergerak ditiup angin.

Cocok untuk: cerita bertokoh dari naskah jadi: horor, misteri, drama, komedi, dongeng, kisah sehari-hari di dapur, kelas, warung, jalan kampung, kebun malam. Tidak cocok: explainer data, talking-head, slideshow, potongan rekaman nyata, cerita tanpa tokoh.

## Palet
- Teks/tema: tinta `#101A24`, malam `#0A1118`, kertas `#F4F1EA`, bara `#D9532C`, emas `#EDB23A`, teal `#23808F`
- Garis tinta set dan tokoh: plum `#17112B`, bukan hitam atau abu. Tiga tingkat: properti 4-5 px plum, properti dekat ("hero") 9-14 px plum, sambungan 2,6-3,4 px warna permukaan pada ±60 % kecerahan
- Set dapur contoh: kayu `#8B5A33` / `#5E3A22` / `#A06A3A`, dinding mint `#7ECDBA` dengan pita `#2E5E58`, ubin `#E7DEC8` / `#D4CCB5` / `#EEE7D6`, baja `#B9BCC4`, tirai `#CFC0AB`, besi `#3D3A44`, lantai `#C4BBAD` / `#AEA497`, plafon `#6A472E`, reng `#C9AE86`, balok `#7B5030`. Plester dan ubin mendekati netral: warna datang dari cahaya
- Tanah luar malam hampir netral `#37352F` / `#47443E` (biar rig yang menentukan dingin/hangat)
- Warna cahaya: lampu minyak `#FFB27A`, langit siang lewat jendela `#FFF0D8` (langit `#6C8CC8`, pantulan lantai `#FFE2B8`), bulan `#B8E0D8` (zenit `#051216`, kabut `#16342E`, awan `#21433E`), senter `#E8F0FF` / `#E6F0E4`, lentera `#FFDFA8`
- Tokoh: kostum saturasi di bawah ±0,6 (kalau tidak, gosong di samping lampu); kulit contoh `#B97A4B`; mata putih `#FFFDF6`, mulut `#5A1E2E`, lidah `#C4505E`, gigi `#FFF8EC`

## Tipografi
- Caption: **Barlow** 800, 70 px, putih `#FFFFFF`, garis `#101A24` 9 px (garis di bawah isi), bayangan `0 3px 5px rgba(0,0,0,.35)`. Boleh diganti satu font Google lain yang punya bobot 600 dan 800 bila pesanan/brand meminta.
- Teks kecil di set (papan toko, catatan kertas, layar HP chat): Barlow 600.

## Gerak & kamera
- Lensa (fov vertikal three.js): 76-88 di dalam ruangan, 50-65 di luar, tidak pernah > 95; fov tidak berubah di dalam tahan (dorong = dolly). Horizon 35-60 % dari atas pada ≥ 70 % frame. Kamera berdiri DI DALAM ruangan setinggi dada: ±74 % tinggi orang berdiri (y 1,47-1,68 untuk tokoh duduk, 1,32-1,35 di jalan; tokoh 2,25 satuan, pusat kepala berdiri y 1,55). Pitch kecil, titik pandang dekat tinggi kepala.
- Hanya tiga gerak: **mendarat** (settle, mulai di frame pertama dissolve dari pose beberapa cm meleset, puncak ≤ 25 px/frame), **melayang** (drift, harus bergeser menyamping: maju .015-.1 dan samping .05-.22 satuan per shot dalam sumbu kamera), **satu konektor** per shot (0,8-1,4 dtk, bezier .4,0,.7,1, puncak di 40-70 % panjangnya, dijangkar ke kata yang dibayarnya).
- Dilarang: orbit, roll, goyang handheld, getar layar, whip, wipe, spline melewati kunci. Batas: ≥ 50 % frame di bawah 110 px/s, ≤ 15 % di atas 430 px/s, puncak ≤ 2000 px/s, ≤ 14,7 gerak per menit. Diam > 1,1 dtk harus ada yang bergerak selain tokoh (api, uap, tirai, kabut, cahaya).
- Dissolve, tanpa potong keras: 8-21 frame easing sinus (ruang sama sudut baru 12-14, ganti waktu/cahaya 12-21, tempat lain 15, pengungkapan cepat 8-12). Selesai paling lambat 4 frame setelah kalimat mulai. Kamera yang keluar bergerak < 2 px/frame. Pergantian gambar pertama paling lambat 2,4 dtk. Video ditutup fade ke hitam 14 frame.
- Kedalaman: ≥ 4 bidang di 75 % frame; benda dekat (bangku, meja, tepi tanah) di ≥ 65 % shot menutupi 8-20 % frame; kepala terbesar 230-422 px di ≥ 60 % frame. Fokus tajam di jarak tokoh (lebar 4,9 / pita 2,8 / pudar 3,4 untuk wide; 3,7 / 1,7 / 2,8 lebih dekat); rack fokus 15-24 frame sekali-dua kali per film.
- Cahaya berubah hanya di dissolve, atau kurva S 12-15 frame di dalam shot (lampu menyala pada kata). Satu-satunya pengecualian sumber berkedip: celup 5-7 frame, kedalaman ≤ .85, maks 3 kedipan per detik.
- Akting (dari `acting.md`/`animation.md`): kata kerja yang dinarasikan dilakukan tokoh yang disebut tepat di katanya (mulai -3..+6 frame dari kata, tangan/benda menempuh ≥ 60 % diameter kepala, kontak terlihat di atas garis meja); ayunan tangan 8-14 frame dengan kurva mulai cepat `1-(1-u^1,15)^2,15` (±46 % jalan di 30 % waktu) lalu lewat 7-12 % dan kembali dalam 4-6 frame; gerak besar mengajak badan (condong, tulang punggung, bahu); kedip 3 frame, jarak ≥ 8 frame, ±0,6/dtk; wajah ≥ 3 gambar per shot fokus ≥ 2 dtk; pendengar bereaksi 4-9 frame setelah pembicara, kaget 1-3 frame setelah sebabnya, tidak pernah mendahului sebab; maks satu penggerak besar per 12 frame; 10 % terakhir pose melambat sepanjang tahan; kain/rambut pegas dengan angin (12 untuk angin malam); orang takut napas berat dan tangan gemetar; jalan siklus 22 frame, naik-turun kepala 20 % diameter kepala, kaki tidak tergelincir. Tanpa motion blur pada tokoh.

## Tempo & struktur
Durasi 35-60 dtk narasi (±70-120 kata), beat 3-4 dtk = ±12-14 beat/shot. Naskah tidak dikarang di gaya ini: pecah naskah jadi kalimat lisan pendek tanpa mengubah makna. Pakai 1-3 set dengan beberapa rig dan sudut, bukan tempat baru tiap beat.
- 0-2 dtk HOOK: tokoh sudah beraksi di frame 0 (pose selesai, benda di tangan, tatapan terarah), caption kata pertama sudah tampil; dissolve atau konektor pertama sebelum 2,4 dtk.
- Panjang shot 1,6-3,5 dtk (median ±2,3, maks 8; > 4 dtk butuh kejadian tiap 3 dtk). Ganti tempat per kalimat: < 1,5 dtk 0, 1,5-3 dtk 1, 3-5 dtk 2.
- Lengkung cahaya mengikuti cerita: mis. siang lewat jendela → senja → lampu minyak → padam/senter → bulan. Dua beat di set yang sama dan cerita bilang satu lebih terang: harus lebih terang permukaan demi permukaan.
- Akhir: kalimat terakhir + fade hitam 14 frame; kalimat penutup brand diucapkan sebelum fade bila ada.

## Caption & teks layar
- Caption dari `transcript.json`, SATU KATA per kartu. Kata fungsi bergabung: "ini", "itu" ke kata sebelumnya; "di", "ke", "dari", "yang" ke kata sesudahnya (hanya bila kata berikutnya datang ≤ 0,25 dtk), asal kartu ≤ 16 huruf dan ≤ 4 suku kata. Kartu tidak pernah melewati koma/titik.
- Muncul 3 frame sebelum katanya, tetap sampai kartu berikut menggantikan; ganti keras 1 frame tanpa fade/skala/geser; tetap putih tajam di atas dissolve; kartu kosong di frame pertama fade akhir. Kata pertama tampil sejak frame 0.
- Posisi tetap seluruh video: tengah x 540, garis dasar y 1376.
- Teks tidak pernah menutupi tokoh: kotak kata + 16 px tidak menyentuh tokoh di frame mana pun (termasuk saat celup, lompat, condong). Mata dan mulut di luar y 1300-1400. Bila bertabrakan, pindahkan kamera atau akting, JANGAN caption. Kaki tokoh berdiri mendarat di atas y 1284 (atur jarak/horizon), atau tutupi kaki dengan benda dekat (meja, bangku), atau taruh tokoh di x < 240 / > 840.
- Teks lain: teks kunci ≥ 80 px dari sisi; label atas tidak lebih tinggi dari y 180 (mis. catatan kertas kecil "jam/tenggat" di atas layar, menjauhi kepala); layar HP chat berwarna kertas di dalam set. Tidak ada teks lain di pita caption.
- Zona aman studio: x 70-930, y 180-1540; tanpa teks cerita di bawah y 1400.

## Suara
- Speko gaya **serius** untuk horor/misteri (pelan, rendah, jeda panjang), **tenang** untuk drama dan dongeng, **ceria** untuk komedi. Satu suara narator sepanjang video.
- Bed dan SFX di frame kata, bukan jarak rata: hujan .09, dengung .16, whoosh di bawah dissolve .28-.30, pukulan di kata .30-.45, gong/saron (nuansa lokal, tipis) .28-.45, guntur/pukulan dalam .50, getar HP .30, naik lembut di kalimat penutup .12. Suara tetap volume 1. Hapus whoosh bila gerak kameranya hilang.
- Loudness −16 s.d. −14 LUFS, rentang < 6 LU, true peak ≤ −1 dBFS.

## Wajib
- Satu rig bernama per beat yang cocok dengan sumber cahaya nyata (matahari, lampu, senter, bulan); tiap cahaya hangat punya sumber yang terlihat atau jelas. Lantai di bawah sepatu 0,35-0,55 dari lantai terang di barisnya; dinding di belakang tokoh ≥ 0,4 dari kostumnya di bawah satu sumber.
- Wajah menunjukkan perasaan sebenarnya di tiap kata; tidak memakai satu wajah untuk situasi berbeda. Tokoh tidak pernah diam menganggur.
- Satu tubuh tanpa sambungan (kepala, leher, badan, lengan satu garis luar), leher ramping lurus, tangan manusia (telapak + jari; tangan menggenggam hanya menampilkan jari yang melingkar). Benda benar-benar dipegang/disentuh; pose sesuai perasaan.
- Petunjuk budaya lokal halus: maks 1-2 yang terbaca per shot.
- **Batas QC (wajib lulus sebelum status `siap-upload`)**: skor gambar (rubrik 16 baris, bobot total 25, `asli/references/qa-and-judging.md`) ≥ 8 dan skor animasi (rubrik 12 baris A1-A12, bobot total 26, `asli/references/animation.md`) ≥ 8, dihitung berbobot, TIDAK ADA baris di bawah 6. Gerbang yang gagal = video gagal walau skornya tinggi: tanpa orbit/potong keras, kedipan ≤ 3/dtk, akting tepat di 3 kata kerja yang dicek, teks tidak menutupi tokoh, tokoh tidak menganggur, kaki menapak, cahaya sesuai situasi, deterministik. Bila tidak lulus: laporkan skor dan baris yang gagal di `status.json` dan jangan naikkan status.

## Jangan
- Jangan orbit, gerak terus-menerus, getar, whip, wipe, atau potong keras.
- Jangan menaikkan kecerahan untuk "terbaca": malam tetap malam; keterbacaan dari penempatan dan tepi terang tipis pada lengan.
- Jangan motion blur pada tokoh (jadi tumpukan salinan tangan).
- Jangan kepalan menggenggam udara, sepuluh jari pada tangan menggenggam, leher menggelembung, garis sambungan antar bagian tubuh.
- Jangan meniru tokoh, desain, lelucon, atau cerita channel lain; teknik saja.
- Jangan mengedit atau me-render ulang episode yang sudah diunggah; perbaikan masuk ke gaya ini.

## Membangun di motlab
- **three.js** (`templates/template-three.html`, ubah ke `W = 1080, H = 1920`). Satu halaman per beat/kelompok shot; shot = daftar segmen kamera berjangkar pada waktu kata dari `window.WAKTU`. Dissolve = render shot A, salin ke `#c`, render shot B, salin dengan `globalAlpha` sinus. Caption dan lapisan udara digambar 2D setelah salinan.
- Port dari `asli/kode/` (bacaan dan resep, jangan dijalankan):
  - `sets/kitchen.ts`, `classroom.ts`, `shop.ts`, `street.ts`, `palms.ts` → data set: `ROOM` (dinding x/kiri/belakang/depan/plafon), bukaan jendela/pintu dengan jeruji dan tirai, kursi/tanda posisi, lampu praktis (`flame`, `bulb`, `tube`, `screen`, `torch`, `sign`), palet, daftar bagian. Ruang maks 6,5 satuan dari dinding yang dilihat.
  - `world/rich/parts.ts` + `kit.ts` (papan, ubin, jeruji, bilah; bobot garis `LINE`), `set.ts`, `RichSet.tsx` (cangkang ruang, kartu langit di luar bukaan, lampu), `textures.ts` (serat kayu, ubin, plester dilukis prosedural ke `CanvasTexture` 512-1024 px sekali di `ready`), `material.ts` (Lambert + sudut aus + kotoran dekat lantai lewat `onBeforeCompile`), `light.ts` + `rigs.ts` (`LightState`, preset `DAY_WINDOWS`, `DUSK`, `OIL_LAMP`, `MOON_ONLY`, `PHONE_TORCH`, `EXTERIOR_DAY/DUSK/NIGHT`, `EXTERIOR_MOON*`, `flickerAt`), `OutdoorSky.tsx` + `outdoorPaint.ts` (langit, cakram matahari, awan, bintang), `Movers.tsx` (daun/rumput berayun).
  - `world/Character.tsx` → tokoh dilukis dengan kanvas 2D (sudah kode `ctx`): kanvas 1120 lebar untuk figur 960 tinggi, kepala r 138, satu garis luar, gaya rambut (`side_part`, `spikes`, `bun`, `long_centre`, `pigtails`, `crop`, `peci`, `peci_putih`), baju (`dress_dots`, `button_wrap`, `pocket`, `plain`, `stripes`), 22 mood. `world/acting.ts` (trek akting, `landOn`, `react`, `limbCurve`, `arcDelay`, `creep`, hit, kedip, napas, pegas kain) dan `walk.ts` → fungsi murni dari frame. `world/rich/RichFigure.tsx` → papan billboard (menghadap kamera di sumbu y, berdiri di kaki) dengan `CanvasTexture`, plus mesh tersembunyi `alphaTest .5` + `MeshDistanceMaterial`/`MeshDepthMaterial` supaya bayangannya sesuai bentuk.
  - `world/camera.ts` (`P`, `truck`, `seg`, easing `drift`/`settle`/`connector`/`bell-hold`/`freeze`/`clipSeg`), `template/Caption.tsx` (aturan kartu kata) → `scenes/caption.js` gaya ini, `template/Air.tsx` (berkas cahaya bulan, kabut, debu/bara pada posisi nyata), `PhoneChat.tsx`, `NightLabel.tsx`, `starter/*` (contoh `shots.ts`, `acting.ts`, `lightTrack.ts`, `cast.ts`, `timing.ts`, `sound.ts`).
- Pasca-proses: rantai asli `RichPost.tsx` (garis tinta dari normal, AO, volume, bloom, DOF, grade) terlalu berat; di motlab pakai garis tinta dengan hull terbalik (`BackSide`, +.025 satuan, warna gelap permukaan condong plum, seperti `Hull` di `world/Toon.tsx`), bayangan kontak dengan tekstur bulatan lembut di bawah benda, bloom dan kabut di 2D setengah resolusi (`screen`), DOF opsional (render set tanpa tokoh fokus, blur 2-4 px di 2D, lalu tokoh di atasnya).
- Performa GTX 1650: `setPixelRatio(1)`, `PCFShadowMap`; maks 2 lampu berbayangan (langit/matahari 2048, lampu titik/sorot 1024); set ≤ ±200 ribu segitiga, tekstur ≤ ±20 buah 512-1024 px; maks 3 tokoh per shot (tiap kanvas tokoh diunggah ulang per frame); dissolve = dua render hanya selama 8-21 frame; `SUB = 1`. Uji `?scale=0.4` dulu.
- QC di motlab: still frame 0, tiap kata kunci, awal/akhir tiap shot, tengah tiap dissolve, frame terakhir; lembar kontak; uji HP redup (`colorchannelmixer=rr=.62:gg=.62:bb=.62,scale=360:-1`); potongan dekat leher/tangan/benda dipegang; potongan frame berurutan bernomor (`drawtext` nomor frame) untuk 3 kata kerja. Penilaian oleh agen QC baru tanpa catatan pembuatan.
- Huruf: `get_font.py get "Barlow" "wght@600;800"`; tunggu di `window.ready` sebelum melukis tekstur bertulisan.

## Contoh frame
- `asli/contoh-1.jpg` — tiru: dapur dalam ruangan dilihat setinggi dada dengan lensa lebar, plafon balok kayu bergaris plum, dinding mint, panel anyaman dan jendela berjeruji terang di kiri, rak toples, jam dinding dan kalender di belakang, bola lampu menggantung di kiri atas, meja panjang bertaplak kotak-kotak merah muda dengan mangkuk-mangkuk, bangku kayu dekat kamera sebagai benda depan; ibu bercepol tersenyum mata terpejam sambil merentangkan tangan ke meja, anak berambut gelap duduk di kanan menoleh padanya; caption satu kata putih bergaris gelap "terbuka" di y 1376, tidak menyentuh tokoh.
