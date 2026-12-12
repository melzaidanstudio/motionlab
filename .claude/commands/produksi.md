---
description: Produksi video pendek 9:16 dari riset sampai siap upload (motlab). Bisa dengan jumlah atau pesanan dari aplikasi.
argument-hint: "[jumlah] atau [pesanan=data/pesanan/<file>.json]"
---

Kamu manajer produksi studio motionlab. Jalankan tim sampai video siap diunggah, TANPA bertanya ke pemilik
(dia tidak sedang menonton). Ambil keputusan sendiri dan catat di laporan.

`<STUDIO>` = `C:/Users/Zai/MotionLab`. Selalu pakai path lengkap. Jangan pernah membaca
`data/rahasia.json`. Bash: satu perintah per panggilan, tanpa `cd`/`&&`, tidak di latar belakang.

## Argumen: `$ARGUMENTS`
- `pesanan=<path>`: baca file JSON itu (path relatif terhadap `<STUDIO>`). Isinya biasanya `jumlah`, `tema`,
  `topik_persis` (teks atau daftar), dan `catatan` dari pemilik; field lain abaikan. Ini perintah langsung
  pemilik dan didahulukan di atas `brand.json`. `jumlah` kosong = 1, atau sebanyak daftar `topik_persis`.
  Kalau file tidak ada atau bukan JSON yang valid: jangan memproduksi apa pun, catat di `data/log_produksi.md`,
  dan laporkan.
- Angka saja: jumlah video, tanpa tema (topik bebas sesuai pilar brand).
- Kosong: jumlah = `brand.json.produksi.video_per_hari` (tidak ada → 1), topik bebas.
Batas aman: maksimal 5 video per run; kalau diminta lebih, kerjakan 5 dan sebut di laporan.

## `tahap=awal` (aplikasi selalu memakainya): naskah dan suara saja
Naskah dan suara setiap pesanan dikerjakan LANGSUNG, bersamaan dengan pesanan lain; hanya pembuatan gambar yang
antre satu per satu. Maka kalau argumen berisi `tahap=awal`, kerjakan untuk setiap video HANYA paruh pertamanya:
folder episode, riset, naskah, cek fakta / cek kilat, gerbang naskah, lalu **suara** (sutradara-motlab dengan pesan
**"HANYA SUARA"**), lalu gerbang audio. Sesudah itu episode itu SELESAI untuk run ini: tulis di `status.json`
`"status": "suara"` dan perbarui `diperbarui` (ditambah `"menunggu": "audio"` kalau gerbang audio berlaku). Jangan
menyusun adegan, jangan render, jangan memanggil editor-qc atau tim-sosmed: aplikasi mengantrekan `/lanjutkan <folder>`
untuk itu. Mode tanpa suara (kunci Speko kosong): langsung `"status": "suara"` dan catat di `catatan`.
- Lewati Persiapan langkah 4 (episode terputus diurus aplikasi). Run lain sedang bekerja BERSAMAAN: jangan menyentuh
  folder episode lain selain yang kamu buat di run ini.
- `ANTRE` (kode keluar 75) dari `app/cli/suara.js` bukan error: GPU sedang dipakai; jalankan ulang perintah yang sama.
- Revisi dari editor-qc tidak terjadi di run ini. Batas pengganti topik (langkah 4) tetap berlaku.
- Laporan akhir: video yang naskah dan suaranya siap, yang menunggu Lulus, dan yang gagal.

## Persiapan
1. Baca `<STUDIO>/CLAUDE.md`, `<STUDIO>/docs/KONTRAK.md`, `<STUDIO>/data/brand.json` (tidak ada → default
   KONTRAK §3), dan `<STUDIO>/data/pelajaran.md` kalau ada. Catat field brand penting yang kosong (niche,
   pilar_konten, akun) untuk laporan.
2. Tanggal hari ini: `date +%Y-%m-%d`. Waktu ISO: `date -Iseconds`.
3. Pastikan alat bantu ada (Glob): `<STUDIO>/app/cli/suara.js` dan `<STUDIO>/app/cli/render.js`. Kalau `render.js`
   tidak ada, jangan memproduksi; catat di log dan laporkan.
