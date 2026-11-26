# Gaya referensi: mf-dunia-2d ("Dunia 2D Bertekstur", Motion Format)
Sumber: Resep Gaya Motion Format v2 (kelas berbayar milik pemilik, **pakai pribadi, jangan dibagikan**), resep
`dunia-2d` + adegan contoh "Bromo, gunung di tengah lautan pasir". Seri asli: "Kenapa seminggu 7 hari?" (manuskrip
emas), "Umur Bumi = 24 jam", "Kapal tanpa awak" (noir), "Gua Kristal Naica" (anime), "Danau Toba" (anime sinar dewa).

Bahan siap pakai di studio:
- Templat adegan: `pustaka/mf/dunia-2d.html` (4 varian dalam satu file, patuh kontrak render3d, deterministik, lokal)
- Mesin 2D bersama: `pustaka/mf/_2d/` (`core.js`, GSAP 3.12.5, three r128, font lokal + `fonts/LISENSI.txt`)
- Pemasang: `pustaka/mf/_2d/pasang_2d.py` · pembuat contoh: `pustaka/mf/_2d/buat_contoh_2d.py`
- Contoh hasil mesin studio: `pustaka/mf/contoh/dunia-2d.mp4` (anime-fajar, 3,2 dtk, hook `editorial`), `dunia-2d.jpg` (6 dtk),
  still varian: `dunia-2d_noir.jpg`, `dunia-2d_catair.jpg`, `dunia-2d_ukiran.jpg`, `dunia-2d_anime-siang-diagram.jpg`

Ini satu **keluarga** gaya. Tiga tombol di blok `[1] PILIH GAYA` templat:
- `VARIAN` (cara melukis): `anime` · `noir` · `catair` · `ukiran` (+ resep `manuskrip`, `gouache` yang belum ada kodenya)
- `SUASANA` (palet + cahaya): anime `fajar|siang|malam` · catair `pagi|siang` · noir `malam` · ukiran `kertas`
- `DIAGRAM`: `true` = contoh "diagram di dalam dunia" (topik sains)
Di episode tulis langsung: `const VARIAN = q.get('v') || 'noir';` dst. (`q` = parameter URL atau `window.MF2D_Q`).

## Elemen WAJIB studio
Nama akun dari `brand.json`: **@jaditauaku** (brand `jaditauaku`).
1. **Hook beranimasi** (`pustaka/hook/`, baca README) lewat `STUDIO.hook` di adegan PERTAMA. Hook = judul pembuka:
   templat otomatis menyembunyikan kicker + judul 2 baris bawaan gaya (`sembunyiBilaHook: '#tKick,#tJudul'`).
   Gaya hook per varian: anime → `editorial` (atau `clean` untuk anime-siang sains) · noir → `mesinketik` atau `bold` ·
   catair → `editorial` · ukiran → `editorial`/`mesinketik`. `tahan` kosong (dicari "bongkar" di semua baris).
   Hapus `intro_cover` dari script.json; isi `hook_teks`.
2. **Kalimat hook:** "Kamu tau ga? [tempat/kejadian] [fakta yang bikin penasaran]. [Pertanyaan]? Yuk, kita bongkar."
   Hook visual tetap milik gaya: sesuatu yang menutup lalu tersibak (awan, kabut, tirai, cipratan) sambil kamera turun.
3. **Watermark** `style.watermark: "auto"` (JADITAUAKU kanan bawah, build.py).
4. **Cover IG** = still puncak hook di atas dunia yang tersibak: `python pustaka/hook/ambil_cover.py ... --out posting/cover.jpg --grid posting/cover_grid.jpg`.
   Puncak hook bisa jatuh saat awan pembuka masih menutup → pakai `--t` (±2,0-2,6) saat dunia sudah terbuka.
5. **Sumber:** `source` per adegan (`sourceBottom 300`, di atas kaki depan yang gelap). Untuk legenda tulis "cerita rakyat"/"konon".
6. **Caption IG**: tim-sosmed seperti biasa; baris pertama = rasa penasaran tempat ("Gunung ini berdiri di tengah lautan pasir. Kok bisa?").

