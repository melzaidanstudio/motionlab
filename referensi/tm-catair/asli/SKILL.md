---
name: typemotion-catair
description: TypeMotion gaya Cat Air Dongeng. Membuat video vertikal bergaya cat air buku cerita di Remotion - bidang warna basah dengan tepi menggelap, mekar dan butir kertas, garis tinta sepia yang bergetar 10 fps, ilustrasi setinggi layar dalam vinyet bertepi sobek, caption serif miring di secarik kertas, pindah adegan dengan cat merembes, hujan dan jalan basah yang dilukis. Pakai saat diminta "video gaya cat air", "animasi cat air", "gaya buku cerita anak", "watercolor style video", "watercolour storybook animation", "picture book reel". Cocok untuk kisah haru, dongeng, cerita anak, kenangan, dan cerita tanpa suara 15-60 detik.
---

# Visual Cat Air Dongeng

## 1. Yang dihasilkan

Video 1080x1920, 30 fps, dibuat dengan Remotion + React (SVG + filter, tanpa 3D, tanpa gambar dari internet). Semua gerak dihitung dari nomor frame. Contoh yang disertakan: **"Payung Kuning"** (18,8 detik, tanpa suara, caption Indonesia): anak SD menunggu sendirian di gerbang sekolah saat hujan deras, memutuskan berlari, dan di tikungan ayahnya sudah menunggu dengan payung kuning besar; mereka berpelukan lalu pulang berdua saat hujan reda menjadi senja.

## 2. Pasang

1. Salin folder `template/` di dalam skill ini ke folder project baru (berisi `package.json`, config, `scripts/render.mjs`, `src/core/`, `src/styles/catair/`).
2. Di folder itu jalankan `npm ci`.
3. Cek: `node node_modules/@remotion/cli/remotion-cli.js still src/styles/catair/entry.tsx Contoh out/catair/f440.png --frame=440 --gl=angle`, lalu buka PNG-nya. Harus terlihat ayah berlutut memeluk anak di bawah payung kuning, dalam hujan.

Jalankan `node` langsung (bukan `npx`). Di mesin lemah, render still satu per satu; frame putih = render ulang.

## 3. Membuat cerita baru

1. **Tulis cerita dulu** (5-7 beat, 15-60 detik) dan minta persetujuan pengguna. Hook di 2 detik pertama (aksi, bukan judul diam), caption ganti tiap 2-3 detik, tokoh selalu beraksi dengan ekspresi yang cocok.
2. Pecah tiap beat menjadi shot: tempat, kamera (`{cx, cy, z}`), aksi tokoh per frame, caption.
3. Salin `src/styles/catair/stories/payung-kuning.tsx` menjadi `stories/<nama>.tsx`. Hanya impor dari `../kit/`.
   - Tokoh: buat `Build` (ukuran, warna, rambut `pigtails`/`short`/`hijab`), lalu fungsi pose per frame (`Pose`: titik tanah, telapak tangan & kaki di dunia, ekspresi). Jalan/lari: `stepCycle`. Benda dipegang: slot `held`, titik genggam di (0,0).
   - Tempat: susun `SkyWash`, `Cloud`, `House`, `Wall`, `Tree`, `LampPost`, `WetRoad`, `Puddle`, `Reflect`, `Rain`.
   - Shot: `ShotSpec[]` dengan `from`, `origin` (titik rembesan), `ring` (warna cincin), `cam`, `render`. Halaman disusun oleh `<Reel>`, caption oleh `<Captions>`.
4. Daftarkan di `entry.tsx` sebagai `<Composition>` baru (1080x1920, 30 fps) dan sampulnya sebagai `<Still>` 1080x1350 (berikan frame lewat prop `at`).
5. Render pilot: 4-6 still di frame kunci, periksa (langkah 4), perbaiki, lalu render penuh.

## 4. Aturan yang paling sering dilanggar (periksa tiap still)

- Ilustrasi memenuhi 9:16. Bawah layar diisi jalan basah, genangan, pantulan; tidak ada kertas kosong di bawah gambar.
- Hitung anggota tubuh: tiap tokoh tepat dua lengan dan dua kaki. Pelukan: lengan tertutup disembunyikan (`hideArm`), lengan pemeluk lewat `overBody` tokoh yang dipeluk.
- Lengan pendek dan berbentuk (siku bulat, pergelangan meramping); kalau tangan tidak sampai, pindahkan benda, jangan panjangkan lengan.
- Tangan benar-benar di gagang/benda; kepalan digambar di atas benda.
- Kaki di tanah (telapak di `gy`), tidak tembus lantai.
- Caption di kertas sobek di y 300-480, di atas langit/tembok, tidak menutupi wajah atau benda kunci. Geser kamera, bukan caption.
- Garis tegak/datar tanpa lebar (batang, tiang) digambar sebagai bentuk tipis di `Part`, bukan `Ink`.
- Tidak ada potong keras: pindah shot selalu cat merembes 24 frame.
- Periksa juga versi kecil (lebar 360 px): wajah, aksi, dan caption harus tetap terbaca.

Cara cek: render still di awal tiap shot, di puncak aksi, dan di tengah transisi; buka dengan pembaca gambar; buat lembar kontak dengan ffmpeg (`tile=6x1`).

## 5. Perintah render

```
node scripts/render.mjs Contoh out/catair/contoh.mp4 --entry=src/styles/catair/entry.tsx --concurrency=2
node node_modules/@remotion/cli/remotion-cli.js still src/styles/catair/entry.tsx Sampul out/catair/sampul.png --gl=angle
node node_modules/@remotion/cli/remotion-cli.js still src/styles/catair/entry.tsx Contoh out/catair/f120.png --frame=120 --gl=angle
ffmpeg -i out/catair/contoh.mp4 -vf "select='eq(n\,20)+eq(n\,150)+eq(n\,250)+eq(n\,340)+eq(n\,446)+eq(n\,550)',scale=540:-1,tile=6x1" -frames:v 1 out/catair/sheet.jpg
```

Ganti `Contoh` dengan id komposisi cerita baru.

## 6. Rujukan

Detail palet, cara membangun tokoh dan tempat, cahaya (hujan, senja, malam, seram), kamera, transisi, daftar kesalahan dan peta file ada di `references/STYLE.md`.
