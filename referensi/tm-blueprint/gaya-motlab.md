# Gaya 24 — Cetak Biru

Ringkas: Semua terjadi di satu lembar gambar teknik biru Prusia yang berserat dan berlipat. Benda digambar garis putih yang tergambar sendiri, lengkap dengan garis konstruksi, garis sumbu, ukuran berpanah, potongan berarsir, tampak urai, callout bernomor, dan kotak judul. Tidak ada tokoh dan tidak ada ruangan: "aktornya" adalah mekanisme yang bergerak di dalam gambar potongan, dan kamera menyusuri lembar yang sama dari gambar ke gambar.

Cocok untuk: cara kerja alat/mesin (rice cooker, gembok, kran, pompa air, setrika), pengenalan produk teknis dan B2B, proses langkah demi langkah, perbandingan dua desain. Tidak cocok: cerita bertokoh, emosi, kuliner, fashion, data penuh angka (pakai Gaya 30).

## Palet
- Meja di luar lembar `#061A30`. Kertas: gradien diagonal `#0A3260` → `#0F4274` (35 %) → `#11487D` (70 %) → `#0A3260`.
- Garis utama putih `#EEF6FF`. Sorotan (yang sedang dibahas/berhasil) cyan `#8FE8FF`. Pensil merah koreksi (salah/tertahan) `#FF7E6B`.
- Garis bantu `#BFD9F2` dengan α .25–.7. Isian tipis bagian padat `rgba(238,246,255,0.07)`.
- Chip label di atas arsiran `#0E3D6B`; kotak catatan `#0A2C50` α .9.
- Kisi halus tiap 50 px, garis 1 px `#BFD9F2` α .075. Serat kertas α .16. Lipatan: pita 52 px, sisi gelap `#021022` α .38 + sisi terang `#CFE6FF` α .16.
- Vinyet radial ke `#020A16` α .55 mulai 55 % jari-jari. Bayangan lembar: hitam α .45 geser (18, 26).
- Hanya tiga warna garis: putih, cyan, merah. Tidak ada warna lain.

## Tipografi
- IBM Plex Mono 400–600 untuk label gambar (SELALU KAPITAL, tracking .06–.16em): judul tampak 38 px + garis bawah, "SKALA 1:1" 24 px faint, angka ukuran 30 px 600 di chip, nomor callout 30 px, huruf/nomor zona bingkai 20 px.
- Barlow Condensed 600–700 untuk teks catatan (caption) 64 px, judul kotak judul, kata bunyi "KLIK!" 104 px cyan, cap merah "TERBUKA" 54–60 px tracking .12em.
- Label yang penting minimal 28 px di layar; info penting yang kecil harus masuk caption.

## Gerak & kamera
- Lembar dunia ±2300 × 4800 untuk video 45 dtk, berisi 5–7 gambar masing-masing ±1000 lebar; sisakan ±500 di atas gambar pertama supaya tepi lembar tidak terlihat. Lipatan jatuh di sela antar gambar. Bingkai dobel (5 px α .85 di margin 46, 1,6 px α .6 di margin 30) dengan angka zona 1–6 dan huruf A–F.
- Kamera = daftar kunci {t, x, y, s}. Pindah antar gambar 0,8–1,2 dtk easeInOutCubic, tahan 2–3,3 dtk dengan dorong kecil (s 1,00 → 1,04). Skala diinterpolasi logaritmik. Napas terus: x += 5·sin(f·0,021), y += 4·cos(f·0,017) (f = t·30).
- Pusat kamera jatuh di titik layar (540, 1150), bukan tengah layar, supaya subjek di bawah kartu catatan. Akhir video: mundur ke seluruh lembar, s ≈ 0,45, dalam ±1 dtk.
- Tiap tampak tergambar saat kamera tiba, urutannya: garis konstruksi tipis (1,3 px α .26) → garis sumbu titik-strip (pola 38 9 7 9) → garis tepi tebal 3–4,5 px berpendar (sapuan kedua selebar 3,4× α .11) → arsiran menyapu kiri ke kanan → bagian kecil (pin, pegas, baut) → callout → ukuran. Satu tampak selesai dalam 1–1,5 dtk.
- Arsir: garis 1,6 px α .62, jarak 16 px, sudut 45° atau −45°; bagian bersebelahan beda arah. Garis tersembunyi putus-putus `12 9` warna faint, muncul memudar (bukan tergambar).
- Gerak mekanisme dihitung dari geometri (tinggi pin = permukaan kunci di bawahnya), jadi tidak ada yang tembus. Lompatan pegas: `1 − exp(−u/4,5)·cos(0,55·u)`, u = frame sejak mulai.
- Tampak urai: bagian terpisah ke posisi urai 0,8 dtk, lalu menyatu kembali dengan pegas di beat berikutnya.
- Yang sedang berakting berubah ke cyan; yang salah diberi lingkaran pensil merah yang tergambar 0,3 dtk.