## Ringkasan satu paragraf
Dunia 2D yang dilukis ulang tiap frame di canvas: berlapis-lapis (langit, gunung jauh, punggung, medan tengah, subjek,
punggung dekat + tokoh siluet, rumput depan), kaya tekstur dan cahaya (kabut, sinar dewa, pendar, butiran kertas,
raster, arsiran), dan kamera 2,5D yang tidak pernah diam. Satu mesin, empat cara melukis: lanskap anime, noir novel
grafis, cat air, ukiran tembaga. Penjelasan sains digambar DI DALAM dunia (berkas cahaya, molekul, panah), bukan
diagram di latar kosong. Rasanya: "kita pergi ke sana".

## Cocok · tidak cocok
- **Cocok:** sejarah, legenda, alam, geografi, asal-usul, misteri, sains yang punya "tempat" (gunung, laut, gua, kota tua,
  langit, cuaca). Juga pembuka/penutup bersuasana untuk gaya lain.
- **Tidak cocok:** perbandingan angka padat, tutorial aplikasi, daftar 10 tips, anatomi mesin (pakai gaya 6/isometrik).
  Hindari 3D primitif/tanah liat polos.
- Untuk akun kita: pilar "sains kejadian viral" dan "cara kerja alam sehari-hari" (kenapa langit biru, kenapa hujan
  berbau, kenapa gunung berasap) cocok dengan `anime-siang + DIAGRAM`.

## Format (durasi, tempo, kata)
| | Resep MF | Untuk kita |
|---|---|---|
| Durasi | Shorts 30-60 dtk | 40-60 dtk |
| Tempo VO | pencerita hangat & pelan, ±15-17 huruf/dtk | ±2,4 kata/dtk |
| Kata | - | 95-140, maks 145 |
| Kata pertama | 0,3 dtk | 0,3 dtk |
| Jeda | "…" sebelum kejutan | default 0,3, tanya 0,5, akhir adegan 0,3 |

## Struktur naskah (per detik, sudah termasuk hook studio)
| Detik | Bagian | Pola | Kamera |
|---|---|---|---|
| 0-2,5 | Hook: dunia tersingkap (WAJIB) | "Kamu tau ga? [fakta tempat yang mengejutkan]." | turun/mundur dari langit, awan pembuka tersibak, sinar menyala |
| 2,5-9 | Tempatnya + bongkar | "[Pertanyaan]? Yuk, kita bongkar." lalu "Di [tempat]..." | dolly-in pelan + geser, 1-2 label |
| 9-20 | Masuk ke mekanisme | "Ternyata..." | transisi menyambung → menyelam/menembus objek, malam→siang, zaman lampau |
| 20-35 | Puncak | satu momen wow + satu bunyi | gerak paling besar: guncang, derek naik, kilat |
| 35-45 | Jawaban | kalimat inti, kata kunci aksen | tarik mundur memperlihatkan semuanya |
| 45-55 | Penutup | pertanyaan ke penonton / kesimpulan | mundur jauh, lentera/sinar jadi titik "?" |

Contoh pola hook (bukan jiplakan):
- "Kamu tau ga? Ada danau sebesar Singapura yang dulunya gunung. Gimana caranya? Yuk, kita bongkar."
- "Kamu tau ga? Langit siang biru, tapi luar angkasa hitam pekat. Terus birunya dari mana? Yuk, kita bongkar."

## Gaya bahasa
- Mendongeng, hangat, pelan: "Bayangin kamu berdiri di sini...", "Konon...", "Ternyata...".
- Kalimat 6-12 kata, jeda sebelum kejutan. Legenda selalu diberi penanda ("menurut cerita rakyat").
- Noir: kalimat lebih pendek, nada berbisik, misteri. Ukiran/manuskrip: sedikit lebih formal tapi tetap lisan.

## 7 hal yang membentuk gaya
### 1. Kamera
- 2,5D: tiap lapisan punya faktor paralaks `p` (langit .03 → rumput depan 1,15). Dasar = dolly-in pelan + goyang `nz()` 6-8 px.
- `kamera(t)` di blok `[7]` dengan `E.io/E.s`; titik layar benda: `layar(x, y, p)` dengan `p` SAMA dengan lapisannya.
- Hook: turun/mundur dari langit sambil awan pembuka tersibak. Tidak ada frame diam.

