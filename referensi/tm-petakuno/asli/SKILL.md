---
name: typemotion-petakuno
description: TypeMotion gaya Peta Kuno Perkamen. Video vertikal gaya peta kuno perkamen: lembar perkamen tua yang sobek dan bernoda, garis pantai tinta sepia dengan arsir dan cincin air yang menggambar sendiri, cat air merah-oker, label tulisan tangan miring, mawar angin, kartus judul, pita nama, segel lilin merah yang dicap, kapal layar ukiran yang berlayar di rute merah putus-putus, ular laut, peta sisipan berbingkai, dan kamera yang terbang dari satu pulau ke seluruh peta, dibuat dengan Remotion (SVG murni). Pakai saat diminta "video gaya peta kuno", "peta perkamen", "peta harta karun", "peta zaman dulu", "animasi peta sejarah", "jalur rempah", "rute pelayaran", "antique map video", "old parchment map animation", "treasure map reel", "historical route map", "ink map that draws itself". Cocok untuk explainer sejarah dan geografi (jalur dagang, pelayaran, perang, perjanjian), legenda dan cerita rakyat dengan rute perjalanan, asal-usul nama tempat, fakta "kenapa tempat ini penting", peta harta karun/teka-teki, dan pengumuman perjalanan atau ekspedisi bertema klasik.
---

# Peta Kuno Perkamen

## 1. Yang dihasilkan

- Video 1080x1920, 30 fps, MP4, dibuat dengan Remotion + React + SVG. Tanpa gambar dari luar: daratan, kapal, kompas,
  segel, dan tekstur kertas semuanya kode. Huruf Google Fonts (OFL): IM Fell English, IM Fell English SC, Cinzel, Pinyon Script.
- Kamera terbang di atas satu lembar perkamen besar: mulai sangat dekat di satu pulau (hook), mundur ke seluruh wilayah,
  masuk lagi ke detail. Tinta pantai menyebar dari titik fokus, rute merah menggambar sendiri, kapal berlayar di atasnya.
- Cerita contoh: `stories/pulau-run.tsx` "Kenapa Pulau Run pernah lebih berharga dari Manhattan?" (22 detik + kartu
  penutup 3,5 detik). Contoh kedua yang sangat ringkas (cerita uji pembeli): `stories/uji-selat-sunda.tsx` (11 detik).
- Still `Sampul` 1080x1350 untuk thumbnail feed.
- **Skill ini hanya gambar dan animasi.** Suara (VO) dan musik dibuat terpisah dengan alat pilihan pengguna, lalu
  digabung dengan ffmpeg. Semua teks layar (caption, label) sudah diatur supaya bisa dipakai tanpa suara, dan waktunya
  bisa ditimpa waktu kata VO tanpa mengubah teksnya (lihat langkah 7).

## 2. Pasang

1. Salin folder `template/` di dalam skill ini ke folder project baru.
2. Di folder itu jalankan `npm ci` (Node 20.19+ atau 22.13+, ffmpeg di PATH).
3. Cek contoh:
   `node node_modules/@remotion/cli/remotion-cli.js still src/styles/petakuno/entry.tsx Contoh out/petakuno/f300.png --frame=300 --gl=angle`
   Kalau terlihat peta Nusantara di perkamen dengan rute merah, kapal, kompas, dan caption kertas, pemasangan beres.

## 3. Membuat cerita baru

1. **Tulis cerita 4-8 beat dulu dan minta persetujuan pengguna** sebelum menggambar: tempat apa, rute apa, pelintir di mana.
   - Hook di 2 detik pertama harus AKSI di peta, bukan judul diam: kamera sudah meluncur di frame 0, tinta sudah menyebar,
     kapal sudah melaju atau rute sudah melesat, dan satu pertanyaan atau klaim mengejutkan di caption.
   - Rehook tiap 3-4 detik: benda peta baru (lingkaran merah, medali, pita tahun, sisipan, papan "A vs B", segel dicap,
     zoom besar ke satu pulau). Satu fokus per beat.
   - **Aturan fakta:** tiap tanggal, angka, nama perjanjian, atau klaim sejarah harus dicek di DUA sumber yang
     saling bebas. Kalau tidak konsisten atau hanya ada satu sumber, buang dari naskah (pakai kalimat kualitatif).
     Tulis sumbernya di komentar kepala file cerita. Jangan mengarang angka jarak, jumlah kapal, atau harga.
