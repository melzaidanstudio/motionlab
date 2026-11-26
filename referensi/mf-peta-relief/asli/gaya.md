# Gaya referensi: mf-peta-relief ("Peta Relief Sinematik", Motion Format)
Sumber: Resep Gaya Motion Format v2 (kelas berbayar milik pemilik, **pakai pribadi, jangan dibagikan**), resep
`peta-relief` + adegan contoh "Selat Malaka · jalur kapal tersibuk". Seri asli: "Dulu bisa jalan kaki ke Kalimantan"
(Sundaland), "Letusan supervulkan Toba", "Cincin Api Indonesia".

Bahan siap pakai di studio:
- Templat adegan: `pustaka/mf/peta-relief.html` (port patuh kontrak render3d, deterministik, lokal; WebGL three r128 + canvas 2D)
- Data garis pantai: `pustaka/mf/data/daratan-50m.js` (Natural Earth 1:50 jt, domain publik, 275 KB)
- Mesin 2D bersama: `pustaka/mf/_2d/` (`core.js`, GSAP 3.12.5, `three-r128.min.js`, font lokal + `fonts/LISENSI.txt`)
- Pemasang: `pustaka/mf/_2d/pasang_2d.py --gaya peta-relief` (ikut menyalin `data/`) · contoh: `pustaka/mf/_2d/buat_contoh_2d.py`
- Contoh hasil mesin studio: `pustaka/mf/contoh/peta-relief.mp4` (3,2 dtk: bola dunia + hook `bold`), `peta-relief.jpg` (6 dtk, peta relief)

## Elemen WAJIB studio
Nama akun dari `brand.json`: **@jaditauaku** (brand `jaditauaku`).
1. **Hook beranimasi** (`pustaka/hook/`, baca README) lewat `STUDIO.hook` di adegan PERTAMA, di atas bola dunia yang berputar.
   Gaya hook: `bold` (klaim mengejutkan), `clean` (Set D atlas pagi), `neon` (Set B malam/gunung api), `editorial` (sejarah).
   Kicker pertama bawaan gaya disembunyikan (`sembunyiBilaHook: '#kick1'`); kicker 2 + judul tempat tetap masuk ±3 dtk
   setelah hook keluar. `tahan` kosong (dicari "bongkar" di semua baris CUES). Hapus `intro_cover`; isi `hook_teks`.
2. **Kalimat hook:** "Kamu tau ga? [fakta lokasi/angka yang mengejutkan]. [Pertanyaan]? Yuk, kita bongkar."
3. **Watermark** `style.watermark: "auto"` (JADITAUAKU kanan bawah, build.py).
4. **Cover IG** = still puncak hook di atas bola dunia (`pustaka/hook/ambil_cover.py`), atau `--t` saat peta relief + hook
   bersamaan bila bola terlalu gelap untuk grid.
5. **Sumber:** setiap angka/tanggal di layar wajib bersumber; `source` per adegan dengan `sourceBottom 220` (di bawah penghitung).
   Tambahkan catatan jujur bila bentuk paparan/sungai purba adalah perkiraan ("garis pantai purba: perkiraan").
6. **Caption IG** oleh tim-sosmed; baris pertama = fakta lokasi ("Selat sesempit ini dilewati puluhan ribu kapal setahun?").

## Ringkasan satu paragraf
Peta timbul yang terasa dokumenter: garis pantai ASLI dari Natural Earth, gunung yang bayangannya jatuh, laut bergradasi
kedalaman dengan gema garis pantai gaya atlas, dan kamera yang terbang tanpa putus dari bola dunia berputar, menukik
menembus awan (gelap kebiruan, tanpa kilatan putih), ke peta relief tegak lurus, lalu crane turun miring 40-50° menyusuri
selat/rute. Rute digambar sebagai garis emas bercahaya dengan kapal/kapsul terang berjejak buih, nama wilayah menempel ke
lon/lat, angka besar menghitung naik, dan subtitle berpindah sendiri ke ruang kosong. Lapisan sinematik: tilt-shift, vignette,
butiran film, kabut udara.