### 2. Cahaya
- Satu sumber jelas (matahari/bulan/lampu) di `PAL.surya` (x < 540 = dari kiri). Rim terang & sisi bayangan gunung serta
  arah sinar dewa otomatis mengikuti sisi cahaya.
- Isi palet (bukan kode): `sinarKuat` (fajar 1,1 · siang .55), `mekar` (bloom .32/.16), `noda` (soft-light .5), `vin`, `bulan`, `bintang`.
- Varian gelap: cahaya hangat hanya SATU warna (noir `#FFC84A`). `pendar()` digambar SETELAH pasca (tidak dimakan raster/kertas).
- Perspektif udara lewat palet: jauh pucat mendekati langit, dekat gelap & kontras. Pita kabut di kaki tiap kelompok gunung.

### 3. Palet (hex) per varian-suasana
| kunci | langit | darat & subjek | cahaya / aksen |
|---|---|---|---|
| `anime-fajar` | `#1E2753 → #4A4C8C → #B97498 → #F2A47C → #FFDDA4` | gunung `#8A84B3 #6F6A9D #55598B`, subjek `#5D5677 #44556B`, kabut `#F6D2C2` | matahari kiri rendah, rim `#FFBF86`, aksen `#FFD27A` |
| `anime-siang` | `#2A64B8 → #93C4EC → #DDF0F8` | hijau `#5E93A6 #4E7A5E #2F5D45`, pasir `#C9B48F`, air `#3F86C4` | matahari tinggi kiri, sinar .55, bloom .16, vinyet navy tipis |
| `anime-malam` | `#070B1E → #26305E → #3E4878` | `#2D3664 #1B2342` | bulan kanan, bintang, lampu `#FFC870` |
| `noir-malam` | `#04060B → #0A1426 → #11223B → #1E2F49` | siluet tinta, pasir `#3B4F6C`, kabut `#6A83A0` | bulan `#EEF2F5`, SATU hangat `#FFC84A` |
| `catair-pagi`/`siang` | kertas `#F4EFE4`/`#F5F1E8` | biru `#7F9CC8 #5B77AE`, hijau `#6D8C7B`, oker `#DCC29C`, tinta `#2B2B35` | matahari blot oker, aksen `#A4553A` |
| `ukiran-kertas` | garis ukir di `#E9DCC0` | tinta `#2B1D14`, sepia `#8E8272 #5C5247` | matahari vermilion `#B5442A` |
| Manuskrip Emas (resep) | perkamen `#EADBB6` | lapis `#1E3A94 #101F55`, malakit `#2E8A62`, tinta `#2B1A10` | emas daun, vermilion `#C23A22` |
| Poster Gouache (resep) | pita `#2C6A9A → #EDE6C9` | air `#79B6C8`, hijau `#5C8A3E`, krem `#F7EAD0`, tinta `#1C2430` | oranye cetak `#D9542B`, kunci `#FFC54D` |
Suasana baru = tambah baris di `PALET` (salin yang paling mirip, ganti warna).

### 4. Bahan & tekstur (isi cabang `cat()` / `pasca()`)
- **Anime:** bentuk diisi warna rim lalu digeser (14, 5) diisi warna dasar → pita terang di sisi cahaya; sisi bayangan poligon
  `o.gelap` tinta 28 %; kaki gunung pudar ke kabut (gradien 380 px). Pasca: sinar dewa 15 berkas (diklip di atas punggung dekat)
  → `mekar(.32)` → `noda` soft-light .5 → vinyet ungu. Butiran .14.
- **Noir:** anime + `kuas()` bertirus sepanjang punggung (3-7 px), awan bergaris tinta (stroke lalu fill), pasca sinar bulan →
  `rasterTitik(c, 7)` (titik heksagonal multiply, besar di nada tengah) → vinyet kuat → pendar hangat tanpa raster. Butiran .28.
- **Cat air:** isi α .86 + rembesan bergeser (4, -5) α .22; `noda()` multiply .55 (granulasi) + gradien ke kertas di bawah;
  tepi basah = punggung digaris 2× (9 px α .1 dan 2,4 px α .45). Langit gradien α .75 + noda .28. Pasca: kertas multiply + vinyet cokelat.
