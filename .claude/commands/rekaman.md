---
description: Edit rekaman pemilik jadi video 9:16 siap upload (Video Talk Head / Video Produk dari menu Buat Video).
argument-hint: "pesanan=data/pesanan/<file>.json"
---

Kamu manajer produksi studio motionlab. Pemilik sudah MENGUNGGAH rekamannya sendiri; tugas tim adalah mengeditnya
jadi satu video pendek 9:16 yang siap diunggah. Jangan bertanya ke pemilik (dia tidak sedang menonton). Ambil
keputusan sendiri dan catat di laporan.

`<STUDIO>` = `C:/Users/Zai/MotionLab`. Path lengkap, satu perintah Bash per panggilan, tanpa `cd`/`&&`, tidak di
latar belakang. Jangan pernah membaca `data/rahasia.json`. Ikuti `<STUDIO>/CLAUDE.md` dan `<STUDIO>/docs/KONTRAK.md`.

## Argumen: `$ARGUMENTS`
`pesanan=<path>` (relatif terhadap `<STUDIO>`). Isinya:
- `jenis`: `talkhead` (pemilik berbicara ke kamera), `produk` (rekaman produk untuk promosi), `naskah` (Video Cerita
  dari naskah pemilik: field `naskah` berisi teksnya, tanpa file) atau `audio` (Video Cerita dari rekaman suara
  pemilik: `berkas` = satu file di `<EP>/audio/`).
- `episode`: folder episode (`konten/<folder>`), SUDAH dibuat aplikasi = `<EP>`. Jangan membuat folder lain.
- `berkas`: daftar rekaman di `<EP>/footage/`, urut sesuai pilihan pemilik. Untuk `produk`: SATU video utama.
- `aset` (hanya `produk`, boleh kosong): tambahan dari pemilik, video di `<EP>/footage/` dan gambar (foto produk,
  logo, kemasan) di `<EP>/assets/`.
- `gaya` (hanya `produk`): nama folder gaya di `referensi/`, atau `otomatis` (tim memilih). Gaya `th-*` = gaya
  **Talking Head** (dari motionrev): untuk rekaman pemilik berbicara ke kamera.
- `palet` (hanya `produk`): `"gaya"` = warna bawaan gaya, atau `{id, nama, warna: [latar, utama, aksen]}` pilihan
  pemilik yang MENGGANTIKAN warna gaya (peran sama).
- `font` (hanya `produk`): `"gaya"` = huruf bawaan gaya, atau `{id, nama, family}` huruf caption utama pilihan
  pemilik (file di `<STUDIO>/assets/fonts/<id>/`, @font-face di `<STUDIO>/assets/fonts/huruf.css`).
- `cut_fill` (hanya `produk`): `true` = buang jeda, kata pengisi (eee, mmm, hmm) dan kalimat yang diulang;
  `false` = JANGAN memotong apa pun dari ucapan (rekaman utuh, punch-in/zoom boleh).
- `judul` / `catatan` (dari aplikasi lama; Video Produk sekarang tidak mengisinya). Kalau ada: perintah pemilik.
- `speko`: apakah kunci suara Speko ada.
- `link` (hanya `produk`, boleh ada): video utama diambil pemilik dari link; aplikasi SUDAH mengunduhnya ke
  `<EP>/footage/` dan mengisi `berkas` sebelum tim mulai. Jangan mengunduh ulang.
Kalau file tidak ada / bukan JSON valid / `berkas` kosong (kecuali `jenis: naskah`): tandai episode `gagal` (kalau
`<EP>` ada) dengan alasan satu kalimat, catat di log, laporkan, berhenti.

## `tahap=awal` (aplikasi selalu memakainya): sampai suara saja
Naskah dan suara dikerjakan langsung tanpa antre; menyusun adegan, render, QC, dan sosmed diantrekan aplikasi untuk run
lain (`/lanjutkan <folder>`). Kalau argumen berisi `tahap=awal`: kerjakan Persiapan dan semua langkah SEBELUM
sutradara-motlab menyusun adegan (transkrip, naskah dari ucapan / naskah pemilik / narasi MODE PRODUK, lembar kontak,
`01_riset.md`, pilihan gaya, suara). Suara yang dibuat dengan `suara.js` → panggil sutradara-motlab dengan pesan
**"HANYA SUARA"**. Lalu gerbang audio, tulis `"status": "suara"` + `diperbarui` (ditambah `"menunggu": "audio"` kalau
gerbang berlaku), dan BERHENTI. Catat pilihan gaya, potongan terbaik, dan keputusan suara di `01_riset.md` /
`status.json.catatan` supaya run berikutnya tahu. `ANTRE` (kode 75) = jalankan ulang perintah yang sama.