## Tempo & struktur
Durasi 35–60 dtk, ±2,3 kata/dtk, beat 3–4 dtk (video 45 dtk ≈ 13 beat). Satu gambar dipakai 2–3 beat dengan catatan dan zoom berbeda.
- 0–2 dtk hook: benda sudah bekerja (gembok membuka, "KLIK!" pop, tutup rice cooker terangkat) dan catatan pertama berisi pertanyaan "kenapa/bagaimana" sudah tampil di frame 0.
- Isi: tampak depan → tampak urai ("isinya apa") → potongan A-A berarsir ("bagian kuncinya") → keadaan salah/tanpa (merah, "tidak bisa") → aksi yang benar (cyan, garis kunci menyala) → tampak ujung atau detail SKALA 2:1 → hasilnya.
- Satu momen kunci ±2 dtk: garis kunci (mis. garis geser) menyala cyan dengan pendar lebar. Satu jeda tenang ±1,5 dtk saat kamera menahan gambar utuh.
- Penutup: kamera mundur ke seluruh lembar, kotak judul tergambar (judul, BAHAN, SKALA, SUMBER), cap merah "SELESAI"/"TERBUKA" menghentak −8°. Kalimat penutup dari data/brand.json.

## Caption & teks layar
- Caption = kartu CATATAN tetap di layar (tidak ikut kamera): x 64, y 260, lebar 952, tinggi 86 + 69 px per baris. Kotak `#0A2C50` α .9, bingkai putih 3 px dengan sudut kiri atas terpotong 22 px yang tergambar dalam 0,3 dtk, siku cyan 26 px di pojok kiri bawah dan kanan atas.
- Baris label: "CATATAN 0n · TAG" Plex Mono 600 28 px cyan tracking .14em, garis pemisah faint α .5. TAG = nama tampak/tahap (PERTANYAAN, TAMPAK URAI, POTONGAN A-A, PAS!, HASILNYA).
- Teks: Barlow Condensed 600 64 px putih, 1–2 baris, maks ±30 huruf per baris. Isinya frasa dari `transcript.json` (putus di tanda baca/jeda, 4–9 kata). Huruf diketik ±3 huruf/frame, tetapi tiap kata sudah lengkap saat kata itu mulai diucapkan. Kata kunci cyan, kata "salah" merah (tandai di naskah).
- Kartu pertama sudah lengkap di frame 0; kartu berganti tanpa celah (keluar memudar 7 frame). Nomor catatan naik per kalimat.
- Subjek selalu di bawah kartu (pusat y 1150). Label dan callout dalam ±470 px dari pusat kamera, di x 70–930. Tidak ada wajah, jadi caption tidak menutupi apa pun yang penting.
- Sumber: baris "SUMBER" di kotak judul dan Plex Mono 24 px faint di pojok kiri bawah lembar dekat gambar terakhir.
- Zona aman: atas 180, bawah 1540, kiri 70, kanan 930.

## Suara
- Speko gaya **tenang** (jelas, seperti insinyur ramah menjelaskan); gaya **serius** untuk B2B, keselamatan, atau produk industri.
- Musik: ambient sintetis bersih, pad dingin + pulsa lembut 90–100 BPM, ±16 dB di bawah suara.
- SFX: goresan pena halus (tick lembut) saat tampak mulai tergambar (satu per gambar, bukan per garis), whoosh lembut saat kamera pindah, klik mekanis (tick + hit kecil) di aksi mekanisme, thud kecil saat tampak urai menyatu, riser pendek sebelum momen kunci, thud + shutter untuk cap akhir.