- **Ukiran:** bentuk diisi kertas diwarnai lalu `arsir()` (tebal = 1 − lum; nada > .5 tambah silang 60°, garis `bengkok`), punggung
  bergaris tinta 2,6 px, langit garis mendatar menipis ke cakrawala, matahari lingkaran + jari-jari vermilion, foxing tipis.
- Tekstur IKUT lapisan (bukan stiker di layar). Benda berat dipanggang sekali (`sekali(L, '_kunci', fn)`).

### 5. Tipografi (font lokal `_2d/fonts/`; judul 84-150 px, subtitle 56-62 px 700-800)
| Varian | Judul | Pendamping / subtitle |
|---|---|---|
| anime | Shippori Mincho B1 800, `#FFF5E6`, baris 2 `#FFD889` (siang `#FFE27A`), bayangan ungu + pendar | Zen Maru Gothic 700 |
| noir | Eczar 800 `#EEF2F5`, bayangan tinta offset `6px 7px 0 #04060B`, baris 2 `#FFC84A` | Bitter 800 |
| catair | Gilda Display `#2B2B35`, baris 2 `#A4553A`, halo kertas | Alegreya Sans 800 |
| ukiran | IM Fell English SC `#2B1D14`, baris 2 `#B5442A` | Spectral 700 |
| manuskrip (resep) | Cormorant Garamond 700 | Crimson Pro 700 |
| gouache (resep) | Ultra + bayangan cetak 2 warna (oranye 6 px, indigo 12 px) | Cabin 700 |
**Jangan** font teknis/kondensed/mono. Semua font di tabel sudah lokal.

### 6. Subtitle & label
- Mode `subtitle: 'adegan'` (subtitle gaya digambar adegan dari CUES), caption build.py disembunyikan.
- Per kata, frasa 2-4 kata, `y: .77` (±1480 px; MF aslinya .795, dinaikkan supaya di atas 380 px terbawah), di atas
  punggung dekat yang gelap. Kata kunci = `SCENE.sub.kunci`.
- Bentuk per varian (CSS templat): anime teks polos berbayang lembut, kunci kuning · noir kotak komik putih garis 5 px +
  bayangan offset 11 px, kunci distabilo `#FFC84A` · catair sobekan kertas krem · ukiran label krem bingkai ganda.
- **Label** `label({...})` menunjuk benda yang sedang disebut, muncul di `MF2D.T('kata')`, ikut kamera lewat `layar(x,y,p)`
  (lihat `LBL` di blok `[10]`). Label ≥ 44 px, di x 70-920.
- **Tokoh** = siluet tanpa wajah dengan rim cahaya, kecil, pembanding skala.

### 7. Tanda tangan gerak
**Dunia tersingkap**: sesuatu menutup lalu tersibak (lautan awan/kabut/tirai/cipratan) sambil kamera turun/mundur dan sinar
menyala; diulang sebagai **transisi khas varian** (`tutup(c, p, t)`, p 0→1): anime = hembusan pasir/cahaya dari kanan ·
noir = cipratan tinta · cat air = satu tetes cat mekar · ukiran = tirai arsiran bergaris vermilion · manuskrip = debu emas /
balik halaman · gouache = sapuan penampang. Setelah layar tertutup penuh, adegan baru terbuka ≤ 0,2 dtk.

## Varian: cara memilih dari topik
| Topik | Varian | Hook |
|---|---|---|
| misteri, kriminal, kejadian malam, kapal, cerita "dingin" | `noir` | `mesinketik` / `bold` |
| alam, pagi, legenda, perjalanan, megah tapi hangat | `anime` + `fajar` | `editorial` |
| sains sehari-hari (langit, pelangi, hujan, angin, tumbuhan) | `anime` + `siang` + `DIAGRAM` | `clean` |
| malam, bintang, kota, misteri ringan | `anime` + `malam` | `editorial` / `neon` |
| puitis: cuaca, aroma, musim, kesehatan ringan | `catair` | `editorial` |
| sejarah abad 17-19, bencana lama, penjelajah, sains klasik | `ukiran` | `editorial` / `mesinketik` |
| agama, kalender, astronomi kuno (resep, perlu kode baru) | Manuskrip Emas | `editorial` |
| wisata, geografi daerah, angka besar ceria (resep) | Poster Gouache | `bold` |
**Supaya tidak kembar** (ganti ≥ 2 dari palet, font, gerak khas, transisi):
- Anime "Senja Ungu": langit `#2B1E3F → #E0607E → #FFB36B`, Kaisei Decol + Zen Kaku Gothic New. Anime siang alternatif:
  Zen Old Mincho + M PLUS Rounded 1c 800.
