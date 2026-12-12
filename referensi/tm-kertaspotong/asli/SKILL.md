---
name: typemotion-kertaspotong
description: TypeMotion gaya Kertas Potong Berlapis. Video vertikal gaya kertas potong berlapis (layered paper-cut): dunia dari lembar-lembar kertas yang ditumpuk dengan tepi potong tangan, serat kertas, bayangan lembut antar lapis, kabut kedalaman, dan kamera paralaks yang menembus lapisan, dibuat dengan Remotion (SVG murni). Pakai saat diminta "video gaya kertas potong", "kertas berlapis", "paper cut", "animasi kertas", "layered paper", "paper-cut style", "papercraft parallax", "diorama kertas 2D", "shadow box", atau cerita dongeng/haru yang ingin terlihat seperti buku pop-up atau ilustrasi kertas. Cocok untuk dongeng rakyat, legenda, kisah haru, cerita alam dan hewan, cerita anak, puisi atau kutipan puitis bergambar.
---

# Kertas Potong Berlapis

## 1. Yang dihasilkan

- Video 1080x1920, 30 fps, MP4, dibuat dengan Remotion + React, gambar SVG murni (tanpa gambar dari luar).
- Tiap benda adalah lembar kertas potong: tepi bergerigi halus, serat dan noda kertas, garis terang di tepi atas,
  bayangan jatuh ke lapis di belakangnya, lapis jauh pucat berkabut. Kamera paralaks: lapis dekat bergerak lebih jauh.
- Teks layar = kartu kertas krem bertulisan tangan (Caveat); kata menebal satu per satu mengikuti waktu ucapan.
- **Gambar dan animasi saja.** Suara narator, dialog, efek bunyi, dan musik dibuat TERPISAH oleh pembeli lalu
  digabung (misalnya dengan ffmpeg). Kartu teks memakai waktu per kata (`words("...", [frame,...])`), jadi tinggal
  menyamakan angka frame dengan rekaman VO-mu.
- Cerita contoh: `stories/paus.tsx` "Nelayan Kecil dan Paus" (34,7 dtk): badai malam, perahu terbalik, anak tenggelam,
  mata paus terbuka di kegelapan, paus mengangkatnya ke fajar, bekas luka jaring di sirip, kilas balik sepia, reuni.
- Cerita uji darat: `stories/uji-layangan.tsx` "Layangan Sari" (11 dtk): tali layangan putus di sawah bertingkat,
  layangan nyangkut di tanduk kerbau, kerbau mengembalikannya.
- Still `Sampul` 1080x1350 untuk thumbnail feed. Pilot lama: `stories/pilot-paus.tsx` (berdiri sendiri, tidak memakai kit).

## 2. Pasang

1. Salin folder `template/` di dalam skill ini ke folder project baru.
2. Di folder itu jalankan `npm ci` (Node 20.19+ atau 22.13+). ffmpeg harus ada di PATH.
3. Cek contoh:
   `node node_modules/@remotion/cli/remotion-cli.js still src/styles/kertaspotong/entry.tsx Contoh out/kertaspotong/f300.png --frame=300 --gl=angle`
   Buka PNG-nya. Kalau terlihat laut gelap berlapis dengan mata paus dan kartu teks krem, pemasangan beres.

## 3. Membuat cerita baru

1. **Tulis cerita dulu dalam 4-8 beat** (siapa, berbuat apa, di mana, twist/akhir) dan **minta persetujuan pengguna**
   sebelum menggambar. Sertakan kalimat teks layar per beat dan perkiraan detik.
   - Hook = AKSI di 2 detik pertama, terlihat sejak frame 0 (ombak menghantam, tali putus, benda jatuh), bukan judul diam.
   - Rehook tiap 3-4 detik: kejadian baru, kilat, benda nyangkut, mata terbuka, potongan kertas berhamburan.
2. Pecah beat menjadi adegan (`Shot1`, `Shot2`, ...) dengan rentang frame. Ganti adegan dengan dissolve 12-18 frame
   (opacity bertumpuk), `PaperWipe` (sapuan kertas sobek, untuk kilas balik/ganti tempat), atau `Flash` (kilat/keluar air).
3. Salin `stories/uji-layangan.tsx` (pendek, darat) atau `stories/paus.tsx` (panjang, laut) menjadi `stories/<nama>.tsx`.
   Pakai komponen dari `kit/` saja.
4. Susun tiap adegan dari JAUH ke DEKAT, tiap lapis satu `<Paper>` di dalam `<g transform={cam(d)}>`:
   langit (gradasi, tanpa Paper) -> matahari/awan -> gunung/tebing jauh (haze 0.2-0.4) -> lapis tengah -> tanah tempat
   tokoh -> tokoh -> lapis paling depan (rumput/padi/rumput laut besar, shadow 16-20) -> partikel.
   Kamera: `focusCam({ q: titikDunia, s: titikLayar, zoom })` untuk mengikuti tokoh, atau `parallax()`.
