# Gaya Editor Brain (jadi-momot), `referensi/jm-NNN`

Paket berbayar **Editor Brain** milik pemilik: 111 gaya bernomor 001-111 dengan **mesinnya sendiri** (Chrome tanpa layar
+ ffmpeg), bukan adegan motlab. Di aplikasi: jendela pilih gaya → tab **Editor Brain**.

- Mesin dan kartu gaya asli: `<STUDIO>/paket/jadi-momot/editor/` (`mesin/`, `gaya/NNN.md`, `daftar-gaya.md`,
  `panduan-aset.md`). Kartu studio: `<STUDIO>/referensi/jm-NNN/` (`info.json`, `gaya-motlab.md`, thumb).
- `paket/` dan `referensi/jm-*/` ada di `.gitignore`: **isi paket tidak boleh masuk git, disalin ke luar folder studio,
  atau dikirim ke layanan mana pun.** Yang ada di git hanya penghubungnya (`app/cli/jadimomot.js`, `tools/jadimomot/`).
- Pasang / perbarui: `node "C:/Users/Zai/MotionLab/tools/jadimomot/pasang.mjs" "<jadi-momot.zip>"`, lalu (sekali, butuh
  internet) `node "C:/Users/Zai/MotionLab/tools/jadimomot/thumbs.mjs"` untuk gambar contoh gaya animasi.
- Potong orang (matte, 18 gaya yang menaruh tulisan di belakang kepala) butuh `onnxruntime-node` di
  `paket/jadi-momot/editor/alat/roto/` (dipasang pemilik/teknisi: `npm install` di folder itu; Mac Intel: `npm install onnxruntime-node@1.19.2`, versi
  yang lebih baru tidak lagi mendukung Intel). Belum ada → jalankan
  tanpa `--matte`, tulisan yang harusnya di belakang kepala jadi di depan; catat di laporan.

## Gaya mana untuk form mana (`info.json` → `untuk`)
| Nomor | Jenis | Form | Bahan | Siapkan dengan |
|---|---|---|---|---|
| 001-012 | Iklan monolog | Video Produk | rekaman orang bicara ke kamera | `siapin` |
| 013-023 | Hook 3 detik | Video Produk | sama; bisa jadi pembuka gaya 001-045 (`--hook`) | `siapin` |
| 024-034 | Monolog IG / TikTok | Video Produk | sama | `siapin` |
| 035-045 | Typography | Video Produk | sama | `siapin` |
| 046-056 | Explainer 2D | Video Cerita | narasi (`audio/narasi.wav`) | `siapin` (audio) |
| 057-067 | Animasi 3D | Video Cerita | narasi | `siapin` (audio) |
| 068-078 | Teks + lagu | Video Produk | klip/foto + baris teks + lagu | `mesin lagu.js` |
| 079-089 | Cerita animasi | Video Cerita | narasi | `siapin` (audio) |
| 090-100 | Rekam layar | Video Produk | rekaman layar (opsional suara, muka) | `mesin layar.js` |
| 101-111 | Testimoni & bukti | Video Produk | bukti asli pemilik saja | `mesin bukti.js` |

Gaya 057-067 dan 079-089 memuat three.js dari internet; semua gaya memuat huruf Google Fonts. Tanpa internet: `gagal`.

## Alur di sutradara-motlab (menggantikan adegan motlab + `app/cli/render.js`)
Semua perintah dijalankan dari mana saja dengan path lengkap; folder kerja mesin = `<EP>/jm/`.
1. **Bahan.** Video Cerita: narasi dibuat seperti biasa (`suara.js` → `audio/narasi.wav` + `transcript.json`; atau
   rekaman pemilik untuk Cerita dari audio). Video Produk: rekaman di `<EP>/footage/` (potong jeda dulu kalau `cut_fill`).
2. **Siapkan:** `node "C:/Users/Zai/MotionLab/app/cli/jadimomot.js" siapin "<EP>" <footage/x.mp4 | audio/narasi.wav> [--matte]`
   (`--matte` hanya kalau kartu gaya bilang butuh potong orang). Audio + `transcript.json` → `kata.json` diambil dari
   transkrip (ejaan naskah); rekaman → whisper yang sama dengan MotionLab. Jenis 7, 9, 10:
   `node ".../app/cli/jadimomot.js" mesin "<EP>" <lagu.js|layar.js|bukti.js> <argumen persis seperti di kartu gaya>`
   dengan folder proyek `jm` (path relatif dari `<EP>`).
3. **Naskah:** baca HANYA `paket/jadi-momot/editor/gaya/NNN.md` gaya itu, tulis `<EP>/jm/naskah-NNN.json` sesuai formatnya.
   Detik diambil dari `<EP>/jm/kata.json`. Kata salah dengar dibetulkan di naskah. `aksen`/warna: palet pesanan kalau
   pemilik memilih palet, kalau tidak warna bawaan kartu. Blok `aset` hanya dengan file yang benar-benar ada.
4. **Cek gambar diam:** `node ".../app/cli/jadimomot.js" cek "<EP>" NNN 0,2,4,6` → `<EP>/jm/cek-NNN/*.png`; LIHAT dengan
   Read. Frame pertama tidak kosong; teks tidak terpotong, tidak menumpuk, tidak menutup wajah; zona aman 9:16.
5. **Render:** `node ".../app/cli/jadimomot.js" render "<EP>" NNN [--hook 0NN]` (timeout 600000) →
   `<EP>/out/<folder>.mp4` (backsound pesanan dicampur, ukuran standar Shorts/Reels, `out/thumb.jpg`). Baris terakhir
   `SELESAI <mp4> durasi=<s>` atau `GAGAL <alasan>`; `ANTRE` (kode 75) = jalankan ulang perintah yang sama.
6. Status tetap seperti biasa (`adegan` → `render` → `qc`). `project.json` cukup berisi `{ "mesin": "editor-brain",
   "gaya": "jm-NNN" }` supaya aplikasi tahu video ini tidak bisa diubah di Studio.

## Aturan yang tetap berlaku
- Semua aturan studio (CLAUDE.md): tanpa klaim karangan, bahasa sehari-hari, 1080×1920 30 fps, `ffprobe` sebelum
  `siap-upload`. Aturan kartu: jangan bikin testimoni, chat, ulasan, rating, atau angka hasil tanpa bukti asli; gaya
  testimoni hanya menata bukti pemilik dan menyensor nama, nomor, foto profil, alamat, nomor pesanan.
- Jangan mengubah file di `paket/`. Jangan menjalankan `alat/*/pasang.js` atau `npm` (minta pemilik). Bug mesin → catat
  di `data/log_produksi.md` bagian "Bug mesin".
- editor-qc memeriksa video seperti biasa, ditambah membandingkan dengan deskripsi kartu gaya (`ringkas` di info.json).