2. **Wilayah = data.** Salin `kit/regions/selat-sunda.ts` (wilayah kecil) atau `kit/regions/nusantara.ts` (wilayah luas):
   - `makeProjection({ lon0, lat0, x0, y0, k })`: `k` px per derajat. Pilih k supaya wilayah cerita memenuhi lebar
     bingkai (x 47..1033): `k = 980 / lebar_bujur`. Contoh: Nusantara 22,5; satu selat 60-140.
   - Daratan: `{ id, g, ll: [[bujur, lintang], ...] }`, 8-30 titik kasar per pulau mengelilingi pantai, cukup dari atlas.
     `g`: `"utama"` (wilayah cerita, oker), `"sorot"` (bisa dinyalakan merah dengan `glow`), `"tetangga"` (hijau pudar).
     `rough` 0.12-0.25 = kekasaran pantai. Wilayah khayalan (legenda, harta karun): pakai `xy: [{x, y}, ...]` px dunia.
   - Pulau kecil: `dots` (`red: true` untuk titik penting). Gunung: `hills` `[bujur, lintang, ukuran]`.
   - `focus`: titik asal tinta menyebar (biasanya tempat hook).
   - Selat sempit: kalau cincin pantai dua pulau menutup selat, lebarkan sedikit titik pantai (stilisasi) atau kecilkan
     `rings` di `MapBase` (mis. `[18, 10]`).
3. **Rute = daftar titik.** `R.line([[bujur, lintang], ...])` memberi `{ pts, c, len }`. Rute harus lewat laut (titik di
   tengah selat, menjauh dari pantai). Gambar dengan `InkRoute` (`kind="main"` merah tebal, `"branch"` merah tipis,
   `"lane"` hitam putus-putus untuk jalur lain), selalu di dalam satu `<Wobble>`. Kepala pena `RouteHead`, panah `ArrowHead`.
   Kapal: `MovingShip` (`t` 0..1 di jalur, otomatis menghadap arah gerak; `red` untuk kapal cerita).
4. **Salin `stories/uji-selat-sunda.tsx`** (paling ringkas) menjadi `stories/<nama>.tsx`. Susunannya tetap:
   ```
   <svg> <PaperDefs/> <World cam={cam}> <Sheet after={<AgeLayers/>}>
       <MapClip> MapBase -> Rhumb -> CoastInk -> lingkaran/pulse -> <Wobble> rute </Wobble> -> kapal -> ular -> kompas -> Label </MapClip>
       <Neatline region={R}/>  pita (RibbonTag)  kartus (Cartouche)
     </Sheet> <SealStamp/> </World> <Vignette/> </svg>
   <svg> lapisan LAYAR: IconMedal, Ribbon tahun, Inset, VsBoard </svg>
   <Caption/>  <BrandTag/>
   ```
   Pakai hanya komponen dari `kit/` (impor dari `"../kit"`). Daftar lengkap ada di `references/STYLE.md` bagian 8.
5. **Kamera**: tabel ketukan `B` (frame tiap beat) lalu `KEYS` dengan `pin(f, titik, layarX, layarY, zoom)`, yang menaruh
   titik dunia di posisi layar tertentu. Zoom 0.9 (seluruh lembar) sampai 5.5 (satu pulau kecil). Satu kunci sebelum
   frame 0 (`f: -40`) supaya gerak sudah berjalan di frame 0. Tiap 3-4 detik ganti zoom atau arah.
   **Benda yang terlihat di beberapa zoom** (pita, label, kartus, kapal): hitung posisi layarnya di zoom TERBESAR dan
   TERKECIL tempat ia tampil: `layar = (dunia - cam) * s + (540, 800)` (`toScreen(cam, p)`). Cara cepat menaruh pita di
   posisi layar (X, Y) saat kamera `pin(f, T, sx, sy, s)`: `dunia = T + ((X - sx) / s, (Y - sy) / s)`.
   Kapal ikut membesar dengan zoom: `scale` 0.6-0.8 kalau tampil di zoom >= 2, 0.9-1.2 kalau hanya di zoom ~1.