- Noir B "Hujan Kota": hujan 2 lapis, satu-satunya hangat merah neon `#FF5A4E`, Alfa Slab One + Bitter.
- Cat Air B "Senja Basah": `#F2E6D8` + ungu `#8A6FA8` + jingga `#E89A5B`, Fraunces + Nunito 800.
- Ukiran B "Biru Prusia": tinta `#1F3550` di kertas `#EEE6D3`, aksen oker `#C98A3B`, Cinzel + EB Garamond 700.
Semua font alternatif ini sudah lokal di `_2d/fonts/`.

## Diagram di dalam dunia (topik sains, blok `[9]`)
Fungsi siap pakai (koordinat layar, digambar setelah pasca): `berkasCahaya(c,x0,y0,x1,y1,t,{k,lebar:34})`,
`molekul(c,x,y,s,t,a)`, `titikJelas(c,x,y,r,warna,a)`, `pencar(c,x,y,t,t0,{n,jeda,umur,laju,r})`,
`panahEnergi(c,titik[],t,{k,tebal:16,warna})`. Contoh lengkap `diagramContoh()` ("kenapa langit biru").
Aturan terbaca: partikel r ≥ 14 px, atom r ≥ 30, panah ≥ 14 px, selalu garis tepi gelap `dgGaris` + cincin putih, warna
kontras (biru di langit biru diberi cincin putih, panah oranye), bergerak, maks 3 jenis benda, tiap benda berlabel,
muncul SETELAH hook/judul keluar.

## Cara membangun topik baru
- Ganti daftar `[6] DAFTAR DUNIA` (satu baris = satu lapisan, belakang → depan). Jenis: `langit`, `bukit {y,amp,fr,sd,miring,rim,semak,pohon}`,
  `gunung {cx,puncak,kaki,lebar,cekung,kawah,alur,asap}`, `dataran {y,riak}`, `danau {y,kilauX}`, `kota {y,tinggi,lebar,x0,x1}`,
  `batu {titik,tokoh}`, `rumput {y}`; tambahan semua lapisan: `kabut: [y,tebal,benih,kuat,laju]`, `ekstra: (c,t) => {}`.
- Jenis baru (laut, gua, sawah) = fungsi di `GAMBAR` (blok `[5]`): Path2D lalu `cat(c, P, warna, {rim, garis, bb, gelap})`.
- Asap/awan transparan digambar opak di `bantu(c, alpha, b => …)` lalu ditempel sekali (hindari "sosis").
- Cari blok lewat penanda `/* ==== [N]`, jangan nomor baris. Blok `[3] [4] [5] [8] [9]` dipakai apa adanya.
- Target ≤ 0,3 dtk/frame (contoh ±0,07 dtk di mesin studio).

## Suara, musik, SFX
- **Suara:** pencerita hangat dan pelan seperti mendongeng. Gemini Charon: "pencerita hangat yang mendongeng, pelan,
  jeda sebelum fakta kejutan". Noir: lebih rendah dan berbisik. ElevenLabs `speed .95, stability .5, style .35`. Edge `+0%`.
- **Musik:** ambient sinematik (pad, piano, cello, celesta); noir cello rendah + kontrabas pizzicato; ukiran/manuskrip harpa +
  paduan suara lembut. `--music <file>` bila ada, kalau tidak `"ambient"` `music_db -15`, `duck_db -8`.
- **SFX pelan dan jarang** (`sfx_auto: false`, `STUDIO.sfx`): `whoosh` -14 dB saat awan tersibak / transisi `tutup()`, `ding` -14 dB
  saat sinar menyala atau label emas muncul, `impact` -10 dB saat cap/angka mendarat atau setelah "bongkar" (cek tidak dobel
  dengan SFX hook). Ambience angin/ombak/jangkrik tidak ada di sfx.py → pakai `--music` ambience pelan bila perlu.

