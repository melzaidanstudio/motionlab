---
name: typemotion-desktop
description: TypeMotion gaya Desktop Jadul. Video vertikal gaya "Desktop Jadul": cerita yang terjadi di layar komputer tua tahun 90-an/2000-an, dengan sistem operasi fiktif KENARI 2000 — jendela abu-abu berbevel, ikon piksel, kursor yang bergerak dan mengklik sendiri, dialog galat yang berjejer, jendela chat "Pesan Kilat", penjelajah folder, bilah muat bersegmen, foto CCTV piksel yang termuat baris demi baris, dan monitor tabung (garis pindai, bloom fosfor, glitch, tabung mati jadi garis), dibuat dengan Remotion (SVG murni, tanpa gambar dari luar). Pakai saat diminta "video gaya desktop jadul", "layar komputer jadul", "komputer warnet", "gaya Windows lama", "cerita di layar komputer", "horor komputer", "misteri warnet", "screen story", "desktop horror", "computer screen story", "retro OS video", "90s computer aesthetic", "old PC screen reel", "found footage desktop". Cocok untuk misteri/horor yang terungkap lewat berkas, chat, dan pop-up; komedi kantor (PC melawan); cerita nostalgia warnet; plot twist berbasis bukti digital.
---

# Desktop Jadul (KENARI 2000)

## 1. Yang dihasilkan

- Video 1080x1920, 30 fps, MP4, Remotion + React, gambar SVG murni. Seluruh layar adalah monitor tabung yang
  menampilkan sistem operasi fiktif **KENARI 2000** (logo burung kenari, tombol "Kenari", wallpaper senja ungu
  berdither, judul jendela biru-hijau). Desktop digambar di layar logis 360x640 yang diperbesar 3x, jadi garis,
  ikon, dan huruf tampak kotak-kotak seperti monitor lama.
- Cerita disampaikan oleh layar itu sendiri: kursor bergerak, jendela muncul, chat masuk, foto termuat, galat berjejer.
  Teks besar (catatan kuning bersudut piksel) muncul kata per kata mengikuti VO.
- **Gambar dan animasi saja.** Suara narator, efek bunyi (klik, beep galat, dering chat, dengung CRT), dan musik dibuat
  TERPISAH oleh pembeli lalu digabung (misalnya dengan ffmpeg). Kata di teks besar memakai waktu per kata
  (`words("kalimat", [frame,...])`), jadi tinggal menyamakan angka frame dengan rekaman VO-mu.
- Cerita contoh: `stories/bilik7.tsx` "Bilik 7" (29,7 dtk). Kursor bergerak sendiri dan membuka folder yang tidak pernah
  ada: ratusan foto bilik 7, satu dengan sosok samar. Penjaga malam mengirim pesan "warnet ini kosong dari 2009" dan foto
  CCTV: kursi bilik 7 kosong. Twist: kamu sudah login di sana sejak 2009; tembok galat jadi klimaks, tabung mati.
- Cerita uji: `stories/uji-kirim.tsx` "Kirim Sebelum Jam 5" (11 dtk, komedi kantor, wallpaper hijau).
- Composition: `Contoh` (cerita), `Uji`, `Pilot` (3,7 dtk pertama cerita), `Cerita` (= Contoh), Still `Sampul` 1080x1350.

## 2. Pasang

1. Salin folder `template/` di dalam skill ini ke folder project baru.
2. Di folder itu jalankan `npm ci` (Node 20.19+ atau 22.13+). ffmpeg harus ada di PATH.
3. Cek contoh:
   `node node_modules/@remotion/cli/remotion-cli.js still src/styles/desktop/entry.tsx Contoh out/desktop/f600.png --frame=600 --gl=angle --scale=0.5`
   Buka PNG-nya. Kalau terlihat jendela foto CCTV hijau (bilik warnet, kursi kosong) dan catatan kuning "Di foto itu,",
   pemasangan beres. (Huruf Pixelify Sans dan VT323 diunduh dari Google Fonts saat render pertama: perlu internet.)

## 3. Membuat cerita baru

