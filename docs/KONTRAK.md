# Kontrak motionlab (untuk tim agent dan kode aplikasi)

Dokumen ini adalah kesepakatan antara aplikasi motionlab (server Node di `app/`) dan tim agent Claude
(`.claude/`). Kalau keduanya berbeda, dokumen ini yang benar.

`<STUDIO>` = `C:\Users\Zai\MotionLab` (folder tempat file ini berada, satu tingkat di atas `docs/`).

## 1. Folder

```
<STUDIO>/
├─ CLAUDE.md                aturan bersama tim
├─ .claude/agents/*.md      anggota tim
├─ .claude/commands/        /produksi, /lanjutkan
├─ data/brand.json          identitas akun (boleh banyak yang kosong, lihat bagian 3)
├─ data/pesanan/<stempel>.json   pesanan dari tombol "Mulai produksi"
├─ data/log_produksi.md     catatan ringkas setiap run (tim menambah di bawah)
├─ data/pelajaran.md        pelajaran dari performa video (boleh belum ada)
├─ data/rahasia.json        KUNCI API. JANGAN PERNAH dibaca, disalin, atau dicetak oleh agent.
├─ konten/<YYYY-MM-DD>_<slug>/   satu episode = satu project motlab
└─ app/cli/                 perintah bantu untuk agent (bagian 6)
```

## 2. Isi satu episode

`konten/<YYYY-MM-DD>_<slug>/` (slug: huruf kecil a-z, angka, tanda minus, maks 40 huruf):

```
project.json        project motlab: {"fps": 30, "scenes": [...], "audio": [...]}
scenes/*.html       adegan motlab, kanvas 1080x1920 (9:16), kontrak halaman motlab
audio/narasi.wav    suara narasi (dibuat app/cli/suara.js)
audio/*.wav         efek suara / musik
assets/             gambar, ikon, kit aset
footage/            rekaman (jarang dipakai di produksi otomatis)
transcript.json     waktu setiap kata narasi (dibuat app/cli/suara.js), bentuk whisper:
                    {"segments":[{"text","start","end","words":[{"word","start","end"}]}], "durasi": detik,
                     "narasi":[{"id":"n1","start":0.21,"end":4.28}]}
                    Ejaan kata = PERSIS seperti di script.json (bukan hasil dengar whisper); waktunya dari whisper.
                    Urutan kata sama dengan urutan narasi. `narasi` = kapan setiap baris naskah mulai dan selesai,
                    untuk menaruh shot. Baris caption dipecah di akhir kalimat / jeda / maks 38 huruf.
transcript.srt      subtitle
status.json         status episode (bagian 4)
pesanan.json        salinan pesanan
01_riset.md         hasil pencari-ide (topik, sudut, sumber)
script.json         naskah (bagian 5)
03_cek-fakta.md     putusan pemeriksa-fakta: LULUS / REVISI
04_qc.md            putusan editor-qc: LULUS / REVISI
out/<folder>.mp4    video final (dibuat app/cli/render.js)
out/thumb.jpg       gambar mini (dibuat app/cli/render.js)
posting/meta.json   caption dll. (bagian 7)
posting/cover.jpg   sampul 1080x1920
```

Aplikasi motionlab menampilkan episode berdasarkan `status.json` dan `out/*.mp4`, jadi kedua file itu wajib akurat.

## 3. data/brand.json

```json
{
  "akun": "", "nama_brand": "", "niche": "", "target_penonton": "",
  "pilar_konten": [],
  "produksi": { "video_per_hari": 1, "durasi_target_detik": [35, 75], "batas_maks_detik": 90,
                "bahasa": "id", "kalimat_pembuka": "", "kalimat_penutup": "" },
  "sosmed": { "maks_hashtag": 5, "hashtag_tetap": [], "cta_penutup": "",
              "slot_upload_wib": { "senin-jumat": ["12:00", "19:30"], "sabtu-minggu": ["10:00", "19:00"] } },
  "visual": { "accent": "#0f766e", "highlight": "#facc15", "bg": "#f0fdfa" },
  "suara": { "voice": "Autonoe", "gaya": "ceria" }
}
```

Field yang kosong: tim memakai nilai umum yang masuk akal (konten edukasi singkat berbahasa Indonesia
untuk umum, tanpa nama akun di video) dan menulis di laporan bahwa brand belum diisi. Jangan mengarang nama akun.

## 4. status.json