## Cocok · tidak cocok
- **Cocok:** sejarah & geografi (selat, pulau, gunung api, zaman es, muka laut), jalur dagang/migrasi/penerbangan, "kenapa kota
  X ada di situ", perbandingan ukuran wilayah, bencana berlokasi (tsunami, letusan, banjir rob), angka yang menempel ke tempat.
- **Tidak cocok:** topik tanpa lokasi (cara kerja benda, tips), cerita tokoh/dialog, proses di dalam benda, peta skala kota/jalan
  (data 1:50 jt: pulau < ±8 km dan pelabuhan sempit tidak ada).
- Untuk akun kita: pilar "sains kejadian viral di Indonesia" (gempa, letusan, rob) dan "rahasia di balik bisnis" (jalur logistik).

## Format (durasi, tempo, kata)
| | Resep MF | Untuk kita |
|---|---|---|
| Durasi | Shorts 30-60 dtk | 40-60 dtk |
| Tempo | narator dokumenter ±2,7 kata/dtk | ±2,7 kata/dtk |
| Kata | - | 105-155, maks 160 |
| Kata pertama | 0,3 dtk | 0,3 dtk |
| Jeda | sedang | default 0,3, tanya 0,45 |
| Angka | dieja kata ("sembilan puluh ribu") | sama; layar memakai angka |

## Struktur naskah (per detik, sudah termasuk hook studio)
| Detik | Adegan | Pola | Kamera |
|---|---|---|---|
| 0-2,5 | Hook bola dunia (WAJIB) | "Kamu tau ga? [fakta lokasi]." | bola berputar ke lokasi, jarak 7,2 → 1,45 (menukik), rute dunia menyatu ke satu titik bercahaya |
| 2,2-3,0 | Tembus awan | "[Pertanyaan]? Yuk, kita bongkar." | awan membesar keluar layar + dip biru gelap; adegan berganti di baliknya |
| 3-8 | Peta relief dari atas | nama tempat + judul | tegak lurus → miring; rute digambar |
| 8-20 | Fakta 1 | angka besar menghitung, kapal/titik bergerak | menyusuri rute, crane turun |
| 20-35 | Fakta 2-3 | label kota, perubahan peta (laut surut, titik menyala) | terbang ke lokasi kedua (geser 3-6°) |
| 35-50 | Puncak / "aha" | semua rute/titik menyala, sebelum ↔ sesudah | mundur lebar atau orbit |
| 50-58 | Penutup | satu kalimat kesimpulan | crane naik pelan, keadaan akhir stabil (bisa loop) |

Contoh pola hook (bukan jiplakan):
- "Kamu tau ga? Dulu kamu bisa jalan kaki dari Jawa ke Kalimantan. Lautnya ke mana? Yuk, kita bongkar."
- "Kamu tau ga? Hampir semua gunung api kita berjajar di satu garis. Kenapa begitu? Yuk, kita bongkar."

## Gaya bahasa
- Narator dokumenter hangat, nada "cerita rahasia": "Coba lihat ini...", "Di sinilah...", "Bayangin...".
- Satu angka per kalimat, selalu dengan pembanding ("setara...", "tiap ... menit").
- Perkiraan ditulis sebagai perkiraan ("sekitar", "diperkirakan").

## 7 hal yang membentuk gaya
### 1. Kamera
- Bola dunia: kunci `KB = [[t, lon, lat, jarak]]`, jarak turun eksponensial (zoom terasa konstan).
- Medan: kunci `KM = [[t, lon, lat, jarak, arah°, miring°]]` dihaluskan **Catmull-Rom** (`kurva()`), bukan `E.io` per segmen.
  Arah 0 = utara, -45 = barat laut. Miring 86 ≈ tegak lurus (JANGAN 90). FOV 30° (lensa panjang = dokumenter).
