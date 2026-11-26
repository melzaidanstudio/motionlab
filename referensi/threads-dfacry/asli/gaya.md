# Gaya referensi: threads-dfacry ("Kita Bongkar" ala Animantra)
Diambil dari: 1 video, `igexport-threads-DfACRY1m_yf-1.mp4` (92,4 dtk, 720x1280, 30 fps), topik gunting.
Dibedah frame per frame (lembar tiap 1,5 dtk + frame penuh), transkrip, dan analisis audio.

## Ringkasan
Video "bongkar satu benda sehari-hari" yang terasa seperti buku ilustrasi teknis yang hidup. Dibuka dengan
kontradiksi yang bisa dilihat ("bilahnya masih tajam, tapi kertasnya cuma terlipat"), lalu janji
"rahasianya bukan di sana". Penjelasan dibagi menjadi BABAK bernomor yang tampil di HUD, setiap babak
membangun satu konsep fisika sederhana (bagian-bagian, tuas, gaya geser, rahasia sebenarnya, bonus).
Visualnya satu benda di atas meja kerja, digambar cel-shaded dengan garis tinta, dan angka di HUD
bergerak mengikuti benda. Narasi tenang, kalimat pendek, banyak jeda. Penutupnya rangkuman tiga kata
kunci, lalu kamera kembali ke shot pembuka supaya video berputar ulang (loop). Tanpa CTA yang diucapkan.

## Format
| Ciri | Referensi | Untuk kita |
|---|---|---|
| Durasi | 92,4 dtk | 60-85 dtk (batas brand 90) |
| Kata | 201 | maksimal 190 kata |
| Tempo | 3,05 kata/dtk saat bicara, 2,18 kata/dtk rata-rata | jeda banyak: default 0,35 dtk, setelah tanya 0,55 dtk |
| Kartu judul | 0-1,5 dtk cover tampil sebagai frame pertama, kata pertama di 1,8 dtk | `intro_cover.sec` 1,5 |
| Ekor | musik masih 2 dtk setelah kata terakhir | `tail` 2,0 |

## Struktur naskah (template, tiru polanya, jangan kalimatnya)
```
0,0-1,5   KARTU JUDUL   cover tampil diam (judul + kicker "KITA BONGKAR" + panah + stiker)
1,8-9     HOOK LIHAT    "Coba lihat [benda] ini. [Kondisi yang tampak baik], tapi [hasil yang mengecewakan]."
9-15      BALIK ASUMSI  "Jadi rahasia [benda] bukan di [asumsi umum]. Lalu di mana? Yuk, kita bongkar."
                         -> musik masuk + hentakan rendah tepat setelah "bongkar"
15-24     BABAK 1 DASAR "[Benda] cuma [n] bagian. [sebut bagian]. [Bagian kunci] inilah [fungsinya]."
24-37     BABAK 2 PRINSIP  satu konsep fisika (tuas/gesek/tekanan) + konsekuensi praktis "Makanya ..."
37-45     BABAK 2b      koreksi miskonsepsi "Tapi [benda] nggak [cara yang dikira] kayak [benda lain]."
45-68     BABAK 3 RAHASIA "Nah, ini rahasia sebenarnya." + detail yang tak terlihat mata + "Di situlah ..."
                         + apa yang terjadi kalau rusak ("Kalau [bagian] longgar, [hasil buruk].")
69-83     BONUS         "Terus, kenapa ada [varian benda]?" + jawaban singkat 2-3 kalimat
83-90     RANGKUMAN     "Jadi, [benda] itu bukan [asumsi]. Ia [kunci 1], [kunci 2], dan [kunci 3 yang puitis]."
90-92     LOOP          kamera kembali ke shot pembuka, musik ekor, ding lembut di frasa terakhir
```

## Gaya bahasa dan cara menyampaikan
- Narator pria, tenang, seperti guru yang sabar; tidak berteriak, tidak hype. Nada dasar sekitar 134 Hz.
- Kalimat pendek 3-10 kata, sering dipecah koma. Satu ide per kalimat.
- Kata khas: "Coba lihat", "Jadi,", "Lalu di mana?", "Yuk, kita bongkar.", "inilah", "Makanya",
  "Nah,", "Di situlah", "Terus, kenapa ...?", "Jadi, ... itu bukan ...". Sapaan "-mu" ("tenaga jarimu").
- Pertanyaan retoris diikuti jeda lalu jawaban. Angka konkret dengan satuan (mm, derajat, ×).
- Tanpa salam, tanpa "guys", tanpa CTA lisan, tanpa jualan.

## Visual dan kamera (sutradara-3d)
- Gaya 3D: **toon-hud**. Salin `templates/three/toon-hud-example.html` (sudah memuat dunia, HUD, label,
  panel skema, SFX, shot cover).
