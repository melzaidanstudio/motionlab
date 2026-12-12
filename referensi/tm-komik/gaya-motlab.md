# Gaya 20 — Komik Halftone

Ringkas: Video adalah halaman komik cetak yang hidup. Panel bertepi tinta tebal muncul satu per satu di atas kertas krem, kamera berpindah dari panel ke panel lalu masuk ke dalamnya, dan halaman baru diletakkan di atas halaman lama. Semua nada warna dibangun dari titik raster Ben-Day sungguhan (grid titik diputar, ukuran titik berubah untuk gelap-terang), dengan lapisan warna sedikit bergeser dari garis tinta seperti salah cetak. Tanpa gradasi halus, tanpa cahaya 3D, tanpa blur; cerita dibaca lewat panel, balon kata, kotak narasi kuning, dan efek bunyi tulisan tangan.

Cocok untuk: komedi sehari-hari dengan plot twist, cerita pelanggan/warung lucu, storytelling brand yang ringan, salah paham, "ternyata...", kisah aksi singkat. Tidak cocok: kisah duka atau sangat serius, data/angka rinci, pemandangan alam luas.

## Palet
Hanya tinta cetak; warna lain dibuat dari titik di atas kertas atau di atas tinta lain, bukan hex baru.
- Kertas `#F2E6CC` (bayang kertas `#E6D5B2`) = dasar semua bidang; kulit = kertas + titik merah
- Tinta `#16120E`: garis, rambut, titik bayangan
- Merah `#D8392B`: ikat kepala, dasi, api, titik kulit, sinar splash
- Kuning `#F3C21F`: celemek, meja, kotak narasi, isi efek bunyi
- Biru `#2B66B0`: rompi, titik dinding, bayangan kain putih
- Putih `#FFFBF0`: isi balon, kaus, piring; kayu gelap `#3A2A20` (jarang)
- Sudut layar raster per tinta: merah 15°, kuning 0°, biru 75°, tinta 45°. Jarak grid titik ±12 satuan halaman. Salah cetak: lapisan warna digeser (x +4, y -3) dari garis tinta.

## Tipografi
- Efek bunyi: **Bangers**, huruf satu-satu dengan ukuran dan tinggi acak (ber-seed), isi kuning bertitik merah, tepi tinta tebal, bayangan blok, miring -8°; meninju masuk (besar lalu mengecil) lalu bergetar pelan.
- Balon kata: **Comic Neue Bold** kapital, 40-58 satuan halaman (45-100 px di layar).
- Kotak narasi (caption): **Comic Neue Bold Italic** kapital.

## Gerak & kamera
- Halaman 1080 × 1920 dengan kamera (x, y, skala 1,0-1,9), tidak pernah keluar halaman. Masuk ke panel aktif (1,5-1,9 untuk panel kecil) lalu mundur ke 1,1 saat panel berikutnya muncul. Gerak kamera ease in-out 0,47-0,6 dtk (14-18 frame).
- Panel muncul geser + overshoot dari kiri/kanan/atas/bawah atau pop, 0,4 dtk (12 frame).
- Ganti halaman: halaman baru geser masuk dari kanan, miring sedikit (±3°), menjatuhkan bayangan tinta di halaman lama. Tidak ada potong keras.
- Getar singkat hanya pada benturan ("BRAK!"), 0,2-0,3 dtk.
- Tokoh setengah badan, animasi on twos (pose diperbarui tiap 2 frame); kamera tetap halus. Tiap tokoh di panel sedang beraksi: bicara, mengunyah, menulis, mengaduk, kaget.
- Panel tegang: latar hitam dengan titik biru memusat. Panel kejutan: garis fokus atau ledakan sinar merah-kuning berputar pelan.
- Tokoh: garis tinta 5-7 px + garis kedua lebih tipis bergeser ke kanan-bawah (bobot tinta). Titik (0,0) = pangkal leher; kepala y -40..-250, badan sampai +380. Lengan bahu-siku-pergelangan dengan IK; tangan `fist`, `point`, `open`, `flat`. Ekspresi dari alis tebal, mata, mulut + keringat, pipi menggembung, bahu naik.

## Tempo & struktur
Video 35-60 dtk, beat 3-4 dtk (45 dtk ≈ 12-14 beat), ±2,5 kata/dtk. 5-7 halaman, tiap halaman 1-4 panel; satu panel aktif = 1-2 beat.
- Hook 0-2 dtk: halaman 1 = panel splash berisi aksi (gebrakan meja, teriakan, benda jatuh) + efek bunyi; kotak narasi sudah tampil di frame 0.
- Isi: rehook tiap 3-4 dtk (komplain baru, efek bunyi, panel baru, pertanyaan di kotak narasi putih). Tiap balon tampil minimal 1,5 dtk sebelum kamera pergi.
- Twist: halaman terakhir = panel splash besar dengan ledakan sinar + efek bunyi, ±4-5 dtk.
- Penutup 2-3 dtk: reaksi tokoh + kalimat penutup di kotak narasi.

## Caption & teks layar
- Caption narasi dari `transcript.json` = **kotak narasi kuning** `#F3C21F` bertepi tinta 6 px, bayangan blok tinta (geser 7, 8 px), miring -1,5°, teks Comic Neue Bold Italic kapital tinta, 46-52 px di layar, maks 2 baris. Masuk geser dari kiri 60 px dengan overshoot (easeOutBack) 0,3 dtk sekali per halaman; frasa berikutnya hanya mengganti teks.
- Posisi kotak: kiri x 90, tepi atas y ±1330, tepi bawah ≤ 1500 (di atas bidang meja/lantai, bukan di atas wajah). Untuk pertanyaan/rehook pakai kotak putih `#FFFBF0`.
- Ucapan tokoh di naskah (ditandai nama tokoh) tidak masuk kotak narasi: kata-katanya muncul di **balon** tokoh itu, sinkron waktu kata, dan kotak narasi disembunyikan selama kalimat itu. Balon putih oval bertepi tinta, `shout` berduri, `whisper` putus-putus; ekor menunjuk mulut dan berhenti sebelum kepala; tepi bawah balon di atas puncak kepala.
- Semua teks layar di y 300-1500: `layar_y = (halaman_y - kamera_y) × skala + 960`, lebar terlihat = 1080 / skala. Zona aman: atas 180, bawah 1540, kiri 70, kanan 930.