- Pola baku: bola berputar → menukik → tembus awan → peta tegak lurus → crane turun miring 40-50°, menyusuri objek.
- Goyang `nz()` maks ±0,6° arah, ±0,5° miring. `near = jarak*.03`, `far = jarak*6`.

### 2. Cahaya
- Matahari sore dari barat daya `MATAHARI = [-.55, .62, .56]`; pagi dari timur `[.6, .55, .4]`; Set C lebih rendah (y .35).
- Bayangan bukit + bayangan jatuh + AO dipanggang SEKALI saat muat. Relief dilebih-lebihkan ±15-20×, lereng untuk bayangan ×2,2
  (`SKALA_TINGGI`, `LERENG_BAYANG`) supaya pegunungan terbaca di HP.
- Kilau matahari bergerak di laut, bayangan awan hanyut pelan, kabut udara di kejauhan.

### 3. Palet (Set A "Siang tropis")
| Elemen | Warna |
|---|---|
| Hutan | `#2B5226` / `#41702D` |
| Kebun · sawah · dataran tinggi | `#8A9450` · `#9AA65A` · `#6D6447` |
| Batu · pasir | `#8C8270` · `#D8C99A` |
| Laut dangkal → paparan → dalam → palung | `#4FB7BD → #1F7F9C → #0F3C66 → #0A2547`, buih `#D9F4EE` |
| Langit/kabut | `#3D6680 → #86A6B0 → #C5C8B8 → #D6C6A2` |
| Angkasa (bola) | radial `#17305A → #0B1730 → #050A16` |
| Teks | krem `#FFFAF0` / `#FFF6E6`, aksen emas `#FFC76E`, garis emas `#C98A2C`, bayangan navy `rgba(6,20,32,.6)` |
Warna peta diubah di objek `WARNA`.

### 4. Bahan & tekstur
- Relief dari data nyata: tinggi (m) dari punggung `PUNGGUNG [titik, tinggi m, lebar °]` + gunung `GUNUNG [lon, lat, tinggi m]` +
  noise, dipanggang ke 1 tekstur RGBA (bayangan bukit + AO + bayangan jatuh + warna darat/laut bergradasi + 3 gema garis pantai).
- Shader medan: kilau laut, garis pantai bercahaya (`fwidth`, tetap tajam saat zoom), bayangan awan, kabut, relief mikro.
- Lapisan sinematik: tilt-shift (`backdrop-filter` blur atas-bawah), vignette, `grainOn(.16)`, kabut tipis lewat di depan lensa.
- Awan transisi: gumpalan dipanggang bawah gelap kebiruan + atas terang tipis, di atas selubung biru laut gelap (maks 90 %).

### 5. Tipografi (font lokal)
- **Pathway Extreme**: kicker 700 40 px spasi .12em + garis emas di bawahnya; judul 900 94 px `font-stretch 90%`; angka 800 168 px;
  subtitle 800 70 px.
- **Radio Canada**: nama wilayah 700 50 px KAPITAL spasi .22em; keterangan angka 600 54 px emas; nama laut italic 600 46 px.
- Semua teks berbayangan navy, TANPA kotak. Teks kepala dijepit ke `AMAN` (kiri 70 - kanan 920); judul panjang pecah 2 baris.

### 6. Subtitle & label
- Mode `subtitle: 'adegan'`: tanpa kotak/pita, potongan 1-3 kata (`maks: 3`), muncul per kata dengan "pop", kata kunci emas
  `#FFC76E`. **Posisi berpindah per frasa ke ruang kosong**: `slotSub()` memilih slot terjauh dari label/judul/penghitung
  (dihitung sekali, deterministik). Tambah penghalang di `halangan(t)` untuk label baru. Caption build.py disembunyikan.
