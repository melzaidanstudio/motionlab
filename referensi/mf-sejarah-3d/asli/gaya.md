# Gaya referensi: mf-sejarah-3d ("Sejarah 3D Sinematik", resep kelas Motion Format)
Sumber: Resep Gaya Motion Format (kelas berbayar, PAKAI PRIBADI, jangan dibagikan/diunggah). Seri asli mereka (Shorts 40–45 dtk):
Titanic, Piramida Giza, Menara Eiffel, Pisa, Colosseum, Stonehenge, Machu Picchu, Tembok Besar, Chichen Itza.

Template siap pakai: `pustaka/mf/sejarah-3d.html` (+ `pustaka/mf/_inti/`). Contoh render mesin studio:
`pustaka/mf/contoh/sejarah-3d.mp4` (10 dtk, "Armada Cheng Ho 1405") dan still `sejarah-3d.jpg`.

Rasa gaya: cuplikan dokumenter 3D kelas film. Satu objek bersejarah dibangun dari kode dengan skala meter dan detail yang
bisa dihitung, kamera tak pernah diam, matahari rendah dari satu arah, kabut bergulung berlapis, lalu kulit objek ditembus
pandang ala sinar-x. Pasca-proses film (bloom, god-ray, split-tone, tilt-shift halus, vinyet, grain).


> **Teks ucapan (keputusan pemilik 8 Nov 2026): pakai font Motion Format, bukan font mesin studio.**
> Subtitle digambar adegan dari `window.CUES` (`SCENE.sub`: font, warna, aksen, `kunci` = kata kunci episode).
> Caption build.py disembunyikan oleh gaya.json (`captionSize 8`, `captionBottom -900`); watermark & sumber tetap dari build.py.
> Isi `SCENE.sub.kunci` dengan kata `highlight` naskah. Promo tanpa VO: `sub:{gaya:'mati'}`; promo dengan VO: `gaya:'pil', y:.80, maks:3`.
> Editor-qc memeriksa subtitle adegan ini (bukan caption build.py): terbaca, di zona aman, sinkron dengan suara.
## Cocok / tidak cocok
- **Cocok untuk akun kita:** sejarah benda/bangunan yang ada di Indonesia atau dipakai sehari-hari (Candi Borobudur, kapal
  pinisi, rumah gadang, Monas, jembatan, rel kereta Belanda, mercusuar, kincir/irigasi subak, gedung tua), "kenapa X
  dibuat begini?", dulu vs sekarang, rahasia teknik (sekat kedap air, fondasi, rangka). Paling kuat bila objeknya SATU
  benda fisik dari bagian berulang (balok, batang, jendela, layar, bata).
- **Tidak cocok:** biografi tokoh (butuh wajah), konsep abstrak, banyak grafik, humor kartun, manusia dekat kamera.

## Elemen WAJIB studio
1. **Cover** = still puncak hook (`pustaka/hook/ambil_cover.py`); latar bersih `render3d.py <adegan> --cover`
   (template: `SCENE.sampul={t:6,sembunyi:['#tJudul','#vJudul','#vSub']}` → shot objek utuh + armada).
2. **Hook di awal** pakai `pustaka/hook/` (README di sana). Blok module sudah ada (dikomentari) di template. Gaya hook
   yang cocok: `editorial` (Playfair miring, nada bercerita) atau `raksasa` (satu kata/tahun di latar). Judul serif
   besar gaya ini (tahun 220–250 px) bisa MENGGANTI judul hook hanya bila pesanan mengizinkan; default: hook studio di
   0–2 dtk, judul tahun MF masuk setelah hook keluar (geser `MOMEN.judulMasuk` ke `TK('…')` kalimat sesudah hook).
   Baris pertama VO = `brand.json.kalimat_pembuka`, lalu hook "kenapa/gimana".
3. **Watermark** `style.watermark:"auto"` (jaditauaku).
4. **Subtitle & sumber**: subtitle digambar adegan (font MF), sumber hanya di baris klaim (tahun, angka). Sejarah
   rawan mitos: setiap angka/tahun wajib sumber yang bisa dibuka (Britannica, jurnal, situs resmi museum/UNESCO).