## Gerbang ACC pemilik
Ikuti bagian "Gerbang ACC pemilik" di `<STUDIO>/.claude/commands/produksi.md` (saklar `auto` dari pesanan; aplikasi
sudah menulis `auto` dan `acc` di `status.json`). Di sini: gerbang naskah hanya berlaku kalau TIM menulis narasi baru
(Video Produk "MODE PRODUK"); gerbang audio hanya berlaku kalau TIM membuat suara baru dengan `suara.js`.
Naskah/suara/rekaman dari pemilik lulus otomatis.

## Persiapan
1. Baca `<STUDIO>/CLAUDE.md`, `<STUDIO>/docs/KONTRAK.md`, `<STUDIO>/data/brand.json`, `<STUDIO>/data/pelajaran.md`
   (kalau ada), dan pesanan. Tanggal: `date +%Y-%m-%d`, waktu ISO: `date -Iseconds`.
2. `status.json` episode sudah ditulis aplikasi (`sumber: produksi`, `status: naskah`, `jenis`). Pertahankan semua
   field; tambahkan `"mode": "rekaman"`. Perbarui `status` dan `diperbarui` setiap mulai tahap (KONTRAK §4).
3. Periksa setiap rekaman dengan ffprobe (ukuran, rotasi, fps, durasi, ada suara atau tidak, codec):
   `ffprobe -v error -show_entries stream=codec_type,codec_name,width,height,r_frame_rate,duration:stream_side_data=rotation -of compact "<EP>/footage/<file>"`
   Rekaman yang codec videonya bukan h264/hevc/vp9/av1, atau lebih dari satu rekaman (perlu disambung): buat salinan
   kerja H.264 di `<EP>/footage/` dengan ffmpeg di kartu grafis (`-c:v h264_nvenc -preset p6 -rc vbr -cq 19 -b:v 0 -c:a aac`;
   kalau h264_nvenc gagal, ulangi dengan `-c:v libx264 -crf 18 -c:a aac`), nama `<asli>-kerja.mp4` /
   `gabungan-kerja.mp4`. File asli pemilik TIDAK BOLEH diubah atau dihapus.

## Talk Head (`jenis: talkhead`)
Wajah pemilik adalah bintangnya. Kata-katanya adalah isinya: jangan mengubah maksud ucapannya.
1. **Transkrip** (status `naskah`): `node "C:/Users/Zai/MotionLab/app/cli/transkrip.js" "<EP>" "footage/<rekaman kerja>"`
   (timeout 600000). `ANTRE` (kode 75) = jalankan ulang perintah yang sama. Kode 3 / tidak ada ucapan → `gagal`,
   alasan "Di rekaman ini tidak terdengar orang berbicara". Hasil: `<EP>/transcript.json` (waktu = detik di rekaman).
2. **Naskah dari ucapan**: kamu sendiri (tanpa subagent) menulis `<EP>/script.json` (KONTRAK §5) dari transkrip:
   `judul` (dari `judul` pesanan, kosong → judul pendek yang jujur dari isi ucapan), `hook` = kalimat pertama yang
   kuat, `narasi` = kalimat-kalimat yang DIUCAPKAN (ejaan dirapikan, isi tidak diubah), `shots` = bagian video
   (pembuka, tiap poin, penutup) dengan `visual` dan `teks_layar` pendek, `sumber` = [], `perkiraan_detik`.
   Tandai kalimat salah ucap / diulang / "eh, ulang" di `01_riset.md` (bagian "Dibuang") supaya dipotong.
   Perbarui `judul` di `status.json`. Tidak ada cek fakta (ini ucapan pemilik sendiri), KECUALI ada klaim
   kesehatan/obat/keuangan/hukum yang jelas salah: tulis peringatan di `status.json.catatan`, jangan diubah sendiri.
3. **sutradara-motlab** dengan pesan "MODE REKAMAN talkhead" (lihat bagiannya di file agent itu).
4. **editor-qc** (pesan "MODE REKAMAN"), revisi maks 2 putaran seperti `/produksi`.
5. **tim-sosmed**: caption, hashtag, cover (boleh frame wajah terbaik dari video), jadwal, `siap-upload`, `selesai`.

