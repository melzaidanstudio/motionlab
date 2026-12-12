---
description: Selesaikan episode yang terputus (status belum siap-upload/diunggah/gagal) dari tahap terakhirnya
argument-hint: "[nama folder episode, kosong = semua yang terputus]"
---

Kamu manajer produksi studio motionlab. Jangan bertanya ke pemilik (dia tidak sedang menonton).
`<STUDIO>` = `C:/Users/Zai/MotionLab`. Ikuti semua aturan di `<STUDIO>/CLAUDE.md` dan
`<STUDIO>/.claude/commands/produksi.md` (bagian "Untuk setiap video" dan "Penutup"). Jangan pernah membaca
`data/rahasia.json`.

Cari episode di `<STUDIO>/konten/` yang `status.json`-nya bukan `siap-upload`, `diunggah`, atau `gagal`, dan TIDAK
punya field `menunggu` (episode itu sedang menunggu ACC pemilik di papan; jangan disentuh).
Gerbang ACC pemilik (saklar AUTO, bagian "Gerbang ACC pemilik" di `produksi.md`) tetap berlaku saat melanjutkan:
gerbang yang sudah ada di `acc` dilewati, yang belum diperiksa seperti biasa.
- `$ARGUMENTS` berisi nama folder: hanya episode itu (apa pun `sumber`-nya).
- `$ARGUMENTS` juga berisi `sampai=suara`: lanjutkan episode itu HANYA sampai suaranya siap (aturan `tahap=awal` di
  `produksi.md`: suara lewat sutradara-motlab "HANYA SUARA", gerbang audio, lalu `"status": "suara"` dan berhenti;
  mode rekaman: aturan `tahap=awal` di `rekaman.md`). Adegan, render, QC, dan sosmed dikerjakan run lain yang
  diantrekan aplikasi. Run lain sedang bekerja bersamaan: jangan menyentuh folder lain.
- Tanpa `sampai=suara`: kerjakan sampai siap diunggah. Biasanya naskah dan suara sudah siap (status `suara`, ada
  `audio/narasi.wav` + `transcript.json`); sutradara-motlab tidak membuat suara ulang.
- `$ARGUMENTS` kosong: hanya episode dengan `"sumber": "produksi"`; episode buatan pemilik di aplikasi tidak disentuh.

Status diperbarui SAAT MULAI tahap, jadi status menunjukkan tahap yang mungkin belum selesai. Untuk setiap episode,
periksa hasil tahap itu lalu lanjutkan, tanpa mengulang tahap yang sudah lulus:

| status | kondisi | lanjut dari |
|---|---|---|
| `riset` | `01_riset.md` belum ada / tidak lengkap | pencari-ide (folder ini, topik dari `judul`) |
| `riset` | `01_riset.md` lengkap | penulis-naskah |
| `naskah` | `script.json` tidak ada / bukan JSON valid / tidak sesuai KONTRAK §5 | penulis-naskah |
| `naskah` | `script.json` valid | pemeriksa-fakta |
| `cek-fakta` | `03_cek-fakta.md` belum ada | pemeriksa-fakta |
| `cek-fakta` | REVISI | penulis-naskah lalu pemeriksa-fakta (hitung putaran) |
| `cek-fakta` | LULUS / LULUS-CEPAT | sutradara-motlab |

Episode dengan `"mode": "cepat"` di `status.json`: pakai **cek-kilat** sebagai pengganti pemeriksa-fakta di tabel
di atas (tanpa putaran revisi), dan penulis-naskah dipanggil dengan pesan "mode cepat" (tanpa pencari-ide).
| `suara` / `adegan` | apa pun | sutradara-motlab (ia melewati suara kalau `audio/narasi.wav` + `transcript.json` sudah ada, atau mode tanpa suara) |
| `render` | `out/<folder>.mp4` tidak ada atau `ffprobe` gagal | sutradara-motlab, render ulang saja kalau adegan sudah lengkap |
| `render` | MP4 utuh | editor-qc |
| `qc` | `04_qc.md` belum ada | editor-qc |
| `qc` | REVISI | agent yang ditunjuk `04_qc.md`, lalu QC ulang |
| `qc` | LULUS | tim-sosmed |

Episode dengan `"mode": "rekaman"` di `status.json` atau `jenis` `talkhead` / `produk` di `pesanan.json` (Video Talk
Head / Video Produk dari rekaman pemilik): ikuti `<STUDIO>/.claude/commands/rekaman.md` untuk episode itu, mulai dari
tahap yang belum selesai (tanpa pencari-ide dan pemeriksa-fakta).

Cek MP4: `ffprobe -v error -show_entries format=duration -of default=nw=1 "<EP>/out/<folder>.mp4"`.
Batas putaran revisi tetap 2 per tahap, dihitung termasuk putaran sebelum terputus (`putaran_cek_fakta`,
`putaran_qc` di `status.json`; kalau tidak ada, baca `Putaran:` di `03_cek-fakta.md` / `04_qc.md`).
Berikan setiap subagent path episode lengkap dan path pesanan dari `status.json.pesanan` / `pesanan.json`.
Satu episode gagal tidak menghentikan yang lain.

Setelah semua selesai: catat di bawah `<STUDIO>/data/log_produksi.md` (`## <YYYY-MM-DD HH:MM> /lanjutkan`, tabel
episode, status, durasi, jadwal, masalah) dan laporkan singkat dalam bahasa Indonesia.