## Kontrak mesin (Motion Format → studio)
| Motion Format | Studio |
|---|---|
| `MF_PORT=… mf.py baru --dasar sejarah-3d` | salin `pustaka/mf/sejarah-3d.html` → `scenes/<id>.html` + `pustaka/mf/_inti/` → `scenes/_inti/` |
| three r128 CDN, Google Fonts (Marcellus + Hanken Grotesk) | lokal di `_inti/` (`three.r128.min.js`, `fonts.css`). Font set B–D (Cormorant Garamond, Figtree, Instrument Serif, Onest, Gloock, Schibsted Grotesk) juga sudah lokal |
| `KATA` dari `kata.js` | `const KATA = window.KATA_CUES || [cadangan]` (sudah di template): di episode waktu kata dari `render3d --cues out/cues_<id>.json`; `MOMEN` diturunkan dari `kt('kata')`; `MOMEN.DUR = CUES.duration` |
| `SCENE.frame(t)` → `gambar(t)` | tetap; `mf-boot.js` memasang `window.renderFrame(t,fps)`, `window.ready`, `window.DUR`, `window.SFX` |
| `SCENE.audio` | suara dari build.py; `SCENE.SFX` tipe sfx.py (impact saat judul, whoosh crane, ding sinar-x) |
| subtitle MF ikut objek (`sub.y` fungsi) | AKTIF di episode (keputusan 8 Nov 2026, font MF dari CUES); caption build.py disembunyikan gaya.json. Selubung gelap `#vSub` membantu keterbacaan |
| `mf.py potret --t 0.3,1.5,X` | `render3d.py scenes/<id>.html --snap 0.3,1.5,6 --out out/snaps --cues …` lalu Read |
Satu adegan panjang (kamera kunci baru per bagian) lebih setia daripada banyak adegan; transisi antar-adegan pakai dip ke gelap
(`U.gelap`) atau kamera menembus objek, jangan kilat putih.

## 7 hal (resep visual)
1. **Kamera.** Perspektif fov 45–55 (9:16), selalu bergerak: daftar kunci `[detik, posisi, sasaran]` catmull-rom + `E.s`,
   segmen ≥ 2,5 dtk, goyang genggam `nz()` ±0,2 m. Hook 0–2 dtk: kamera RENDAH 1–3 m dari air/tanah dekat objek dengan
   lapisan depan bergerak (ombak, rumput, kabut). Reveal: crane naik + mundur sampai objek UTUH (detik 3–8), sudut 3/4
   agak tinggi; benda panjang jangan dari samping lurus. Sasaran kamera dinaikkan supaya objek duduk tengah-bawah.
2. **Cahaya.** Satu arah: matahari `DirectionalLight` 3,5–4,5, elevasi 8–25°, PCFSoft 4096 kotak bayangan ±60 m; isi
   dingin 0,6–0,9 dari sisi gelap; `HemisphereLight` ≤ 0,45. Satu sisi objek jelas lebih gelap. Kabut tinggi menghangat ke
   arah matahari + gumpalan billboard 3 lapis (depan, belakang objek, cakrawala) + langit shader berawan + partikel.
3. **Palet (5–7 hex dalam `PAL`).** Set A (contoh, fajar laut): langit `#203556→#EDB58C`, kabut `#B9A3A0`, kayu `#3A2418`,
   lak `#A3291C`, layar `#93402A`, aksen `#FFC27A`, sinar-x `#9FE8FF`. Satu aksen hangat (teks/lampu) + satu aksen dingin (sinar-x).
4. **Bahan/tekstur.** Semua permukaan besar bertekstur canvas prosedural (papan, batu, kain, genteng) + `bumpMap` +
   variasi warna per elemen + noda usia. Elemen berulang `InstancedMesh` (ratusan–ribuan). Skala meter benar.
   Pasca: render ke `WebGLMultisampleRenderTarget` HalfFloat 4 sampel → bloom 2 tingkat (¼, ⅛, ambang 1,0) → god-ray bila
   menghadap matahari → shader akhir ACES + split-tone (bayangan teal, sorot hangat) + tilt-shift 0,4–0,55 + vinyet 0,45 +
   aberasi tipis; grain `grainOn(.06)`.
5. **Tipografi.** Judul serif display (contoh Marcellus), angka/tahun 220–250 px, nama 90–110 px, label 56–64 px;
   letter-spacing merapat .16em→.07em saat masuk, per kata dari blur ke tajam (`wIn`). TANPA kotak/pil: kontras dari
   text-shadow berlapis + selubung radial gelap lokal. Font sudah dipakai seri asli (hindari): Italiana, Aboreto, Federo,
   Della Respira, Rosarivo, Castoro, Sorts Mill Goudy, Gowun Batang, Zen Old Mincho.
