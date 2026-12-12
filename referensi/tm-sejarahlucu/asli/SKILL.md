---
name: typemotion-sejarahlucu
description: TypeMotion gaya Kartun Sejarah Sederhana. Video vertikal gaya kartun sejarah sederhana yang lucu (funny simple history cartoon): tokoh berkepala bulat dengan wajah minimal (dua titik mata, alis, mulut), dikenali dari topi/peci/kacamata/seragam zamannya dan papan nama, peta sederhana dengan pin yang memantul, panah rute yang tergambar dan orang mini yang berbaris, balon kata, kata bunyi (PLUK!, TAK TAK!), garis tinta yang "mendidih" seperti gambar tangan di atas kertas krem, potongan cepat dengan timing komedi, dibuat dengan Remotion (SVG murni). Pakai saat diminta "video gaya kartun sejarah", "sejarah lucu", "sejarah singkat animasi", "kartun sejarah sederhana", "explainer sejarah", "cerita sejarah pakai peta", "fakta sejarah unik", "simple history cartoon", "funny history animation", "history explainer with maps", "animated history short", atau kisah nyata/peristiwa sejarah, asal-usul nama/benda, perang dan perjanjian, penjelajahan dan perdagangan, biografi singkat tokoh, yang ingin terlihat santai, jelas, dan lucu.
---

# Kartun Sejarah Sederhana

## 1. Yang dihasilkan

- Video 1080x1920, 30 fps, MP4, dibuat dengan Remotion + React, gambar SVG murni (tanpa gambar dari luar, tanpa AI).
- Ciri: kertas krem bertekstur, garis tinta coklat tua yang bergetar halus tiap 4 frame (boil), warna rata tanpa
  bayangan, tokoh kepala bulat besar + badan trapesium + lengan/kaki goresan tebal, peta toska-oker dengan pin
  dan panah merah, kartu teks putih bergaris tinta dengan bayangan blok, kata kunci merah.
- **Gambar dan animasi saja.** Suara narator, efek bunyi, dan musik dibuat TERPISAH oleh pembeli lalu digabung
  (misalnya dengan ffmpeg). Teks layar sudah disiapkan untuk VO: tiap kata punya nomor frame
  (`cap("kalimat", [frame, ...])`), jadi tinggal menyamakan angka dengan rekaman VO-mu.
- Cerita contoh: `stories/proklamasi.tsx` "Naskah di Tong Sampah" (35 dtk): kertas dilempar ke tong sampah ->
  putar mundur -> peta Rengasdengklok -> konsep ditulis tangan -> diketik dengan mesin tik pinjaman -> "tahoen 05" ->
  draf dibuang -> wartawan memungut dan menyimpan sampai 1992 -> arsip negara, tong sampah dapat medali.
- Cerita uji: `stories/uji-pala.tsx` "Pulau Pala vs Manhattan" (11 dtk): kapal Inggris & Belanda, peta dua pulau,
  perjanjian Breda 1667, timbangan yang kebalik.
- Still `Sampul` 1080x1350 untuk thumbnail feed. `Pilot` = 4 detik potongan peta (untuk cek tampilan cepat).

## 2. Pasang

1. Salin folder `template/` di dalam skill ini ke folder project baru.
2. Di folder itu jalankan `npm ci` (Node 20.19+ atau 22.13+). ffmpeg harus ada di PATH.
3. Cek contoh:
   `node node_modules/@remotion/cli/remotion-cli.js still src/styles/sejarahlucu/entry.tsx Contoh out/sejarahlucu/f175.png --frame=175 --gl=angle`
   Kalau terlihat peta Jawa dengan pin "Jakarta", panah merah, dan mobil biru berisi tokoh berpeci, pemasangan beres.

## 3. Membuat cerita baru

1. **Cek fakta dulu.** Setiap angka, tanggal, nama, dan klaim harus benar di DUA sumber. Kalau sumber berbeda
   (tanggal, pangkat, siapa pelakunya), jangan sebut detail itu: buat umum (mis. "tahun 1992", "tangan tanpa wajah").
   Jangan mengarang kutipan tokoh nyata: balon kata tokoh nyata hanya "?!", "...", angka/kata dari dokumen asli.
   Lucunya datang dari timing, ekspresi, benda, dan tokoh fiktif (maskot, orang tanpa nama), bukan dari mengejek
   agama, suku, atau bangsa.
