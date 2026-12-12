---
name: typemotion-voxel
description: TypeMotion gaya Dunia Kotak 3D. Video vertikal gaya Dunia Kotak 3D (voxel world): seluruh dunia dibangun dari kubus 3D bersudut membulat dengan cahaya lembut dan bayangan nyata, tokoh kotak chibi berkepala besar, kubus yang muncul satu per satu (jatuh-memantul atau dilempar melengkung), kubus yang pecah berhamburan, rig cahaya siang-sore-senja-malam, dan kamera lensa panjang yang terasa isometrik, dibuat dengan Remotion + React Three Fiber (@remotion/three). Pakai saat diminta "video gaya dunia kotak", "gaya voxel", "dunia balok", "animasi kubus 3D", "video ala game kotak", "voxel art", "voxel animation", "blocky 3D", "cube world", "block world story", "isometric voxel diorama", atau cerita anak/gamer yang ingin terlihat seperti dunia mainan balok. Cocok untuk cerita anak dan gamer, petualangan lucu dengan twist, membangun sesuatu (rumah, jembatan, kota), explainer sains sederhana (gunung api, siklus air, tata surya) dalam bentuk diorama kotak, dan intro konten gaming.
---

# Dunia Kotak 3D

## 1. Yang dihasilkan

- Video 1080x1920, 30 fps, MP4, dibuat dengan Remotion + React + three.js (@remotion/three). 100% kode: tanpa gambar,
  tekstur, atau model dari luar.
- Semua benda = daftar kubus (`Vox[]`) yang digambar sebagai InstancedMesh: ribuan kubus tetap ringan.
  Kubus bersudut membulat (bevel) dengan variasi terang-gelap kecil, matahari berbayangan + cahaya langit, kabut, bintang.
- Gerak khas: kubus **muncul satu per satu** (jatuh + memantul), **terbang melengkung** dari tangan tokoh ke tempatnya,
  **pecah berhamburan** dengan gravitasi; transisi `BlockWipe` (layar tertutup petak-petak lalu terbuka).
- Teks layar = huruf balok putih bergaris tinta dengan ekstrusi 3D; tiap kata "pop" saat diucapkan. Label TypeMotion
  kecil di atas, kartu CTA penutup.
- **Gambar dan animasi saja.** Suara narator, efek bunyi, dan musik dibuat TERPISAH lalu digabung (misalnya dengan
  ffmpeg). Waktu kata di teks layar ditulis sebagai nomor frame (`words("...", [f1, f2, ...])`), jadi tinggal
  disamakan dengan rekaman VO-mu (detik x 30).
- Cerita contoh: `stories/rumah.tsx` "Rumah Sebelum Malam" (34,3 dtk): Uli membangun rumah di bukit sebelum malam,
  mata menyala di semak, rumah goyang, twist: bukitnya punggung kura-kura raksasa, mata di semak = anak-anaknya.
- Cerita uji: `stories/uji-gunungapi.tsx` "Kenapa Gunung Api Meletus?" (11 dtk, explainer, pola terpendek untuk disalin).
- Still `Sampul` 1080x1350 untuk thumbnail feed.

## 2. Pasang

1. Salin folder `template/` di dalam skill ini ke folder project baru.
2. Di folder itu jalankan `npm ci` (Node 20.19+ atau 22.13+). ffmpeg harus ada di PATH. Butuh WebGL (`--gl=angle`).
3. Cek contoh:
   `node node_modules/@remotion/cli/remotion-cli.js still src/styles/voxel/entry.tsx Contoh out/voxel/f860.png --frame=860 --gl=angle --scale=0.5`
   Kalau terlihat kura-kura berpunggung rumput membawa rumah kecil di malam hari, pemasangan beres.

## 3. Membuat cerita baru

1. **Tulis cerita dulu dalam 4-8 beat** (siapa, berbuat apa, di mana, twist/akhir), kalimat teks layar per beat,
   perkiraan detik, dan **minta persetujuan pengguna** sebelum membuat kode.
   - Hook = AKSI di 2 detik pertama, terlihat sejak frame 0: tokoh berlari, kubus berjatuhan, sesuatu meledak/pecah.
     Teks pertama mulai `from: -2` supaya sudah tampil di frame 0.
   - Rehook tiap 3-4 detik: tempat baru (BlockWipe), kubus pecah, kilat, mata menyala, suasana berganti, kamera menyapu.
   - Akhiri dengan twist/payoff, lalu kartu CTA >= 3,5 detik (`CtaCard`, 105+ frame).
