---
description: Persiapan produksi paralel motionlab - bagi N topik yang saling berbeda (plus gaya per topik) untuk para worker. Tidak memproduksi video.
argument-hint: "pesanan=<path> rencana=<path json keluaran> jumlah=<n>"
---

Kamu manajer produksi studio motionlab. Beberapa worker akan memproduksi video BERSAMAAN, masing-masing satu
episode. Tugasmu HANYA menyiapkan pembagian topik supaya mereka tidak bentrok. Jangan membuat folder episode dan
jangan memproduksi video. Jangan bertanya ke pemilik. Kerjakan cepat (target < 5 menit).

`<STUDIO>` = `C:/Users/Zai/MotionLab`. Path lengkap, satu perintah Bash per panggilan, jangan pernah
membaca `data/rahasia.json`.

Argumen: `$ARGUMENTS` (path `pesanan` dan `rencana` relatif terhadap `<STUDIO>`).

1. Baca `<STUDIO>/CLAUDE.md`, `<STUDIO>/data/brand.json`, `<STUDIO>/data/pelajaran.md` (kalau ada), file pesanan,
   dan judul semua episode yang sudah ada (`<STUDIO>/konten/*/status.json` field `judul`).
2. **Topik**: tentukan tepat `jumlah` topik yang SALING BERBEDA (beda benda atau beda pertanyaan, bukan sekadar
   beda judul) dan tidak mirip judul yang sudah ada.
   - Pesanan punya `topik_persis` → pakai itu dulu, berurutan.
   - Sisanya: ikuti kriteria `<STUDIO>/.claude/agents/pencari-ide.md` (cocok dengan `tema` pesanan dan pilar brand;
     brand kosong → topik umum yang bikin penasaran). Cukup 1-3 pencarian singkat per topik untuk memastikan ada
     sumber yang bisa dibuka; riset mendalam dikerjakan worker.
   - **Pesanan `mode` = `cepat`**: JANGAN mencari di internet sama sekali; pilih topik dari pengetahuanmu,
     `sumber_awal` = []. Tandai setiap topik `"mode": "cepat"`, kecuali topik kesehatan/obat, bencana/keselamatan,
     keuangan, hukum, atau keselamatan anak → `"mode": "teliti"` (pengaman).
3. **Gaya per topik**: pesanan `gaya` berisi nama folder → semua topik memakai `referensi/<gaya>/gaya-motlab.md`.
   `gaya` = `otomatis` atau kosong → pilih untuk SETIAP topik gaya yang paling cocok dari `<STUDIO>/referensi/*/info.json`
   (baca `ringkas` dan `cocok_untuk`), atau kosong kalau tidak ada yang cocok. Usahakan gaya yang mudah dibuat di
   kanvas 2D (Gaya 1, 2, 6, 7, 9, 10, 13) kecuali topiknya jelas butuh gaya lain.
4. Tulis file `rencana` (JSON UTF-8, valid):
```
{"topik": [{"judul": "...", "sudut": "...", "gaya": "referensi/<nama>/gaya-motlab.md atau kosong",
            "mode": "cepat atau teliti", "sumber_awal": ["https://...", "..."]}]}
```
   Panjang `topik` harus tepat `jumlah`. Laporkan satu baris per topik (judul + gaya).
