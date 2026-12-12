---
name: typemotion-kinetik
description: TypeMotion gaya Teks Kinetik. Video teks kinetik (kinetic typography) di Remotion tanpa tokoh: kata-kata menghantam masuk, remuk, pecah lalu berkumpul, melebar dan menebal dengan font variabel, berputar 3D, dan menjadi bentuk (kalimat jadi tangga) di dunia tipografi raksasa yang dijelajahi kamera, hitam + putih + satu warna volt. Pakai untuk "video teks kinetik", "tipografi bergerak", "video kutipan", "quote video", "kinetic typography video", "kinetic text reel", "lyric-style text animation", kutipan motivasi, pengumuman, manifesto, teaser kalimat pendek dalam reel vertikal.
---

# Teks Kinetik

## 1. Yang dihasilkan
Video vertikal 1080x1920, 30 fps, dibuat dengan kode di Remotion (React, CSS 3D). Tanpa aset luar: semua huruf dari font Google (OFL), semua gerak dari nomor frame. Tanpa suara; ketukan tersirat 120 BPM supaya pas bila nanti diberi musik.
Contoh yang disertakan: `stories/langkah.tsx`, kutipan 19 detik: "Nggak harus langsung BESAR. / Mulai dari SATU LANGKAH. / Lalu satu lagi. LAGI. LAGI. / PELAN tetap JALAN. / Besok, kamu sudah JAUH. / Mulai hari ini." Kalimatnya tersusun jadi tangga kata yang dipanjat kamera. Ada juga still sampul 1080x1350.

## 2. Pasang
1. Salin folder `template/` di dalam skill ini ke folder project baru.
2. Di folder itu jalankan `npm ci` (perlu Node 20+ dan ffmpeg di PATH).
3. Cek contoh: `node scripts/render.mjs Contoh out/kinetik/contoh.mp4 --entry=src/styles/kinetik/entry.tsx --concurrency=2`.
   Jalankan `node` langsung; `npx` kadang diblokir PowerShell.

## 3. Membuat cerita baru
1. Tulis teksnya dulu dan minta persetujuan pengguna: 4-6 beat, tiap beat = satu kalimat pelan (LIGHT) + satu kata pukulan (DISPLAY). Beat pertama harus sudah menghantam di 2 detik pertama (kata besar atau pertanyaan), beat baru tiap 3-4 detik, penutup berupa kata terakhir yang paling besar plus ajakan pendek.
2. Untuk tiap kata pukulan, pilih aksi yang sesuai artinya (lihat `references/STYLE.md` bagian 3): besar = Slam lalu remuk, langkah = StairWord, ulang = Flip bertingkat, lambat = melebar pelan, gerak = menebal sambil masuk, jauh = Flip raksasa.
3. Salin `stories/langkah.tsx` ke file baru di `stories/`. Ubah hanya bagian atas: pusat beat (S1, S2, ...), `TREADS` (tapak tangga), `CAM` (kunci kamera tiap beat), `HITS` (frame benturan untuk guncangan), `GHOSTS` (kata hantu). Letakkan tiap beat lebih tinggi dari sebelumnya supaya kamera memanjat. Pakai hanya komponen dari `kit/`.
4. Daftarkan di `entry.tsx` (komposisi baru atau ganti komponen "Contoh").
5. Render pilot cepat: `node node_modules/@remotion/cli/remotion-cli.js render src/styles/kinetik/entry.tsx Contoh out/kinetik/pilot.mp4 --scale=0.5 --frames=0-150 --gl=angle`, periksa, lalu render penuh.

## 4. Aturan yang paling sering dilanggar
- Hitam, putih tulang, SATU warna volt (#C6FF1A) hanya untuk kata kunci, garis tangga, dan penghitung. Tidak ada kotak warna di belakang teks, tidak ada font bulat, tidak ada gradien warna.
- Satu kata volt yang terang per layar. Kata yang sudah lewat diredupkan (`past()`), tidak dihapus.
- Tidak ada potong keras: pindah beat = kamera terbang dengan easing. Semua gerak ber-easing, tidak ada linear.
- Kata harus muat layar setelah mengendap, termasuk pada wdth paling lebar. Kata penting di y 300-1500.
- Animasikan sumbu font (`vf(wght, wdth)`), jangan hanya skala; itu ciri gaya ini.
- Cara periksa: ambil still di 6 frame (hook, tiap beat, tarikan mundur, akhir) satu per satu, lalu lembar kontak 360 px lebar. Periksa kata terpotong tepi, kata bertumpuk, garis tangga yang menembus teks, frame 0 yang kosong, dan terlalu banyak hantu.

## 5. Perintah render
```
node scripts/render.mjs Contoh out/kinetik/contoh.mp4 --entry=src/styles/kinetik/entry.tsx --concurrency=2
node node_modules/@remotion/cli/remotion-cli.js still src/styles/kinetik/entry.tsx Sampul out/kinetik/sampul.png --gl=angle
node node_modules/@remotion/cli/remotion-cli.js still src/styles/kinetik/entry.tsx Contoh out/kinetik/f120.png --frame=120 --gl=angle
```
Render still satu per satu. Bila still keluar putih atau kosong, ulangi.

## 6. Detail
Palet, tipografi, aksi tiap jenis kata, dunia dan kamera, ketukan, kesalahan umum, dan peta file ada di `references/STYLE.md`.
