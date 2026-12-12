---
name: typemotion-barrace
description: TypeMotion gaya Balapan Grafik. Video vertikal gaya balapan grafik (animated bar chart race): bar mendatar berpacu dan saling salip, peringkat bertukar halus, tahun/periode raksasa berdetak, nilai berjalan di ujung bar, bendera atau ikon bulat digambar dengan kode, pita linimasa dengan penanda peristiwa, tanda "SALIP!", cap angka, dan kamera yang mendorong ke momen dramatis, dibuat dengan Remotion (SVG murni). Pakai saat diminta "video balapan grafik", "grafik balapan", "bar chart race", "racing bar chart", "animated ranking", "ranking dari tahun ke tahun", "siapa nomor satu dari masa ke masa", "perbandingan negara/merek/kota sepanjang waktu", "data race", "peringkat berubah tiap tahun", atau video data yang dramatis dengan momen salip-menyalip. Cocok untuk perbandingan negara (ekonomi, penduduk, produksi), peringkat merek/aplikasi/klub, statistik olahraga, hasil survei mingguan, penjualan produk per bulan, dan konten edukasi "dulu vs sekarang" dengan data resmi.
---

# Balapan Grafik

## 1. Yang dihasilkan

- Video 1080x1920, 30 fps, MP4, dibuat dengan Remotion + React, gambar SVG murni (tanpa gambar dari luar).
- Latar biru malam, 4-10 bar berwarna jenuh yang memanjang/memendek mengikuti data dan meluncur naik-turun saat
  bertukar peringkat. Nama di kiri, lencana bulat (bendera/ikon/inisial) di ujung bar, nilai berdetak di kanan lencana.
  Angka periode raksasa transparan di kanan bawah grafik, pita linimasa di bawahnya, sumber data kecil paling bawah.
- Drama: tanda "SALIP!" otomatis di momen salip, sorotan (bar lain meredup), latar memerah + getar saat anjlok,
  cap angka ("−56%", "NO. 2"), panah keterangan, penanda pembanding ("2× nomor dua"), kamera mendorong ke bar.
- Teks besar per kalimat VO (kata menyala mengikuti waktu ucapan), kartu penutup CTA.
- **Gambar dan animasi saja.** Suara narator, musik, dan efek bunyi dibuat TERPISAH oleh pembeli lalu digabung
  (misalnya dengan ffmpeg). Teks layar memakai waktu per kata (`words("...", [frame,...])`), jadi tinggal menyamakan
  angka frame dengan rekaman VO-mu. Momen salip dicetak oleh `race.events` sehingga bunyi "wus" mudah ditaruh tepat.
- Cerita contoh: `stories/ekonomi-asean.tsx` "Balapan Ekonomi Asia Tenggara" (32,8 dtk, data Bank Dunia 1990-2024):
  spoiler 2024 lalu putar mundur ke 1990, Vietnam paling buncit, krisis 1998, Vietnam memanjat dan menyalip, Singapura jadi nomor dua, Indonesia tetap nomor satu.
- Cerita uji: `stories/uji-jajanan.tsx` "Jajanan Favorit Kelas" (11 dtk, data ilustrasi per minggu, lencana ikon).
- Still `Sampul` 1080x1350 untuk thumbnail feed. `Pilot` = 4 detik pertama cerita contoh.

## 2. Pasang

1. Salin folder `template/` di dalam skill ini ke folder project baru.
2. Di folder itu jalankan `npm ci` (Node 20.19+ atau 22.13+). ffmpeg harus ada di PATH.
3. Cek contoh:
   `node node_modules/@remotion/cli/remotion-cli.js still src/styles/barrace/entry.tsx Contoh out/barrace/f560.png --frame=560 --gl=angle`
   Kalau terlihat enam bar berwarna dengan bendera bulat, tahun "2021" besar, dan tanda "SALIP!", pemasangan beres.

## 3. Membuat cerita baru

1. **Data dulu.** Kumpulkan angka per periode (tahun/bulan/minggu) untuk 4-10 peserta.
   - Data asli: ambil dari sumber resmi (Bank Dunia, BPS, PBB, laporan resmi) dan cek angka kunci yang akan diucapkan
     ke sumber KEDUA. Kalau dua sumber tidak sepakat soal satu klaim (mis. siapa nomor satu di tahun X), jangan
     ucapkan klaim itu; biarkan grafik bicara atau pakai kalimat kualitatif. Tulis sumber dengan `<Source>`.
   - Data contoh/karangan: WAJIB diberi label jelas di layar ("Data ilustrasi"), tanpa nama merek asli.
   - Simpan sebagai `stories/data-<nama>.ts` (pola: `stories/data-pdb-asean.ts`): `{ start, series: [{ id, name, color, values }] }`.
     `values[i]` = nilai periode `start + i`; `null` = belum ada data. Warna: ambil berurutan dari `PALETTE`.
