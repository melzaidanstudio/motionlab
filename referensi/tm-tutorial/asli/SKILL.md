---
name: typemotion-tutorial
description: TypeMotion gaya Tutorial Layar. Video tutorial layar (screen tutorial / software walkthrough) di Remotion: laptop 2D dengan aplikasi fiktif yang digambar kode, kursor bergerak halus di jalur melengkung, riak klik, huruf terketik, sorotan yang menggelapkan selain target, zoom-dan-geser ke bagian yang dijelaskan, nomor langkah, callout panah, bar kemajuan, dan layar "selesai". Pakai untuk "video tutorial aplikasi", "tutorial layar", "cara pakai software", "screen recording tutorial", "software tutorial video", "how-to app walkthrough", materi pelatihan, CS, guru TIK, dan demo SaaS dalam reel vertikal.
---

# Tutorial Layar

## 1. Yang dihasilkan
Video vertikal 1080x1920, 30 fps, dibuat dengan kode di Remotion (React). Tanpa aset luar dan tanpa tangkapan layar: jendela aplikasi, ikon, dan dokumen digambar dengan HTML/SVG; font Google (OFL). Tanpa suara: judul langkah, callout, dan tuts di layar cukup untuk dimengerti.
Contoh yang disertakan: `stories/invoice.tsx`, 19 detik, "Cara bikin invoice di aplikasi kasir fiktif KasirKu dalam 4 langkah" (hook invoice jadi terbang keluar layar "30 detik jadi?", klik Invoice Baru, pilih pelanggan dengan mengetik "mak", tambah dua barang dengan qty × harga dan total otomatis Rp129.500, klik Kirim, pratinjau PDF + "Terkirim"). Ada juga still sampul 1080x1350.

## 2. Pasang
1. Salin folder `template/` di dalam skill ini ke folder project baru.
2. Di folder itu jalankan `npm ci` (perlu Node 20+ dan ffmpeg di PATH).
3. Cek contoh: `node scripts/render.mjs Contoh out/tutorial/contoh.mp4 --entry=src/styles/tutorial/entry.tsx --concurrency=2`.
   Jalankan `node` langsung; `npx` kadang diblokir PowerShell.

## 3. Membuat tutorial baru
1. Tulis alurnya dulu dan minta persetujuan pengguna: hook di 2 detik pertama (hasil akhir + pertanyaan), 3-5 langkah, tiap langkah satu aksi (klik/ketik/pilih) dengan judul kata kerja, penutup "selesai". Satu langkah 3-4 detik. Nama aplikasi, merek, orang, dan harga FIKTIF; UI tidak boleh meniru aplikasi nyata.
2. Rancang layar aplikasinya di kertas: halaman apa saja, dan tiap target klik/isi sebagai `Rect` (x, y, w, h) dalam koordinat jendela. Jaga lebar konten ±820 px dan huruf UI 22-26 px.
3. Buat file baru di `stories/` dengan menyalin pola `invoice.tsx`:
   - `T` = tabel waktu (frame) semua kejadian.
   - Komponen halaman memakai `Window`, `Sidebar`, `Field`, `Button`, `Table`, `Dropdown` dari `kit/`, dengan keadaan dihitung dari frame (`typed`, `ramp`, `press`).
   - `CAM` (kunci kamera), `CURSOR` (kunci kursor), `CLICKS`, `PRESSES` (tuts), `STEPS` (judul langkah).
   - Lapisan tutorial di kanvas: `Spotlight`, `Callout`, `Cursor`, `Click`, `Keystrokes`, `StepHeader`, `StepProgress`, `Inset` (peta layar), `Toast`.
4. Daftarkan di `entry.tsx`, render pilot beberapa detik (`--frames=0-150`), periksa still, lalu render penuh.

## 4. Aturan yang paling sering dilanggar
- Lime hanya untuk lapisan tutorial; aplikasi memakai abu + biru. Jangan campur.
- Teks UI harus terbaca di HP: cek still versi lebar 360 px. Huruf UI × zoom ≥ 30 px. Zoom 1,5-1,7 untuk tombol/isian, 1,2 untuk tabel.
- Kamera selalu ber-easing (`camAt`), tidak ada potong keras atau orbit. Satu pandangan penuh hanya sebentar di awal.
- Kursor bergerak lengkung lalu klik tepat di target; klik = riak lime + tombol tertekan + tuts "Klik". Sesudah klik, pindahkan kursor dari teks yang sedang dibaca.
- Angka (total, subtotal) harus selalu benar di tiap frame: lompat ke nilai baru, jangan menggulung lewat nilai antara. Format "Rp129.500".
- Callout pendek (2-4 kata), tidak menutupi target dan tidak terpotong tepi.
- Teks penting di y 300-1520.
- Cara periksa: still di 6 frame (hook, tiap langkah saat klik/ketik, selesai), lembar kontak 360 px. Render still berurutan, bukan paralel.

## 5. Perintah render
```
node scripts/render.mjs Contoh out/tutorial/contoh.mp4 --entry=src/styles/tutorial/entry.tsx --concurrency=2
node node_modules/@remotion/cli/remotion-cli.js still src/styles/tutorial/entry.tsx Sampul out/tutorial/sampul.png --gl=angle
node node_modules/@remotion/cli/remotion-cli.js still src/styles/tutorial/entry.tsx Contoh out/tutorial/f120.png --frame=120 --gl=angle
```

## 6. Detail
Palet, tipografi, zona layar, cara menggerakkan kamera/kursor/ketik, kesalahan umum, dan peta file ada di `references/STYLE.md`.
