---
name: typemotion-baktruk
description: TypeMotion gaya Lukisan Bak Truk. Video vertikal gaya lukisan bak truk Indonesia: cat enamel jenuh, garis hitam tebal, sapuan highlight, huruf tukang lukis dengan outline dan bayangan blok, bingkai pita kuning dengan belah ketupat merah-hijau, pita garis tiga warna, baut krom, dan bintik cat, tempat lukisan di bak truk, papan nama warung, gerobak, atau becak hidup dan tokohnya bisa keluar dari bingkai, dibuat dengan Remotion (SVG murni). Pakai saat diminta "video gaya lukisan bak truk", "gaya bak truk", "lukisan truk", "gaya papan warung", "gaya spanduk/plang tukang lukis", "sign painting", "truck art", "hand-painted sign style", "Indonesian truck art video", "lettering tukang cat", atau animasi slogan lucu. Cocok untuk komedi jalanan, humor sehari-hari Indonesia, cerita papan nama warung/UMKM, slogan dan plesetan, tokoh maskot di kendaraan atau papan, promo usaha kecil dengan maskot.
---

# Lukisan Bak Truk

## 1. Yang dihasilkan

- Video 1080x1920, 30 fps, MP4, Remotion + React, semua digambar dengan SVG dari kode (tanpa gambar dari luar).
- Dunia lukisan tukang cat: lukisan berbingkai yang hidup, tokoh maskot berakting (bicara, menunjuk, menampar bingkai,
  keluar dari lukisan), slogan yang hurufnya copot lalu tersusun jadi slogan baru, tulisan latin yang dicat ulang kuas.
- Cerita contoh: `stories/macan-bak-truk.tsx` "Macan di Bak Truk" (30,7 detik). Saat macet, macan lukisan di bak truk
  memarahi mobil di belakangnya, mengganti slogan truknya sendiri, teriak lewat TOA, lalu ketinggalan truknya dan
  numpang jadi lukisan di kap mobil kita. Video dengan suara: `contoh.mp4`.
- Pilot pendek: `stories/pilot.tsx` (9 detik, kepala macan saja, kamera mundur ke truk utuh).
- Cerita uji (dibuat hanya dari skill ini): `stories/uji-papan-warung.tsx` (11 detik, papan nama warung di malam hari).
- Still `Sampul` 1080x1350 untuk thumbnail feed.
- **Skill ini hanya gambar dan animasi.** Suara (VO, musik, efek) dibuat terpisah lalu digabung sesudah render.
  Teks layar sudah dipecah per potongan kalimat (`CAPS`) dan mulut tokoh punya jendela bicara (`TALK`), jadi mudah
  disamakan dengan VO pengguna: geser angka frame-nya saja.

## 2. Pasang

1. Salin folder `template/` di dalam skill ini ke folder project baru.
2. Di folder itu jalankan `npm ci` (Node 20.19+ atau 22.13+).
3. Cek contoh:
   `node node_modules/@remotion/cli/remotion-cli.js still src/styles/baktruk/entry.tsx Contoh out/baktruk/f120.png --frame=120 --gl=angle`
   Buka PNG-nya. Kalau terlihat bak truk kayu berlukisan macan dengan slogan "SABAR, BOS!", pemasangan beres.

## 3. Membuat cerita baru

1. **Tulis cerita dulu** dalam 4-8 beat (siapa tokoh lukisannya, di mana lukisan itu ditempel, apa yang dia lakukan,
   twist) dan **minta persetujuan pengguna** sebelum menggambar.
   - Hook di 2 detik pertama = aksi di frame 0 (tamparan ke bingkai, teriakan, benda jatuh, lampu mati), bukan judul diam.
   - Rehook tiap 3-4 detik: kalimat baru, slogan berganti, benda baru keluar dari lukisan, bunyi, ekspresi berubah.
   - Mainkan ciri gaya: tokoh sadar dia lukisan, slogan/plesetan berubah, tokoh keluar bingkai, tulisan dicat ulang.
2. **Pecah kalimat** per potongan pendek (maks ±24 huruf per papan) dan tentukan frame-nya: daftar `CAPS`
   (`{ a, b, t, k, who }`) dan jendela mulut `TALK` (`[mulai, akhir]`). Kalau VO sudah ada, isi dari timing VO.
3. **Salin** `stories/uji-papan-warung.tsx` (cerita pendek, mudah dibaca) atau `stories/macan-bak-truk.tsx`
   (cerita panjang dengan kamera dan beberapa adegan) menjadi `stories/<nama>.tsx`. Pakai komponen `kit/`.
4. **Tempat lukisan**:
   - Papan nama, gerobak, becak, dinding: `PaintedBoard` (kayu + bingkai + pita garis + baut + bintik) dengan
     `panel={(a) => ...}` sebagai isi lukisan (mis. `Landscape`, `BandSky`, atau gambar sendiri) dan `inner` untuk tokoh.
   - Truk dari belakang: `Truck` (panel 120,700 840x700; slogan y 655; tulisan latin y 1490).
   - Latar luar: `Road` (jalan senja), atau bidang rata + `Grain`. Kap mobil POV: `Bonnet` / `BonnetBig`.