1. **Tulis cerita dulu dalam 4-8 beat** (apa yang terjadi DI LAYAR tiap beat, kalimat teks/VO, perkiraan detik, twist)
   dan **minta persetujuan pengguna** sebelum menggambar. Di gaya ini "tokoh" adalah kursor, jendela, dan orang di
   balik chat: tiap beat harus ada yang BERGERAK (kursor, jendela muncul, bilah muat, pesan masuk, gulir).
   - Hook = AKSI di frame 0: kursor sudah berlari, benda berkedip muncul, kamera dekat (z 1,7+). Teks hook memakai
     `Caption preview` supaya seluruh kalimat terbaca sejak frame 0. Glitch di frame 0 tipis (<= 0,45) agar teks tetap terbaca.
   - Simpan kejadian paling ramai (tembok galat, glitch penuh) untuk KLIMAKS di akhir, bukan di awal.
   - Padatkan: jangan tampilkan proses lambat (hitungan berkas, unduhan panjang). Unduhan cukup 1 detik + DING.
   - Rehook tiap 3-4 detik: pop-up baru, DING chat + jendela bergetar, folder muncul berkedip, bilah muat MUNDUR,
     foto termuat, dorong kamera ke detail, glitch.
   - Akhir: twist yang dibuktikan layar (dialog info, foto, balasan surel), lalu tabung mati (`off`) atau CTA.
2. Salin `stories/uji-kirim.tsx` (pendek, satu komponen) atau `stories/bilik7.tsx` (panjang: tiap beat satu komponen
   `ShotX`, fungsi `plan(f)` memilih shot + kamera + glitch) menjadi `stories/<nama>.tsx`. Pakai komponen `kit/` saja.
3. Bungkus semuanya dengan `<Screen f cam glitch shakeX off on hud>`. Isi `children` = desktop dalam satuan LOGIS
   (0..360 x 0..640). `hud` = teks besar dan label dalam koordinat VIDEO (1080x1920), tidak ikut kamera.
4. Susun desktop dari belakang ke depan: `Wallpaper` (ganti `c0/c1/c2` untuk warna lain) -> `DesktopIcon` ->
   jendela (`Window`, `Explorer`, `ChatWin`, `Dialog`, jendela berisi `PixelPhoto` / `Progress` / `Field`) ->
   `Taskbar` -> `Cursor` PALING ATAS. Jendela yang tidak aktif: `active={false}` (judul abu-abu).
5. Kamera: `camAt(f, [{ f, cam: { x, y, z } }, ...])` (x,y = titik logis di tengah layar, z = perbesaran). Kamera
   dijepit otomatis supaya tidak keluar layar. Lebar terlihat = 360/z, tinggi = 640/z. Ikuti kursor dengan
   `lerp(pusat, kursor.x, 0.3)`. Getar: `jolt(f, frame, len, amp)`. Glitch: `glitchPulse(f, frame, len)` 0..1.
6. Kursor: `cursorAt(f, [{ f, x, y }, ...], { jitter })`; `jitter` 1-2 = kursor "bergerak sendiri" (gemetar).
   Klik: daftar frame di `clicks` (tanda kuning memancar + tombol `pressed`). `kind="busy"` = jam pasir.
7. Muncul jendela: prop `pop={ramp(f, a, a + 8)}` (kotak garis bertangga lalu jendela utuh). Galat berjejer:
   buat `Dialog` ke-i di `(x + i*7, y + i*8)`, satu baru tiap 3 frame (lihat `ShotA`).
8. Chat: `ChatWin` dengan `msgs: [{ at, from, text, self? }]`; pesan `self` diketik dulu di kolom bawah
   (`typeLead` frame), `typing` = "X sedang mengetik...", `nudge` = frame jendela bergetar.
9. Foto: tulis fungsi adegan `(x, y) => kecerahan 0..7` untuk resolusi 96x72 di tingkat modul (contoh `boothScene({ glow, tilt, ghost })` di
   `kit/photo.tsx`: dinding, sekat, meja, monitor, kursi), lalu `<PixelPhoto scene name rows grain stamp pal />`.
   `rows={ramp(...)}` = termuat baris demi baris. Palet `CCTV` (hijau) atau `WARM` (kamera saku), atau buat sendiri.
   Gambar kecil untuk `Explorer view="thumbs"`: fungsi yang sama diperkecil `(x, y) => scene(x*2, y*2)`, res 48x36.
10. Teks besar: `<Caption f from to y lines={[words("Kalimat satu", [f1, f2]), ...]} accent={[indeks kata]} />`,
    maks 2 baris x ~20 huruf pada size 70 (size 96-120 untuk satu kata kejutan). Satu Caption per layar.
    `Brand` = label "TypeMotion" kecil (y 1420). `CtaCard f from` = penutup dialog TypeMotion (minimal 105 frame).