6. **Subtitle & label.** Caption build.py putih, kata kunci (angka, tempat) warna aksen lewat `highlight` baris naskah.
   Label = titik bercahaya + garis siku + teks serif, menempel titik 3D (`proyeksi()` → `L.atur(t,a,b,x,y)`), satu label
   per momen, muncul pada kata kuncinya, tampil ±2,5 dtk. Manusia hanya siluet kecil jauh.
7. **Tanda tangan gerak.** Kamera rendah di ombak/rumput → crane reveal objek utuh → orbit/time-lapse → dolly masuk lalu
   **sinar-x**: kulit memudar (`opacity 1-.72*kx`), cangkang fresnel aditif `depthTest:false`, bagian dalam (sekat, rangka)
   bercahaya berurutan → penutup crane mundur cahaya emas → dip ke gelap. Dunia selalu hidup (bendera, layar, kabut,
   burung, kapal mengangguk); tiap ±2 dtk ada perubahan terlihat.

## Varian supaya dua video tidak kembar
Pilih satu set + waktu (fajar/siang/senja/malam) + sudut matahari; catat di `naskah.md`/log episode.
| Set | Suasana | Palet | Font judul + teks (semua lokal) |
|---|---|---|---|
| A (contoh) | fajar laut berkabut | langit `#203556→#EDB58C`, kabut `#B9A3A0`, kayu `#3A2418`, lak `#A3291C`, aksen `#FFC27A`, sinar-x `#9FE8FF` | Marcellus + Hanken Grotesk 800 |
| B | batu siang→senja (candi, benteng) | batu `#D9C3A0`, bayangan `#5E4330`, langit `#8DB4D6→#F2A66B`, rumput `#4E6B34`, aksen `#F0B35A` | Cormorant Garamond 600 + Figtree 800 |
| C | malam biru + lampu hangat (kota, menara, kapal malam) | navy `#0A1424`, es `#CFE6F2`, lampu `#FFC86B`, logam `#8C6A4A`, aksen dingin `#7FE3FF` | Instrument Serif + Onest 800 |
| D | kabut pegunungan hijau (subak, candi gunung) | granit `#9C9A92`, hijau `#4E7A3A`, awan `#E8EEF2`, langit `#5E8FC8`, aksen `#FFD08A` | Gloock + Schibsted Grotesk 800 |
Ganti font = ubah `FONT` di bagian [1] (nama keluarga sama dengan `_inti/fonts.css`).

## Kerangka 40–60 dtk
| Detik | Adegan | Kamera | Isi |
|---|---|---|---|
| 0–2 | Hook studio di atas objek muncul dari kabut | rendah dekat objek, dolly | "Kamu tau ga? Kenapa [objek] [keanehan]?" |
| 2–8 | Reveal + judul tahun serif | crane naik + mundur, objek UTUH | konteks (armada, kota, lembah), label angka pertama |
| 8–16 | Latar sejarah | orbit lambat / time-lapse | dibangun bertahap, dulu vs sekarang |
| 16–26 | Inti mekanisme | dolly masuk → sinar-x/penampang | bagian dalam bercahaya, 1–2 label |
| 26–36 | Peristiwa | gerak dramatis (guncang kecil, menyelam) | gempa/tabrakan/badai |
| 36–45+ | Penutup | crane mundur, cahaya emas | jawaban + kalimat penutup brand bila diminta; dip ke gelap |

## Gaya bahasa & cara bicara (resep kelas)
- **Narator dokumenter** yang hangat dan tenang, tempo sedang, jeda dramatis sebelum angka/peristiwa. Tanpa "guys".
- **Kalimat pendek, satu fakta per kalimat.** Buka dengan tahun atau keanehan: "Tahun 1405… lebih dari tiga ratus kapal
  berlayar…". Angka diucapkan sebagai kata di TTS, digit di layar.
- Alur: keanehan/pertanyaan → reveal objek utuh + tahun → latar (dulu vs sekarang) → inti mekanisme → peristiwa → jawaban.
- Tokoh nyata hanya disebut, tidak digambar wajahnya (siluet). Sejarah keagamaan: tanpa sosok.
- Semua tahun, jumlah, dan nama wajib bersumber (cek fakta). Angka di templat contoh (317 kapal dll.) BUKAN fakta terverifikasi.
- **Suara**: `gemini_style` di gaya.json; musik ambient sinematik pelan, SFX ombak/angin/kayu berderit di jeda.