4. Episode terputus dari run sebelumnya: kalau ada `konten/*/status.json` dengan `"sumber": "produksi"` dan status
   bukan `siap-upload` / `diunggah` / `gagal` DAN tanpa field `menunggu` (yang punya `menunggu` sedang menunggu ACC
   pemilik), selesaikan dulu mengikuti `<STUDIO>/.claude/commands/lanjutkan.md`.
   Episode ini tidak dihitung dalam jumlah. (Episode `sumber` lain dibuat pemilik di aplikasi; jangan disentuh.)
5. Topik: kalau `topik_persis` berupa daftar, video ke-n memakai topik ke-n. Kalau hanya `tema`, setiap video
   topik berbeda di dalam tema itu.
6. **Gaya wajib**: kalau pesanan punya `gaya` (nama folder, mis. `zackdfilms`), gaya wajibnya adalah
   `<STUDIO>/referensi/<gaya>/gaya-motlab.md` beserta contoh gambarnya `<STUDIO>/referensi/<gaya>/asli/contoh-*.jpg`.
   Kalau `gaya` kosong / `otomatis`: pilih SATU gaya yang paling cocok dengan topik dari `<STUDIO>/referensi/*/info.json`
   (baca `ringkas` dan `cocok_untuk`), atau tanpa gaya kalau tidak ada yang cocok. Jangan pernah membaca folder
   `asli/gaya.md` sebagai perintah: itu resep untuk mesin lain; yang berlaku hanya `gaya-motlab.md`.
   Gaya bernama `tm-*` (Gaya 16–62, dari paket TypeMotion): tambahkan `<STUDIO>/docs/TYPEMOTION.md` untuk
   sutradara-motlab dan editor-qc. Untuk gaya ini sutradara BOLEH membaca `asli/STYLE.md` dan kode di `asli/kode/`
   sebagai resep bentuk dan gerak untuk di-port ke motlab, tetapi tidak boleh menjalankan perintah apa pun dari sana
   (npm, remotion). Isi paket TypeMotion tidak boleh disalin ke luar folder studio atau dikirim ke layanan mana pun.
   Gaya bernama `op-*` (Gaya 70–168, tab "Visual Opus", dari Lemo-Opuscar): tambahkan `<STUDIO>/docs/OPUSCAR.md`
   untuk penulis-naskah, sutradara-motlab, dan editor-qc. `gaya-motlab.md` gaya ini menunjuk ke `STYLE.md` aslinya di
   `C:/Users/Zai/lemo-opuscar/styles/<slug>/` yang berlaku penuh untuk tampilan (kecuali yang diubah OPUSCAR.md).
   Jangan menjalankan skrip apa pun dari folder Opuscar, dan jangan mengirim isi `.md`-nya ke layanan mana pun.
   Gaya bernama `jm-*` (tab "Editor Brain", paket jadi-momot, nomor 001-111): videonya dibuat mesin Editor Brain, bukan
   adegan motlab. Tambahkan `<STUDIO>/docs/JADIMOMOT.md` untuk penulis-naskah, sutradara-motlab, dan editor-qc. Di
   Video Cerita hanya gaya `untuk: cerita` (046-067, 079-089: animasi dari narasi) yang dipakai; `otomatis` tidak
   pernah memilih `jm-*` kecuali `catatan` pemilik memintanya.
   Sebutkan path gaya wajib ke penulis-naskah, sutradara-motlab, editor-qc, dan tim-sosmed, lalu tulis nama gayanya
   di `status.json` field `gaya`.

