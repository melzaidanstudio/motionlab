# Gaya 21 — Kapur Papan Tulis

Ringkas: Semua yang terlihat adalah goresan kapur di papan tulis hijau batu tulis berbingkai kayu: garis menggambar dirinya sendiri di sepanjang jalur buatan tangan, tulisan muncul dari kiri ke kanan dipegang tangan guru yang benar-benar terlihat menulis. Kapur punya butir pecah-pecah, debu yang rontok dari ujung kapur, arsiran zig-zag untuk mewarnai, dan bekas hapusan samar dari papan sebelumnya. Tanpa bidang warna penuh, tanpa ruang 3D; cerita maju dengan menggambar lalu menghapus, persis seperti guru menjelaskan di kelas.

Cocok untuk: explainer sains "kenapa begini?", pelajaran sekolah, bimbel, tips langkah demi langkah, rumus sederhana, fakta yang dijelaskan dengan diagram. Tidak cocok: cerita drama bertokoh realistis, promo produk mewah, konten yang butuh foto/benda nyata.

## Palet
- Papan gradasi atas / tengah / bawah `#2C3F37` / `#243530` / `#1B2925`, tepi gelap `#121C19`, dengan bercak dan butir halus
- Kapur putih (garis utama, tokoh, tulisan) `#F1EFE4`
- Kapur warna: kuning `#F4D86A` (matahari, baju tokoh), biru `#79C6EA` (langit, kata kunci "dingin"), jingga `#F59A45`, merah `#EE6F68` (peringatan), pink `#F2A2BE`, hijau `#9DD48A` (rumput), ungu `#BC9BE3`
- Kayu bingkai & rak `#A9774A` `#8A5B33` `#5C3A1F`; penghapus felt `#4A4A4E`, berdebu `#8D8D8A`
- Rona suasana tipis di atas papan: siang = rona biru dari atas; senja = rona jingga dari kanan; malam = kapur α .6 + vinyet berat
- Warna kapur sengaja pucat: jangan warna jenuh penuh atau putih murni `#FFFFFF`.

## Tipografi
- Judul/pertanyaan papan: **Cabin Sketch 700** (huruf berongga seperti kapur), 90-230 px.
- Isi, label, dan caption: **Kalam 700** (tulisan tangan guru), 40-84 px; di bawah 66 px pakai tekstur kapur yang lebih halus supaya tetap terbaca.
- Kata kunci diberi warna kapur lain (mis. "Kenapa langit **BIRU?**" dengan BIRU biru `#79C6EA`), sering digaris bawahi dengan garis gelombang.
- Lebar tulisan maks ±960 px (taksiran lebar: 0,5 × ukuran × jumlah huruf untuk Kalam, 0,56 untuk Cabin Sketch).

## Gerak & kamera
- Garis menggambar dirinya: jalur buatan tangan (garis bergoyang amplitudo ±2,4 px, di-resample) digambar sebagian sesuai progres 0-1. Garis jadi tetap "bergetar" sedikit tiap 4 frame (boil amplitudo 1,1 px).
- Tulisan muncul kiri ke kanan (topeng persegi melebar), ujung kapur di tangan guru tepat di tepi yang sedang muncul.
- Tangan guru memegang kapur muncul hanya saat ada garis/tulisan yang sedang digambar, pindah sambil terangkat di antara goresan, lalu ditarik keluar ke kanan bawah. Tidak pernah memudar transparan.
- Debu kapur rontok dari ujung kapur: titik putih r 1,4-4,6 px, umur 1,6 dtk (48 frame), α .3-.75 memudar, jatuh pelan.
- Kamera: dorongan pelan 2-3 % per papan ke titik fokus, kembali ke 1 saat hapusan. Tanpa orbit, tanpa potong keras.
- Transisi: penghapus dipegang tangan guru menyapu zig-zag dari atas ke bawah 0,8 dtk (24 frame), meninggalkan kabut kapur dan bekas samar (α .13, buram melebar arah gosokan) yang masih tampak di papan berikutnya; debu tebal rontok dari penghapus.
- Tokoh kapur (anak berambut jabrik, baju kuning diarsir): kepala lingkaran, baju trapesium, lengan dan kaki dua ruas; pose dibulatkan per 2 frame dan selalu bernapas. Pose siap: melihat ke atas, menggaruk kepala, menunjuk atas/kanan/kiri, menaungi mata, bersorak, melambai. Ekspresi: penasaran, bingung (alis miring sebelah), wow (mata besar, mulut O), senang, nyengir. Digambar ulang garis per garis di tiap papan baru (0,33-0,47 dtk).