## Wajib
- Tiap tampak tergambar saat kamera tiba (konstruksi → tepi → arsir → bagian → label → ukuran), tidak pernah muncul utuh.
- Selalu ada yang bergerak: benda, kamera, atau garis yang sedang tergambar. Tidak ada frame mati.
- Arsir hanya bagian yang dipotong, arah berlawanan untuk bagian bersebelahan; pin, poros, pegas tidak diarsir.
- Bagian yang bersentuhan dihitung dari permukaan bagian lain; tidak ada yang tembus.
- Cyan = sedang dibahas/berhasil, merah pensil = salah/tertahan.
- Kartu catatan sudah ada di frame 0 di y 260–520; subjek di bawahnya.
- Merek fiktif. Untuk pengaman (kunci, alarm) jelaskan cara kerjanya saja, bukan cara membobol.
- Fakta umum dan benar; angka spesifik dicek dua sumber, yang ragu dibuang.

## Jangan
- Jangan potong keras atau pindah ke latar lain: semua di satu lembar, pindah = geser kamera.
- Jangan tokoh, tangan, ruangan, foto, gradien warna-warni, atau warna di luar palet.
- Jangan "menggambar" garis putus-putus (ia memudar); garis putus panjang memanjang dari ujungnya.
- Jangan label penting di bawah 28 px atau callout keluar layar.
- Jangan tepi lembar terlihat sebelum tarikan mundur akhir.
- Jangan menjalankan `npm`, `remotion`, atau perintah apa pun dari `asli/`; kodenya hanya resep.

## Membangun di motlab
- **2D canvas** dari `templates/template-2d.html` (W 1080, H 1920, POSES 0 = gerak halus). Lembar digambar dengan `ctx.setTransform(s, 0, 0, s, 540 − x·s, 1150 − y·s)`, lalu vinyet dan kartu catatan tanpa transform.
- Port dari `asli/kode/blueprint/`:
  - `kit/palette.ts` → objek `C` (semua hex di atas).
  - `kit/geom.ts` → `rect`, `rrect`, `circle`, `poly`, `line`, `arc`, `spring` (pegas zig-zag), `shackle` (gagang U). Hasilnya string path SVG: pakai langsung `new Path2D(str)`.
  - `kit/draw.tsx` → `Line` (garis tergambar: hitung panjang path sekali saat `ready`, lalu `setLineDash([L, L])` + `lineDashOffset = L·(1−t)`; pendar = stroke kedua 3,4× lebar α .11), `Hatch` (pola dari kanvas kecil 16×16 berisi satu garis, `pattern.setTransform` diputar ±45°; clip ke bentuk, lubang dibuang dengan `destination-out` di kanvas cadangan, sapuan = clip persegi sampai x tepi), `Txt` (huruf diketik + chip), `Dim`, `Callout`, `CLine`, `Guides`, `Arrow`, `ArcArrow`, `TitleBlock`, `Stamp`.
  - `kit/Sheet.tsx` → meja, kertas gradien, kisi, lipatan, bingkai zona, dan `camAt` (kunci + napas). Ganti `feTurbulence` dengan tekstur serat 1024 px yang dibuat sekali dari derau ber-seed lalu dipakai sebagai pola.
  - `kit/Note.tsx` → tampilan caption di `scenes/caption.js`.
  - `kit/anim.ts` → `span`, `keys`, `pop`. `stories/gembok.tsx` → pola saja: satu fungsi gambar per tampak `(ctx, t)`, tabel kamera, daftar catatan.
- Font: `get_font.py get "IBM Plex Mono" "wght@400;500;600"` dan `get "Barlow Condensed" "wght@500;600;700"`; tunggu `'600 64px "Barlow Condensed"'` dan `'600 28px "IBM Plex Mono"'` di `ready`.
- Kinerja (GTX 1650): 2D ringan. Buat lapisan statis (serat, kisi, bingkai) sekali; simpan `Path2D` dan panjang path di `ready`, jangan dibuat ulang tiap frame. Semua acak dari seed.

## Contoh frame
- `asli/contoh-1.jpg` — tiru: kartu "CATATAN 01 · PERTANYAAN" di atas dengan "kunci ini" cyan, gembok tampak depan garis putih dengan garis bantu tipis, ukuran berpanah "39" dan "40" di chip, "KLIK!" cyan di kiri, garis sumbu tegak, judul "TAMPAK DEPAN / SKALA 1:1" di bawah, kertas biru berserat dengan lipatan dan vinyet.
