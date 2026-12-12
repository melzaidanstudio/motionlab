# Gaya 69 — Talking Head Jossie

Ringkas: Panel motion graphic plum, label pink, caption script lime, kartu prompt dan checklist.

Cocok untuk: Video Produk dari rekaman pemilik berbicara ke kamera (talking head). Rekaman pemilik = isi utama dan
suaranya = audio utama. Dari fitur Talking Head motionrev (melzaidanstudio), dibangun ulang sebagai adegan motlab.

## Palet (Plum Lilac)
- Latar `#3b1f4a`, utama `#c8a2f0`, aksen `#f4eef8`.
- Kalau pesanan punya `palet` lain dari pemilik: pakai warna itu menggantikan palet ini (peran sama: latar, utama, aksen).

## Tipografi
- Huruf: **"Inter"** 800 (file di `assets/fonts/inter/`; cara memasang: bagian "Huruf pemilik" di sutradara-motlab). Cadangan: "Segoe UI" 800.
- Teks minimal 56 px; kata kunci 90-140 px.

## Gerak & kamera
- Panel motion graphic plum menutup separuh layar saat menjelaskan, video bergeser ke separuh lainnya.
- Label pil pink kecil sebagai judul poin; kartu "prompt"/catatan dan checklist di dalam panel.
- Elemen masuk dengan slide + overshoot 0,35 dtk.
- Talking head: rekaman pemilik lewat `/__motlab/footage.js` + `cutList` (referensi footage.md skill motlab). Wajah selalu
  terlihat, tidak tertutup grafik lebih dari sesaat, tidak pernah gepeng.

## Tempo & struktur
- Hook dalam 1-2 dtk pertama (kalimat pembuka pemilik + judul besar), lalu poin-poin sesuai ucapan, penutup ajakan
  yang benar-benar diucapkan pemilik.
- Grafik/teks baru kira-kira tiap 2-3 dtk mengikuti kata kunci yang diucapkan.

## Caption & teks layar
- Kata kunci dalam huruf script/tulisan tangan lime (pakai "Segoe Script" bila ada, cadangan Georgia italic), sisanya sans putih.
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
