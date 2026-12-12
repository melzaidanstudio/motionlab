# Gaya: Balapan Grafik

## 1. Ciri gaya

Grafik batang mendatar yang berpacu sepanjang waktu. Tiap peserta satu bar berwarna jenuh; panjang bar mengikuti nilai,
posisi bar mengikuti peringkat. Saat peringkat berubah bar MELUNCUR melewati bar lain (tidak melompat), angka nilai
berdetak, garis sumbu ikut melebar/menyempit, dan angka periode raksasa di kanan bawah berganti dengan denyut kecil.
Penonton mengenali genre ini dari tiga hal: bar yang saling salip, tahun besar yang berjalan, dan lencana di ujung bar.

Versi TypeMotion menambah lapisan cerita: narasi besar per kata di atas grafik, sorotan satu peserta (yang lain meredup),
kamera yang mendorong ke momen penting, tanda "SALIP!", cap angka, latar memerah saat anjlok, dan pita linimasa
dengan penanda peristiwa. Tampilan gelap premium, bukan grafik kantor.

Inti teknis: `kit/race.ts` (`makeRace`) mengubah data + kunci waktu menjadi fungsi murni dari frame: periode pecahan
(dihaluskan), nilai interpolasi, peringkat pecahan (rata-rata segitiga dari urutan di sekitar frame, jadi bar meluncur
± 0,6 dtk), dan daftar momen salip.

## 2. Palet dan tipografi

| Nama | Hex | Dipakai untuk |
|---|---|---|
| latar tepi / tengah | `#060A15` / `#0F1834` | gradasi radial yang bergeser pelan |
| teks utama | `#F3F5FF` | nama, nilai, kalimat VO |
| teks kedua / kecil | `#A9B3D8` / `#6C77A3` | subjudul, satuan, sumber, label linimasa |
| garis sumbu | `rgba(150,170,255,0.13)` | garis tegak dan angka sumbu |
| sorotan | `#FFD23F` | kata kunci, cincin, "SALIP!", kepala linimasa, CTA |
| krisis | `#FF4D5E` | anjlok, cap minus, latar memerah `#5A0F1E` |
| naik | `#38E08C` | panah pertumbuhan, penanda pembanding |
| peserta (urut) | `#FF4B55 #8C73FF #FF5FA2 #4FA9FF #22C3A6 #FFC93C #FF8A3D #9BE15D #5CE1E6 #C084FC` | satu warna per peserta |

- **Inter Tight** 800-900 untuk nama, judul, kalimat VO (68 px, garis gelap 12 px di belakang huruf), tanda dan cap.
- **Barlow Condensed** 700-800 untuk semua angka: nilai (48 px), sumbu (28 px), periode raksasa (230 px, opasitas 0,17),
  linimasa (30 px). Sempit supaya "1.396" muat di ujung bar.
- Angka gaya Indonesia: titik ribuan, koma desimal (`kit/format.ts`). Satuan kecil di subjudul, bukan di tiap bar.

## 3. Bentuk

- Bar: persegi panjang sudut 12 px, kilau gradasi atas-bawah, cahaya kabur warna sendiri saat disorot.
- Lencana: lingkaran (r 37) dengan cincin putih 3,5 px, bayangan gelap, kilau kaca. Isi bendera disederhanakan
  (garis + 1-2 lambang), ikon dari 2-3 bentuk rata tanpa garis luar, atau inisial tebal.
- Tanda/cap: pil warna penuh dengan teks gelap, miring 4-6 derajat. Panah keterangan melengkung dengan kepala segitiga.
- Tidak ada tokoh. "Tokoh"-nya adalah bar; drama datang dari gerak, warna, dan kamera.

## 4. Gerak dan kamera

- Selalu ada yang bergerak: periode berjalan, nilai berdetak, latar bergeser, cincin berdenyut.
- Kecepatan waktu diatur `KEYS`: cepat di tahun yang tenang (± 5 tahun/detik), lambat (0,2-0,5 tahun/detik) menjelang
  dan sesudah momen penting. Periode dihaluskan ± 6 frame, peringkat ± 9 frame.