## Mesin studio (WAJIB dibaca sutradara-3d)
1. **Pasang** (satu perintah, path lengkap, tanpa `cp -r`):
   `python "pustaka/mf/_2d/pasang_2d.py" "konten/<ep>/scenes" --gaya dunia-2d`
2. **script.json:** `"three": "scenes/<id>.html"`, `"layout": "full"`, `style` dari gaya.json. Hapus `intro_cover`, isi `hook_teks`.
3. **Kontrak** `_2d/core.js`: tulis seperti Motion Format (`const SCENE = {dur, frame(t), build(tl), sub}`), `MF2D.boot(SCENE, STUDIO)`
   menyediakan `window.ready`, `renderFrame(t,fps)`, `SFX`, `renderCover()`. Durasi = `CUES.duration`. GSAP (`wIn/wOut` di
   `build(tl)`) di-seek deterministik. Tanpa internet: font, gsap lokal.
4. **Waktu dari suara:** `MF2D.T('kata', cadangan)`; simpan tabel adegan (detik desain ↔ kata VO) di satu objek, jangan geser angka satu per satu.
5. **Hook** di adegan pertama: `STUDIO.hook = {gaya: 'editorial', baris: '...|**...**', kicker: 'KITA BONGKAR'}`.
6. **Cek still:** `render3d.py konten/<ep>/scenes/<id>.html --snap 0.3,1.5,4,6,9 --out konten/<ep>/out/snaps --cues konten/<ep>/out/cues_<id>.json`.
7. Pratinjau browser: `<id>.html?putar=1&v=noir&s=malam&diagram=1` (server lokal di folder scenes).
8. Contoh ulang: `python pustaka/mf/_2d/buat_contoh_2d.py --gaya dunia-2d --q v=noir --hook mesinketik --still 6`.

## Gambar uji (detik `--snap 0.3,1.5,4,6,9`)
- **0,3:** hook memikat: bentuk besar menutup/tersingkap, cahaya (matahari/bulan + sinar), ≥ 3 kedalaman. Bukan layar polos.
- **1,5:** hook terbaca kontras dengan langit, kamera jelas berpindah dari 0,3, subjek mulai tampak.
- **4 (bila diagram):** benda penjelas besar, bergaris tepi, berlabel, setelah hook keluar.
- **6:** subjek + label jelas, perspektif udara terasa, tekstur varian terlihat di ukuran penuh (raster/arsir/kertas), subtitle
  terbaca di atas latar gelap, tanpa teks di luar zona aman (atas 180, bawah 1540, kanan 920).
- **9:** transisi khas varian sedang menutup layar rapi.
- `window.__errs` kosong.

## Detail lagi (pilih 3-5 per putaran)
- Satu benda bergerak di SETIAP lapisan: awan hanyut, asap/burung jauh, perahu/jip berdebu tengah, rumput/daun depan.
- Bayangan kontak di bawah tokoh, batu, pohon (elips gelap pipih α .3).
- Pohon jauh kecil sebagai siluet di punggung jauh (p .12, h 60-90) untuk skala.
- Pantulan di air (kilau matahari; dibalik untuk lampu kota/bulan). Bayangan awan melintas di dataran (α .12).
- Rim + aksesori tokoh: syal/rambut berkibar, ransel, lampu kepala (malam).
- Kabut kedua di kaki subjek + sinar yang menembus kabut.
- Daun/kelopak BERWARNA ≥ 10 px melayang menyamping (bukan titik putih kecil).
- Tekstur terbaca di ukuran penuh: naikkan `PAL.noda` (anime), raster (noir), noda (cat air), arsir (ukiran).

## Revisi cepat
- **"Datar seperti vektor"** → tambah 1-2 lapisan antara + pita kabut, naikkan `o.rim`, beri `o.gelap` pada gunung, tambah `mekar()`/noda.
- **"Terlalu gelap/tidak terbaca"** (noir) → `pasir/kabut` satu tingkat lebih terang, sinar bulan lebih besar, satu warna hangat dekat subjek.
- **"Kotor/keruh"** (cat air, ukiran) → kurangi α noda & kertas, kurangi foxing, jarangkan arsir (`jarak` 7 → 9).
- **"Judul/hook tenggelam"** → bayangan teks 2 lapis (keras + lembut) atau hook `posisi: 'tengah'`; jangan kotak di belakang judul.
- **"Kurang hidup"** → satu benda bergerak di tiap lapisan + goyang kamera `nz()`.
- **"Kembar dengan video lain"** → ganti varian/set alternatif, transisi khas, pindahkan sumber cahaya ke sisi lain.