5. Tempat:
   - Laut: `DawnBack` (fajar lengkap), `waveStrip`, `cliff`, `ridge`, `cloudBank`, `Kelp`, `SeaFan`, `Jelly`, `Fish`.
   - Darat: `mountain`, `Terrace` (sawah bertingkat + air + padi), `Dike` (pematang), `RiceRows`, `Palm`, `Cloud`,
     `SunDisc` (juga bulan), `Bird`, `WindStreaks`.
   - Tempat lain (hutan, kota, gua): tiru pola `kit/land.tsx`: tepi atas dari `sin()` + `hash(seed)`, isi sampai bawah,
     satu warna rata per lapis, makin jauh makin pucat.
   - Adegan hangat/darat: bungkus semuanya dengan `<PaperTheme shadowColor={LAND.shadow} hazeColor={LAND.sky1}>`
     supaya bayangan kertas coklat-ungu, bukan biru laut.
6. Tokoh manusia: `Kid` (asal = pinggul, menghadap kanan). Beri titik tangan `hN/hF` dan kaki `fN/fF` di koordinat
   lokal; siku dan lutut dihitung sendiri. Tokoh baru = `look={{ ...RAKA, shirt, pants, hair, hairStyle: "long" }}`.
   Lari/jalan: `runCycle(f * 0.42)`; tambahkan `bob` ke y. Menghadap kiri: bungkus `scale(-1 1)`.
   Ekspresi: `scared | calm | closed | awe | smile | talk | cough` (+ `talk` 0..1 untuk mulut, `tear`, `wet`).
   Memegang benda: hitung titik benda di dunia, ubah ke lokal tokoh (lihat `toSari()`/`toKid()`), lalu jadikan sasaran tangan.
   Duduk di dalam benda: `part="legs"` -> benda -> `part="body"`.
7. Hewan: salin pola `Kerbau` (empat kaki: dua jauh gelap di belakang badan, dua dekat di depan; kepala berputar di
   `NECK`; `kerbauToWorld()` untuk titik dunia seperti tanduk/hidung) atau `Whale` (badan + lapis sisi + sirip berengsel).
8. Teks: `<Caption f from to y lines={[words("Kalimat satu", [f1, f2]), ...]} />`, maksimal 2 baris x ~20 huruf,
   ukuran 92. `tone="kid"` = kartu jingga untuk dialog tokoh. `Label` = merek kecil (taruh di y 1400-1450).
9. Daftarkan di `entry.tsx` (`Composition` dengan `durationInFrames`), render still di 6 frame, periksa, baru render penuh.

## 4. Aturan yang paling sering dilanggar (periksa tiap still)

- Semua benda dibungkus `<Paper>`; tiap Paper punya `id` unik. Benda yang keluar dari `region` Paper terpotong:
  pakai region besar (`BIG`/`WIDE`/`TALL`) untuk lapis latar, region lokal untuk tokoh.
- Kedalaman harus terbaca: lapis jauh pucat + haze, lapis dekat gelap + bayangan besar. Jangan semua lapis satu nada.
- Hitung anggota tubuh: manusia dua lengan dua kaki, hewan empat kaki. Tangan benar-benar di benda yang dipegang
  (jangkauan lengan Kid 94 satuan lokal; lebih jauh = tangan melayang, dekatkan bendanya).
- Kaki utuh berdiri di tanah, atau terpotong JELAS oleh lapis air/rumput di depan. Tidak ada kaki melayang.
- Tiap tokoh beraksi di tiap adegan (berlari, meraih, kaget, berkedip, mendengus); ekspresi sesuai situasi.
- Teks di y 300-1450 layar dan tidak menutupi benda utama (layangan, mata, wajah). Ingat kamera: dengan `focusCam`
  cek pakai `focusToScreen()`.
- Hook terlihat di frame 0: kartu teks pertama mulai `from: -6` supaya sudah tampil di frame 0.
- Semua gerak dari nomor frame (`useCurrentFrame`, `ramp`, `lerp`, `Math.sin(f*...)`, `hash(seed)`), tanpa `Math.random()`.
- Nama tokoh, tempat, merek fiktif.

Cara periksa: render 6 still dengan `--scale=0.5`, gabungkan jadi satu lembar kontak, lihat juga seukuran layar HP.

## 5. Perintah render

```
node node_modules/@remotion/cli/remotion-cli.js still src/styles/kertaspotong/entry.tsx Contoh out/kertaspotong/f300.png --frame=300 --gl=angle --scale=0.5
node scripts/render.mjs Contoh out/kertaspotong/contoh.mp4 --entry=src/styles/kertaspotong/entry.tsx --concurrency=2
node node_modules/@remotion/cli/remotion-cli.js still src/styles/kertaspotong/entry.tsx Sampul out/kertaspotong/sampul.png --gl=angle
```

Jalankan `node` langsung (bukan `npx`). Pilot cepat: tambahkan `--frames=0-90` pada render.
Lembar kontak: `ffmpeg -i f1.png -i f2.png ... -filter_complex hstack=inputs=6 sheet.jpg`.
Gabung suara buatanmu: `ffmpeg -i video.mp4 -i suara.wav -c:v copy -c:a aac -shortest jadi.mp4`.
Filter kertas berat: satu frame 1-3 detik; video 35 detik dengan concurrency 2 kira-kira 20-40 menit.

## 6. Rujukan

Palet, tipografi, aturan bentuk, gerak, tekstur, larangan, jenis cerita yang cocok, dan peta file ada di `references/STYLE.md`.