```json
{ "judul": "...", "status": "riset", "dibuat": "ISO", "diperbarui": "ISO", "sumber": "produksi",
  "pesanan": "data/pesanan/<file>.json", "alasan": "", "catatan": "" }
```

Nilai `status` (urut): `riset` → `naskah` → `cek-fakta` → `suara` → `adegan` → `render` → `qc` → `siap-upload`.
Lalu `diunggah` (diisi pemilik di aplikasi). Atau `gagal` dengan `alasan` satu kalimat bahasa sehari-hari.
Setiap agent memperbarui `status` dan `diperbarui` SAAT MULAI tahapnya. Field lain boleh ditambah, jangan dihapus.

## 5. script.json

```json
{
  "judul": "judul video",
  "hook": "kalimat pembuka (3 detik pertama)",
  "narasi": [ { "id": "n1", "teks": "kalimat yang diucapkan" } ],
  "shots": [ { "no": 1, "narasi": ["n1", "n2"], "visual": "apa yang terlihat & bergerak", "teks_layar": "teks besar (opsional)" } ],
  "cta": "ajakan penutup",
  "sumber": [ { "klaim": "...", "url": "https://..." } ],
  "perkiraan_detik": 45
}
```

Narasi = urutan kalimat lisan; app/cli/suara.js menggabungnya jadi satu suara. Bahasa percakapan Indonesia
(udah, nggak, kerasa), sopan, tanpa clickbait palsu. Sekitar 2,0 kata per detik (kecepatan suara Speko Autonoe).

## 6. Perintah bantu (jalankan dengan Bash, path lengkap, satu perintah per panggilan)

- Suara + waktu kata:
  `node "<STUDIO>/app/cli/suara.js" "<folder episode>"`
  Membaca `script.json` → `audio/narasi.wav`, `transcript.json`, `transcript.srt`.
  Baris terakhir: `SELESAI durasi=<detik> kata=<n>`.
  Kode keluar 2 + pesan `KUNCI_SPEKO_BELUM_ADA` = kunci Speko belum diisi pemilik. Lanjutkan TANPA suara:
  video teks di layar + musik/efek, timing dari perkiraan baca (2,0 kata/detik), dan tulis
  `"catatan": "tanpa suara: kunci Speko belum diisi"` di status.json. Kode keluar lain = gagal → coba sekali lagi, lalu `gagal`.
- Render final:
  `node "<STUDIO>/app/cli/render.js" "<folder episode>"`
  Menjalankan `motlab render --scale 1`, mengecilkan hasil ke **standar Shorts/Reels**, memeriksa hasil dengan
  ffprobe, membuat `out/thumb.jpg`. Standar (wajib, ditetapkan pemilik): 1080x1920, 30 fps, H.264 High yuv420p,
  CRF 21 dengan batas 6 Mbit/s, AAC 160 kbit/s 48 kHz, faststart: ±30–45 MB per menit. Jangan membuat MP4
  dengan cara lain dan jangan menaikkan kualitasnya; video di atas ±7 Mbit/s dianggap terlalu besar.
  Standar ini cukup untuk Instagram Reels, YouTube Shorts dan TikTok (ketiganya mengompres ulang video).
  Alasan (26 Nov 2026): motlab sendiri menyimpan dengan kualitas tetap (QP 18) tanpa batas ukuran, jadi gaya
  yang ramai membengkak. Ukuran layar dan fps dulu sudah sama; yang beda hanya kepadatan gambar:
  gaya 3D (mf-sejarah-3d, mf-dongeng-3d) 23–63 Mbit/s → Tambora 70 dtk = 526 MB, Pontianak 380 MB;
  gaya datar (mf-tubuh-anime) 7–12 Mbit/s → 56–92 MB; suara dulu ±300 kbit/s. File sebesar itu memenuhi
  penyimpanan Repliz 5 GB sampai jadwal gagal. Sesudah standar: semua video 18–61 MB.
  Baris terakhir: `SELESAI <path mp4> durasi=<detik>` atau `GAGAL <alasan>` (kode keluar ≠ 0).
