---
name: typemotion-kuis
description: TypeMotion gaya Kuis Interaktif. Video kuis interaktif gaya acara TV di Remotion: panggung dengan dinding LED melengkung dan lampu sorot, host maskot yang berpikir, menunjuk dan bersorak, kartu soal yang berputar masuk, empat ubin jawaban A-D, timer melingkar yang terkuras, jawaban benar menyala emas dengan semburan, pelacak skor, dan kartu akhir "berapa skor kamu? tulis di komentar". Pakai untuk "video kuis", "kuis interaktif", "tebak-tebakan", "video soal pilihan ganda", "kuis untuk murid", "kuis brand", "quiz video", "trivia reel", "multiple choice quiz video", untuk guru, kreator edukasi, dan brand yang ingin memancing komentar, dalam reel vertikal 15-20 detik.
---

# Kuis Interaktif

## 1. Yang dihasilkan
Video vertikal 1080x1920, 30 fps, dibuat dengan kode di Remotion (React). Tanpa aset luar: panggung, host, kartu, timer, dan efek digambar dengan SVG/CSS; font Google (OFL). Tanpa suara: soal, timer, dan jawaban terbaca dari layar.
Contoh yang disertakan: `stories/pengetahuan.tsx`, "Kuis Kilat" 19,8 detik: kartu tantangan "3 soal, 3 detik. Bisa jawab semua?", lalu 3 soal (planet terbesar: Jupiter; mamalia terbesar: paus biru; kaki laba-laba: 8), tiap soal timer 3 detik lalu jawaban dibuka, ditutup kartu "Berapa skor kamu?" + ringkasan jawaban + "Tulis di komentar!". Ada juga still sampul 1080x1350.

## 2. Pasang
1. Salin folder `template/` di dalam skill ini ke folder project baru.
2. Di folder itu jalankan `npm ci` (perlu Node 20+ dan ffmpeg di PATH).
3. Cek contoh: `node scripts/render.mjs Contoh out/kuis/contoh.mp4 --entry=src/styles/kuis/entry.tsx --concurrency=2`.
   Jalankan `node` langsung; `npx` kadang diblokir PowerShell.

## 3. Membuat kuis baru
1. Tanyakan pengguna: topik, jumlah soal (2-5; 3 soal = ~20 detik), sasaran (murid kelas berapa, pelanggan brand), nama acara.
2. Tulis soal dan minta persetujuan sebelum membangun. Tiap soal: 1 pertanyaan (maks ~45 karakter), 4 pilihan (maks ~12 karakter), 1 jawaban benar yang PASTI. Cek tiap jawaban: kalau ada definisi lain, status hukum yang berubah, atau rekor yang bisa berganti, ganti soalnya. Angka spesifik dicek dua sumber. Acak posisi jawaban benar.
3. Re-skin di `kit/tokens.ts`: `SHOW.name` (nama acara), palet `C` (warna panggung dan LED untuk brand), `FONT`. Jangan ubah komponen untuk sekadar ganti warna.
4. Salin `stories/pengetahuan.tsx` jadi cerita baru, isi array `QUESTIONS` (`q`, `options`, `answer` 0-3, opsional `note` fakta pendek, `recap`, `hostThink`, `hostCheer`) dan teks intro/akhir pada `QuizShow`. Durasi dihitung otomatis oleh `quizTimeline`.
5. Ingin ritme lain: ubah `BEAT` di `kit/quiz.ts` (mis. `timerLen: 150` untuk 5 detik). Pose host mengikuti otomatis (`hostKeysFor`).
6. Daftarkan di `entry.tsx`, render pilot (`--frames=0-200`), periksa still, lalu render penuh.

## 4. Aturan yang paling sering dilanggar
- Jawaban harus tidak bisa diperdebatkan. Hindari soal yang jawabannya bergantung waktu atau tafsir.
- Emas hanya untuk jawaban benar, bintang skor, dan semburan.
- Ubin salah diredupkan dengan `brightness/saturate`, bukan dibuat transparan.
- Teks penting di y 300-1500. Teks jawaban yang terlalu panjang keluar dari ubin: pendekkan.
- Host selalu beraksi: menunjuk kartu saat soal masuk, berpikir saat timer, cemas di detik terakhir, menunjuk ubin benar lalu bersorak. Tangan kiri selalu memegang mikrofon; hitung 2 lengan, 2 kaki tiap still.
- Transisi berupa kartu/ubin yang berputar, tidak ada potong keras.
- Cara periksa: still di 6 frame (intro, timer awal, detik terakhir, jawaban dibuka soal 1, jawaban soal terakhir, kartu akhir), juga diperkecil ke lebar 360 px. Cek balon menutupi pita fakta, teks meluap, anggota tubuh dobel. Render still berurutan; lebih dari 3 sekaligus bisa menghasilkan frame putih, ulang yang putih (`out/kuis/stills.sh` melakukannya otomatis).

## 5. Perintah render
```
node scripts/render.mjs Contoh out/kuis/contoh.mp4 --entry=src/styles/kuis/entry.tsx --concurrency=2
node node_modules/@remotion/cli/remotion-cli.js still src/styles/kuis/entry.tsx Sampul out/kuis/sampul.png --gl=angle
node node_modules/@remotion/cli/remotion-cli.js still src/styles/kuis/entry.tsx Contoh out/kuis/f150.png --frame=150 --gl=angle
```

## 6. Detail
Palet, tipografi, pose host, jadwal per soal, kesalahan umum, dan peta file ada di `references/STYLE.md`.
