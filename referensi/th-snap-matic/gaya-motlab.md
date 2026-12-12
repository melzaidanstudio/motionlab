# Gaya 65 — Talking Head Snap Matic

Ringkas: Teks sepertiga atas campur font, efek ketik dan tulis tangan, layar terbelah dengan panel produk.

Cocok untuk: Video Produk dari rekaman pemilik berbicara ke kamera (talking head). Rekaman pemilik = isi utama dan
suaranya = audio utama. Dari fitur Talking Head motionrev (melzaidanstudio), dibangun ulang sebagai adegan motlab.

## Palet (Monokrom)
- Latar `#111111`, utama `#ffffff`, aksen `#9a9a9a`.
- Kalau pesanan punya `palet` lain dari pemilik: pakai warna itu menggantikan palet ini (peran sama: latar, utama, aksen).

## Tipografi
- Huruf: **"Poppins"** 700-800 (file di `assets/fonts/poppins/`; cara memasang: bagian "Huruf pemilik" di sutradara-motlab). Cadangan: "Segoe UI" 700-900.
- Teks minimal 56 px; kata kunci 90-140 px.

## Gerak & kamera
- Teks di sepertiga atas, campuran sans tebal dan tulisan tangan; kata muncul dengan efek ketik (huruf per huruf, kursor berkedip) atau goresan tulis tangan yang menggambar dirinya.
- Layar terbelah atas/bawah: pembicara di satu bagian, panel produk (foto/klip dari aset pemilik) di bagian lain, garis pembatas putih 6 px.
- Potongan tegas, snap zoom 1 → 1,2 dalam 0,12 dtk pada kata kunci.
- Talking head: rekaman pemilik lewat `/__motlab/footage.js` + `cutList` (referensi footage.md skill motlab). Wajah selalu
  terlihat, tidak tertutup grafik lebih dari sesaat, tidak pernah gepeng.

## Tempo & struktur
- Hook dalam 1-2 dtk pertama (kalimat pembuka pemilik + judul besar), lalu poin-poin sesuai ucapan, penutup ajakan
  yang benar-benar diucapkan pemilik.
- Grafik/teks baru kira-kira tiap 2-3 dtk mengikuti kata kunci yang diucapkan.

## Caption & teks layar
- Hitam-putih, per frasa pendek, sepertiga atas; satu kata digaris bawahi tangan warna abu.
- Caption dari transkrip rekaman, sinkron per kata; tidak menutup mulut/wajah.

## Suara
- Suara asli rekaman pemilik. Tanpa narasi baru, tanpa musik berbayar. Bed ambience sangat pelan atau tanpa musik;
  efek suara hemat (pop/whoosh kecil di grafik).

## Wajib
- Rekaman pemilik tetap bintangnya; semua grafik memakai palet di atas (atau palet pilihan pemilik).
- Teks dan grafik di zona aman 9:16 (atas 220 px, bawah 380 px, kanan 160 px kosong dari teks penting).
- Cut & Fill (pesanan `cut_fill`): aktif → buang jeda, kata pengisi (eee, mmm, hmm) dan kalimat yang diulang;
  nonaktif → JANGAN memotong apa pun (rekaman utuh), punch-in/zoom boleh.

## Jangan
- Jangan mengarang harga, kontak, manfaat, atau CTA kata kunci yang tidak diucapkan/ditunjukkan pemilik.
- Jangan memakai logo/UI asli platform media sosial.
- Jangan mengunduh font atau aset dari internet (huruf yang dipakai sudah ada di `assets/fonts/`).