2. Salin `stories/uji-gunungapi.tsx` (pendek) atau `stories/rumah.tsx` (panjang, banyak tokoh) ke `stories/<nama>.tsx`.
   Pakai komponen dari `kit/` saja.
3. **Satu dunia, satu kamera.** Bangun semua tempat di satu `<VoxStage>`; pindah adegan dengan kunci kamera `camPath`.
   Potong keras = dua kunci berjarak 1 frame, ditutup `<BlockWipe at={frame} />` (frame potong = `at`).
   Jangan menumpuk dua ThreeCanvas (render dua kali lebih berat).
4. **Kamera** `K(target, dist, az, el, fov)`: az = putar mengelilingi target (0 = dari +z), el = tinggi (0,1 rendah
   sinematik, 0,5 isometrik dari atas), fov kecil (22-30) = lensa panjang yang terasa isometrik, 34-40 untuk dekat.
   Jarak 7-10 = wajah, 18-25 = tokoh + rumah, 40-70 = seluruh dunia.
5. **Suasana** `moodAt(f, [[0, MOODS.sore], [200, MOODS.senja], [300, MOODS.malam]])`. Tersedia `siang`, `sore`,
   `senja`, `malam`, `gua`. Malam: beri `<VoxStage rim={1.6} brighten={1.12}>` (rim light kebiruan dari belakang
   benda + gambar sedikit lebih terang) supaya tokoh terpisah dari latar dan tidak gelap. Matahari/bulan: `<SkyCube at={skyPoint(cam, dx, dy)} />` (dx/dy radian dari tengah layar).
6. **Benda** (semuanya `Vox[]`, buat sekali dengan `useMemo`, gambar dengan `<Voxels list frame />`):
   - Tanah `terrain({half, height, top})`, air `water(cells)`, `tree`, `bush`, `flowers`, `cloud`.
   - Bentuk besar: `dome(R, tinggi, datar, warna)` (bukit/cangkang/kepala), `cone(R, tinggi, kawah, warna)` (gunung),
     `box(a, b, warna)` (balok padat), `shell(a, b, warna)` (dinding berongga), `move(list, d)`.
   - Rumah siap pakai `house()` -> `floor`, `walls`, `roof`, `door`, `lights`.
   - Warna boleh fungsi `(x, y, z, isTop) => warna` untuk lapisan (rumput di atas, tanah di bawah, lava di dalam).
7. **Gerak kubus** (prop `<Voxels>`):
   - `build={{ from, every, dur, drop }}`: kubus ke-o muncul di `from + o*every` (urutan: `orderBottomUp`/`orderScatter`).
   - `build={{ ..., origin: tangan, arc: 3 }}`: kubus terbang melengkung dari titik `origin` (mis. tangan tokoh).
   - `crumble={{ from, origin, power, up }}`: pecah berhamburan dari titik `origin`.
   - `glow` di Vox (`{ p, c, glow: true }`) = kubus menyala (jendela, lava, mata) - terlihat di malam/gua.
8. **Tokoh** `<Hero pose look />` (asal = tanah di antara kaki, menghadap +z, tinggi 1,85). Tokoh baru = salin `ULI`
   dan ganti warna/`hairStyle` (`jambul`, `kuncir`, `topi`, `botak`); contoh lain `SITI`, `PAK_ILMU`.
   Pose: `walk` (fase, naik 0,35-0,45/frame) + `walkAmp`, `armL/armR {raise, out}` (raise 0 tergantung, 1,57 ke depan,
   3 ke atas), `head {yaw, pitch, roll}`, `lean`, `jump`, `face` (`senang|kaget|takut|tenang|lega|fokus`),
   `blink: blinkAt(f)`, `talk` 0..1, `hold: warna` (memegang kubus dua tangan). Titik tangan: `handLocal(side, raise, out)`.
   Menaruh tokoh di atas benda bergerak: jadikan anak `<group>` benda itu (lihat Uli di punggung `GiantTurtle`).
9. **Makhluk**: `GiantTurtle` (punggungnya bukit berumput; `legs`, `head`, `eyes`, `walk`, `shake`; isi `children` =
   benda di punggung; `yawn` 0..1 = menguap, mata menyipit) dan `BabyTurtle` (cangkang jingga; `scale` untuk ukuran,
   `headTilt` untuk kepala miring/mengintip, `eyes` dan `glow` untuk mata menyala). Makhluk baru: badan = `dome`/`box` + `<Voxels>`, wajah & kaki = `<Block>` di
   dalam `<group>` berengsel (salin pola `kit/creatures.tsx`).