2. **Cari dramanya** sebelum menulis: siapa yang paling buncit lalu naik, siapa anjlok, salip paling mengejutkan,
   siapa juara akhir. Jalankan race lalu cetak `race.events` (frame + siapa menyalip siapa) untuk menemukan momen.
3. **Tulis cerita 4-8 beat** (kalimat VO per beat, perkiraan detik, momen grafik yang terlihat) dan **minta persetujuan
   pengguna** sebelum membuat. Pola yang terbukti:
   - Hook di 2 detik pertama, GRAFIK PENUH terbaca sejak frame 0 (jangan zoom ke bar kecil tanpa konteks; panel penonton
     menilainya lemah). Pola terbaik: SPOILER hasil akhir 0,5 dtk ("Sekarang, 2024: X di sini.") lalu `<Rewind>` putar
     mundur ke periode awal (KEYS mulai dari periode akhir, mis. [-16, 2024], [2, 2024], [32, 1990]) sambil VO
     "Tahun 1990, X paling buncit...". Lihat `LEAD` di `stories/ekonomi-asean.tsx`.
   - Tahun yang tenang dilewati cepat (± 1 dtk untuk 6-7 tahun); momen besar pertama paling lambat di detik 4-5.
   - Satu momen = satu tanda. Kalau data bolak-balik (duel), lewati bolak-baliknya dengan cepat saat sorotan di peserta
     lain, lalu lambatkan hanya di salip terakhir dan beri satu cap.
   - Rehook tiap 3-4 detik: salip, anjlok, cap angka, ganti sorotan, kamera dorong/mundur.
   - Twist: peserta yang tidak disangka (paling kecil/kota kecil/pendatang) naik ke atas. Payoff: juara + pembanding.
4. Salin `stories/uji-jajanan.tsx` (pendek, paling sederhana) atau `stories/ekonomi-asean.tsx` (panjang, lengkap)
   menjadi `stories/<nama>.tsx`. Pakai komponen dari `kit/` saja.
5. **Waktu (`KEYS`)**: daftar `[frame, periode]`. Antara dua kunci periode berjalan rata. Kunci rapat = gerak lambat
   (taruh di momen salip/anjlok supaya penonton sempat melihat), kunci renggang = tahun-tahun yang dilewati cepat.
   Cocokkan frame momen salip dengan kata VO yang menyebutnya (lihat `race.events` setelah mengubah KEYS).
6. **Grafik**: `<RaceChart race f badges focus alarm format unit />` di dalam `<g transform={camTo(cam)}>`, dibungkus
   clipPath area grafik (y 580-1315) supaya saat kamera mendorong, grafik tidak menutupi judul dan teks VO.
   Tata letak bawaan `LAYOUT` = 6 baris; untuk 4-5 peserta perbesar `rowH`/`barH`, untuk 8-10 kecilkan (`rowH` 76).
7. **Lencana**: negara = `<Flag code="IDN" />` (tersedia IDN THA SGP PHL MYS VNM JPN IND CHN USA; negara lain:
   tiru pola dengan `<Stripes rows={[[warna, bobot], ...]} />` + bentuk dasar). Benda = `<Icon kind="bowl" />`
   (bowl cup skewer slice cone ball book phone heart note). Merek/orang fiktif = `<Initials text="AB" />`.
   Lencana ikon perlu `badgeBg` (warna latar lingkaran).
8. **Drama** (semua dari `kit/fx.tsx`, posisi dari `barGeometry(race, f)` supaya menempel ke bar yang bergerak):
   - `focus={{ ID: 0..1 }}` sorot satu peserta; `alarm={{ ID: 0..1 }}` + `RaceStage tint` + `shake()` + `Flash` untuk anjlok.
   - `OvertakeTag` di `race.events` yang dipilih (jangan semua: hanya yang diceritakan).
   - `Ring` (cincin), `Callout` (panah + teks), `Stamp` (cap angka, `life` = lama tampil), `Marker` (garis pembanding),
     `Rewind` (tanda putar mundur untuk hook spoiler).
   - Kamera: `camMix(CAM_REST, { q: titikGrafik, s: titikLayar, zoom }, ramp(...))`, zoom 1,1-1,3 untuk dorong,
     1,8-2,1 hanya untuk hook. Ikuti bar dengan `q.y = geo[ID].cy`. Jaga kolom nama tetap masuk layar (q.x sekitar 470-500).