2. **Tulis cerita 4-8 beat** (kejadian, tempat, tahun, twist/punchline) dan **minta persetujuan pengguna** sebelum
   menggambar. Sertakan kalimat VO + teks layar per beat dan perkiraan detik.
   - Hook = AKSI di 2 detik pertama, sudah terlihat di frame 0 (benda terbang, kapal meledak, kertas dilempar),
     plus kalimat mengejutkan. Bukan judul diam.
   - Rehook tiap 3-4 detik: pin jatuh, panah tergambar, stempel tahun, punch-in ke detail, tokoh baru melongok,
     kata bunyi, kalender berputar.
   - Akhir = twist atau punchline yang menyambung ke hook (callback).
3. Rekam VO (di luar skill), ukur waktu tiap kata, lalu tulis tabel frame per kalimat.
4. Salin `stories/uji-pala.tsx` (pendek, pola paling sederhana) atau `stories/proklamasi.tsx` (panjang) menjadi
   `stories/<nama>.tsx`. Pola: tiap adegan `Sx({ f })` menerima frame global, `Scene({ f })` memilih adegan
   menurut rentang frame, komponen utama membungkus dengan `<Stage>`. Potong keras antar adegan + `popIn(f, from)`;
   sesekali `Swipe`, `Iris` (lingkaran menutup ke benda), atau `Rewind` (kilas balik).
5. **Gambar di dalam `<Boil f={f}>`** (garis hidup). Teks besar, balon, papan nama, kata bunyi di LUAR Boil supaya tajam.
6. Tempat:
   - Peta: `proj({lon0, lon1, lat0, lat1, x, y, w})` -> `pr.p(bujur, lintang)`; `MapSheet` (laut + bingkai),
     `Land pr pts` (garis pantai dari daftar [bujur, lintang], 12-30 titik cukup), `Island` (pulau gumpal tanpa data),
     `Hill`, `MapLabel`, `Compass`, `Pin`, `Route` + `along()` (benda di ujung panah), `Marchers` (pasukan mini).
     Data ada: `JAWA_BARAT`, `SUMATRA_SE`. Wilayah lain: ketik titik pantai sendiri (sederhana, bukan peta resmi).
   - Ruang: `Room` (dinding, lantai, jendela malam, lampu gantung), `Table`; luar: `NightSky`, `Ground`, `House`;
     latar sorot lucu: `Spot`. Kamera ruang: `const { t, rx, ry } = roomCam(1.22)` (meja mengisi bawah layar; `rx/ry` untuk teks di luar kamera).
7. Tokoh: `Person look pose x y s`. (0,0) = tanah di antara kaki; kepala di y -238. Tokoh baru = salin satu `Look`
   (lihat `stories/cast-1945.ts`), ganti `hat` (`peci | navy | fedora | band | brim | plume | cap | none`), warna baju,
   `glasses`, `mustache`, `jacket`, `tie`, `ruff` (kerah abad 17), `badge`, `greyHair`.
   - Tangan: `pose.hL/hR` dalam koordinat lokal; untuk memegang benda pakai `toLocal(titikLayar, posisiTokoh, s)`.
     Jangkauan lengan 100 satuan dari bahu (-40,-172)/(40,-172). Lebih jauh = tangan tidak sampai -> dekatkan bendanya.
     Tokoh dimiringkan (`pose.lean`, mis. tarik tambang): `toLocal(titik, posisi, s, false, lean)` supaya tangan tetap di benda.
   - Duduk di balik meja: `pose.hide = "legs"` dan taruh tokoh di `y = mejaAtas + 160` (s 1.5).
   - Jalan: `walk(fase)` -> `fL, fR, bob`. Menghadap: `look` -1..1 (wajah bergeser), atau `flip`.
   - Ekspresi: `neutral | happy | grin | shock | worry | focus | smug | sleepy`, `talk` 0..1, `blink`, `tilt`.
   - Kerumunan/pasukan: `Folk` (orang mini 40 satuan) atau `Marchers` di sepanjang `Route`.
