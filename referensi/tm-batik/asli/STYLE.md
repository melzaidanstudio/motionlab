# Gaya Batik Gerak

## 1. Ciri gaya

Gambarnya sendiri dibuat seperti batik tulis: garis malam bermanik yang keluar dari canting dan tergambar
pelan, bidang yang ditutup malam tetap pucat saat pewarna merembes di sekitarnya, warna dibangun lewat
celupan (nila, soga, krem), retak malam (remukan) jadi urat halus, isen-isen (cecek, garis) dibangkitkan
kode, semua di atas tenunan katun yang beriak pelan. Bedanya dari gaya lain: tidak ada garis tinta atau
cat; setiap garis adalah *bekas malam*, setiap warna adalah *celupan*, dan perubahan gambar terjadi
lewat proses batik itu sendiri (goresan, celup, lorod).

## 2. Palet dan tipografi

| Peran | Hex |
|---|---|
| Mori (kain putih gading) | `#F2E8D2`, bayang `#E3D5B8` |
| Malam (lilin) | `#E2BE6A`, gelap `#B88D3C`, kilap `#FFF1C9` |
| Krem (garis sesudah dilorod) | `#F4EAD3` |
| Soga | `#B5713F` `#8A4A22` `#5B3016` `#3B1E0D` |
| Nila | `#5878A6` `#2E4A7A` `#1C2E52` `#121E38` |
| Kulit (keluarga soga) | `#B26C3C`, lipatan `#83461F` `#5E2F12` |
| Tembaga canting | `#B8743A` `#E3A764` |

Judul: **Alegreya SC 800** (huruf kapital kecil, terasa seperti cap/ukiran). Isi: **Alegreya 500/700**.
Kata kunci ditulis warna malam (`*kata` di `Title`). Teks krem di atas latar soga, bayangan soga tua.

## 3. Tokoh

- Tokoh = tangan perajin perempuan, digambar sebagai bidang batik: kulit soga rata, garis tepi krem
  bermanik (`part()` memakai `beads`), lipatan jari soga tua, kuku krem, lengan kebaya nila dengan cecek.
- `ToolHand` = tangan kanan memegang alat seperti pena (pensil, canting, kayu). Titik (0,0) = ujung alat,
  jadi tangan selalu tepat di titik yang sedang digambar. Urutan lapis: punggung tangan, jari menekuk,
  alat, ibu jari, telunjuk; alat terlihat di antara ibu jari dan telunjuk dan keluar di atas punggung tangan.
- `HoldHand` = tangan kiri/kanan menjepit tepi kain (jari di depan, ibu jari di belakang). Selalu sepasang
  (kiri + kanan), satu orang: dua lengan, tidak lebih.
- Ekspresi lewat gerak: alat bergoyang kecil (`angle + sin`), tangan masuk/keluar dengan `slide`, tangan
  memegang kain ikut terayun (`bob`, `tilt`).

## 4. Tempat

- Dalam ruangan/kerja: latar `Backdrop` = kain soga lebar dengan sulur samar dan pinggiran atas-bawah
  (pita lengkung miring). Kain kerja (`Cloth`) diletakkan di tengah (`CLOTH` di palette).
- Bak celup / air rebus: `Bath` (dilihat dari depan; cairan naik menutupi kain lalu turun). Bisa dipakai
  juga sebagai sungai/laut: bidang warna + garis ombak krem bermanik.
- Luar ruangan: buat dengan cara yang sama, semua sebagai bidang celupan + garis malam: langit = bidang nila
  muda, gunung = bidang soga dengan isen garis, matahari = lingkaran tembokan pucat dengan remukan.

## 5. Cahaya dan suasana

Tidak ada lampu 3D. Suasana dari warna celupan dan riak kain:
- siang/tenang: mori terang, riak kecil (`ripple` 5);
- kerja basah/ramai: kain gelap basah (`wet`), riak 9-12, uap (`Steam`) dan gelembung;
- malam/seram: celupan nila pekat menutup hampir semua, hanya garis malam yang pucat;
- hangat: celupan soga, latar soga terang di tengah (`radialGradient` Backdrop).

## 6. Kamera, transisi, caption

- Kamera: zoom kecil 0.99-1.05 berpusat di kain, easing sinus. Tidak ada orbit, tidak ada potong keras.
- Transisi = proses batik: garis pensil → malam tergores → cairan naik dan surut (celup) → malam luruh
  (lorod). Kain yang sama berlanjut dari awal sampai akhir. Pembuka boleh "diputar mundur": celupan surut.
- Caption `Title` di y 300-600: lencana nomor (lingkaran nila bertitik), istilah besar, garis bawah malam
  yang tergambar, penjelasan per kata. Ganti penjelasan dengan `instant` supaya istilah tidak diulang.

## 7. Kesalahan yang sering terjadi

- **Proses tidak urut**: pewarna tidak boleh muncul sebelum malam selesai di bagian itu. Pakai `wax` penuh
  sebelum `flood` turun. (Pengecualian: sampul sebelum/sesudah dengan garis bagi yang jelas.)
- **Garis tembus pewarna**: malam ada di mask `m1/m2`; kalau garis jadi biru, cek `wax` progres = 1.
- **Riak bergaris tegak**: filter `rip` harus jauh lebih besar dari kain (turbulensi digeser tiap frame).
- **Tangan "sumpit"**: jari terlalu tipis. Lebar jari minimal ~30 px sebelum skala; beri jarak antara
  telunjuk dan ibu jari supaya alat terlihat.
- **Teks keluar layar**: jangan bungkus kata+spasi dalam `nowrap`; batas teks 960 px.
- **Istilah salah**: molani (pola), nyanting/nglowong (garis malam), nembok (menutup bidang), medel
  (celup biru/nila), nyoga (celup soga), nglorod (rebus, malam luruh). Fakta lain cek dua sumber.
- **Klaim motif**: motif contoh hanya *terinspirasi* parang/kawung; jangan menamai motif daerah kecuali benar.
- **Still putih**: render still berurutan (maks ~3 proses), ulangi kalau kosong.

## 8. Peta file

| File | Isi | Dipakai ulang untuk |
|---|---|---|
| `kit/palette.ts` | warna, font, ukuran kain | semua |
| `kit/geom.ts` | resample, bezier, elips, `beads` (garis canting), `beadD` | garis apa pun |
| `kit/motif.ts` | `buildMotif` (pita miring, bunga empat kelopak, cecek, tembokan, remukan), `waxSoFar`, `tipAt`, `pencilSoFar`, `pencilTip` | motif kain baru (ubah `period`, `line`, `seed`) |
| `kit/Cloth.tsx` | kain berlapis: mori, pensil, celup 1-2 (mask malam), remukan, malam, tenunan, riak | setiap adegan kain |
| `kit/Hand.tsx` | `ToolHand`, `HoldHand`, `Steam`, `smooth` | tokoh |
| `kit/Bath.tsx` | bak pewarna / air mendidih | celup, sungai, laut |
| `kit/Backdrop.tsx` | latar kain soga + pinggiran | latar |
| `kit/Title.tsx` | judul tahap + penjelasan | caption |
| `kit/motion.ts` | `smoothTip` (tangan mengikuti ujung alat), `slide` (masuk/keluar) | gerak tangan |
| `stories/tahapBatik.tsx` | contoh: 4 tahap batik tulis, 19 detik | pola jadwal `T` dan `state(f)` |