5. **Tokoh**:
   - Macan siap pakai: `Tiger` + `basePose(f)`.
   - Tokoh baru: salin pola `Tiger` di `kit/characters.tsx` (lihat komentar di atasnya) atau contoh `Jago` di cerita uji:
     badan path + `Legs`, kepala path + bayangan rata di-clip + `Highlight`, wajah `Eye`/`Brow`/`Mouth`, lalu dua `Arm`
     paling akhir (`color` = warna tokoh). Semua akting lewat satu fungsi `pose(f)` yang mengembalikan objek pose.
   - Tangan memegang benda: gambar benda (`Brush`, `ToaSide`, `PaintCan`...) di titik tangan, lalu `Arm` sesudahnya.
   - Mulut: `open = talk(f, TALK)`; mulut hanya bergerak saat tokoh itu bicara.
6. **Huruf**: slogan `Letter` / `SwapLetter` (berganti huruf demi huruf), tulisan latin `ScriptLine` / `ScriptWipe`
   (dicat ulang kuas). Caption layar: `SignCaption` (papan hitam huruf kuning; `k: "alt"` tokoh kedua dengan `who`,
   `"sfx"` bunyi, `"shout"` teriak). Label akun/merek di pojok: `CornerTag`.
7. **Kamera dan transisi**: satu `<g transform>` (translate + scale + getar `shake`) di atas seluruh adegan, gerak
   20-40 frame ease in-out. Kejauhan di jalan: `persp(z, lajur)`. Ganti adegan: `PaintSplat` (cipratan cat) atau
   kamera mundur/maju, jangan potong keras.
8. Daftarkan di `entry.tsx` (`Composition` dengan `durationInFrames`, 30 fps, 1080x1920).
9. Render still di 6 frame, periksa (bagian 4), baru render mp4. Untuk cerita panjang render pilot `--frames=0-90` dulu.

## 4. Aturan yang paling sering dilanggar (periksa tiap still)

- Warna hanya dari `C` (cat enamel rata) + bayangan rata gelap + highlight terang; gradasi hanya langit `sky`, krom,
  lampu, kap mobil. Jangan blur, jangan gradasi di tokoh.
- Semua bentuk punya outline hitam `OUT` (9); detail 5-7. Tokoh dan benda dalam grup `filter="url(#brush)"`;
  bidang besar ditutup `Grain` (bintik cat).
- Hitung anggota tubuh: dua lengan, dua kaki per tokoh; tangan yang memegang benda benar-benar menutup gagangnya;
  tokoh di dalam bingkai dipotong tegas oleh clip (bukan melayang).
- Tiap tokoh beraksi di tiap shot (bicara, menunjuk, mengecat, kaget) dan ekspresi sesuai situasi
  (`brow` 1 marah, -1 memelas; `eye` 1.2+ kaget).
- Teks layar (caption) di y 290-1450, tidak menutupi wajah tokoh; huruf di dalam lukisan boleh di mana saja tapi tetap
  terbaca di lebar 360 px.
- `id` clipPath unik per pemakaian (`Tiger id`, `Landscape id`, `PaintedBoard id`, `ScriptWipe id`).
- Tidak ada potong keras; semua dari nomor frame (`useCurrentFrame`), tanpa `Math.random()`.
- Merek, nama warung, plat nomor, dan tokoh fiktif.

Cara periksa: render still di 6 frame (hook, tiap beat, twist, akhir), lihat juga versi lebar 360 px
(seukuran layar HP): caption dan slogan tetap terbaca, outline tetap tebal.

## 5. Perintah render

```
node node_modules/@remotion/cli/remotion-cli.js still src/styles/baktruk/entry.tsx Contoh out/baktruk/f120.png --frame=120 --gl=angle
node scripts/render.mjs Contoh out/baktruk/contoh.mp4 --entry=src/styles/baktruk/entry.tsx --concurrency=2
node node_modules/@remotion/cli/remotion-cli.js still src/styles/baktruk/entry.tsx Sampul out/baktruk/sampul.png --gl=angle
```

Jalankan `node` langsung (bukan `npx`). Pilot: tambahkan `--frames=0-90` pada perintah render.
Cerita uji: ganti `Contoh` dengan `Uji`. Lembar kontak: `ffmpeg -i f1.png ... -filter_complex hstack=inputs=6 sheet.jpg`.
Suara: render video tanpa suara, lalu gabungkan VO/musik dengan editor atau ffmpeg
(`ffmpeg -i video.mp4 -i suara.wav -c:v copy -c:a aac -shortest akhir.mp4`).

## 6. Rujukan

Detail palet, tipografi, aturan tokoh, gerak, tekstur, larangan, jenis cerita yang cocok, dan peta file ada di
`references/STYLE.md`.
