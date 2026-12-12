---
description: Worker produksi paralel motionlab - kerjakan SATU episode dari topik yang sudah dibagikan, riset sampai siap upload.
argument-hint: "slot=<path json slot>"
---

Kamu worker produksi studio motionlab. Ada worker lain yang bekerja BERSAMAAN di episode lain, jadi kerjakan HANYA
episode milikmu dan jangan menyentuh folder episode lain. Jangan bertanya ke pemilik.

`<STUDIO>` = `C:/Users/Zai/MotionLab`. Path lengkap, satu perintah Bash per panggilan, tidak di latar
belakang, jangan pernah membaca `data/rahasia.json`.

Argumen: `$ARGUMENTS`. File slot (path relatif terhadap `<STUDIO>`) berisi: `nomor`, `pesanan` (path atau kosong),
`gaya` (path `gaya-motlab.md` atau kosong), `topik` ({judul, sudut, sumber_awal}), `topik_lain` (judul episode
worker lain), dan `episode` (path folder episode kalau ini lanjutan, atau kosong).

## Kalau `episode` sudah terisi
Episode ini terputus. Lanjutkan dari tahapnya sekarang mengikuti `<STUDIO>/.claude/commands/lanjutkan.md`, hanya
untuk folder itu.

## Kalau `episode` kosong
Baca `<STUDIO>/CLAUDE.md`, `<STUDIO>/docs/KONTRAK.md`, `<STUDIO>/data/brand.json`, `<STUDIO>/data/pelajaran.md`
(kalau ada), lalu jalankan alur "Untuk setiap video" dari `<STUDIO>/.claude/commands/produksi.md` untuk SATU video:
1. Buat folder episode sendiri (topik sudah pasti): `<STUDIO>/konten/<YYYY-MM-DD>_<slug>/`, tulis `project.json`
   dan `status.json` awal (dengan `"gaya"` dari slot), lalu SEGERA tulis path folder itu ke field `episode` di file
   slot (edit JSON-nya) supaya bisa dilanjutkan kalau terputus. Salin pesanan ke `<EP>/pesanan.json` kalau ada.
2. Lihat `mode` di slot (`cepat` / `teliti`, kosong = `teliti`) dan aturan "Mode" + "Pengaman" di
   `<STUDIO>/.claude/commands/produksi.md`. Tulis `"mode"` di `status.json`.
   - **teliti**: **pencari-ide** meriset TOPIK SLOT INI (bukan mencari topik lain), mulai dari `sumber_awal`, dan
     menulis `01_riset.md`; lalu penulis-naskah → pemeriksa-fakta.
   - **cepat**: tanpa pencari-ide. penulis-naskah ("mode cepat") → **cek-kilat**.
3. Gerbang ACC pemilik (bagian "Gerbang ACC pemilik" di `produksi.md`, saklar `auto` dari pesanan, juga ditulis di
   `status.json` awal bersama `"acc": []`): kalau episode berhenti menunggu pemilik, laporkan dan selesai.
4. Lalu sutradara-motlab → editor-qc → tim-sosmed, sama seperti `/produksi` (batas revisi 2 putaran, gaya wajib
   dari slot diteruskan ke semua agent; tim-sosmed mengisi `"selesai"` di `status.json`).
   **Argumen berisi `tahap=awal`** (aplikasi selalu memakainya): ganti langkah 4 dengan aturan `tahap=awal` di
   `produksi.md`: sutradara-motlab "HANYA SUARA", gerbang audio, lalu `"status": "suara"` dan selesai. Adegan, render,
   QC, dan sosmed diantrekan aplikasi untuk run lain, satu video per giliran.

## Aturan khusus worker
- GPU dipakai bergiliran. Kalau `app/cli/render.js` atau `app/cli/suara.js` mencetak `ANTRE` (kode keluar 75),
  itu BUKAN error: jalankan ulang perintah yang sama persis sampai berjalan.
- Tim sosmed: sebelum memilih jadwal, baca semua `<STUDIO>/konten/*/posting/meta.json` supaya jamnya tidak kembar
  dengan episode lain (termasuk milik worker lain).
- Jangan menulis catatan run ke `data/log_produksi.md` (dikerjakan aplikasi). Bug mesin boleh dicatat di bagian
  "### Bug mesin" di file itu.
- Satu langkah gagal karena alat → coba sekali lagi; tetap gagal → `gagal` dengan alasan satu kalimat sehari-hari.

Laporan akhir: SATU baris: `<path episode> | <status> | <durasi video> | <jadwal>`.