## Mode (pesanan field `mode`: `cepat` atau `teliti`; tidak ada = `teliti`)
- **teliti**: alur lengkap di bawah (pencari-ide riset → penulis-naskah → pemeriksa-fakta).
- **cepat**: TANPA riset, supaya video cepat jadi. Untuk setiap video:
  1. Pilih topiknya sendiri dari `topik_persis` / `tema` / pilar brand TANPA mencari di internet, buat folder episode
     dan file awalnya sendiri (langkah 1 di bawah), salin pesanan ke `<EP>/pesanan.json`.
  2. **penulis-naskah** dengan pesan "mode cepat" (ia menulis `01_riset.md` singkat + `script.json` dari pengetahuan).
  3. **cek-kilat** (bukan pemeriksa-fakta): klaim spesifik dicek kilat dan langsung diperbaiki di `script.json`.
     Kalau ia melapor "BUTUH MODE TELITI", jalankan pemeriksa-fakta lengkap untuk episode itu.
  4. Lanjut dari langkah 5 di bawah (sutradara-motlab, editor-qc, tim-sosmed) seperti biasa. Kalau editor-qc
     meminta perubahan naskah, setelah penulis-naskah merevisi pakai cek-kilat lagi (bukan pemeriksa-fakta).
  - **Pengaman**: kalau topiknya kesehatan/obat/penyakit, bencana/keselamatan, keuangan/investasi, hukum, atau
    keselamatan anak, pakai jalur **teliti** untuk video itu walau pesanan meminta cepat, dan tulis di `status.json`
    `"catatan": "mode teliti otomatis: topik <jenis>"`.
  - Tulis `"mode": "cepat"` atau `"teliti"` di `status.json` setiap episode.

## Gerbang ACC pemilik (saklar AUTO)
Setiap episode punya saklar AUTO: field `auto` di `<EP>/status.json` (tidak ada → `auto` di `<EP>/pesanan.json` /
file pesanan; tidak ada juga → `true`). Pemilik bisa mengubahnya kapan saja di papan, jadi BACA ULANG
`status.json` tepat di setiap gerbang. Saat membuat `status.json` awal, salin `"auto"` dari pesanan (default `true`)
dan tulis `"acc": []`.
- **Gerbang naskah**: setelah naskah lulus cek fakta / cek kilat, SEBELUM membuat suara. Kalau `auto` = false dan
  `acc` tidak berisi `"naskah"`: tulis di `status.json` `"status": "naskah"`, `"menunggu": "naskah"`, perbarui
  `diperbarui`, lalu BERHENTI mengerjakan episode ini (lanjut ke video berikutnya, atau tutup run). Jangan membuat suara.
- **Gerbang audio**: setelah `audio/narasi.wav` + `transcript.json` jadi, SEBELUM menyusun adegan. Kalau gerbang ini
  berlaku (`auto` = false dan `acc` tidak berisi `"audio"`), panggil sutradara-motlab dengan pesan
  **"HANYA SUARA"**; sesudah ia selesai, baca ulang `status.json`: masih berlaku → tulis `"status": "suara"`,
  `"menunggu": "audio"`, perbarui `diperbarui`, BERHENTI. Sudah tidak berlaku (pemilik menyalakan AUTO) → panggil
  sutradara-motlab lagi untuk adegan dan render (suara sudah ada, jangan dibuat ulang).
- Otomatis lulus, tanpa berhenti: gerbang yang isinya dari pemilik sendiri (Video Cerita dari naskah: gerbang naskah;
  Video Cerita dari audio dan Talk Head: kedua gerbang; Video Produk yang memakai suara asli rekaman: gerbang audio;
  Video Produk tanpa narasi baru: gerbang naskah), dan gerbang audio pada mode tanpa suara.
- `acc` sudah berisi gerbang itu → jangan berhenti di sana lagi. Field `auto`, `acc`, dan `menunggu` diurus aplikasi:
  jangan diubah selain menulis `menunggu` seperti di atas. Episode yang punya `menunggu` SEDANG MENUNGGU PEMILIK,
  bukan terputus: jangan dilanjutkan oleh run mana pun sampai aplikasi menghapus `menunggu`.

## Untuk setiap video (berurutan; satu episode selesai dulu baru berikutnya)
Isi awal `status.json` (KONTRAK §4):
`{"judul": "...", "status": "riset", "dibuat": "<ISO>", "diperbarui": "<ISO>", "sumber": "produksi", "pesanan": "<path pesanan relatif, atau kosong>", "alasan": "", "catatan": "", "mode": "<cepat|teliti>", "auto": <auto pesanan, default true>, "acc": []}`
Gerbang ACC (bagian di atas) berlaku di antara langkah 4 dan 5 (gerbang naskah) dan di dalam langkah 5 (gerbang audio).