6. **Label** di peta selalu `Label` (ukuran tetap di layar berapa pun zoom-nya): nama tempat `px` 56-80, nama laut
   `fellSc` 46-58, **tidak pernah di bawah 40 px**. Teks di lapisan layar (medali, pita, papan) 56-74 px.
7. **Caption**: tanpa VO pakai `capsFromLines([{ at: frame, text: "kata *merah ..." }], akhir)`; satu frasa 2-6 kata,
   tampil minimal 1,5 detik. Kalau pengguna nanti punya VO, ukur waktu tiap kata (frame) dan ganti ke
   `capsFromWords(VO, PHRASES, akhir)` seperti `stories/pulau-run.tsx`; geser ketukan `B` ke waktu kata yang sama.
8. Daftarkan di `entry.tsx` (`Composition`, 30 fps, 1080x1920). Render pilot (`--frames=0-120`), periksa still, lalu penuh.

## 4. Aturan yang paling sering dilanggar (periksa tiap still)

- **Frame 0 harus bergerak**: kamera, tinta, dan rute sudah berjalan. Bukan judul di atas kertas kosong.
- **Label terbaca di HP**: semua teks >= 40 px di layar (Label menghitung `px / zoom` sendiri; teks biasa di dalam
  `World` TIDAK). Lihat still versi lebar 360 px: nama tempat harus masih terbaca.
- **Teks layar di y 300-1450**. Caption ada di 1228-1438, merek di 1462. Kartus/pita di atas, jangan di bawah 1450.
- **Rute lewat laut**, tidak memotong daratan; kapal tidak berlayar di atas pulau. Kalau pantai menutup selat, lebarkan selat.
- **Merah hanya untuk yang penting**: satu rute utama, satu lingkaran, kata kunci caption. Jalur lain hitam putus-putus.
- **Satu fokus per beat**: sembunyikan kompas/ular/rhumb (`opacity`) saat zoom dekat ke satu pulau.
- **Fakta dua sumber**, kalau ragu tulis kualitatif. Nama tokoh/merek fiktif (tempat dan peristiwa sejarah boleh asli).
- **Tanpa `Math.random()`**: semua acak dari `hash(n)`; semua gerak dari `useCurrentFrame()`.
- **`<Wobble>` membungkus beberapa rute sekaligus**, jangan dipasang di satu garis lurus pendek (wilayah filter terpotong).
- `id` untuk `Write`/`Label`/`Inset`/`Cartouche` harus unik per svg (dipakai untuk mask dan clip).

Cara periksa: render still di 6 frame (0, tiap beat, akhir), gabung jadi lembar kontak, dan lihat juga versi lebar 360 px.

## 5. Perintah render

```
node scripts/render.mjs Contoh out/petakuno/contoh.mp4 --entry=src/styles/petakuno/entry.tsx --concurrency=2
node node_modules/@remotion/cli/remotion-cli.js still src/styles/petakuno/entry.tsx Sampul out/petakuno/sampul.png --gl=angle
node node_modules/@remotion/cli/remotion-cli.js still src/styles/petakuno/entry.tsx Contoh out/petakuno/f120.png --frame=120 --gl=angle
```

Jalankan `node` langsung (bukan `npx`). Pilot: tambahkan `--frames=0-120` pada perintah pertama.
Gaya ini memakai banyak filter SVG: kalau komputer lambat atau memori kecil pakai `--concurrency=1`.
Lembar kontak: `ffmpeg -i f0.png -i f90.png ... -filter_complex "hstack=inputs=6,scale=1620:-1" sheet.jpg`.
Gabung suara buatanmu: `ffmpeg -i video.mp4 -i suara.wav -c:v copy -c:a aac -shortest akhir.mp4`.

## 6. Rujukan

Palet, huruf, aturan bentuk, gerak dan kamera, tekstur, larangan, jenis cerita yang cocok, dan peta file kit ada di
`references/STYLE.md`.