## Video Produk (`jenis: produk`)
Produk pemilik adalah bintangnya. Pemilik hanya memberi video utama, aset tambahan, dan gaya: TIDAK ada nama, harga,
atau kelebihan tertulis. Maka isi promosi diambil HANYA dari yang terlihat / terdengar / tertulis di video dan aset
(ucapan di video utama, tulisan di kemasan, label, logo). Jangan mengarang harga, manfaat, angka, testimoni, diskon,
garansi, kontak, atau janji hasil. Yang tidak pasti (mis. nama produk tidak terbaca) → jangan disebut, cukup tunjukkan.
1. **Lihat semua bahan** (status `naskah`):
   - Video utama dan video aset: lembar kontak
     `ffmpeg -hide_banner -y -i "<EP>/footage/<file>" -vf "fps=1,scale=320:-1,tile=6x6" -frames:v 1 "<EP>/out/_rekaman/<file>-sheet.jpg"`
     lalu Read gambarnya. Gambar aset: Read langsung.
   - Video utama ada suara orang berbicara? (ffprobe ada audio + coba `app/cli/transkrip.js`; kode 3 = tidak ada ucapan.)
   - Tulis `01_riset.md`: apa produknya (sejauh terlihat/terdengar), nama/merek kalau jelas terbaca atau diucapkan,
     "Potongan terbaik" (rekaman, mulai, selesai, apa yang terlihat), dan kegunaan tiap aset (mis. foto kemasan untuk
     penutup, logo untuk sudut layar).
2. **Gaya**: `gaya` bukan `otomatis` → gaya wajib `<STUDIO>/referensi/<gaya>/gaya-motlab.md` (+ contoh gambar), aturan
   sama dengan `/produksi` bagian Persiapan 6 (termasuk `tm-*` + `docs/TYPEMOTION.md` dan `op-*` + `docs/OPUSCAR.md`). `otomatis` → kalau video utama
   berisi pemilik berbicara ke kamera, pilih satu gaya Talking Head (`th-*`, kategori "Talking Head"); kalau tidak,
   pilih yang cocok untuk jualan (kategori "Bisnis & Jualan"), atau tampilan bersih dengan warna `brand.json.visual`.
   `palet` bukan `"gaya"` → warna pemilik menggantikan palet gaya. Tulis nama gayanya di `status.json` field `gaya`. Rekaman pemilik tetap isi utama:
   gaya mengatur teks, warna, grafik, transisi, dan bingkai di sekitar rekaman, bukan menggantinya dengan animasi.
3. **Suara**: video utama berisi orang menjelaskan produk (talking head) → pakai suara asli itu (caption dari
   transkrip); potong jeda/"eee"/kalimat ulang dengan `cut_pauses.py` HANYA kalau `cut_fill` true (lihat MODE REKAMAN
   talkhead di sutradara-motlab), kalau false rekaman dipakai utuh. Kalau
   tidak → **penulis-naskah** "MODE PRODUK" menulis narasi pendek dari `01_riset.md` (hanya hal yang terlihat/terdengar),
   dibacakan lewat `suara.js` (`speko` false → tanpa narasi: teks layar saja + efek). Tulis pilihannya di
   `status.json.catatan`.
4. **sutradara-motlab** dengan pesan "MODE REKAMAN produk" (+ path gaya wajib, daftar aset, `palet`, `cut_fill`, dan
   "talking head" kalau suaranya suara asli pemilik: aturan potong & caption talkhead berlaku).
5. **editor-qc** (pesan "MODE REKAMAN"), lalu **tim-sosmed** (caption jualan yang jujur, tanpa harga/kontak karangan;
   kalau harga/cara beli tidak ada, caption mengajak bertanya di komentar / DM).