11. Daftarkan di `entry.tsx` (`Composition` + `durationInFrames`), render still di 6 frame, periksa, baru render penuh.

## 4. Aturan yang paling sering dilanggar (periksa tiap still)

- Teks di dalam jendela yang penting untuk cerita (chat, dialog bukti) minimal 16-19 logis dan didorong kamera
  (z 1,3-1,5) supaya >= 60 px di video; jendelanya dibuat sempit (lebar <= 360/z).
- Ada yang bergerak tiap 0,5-1 detik. Desktop diam + teks = video mati. Bila tidak ada kejadian, gerakkan kursor
  bergetar, hitung naik angka status, atau dorong kamera pelan.
- Teks besar di y 300-1450 video dan TIDAK menutupi isi penting. Hitung: `toVideo({x, y}, cam)`; dengan z=1 dan
  cam.y=320, logis y 120-190 tertutup Caption di y 420. Taruh jendela di logis y 170-460, atau pindahkan Caption ke y 1250.
- Saat zoom, tepi jendela terpotong (lebar terlihat 360/z). Jendela penting harus muat di lebar terlihat; kalau z 1.2,
  jendela di x 30..330. **Taskbar (jam) keluar dari bingkai saat zoom**: info penting (jam, deadline) taruh di jendela
  sendiri (lihat jendela "Jam" di cerita uji).
- Teks monospace dengan spasi beruntun butuh `style={{ whiteSpace: "pre" }}` (SVG meringkas spasi).
- Satu `id` unik per `Window` bila judulnya sama (dialog berjejer: `id={"ga" + i}`), kalau tidak gradasi/klip bentrok.
- Fungsi adegan `PixelPhoto` dibuat SEKALI di tingkat modul dengan `name` unik (di-cache); jangan dibuat ulang per frame.
- Kursor digambar terakhir. Klik harus mendarat di tombol yang ditekan (cek koordinat tombol vs titik kursor).
- Semua dari nomor frame (`useCurrentFrame`, `ramp`, `hash`, `Math.sin(f)`), tanpa `Math.random()`.
- Logo, nama OS, warnet, orang, merek: fiktif. Jangan meniru logo/tombol/warna khas sistem operasi sungguhan.
- Glitch berat hanya sebentar (≤ 1 detik); glitch terus-menerus membuat teks tak terbaca.

Cara periksa: render 6 still dengan `--scale=0.4`, gabungkan jadi satu lembar kontak, lihat seukuran layar HP:
huruf jendela (8-12 logis = 24-36 px) harus masih terbaca di shot yang penting; kalau tidak, dorong kamera (z 1.3-1.8).

## 5. Perintah render

```
node node_modules/@remotion/cli/remotion-cli.js still src/styles/desktop/entry.tsx Contoh out/desktop/f600.png --frame=600 --gl=angle --scale=0.5
node scripts/render.mjs Contoh out/desktop/contoh.mp4 --entry=src/styles/desktop/entry.tsx --concurrency=2
node node_modules/@remotion/cli/remotion-cli.js still src/styles/desktop/entry.tsx Sampul out/desktop/sampul.png --gl=angle
```

Jalankan `node` langsung (bukan `npx`). Pilot cepat: `... render ... Pilot out/desktop/pilot.mp4`, atau `--frames=0-90`.
Lembar kontak: `ffmpeg -i video.mp4 -vf "fps=2,scale=135:240,tile=14x5" -frames:v 1 kontak.jpg`.
Gabung suara buatanmu: `ffmpeg -i video.mp4 -i suara.wav -c:v copy -c:a aac -shortest jadi.mp4`.
Saran bunyi (dibuat sendiri): beep galat tiap dialog, klik tetikus di frame `clicks`, dering + getar chat, ketikan
keyboard saat pesan diketik, gesekan hard disk saat folder terbaca, desis modem saat bilah muat, zap tabung mati.
Render cepat (SVG tanpa WebGL berat): 35 detik sekitar 5-10 menit dengan concurrency 1.

## 6. Rujukan

Palet, tipografi, aturan bentuk, gerak, tekstur, larangan, jenis cerita yang cocok, dan peta file ada di `references/STYLE.md`.
