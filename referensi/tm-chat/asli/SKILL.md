---
name: typemotion-chat
description: TypeMotion gaya Drama Chat. Video "text story" / drama chat di Remotion: layar HP dengan aplikasi chat buatan sendiri, pesan mengetik masuk, titik mengetik dan "sedang mengetik…", mata "dilihat N", pesan ditarik, pesan suara bertranskrip, stiker, reaksi emoji, grup dengan foto profil ilustrasi, getar dan zoom pada pesan mengejutkan, wajah reaksi pembaca di pojok, utas bergulir mengikuti kecepatan baca. Naskah ditulis sebagai data. Pakai untuk "video chat story", "cerita chat", "drama chat", "salah kirim chat", "text story video", "fake chat story", "chat drama reel" untuk komedi, plot twist, horor chat, atau konten relatable reel vertikal tanpa suara.
---

# Drama Chat

## 1. Yang dihasilkan
Video vertikal 1080x1920, 30 fps, tanpa suara, dibuat dengan kode di Remotion (React). Semua digambar dengan CSS/SVG: UI chat sendiri (kepala jingga, gelembung nila), wajah ilustrasi, emoji dan stiker gambar sendiri, font Google OFL (Plus Jakarta Sans, Bricolage Grotesque). Tidak meniru aplikasi chat mana pun.
Contoh yang disertakan: `stories/salahGrup.tsx`, 19,6 detik. Dimas mengira sedang curhat ke Rina soal bos, ternyata terkirim ke grup kantor; panik, menarik pesan, sudah dilihat 11 orang, bos mengirim pesan suara, lalu twist: "Mulai besok tidak ada lembur… kecuali kamu, Dimas", dan nama grup diganti jadi "Lembur Bareng Dimas". Ada juga still sampul 1080x1350.

## 2. Pasang
1. Salin folder `template/` di dalam skill ini ke folder project baru.
2. Di folder itu jalankan `npm ci` (perlu Node 20+ dan ffmpeg di PATH).
3. Cek contoh: `node scripts/render.mjs Contoh out/chat/contoh.mp4 --entry=src/styles/chat/entry.tsx --concurrency=2`.
   Jalankan `node` langsung; `npx` kadang diblokir PowerShell.

## 3. Membuat cerita baru
1. Tulis cerita dulu sebagai daftar pesan (siapa, isi, reaksi pembaca) dan minta persetujuan pengguna. Pola: hook di 2 detik pertama (pesan sudah sedang diketik, caption menyebut masalahnya), kejutan tiap 3-4 detik (dibaca banyak orang, ditarik, orang penting online, pesan suara), twist di akhir. Semua nama fiktif. 15-20 detik = sekitar 9-12 langkah.
2. Salin `stories/salahGrup.tsx` ke `stories/<nama>.tsx`. Isi:
   - `members`: satu ber-id `"aku"` (pemilik HP, wajahnya jadi kamera reaksi) + anggota lain dengan `color` berbeda dan `look` beragam (kulit, `hair`, kacamata, kumis, warna baju).
   - `group`: judul, jumlah anggota (untuk "dilihat N"), status bawaan, jam.
   - `history`: 2-4 pesan lama yang sudah ada di frame 0 (konteks), `startTyped` 0,3-0,4.
   - `script`: langkah-langkah. Jenis: `text`, `sticker`, `voice` (dengan `transcript`), `system` (boleh `rename` nama grup), `delete` (tarik pesan ber-`id`), `beat` (momen reaksi tanpa pesan).
   - Per langkah: `face`/`caption` (saat pesan muncul), `typingFace`/`typingCaption` (saat mulai mengetik), `effects` (`shake`, `zoom`, `flash`, `burst:<emoji>`, boleh `@jeda`), `focus`/`zoomTo` (`header`, `last`, `mid`), `reactions`, `senderMood`, `status` (misal "Pak X online").
   - Teks: `:emoji:` untuk emoji gambar sendiri, `*kata*` untuk sorot.
3. Biarkan waktu baca dihitung otomatis (`readFrames`); atur hanya `typing` (lama titik mengetik) dan `hold` untuk momen yang mau ditahan.
4. Daftarkan di `entry.tsx` (`durationInFrames={storyLength(story)}`), buat sampul dengan `ChatCover`.
5. Render pilot (`--frames=0-150`), cek still, lalu render penuh.

## 4. Aturan yang paling sering dilanggar
- Jangan meniru aplikasi nyata (warna khas, centang dua, ekor gelembung, logo). Pakai token di `kit/tokens.ts`.
- Setiap pesan harus terbaca di layar HP: pesan maks ~70 huruf, huruf 44 px, jangan memperkecil `hold` di bawah hitungan otomatis.
- Frame 0 tidak boleh kosong: `history` + `startTyped` + caption pembuka.
- Kamera reaksi selalu beraksi dan ekspresinya cocok dengan momen (kesal saat curhat, kaget saat sadar, panik saat menarik, takut saat bos online, lega saat aman, hancur saat twist).
- Semburan emoji tidak boleh menutupi pesan yang sedang dibaca atau frame terakhir; `flash` maksimal 2 kali.
- Cara periksa: ambil still di 6 frame (hook, kejutan pertama, tarik pesan, pesan suara, twist, akhir) lalu lihat juga versi lebar 360 px (`ffmpeg -i f.png -vf scale=360:-1`). Cek teks terpotong, caption lebih dari 3 baris, gelembung tertutup emoji, menu tertutup area bawah, ekspresi yang salah.

## 5. Perintah render
```
node scripts/render.mjs Contoh out/chat/contoh.mp4 --entry=src/styles/chat/entry.tsx --concurrency=2
node node_modules/@remotion/cli/remotion-cli.js still src/styles/chat/entry.tsx Sampul out/chat/sampul.png --gl=angle
node node_modules/@remotion/cli/remotion-cli.js still src/styles/chat/entry.tsx Contoh out/chat/f120.png --frame=120 --gl=angle
```
Render still satu per satu; banyak proses sekaligus bisa menghasilkan frame putih.

## 6. Detail
Palet, tipografi, ekspresi, zona layar, efek, kesalahan umum, dan peta file ada di `references/STYLE.md`.
