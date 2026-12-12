# Gaya 18 — Wayang Kelir

Ringkas: Cerita dimainkan sebagai pertunjukan wayang kulit di atas kelir (layar kain krem) yang diterangi satu blencong. Tokoh, hewan, dan tempat adalah lembaran kulit berukir: tatahan benar-benar berlubang sehingga cahaya tembus, diwarnai sunggingan bertingkat dan prada emas, bersendi paku kuningan, dipegang gapit dan tuding. Bayangan berlubang yang jatuh di kain adalah separuh gambarnya: tegas, gelap, ikut berkedip dengan api, dan membesar saat boneka diangkat ke lampu. Di atas ada plangitan beludru merah, di bawah palang kayu caption dan sisi dalang (cempala, kepyak, gong) yang ikut bereaksi.

Cocok untuk: dongeng rakyat, fabel, legenda Nusantara, sejarah singkat yang diceritakan, pesan moral, konten budaya. Tidak cocok: produk modern, data/angka rinci, tutorial, topik yang butuh benda realistis.

## Palet
- Kain kelir `#f6e7c4` / lajur `#efdcb2`, tenun halus; lampu hangat (multiply radial tengah → tepi) `#fff0d2` → `#d99a52` → `#4a200a`
- Lampu tegang `#ead8b8` → `#8a6a4a` → `#1e120e`; fajar biru `#9fb0d4` → `#4b5a86` → `#141a33`; malam tengah `#ffd88a`; seram tepi `#05040a`
- Bayangan `#120906` α .86 (inti tajam + penumbra lembut); garis luar boneka `#1c0f08`
- Prada emas `#fff2b8` `#e8b648` `#b7791f`; sunggingan merah `#f6c46a` `#d8662c` `#8a2a1f`; indigo `#e8c46a` `#6fa3b8` `#2c587a`
- Hijau daun/buaya `#3a7a42` `#3f6b3c`, pita `#f0dc8a` `#86b070` `#2a4a26`; air `#2f7a86`, pita `#d8f2e0` `#7cc4b8` `#3f8f98`
- Awan mega mendung isi `#f4f1e2`, pita ke luar `#d6e6ea` `#a4c4d6` `#6c94ba` `#34557f`; kancil `#b8732e`, pita `#fff0b0` `#e9a84a` `#8a4a16`
- Kayu/tanah `#7a4a22` `#6a4020` `#4a2a12`; plangitan beludru `#120604` → `#4a0f0a`, rumbai `#7a1a10`

## Tipografi
- Caption: **Cormorant Garamond 600 italic**, maks 58 px, mengecil otomatis supaya satu baris (`min(58, 1750 / jumlah huruf)`), warna `#f6dc98`, glow emas `rgba(255,190,90,.35)` blur 18 px + bayangan `#2a1206` 2 px ke bawah, jarak huruf 0,5 px.
- Huruf di benda (angka hitungan, papan nama, judul): **Cinzel 700**, emas prada.
- Ornamen gunungan kecil emas di kedua ujung palang caption.

## Gerak & kamera
- Tata panggung tetap: kelir x 24-1056, y 262-1390; blencong tergantung di (540, 196) dengan api berkedip; palang caption y 1396-1496; sisi dalang y 1500-1920.
- Kamera = memperbesar kelir saja: kunci `{cx, cy, s}` ber-easing sinus, skala dicampur logaritmik. Dekat s 1,2-1,3, sedang 0,9-1,05, lebar tidak pernah di bawah 0,8. Menyusuri tempat = geser `cx` pelan. Hentakan = guncang kecil yang reda dalam 0,3 dtk.
- Gerak dalang: boneka meluncur, sendi berayun di paku, sentakan badan, getar, lompat. Membalik arah = `face` 1 → 0 → -1 dalam 0,3-0,4 dtk (boneka menipis sesaat).
- Lengan dan kaki dua ruas melengkung (busur ikut arah tekuk siku), meruncing, jangkauan maks 0,985 sehingga siku selalu sedikit menekuk. Tangan relatif lengan bawah dibatasi ±70°.
- Kepala selalu profil; ekspresi dari mata (kaget, licik setengah tertutup, tertawa melengkung), alis, rahang berengsel, telinga bersendi, kepala menunduk/mendongak.
- Bayangan: adegan digambar dua kali; salinan bayangan diperbesar 1,075× dari titik lampu dan digeser 10 px; inti blur 1,6 px (tatahan tetap terbaca) + penumbra blur 13 px α .5. `Depth z` (0-1) untuk momen besar: bayangan membesar (1 + 0,45z) dan kabur (blur 9z).
- Kedip api: dua noise lambat (0,06 dan 0,17 per frame), bukan strobo. Debu halus melayang di berkas cahaya.
- Transisi: pembuka = gunungan dicabut 0,33 dtk (10 frame) sementara aksi sudah berjalan; ganti tempat = gunungan menyapu 1,3 dtk (40 frame) + kelir meredup; penutup = gunungan ditancapkan di 1 dtk terakhir.

