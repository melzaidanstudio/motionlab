# Kartu grafis sewaan (Vast.ai)

Pilihan di **Pengaturan → Kartu grafis**. Bawaannya MATI: semua pekerjaan tetap di komputer ini.

## Apa yang dikerjakan di GPU sewaan

| Pekerjaan | Di mana | Kenapa |
|---|---|---|
| whisper: waktu setiap kata (caption sinkron, `app/cli/suara.js`, Ganti suara) dan transkrip rekaman di Studio | **GPU sewaan** kalau dinyalakan | Pekerjaan GPU murni, inputnya satu file WAV kecil, hasilnya satu JSON. Mudah dikirim. |
| Render motlab (`app/cli/render.js`) | tetap di komputer ini | Butuh Chrome, motlab, seluruh folder episode, font, dan aset. Waktunya habis untuk menggambar halaman di Chrome, bukan di kartu grafis, jadi menyewa GPU tidak banyak mempercepat. |
| Suara Speko | tetap lewat internet | Sudah di server Speko. |

Kalau GPU sewaan gagal (tidak ada penawaran, mesin mati, internet putus), whisper otomatis kembali ke komputer
ini. Kalau whisper lokal juga tidak ada, pekerjaan gagal dengan pesan yang jelas.

## Cara menyambungkan

1. Daftar di <https://cloud.vast.ai> dan isi saldo (Billing). Vast.ai memakai saldo prabayar.
2. Buka **Account → Keys** (<https://cloud.vast.ai/manage-keys/>), buat **API Key**, salin.
3. Di MotionLab: **Pengaturan → Kartu grafis → Hubungkan Vast.ai**, tempel kunci, **Simpan kunci**.
   Kunci diuji ke Vast.ai dulu, lalu disimpan di `data/rahasia.json` (`VAST_API_KEY`). Saldo tampil di sana.
4. Centang **Pakai kartu grafis sewaan untuk whisper**, atur batas harga, lalu **Simpan**.
5. (Pilihan) **Uji sewa**: menyewa satu mesin, menyiapkan whisper, dan menampilkan nama GPU-nya.

Butuh `ssh`, `scp`, dan `ssh-keygen` (sudah ada di macOS dan Windows 10/11). Aplikasi membuat kunci SSH-nya
sendiri di `data/vast/id_ed25519` dan memasangnya ke mesin sewaan lewat API, jadi tidak perlu mengatur SSH di akun Vast.

## Biaya dan cara mesin dimatikan

Vast.ai menagih **per detik selama mesin ada**, termasuk saat menganggur. Mesin yang hanya di-*stop* masih ditagih
untuk penyimpanannya. Karena itu MotionLab selalu **menghancurkan** (DELETE) mesin, tidak sekadar menghentikan,
lewat tiga penjaga:

1. **Server aplikasi** memeriksa setiap menit (dan saat menyala): hancurkan kalau menganggur lebih dari
   *Hancurkan setelah menganggur* (bawaan 10 menit) atau umurnya lebih dari *Umur paling lama* (bawaan 2 jam).
2. **Penjaga di mesin sewaan itu sendiri** (`/root/ml/jaga.sh`), memakai `instance_api_key` yang hanya bisa
   mengurus mesin itu. Tetap bekerja walau laptop tertidur atau aplikasi ditutup. Kunci utama Anda tidak pernah
   dikirim ke mesin sewaan.
3. Tombol **Matikan sekarang** di Pengaturan, yang juga menghancurkan sisa mesin berlabel `motionlab` di akun Anda.
   Menghapus kunci juga menghancurkan mesin dulu.

Perkiraan: GPU kelas RTX 3090/4090 sekitar 0,15–0,40 USD per jam (harga pasar, berubah-ubah). Satu sewa untuk
beberapa episode berturut-turut biasanya hanya puluhan menit. Tetap periksa <https://cloud.vast.ai/instances/>
sesekali.

## Rincian teknis

- Penawaran dicari dengan `POST /api/v0/bundles/`: on-demand, terverifikasi, 1 GPU (RTX 3090/4090/4080,
  A5000/A4000, L4, A10), VRAM ≥ 8 GB, keandalan ≥ 0,98, driver CUDA ≥ 13, internet ≥ 200 MB/s,
  harga ≤ batas, termurah dulu. Mencoba sampai 3 penawaran.
- Sewa dengan `PUT /api/v0/asks/{id}/`: image `ghcr.io/ggml-org/whisper.cpp:main-cuda`, disk 20 GB,
  `runtype: ssh`, label `motionlab-whisper`. Skrip `onstart` mengunduh model `ggml-large-v3-turbo.bin`
  (sama dengan model lokal) lalu menandai siap.
- Tunggu `actual_status = running` (`GET /api/v0/instances/{id}/`), pasang kunci SSH
  (`POST /api/v0/instances/{id}/ssh`), tunggu model siap.
- Setiap pekerjaan: WAV 16 kHz dikirim dengan `scp`, `whisper-cli` dijalankan dengan argumen yang sama persis
  dengan lokal (`-ml 1 -sow -oj ...`), JSON diambil kembali. Hasilnya identik dengan whisper lokal.
- Mesin dipakai ulang selama masih menyala; catatannya di `data/vast/sewa.json`. Satu proses saja yang menyewa
  pada satu waktu (`data/vast/sewa.lock`), jadi worker paralel memakai mesin yang sama.
- Pengaturan di `data/settings.json` → `gpuSewa` (`pakai`, `maksHarga`, `diamMenit`, `maksJam`, juga `gpu`,
  `cudaMin`, `image`, `model`, `disk` untuk teknisi).
- Kode: `app/engines/vast.js`, dipanggil dari `transcribe()` di `app/engines/whisper.js`.

## Dokumentasi Vast.ai

- Membuat instance lewat API: <https://docs.vast.ai/api-reference/creating-instances-with-api>
- Contoh lengkap (cari → sewa → tunggu → hancurkan): <https://docs.vast.ai/api-reference/hello-world>
- Cari penawaran: <https://docs.vast.ai/api-reference/search/search-offers>
- Lihat instance: <https://docs.vast.ai/api-reference/instances/show-instance>
- Pasang kunci SSH: <https://docs.vast.ai/api-reference/instances/attach-ssh-key>
- Hancurkan instance: <https://docs.vast.ai/api-reference/instances/destroy-instance>
- Port dan jaringan: <https://docs.vast.ai/guides/instances/connect/networking>
- Image whisper.cpp: <https://github.com/ggml-org/whisper.cpp/pkgs/container/whisper.cpp>