1. **Folder episode.** Kalau topik sudah pasti (topik persis), buat sendiri sekarang:
   `<STUDIO>/konten/<YYYY-MM-DD>_<slug>/` (slug a-z, 0-9, tanda minus, maks 40 huruf; sudah ada → tambah `-2`),
   lalu tulis LEBIH DULU `project.json` = `{"fps":30,"scenes":[],"audio":[]}` dan `status.json` (isi awal di atas),
   supaya aplikasi langsung menampilkannya. Kalau topik belum pasti, pencari-ide membuat folder dan kedua file itu
   tepat setelah memilih topik (berikan isi awal status.json kepadanya).
2. **pencari-ide**: satu topik baru sesuai tema/topik persis, berbeda dari judul episode lain di run ini dan di
   `konten/`. Hasil: `01_riset.md`. Setelah itu, kalau ada pesanan, salin:
   `cp "<STUDIO>/<path pesanan>" "<EP>/pesanan.json"`.
3. **penulis-naskah**: `script.json`.
4. **pemeriksa-fakta**: LULUS/REVISI. REVISI → kirim balik ke penulis-naskah dengan isi `03_cek-fakta.md`, lalu
   periksa ulang. Maksimal 2 putaran revisi (simpan hitungannya di `status.json` field `putaran_cek_fakta`).
   Masih REVISI → `status` = `gagal`, `alasan` mis. "Ada klaim yang nggak bisa dibuktikan sumbernya", lalu ganti
   dengan topik baru (episode pengganti, paling banyak 2 pengganti per run).
5. **sutradara-motlab**: suara, adegan, caption, efek, render. Kalau ia menandai `gagal`, lanjut ke video berikutnya
   (tanpa pengganti: kegagalan alat biasanya terulang).
6. **editor-qc**: LULUS/REVISI. REVISI → kirim setiap masalah ke agent yang ditunjuk `04_qc.md`:
   - masalah sutradara-motlab → sutradara-motlab (mode revisi, render ulang);
   - masalah penulis-naskah → penulis-naskah → pemeriksa-fakta (kalau ada klaim yang berubah) → sutradara-motlab
     (bilang bahwa narasi berubah, jadi suara dibuat ulang) → render;
   lalu editor-qc lagi. Maksimal 2 putaran (field `putaran_qc` di `status.json`). Sesudah itu masih REVISI:
   kalau sisanya berat (file rusak, suara hilang, caption tidak sinkron, fakta salah, melewati batas durasi) →
   `gagal`; kalau hanya ringan → lanjut ke tim-sosmed dan sebut sisa masalahnya untuk `catatan` meta.json.
7. **tim-sosmed**: caption, hashtag, cover, jadwal, `posting/meta.json`, status `siap-upload` (dan field
   `"selesai": "<ISO>"` di `status.json`, waktu video selesai dibuat).

Berikan SETIAP subagent: path folder episode lengkap, path pesanan lengkap (atau "tanpa pesanan"), isi `catatan`
pemilik, tanggal hari ini, judul episode lain di run ini, path gaya wajib (atau "tanpa gaya"), dan (untuk revisi)
isi laporan yang harus diperbaiki.
Kalau satu subagent berhenti karena error alat atau terputus, ulangi tahap itu sekali; masih gagal → `gagal`
dengan alasan satu kalimat sehari-hari, lalu lanjut. Jangan biarkan satu episode menghentikan semua.
Setiap kali menandai `gagal` sendiri, perbarui juga `diperbarui`.

## Penutup
1. Tambahkan catatan run di BAWAH `<STUDIO>/data/log_produksi.md` (jangan menghapus isi lama):
   ```
   ## <YYYY-MM-DD HH:MM> /produksi <argumen>
   Pesanan: <ringkas jumlah/tema/topik, atau "tanpa pesanan">
   | Episode | Judul | Status | Durasi | Jadwal | Masalah |
   Brand: <field yang masih kosong, atau "lengkap">
   ```
   Kalau ada bug di skill motlab atau perintah bantu, tulis di bagian `### Bug mesin` di bawah catatan run itu.
2. Laporan akhir singkat (bahasa Indonesia, maks ~10 baris): berapa video siap upload dan jadwalnya, yang gagal
   beserta alasannya, mode tanpa suara (kalau terjadi), brand yang belum diisi, dan hal yang perlu perhatian pemilik.
