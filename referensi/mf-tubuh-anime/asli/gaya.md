# Gaya referensi: mf-tubuh-anime ("Tubuh Manusia Anime", Motion Format)
Sumber: Resep Gaya Motion Format v2 (kelas berbayar milik pemilik, **pakai pribadi, jangan dibagikan**), resep
`tubuh-anime` + adegan contoh "paru-paru bernapas". Seri asli: Seri Tubuh Manusia Part 1-9 (@motionformat).

Bahan siap pakai di studio:
- Templat adegan: `pustaka/mf/tubuh-anime.html` (port patuh kontrak render3d, deterministik, tanpa internet)
- Mesin 2D bersama: `pustaka/mf/_2d/` (`core.js`, GSAP 3.12.5, three r128, font lokal + `fonts/LISENSI.txt`)
- Pemasang ke episode: `pustaka/mf/_2d/pasang_2d.py` · pembuat contoh: `pustaka/mf/_2d/buat_contoh_2d.py`
- Contoh hasil mesin studio: `pustaka/mf/contoh/tubuh-anime.mp4` (3,2 dtk, hook `clean`) dan `tubuh-anime.jpg` (5,6 dtk)

Kerabat: gaya 4 (`referensi/gadget-apple`) juga memakai potongan anatomi, tetapi 3D PBR gelap. Gaya ini 2D
dilukis dengan kode, hangat, langit senja. **Jangan campur keduanya dalam satu video.**

## Elemen WAJIB studio (tetap ada walau gayanya Motion Format)
Nama akun dari `brand.json`: **@jaditauaku** (brand `jaditauaku`).
1. **Hook beranimasi di awal** (`pustaka/hook/`, baca `pustaka/hook/README.md`). Dipasang di adegan PERTAMA lewat
   `STUDIO.hook` di templat (bukan `import` manual). Gaya hook yang cocok: `clean` (bawaan gaya ini) atau `editorial`.
   Teks: `"Paru-parumu|**nggak kosong**"`, kicker "KITA BONGKAR". `tahan` dibiarkan kosong: `core.js` mencari kata
   "bongkar" di SEMUA baris CUES (menghindari bug `resolveTahan()` 3 baris). Hapus `intro_cover` dari script.json.
2. **Kalimat hook** dibuka `kalimat_pembuka` brand dan ditutup penanda gaya 2: "Kamu tau ga? [fakta tubuh yang
   membalik asumsi]. [Pertanyaan]. Yuk, kita bongkar." (0,3-6 dtk).
3. **Watermark**: `style.watermark: "auto"` (JADITAUAKU kanan bawah dari build.py). Penutup seri boleh menulis @jaditauaku
   di bawah nama organ (lihat Penutup).
4. **Cover IG** = still puncak hook di atas close-up/organ: `python pustaka/hook/ambil_cover.py konten/<ep>/scenes/<id>.html
   --cues konten/<ep>/out/cues_<id>.json --out konten/<ep>/posting/cover.jpg --grid konten/<ep>/posting/cover_grid.jpg`.
   Kalau di puncak hook organ masih close-up kabur, pakai `--t` di detik organ utuh + hook masih tampil (±2,2-2,6).
5. **Sumber** klaim: `source` per adegan di script.json (footnote frame.html, `sourceBottom` 300 = di bawah pita subtitle).
   Sumber per baris digambar di adegan (`#src`, 24 px, alas gelap) karena build.py hanya punya `source` per adegan.