- Nama wilayah: `tempel(el, lon, lat, t, muncul, hilang)` (dijepit ke zona aman, naik 24 px sambil memudar 0,6 dtk).
- Kota/titik: `label()` mesin yang mengikuti proyeksi kamera: `const p = layar(keDunia(lon, lat, .01)); L.atur(t, a, b, p.x, p.y)`.
  Pelabuhan/kota = cahaya hangat berdenyut.
- Scrim gradasi atas (`#scrimA`) dan belakang penghitung (`#scrimB`) untuk keterbacaan, bukan kotak.

### 7. Tanda tangan gerak
**Terbang tanpa putus: bola dunia → menukik → tembus awan → peta tegak lurus → crane turun menyusuri rute emas** yang
mengalir (`lineDashOffset = -t*60`) dengan kapal kapsul berjejak buih. Pindah adegan = gerak kamera yang menyambung,
tidak ada potongan keras atau fade hitam.

## Varian (satu set per video; jangan ganti palet + font + gerak sekaligus)
| Set | Rasa | Palet inti | Font | Catatan |
|---|---|---|---|---|
| **A · Siang tropis** (contoh) | cerah, dokumenter | hijau hutan, laut toska → navy, emas | Pathway Extreme + Radio Canada | selat, pulau, jalur dagang |
| **B · Malam bercahaya** | dramatis, "peta perang" | darat `#1E2A3A`/`#2C3B4F`, laut `#050D1C → #0D2340`, pendar `#FF8A3D`/`#FFD27A` | Bebas Neue + Oswald 600 | gunung api, gempa, titik menyala berantai; matikan kebun/sawah, naikkan gema pantai |
| **C · Senja membara** | tegang lalu lega | langit indigo `#2B2350` → jingga `#E9925A`, `MATAHARI` y .35 | Mona Sans (900 + italic) | letusan, perubahan zaman; palet senja → pagi di tengah video |
| **D · Atlas pagi** | ringan, edukatif | laut `#7CC4D0 → #2F7FA8`, darat `#9DB37A`, teks navy `#16324A` di krem | Fraunces 800 + Instrument Sans | perbandingan ukuran, anak sekolah |
Ubah juga arah matahari, sudut akhir kamera, dan warna rute (emas → putih putus-putus untuk migrasi, merah untuk ancaman).
Semua font set sudah lokal di `_2d/fonts/`.

## Cara membangun topik baru (urutan)
1. `[A] TOPIK`: isi `WIL` (kotak relief maks ±15°×15°, `ppd` 80-110, GW×GH ≤ 2,5 juta piksel supaya panggang < 1 dtk).
2. Lihat dari atas dulu: `KM` sementara `[[0, lonTengah, latTengah, 26, 0, 89.5], [9, …sama…]]`, snap, pastikan bentuk pulau benar.
3. Isi `PUNGGUNG`, `GUNUNG`, `PAPARAN` (laut dangkal; `[]` bila tidak ada), `JALUR`/`CABANG` (rute), `TITIK` (jangkar label),
   `PELABUHAN` (titik cahaya), `DUNIA` (rute di bola).
4. Cek titik darat/laut sebelum memasang gunung/kapal: di konsol `tinggiDi(lon, lat) > 0 ? 'darat' : 'laut'`.
5. Susun kunci kamera `KB`/`KM`, lalu teks & waktu (`MF2D.T('kata')`). Teks HTML (kicker, judul, nama wilayah, penghitung) di body.
6. Bujur lintang tinggi sudah dikoreksi `KX = cos(lintang tengah)`. Efek "muka laut turun": uniform level di shader medan,
   piksel dengan kedalaman < level diwarnai daratan baru (tinggi laut negatif tersimpan di `hm`).

## Suara, musik, SFX
- **Suara:** narator dokumenter hangat, tempo sedang, nada "cerita rahasia". Gemini Charon: "narator dokumenter yang hangat,
  tempo sedang, terdengar seperti membuka rahasia, tegas di angka". ElevenLabs `speed 1.0, stability .5, style .3`. Edge `+5%`.