- Transkrip rekaman pemilik (Video Produk, Video Cerita dari audio, `/rekaman`):
  `node "<STUDIO>/app/cli/transkrip.js" "<folder episode>" "footage/<file>"` (atau `"audio/<file>"`)
  Whisper → `transcript.json` + `transcript.srt` dengan waktu = detik di rekaman itu (`sumber` = file rekaman).
  Baris terakhir: `SELESAI durasi=<detik> kata=<n> baris=<n>`; kode keluar 3 = tidak ada ucapan terdengar.
  Pesanan `/rekaman`: `{ "jenis": "talkhead"|"produk", "episode": "konten/<folder>", "berkas": ["footage/..."],
  "aset": ["footage/...", "assets/..."], "gaya": "<folder referensi>"|"otomatis", "judul", "catatan" }`.
  Video Produk: `berkas` = satu video utama, `aset` = video/gambar tambahan, `gaya` dari pemilik; tidak ada nama/harga
  tertulis, jadi isi promosi hanya dari yang terlihat/terdengar di bahan pemilik.
  Video Cerita dari naskah: `jenis: "naskah"`, `naskah` = teks pemilik (dibacakan apa adanya lewat `suara.js`), tanpa
  `berkas`. Video Cerita dari audio: `jenis: "audio"`, `berkas` = `["audio/<file>"]` = narasi pemilik (jangan `suara.js`).
- Suara pembaca dan backsound pilihan pemilik (menu Buat Video, sejak Des 2026) ada di `pesanan.json`:
  `"pembaca": { "voice": "Kore", "nama": "Kore", "gaya": "tenang", "kecepatan": 1.15 }` (tidak ada = `brand.json.suara`)
  dan `"backsound": "otomatis" | "tanpa" | { "file": "assets/backsound/santai.mp3", "nama": "Santai", "volume": 0.15 }`.
  `suara.js` memakai `pembaca` sendiri; agent tidak perlu meneruskannya. `render.js` mencampur `backsound` (objek)
  di bawah video jadi secara otomatis (diulang sepanjang video, mengecil di 2 detik terakhir). Maka:
  `backsound` objek → JANGAN menambah musik atau bed ambience sendiri (efek suara pendek boleh);
  `"tanpa"` → tanpa musik dan tanpa bed ambience; `"otomatis"` atau tidak ada → seperti biasa (tim memilih).
  Backsound bawaan: `assets/backsound/` (dibuat `tools/backsound/buat.mjs`); upload pemilik: `data/backsound/`.
- **Kode keluar 75 + `ANTRE`** dari `suara.js`, `render.js` atau `transkrip.js` = GPU sedang dipakai worker lain (produksi
  paralel). BUKAN error: jalankan ulang perintah yang sama persis.
- Kartu grafis sewaan (Vast.ai, pilihan pemilik di Pengaturan): kalau dinyalakan, whisper di `suara.js` berjalan
  di GPU sewaan secara otomatis. Perintah dan hasilnya sama; langkah pertama bisa 3–10 menit lebih lama karena
  mesin disewa dulu. Agent tidak perlu dan tidak boleh mengatur sewa ini. Rincian: `docs/GPU-VASTAI.md`.
- Gambar diam (cek framing, cover): perintah motlab biasa
  `node "C:/Users/Zai/MotionLab/tools/motlab-cli/bin/motlab.js" stills <page.html> <outDir> <t1> <t2> ...`

## 7. posting/meta.json

```json
`caption` TANPA hashtag; aplikasi menempelkan `hashtag` di bawahnya saat pemilik menekan "Salin" dan saat mengirim
ke Repliz. `caption` + hashtag maks **2.000 huruf** (ditetapkan pemilik 10 Des 2026; batas Instagram/TikTok 2.200,
Threads 500). Aplikasi menolak menjadwalkan keterangan yang melewati batas platform tujuan, dan hashtag yang
terlanjur ada di akhir `caption` digabung ke daftar `hashtag` (tidak tampil dua kali).

{ "judul": "...", "caption": "teks caption lengkap", "hashtag": ["#a", "#b"],
  "jadwal": "YYYY-MM-DD HH:MM WIB", "cover": "posting/cover.jpg", "catatan": "hal kecil yang perlu diketahui pemilik" }
```

## 8. Aturan khusus produksi otomatis (mengalahkan aturan skill motlab)

- Pemilik tidak sedang menonton. Jangan bertanya; ambil keputusan sendiri dan catat di laporan.
- Skill motlab biasanya tidak me-render sendiri. Di sini render WAJIB lewat `app/cli/render.js`.
- Skill motlab biasanya meminta brief. Brief = pesanan + brand.json + script.json.
- Caption di video wajib sinkron dengan `transcript.json` (kalau ada suara).
- Jangan memasang apa pun (pip, npm, winget). Semua alat sudah ada.
- Jangan menjalankan perintah di latar belakang (`run_in_background`). Untuk render pakai timeout Bash 600000 ms.
- Jangan menyentuh folder di luar `<STUDIO>` kecuali membaca skill motlab.