9. **Waktu**: `<BigPeriod period={race.period(f)} />` (label custom: `label={(n) => \`MINGGU ${n}\`}` + `size` 120-150),
   `<Ticker ... marks={[{ at, text, color }]} />` untuk peristiwa.
10. **Teks**: `<Header>` (judul + satuan + merek TypeMotion), `<Caption f from to lines={[words(...)]} />` maks 3 baris
    x ~24 huruf (size 68), satu Caption per layar, kata kunci di argumen `hi`. `<Source>` wajib. `<CtaCard>` minimal 105 frame.
11. Daftarkan di `entry.tsx`, render still di 6 frame (termasuk tiap momen salip), periksa, baru render penuh.

## 4. Aturan yang paling sering dilanggar (periksa tiap still)

- Angka di layar dan di VO harus sama dengan data. Nilai yang ditampilkan = interpolasi antartahun; jangan mengucapkan
  angka tahun tertentu saat grafik sedang di tahun lain (mis. "50 kali lipat" adalah 1990→2024: tulis "sejak 1990").
- Sumber data selalu tampil kecil. Data karangan selalu berlabel "Data ilustrasi".
- Teks bertumpuk saat dua bar bersilangan: wajar sekejap, tetapi jangan berhenti (KEYS lambat) tepat di titik silang.
  Gerak lambat sebaiknya SEBELUM dan SESUDAH silang, bukan di tengahnya.
- Kamera dorong memotong kolom nama atau nilai pemimpin: cek tiap zoom > 1,15. Cap/panah/tanda tidak boleh keluar layar.
- Posisi aman efek saat kamera mendorong: `OvertakeTag` di `x={Math.min(geo[id].valueX + 60, 800)}`, `Stamp` di tengah bar
  (`x={(LAYOUT.x0 + geo[id].x1) / 2}`, `y={geo[id].cy}`), `Callout` teksnya di tengah grafik (tx 450-650). Nilai di ujung bar pemimpin
  sudah di x 800-1000, jadi apa pun yang ditaruh "di kanan nilai" akan keluar layar.
- Satu teks besar per layar, di y 300-1450. Teks VO tidak boleh masuk area grafik (clipPath grafik mulai y 580).
- Hook terlihat di frame 0: grafik penuh, Caption pertama sudah tampil di frame 0, ada gerak (cincin, putar mundur).
- Cap (`Stamp`) dan sorotan harus berakhir: beri `life` dan turunkan `focus` sebelum beat berikutnya.
- Semua gerak dari nomor frame (`ramp`, `race.*`, `Math.sin(f*...)`), tanpa `Math.random()`.
- Merek/tokoh fiktif kecuali data resmi (negara, kota, lembaga).

Cara periksa: render 6-10 still dengan `--scale=0.5`, gabungkan jadi satu lembar kontak, lihat juga seukuran layar HP.

## 5. Perintah render

```
node node_modules/@remotion/cli/remotion-cli.js still src/styles/barrace/entry.tsx Contoh out/barrace/f560.png --frame=560 --gl=angle --scale=0.5
node scripts/render.mjs Contoh out/barrace/contoh.mp4 --entry=src/styles/barrace/entry.tsx --concurrency=2
node node_modules/@remotion/cli/remotion-cli.js still src/styles/barrace/entry.tsx Sampul out/barrace/sampul.png --gl=angle
```

Jalankan `node` langsung (bukan `npx`). Pilot cepat: tambahkan `--frames=0-120` pada render.
Lembar kontak: `ffmpeg -i video.mp4 -vf "fps=2,scale=180:320,tile=12x6" -frames:v 1 kontak.jpg`.
Gabung suara buatanmu: `ffmpeg -i video.mp4 -i suara.wav -c:v copy -c:a aac -shortest jadi.mp4`.
Render ringan (SVG tanpa filter berat): video 35 detik dengan concurrency 1 kira-kira 8-15 menit.

## 6. Rujukan

Palet, tipografi, aturan bentuk, gerak, larangan, jenis cerita yang cocok, dan peta file ada di `references/STYLE.md`.