- Kamera hanya menggeser/memperbesar area grafik (dipotong clipPath), tidak menyentuh judul, VO, linimasa.
  Hook tanpa zoom (grafik penuh, spoiler + putar mundur); dorong 1,1-1,3 ke beat drama; getar 12-16 px hanya untuk anjlok.
- Masuk/keluar teks: naik 18 px + memudar 5-6 frame. Cap: menghantam dari skala 2,4 ke 1 dalam 8 frame.

## 5. Tekstur

Pola titik halus di latar, vinyet tepi, butir film sangat tipis (5%). Tidak ada tekstur kertas atau goresan tangan.

## 6. Larangan

- Data karangan tanpa label "Data ilustrasi"; data asli tanpa sumber di layar.
- Mengucapkan angka/klaim yang tidak sesuai frame grafik, atau klaim yang dua sumber tidak sepakati.
- Lebih dari satu kalimat besar di layar; teks besar di luar y 300-1450.
- Berhenti (KEYS lambat) tepat saat dua bar bertumpuk; tanda "SALIP!" untuk setiap salip kecil (pilih yang diceritakan).
- Warna peserta yang mirip satu sama lain; mengganti warna peserta di tengah video.
- Emoji, logo merek asli, Math.random.

## 7. Cocok / kurang cocok (jujur)

Cocok:
- Perbandingan negara/provinsi/kota sepanjang waktu (ekonomi, penduduk, produksi, ekspor), dengan data resmi.
- Peringkat merek/aplikasi/klub/atlet, statistik olahraga, hasil survei atau penjualan per minggu/bulan.
- Konten edukasi "dulu vs sekarang" dan kuis "tebak siapa nomor satu".

Kurang cocok:
- Data dengan satu titik waktu (pakai grafik biasa/infografis), atau peserta lebih dari ~10 (layar vertikal sesak).
- Cerita bertokoh, emosi, dongeng: tidak ada tokoh dan ekspresi.
- Data yang hampir tidak berubah urutannya: tidak ada salip, tidak ada drama.
- Data harian yang sangat bergejolak: bar bolak-balik bertumpuk; ratakan dulu (rata-rata mingguan/bulanan).

## 8. Peta file

| File | Isi |
|---|---|
| `kit/palette.ts` | warna, `PALETTE` peserta, huruf `SANS`/`NUM`, ukuran layar |
| `kit/race.ts` | `makeRace`, `Dataset`, `Series`, `Key`, `valueAt`, `race.events`/`eventOf` |
| `kit/chart.tsx` | `RaceChart`, `LAYOUT`, `barGeometry` (posisi bar untuk kamera/efek) |
| `kit/badges.tsx` | `Badge`, `Flag`, `Stripes`, `Icon`, `Initials`, `star` |
| `kit/period.tsx` | `BigPeriod` (periode raksasa), `Ticker` (linimasa + penanda) |
| `kit/fx.tsx` | `camTo`/`camMix`/`CAM_REST`, `shake`, `Flash`, `pulse`, `OvertakeTag`, `Ring`, `Callout`, `Stamp`, `Marker`, `Rewind` |
| `kit/text.tsx` | `Caption` + `words`, `Header`, `Brand`, `Source`, `CtaCard`, `BigNumber` |
| `kit/stage.tsx` | `RaceStage` (kanvas, latar, vinyet, butir, `tint` merah) |
| `kit/format.ts` | `angka`, `ringkas`, `persen` |
| `stories/data-pdb-asean.ts` | contoh dataset asli (Bank Dunia) |
| `stories/ekonomi-asean.tsx` | cerita contoh lengkap + `EkonomiSampul` |
| `stories/uji-jajanan.tsx` | cerita uji pendek dengan data ilustrasi dan lencana ikon |
