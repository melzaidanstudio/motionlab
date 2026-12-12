---
name: jadi-lineart
description: Gaya video "jadi.lineart" milik Bos. Video fabel vertikal 9:16 dengan latar hitam, gambar garis putih tipis, aksen emas, dan caption serif per kata berkotak biru. Pakai saat Bos menyebut "jadi.lineart", "gaya jadi.lineart", "lineart hitam", "gaya ayam/sdn-09", atau "gaya gajah v2".
---

# jadi.lineart

Gaya ini ditetapkan Bos pada 3 Des 2026: "simpan visual style diatas dengan gaya jadi.lineart". Sumbernya dua video:
- sdn-09 "ayam saling patuk", reel referensi Bos: https://www.instagram.com/p/DgWjWprpVcC/
- sdn-28 v2 "Gajah yang Terlalu Lama Murah Hati"

Contoh hasilnya ada di `contoh/` (strip dan cover gajah dan ayam). Lihat dulu sebelum mulai.

Gaya ini BEDA dari line-art berwarna di skill video-mindwander (sdn-06, gajah v1). Kalau Bos bilang "jadi.lineart", pakai skill ini.

## Tampilan (wajib)
- **Latar:** hitam pekat `#080808`, dengan vignette radial lembut (#141414 → #070707). Tidak ada langit berwarna.
- **Gambar:** garis putih kekuningan tipis `INK #f4f1ea`, isi gelap `#0b0b0b`. Benda dan tokoh hanya berupa outline. Semua tokoh digambar detail, bukan placeholder.
- **Aksen emas `#ffc53d`:** hanya untuk bulan/matahari, glow, subjek utama (mis. telinga gajah), dan benda penting (pisang, telur, jagung). Glow memakai radialGradient emas.
- **Merah `#e5484d` / `#ff6369`:** hanya untuk tanda buruk, misalnya mata tokoh jahat, panah turun, atau sisi "kehilangan".
- **Hijau `#30a46c` / `#3dd68c`:** untuk tanda benar/untung.
- **Slate `#a7b0c4`:** untuk "yang lain", tokoh di latar, dan sitasi.
- **Caption:** serif (Georgia) di bagian atas layar.
  - Kata yang belum aktif abu-abu. Kata yang aktif putih tebal.
  - Kata kunci (`*` di phrases.txt) diberi kotak seleksi gaya Figma: isi `#151e36`, garis `#2f66b8`, dan handle bulat `#257bff`.
- **Tag kecil:** kotak bertepi emas dengan huruf kapital (`.pill`, mis. JATAH, KANTOR, TETANGGA, TAKUT RUGI), letaknya di y 560.
- **Label psikologi:** judul miring emas (mis. "takut rugi"), lalu istilah Inggris miring kecil, lalu sitasi slate "Penulis, tahun".
- **Orang (adegan jembatan ke dunia nyata):** figur garis sederhana. Kepala "kita"/subjek kuning, yang lain kepala putih.
- **Kamera:** satu dunia 2D yang menyambung, dengan kamera bergeser, push-in, dan transisi lembut. Hook di frame awal sudah memperlihatkan ironi cerita.
- **Footnote kecil:** "Ilustrasi · cerita fabel".

## Spek dan suara
- **Video:** 1080x1920, 30 fps, H.264 ±8 Mbps.
- **Suara:** suara jadi dari meja Audio (biasanya Speko Autonoe 1,15x). Jangan dibuat ulang, jangan dipercepat lagi, dan jangan dirapatkan jedanya.
- **BGM:** `/Users/bangdir/jadi.berita-project/_bgm/bgm-official.wav`, di-duck di bawah suara (resep di `template/tools/mix.sh`).
- **Loudness akhir:** -14 LUFS, puncak ≤ -1 dBTP.
- **Durasi video:** kata terakhir + 2,2 dtk.

## Template (`template/`)
`template/` adalah salinan proyek gajah v2 (HyperFrames).
- `tools/parts/` berisi bagian-bagian komposisi:
  - `style.css` dan `captions.js`: gaya dan mesin caption. Dipakai apa adanya.
  - `helpers.js`: helper umum.
  - `art.js`: gambar tokoh/benda. Ganti dengan tokoh cerita baru.
  - `story.js`: adegan dan kamera per kalimat. Tulis ulang.
  - `body.html`: kerangka layer.
- `tools/compose.py` menggabungkan parts menjadi `tools/index.src.html`. Ganti `<title>`.
- `tools/caps.py`: dari `phrases.txt` menjadi `assets/caps.js`.
- `tools/mkanchors.py`: dari `anchors.spec` ("nama: konteks [kata] konteks") menjadi `anchors.txt`.
- `tools/build.py`: dari index.src + caps + anchors (`window.K`) menjadi `index.html`.
- `tools/times.py`: mencetak detik anchor untuk snapshot (`python3 tools/times.py h_gajah,s_kebun+0.5`).
- `tools/mix.sh`: ganti `DUR` dan nama slug.

## Langkah
Proyek baru dibuat di `<P>/vs/`, dengan `<P>` = folder video (mis. `/Users/bangdir/VideoClaude/sdn-NN-<slug>/`, berisi naskah.md, vo.txt, src/vo-1.15x.wav).

1. Salin template ke `<P>/vs/`. Taruh suara dan teksnya: `cp <P>/src/vo-1.15x.wav vs/assets/vo.wav`, `cp <P>/vo.txt vs/assets/vo.txt`. Lalu `npm install` bila perlu.
2. Penjajaran kata: `cd <P> && python3 /Users/bangdir/jadi.berita-project/_visual-story/al.py vs/assets/vo.wav vs/assets/vo.txt vs/assets/words.json`. Baca laporannya sampai habis: kata sisipan, kata hilang, dan ujung take.
3. Tulis `tools/phrases.txt`:
   - `|` memisahkan frase, maksimal 5 token per frase.
   - `_` menggabungkan token.
   - `*` menandai kata berkotak, kira-kira 1 per 1–2 kalimat.
   - Token harus persis sama dengan words.json.
   Lalu `cd vs && python3 tools/caps.py > assets/caps.js`.
4. Tulis `BEATS.md`: satu adegan per kalimat (kata jangkar → gerak), lalu `tools/anchors.spec` dan `python3 tools/mkanchors.py`.
5. Tulis ulang `parts/art.js` dan `parts/story.js` untuk cerita baru. Semua gerak berupa fungsi waktu dari anchor `K.*`; jangan menulis detik mentah. Lalu `python3 tools/compose.py && python3 tools/build.py`.
6. QA (wajib, 2–3 putaran):
   - `npx --yes hyperframes@0.9.104 check` sampai 0 error. Warning caption per kata wajar.
   - `npx --yes hyperframes@0.9.104 snapshot --at <±20 detik kunci> --no-end -o snaps/rN --timeout 300000`, lalu baca contact sheet-nya.
   - Perbaiki: tokoh terpotong tepi layar, tumpang-tindih, teks menabrak caption atau tag, subjek terlalu kecil, adegan kosong, ekspresi salah.
   - Semua teks di layar harus sama persis dengan naskah.
7. Render di background lewat kunci bersama (satu render per mesin; kunci selalu dilepas, juga saat gagal; jangan menghapus kunci milik render lain):
   `cd <P>/vs && mkdir -p out && until mkdir /Users/bangdir/jadi.berita-project/.kunci-render 2>/dev/null; do sleep 45; done; echo <slug> > /Users/bangdir/jadi.berita-project/.kunci-render/pemegang; npx --yes hyperframes@0.9.104 render --fps 30 --max-bitrate 8M -o out/<slug>-raw.mp4 > out/render.log 2>&1; rc=$?; rm -rf /Users/bangdir/jadi.berita-project/.kunci-render; tail -3 out/render.log; exit $rc`
8. Mix: `bash tools/mix.sh`, hasilnya `<P>/final/<slug>-9x16.mp4`.
9. Paket final di `<P>/final/` (N = slug):
   ```
   ffmpeg -v error -y -i $N-9x16.mp4 -vf scale=720:1280 -c:v libx264 -preset slow -b:v 1.6M -maxrate 1.8M -bufsize 3.6M -c:a aac -b:a 128k -movflags +faststart $N-hp.mp4
   ffmpeg -v error -y -i $N-9x16.mp4 -t 15 -c:v libx264 -preset slow -b:v 8M -maxrate 8M -bufsize 16M -pix_fmt yuv420p -r 30 -af "afade=t=out:st=14.2:d=0.8" -c:a aac -b:a 192k -movflags +faststart $N-story.mp4
   ffmpeg -v error -y -i $N-9x16.mp4 -vf "fps=1/11,scale=180:-1,tile=12x1" -frames:v 1 strip.jpg
   ```
   - **Cover:**
     1. `cd /Users/bangdir/jadi.berita-project/_visual-story && bash cleanframes.sh <P> t1,t2,t3` mengambil frame tanpa caption.
     2. Pilih frame ironi yang paling kuat.
     3. `python3 cover.py <frame> <P>/final/cover.jpg --anchor X,Y --zoom Z --ty TY --maxdrop 300 --l1 "<l1>" --l2 "<l2>" --sub "<sub>"`. Hasilnya: kicker emas PSIKOLOGI, l1 putih, l2 emas, sub putih.
     4. Cek cover.jpg: tokoh tidak boleh tertutup judul.
   - **Versi IG:** `bash /Users/bangdir/jadi.berita-project/_visual-story/igcover.sh $N-9x16.mp4 cover.jpg $N.mp4` (cover 0,5 dtk di awal).
   - **Caption:** bagian "## Caption IG (draf)" dari naskah.md disimpan sebagai `caption-ig.txt`.
10. Cek akhir:
    - ffprobe semua mp4 (resolusi, 30 fps, durasi).
    - Loudness: `ffmpeg -i $N-9x16.mp4 -af ebur128=peak=true -f null - 2>&1 | grep -E "^\s+(I|Peak):"`.
    - Lihat strip.jpg.
    - Kirim versi HP + cover ke Bos.

## Aturan
- Jangan mengubah kata naskah atau suara.
- Jangan menjadwalkan tanpa "ya" Bos.
- Perintah yang lebih dari ±2 menit dijalankan di background.
- Satu subagen per video bila membuat beberapa video sekaligus.
