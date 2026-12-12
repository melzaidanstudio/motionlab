---
name: typemotion-lowpoly
description: TypeMotion gaya Diorama Low-Poly. Membuat video vertikal bergaya Diorama Low-Poly, dunia 3D bersisi datar di atas pulau tanah melayang, kamera hampir isometrik dengan tilt-shift, tokoh 3D ber-IK, dibuat dengan Remotion + React Three Fiber. Pakai saat diminta "video gaya low poly", "diorama low poly", "video miniatur 3D", "pulau melayang", "low-poly diorama video", "isometric miniature reel". Cocok untuk explainer proses langkah demi langkah, perjalanan produk, cerita kampung, dan konten edukasi tanpa suara.
---

# Diorama Low-Poly

## 1. Apa yang dihasilkan
- Video 1080x1920, 30 fps (Remotion 4, `@remotion/three`, three.js), plus sampul still 1080x1350.
- Contoh yang disertakan: **"Perjalanan Biji Kopi"** (19 detik, tanpa suara, caption Indonesia): empat pulau melayang (petik buah merah, jemur, sangrai, giling dan seduh), kamera meluncur dari pulau ke pulau, lalu mundur memperlihatkan semuanya.
- Semua digambar dengan kode: tidak ada gambar dari internet. Font Fredoka (Google, OFL).

## 2. Pasang
1. Salin isi folder `template/` di dalam skill ini ke folder project baru.
2. Di folder itu jalankan `npm ci` (perlu Node 18+ dan ffmpeg di PATH).
3. Cek dengan render satu still:
   `node node_modules/@remotion/cli/remotion-cli.js still src/styles/lowpoly/entry.tsx Contoh out/lowpoly/f120.png --frame=120 --gl=angle`
   Buka PNG-nya. Bila putih kosong, render ulang (jangan jalankan lebih dari 3 render sekaligus).

## 3. Membuat cerita baru
1. **Tulis cerita dulu** dalam beberapa kalimat dan minta persetujuan pengguna sebelum menulis kode. Untuk explainer, pakai fakta umum yang pasti; angka spesifik harus dicek dua sumber, kalau ragu buang.
2. **Pecah jadi beat** 3-4 detik: tiap beat = satu aksi yang terlihat + satu caption pendek. Hook di 2 detik pertama (aksi atau pertanyaan, caption sudah tampil di frame 0). Tiap 3-4 detik ada hal baru (pulau baru, perubahan warna, reaksi).
3. **Salin `stories/kopi.tsx` dan `stories/kopi-pulau.tsx`** jadi file baru di `stories/`. Hanya impor dari `kit/` dan `src/core/`.
   - Tempat: satu `Block` per lokasi/langkah, isi dengan `kit/Land` dan `kit/Props`. Langkah proses = pulau kecil zig-zag menurun.
   - Tokoh: `PersonLook` baru (kerudung, rambut, caping, peci, rok/celana), pose dari `stand()` + target tangan di titik pegang benda. Setiap tokoh selalu beraksi (siklus `cycle`).
   - Kamera: kunci `camPath` (dekat 6-8, sedang 13-18, lebar 66-80), suasana `moodAt` dengan `MOODS`, caption `Cue[]`.
4. **Daftarkan** di `entry.tsx`: `<Composition id="NamaBaru" ... width={1080} height={1920} fps={30}>`.
5. **Render pilot** beberapa still (frame awal tiap beat) dan 2-3 detik video (`--frames=0-90`), periksa, perbaiki, baru render penuh.

## 4. Aturan yang paling sering dilanggar (periksa tiap still)
- Tokoh minimal kira-kira seperempat tinggi layar saat aksi kunci; shot lebar hanya pembuka/penutup.
- Wajah terlihat: kamera elevasi 0.28-0.4, tokoh menghadap sekitar arah kamera, atap/caping tidak menutup kepala.
- Kerudung = cangkang kepala + lingkar dagu + jubah bahu, bukan kerucut di dada.
- Tangan benar-benar di gagang/benda; hitung: dua lengan, dua kaki, satu kepala per tokoh.
- Kaki di lantai pulau (lantai = y 0 lokal pulau), tidak tembus.
- Tidak ada potong keras: kamera meluncur, atau kabut `Haze`.
- Caption satu baris di y 330, tidak menutupi kepala (kepala di bawah y 460).
- Belang hewan mengikuti punggung, bukan cincin.
Cara periksa: render 6 still yang tersebar, lihat juga versi kecil 360 px (`ffmpeg -i f.png -vf scale=360:-1 kecil.png`): aksi harus terbaca di ukuran itu.

## 5. Perintah render
```
node scripts/render.mjs Contoh out/lowpoly/contoh.mp4 --entry=src/styles/lowpoly/entry.tsx --concurrency=2
node node_modules/@remotion/cli/remotion-cli.js still src/styles/lowpoly/entry.tsx Sampul out/lowpoly/sampul.png --gl=angle
node node_modules/@remotion/cli/remotion-cli.js still src/styles/lowpoly/entry.tsx Contoh out/lowpoly/f120.png --frame=120 --gl=angle
```
Jalankan `node` langsung (bukan `npx`). Render still berurutan, satu per satu. Lembar kontak 6 frame:
`ffmpeg -i f1.png -i f2.png ... -filter_complex "hstack=6,scale=2160:-1" sheet.jpg`.

## 6. Rujukan
Detail palet, tokoh, tempat, cahaya, kamera, kesalahan umum, dan peta file ada di `references/STYLE.md`.