## Tempo & struktur
Video 35-60 dtk, beat 3-4 dtk (45 dtk ≈ 12-14 beat), narasi ±2,2 kata/dtk, 2-3 tempat saja.
- Hook 0-2 dtk: gunungan tercabut memperlihatkan aksi yang sudah berjalan (tokoh terancam, lari, diterkam), caption kalimat pertama sudah di palang pada frame 0.
- Isi: tiap beat ada kejadian baru (kemunculan tokoh, hentakan, hitungan, lompatan, balikan arah). Momen terbesar memakai `Depth` dan pukulan gong.
- Ganti tempat hanya dengan sapuan gunungan, paling banyak 2 kali.
- Penutup 4-5 dtk: tokoh di posisi akhir, kalimat pesan moral, gunungan ditancapkan, lampu menghangat.

## Caption & teks layar
- Caption dari `transcript.json` **hanya di palang kayu bawah kelir** (y 1396-1496, kiri-kanan 96 px), tidak pernah di atas boneka. Pusat teks y ±1446, di dalam zona aman (bawah 1540).
- Satu baris per frasa, maks ±38 huruf. Kata muncul satu per satu tepat di waktu katanya di transcript: naik 10 px + memudar dalam 0,33 dtk (easeOutCubic). Kata hitungan ("satu, dua, tiga") memantul 1,18× sesaat.
- Ganti frasa: baris lama memudar 0,27 dtk. Palang selalu ada.
- Angka/papan nama di dunia (Cinzel emas) diletakkan di ruang kosong kelir, tidak menutupi tokoh.

## Suara
- Speko: gaya **tenang** (pendongeng/dalang yang hangat), naik ke **serius** saat bagian tegang. Jeda kecil sebelum kalimat kunci.
- Musik gamelan lembut (laras slendro: saron, bonang, kendang pelan), ±14 dB di bawah suara; naikkan tempo kendang di bagian tegang.
- SFX sinkron dengan sisi dalang: ketukan cempala di setiap aksi penting, gemerincing kepyak untuk gerak cepat/lompatan, gong di pembuka, momen terbesar, dan penutup; desir kain saat gunungan menyapu.

## Wajib
- Satu sumber cahaya (blencong di atas tengah); semua warna lewat satu lapis multiply radial.
- Setiap boneka punya bayangan tegas di kain dengan α ≥ .8 (jangan dipucatkan).
- Tatahan benar-benar berlubang (cahaya dan bayangan berlubang), sunggingan bertingkat dari tepi ke dalam, prada emas, paku kuningan di sendi.
- Lengan/kaki melengkung, siku selalu sedikit menekuk. Hitung anggota: dua lengan manusia, empat kaki hewan (dua kaki jauh lebih gelap), tidak dobel.
- Tuding dan gapit tidak memotong wajah atau aksi utama; ujung gapit badan di dalam siluet; air depan/tanah menutup batang bawah.
- Isi bagian atas kelir dengan awan mega mendung, burung, atau pohon; ruang kosong maks ⅓ layar. Moncong/tangan berjarak ≥ 40 px dari tokoh lain.

## Jangan
- Jangan lengan lurus kaku seperti tongkat.
- Jangan ruang 3D, garis tinta komik, atau piksel; kedalaman hanya dari boneka + bayangan + jarak ke lampu.
- Jangan caption di atas kelir atau menutupi boneka.
- Jangan rumpun daun dari rangkaian lingkaran (pakai satu siluet bergerigi); jangan renda seperti raster komik (pakai pola belah ketupat + bulat + bulan sabit).
- Jangan kedip lampu cepat seperti strobo; jangan kamera lebar di bawah s 0,8.
- Jangan crossfade antar tempat; pakai gunungan.