## Jebakan teknis
| Yang terjadi | Perbaikan |
|---|---|
| Lingkaran transparan bertumpuk (asap/awan) seperti sosis | gambar opak di `bantu()`, pudarkan atas kolom dengan `destination-out` |
| Rim terang di semua tepi = garis luar | geser rim ke arah cahaya (rx 14, ry 5) + sisi gelap `o.gelap` |
| Pendar lampu melayang di atas awan pembuka | kalikan `GLK` (0 selama awan menutup) |
| Sinar dewa menyapu kaki depan | klip sinar di atas punggung dekat |
| Kabut di semua lapisan → dekat ikut pucat | `pudar: false` untuk lapisan dekat |
| Asap noir bergaris luar seperti per spiral | asap noir tanpa garis (`garisAwan: 0`) |
| Titik putih kecil di langit biru terbaca salju/bintang | hapus, atau daun/kelopak berwarna ≥ 10 px |
| Diagram terlalu kecil | fungsi blok `[9]` (r ≥ 14, garis tepi gelap) |
| Siang jadi pucat | pakai `anime-siang` (sinar & bloom lebih lemah, vinyet navy) |
| Layar memutih ±0,3 dtk saat kepulan transisi | buka adegan baru ≤ 0,2 dtk setelah tertutup penuh |
| Menyunting lewat nomor baris meleset | cari penanda `/* ==== [N]` |
| Menulis ulang dunia dari nol | cukup ganti `[6]`; jenis baru di `GAMBAR` |
| Adegan dirancang pada VO perkiraan lalu bergeser | semua detik dari `MF2D.T()` |
| Butiran + partikel membuat MP4 besar | butiran ≤ .2 di varian terang |
| Hook bertabrakan dengan judul bawaan gaya | sudah `sembunyiBilaHook`; kalau judul gaya dipakai di adegan lain, pindahkan `wIn/wOut` ke setelah hook |
| Subtitle dobel / tertutup `#shade` | `captionBottom -900, captionSize 8`, tanpa `shade` |
| Komentar `//` di ekspresi satu baris, nama bentrok (`label`, `seg`, `E`, `W`, `H`, `AMAN`, `q`, `MF2D`, `STUDIO`) | `/* */`, nama lain |
| `Math.random`/`Date`/`requestAnimationFrame` di gambar | `rng(benih)`, semua dari `t` |
| `cp -r` ditolak | `pasang_2d.py` |
| Fakta legenda ditulis sebagai fakta | "cerita rakyat"/"konon"; angka hanya dari naskah lulus cek fakta |
| Tokoh/adegan sensitif | tanpa darah/jenazah; korban = siluet memudar jadi titik cahaya/tinta |

## Yang tidak bisa ditiru persis
- **Manuskrip Emas** dan **Poster Gouache** baru berupa resep (belum ada kode). Butuh baris `PALET` + cabang `cat()`, `pasca()`,
  `tutup()` baru: kerjakan sebagai proyek tersendiri, potret dan bandingkan sebelum dipakai produksi.
- Ambience loop (angin, ombak, jangkrik) & SFX file ElevenLabs → tipe sfx.py terdekat atau file musik.
- Subtitle waktu kata dari CUES (gemini_web/edge), bukan ElevenLabs + `mf.py kata`.

## Usulan fitur mesin (file skill tidak diubah)
- `captionStyle: "none"` resmi; tipe SFX `chime`/`ambience`.

## Larangan (agar tidak menjiplak)
- Jangan memakai contoh MF jadi video ("Gunung di tengah lautan pasir · JAWA TIMUR" dengan komposisi Bromo + jip yang sama).
- Jangan menyebut Motion Format/@motionformat atau meniru judul seri mereka.
- Angka/klaim di layar wajib bersumber yang bisa dibuka; legenda diberi penanda.
- Templat dan resep milik kelas berbayar: jangan dibagikan.
