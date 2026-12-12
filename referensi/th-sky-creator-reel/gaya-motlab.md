# Gaya 67 — Talking Head Sky Creator

Ringkas: B-roll 3D biru langit dengan kartu UI melayang, whip dan zoom cut, CTA komentar kata kunci.

Cocok untuk: Video Produk dari rekaman pemilik berbicara ke kamera (talking head). Rekaman pemilik = isi utama dan
suaranya = audio utama. Dari fitur Talking Head motionrev (melzaidanstudio), dibangun ulang sebagai adegan motlab.

## Palet (Biru Langit)
- Latar `#0e2a47`, utama `#8ec9ff`, aksen `#ffffff`.
- Kalau pesanan punya `palet` lain dari pemilik: pakai warna itu menggantikan palet ini (peran sama: latar, utama, aksen).

## Tipografi
- Huruf: **"Instrument Serif"** miring (file di `assets/fonts/instrument-serif/`; cara memasang: bagian "Huruf pemilik" di sutradara-motlab). Cadangan bila gagal dimuat: "Georgia" italic.
- Teks minimal 56 px; kata kunci 90-140 px.

## Gerak & kamera
- Sisipan b-roll: langit biru gradasi dengan kartu UI putih semi-transparan melayang (kedalaman semu: skala + blur latar).
- Transisi whip (blur gerak horizontal 0,15 dtk) dan zoom cut antar bagian.
- Penutup: CTA "komentar <kata kunci>" HANYA kalau kata itu diucapkan pemilik.
- Talking head: rekaman pemilik lewat `/__motlab/footage.js` + `cutList` (referensi footage.md skill motlab). Wajah selalu
  terlihat, tidak tertutup grafik lebih dari sesaat, tidak pernah gepeng.

## Tempo & struktur
- Hook dalam 1-2 dtk pertama (kalimat pembuka pemilik + judul besar), lalu poin-poin sesuai ucapan, penutup ajakan
  yang benar-benar diucapkan pemilik.
- Grafik/teks baru kira-kira tiap 2-3 dtk mengikuti kata kunci yang diucapkan.

## Caption & teks layar
- Serif miring putih besar per 2-3 kata, kata kunci biru muda. Tengah bawah.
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