## Gambar uji adegan 1
`render3d.py scenes/<id>.html --snap 0.3,1.5,<detik objek utuh> --cues out/cues_<id>.json`
1. 0,3: kamera rendah + lapisan depan bergerak, objek jelas benda apa, ada sisi gelap & kabut di belakang.
2. 1,5: hook studio / judul serif terbaca di atas selubung gelap tanpa kotak; caption di zona aman.
3. objek utuh: masuk bingkai tegak, detail bisa dihitung (jendela, tali, pagar, papan), kabut di belakang, label
   titik+garis menunjuk benda nyata (ukur `proyeksi()` ujung objek: x 200–900 dari 1080).
Nol error JS; satu frame < 1,5 dtk (contoh ±0,06 dtk/frame di RTX 3060 Ti).

## Detail lagi (putaran wajib, di potret terlemah)
- [ ] elemen berulang yang bisa dihitung: papan lambung, jendela, pagar, tali-temali, bata, anak tangga (InstancedMesh)
- [ ] noda usia, variasi warna per elemen, bump di batu/kayu
- [ ] lapisan kabut DI BELAKANG objek terlihat jelas + satu lapis di depan
- [ ] partikel hidup: burung, percik, debu, bendera/kain bergerak
- [ ] siluet jauh (pulau, gunung, kota) dimakan kabut; elemen jauh berbentuk asli (bukan kotak)
- [ ] label menunjuk titik yang tidak tertutup objek lain (cek beberapa detik)

## Revisi cepat
- **Kurang sinematik/datar** → hemisphere 0,35–0,45, matahari 4+ elevasi 10–20°, tambah lapis kabut di belakang objek,
  dolly pelan + goyang genggam.
- **Kelihatan seperti mainan** → detail skala nyata (pagar, tali, lentera, paku, noda), cek skala meter, TURUNKAN tilt-shift.
- **Objek terpotong** → kamera mundur/naik, tunjukkan objek utuh dulu baru mendekat.
- **Teks susah dibaca** → selubung lebih pekat (.62→.75) atau caption di area gelap (air, bayangan). Jangan tambah kotak.
- **Terlalu gelap/silau** → `ex` di `AKHIR` 1,0–1,25, ambang/kekuatan bloom, `vig`.
- **Terasa lambat** → snap tiap 2 dtk; dua snap berurutan mirip = tambah gerak kamera berbeda/label/transisi.

## Jebakan teknis
- **Mesin studio (lihat `data/log_produksi.md` → Bug mesin):** lib r170 skill tanpa `RoomEnvironment`/`Line2`/`SimplexNoise`.
  Template ini memakai three r128 lokal sendiri (punya `WebGLMultisampleRenderTarget`), jangan impor addon `/lib/jsm` r170.
- Semua render target `HalfFloatType` (8-bit = kotak gelap/banding). `pow()` basis negatif di shader → NaN/garis putih: `max(x,0.)`.
- Komentar `//` di objek satu baris (`MOMEN`) menelan properti → NaN → layar hitam tanpa error. Pakai `/* */`.
- `kt('kata')` di template sudah aman bila kata tidak ada (kembali 0) — periksa MOMEN tidak jadi 0 diam-diam saat naskah
  berubah (snap detik label).
- Kabut/billboard terpotong garis lurus oleh laut/tanah → alpha memudar ke bawah (`smoothstep(0.,7.,y)`) dan dekat kamera.
- Kilat putih saat transisi → dip ke gelap/whip/match cut. Bloom berlebih → ambang 1,0.
- Laut jauh berpola cincin → kurangi gelombang kecil di vertex, pindah ke normal detail fragment.
- Nama global perkakas (`q W8 SUB E label split seg AMAN W H lerp clamp nz rng hash mk kanvas TK`) jangan ditimpa.
- `render3d --cover` aman (stage dibungkus `#out`); `--snap --clean` tidak menyembunyikan judul adegan.
- Font teks yang dilukis ke canvas sudah termuat (mf-boot menunggu semua font lokal sebelum kode adegan jalan).

## Larangan
Jangan memakai topik/objek seri asli dengan sudut sama (Titanic, Giza, Eiffel, Pisa, Colosseum, Stonehenge, Machu Picchu,
Tembok Besar, Chichen Itza) dan jangan memakai ulang contoh Cheng Ho beserta kalimatnya. Fakta contoh (317 kapal, 1405) harus
dicek ulang ke sumber bila dipakai. File kelas tidak boleh dibagikan.
