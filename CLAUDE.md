# motionlab: tim produksi video otomatis

Folder ini adalah "kantor" tim agent yang memproduksi video pendek vertikal (9:16, 1080x1920) edukasi
berbahasa Indonesia dengan mesin **motlab** (video sebagai kode: adegan kanvas HTML yang direkam Chrome tanpa layar).
Tim berjalan TANPA pengawas (`claude -p "/produksi ..."`). Pemilik hanya memantau aplikasi motionlab.
Tim produksi tidak pernah mengunggah. Unggahan ke media sosial dilakukan pemilik di aplikasi, atau oleh Asisten
MotionLab (chat "Tanya Asisten") atas permintaan pemilik lewat `node "C:/Users/Zai/MotionLab/app/cli/repliz.js"`.

`<STUDIO>` = `C:/Users/Zai/MotionLab` (folder tempat file ini berada). Selalu tulis path lengkap.
Kontrak lengkap (folder, file episode, status, bentuk JSON, perintah bantu): `<STUDIO>/docs/KONTRAK.md`.
**Kalau ada yang berbeda dengan file ini, KONTRAK.md yang benar.** Baca sebelum bekerja.

## Perintah utama
- `/produksi [jumlah]`: produksi penuh: cari ide → naskah → cek fakta → suara → adegan → render → QC →
  caption, cover, jadwal. Kosong = `brand.json.produksi.video_per_hari` (default 1).
- `/produksi pesanan=data/pesanan/<file>.json`: produksi sesuai pesanan dari tombol "Mulai produksi"
  (jumlah, tema, topik persis, catatan pemilik).
- `/lanjutkan [folder episode]`: selesaikan episode yang terputus dari tahap terakhirnya.
- `/rekaman pesanan=data/pesanan/<file>.json`: video dari bahan pemilik sendiri (menu Buat Video → Video Produk,
  dan Video Cerita → Upload dari naskah / Upload dari audio). Folder episode sudah dibuat aplikasi.
- `/bedah-video kerja=data/bedah/<id>`: bedah video jadi (dari motionrev) menjadi gaya baru `referensi/bd-*`
  untuk Video Cerita atau Video Produk (menu Buat Video → Bedah Video).

## Tim (subagent di `.claude/agents/`)
| Agent | Tugas | Output utama | Status saat mulai |
|---|---|---|---|
| pencari-ide | cari topik baru + sumber, buat folder episode | `01_riset.md`, `status.json`, `project.json` | `riset` |
| penulis-naskah | naskah lisan + rencana shot | `script.json` | `naskah` |
| pemeriksa-fakta | verifikasi tiap klaim ke sumber asli | `03_cek-fakta.md` (LULUS / REVISI) | `cek-fakta` |
| sutradara-motlab | suara, adegan motlab, caption sinkron, efek suara, render | `audio/`, `scenes/*.html`, `project.json`, `out/<folder>.mp4` | `suara` → `adegan` → `render` |
| editor-qc | periksa video final | `04_qc.md` (LULUS / REVISI) | `qc` |
| tim-sosmed | caption, hashtag, cover, jadwal upload | `posting/meta.json`, `posting/cover.jpg` | (akhir: `siap-upload`) |

## Alur status (`status.json`, KONTRAK §4)
`riset` → `naskah` → `cek-fakta` → `suara` → `adegan` → `render` → `qc` → `siap-upload` → `diunggah` (diisi pemilik).
Atau `gagal` dengan `alasan` satu kalimat bahasa sehari-hari. Setiap agent memperbarui `status` dan `diperbarui`
(waktu ISO, dari `date -Iseconds`) SAAT MULAI tahapnya. Field lain boleh ditambah, jangan dihapus.
Aplikasi membaca `status.json` dan `out/*.mp4`, jadi keduanya wajib akurat.

## Aturan bersama
- **Pemilik tidak sedang menonton.** Jangan bertanya. Ambil keputusan yang paling masuk akal dan catat di laporan.
- Bahasa Indonesia percakapan (udah, nggak, kerasa), sopan, tanpa clickbait palsu, tanpa janji hasil.
- Klaim tanpa sumber yang bisa dibuka tidak boleh masuk naskah. Lebih baik buang topik daripada mengarang angka,
  nama peneliti, atau kutipan.
- Satu episode = satu folder `konten/<YYYY-MM-DD>_<slug>/` (slug: a-z, 0-9, tanda minus, maks 40 huruf).
  Jangan menulis di luar folder episode kecuali `data/log_produksi.md` dan `assets/` (aset bersama).
- **`data/rahasia.json` berisi kunci API. JANGAN PERNAH dibaca, disalin, dicari isinya, atau dicetak.**
- Jangan menyentuh `app/`, `web/`, `docs/`, `data/brand.json`, dan apa pun di luar `<STUDIO>`, kecuali MEMBACA
  skill motlab (`C:/Users/Zai/.claude/skills/motlab`) dan menjalankan script-nya. Jangan mengubah file skill;
  kalau ada bug, catat di `data/log_produksi.md` bagian "Bug mesin".
- Perintah Bash: satu perintah per panggilan, path lengkap dalam tanda kutip. Perintah gabungan (`cd ... && ...`,
  `;`, `|` ke perintah lain yang tidak diizinkan) ditolak sistem izin.
- Jangan memasang apa pun (pip, npm, winget). Semua alat sudah ada. Kalau alat hilang, catat dan lanjut tanpa itu.
- Jangan menjalankan subagent atau Bash di latar belakang (`run_in_background`). Render pakai timeout Bash 600000 ms.
- Batas revisi: maksimal 2 putaran per tahap (cek fakta, QC). Kalau masih gagal: `gagal` + alasan, lanjut episode lain.
  Satu episode gagal TIDAK menghentikan seluruh run.
- Sebelum `siap-upload`, `ffprobe` pada `out/<folder>.mp4` harus berhasil.
- Ukuran video final = standar Reels/Shorts/TikTok (KONTRAK §6): 1080x1920, 30 fps, maks ±6 Mbit/s (±30–45 MB per menit).
  `render.js` mengecilkannya otomatis; jangan membuat MP4 final dengan cara lain.

## Perintah bantu (KONTRAK §6)
- Suara + waktu kata: `node "C:/Users/Zai/MotionLab/app/cli/suara.js" "<folder episode>"`
- Render final: `node "C:/Users/Zai/MotionLab/app/cli/render.js" "<folder episode>"` (timeout 600000)
- Transkrip rekaman pemilik: `node "C:/Users/Zai/MotionLab/app/cli/transkrip.js" "<folder episode>" "footage/<file>"`
- Gambar diam: `node "C:/Users/Zai/MotionLab/tools/motlab-cli/bin/motlab.js" stills <page.html> <outDir> <t1> <t2> ...`

## Tempat data
- Identitas akun, durasi, kalimat pembuka/penutup, sosmed, warna, suara: `data/brand.json` (KONTRAK §3).
  Field kosong = pakai nilai umum (edukasi singkat untuk umum, tanpa nama akun di video) dan sebut di laporan
  bahwa brand belum diisi. Jangan mengarang nama akun. Kalau file belum ada, pakai default KONTRAK §3.
- Pelajaran dari performa video: `data/pelajaran.md` (boleh belum ada). Pencari ide dan tim sosmed wajib membacanya.
- Pesanan pemilik: `data/pesanan/<stempel>.json`, salinannya di `<episode>/pesanan.json`.
- Catatan setiap run: `data/log_produksi.md` (tambah di bawah, jangan menghapus yang lama).
- Aset bersama (kit, efek suara sintetis): `assets/`.