10. **Teks**: `<Say f cues={[{ from, to, words: words("Kalimat ini*!", [f1, f2]) }]} />`. Satu cue per layar,
    maksimal ~3 baris, ukuran 104 (judul kejutan 112-120). Kata bertanda `*` kuning. `y` = pusat teks (default 560,
    rentang aman 400-1300). `<Badge />` (TypeMotion) dan `<CtaCard f from />` di akhir.
11. Daftarkan di `entry.tsx`, render still di 6 frame (`--scale=0.3`), periksa, baru render penuh.

## 4. Aturan yang paling sering dilanggar (periksa tiap still)

- **Kamera menabrak/terhalang**: kamera jauh (dist 30+) bisa berada DI DALAM pohon, semak, atau bukit di dekatnya.
  Kalau still menampilkan kubus raksasa buram di depan, ubah `az` atau pindahkan benda itu.
- **Tokoh terpotong tepi layar**: layar 9:16 sempit (fov 25 = lebar ~14 derajat). Taruh target kamera di antara
  tokoh dan benda utama.
- **Malam terlalu gelap / tokoh menyatu dengan rumput**: di malam hari pakai `rim` + `brighten` di `VoxStage`, bulan
  kubus putih, sumber hangat (`pointLight` dari jendela, kubus `glow`), dan warna makhluk yang kontras dengan rumput
  (cangkang jingga, kulit hijau terang).
- Hitung anggota tubuh: tokoh dua lengan dua kaki, kura-kura empat kaki. Kubus yang dipegang harus di antara kedua tangan
  (pakai `hold`). Kaki di tanah (asal tokoh di permukaan, y = 0 permukaan datar).
- Tiap tokoh beraksi di tiap adegan (lari, melempar, menoleh, berkedip, melambai); ekspresi sesuai situasi.
- Teks di y 300-1450, tidak menutupi wajah atau benda utama. Satu teks besar per layar.
- Semua gerak dari nomor frame (`useCurrentFrame`, `ramp`, `lerp`, `Math.sin(f*k)`, `hash()`), tanpa `Math.random()`.
- Nama tokoh, tempat, merek fiktif. Jangan meniru tekstur, tokoh, antarmuka, atau benda dari game balok mana pun:
  kubus di gaya ini polos membulat tanpa tekstur piksel.
- Fakta (explainer) hanya yang pasti benar dan dicek ke dua sumber; tulis kualitatif kalau ragu.

Cara periksa: render still `--scale=0.3` di 6 frame, gabung `ffmpeg ... -filter_complex hstack=inputs=6 sheet.jpg`,
setelah render penuh buat lembar kontak 2 fps: `ffmpeg -i video.mp4 -vf "fps=2,scale=135:240,tile=10x7" -frames:v 1 kontak.jpg`.

## 5. Perintah render

```
node node_modules/@remotion/cli/remotion-cli.js still src/styles/voxel/entry.tsx Contoh out/voxel/f860.png --frame=860 --gl=angle --scale=0.5
node scripts/render.mjs Contoh out/voxel/contoh.mp4 --entry=src/styles/voxel/entry.tsx --concurrency=1
node node_modules/@remotion/cli/remotion-cli.js still src/styles/voxel/entry.tsx Sampul out/voxel/sampul.png --gl=angle
```

Jalankan `node` langsung (bukan `npx`). Banyak still berturut-turut: bundle sekali
(`node node_modules/@remotion/cli/remotion-cli.js bundle src/styles/voxel/entry.tsx --out-dir=out/voxel/bundle`) lalu
ganti `src/styles/voxel/entry.tsx` dengan `out/voxel/bundle` di perintah still/render (lebih cepat).
Biaya render rendah: video 34 detik ~2,5 menit dengan concurrency 1 di GPU biasa (satu canvas, instancing, satu
bayangan 2048). Jaga tetap ringan: satu `VoxStage`, tanah hanya kubus permukaan (`terrain`), hindari ribuan `<Block>` lepas.
Gabung suara buatanmu: `ffmpeg -i video.mp4 -i suara.wav -map 0:v -map 1:a -c:v copy -c:a aac -shortest jadi.mp4`.

## 6. Rujukan

Palet, tipografi, aturan bentuk, gerak & kamera, larangan, jenis cerita yang cocok, dan peta file ada di `references/STYLE.md`.