8. Properti: `Sheet` (dokumen tulisan tangan/ketik, tanda tangan bergerak), `PaperBall`, `Basket` (+ wajah & medali),
   `Typewriter`, `Pen`, `Car`, `Ship`, `House`, `Calendar` (halaman sobek), `Flag`, `Nutmeg`, `Vitrine`, `Medal`,
   `Moon`, `Star`, `SpeedLines`. Bendera negara: `Flag stripes={[...]}` (garis mendatar) atau `Flag cross={warna}`
   (salib); kapal: `Ship flag={{ stripes }}`; kapal menghadap kiri = bungkus `<g transform="translate(x y) scale(-1 1)">` (jangan `s` negatif). Efek: `Burst`, `Flash`, `shake`, `Stamp` (cap tahun merah), `Sfx` (kata bunyi).
9. Teks: `<Caption f from to lines={cap("Kalimat *kunci*|baris dua", [frame per kata])} />` di y 460-480,
   maks 3 baris, ukuran 70-96. SATU caption per layar; pecah kalimat VO panjang menjadi 2 caption berurutan.
   `Bubble` 1-4 kata; `NameTag` di bawah/atas tokoh; `Badge` (TypeMotion) selalu tampil; `Cta` minimal 105 frame.
10. Daftarkan di `entry.tsx`, render still di 6-10 frame, periksa (bagian 4), baru render penuh.

## 4. Aturan yang paling sering dilanggar (periksa tiap still)

- Teks besar di y 300-1450 dan tidak menutupi wajah/benda utama. Kertas mesin tik, kalender, dan balon jangan
  menutupi mata tokoh. Papan nama di dalam area aman (cek koordinat layar kalau adegan memakai kamera/zoom: `rx()/ry()`).
- Hitung anggota tubuh: dua lengan, dua kaki, satu kepala. Tangan yang memegang harus menyentuh benda; tangan yang
  digambar ulang di atas properti (mesin tik) harus di posisi yang SAMA dengan tangan tokoh.
- Bagian bawah layar jangan kosong: naikkan zoom ruang (1.2) atau taruh lantai/jalan/peta lebih rendah.
- Frame 0 sudah ada aksi + teks pertama (caption mulai `from: -6`).
- Kondisi muncul dengan easing "back" bisa bernilai 0,0000001: pakai `> 0.01`, bukan `> 0`.
- Fakta dua sumber; tanggal/angka yang berbeda antar sumber dibuang. Tokoh nyata tidak diberi dialog karangan.
- Semua gerak dari nomor frame (`useCurrentFrame`, `interpolate`, `pop`, `pulse`, `Math.sin(f*k)`, `hash(seed)`),
  tanpa `Math.random()`.
- Satu warna aksen (merah `C.red`) untuk hal terpenting; jangan semua merah.

Cara periksa: render still `--scale=0.4`, gabungkan dengan `ffmpeg ... hstack`, lihat juga ukuran HP.
Setelah render penuh: lembar kontak 2 fps seluruh video.

## 5. Perintah render

```
node node_modules/@remotion/cli/remotion-cli.js still src/styles/sejarahlucu/entry.tsx Contoh out/sejarahlucu/f175.png --frame=175 --gl=angle --scale=0.5
node node_modules/@remotion/cli/remotion-cli.js render src/styles/sejarahlucu/entry.tsx Contoh out/sejarahlucu/contoh.mp4 --gl=angle --concurrency=2
node node_modules/@remotion/cli/remotion-cli.js still src/styles/sejarahlucu/entry.tsx Sampul out/sejarahlucu/sampul.png --gl=angle
```

Atau `node scripts/render.mjs Contoh out/x.mp4 --entry=src/styles/sejarahlucu/entry.tsx`. Pilot cepat: `--frames=0-90`.
Lembar kontak: `ffmpeg -i video.mp4 -vf "fps=2,scale=216:384,tile=10x7" -frames:v 1 sheet.jpg`.
Gabung suara buatanmu: `ffmpeg -i video.mp4 -i suara.wav -c:v copy -c:a aac -shortest jadi.mp4`.
Kecepatan: kira-kira 0,5-1 detik per frame (filter boil + tekstur kertas); 35 detik ~10-20 menit dengan concurrency 1.

## 6. Rujukan

Palet, tipografi, aturan bentuk, gerak, tekstur, larangan, jenis cerita yang cocok, dan peta file ada di `references/STYLE.md`.