- **Musik:** ambient sinematik pelan (pad + perkusi lembut). `--music` bila ada, kalau tidak `"ambient"` `music_db -15`, `duck_db -8`.
- **SFX** (`sfx_auto: false`, `STUDIO.sfx`, satu per momen, di jeda VO): `whoosh` -14 dB saat menembus awan, `snip` -14 dB ("swish")
  saat rute tergambar, `tick` -12 dB saat angka mulai menghitung, `impact` -10 dB rendah saat wilayah menyatu/laut surut atau
  setelah "bongkar" (cek tidak dobel dengan hook). Ombak loop tidak ada di sfx.py.

## Mesin studio (WAJIB dibaca sutradara-3d)
1. **Pasang** (wajib `--gaya peta-relief` supaya `data/daratan-50m.js` ikut):
   `python "pustaka/mf/_2d/pasang_2d.py" "konten/<ep>/scenes" --gaya peta-relief`
   Tanpa data, layar menampilkan "daratan-50m.js belum ada" (`#galat`).
2. **script.json:** `"three": "scenes/<id>.html"`, `"layout": "full"`, `style` dari gaya.json. Hapus `intro_cover`, isi `hook_teks`.
3. **Kontrak** `_2d/core.js` + three r128 lokal (`_2d/three-r128.min.js`, BUKAN `/lib/three.module.min.js` milik skill: API r128
   dipertahankan). `MF2D.boot(SCENE, STUDIO)` menyediakan `window.ready`, `renderFrame(t,fps)`, `SFX`, `renderCover()`.
   `SCENE.muat()` memanggang relief (±0,5-1 dtk) sebelum `ready`. Durasi = `CUES.duration`.
4. **Waktu:** `MF2D.T('kata')` untuk kunci kamera, rute, `tempel()`, penghitung, dan `halangan()`.
5. **Cek still:** `render3d.py konten/<ep>/scenes/<id>.html --snap 0.6,1.5,3,6,<akhir> --out konten/<ep>/out/snaps --cues konten/<ep>/out/cues_<id>.json`.
6. Kecepatan ±0,06 dtk/frame di GPU (render3d memilih Direct3D11). Tanpa GPU (SwiftShader) jauh lebih lambat.
7. Contoh ulang: `python pustaka/mf/_2d/buat_contoh_2d.py --gaya peta-relief --hook bold --baris "...|**...**" --still 6`.

## Gambar uji (detik `--snap 0.6,1.5,3,6,<akhir>`)
- **0,6 (bola):** benua terbaca, lokasi topik menghadap kamera, tanpa garis lurus melintang, hook terbaca di atas angkasa gelap.
- **±2,5 (awan):** TIDAK putih/terang penuh; selubung biru gelap.
- **3,0 (peta dari atas):** bentuk pulau/selat cocok dengan peta sungguhan, gunung punya sisi terang/gelap, laut dangkal lebih terang.
- **Akhir (miring):** objek utama di sepertiga atas-tengah; judul, label, penghitung, subtitle tidak saling menimpa; kapal terlihat
  sebagai benda (bukan debu); tepi kotak relief tidak terlihat.
- Teks kepala tidak menyentuh tepi; `window.__errs` kosong.

## Detail lagi (tambah lapisan, bukan efek)
- Sungai utama sebagai garis biru tipis di panggang (kanvas, seperti `PAPARAN`).
- Kota kecil sebagai titik cahaya hangat berdenyut.
- Awan tipis kedua + bayangannya di medan.
- 1-2 label laut italic (Radio Canada 600 46 px).
- Gema garis pantai keempat; buih pantai di selat sempit.
- Kapal: halo + jejak buih, batas bawah ukuran 10 px.