## Suara
- Speko: gaya **semangat** (cepat, ekspresif, sedikit lebay) untuk komedi; **ceria** untuk cerita brand. Narator mengubah nada saat membaca ucapan tokoh.
- Musik funky/komedi (bas petik, brass stab, perkusi ringan), ±13 dB di bawah suara; berhenti sesaat 0,3 dtk tepat sebelum twist.
- SFX kartun sesuai tulisan bunyi: "BRAK!" thud + getar, "SRENG" desis wajan, pop untuk panel masuk, kertas bergeser untuk ganti halaman, "ta-da" / simbal untuk twist.

## Wajib
- Semua nada dari titik raster (isi rata + titik), garis tinta tebal; lapisan warna bergeser salah cetak.
- Close-up = gambar ulang tokoh dengan skala lebih besar tetapi titik tetap ukuran cetak (jarak grid dibagi skala).
- Hitung anggota tubuh: dua lengan per tokoh, tangan benar-benar di gagang benda (benda digambar di bawah kepalan), badan bawah tertutup meja atau dipotong tegas tepi panel.
- Urutan gambar panel: latar → tokoh bagian belakang → meja → benda di meja → lengan depan.
- Balon tidak menutupi wajah; kertas kosong besar tidak boleh memenuhi layar (masukkan kamera ke panel aktif).
- Merek, tempat, dan tokoh fiktif.

## Jangan
- Jangan gradasi CSS, blur, bayangan lembut, atau cahaya 3D.
- Jangan menganimasikan skala bentuk bertitik terus-menerus (raster jadi moire/berkedip).
- Jangan kaki melayang; jangan tangan "melayang" di depan benda.
- Jangan potong keras antar halaman; jangan teks terpotong tepi layar saat kamera zoom.
- Jangan hex warna baru di luar enam tinta.

## Membangun di motlab
- Pakai **2D canvas**. Halaman digambar di koordinat halaman lalu `ctx.setTransform` kamera (`s, 0, 0, s, 540 - x·s, 960 - y·s`).
- Port dari `asli/kode/komik/kit/`:
  - `palette.ts` (`P`, `MISREG`), `geom.ts` (`ell`, `rr`, `rect`, `poly`, `blob`, `capsule`, `bboxOf`), `halftone.tsx` (`dotsPath` grid titik diputar dengan nada `lin`/`rad`/`flat`, `Ink` = isi + titik + garis ganda, `Dots`, `Line`, `Scaled`, nada `T`, `ANGLE`).
  - `page.tsx` (`Page` + kamera clamp, `PageSlide`, `Panel` dengan masuk overshoot, `FocusLines`, `SpeedLines`, `Burst`, `Paper`), `lettering.tsx` (`Balloon` oval/shout/whisper, `CaptionBox`, `Sfx`).
  - `body.tsx` (`Arm`, `Hand`, `ik`, `holdDir`), `characters.tsx` (`Juri` kurus berkacamata berompi biru, `Koki` bulat berikat kepala merah bercelemek kuning; pola untuk tokoh baru), `props.tsx` (sendok, sutil, wajan, api, buku catatan, pena, piala, pita, tas), `set.tsx` (`Wall`, `Sign`, `KerupukTin`, `Counter`, `Lamp`, `Stove`, `DarkBg`). Koreografi contoh: `stories/juri-warung.tsx`.
- Titik di canvas: `dotsPath` menghasilkan string path, bisa langsung `new Path2D(d)`; `clip()` ke bentuk lalu `fill`. Simpan Path2D per bentuk+nada (cache), buat ulang hanya bila bentuk berubah. Nada `flat` lebih cepat dengan `createPattern` dari ubin titik + `pattern.setTransform` untuk sudut layar.
- Caption: ganti `draw()` di `scenes/caption.js` dengan kotak narasi kuning (dan balon untuk ucapan tokoh).
- Font: unduh Bangers, Comic Neue `ital,wght@0,700;1,700` ke `assets/fonts/` (lihat `references/fonts.md`); tunggu `document.fonts.load('400 120px "Bangers"')`, `'700 48px "Comic Neue"'`, `'italic 700 48px "Comic Neue"'` di `window.ready`.
- Performa: halaman yang tidak berubah (dinding, meja, panel selesai) dirender sekali ke kanvas cadangan seukuran halaman; tiap frame hanya tokoh (tiap 2 frame), efek bunyi, dan balon digambar ulang. Halaman lama di bawah `PageSlide` cukup gambar cadangannya.

## Contoh frame
- `asli/contoh-1.jpg` — tiru: dinding papan krem bertitik biru, papan nama kuning "WARUNG BANG UDIN"; pembeli berkacamata berkumis, rompi biru, dasi kupu-kupu merah, mulut berteriak dengan tinju terangkat; balon berduri "INI NASI GORENG ATAU BUBUR?!"; koki berikat kepala merah, celemek kuning, berkeringat, mengaduk nasi di piring dengan sutil; meja kuning bertitik merah dengan tulisan "NASI GORENG" merah; kulit dan bayangan dari titik merah dan biru.
