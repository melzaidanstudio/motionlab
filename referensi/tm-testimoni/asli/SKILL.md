---
name: typemotion-testimoni
description: TypeMotion gaya Testimoni Chat. Video testimoni chat (social proof) di Remotion: gelembung chat buatan sendiri yang mengetik lalu muncul, kartu ulasan dengan bintang yang terisi, foto profil ilustrasi beragam yang berekspresi, coretan tangan melingkari frasa kunci, angka rating rata-rata yang menggulung, tumpukan kartu dikocok, dan tombol ajakan. Pakai untuk "video testimoni", "testimoni pelanggan", "video ulasan", "social proof video", "customer testimonial video", "review video" untuk UMKM jasa (laundry, salon, katering, bengkel, les), reel vertikal tanpa suara.
---

# Testimoni Chat

## 1. Yang dihasilkan
Video vertikal 1080x1920, 30 fps, dibuat dengan kode di Remotion (React). Semua digambar dengan SVG/CSS (tanpa foto atau aset luar), font Google OFL (Young Serif, Nunito, Sriracha). UI chat buatan sendiri, tidak meniru aplikasi mana pun.
Contoh yang disertakan: `stories/wangiBersih.tsx`, 20 detik untuk laundry kiloan fiktif "Wangi Bersih": hook "Kata mereka soal Wangi Bersih…", 4 testimoni (2 chat, 1 kartu ulasan, 1 ulasan 4 bintang yang dibalas usaha), rata-rata 4,9 dari 1.284 ulasan (angka contoh), ajakan "Antar-jemput gratis, Chat sekarang". Ada juga still sampul 1080x1350.

## 2. Pasang
1. Salin folder `template/` di dalam skill ini ke folder project baru.
2. Di folder itu jalankan `npm ci` (perlu Node 20+ dan ffmpeg di PATH).
3. Cek contoh: `node scripts/render.mjs Contoh out/testimoni/contoh.mp4 --entry=src/styles/testimoni/entry.tsx --concurrency=2`.
   Jalankan `node` langsung; `npx` kadang diblokir PowerShell.

## 3. Membuat cerita baru
1. Kumpulkan testimoninya. Untuk usaha nyata pakai ulasan asli dengan izin pelanggan (boleh disingkat, makna tidak diubah). Untuk demo, semua nama dan angka fiktif dan tulis "contoh/fiktif" di layar.
2. Tulis naskah 15-20 detik dan minta persetujuan pengguna sebelum membangun: hook di 2 detik pertama (wajah-wajah yang sedang mengetik + kalimat pembuka), satu testimoni tiap 3-4 detik, satu frasa kunci per testimoni untuk dicoret, ringkasan rating, ajakan.
3. Pecah jadi beat dan pilih bentuk tiap testimoni bergantian: `ChatBubble` (chat) atau `ReviewCard` (kartu). Beri tiap testimoni "foto bukti" `ProofArt` yang memperlihatkan peristiwanya; untuk usaha lain tambah jenis baru di `kit/ProofArt.tsx` (mis. piring katering, rambut sesudah potong).
4. Buat `Person` untuk tiap pelanggan (kulit, rambut/kerudung/topi, kacamata, warna baju) supaya beragam. Ganti warna merek di `kit/tokens.ts` (`brand`, `brandSoft`) dan gambar lencana di `BrandBadge`.
5. Salin pola `stories/wangiBersih.tsx`: konstanta waktu (`T1`...), posisi utas `Y`, tabel `SCROLL`, lalu blok-blok absolut di dalam utas. Pakai hanya komponen dari `kit/`.
6. Daftarkan di `entry.tsx`, render pilot (`--frames=0-200`), periksa still, lalu render penuh.

## 4. Aturan yang paling sering dilanggar
- Jangan meniru aplikasi chat nyata: tanpa ekor gelembung, centang, latar hijau, bilah HP, atau logo. Gelembung = tepi tinta 3 px, sudut bulat penuh, foto profil menimpa sudut.
- Tokoh selalu beraksi: `focus` saat mengetik, `grin` + angguk sesudah kirim, `think` saat memberi kritik.
- Bukti harus tampak sebagai peristiwa (noda hilang, baju jatuh terlipat), bukan gambar diam.
- Sertakan satu ulasan yang tidak sempurna dan balasan usaha; rating 4,9 lebih dipercaya dari 5,0.
- Angka Indonesia: "4,9", "1.284". Frasa coretan maksimal 3-4 kata (tidak boleh terpotong baris).
- Pudarkan blok lama saat blok baru masuk; teks penting di y 330-1600.
- Cara periksa: ambil still di 6-8 frame (hook, tiap testimoni sesudah coretan, ringkasan, akhir), juga lihat versi lebar 360 px. Cek tumpukan teks, coretan yang memotong baris lain, ruang kosong besar, wajah yang terlihat cemberut, dan anggota tubuh yang aneh.

## 5. Perintah render
```
node scripts/render.mjs Contoh out/testimoni/contoh.mp4 --entry=src/styles/testimoni/entry.tsx --concurrency=2
node node_modules/@remotion/cli/remotion-cli.js still src/styles/testimoni/entry.tsx Sampul out/testimoni/sampul.png --gl=angle
node node_modules/@remotion/cli/remotion-cli.js still src/styles/testimoni/entry.tsx Contoh out/testimoni/f120.png --frame=120 --gl=angle
```
Render still satu per satu; banyak proses sekaligus bisa menghasilkan frame putih.

## 6. Detail
Palet, tipografi, ekspresi, zona layar, timing animasi, kesalahan umum, dan peta file ada di `references/STYLE.md`.