## Revisi cepat
- **"Peta datar/kusam"** → naikkan `SKALA_TINGGI` (.0002) atau `LERENG_BAYANG` (2,8), `MATAHARI` y .5, kontras hutan vs kebun.
- **"Seperti Google Maps"** → akhiri di miring 38-45° dengan jarak lebih kecil, tambah tilt-shift, kamera masih bergerak di detik terakhir.
- **"Teks sulit terbaca di atas daratan"** → tebalkan `#scrimA`/`#scrimB`, pindahkan subtitle ke laut lewat `SLOT`, jangan kotak.
- **"Kapal/titik tak kelihatan di HP"** → `clamp(..., 7, 26)` → 10, tambah halo, kurangi jumlah.
- **"Transisi awan kilatan terang"** → α lapisan terang `PUFF` .34 → .25, naikkan selubung biru di `gambarAwan()`.
- **"Kurang detail"** → lapisan dari daftar "Detail lagi".

## Jebakan teknis
| Yang terjadi | Perbaikan |
|---|---|
| Garis hitam berkedip (z-fighting) di tampilan jauh | `near = jarak*.03`, `far = jarak*6` (jangan angka tetap) |
| Kamera tersendat di tiap kunci | `kurva()` Catmull-Rom melintasi semua kunci |
| Relief lunak/berbintik saat close-up | naikkan `ppd` (maks ±110 untuk 15°) atau perkecil `WIL` |
| Pulau kecil hilang / gunung api di laut | cek `tinggiDi()`, geser ke darat terdekat, jangan sebut pulau yang tak terlihat |
| Garis lurus melintang di bola (cincin lewat 180°) | sudah diputus di `teksturBola` |
| Tepi kotak relief terlihat | perkecil `jarak`, naikkan `miring`, atau perluas `WIL` |
| Halaman tidak pernah siap tanpa error | error di `frame(0)` tertelan promise → buka di browser, `MF.seek(0)` di konsol |
| Label wilayah keluar layar / menabrak judul | jangkar label di daratan yang TERLIHAT pada detik itu |
| Subtitle menimpa label | tambah penghalang di `halangan(t)` atau ubah `SLOT` |
| Subtitle pakai kotak | dilarang di gaya ini; bayangan + scrim |
| Ilustrasi datar (hewan, kapal kartun) terasa ditempel | kapsul cahaya + bayangan kontak + ikut goyang kamera |
| Memakai three dari skill (`/lib/three.module.min.js`, versi baru) | JANGAN; templat ditulis untuk r128 global (`outputEncoding`, `sRGBEncoding`) |
| Subtitle dobel / `#shade` menutup teks | `captionBottom -900, captionSize 8`, tanpa `shade` |
| Data tidak tersalin | `pasang_2d.py --gaya peta-relief` |
| Fakta meleset | setiap angka/tanggal bersumber; bentuk paparan/sungai purba = perkiraan, jangan diklaim presisi |

## Yang tidak bisa ditiru persis
- Data skala 1:50 jt: tidak untuk peta kota/jalan; pulau < ±8 km tidak ada.
- Ombak/angin loop dan SFX file ElevenLabs → tipe sfx.py terdekat atau `--music`.
- Subtitle waktu kata dari CUES (gemini_web/edge), bukan ElevenLabs + `mf.py kata`.

## Usulan fitur mesin (file skill tidak diubah)
- `captionStyle: "none"` resmi; tipe SFX `swish` dan `ocean`.

## Larangan (agar tidak menjiplak)
- Jangan memakai contoh MF jadi video (Selat Malaka + "JALUR LAUT TERSIBUK DI DUNIA" + penghitung kapal yang sama). Angka
  penghitung di templat adalah CONTOH, bukan fakta terverifikasi studio.
- Jangan menyebut Motion Format/@motionformat atau meniru judul seri mereka.
- Data Natural Earth boleh dipakai (domain publik); sebut sebagai sumber peta bila ditanya.
- Templat dan resep milik kelas berbayar: jangan dibagikan.