- Dunia: meja kayu cokelat (#C99A6B), cutting mat hijau bergrid (#4E9A6E, garis putih), kertas A4 putih,
  penggaris bening, pensil, sobekan kertas. Benda diletakkan diagonal.
- Kamera dari atas (top-down miring), gerak pelan, sedikit potongan (sekitar 5 transisi dalam 90 dtk).
  Tampak samping TIDAK dengan memutar kamera, tapi lewat panel skema 2D di kartu putih.
- Benda bisa "meledak" menjadi bagian-bagian (exploded view) saat babak dasar, lalu menyatu lagi.
- Bagian yang dibahas diberi warna aksen sementara (bilah jadi kuning muda, baut longgar diberi cincin merah).

## Teks di layar (script.json)
- `layout: "full"`, `style`: `captionStyle "text"`, `captionFuture "dim"`, `captionSize 48`,
  `captionMaxWords 6`, `captionMaxChars 38`, `shade "bottom"`, `captionBottom 250`, `sourceBottom 205`,
  `watermark "auto"` (otomatis nama brand dari Pengaturan), `highlight "#FFD84A"`.
- Caption: putih tebal, kata yang sedang diucapkan kuning, kata yang belum diucapkan redup, maks 2 baris.
- HUD (di scene): bar progres bersegmen per babak, label babak monospace ("BABAK 1 · DASAR"), angka hidup
  kanan atas dengan satuan dan titik warna babak.
- Header kiri atas, tebal, kata kunci distabilo kuning, berganti per gagasan (sering berupa pertanyaan).
- Label: pil putih dengan titik kuning; ukuran "gaya · 66 mm" dengan garis putus-putus; panah kuning.
- Stiker kuning bergaris hitam miring untuk momen puncak ("Putus!", "Satu titik").

## Audio
- Suara: ElevenLabs pria tenang, `speed` 0,95-1,0, `stability` 0,55, `style` 0,15. Cadangan edge
  `id-ID-ArdiNeural`, rate `+0%`.
- Musik: pad/piano hangat tanpa drum, frekuensi tinggi diredam, sekitar 5 dB di bawah suara, DIAM selama
  hook, masuk tepat setelah "Yuk, kita bongkar" (`music_from_line` = baris setelah kalimat itu), ekor 2 dtk.
  Pakai file musik bebas royalti kalau ada (`music`), atau `"ambient"` (pad sintetis bawaan).
- SFX (sekitar 25 dalam 90 dtk, pelan, tidak mendominasi):
  - `impact` rendah di awal setiap babak dan setelah "bongkar".
  - `whoosh` menanjak di transisi kamera dan exploded view.
  - `pop` saat label, pil, panel muncul.
  - `snip` saat sesuatu putus/terpotong.
  - `ding` lembut di frasa rangkuman terakhir.
  Pasang di `window.SFX` scene (waktu dari `T("kata")`) dan `sfx_auto: true` di script.json.

## Cover dan kartu judul
`intro_cover` di script.json, layout `bongkar`:
- Latar: shot cover scene (benda besar diagonal di atas mat), bagian atas memudar ke putih tulang.
- Kicker pil merah monospace: "KITA BONGKAR".
- Judul 3 baris: "[Benda] [kerja]|**bukan karena**|**[asumsi]**" (contoh pola: "Gunting motong bukan karena tajam").
- Pil hitam dari kiri: "RAHASIANYA DI SINI →" menunjuk bagian kunci (arrow_y otomatis dari pivot scene).
- Stiker miring kuning bergaris: 2 kata jawaban teka-teki ("SATU TITIK").
Cover yang sama dipakai sebagai cover Instagram (`out/intro_cover.jpg`).

## Caption Instagram
Tidak terlihat di video. Ikuti pola studio, dengan baris pertama berbentuk kontradiksi ("Bilahnya tajam, kok
kertasnya cuma terlipat?") dan CTA dari brand.json di caption (bukan di video).

## Topik yang cocok
Satu benda genggam sehari-hari dengan mekanisme tersembunyi dan miskonsepsi populer: tang, stapler,
gembok, resleting, jepit jemuran, korek gas, pembuka kaleng, kunci inggris, pemotong kuku, pulpen cetek.

## Yang tidak bisa ditiru persis
- Logo/animasi merek Animantra: diganti watermark teks akun kita.
- Musik aslinya: diganti file bebas royalti atau pad sintetis.
- Model gunting mereka sangat detail; kita membangun benda dari extrude 2D, cukup mirip pada jarak normal.

## Larangan (anti jiplak)
- Jangan membuat video gunting, jangan memakai kalimat mereka ("Gunting motong bukan karena tajam",
  "Tuas, penggeser, satu titik"), jangan memakai nama "Animantra", "KITA BONGKAR" boleh sebagai format
  generik tetapi ganti warna atau kata kalau akun ingin identitas sendiri.