## Tempo & struktur
Video 35-60 dtk, beat 3-4 dtk (45 dtk ≈ 12-14 beat), ±2,3 kata/dtk. 6-8 papan, tiap papan 5-8 dtk (2 beat: pertanyaan/pernyataan, lalu gambar/jawaban).
- Hook 0-2 dtk: papan pertama dibuka dengan pertanyaan yang sedang ditulis (kata pertama sudah tampil di frame 0), tokoh sudah bingung menatap ke atas.
- Isi: tiap papan baru dibuka dengan judul/pertanyaan baru (rehook). Gambar diagram muncul tepat saat narator menyebutnya; ekspresi tokoh berubah mengikuti informasi (bingung → kaget → senang).
- Satu papan "aha" ±4 dtk dengan warna paling banyak dan tokoh bersorak.
- Penutup: papan ringkasan 1-2 baris + tokoh nyengir; papan terakhir tidak dihapus.

## Caption & teks layar
- Tulisan papan (judul y 330-520, isi/label y 600-1300) = kata kunci yang ditulis tangan guru, bukan seluruh narasi.
- Caption dari `transcript.json` digambar sebagai **tulisan kapur Kalam 700, 58 px, putih kapur `#F1EFE4`** bertekstur kapur halus, tanpa kotak, satu baris 2-5 kata, pusat y ±1460, tengah x 540, lebar maks 860 px. Kata yang sama dengan kata kunci papan memakai warna kapur kata kunci itu.
- Kata caption muncul cepat kiri ke kanan (0,12 dtk per kata, tanpa tangan) di waktu katanya. Caption digambar paling akhir, tetap terbaca saat penghapus lewat.
- Tokoh berdiri di garis tanah y ≤ 1330 sehingga caption tidak pernah menimpa kepala; tulisan papan juga tidak boleh menimpa kepala tokoh.
- Rak kapur kayu dengan 4 batang kapur warna dan penghapus di bawah (y ±1780-1880), di luar zona aman, hanya hiasan. Zona aman: atas 180, bawah 1540, kiri 70, kanan 930.

## Suara
- Speko: gaya **ceria** (guru ramah yang bersemangat menjelaskan); **tenang** untuk pelajaran yang lebih serius.
- Musik ringan (ukulele/piano pizzicato, lo-fi pelan), ±15 dB di bawah suara.
- SFX penting: gesek kapur setiap kali tangan guru menulis/menggambar (panjangnya mengikuti goresan), ketuk kapur untuk titik/tanda tanya, sapuan penghapus untuk transisi, "ding" kecil di jawaban/papan aha.

## Wajib
- Semua gambar adalah goresan kapur bertekstur (butir pecah-pecah, tepi sedikit bergerigi), bukan bidang warna penuh.
- Bidang kecil-sedang diwarnai dengan arsiran zig-zag; arsiran lebar (kapur dimiringkan) hanya untuk pita lebar seperti rumput.
- Hook berupa pertanyaan yang sedang ditulis; tiap papan dibuka judul/pertanyaan baru.
- Tokoh: dua lengan, dua kaki, kaki menapak di garis tanah (untuk bumi melengkung hitung dari busur).
- Tangan guru ada di titik yang sedang digambar; jadwalkan goresan berurutan, hiasan sekunder tanpa tangan.
- Transisi hanya lewat penghapus; bekas hapusan samar tetap α .13.
- Sisakan ruang kosong; tiap fakta dan angka dicek dua sumber.