## Membangun di motlab
- Pakai **2D canvas** (tanpa three.js). Path SVG asli bisa dipakai langsung lewat `new Path2D("…")`.
- Port dari `asli/kode/wayang/`:
  - `kit/core.tsx`: `Part` (siluet `d`, deret lubang `perfs`, lubang `holes`, renda `lace`, tepi gerigi `scallop`, sunggingan `bands`, lukisan `over`), `Rivet`, `Rod`/`routeRod` (tuding menghindari lingkaran `avoid`), `Gapit`, `ik2`, `PAL`, `BANDS`. Di canvas: gambar tiap bagian ke kanvas boneka; lubang = `globalCompositeOperation = 'destination-out'`; sunggingan = `clip()` ke siluet lalu `stroke` berlapis (lebar besar → kecil, warna luar → dalam); prada = gradien linear 3 warna emas.
  - `kit/carve.ts`: pola tatahan (`circ`, `petals`, `diamond`, `leaf`, `sawtooth`, `slitGrid`, `dotRow`).
  - `kit/arm.tsx`: `limbSeg`, `PuppetArm`, `solveArm` (lengan/kaki melengkung + tuding).
  - `kit/stage.tsx`: `STAGE`, `camKeys`, `shake`, `flicker`, `World` (dua kali gambar: bayangan + warna), `Depth`, `KelirCloth`, `KelirLight`, `Debu`. `kit/frame.tsx`: plangitan, `Blencong`, palang caption, sisi dalang yang bereaksi `hits`. `kit/gunungan.tsx`: `Gunungan`, `gunPull`, `gunSweep`, `gunPlant`.
  - Tokoh: `kit/kancil.tsx` (hewan berkaki empat, kaki IK), `kit/buaya.tsx` (rahang berengsel, `sink`), `BuSari.tsx` + `poses.ts` + `Props.tsx` (manusia berkerudung memegang teko, warung), `Kucing.tsx`. Tempat: `kit/alam.tsx` (air depan/belakang, `Tepian`, `Pohon` dengan `blob`, `Gelagah`, `Awan`, `Burung`, `LatarHutan`, `Cipratan`, `Angka`). Koreografi contoh: `stories/kancil.tsx`.
- Bayangan di canvas: gambar lapis boneka ke kanvas cadangan, lalu gambar ulang sebagai siluet (`source-in` isi `#120906`) dengan transform skala 1,075 dari (540, 196) + geser 10 px, dua kali: `ctx.filter = 'blur(1.6px)'` α .86 dan `blur(13px)` α .5. Baru setelah itu boneka berwarna, lalu lapis cahaya `multiply` radial dari blencong.
- Caption: ganti `draw()` di `scenes/caption.js` dengan gaya palang ini (font, warna, glow, kata muncul satu per satu dari waktu kata transcript).
- Font: unduh Cormorant Garamond `ital,wght@1,600` dan Cinzel `wght@700` ke `assets/fonts/` (lihat `references/fonts.md`); di `window.ready` tunggu `document.fonts.load('italic 600 58px "Cormorant Garamond"')` dan `'700 60px "Cinzel"'`.
- Performa: tembolok (cache) bagian statis (kain, plangitan, pohon, tepian, gunungan, sisi dalang) di kanvas cadangan sekali di awal; tiap frame hanya boneka yang bergerak digambar ulang. Blur hanya untuk lapis bayangan (area kelir), bukan seluruh frame.

## Contoh frame
- `asli/contoh-1.jpg` — tiru: kancil kulit cokelat berukir titik dengan paku sendi dan tuding hitam berdiri di tepian tanah, bayangannya gelap di kain; buaya hijau berpita emas timbul di air hijau tua berombak keriting; pohon daun berukir di kiri atas, siluet hutan buram di belakang; plangitan beludru merah dengan blencong emas menyala di atas; palang caption gelap berhias gunungan kecil "Kancil harus menyeberang sungai..." italic emas; sisi dalang (kendang, cempala, gong) di bawah.
