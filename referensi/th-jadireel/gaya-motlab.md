# Gaya 63 — Talking Head Jadireel

Ringkas: Caption per kata serif miring + sans tebal, panel warna yang menggeser video, kata besar di belakang kepala.

Cocok untuk: Video Produk dari rekaman pemilik berbicara ke kamera (talking head). Rekaman pemilik = isi utama dan
suaranya = audio utama. Dari fitur Talking Head motionrev (melzaidanstudio), dibangun ulang sebagai adegan motlab.

## Palet (Navy Krem)
- Latar `#14213d`, utama `#f3e9d2`, aksen `#e8a33d`.
- Kalau pesanan punya `palet` lain dari pemilik: pakai warna itu menggantikan palet ini (peran sama: latar, utama, aksen).

## Tipografi
- Huruf: **"Instrument Serif"** miring (file di `assets/fonts/instrument-serif/`; cara memasang: bagian "Huruf pemilik" di sutradara-motlab). Cadangan bila gagal dimuat: "Georgia" italic.
- Teks minimal 56 px; kata kunci 90-140 px.

## Gerak & kamera
- Panel warna penuh (latar) menggeser video ke samping/atas saat poin baru, video mengecil jadi kartu bersudut 28 px lalu kembali penuh.
- Satu kata kunci raksasa (300+ px, sans tebal) di BELAKANG kepala: potong pembicara dari latar dengan topeng elips lembut di sekitar wajah, kata digambar di antara latar dan pembicara.
- Punch-in tiap potongan (1 → 1,12), glide 0,25 dtk.
- Talking head: rekaman pemilik lewat `/__motlab/footage.js` + `cutList` (referensi footage.md skill motlab). Wajah selalu
  terlihat, tidak tertutup grafik lebih dari sesaat, tidak pernah gepeng.

## Tempo & struktur
- Hook dalam 1-2 dtk pertama (kalimat pembuka pemilik + judul besar), lalu poin-poin sesuai ucapan, penutup ajakan
  yang benar-benar diucapkan pemilik.
- Grafik/teks baru kira-kira tiap 2-3 dtk mengikuti kata kunci yang diucapkan.

## Caption & teks layar
- Per kata, campuran: kata biasa serif miring krem, kata penting sans tebal kapital warna aksen. Tengah bawah (y ±1300), 70-90 px.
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
