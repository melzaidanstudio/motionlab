# Gaya Visual Opus (Lemo-Opuscar) di motlab

Gaya `referensi/op-*` (tab **Visual Opus** di jendela pilih gaya) berasal dari repo
[Lemo-Opuscar](https://github.com/lemomo-ai/lemo-opuscar) oleh Lemomo (LemoLab), dipasang di
`C:/Users/Zai/lemo-opuscar` (clone git). Kartu gayanya dibuat ulang oleh `tools/opuscar/pasang.mjs` (lihat bawah).

**Lisensi (ringkas):** video yang dibuat studio adalah milik pemilik, boleh komersial, tanpa wajib kredit. Kode
(`core/`, `tools/`, kode demo) MIT: boleh disalin dan diubah. Panduan gaya (`STYLE.md`, `DEMO.md`, semua `.md`) CC BY-NC 4.0
plus izin tambahan: boleh dibaca, diikuti, disalin dan diubah untuk membuat video sendiri, **tidak boleh dibagikan ke
orang lain atau dijual**. Jadi: jangan kirim isi `.md` Opuscar ke layanan mana pun, jangan unggah ke GitHub (folder
`referensi/op-*/` ada di `.gitignore`). Clawd (maskot oranye) milik Anthropic: jangan pernah dipakai. Narasi suara di
demo Chalkboard, Circuit Board, Tabletop App Flythrough, Isometric People Scene, Scratchboard Long Take dan Broadcast
News Package tidak berlisensi: jangan diambil.

## Isi setiap gaya
- `referensi/op-<slug>/gaya-motlab.md`: aturan studio untuk gaya itu (wajib dibaca). Ia menunjuk ke panduan aslinya.
- `C:/Users/Zai/lemo-opuscar/styles/<slug>/STYLE.md` (bahasa Inggris): **aturan tampilan yang berlaku**: inti gaya,
  bahan dan cara render, logika warna, huruf, gerak, kamera, suara, jebakan. Baca seluruhnya.
- `.../styles/<slug>/DEMO.md` dan `.../styles/<slug>/demo/`: cara demo dibuat (engine, index.html, timeline). Resep
  yang boleh dibaca dan di-port. `C:/Users/Zai/lemo-opuscar/core/` berisi pustaka bersama (`lib.js`: `mulberry`, `hash`,
  easing; `core/post/`: CRT, film rusak; `core/three/`: pasca-proses 3D). Boleh disalin ke `<EP>/` (MIT).
- `referensi/op-<slug>/asli/contoh-1.jpg`: poster demo, `asli/contoh-2.jpg`: style frame (kalau ada). LIHAT sebelum
  membangun.
- Bacaan pendukung (opsional): `C:/Users/Zai/lemo-opuscar/DIRECTOR.md` (cerita, irama, kamera) dan `TECHNIQUE.md`.

**Jangan pernah menjalankan** `build.sh`, `setup.sh`, `npm`, `pip`/`uv`, `python` atau skrip lain dari repo Opuscar, dan
jangan mengubah file di `C:/Users/Zai/lemo-opuscar` (itu clone git; diperbarui dengan `git pull`). Salin yang perlu
ke folder episode, lalu kerjakan di sana.

## Opuscar → motlab
| Opuscar | motlab (MotionLab) |
|---|---|
| `window.render(t)`, `window.DUR`, `window.READY` | kontrak halaman motlab (`renderAt(t)` / `ready`, lihat skill motlab "Page contract"); isi fungsinya sama: gambar frame di waktu `t`, deterministik |
| 1920×1080, 24 fps (beberapa 30) | **selalu 1080×1920 tegak, 30 fps** (standar pemilik). Susun ulang komposisi untuk tegak; jangan sekadar memotong gambar mendatar |
| `/core/lib.js`, `/node_modules/three/...` (URL absolut) | salin `core/lib.js` dan file engine demo yang dipakai ke `<EP>/scenes/`, impor relatif; three.js lewat `templates/template-three.html` motlab |
| `timeline.js` → events, score, subtitle | jendela waktu beat dari `window.WAKTU` (waktu narasi dari `transcript.json`) |
| Suara TTS Python (Edge/Doubao/lokal) di `demo/voices/` | **narasi Speko** dari alur studio (`audio/narasi.wav`); jangan pakai TTS Opuscar |
| Musik dari sampler/pustaka sampel Opuscar | aturan musik dan efek suara studio (skill motlab `references/sound-and-music.md`); suasana mengikuti "Sound palette" di `STYLE.md` |
| Subtitle dibakar di halaman, `.srt` | caption studio dari `transcript.json` lewat `scenes/caption.js`; **tampilannya** (huruf, warna, latar) mengikuti "Type & subtitles" di `STYLE.md`, posisinya di zona aman studio. Teks bahasa Indonesia; baris bahasa kedua (Mandarin) tidak dipakai |
| Font Google yang disebut `STYLE.md` | `python "C:/Users/Zai/MotionLab/.claude/skills/motlab/scripts/get_font.py" get "<Family>" "wght@400..700" --out "<EP>/assets/fonts"`; font Mandarin (Noto Serif SC dll.) diganti padanan Latin |
| `core/render/video.mjs`, `still.mjs`, `sheet.py` | render dan gambar diam motlab (alur studio); lembar kontak dengan ffmpeg seperti di `docs/TYPEMOTION.md` |
| Butir film (grain) di ffmpeg | boleh: butir/vignette di tahap akhir ffmpeg, bukan di halaman (halaman jadi lambat) |

Kode harus deterministik: tidak ada `Date.now()`, `Math.random()` tanpa seed (`mulberry` dari `core/lib.js`),
`requestAnimationFrame`, atau keadaan yang dibawa dari frame sebelumnya.

## Gaya dengan bahan nyata
Beberapa gaya dibangun dari rekaman, foto, citra satelit, data ukur atau arsip nyata (Liputan & Dokumenter, Alat Ukur
& Bukti, Data & Peta, juga Double Exposure, Tilt-Shift, Scratch Film, dll.: `STYLE.md` menyebutnya). Untuk gaya ini:
1. Utamakan bahan milik pemilik (rekaman di `footage/` episode, foto, data dari pesanan).
2. Kalau tidak ada: boleh mengambil bahan publik **hanya** berlisensi CC0, domain publik, CC BY, atau data terbuka yang
   jelas lisensinya, dalam ukuran wajar. Catat sumber, lisensi, dan penulisnya di `<EP>/CREDITS.md`, dan fakta beserta
   sumbernya di `<EP>/FACTS.md` (aturan `TECHNIQUE.md` §11). Tidak boleh CC BY-SA/ODbL tanpa izin pemilik, tidak boleh
   rekaman berhak cipta (siaran TV, film), tidak boleh gambar AI.
3. Kalau bahan nyata tidak bisa didapat dengan aman: gambar padanannya dengan kode dalam bahasa visual gaya itu, dan
   tulis di `status.json` `catatan` bahwa bahan nyata diganti gambar.

## Beda alur Opuscar dan MotionLab
- Opuscar: film 30–120 dtk mendatar, satu film per 30–60 menit kerja. MotionLab: video tegak dengan narasi Speko
  (panjang mengikuti naskah, batas `produksi.batas_maks_detik` di brand.json), **hook di 2 dtk pertama**, gambar
  sudah beraksi dan caption tampil di frame 0, hal baru tiap 3–4 dtk.
- Banyak gaya Opuscar dirancang untuk satu gerak kamera panjang (long take) atau satu halaman yang tumbuh. Itu boleh
  dan bagus, asal tiap 3–4 dtk ada perubahan yang terlihat (objek baru dilukis, zoom, label muncul).
- Pakai ulang engine dan objek dalam banyak beat; tambah variasi kamera dan aksi, bukan dunia baru tiap beat.

## Periksa
Sama seperti gaya lain (lihat `docs/TYPEMOTION.md` bagian Periksa): pilot gambar diam di awal setiap beat, lembar
kontak 6 gambar, uji layar kecil 360 px. Tambahan untuk Opuscar: bandingkan gambar diammu dengan `asli/contoh-*.jpg`
dan dengan daftar "Pitfalls of the medium" di `STYLE.md`; kalau gambar tidak lagi terbaca sebagai gaya itu
(bagian "Essence, and what it is not"), perbaiki sebelum render penuh.

## Memasang ulang / memperbarui
```
cd C:/Users/Zai/lemo-opuscar && git pull
node C:/Users/Zai/MotionLab/tools/opuscar/pasang.mjs
```
`pasang.mjs` membuat atau memperbarui `referensi/op-*` untuk setiap gaya di `tools/opuscar/terjemahan.json`
(nama Indonesia, ringkasan, kegunaan, contoh ide). Gaya baru dari Opuscar yang belum diterjemahkan dilaporkan dan
tidak dipasang sampai ditambahkan ke `terjemahan.json`. Nomor gaya = 69 + nomor Opuscar (Gaya 70–168).