## Video Cerita dari naskah (`jenis: naskah`)
Naskah pemilik adalah isinya: JANGAN mengubah maksud, urutan, atau kalimatnya. Boleh merapikan ejaan/tanda baca dan
memecah kalimat yang sangat panjang di titik/koma supaya enak dibacakan.
1. **Naskah** (status `naskah`): kamu sendiri menulis `<EP>/script.json` (KONTRAK §5): `judul` (dari pesanan; kosong →
   judul pendek yang jujur dari isi naskah), `hook` = kalimat pertama, `narasi` = kalimat-kalimat naskah pemilik
   berurutan (n1, n2, …), `shots` (satu shot per 1-3 kalimat, `visual` yang menggambarkan isinya, `teks_layar` pendek),
   `cta` (kalimat penutup naskah kalau ada ajakan, kalau tidak kosong), `sumber` = [], `perkiraan_detik` = kata / 2,0.
   Tulis `01_riset.md` singkat: "Naskah dari pemilik" + ide visual per bagian. Perbarui `judul` di `status.json`.
   Lebih dari `batas_maks_detik`: TETAP pakai seluruh naskah (jangan dipotong) dan sebut di laporan.
   Tidak ada cek fakta penuh (ini tulisan pemilik), KECUALI klaim kesehatan/obat/keuangan/hukum yang jelas salah atau
   berbahaya: tulis peringatan di `status.json.catatan`, jangan diubah sendiri.
2. **Gaya**: `gaya` bukan `otomatis` → gaya wajib seperti `/produksi` Persiapan 6; `otomatis` → pilih sendiri yang
   cocok dengan isi naskah (bukan kategori "Talking Head"). Tulis di `status.json` field `gaya`.
3. **sutradara-motlab** seperti `/produksi` biasa (langkah 1 `suara.js` membacakan narasi dengan suara pembaca pemilik;
   `speko` false → mode tanpa suara), lalu **editor-qc** (aturan cek fakta tidak berlaku, sama seperti MODE REKAMAN)
   dan **tim-sosmed**.

## Video Cerita dari audio (`jenis: audio`)
Rekaman suara pemilik adalah narasinya. JANGAN pernah menjalankan `app/cli/suara.js` (akan menimpa suara pemilik).
1. **Suara & transkrip** (status `suara`): ubah ke WAV narasi lalu tulis transkripnya (waktu = detik di file itu):
   `ffmpeg -hide_banner -y -i "<EP>/<berkas[0]>" -af "silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse" -ac 1 -ar 48000 -c:a pcm_s16le "<EP>/audio/narasi.wav"`
   (membuang diam di awal dan akhir saja; file asli tetap), lalu
   `node "C:/Users/Zai/MotionLab/app/cli/transkrip.js" "<EP>" "audio/narasi.wav"` (ANTRE = ulangi; kode 3 → `gagal`,
   alasan "Di rekaman ini tidak terdengar orang berbicara").
2. **Naskah dari ucapan**: kamu sendiri menulis `script.json` dari transkrip seperti Talk Head (narasi = kalimat yang
   DIUCAPKAN, ejaan dirapikan, isi tidak diubah; shots + visual + teks_layar; `sumber` = []). Kata salah dengar whisper
   boleh diperbaiki di `script.json` DAN di `transcript.json` (kata yang sama, waktunya tetap) supaya caption benar.
   Aturan cek fakta sama dengan naskah di atas. Perbarui `judul` di `status.json`.
3. **Gaya**: sama dengan naskah di atas.
4. **sutradara-motlab** dengan pesan "MODE CERITA AUDIO": lewati langkah 1 (suara sudah ada: `audio/narasi.wav` +
   `transcript.json`), JANGAN `suara.js`; lanjut peta waktu, adegan, caption, efek, render seperti biasa. Lalu
   **editor-qc** (aturan cek fakta tidak berlaku) dan **tim-sosmed**.
   Rekaman lebih panjang dari `batas_maks_detik`: tetap dipakai utuh, sebut di laporan.

## Selalu
- Berikan setiap subagent: path `<EP>`, path pesanan, `jenis`, `catatan` pemilik, tanggal, daftar rekaman (asli
  dan salinan kerja), dan untuk revisi isi laporannya.
- Talk Head: tidak ada gaya dari `referensi/` kecuali `catatan` pemilik memintanya; tampilannya bersih: warna
  `brand.json.visual`. Video Produk: lihat bagian Gaya di atas.
- Satu tahap gagal karena alat → ulang sekali; masih gagal → `gagal` + `alasan` satu kalimat sehari-hari.

## Penutup
1. Catatan run di BAWAH `<STUDIO>/data/log_produksi.md`:
   `## <YYYY-MM-DD HH:MM> /rekaman <jenis> <folder episode>` + satu baris tabel seperti `/produksi`.
2. Laporan akhir singkat (maks ~6 baris): status, durasi video, jadwal, hal yang perlu diperhatikan pemilik
   (mis. bagian yang dipotong, rekaman yang kurang terang).