## Jangan
- Jangan garis lurus sempurna seperti vektor; semua jalur bergoyang tangan.
- Jangan tulisan di bawah 40 px atau lebih lebar dari ±960 px.
- Jangan tangan guru melompat ke dua tempat sekaligus atau menggantung transparan.
- Jangan arsiran lebar untuk bidang kecil (jadi seperti semut TV).
- Jangan papan penuh coretan; jangan potong keras; jangan bekas hapusan dinaikkan sampai papan baru terlihat kotor.

## Membangun di motlab
- Pakai **2D canvas**. Papan, bingkai, dan rak dirender sekali ke kanvas cadangan; tiap frame: papan → bekas hapusan → goresan → debu → tangan guru → penghapus → caption.
- Port dari `asli/kode/kapur/kit/`:
  - `palette.ts` (`BOARD`, `CHALK`, `WOOD`, `FELT`), `geom.ts` (`line`, `poly`, `arc`, `circle`, `wave`, `arrowWings`, `hatch`, `ring`, `boil`, `slice`, `wobble`/`resample`).
  - `chalk.tsx` (`stroke`, `hatchFill`, `shade`, `write` dengan markup warna `[blue:KATA]`, `ChalkLayer`: urutan sisi/halo/utama/halus, debu dari ujung, tangan `Tip`), `Kid.tsx` (`kid()`, `POSE`, `poseAt`, `exprAt`, `alive`), `Board.tsx` (papan, bingkai, rak, `EraserBlock`, `ChalkStick`), `Lesson.tsx` (`SceneDef` `{dur, wipe: 24, focus, build}`, dorongan kamera, `wipePath` zig-zag, `GHOST` .13).
  - `defs.tsx` berisi resep tekstur (filter SVG `kp-chalk`, `kp-chalk-fine`, `kp-halo`, `kp-side`, `kp-ghost`, `kp-board-mottle`, `kp-board-grain`, `kp-wood`). Contoh papan: `stories/langit.tsx`.
- Tekstur kapur di canvas (lebih cepat dari filter SVG): buat sekali kanvas "butir" 1080 × 1920 dari noise ber-seed (lubang-lubang kecil, menempel di papan, tidak berkedip). Gambar semua goresan ke lapis kapur, lalu `globalCompositeOperation = 'destination-in'` dengan kanvas butir; halo debu = salinan lapis kapur `ctx.filter = 'blur(5px)'` α .25. Bekas hapusan = papan sebelumnya `blur(11px)` α .13.
- Tulisan muncul: `ctx.save(); ctx.rect(kiri, atas, lebar × p, tinggi); ctx.clip(); fillText(...)`. Garis muncul: gambar polyline sampai panjang p × total.
- Caption: ganti `draw()` di `scenes/caption.js` dengan Kalam kapur di y ±1460 (pakai tekstur butir yang sama).
- Font: unduh Cabin Sketch `wght@700` dan Kalam `wght@700` ke `assets/fonts/` (lihat `references/fonts.md`); tunggu `document.fonts.load('700 120px "Cabin Sketch"')` dan `'700 58px "Kalam"'` di `window.ready`.
- Performa: ringan. Goresan yang sudah selesai di papan aktif disimpan di kanvas cadangan (boil cukup 4 versi bergiliran); hanya goresan yang sedang ditulis, debu, dan tangan yang digambar ulang.

## Contoh frame
- `asli/contoh-1.jpg` — tiru: papan hijau gelap berbingkai kayu; awan satu goresan dan matahari kuning diarsir di atas; "Kenapa langit" Cabin Sketch putih + "BIRU?" besar biru dengan garis gelombang di bawahnya; "tapi waktu senja kok" Kalam putih; "JINGG..." jingga sedang ditulis oleh tangan guru berlengan biru yang memegang kapur jingga, debu kapur rontok; anak kapur jabrik berbaju kuning diarsir berdiri di garis tanah dengan mulut "O"; rak kapur dengan kapur warna dan penghapus di bawah.