6. **Caption IG / hashtag** oleh tim-sosmed seperti gaya lain; baris pertama = hook kontras ("Paru-parumu nggak kosong,
   isinya ratusan juta kantong?"). CTA brand di caption, bukan lisan, kecuali pesanan meminta.

## LATAR sesuai topik (keputusan pemilik 8 Nov 2026, menggantikan "selalu langit senja")
Resep asli MF selalu memakai langit senja + awan. Untuk akun ini itu nggak nyambung (pusar/kuping/ketombe di langit).
Kuas organ tetap MF (cel, rim peach, kilau, bintang); yang diganti hanya latarnya. Di templat: `const LATAR='...'`.
| `LATAR` | Isi | Pakai untuk |
|---|---|---|
| `tubuh` (bawaan) | dinding jaringan merah tua, pembuluh berpendar, sel darah melayang, denyut samar | organ dalam: perut, usus, kentut, jantung, pusar, darah |
| `mikro` | toska, sel/gelembung bening | kuman, jamur, ketombe, bakteri, bau mulut, kulit/pori dari dekat |
| `polos` | gradasi ungu lembut + bokeh | tips, rangkuman, topik campur, penutup seri |
| `langit` | langit senja + awan (asli MF) | HANYA kalau nyambung: napas, udara, tidur/mimpi. Maks 1 dari 5 video satu seri |
- Pilih dari TOPIK, bukan kebiasaan. Dalam satu batch/seri, latar jangan kembar semua: rotasi sesuai topik.
- Satu video boleh pindah latar antaradegan kalau ceritanya pindah (mis. `tubuh` → `mikro` saat zoom ke kuman).
- Teks di resep ini yang menyebut "langit/awan" (close-up dengan langit, awan di bawah, pantulan dari awan) berlaku
  hanya untuk `LATAR='langit'`. Untuk latar lain: close-up dinding organ dengan latar itu di sebelahnya, partikel
  latar (sel/bokeh) menggantikan awan, dan uji detik 5 = organ utuh + partikel latar, bukan "awan bergumpal".
- Contoh keempatnya: `pustaka/mf/contoh/tubuh-anime_latar-semua.jpg` (dan `tubuh-anime_latar-<nama>.jpg`).

## Ringkasan satu paragraf
Organ tubuh dilukis dengan kode seperti ilustrasi film anime: bervolume, berkilau basah, garis tepi berwarna tua
(bukan hitam), melayang di depan langit senja ungu-peach dengan awan kumulus bergumpal. Kamera membuka dengan
close-up dinding organ di sisi bayangan (rim light peach menyala di tepinya), lalu tarik mundur memperlihatkan organ
utuh yang "hidup" (bernapas/berdenyut), lalu menembus permukaan ke jaringan. Aliran (udara, darah, makanan) digambar
sebagai partikel bercahaya yang menempuh jalur sungguhan. Tanpa wajah, tanpa darah, tanpa klaim medis: terasa
hangat dan indah, bukan diagram buku pelajaran.

## Cocok · tidak cocok
- **Cocok:** organ & indra (jantung, paru, lambung, mata, telinga, kulit, rambut, gigi), "cara kerja tubuh", fakta unik
  tubuh, seri bernomor. Juga tumbuhan/hewan dari dalam (daun, akar, sengat) dengan kuas yang sama.
- **Tidak cocok:** penyakit/pengobatan (gaya ini sengaja tanpa klaim medis), apa pun yang butuh darah/luka/operasi,
  berita, data murni, cerita bertokoh berwajah, topik jorok yang vulgar (pakai gaya 4/5).
- **Pernah ditolak Motion Format:** organ chibi bermata besar (jadi maskot), kartun datar berwajah + sinar radial
  (murahan), diagram vektor di navy + grid titik ("buku pelajaran").

## Format (durasi, tempo, kata)
| | Resep MF | Untuk kita |
|---|---|---|
| Durasi | Shorts 55-60 dtk | 45-60 dtk (batas brand 90) |
| Tempo VO | santai, ramah, kalimat pendek | ±2,6 kata/dtk; Gemini Charon tenang |
| Kata | VO 45-55 dtk | 110-150, maks 155 |
| Kata pertama | 0,3-0,6 dtk | 0,3 dtk (tanpa intro_cover) |
| Jeda | "[pause]" sebelum fakta | default 0,3, tanya 0,45 |
| Angka | diucapkan kata, ditulis angka | sama; pakai "sekitar/ratusan juta" bila sumbernya rentang |

## Struktur naskah (template per detik, sudah termasuk hook studio)
| Detik | Bagian | Pola | Kamera |
|---|---|---|---|
| 0-2,5 | Hook (WAJIB) | "Kamu tau ga? [organ]-mu [fakta yang membalik asumsi]." | close-up dinding organ skala ±3,2, drift |
| 2,5-6 | Pertanyaan + bongkar | "Kok bisa? Yuk, kita bongkar." | tarik mundur mulus 3 dtk ke organ utuh (skala ±0,9) |
| 6-14 | Kenalan bagian | "Ini [bagian A]. Di sini [bagian B]..." 2-4 label | dorong pelan + geser, aliran partikel mulai |
| 14-28 | Masuk ke dalam | "Coba kita masuk..." penampang/jaringan berlabel | zoom MENEMBUS permukaan, ikuti aliran |
| 28-42 | Inti jawaban | proses utama + 1 angka besar yang menghitung naik | close-up sel/jaringan lalu keluar |
| 42-50 | Rangkuman | "Jadi [organ] itu bukan [A], tapi [B]." | tarik jauh, organ berdenyut/bernapas |
| 50-56 | Penutup seri | nama organ + "Seri Tubuh · Part N" + @jaditauaku | dorong pelan, loop ke pose rumah |

Contoh pola hook (topik lain, bukan jiplakan):
- "Kamu tau ga? Lambungmu bisa melar berlipat-lipat, tapi nggak sobek. Kok bisa? Yuk, kita bongkar."
- "Kamu tau ga? Kulitmu ganti lapisan terus tiap hari, tanpa kamu sadari. Ke mana yang lama? Yuk, kita bongkar."

## Gaya bahasa
- Narasi edukasi santai, ramah, tidak menggurui: "udah", "nggak", "kerasa", "coba bayangin".
- Kalimat 6-12 kata. Satu fakta per kalimat. Kata kunci diulang di subtitle berwarna `#FFD27A`.
- Kata penanda: "Coba tarik napas...", "Di dalamnya...", "Nah, di sini...", "Jadi...".
- Fakta rentang ditulis jujur ("sekitar", "ratusan juta", "diperkirakan"). Tanpa "kamu sakit...", tanpa saran medis.

## 7 hal yang membentuk gaya
### 1. Kamera
- 2D "virtual": transform canvas (skala, fokus x/y lokal organ, putar derajat) dari tabel `KAM` `[detik, skala, fx, fy, putar]`,
  di-ease `E.io`, plus goyang `nz()` ±6 px dan putar ±0,6°. **Tidak pernah diam.**
- Pola wajib: buka close-up dinding organ (skala 3,2-3,3, putar 6-7°) → tarik mundur ±3 dtk ke skala 0,84-0,9 → dorong 5-8 %.
- Paralaks dari skala kamera: langit ×0,04, awan jauh ×0,03, tengah ×0,08, depan ×0,2, debu per partikel.
- Transisi = gerak kamera: zoom menembus, ikuti aliran, match cut penampang ↔ organ, tarik jauh dari sel.

### 2. Cahaya
- Satu arah: utama dari **kiri atas** (`LX=-.6, LY=-.8`). Rim light peach `#FFE4C4` tipis di tepi kanan.
- Pantulan hangat `#FF9878` dari bawah (awan senja), pendar merah muda di belakang organ (`rgba(255,150,170,.2-.3)`).
- Bloom murah: versi kecil organ (270×480) `contrast(3)` blur 10 → `screen` α .32. Matahari rendah kiri bawah + 8 sinar senja.
- Vinyet ungu tua `rgba(14,4,30,.55)`, gelapkan area judul saat judul masuk.

### 3. Palet (hex)
| Elemen | Warna |
|---|---|
| Langit (atas→bawah) | `#120D36 #2A2270 #563A96 #9A58A6 #E07F9C #FFB289 #FFDCAE` |
| Awan dekat (atas/tengah/bawah) | `#FFF0D6 #F7AAB4 #9A78C4` · awan jauh `#FFC8BC #C47AA8 #5A429A` |
| Garis tepi organ | `#4A1034` (keluarga warna organ, JANGAN hitam) |
| Paru/lambung (terang·dasar·gelap·bayang1·bayang2) | `#FFC1C9 #F27393 #B8406E #922F6C #4E1248` |
| Jantung/otot | `#F46A70 #CF3446 #9A1A3C #7A0F36 #3C0626`, rim `#E2B8FF` |
| Vena/pembuluh biru | `#8384F2 #4B47C4 #28237F #2A2384 #181255` |
| Lemak/kuning | `#FFF2B8 #F1C35C #C98C34 #C27A30 #8A4C20` |
| Tulang rawan/gigi | `#FFE6EA #F2B2C2 #CF7C9C #A25486 #5E2A62` (gigi lebih krem `#FFF8EC #EBDCC0`) |
| Partikel | udara masuk `rgb(160,236,255)`, keluar `rgb(255,200,150)`; vena ungu-biru, arteri merah |
| Aksen teks | `#FFD27A`; teks `#FFF6EE`; pil `rgba(36,10,46,.78)` bingkai peach |

### 4. Bahan & tekstur
- Kuas `organ(path, palet, {k, g, tex, isi})`: gradasi 3 warna + pita bayangan inti bertepi tegas (cel) + bayangan tepi
  tergelap + pita terang lebar lemah (α .2) + pantulan hangat + rim tipis (≤ `k*.06`) = **minimal 5 nada**.
- Garis tepi tebal di sisi bayangan, tipis di sisi terang (2-4 px layar). Tekstur noise overlay α .15-.22.
- Detail close-up (lobulus, pori, serat) α ≤ .15 + blur `0,9·SS`, garis tak beraturan (sebagian sambungan dibuang).
- Kilau basah: 2-3 guratan PENDEK (±60 unit, tebal 9-12, blur `2,4·SS`) + titik tajam + bintang kilau 4 sudut berkedip
  bergiliran (`sin(π·fase)³`).
- Awan `awanSprite()`: siluet gabungan gumpal bulat, tepi atas terang, bawah memudar. Debu cahaya naik pelan.

### 5. Tipografi (font lokal di `_2d/fonts/`)
- Judul **RocknRoll One** 138-150 px, spasi 10 px, gradasi `#FFFFFF → #FFF3E4 → #FFC39E`, bayangan keras ungu
  `0 6px 0` + pendar peach, huruf masuk satu per satu dari blur 12 → 0 (0,5 dtk).
- Chip fakta **Murecho** 800 50 px di pil `rgba(40,12,52,.66)` berbingkai peach; kata kunci 900 `#FFD27A`.
- Maks 2 keluarga font. Varian B/C ganti pasangan font (lihat Varian).

### 6. Subtitle & label
- **Subtitle pil gelap** (mode `subtitle: 'adegan'`, digambar adegan dari CUES): pil `rgba(36,10,46,.78)` bingkai peach,
  Murecho 800 54 px, maks 4 kata, `y: .775` (±1490 px), kata kunci `#FFD27A`, kata yang belum diucapkan redup 35 %.
  Isi `SCENE.sub.kunci` dengan kata kunci naskah (tanpa tanda baca).
- Caption build.py **disembunyikan** (`captionBottom -900, captionSize 8`) supaya tidak dobel.
- Organ, label, angka **di atas y ±1420** supaya pita subtitle bersih. Butuh bagian bawah? Pindah subtitle ke `y: .15`
  khusus adegan itu (sub.y boleh fungsi `(t, frasa) => ({x, y})`).
- **Label** = pil gelap Murecho 800 **46 px** (≥ 44) + titik warna di kiri + garis putih tipis tumbuh ke titik organ dan
  ikut kamera (`LAB` = {el, p: titik lokal organ, kiri, y, a: detik muncul}). Maks 3 label sekaligus, x 70-920.
  Pil TIDAK menimpa organ: susun di celah kosong (contoh: baris y ±560 dan ±655 di atas puncak organ); garisnya saja
  yang masuk ke organ. Garis tumbuh dulu, pil menyusul 0,2 dtk. Detik muncul = `MF2D.T('kata')`.

### 7. Tanda tangan gerak
**Close-up dinding organ → tarik mundur mulus ke organ utuh yang bernapas**, diulang tiap masuk/keluar jaringan.
Organ selalu hidup: napas (periode ±4,6 dtk, mengembang 3-6 %), detak (±0,86 dtk "lub-dub"), atau gelombang remasan.

## Varian (ganti satu set per video; cara lukis organ TETAP)
| Set | Langit | Aksen | Font judul + teks | Cocok |
|---|---|---|---|---|
| **A · Senja** (bawaan) | ungu tua → magenta → peach (palet di atas) | `#FFD27A` | RocknRoll One + Murecho | organ hangat: jantung, lambung, paru, kulit |
| **B · Malam berbintang** | `#070B2C #16205E #3A2F86 #7B4A9E #D0739A #FFAE86`, bintang lebih banyak + bintang jatuh | `#FFD36A` + biru `#9FD2FF` | Dela Gothic One + Zen Maru Gothic | mata, otak, telinga (sinyal listrik) |
| **C · Fajar lembut** | `#2B2A5E #5B6FB0 #9FC6D8 #FFE0C8 #FFF3E2`, awan putih-mint | `#7FF0D2` | Mochiy Pop One + M PLUS Rounded 1c 800 | gigi, tulang, rambut, sel |
Semua font varian sudah ada di `_2d/fonts/fonts.css`. Ganti `LANGIT`, `AWAN_T/AWAN_J`, aksen, dan font di CSS + `SCENE.sub.font`.
Seri (Part N) wajib konsisten: set, font, posisi subtitle, pembuka, penutup sama persis.

## Katalog adegan & transisi
| Adegan | Isi | Transisi masuk |
|---|---|---|
| Close-up dinding | tepi organ + rim peach + langit di sebelahnya, kilau + bintang kilau | frame pertama (sudah bergerak) |
| Organ utuh | judul RocknRoll + chip angka, organ bernapas, awan bergumpal di bawah | tarik mundur 3 dtk `E.io` |
| Kenalan bagian | 2-4 label bergiliran, partikel aliran | dorong pelan |
| Jaringan/penampang | lapisan berlabel, partikel besar, cahaya dari dalam | **zoom menembus**: dekat terus sampai tekstur penuh layar, adegan jaringan memudar masuk 0,4-0,8 dtk (dua adegan digambar bersamaan, `globalAlpha`) |
| Sel/proses | angka besar menghitung naik (`E.out` 1,5-2 dtk) | ikuti aliran |
| Penutup | organ utuh berdenyut, nama organ besar, pil "Seri Tubuh · **Part N**", @jaditauaku | tarik jauh / match cut |
Satu fungsi gambar per adegan (`adeganHook(t,C)`, `adeganPenampang(t,C)`), pilih dengan `seg(t,a,b)`, simpan semua
batas di `B = {hook:[...], utuh:[...]}` yang diisi dari `MF2D.T('kata')`.

## Suara, musik, SFX
- **Suara:** narasi hangat, ramah, tenang. Gemini Charon (default brand): "pencerita sains yang ramah dan kagum, tenang,
  jeda singkat sebelum fakta penting". ElevenLabs `speed 1.0, stability .45, style .3`. Edge `+5%`.
- **Musik:** piano lembut + strings + pad ±70 BPM tanpa vokal, satu musik untuk seluruh seri. Mesin studio: `--music
  <file bebas royalti>` bila ada, kalau tidak `"music": "ambient"`, `music_db -16`, `duck_db -8`.
- **SFX pelan dan jarang (maks 5)**, di jeda VO, `sfx_auto: false`, lewat `STUDIO.sfx` (tipe sfx.py):
  - `whoosh` -14 dB saat zoom menembus;
  - `ding` -14 dB saat judul organ muncul (pengganti "shimmer");
  - `impact` -10 dB rendah tepat setelah "bongkar" (gaya 2) — hook sudah menyumbang whoosh/ding sendiri, jangan dobel;
  - `tick` -12 dB saat angka mulai menghitung.
  Lub-dub detak tidak ada di sfx.py: gambar saja denyutnya (usulan fitur `heartbeat`).

## Mesin studio (WAJIB dibaca sutradara-3d)
1. **Pasang** (satu perintah, path lengkap, tanpa `cp -r`):
   `python "pustaka/mf/_2d/pasang_2d.py" "konten/<ep>/scenes" --gaya tubuh-anime`
   → `scenes/_2d/` (core, gsap, three, font), `scenes/hook/`, dan `scenes/tubuh-anime.html` (ganti nama sesuai id adegan).
2. **script.json:** adegan `"three": "scenes/<id>.html"`, `"layout": "full"`, `style` dari `gaya.json` (caption build.py
   disembunyikan, `watermark: "auto"`, tanpa `shade`). Hapus `intro_cover`; isi `hook_teks`.
3. **Kontrak** (`_2d/core.js`): adegan ditulis persis seperti Motion Format (`const SCENE = {dur, frame(t), build(tl), sub, muat}`),
   lalu `MF2D.boot(SCENE, STUDIO)` yang menyediakan `window.ready`, `window.renderFrame(t,fps)`, `window.SFX`,
   `window.renderCover()`. Durasi = `CUES.duration`. Kata subtitle = semua `CUES.lines[].words`. Render memotret seluruh
   halaman, jadi canvas + DOM + hook ikut. Tanpa internet: semua pustaka & font lokal.
4. **Waktu dari suara:** `MF2D.T('kata', cadangan)` = detik awal kata di CUES (semua baris); `MF2D.T('kata', c, 0, true)` = akhir.
   Kumpulkan di `B`/`KAM`/`LAB` (jangan angka tersebar). Cadangan angka hanya untuk pratinjau tanpa CUES.
5. **Hook**: `STUDIO.hook = {gaya: 'clean', baris: '...|**...**', kicker: 'KITA BONGKAR'}` di adegan pertama saja. Judul
   RocknRoll gaya ini masuk ±3,3 dtk, jadi otomatis setelah hook keluar; kalau hook lebih lama, geser `judul()`
   ke `MF2D.T('bongkar',...,true) + .4`.
6. **Cek still**: `python <STUDIO>/.claude/skills/reel-explainer/scripts/render3d.py konten/<ep>/scenes/<id>.html --snap 0.3,1.5,5 --out konten/<ep>/out/snaps --cues konten/<ep>/out/cues_<id>.json`, lalu Read gambarnya.
7. **Kecepatan:** ±0,1 dtk/frame (contoh 96 frame 9 dtk). Video 55 dtk ≈ 3 menit fase 3D. Contoh ulang:
   `python pustaka/mf/_2d/buat_contoh_2d.py --gaya tubuh-anime --hook clean --baris "...|**...**" --still 5.6`.
8. Pratinjau browser: server lokal di folder scenes, buka `<id>.html?putar=1` atau `?t=4.2`.

## Gambar uji (detik `--snap 0.3,1.5,5`)
- **0,3:** close-up DINDING organ yang jelas organik (tepi organ + rim peach + langit/awan di sebelahnya), kilau + bintang
  kilau, hook mulai masuk. Bukan bola/gelembung berjajar, bukan bidang datar.
- **1,5:** kamera sedang mundur, bentuk organ mulai terbaca, debu/partikel bergerak, subtitle pil gelap dengan kata kunci kuning,
  hook terbaca di atas.
- **5:** organ utuh di tengah, bayangan cel jelas (kanan-bawah lebih gelap bertepi tegas), judul RocknRoll + chip angka,
  ≥ 1 label ≥ 44 px yang tidak menimpa organ, awan bergumpal di bawah, subtitle tidak menimpa organ.
- Konsol tanpa error (`window.__errs` kosong), satu frame < 1,5 dtk.

## Detail lagi (pilih 3-5 per putaran, di adegan terlemah)
- Guratan kilau + bintang kilau tambahan di sisi terang (bergiliran, bukan serentak).
- Denyut cahaya berjalan di pembuluh/cabang (contoh: `denyut` di pohon bronkus).
- Tekstur close-up samar (lobulus, pori, serat) α ≤ .15 yang baru terbaca saat kamera dekat.
- Debu depan buram (lapis depan) + awan depan blur 5 px melintas.
- Bayangan hilus/AO lembut di lekukan (radial multiply α .3).
- Partikel aliran berwarna makna, kecil 3-6 px, memudar setelah setengah jalur, ±100 buah.
- Pendar di belakang organ ikut napas (α .2 + .1·napas).

## Revisi cepat
- **"Masih seperti diagram buku"** → naikkan `k` organ 20 %, pita bayangan inti α .9, tambah 1 guratan kilau + bintang kilau,
  kurangi garis tegas di dalam organ, pastikan kamera bergerak.
- **"Latar menyaingi organ"** → turunkan α sinar senja & awan tengah, blur awan depan, perkuat pendar belakang organ.
- **"Terasa seram"** → `sh2` lebih ungu (bukan merah gelap), naikkan pantulan peach, tanpa cairan menetes/denyut cepat.
- **"Kurang hidup"** → tambah napas/detak, denyut cahaya di pembuluh, debu depan, dorongan kamera 5-8 % per adegan.
- **"Mau lebih dalam"** → di kalimat itu zoom menembus ke jaringan, 1-2 label, lalu tarik keluar ke organ utuh.
- **"Subtitle/label menutupi organ"** → fokus kamera naik (`fy` -40) atau skala -5 %, label pindah ke sisi kosong.

## Jebakan teknis
| Yang terjadi | Perbaikan |
|---|---|
| Tanpa resep jadi vektor kartun mengkilap | wajib `organ()` (pita cel + rim + pantulan), ≥ 5 nada, garis tebal-tipis |
| Close-up pembuka jadi bola/telur berjajar | close-up = dinding organ dengan tepi + langit terlihat |
| Awan jadi pita kabur / kotak keras di dasar | pakai `awanSprite()`, jangan `fillRect` di dasar awan |
| Tekstur sel seperti kaca retak/jaring kawat | α ≤ .15, blur `0,9·SS`, sebagian sambungan dibuang |
| Partikel seperti lampu natal berderet | 3-6 px, memudar setelah setengah jalur, ±100 |
| Cabang bronkus/saraf zig-zag | `quadraticCurveTo` dengan titik kontrol acak berbenih (`rng`) |
| Rim terlalu tebal → stiker berbingkai putih | rim ≤ `k*.06`, pita terang lebar & lemah |
| Kanvas mendadak kosong saat render | path ratusan busur + `filter: blur` berat → batasi ±150 titik per path |
| `SyntaxError` di `-(x/s)**2` | tulis `-((x/s)**2)` |
| Komentar `//` di tengah ekspresi satu baris menelan sisanya (NaN, layar kosong) | komentar di baris sendiri atau `/* */` |
| Nama sama dengan perkakas mesin (`label`, `seg`, `E`, `W`, `H`, `AMAN`, `q`, `MF2D`, `STUDIO`) | pakai nama lain (`MFlabel` cadangan) |
| `Math.random`, `Date`, `requestAnimationFrame`, `setTimeout` di gambar | dilarang; `rng(benih)`, semua dari `t` |
| Font canvas salah di frame awal | `core.js` memuat SEMUA font lokal sebelum `ready`; font baru wajib ada di `_2d/fonts/fonts.css` |
| Subtitle dobel (pil adegan + caption build.py) | `captionBottom -900, captionSize 8` di style; atau `STUDIO.subtitle: 'mesin'` + nilai `style_alternatif_mesin` |
| `#shade` frame.html menutup teks adegan (Bug mesin) | jangan pakai `shade`; gelapkan lokal di canvas |
| `cp -r` ditolak sistem izin saat menyalin hook/font | pakai `pasang_2d.py` (satu perintah) |
| Cover puncak hook terlalu awal (organ masih kabur) | `ambil_cover.py --t <detik>` |
| Fakta terlalu pasti | "sekitar", "ratusan juta" bila sumber berupa rentang; tanpa klaim medis |

## Yang tidak bisa ditiru persis
- **Subtitle MF dari ElevenLabs + `mf.py kata`**: di studio waktu kata dari CUES build.py (gemini_web/edge, diselaraskan
  whisper). Kata yang meleset dikoreksi lewat jalur koreksi episode (lihat Bug mesin), bukan `kata.js`.
- **SFX file ElevenLabs** (shimmer, lub-dub): diganti tipe sfx.py terdekat; detak hanya visual.
- **Musik seri khusus**: perlu file bebas royalti dari pemilik; `ambient` bawaan lebih datar.

## Usulan fitur mesin (file skill tidak diubah)
- Opsi resmi menyembunyikan caption build.py (`captionStyle: "none"`) — sekarang memakai `captionBottom -900`.
- Tipe SFX `shimmer` dan `heartbeat`.

## Larangan (agar tidak menjiplak)
- Jangan memakai ulang judul/topik contoh MF persis ("PARU-PARU · ratusan juta kantong udara" dengan label trakea/bronkus/lobus
  atas yang sama) sebagai video jadi; ganti organ, label, chip, dan kalimat.
- Jangan menyebut/menampilkan "Motion Format", @motionformat, atau "Seri Tubuh Manusia Part N" milik mereka; seri kita
  bernama sendiri (mis. "Bongkar Tubuh · Part N") + @jaditauaku.
- Angka di layar wajib bersumber yang bisa dibuka (cek fakta). Contoh di templat BUKAN fakta terverifikasi.
- Templat dan resep ini milik kelas berbayar: jangan dibagikan ke luar komputer pemilik.
