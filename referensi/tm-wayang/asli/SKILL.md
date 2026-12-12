---
name: typemotion-wayang
description: TypeMotion gaya Wayang Kelir. Video vertikal gaya wayang kulit (wayang shadow puppet style animation) di Remotion - tokoh dan tempat adalah boneka kulit berukir dari SVG dengan tatahan yang benar-benar berlubang, sunggingan dan prada emas, sendi berpaku, lengan melengkung, gapit dan tuding, bayangan tajam yang jatuh di kelir kain, nyala blencong yang berkedip, transisi gunungan, dan sisi dalang (cempala, kepyak, gong) yang ikut berbunyi. Pakai saat diminta "video gaya wayang", "animasi wayang kulit", "dongeng wayang", "wayang style video", "shadow puppet animation". Cocok untuk dongeng rakyat, fabel, legenda, cerita budaya Nusantara, dan kisah pendek dengan tokoh hewan atau manusia.
---

# Visual Wayang Kelir

## 1. Apa yang dihasilkan

Video 1080x1920, 30 fps, dibuat di Remotion (React + SVG). Semua digambar dengan kode: kain kelir bertenun,
boneka berukir (lubang tatahan tembus cahaya), bayangan berlubang di kain, blencong, plangitan beludru,
caption di palang kayu, dan sisi dalang di bawah. Tanpa aset dari internet.
Contoh yang disertakan: `stories/kancil.tsx`, dongeng rakyat 19 detik "Kancil Menghitung Buaya" (kancil
ditipu-terkam buaya, berpura-pura diutus raja menghitung buaya, melompati punggung mereka sambil menghitung
satu sampai lima, berterima kasih dari seberang, buaya sadar ditipu, gunungan ditancapkan), tanpa suara,
caption bahasa Indonesia, plus sampul 1080x1350. Ada juga adegan uji `Gaya` (perempuan menuang kopi, kucing)
sebagai contoh tokoh manusia yang memegang benda.

## 2. Pasang

1. Salin folder `template/` di dalam skill ini ke folder project baru.
2. Di folder itu jalankan `npm ci`.
3. Render contoh (langkah 5). Kalau `contoh.mp4` jadi dan bayangan boneka terlihat jelas di kain, siap.

## 3. Membuat cerita baru

1. Tulis cerita dulu dalam 5-7 beat (2-4 detik per beat): aksi tiap tokoh, ekspresi, caption (≤ 38 huruf).
   Hook di 2 detik pertama (aksi, bukan judul), rehook tiap 3-4 detik (kemunculan, hentakan, hitungan).
   Minta persetujuan pengguna sebelum menulis kode.
2. Buat `src/styles/wayang/stories/<nama>.tsx`, hanya mengimpor dari `../kit` dan `src/core/`. Pola contoh:
   - Peta tempat dalam koordinat dunia (garis air, tanah, tepian), daftar waktu (`TAKE`, `LAND`, `HITS`).
   - Fungsi pose per tokoh dari nomor frame: `kancilAt(f)`, `buayaAt(i, f)` memakai `ramp`, `bump`,
     `seg`. Titik sentuh dihitung dari benda (`buayaBack`, `buayaSnout`, titik gagang), bukan ditebak.
   - Adegan: `<World cam={...} id="s" f={f} render={() => <Adegan f={f} />} />` (bayangan otomatis),
     `<Depth z>` untuk boneka yang diangkat mendekat ke lampu.
   - Film: `StageDefs` (warna lampu per frame), `KelirCloth`, `World`, `GununganLayer` (`gunPull` di awal,
     `gunPlant` di akhir, `gunSweep` untuk ganti tempat), `KelirLight`, `Frame` dengan `hits`, `CaptionBar`.
   - Kamera: `camKeys(f, [[frame, { cx, cy, s }], ...])`, skala 0.8-1.3.
   - Tokoh manusia: lihat `BuSari.tsx` (kepala profil, `PuppetArm` dengan tangan `grip/open/pat`).
     Hewan baru: salin `kit/kancil.tsx` atau `kit/buaya.tsx`, ganti siluet dan warna.
3. Daftarkan di `entry.tsx`: `<Composition id="NamaBaru" component={...} durationInFrames={...} fps={30} width={1080} height={1920} />`.
4. Render pilot beberapa detik (`--frames=0-90`) dan still di tengah tiap beat, perbaiki, lalu render penuh.

## 4. Aturan yang paling sering dilanggar

- Lengan/kaki tidak boleh lurus kaku: pakai `PuppetArm` (ruas melengkung, `reach` < 1).
- Tuding dan gapit tidak boleh memotong wajah atau aksi utama: isi `avoid`, ujung gapit di dalam siluet,
  gambar air/tanah di depan supaya batang di bawah tertutup.
- Bayangan harus terasa: jangan lemahkan `wy-shadow`; momen besar (terkaman, lompatan) pakai `Depth`.
- Hitung anggota tubuh tiap shot: dua lengan manusia, empat kaki hewan (dua jauh lebih gelap), tidak dobel.
- Moncong/tangan tidak menembus tokoh lain; beri jarak ≥ 40 px.
- Kelir vertikal: isi bagian atas dengan awan, burung, pohon; kamera jangan terlalu lebar (s ≥ 0.8).
- Caption hanya di palang bawah kelir; teks di layar (angka) di area kosong, tidak menutupi tokoh.
- Semua dari nomor frame (`useCurrentFrame`, `random(seed)`), tidak pakai `Math.random()`.
- Cara periksa: `node src/styles/wayang/stills.mjs 30 120 200 320 440 520 sampul` (render SATU PER SATU;
  lebih dari 3 still sekaligus bisa menghasilkan frame putih, render ulang yang kosong). Lihat juga versi
  360 px lebar: wajah, mata, angka dan caption harus terbaca; tidak ada tuding melintasi wajah.

## 5. Perintah render (dari folder project, pakai `node` langsung)

```
node scripts/render.mjs Contoh out/wayang/contoh.mp4 --entry=src/styles/wayang/entry.tsx --concurrency=2
node node_modules/@remotion/cli/remotion-cli.js still src/styles/wayang/entry.tsx Sampul out/wayang/sampul.png --gl=angle
node node_modules/@remotion/cli/remotion-cli.js still src/styles/wayang/entry.tsx Contoh out/wayang/f120.png --frame=120 --gl=angle
```

Lembar kontak 6 frame (ffmpeg):

```
ffmpeg -y -i out/wayang/contoh.mp4 -vf "select='eq(n\,30)+eq(n\,120)+eq(n\,200)+eq(n\,330)+eq(n\,440)+eq(n\,520)',scale=360:-1,tile=6x1" -frames:v 1 out/wayang/sheet.jpg
```

## 6. Rujukan

Detail palet, tipografi, cara membangun tokoh dan tempat, cahaya, kamera, transisi, daftar kesalahan dan
peta file ada di `references/STYLE.md`.
