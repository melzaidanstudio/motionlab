# Teks Kinetik: rujukan gaya

## 1. Ciri gaya
Tipografi kinetik murni: tidak ada tokoh, tidak ada ilustrasi. Kata-katalah pemerannya. Kata menghantam masuk, remuk, pecah, berkumpul lagi, melebar, menebal, dan berputar 3D.
Semua kata hidup di SATU dunia tipografi raksasa yang dijelajahi kamera. Kalimat-kalimat diletakkan sebagai anak tangga, disambung garis volt, jadi kalimatnya sendiri berubah menjadi bentuk (tangga) dan kamera memanjatnya.
Bedanya dari gaya lain: latar hitam pekat, putih tulang, satu warna listrik (volt). Huruf display variabel yang benar-benar dianimasikan sumbunya (tebal dan lebar). Tidak ada kotak warna di belakang teks, tidak ada font bulat, tidak ada kertas, tidak ada navy.

## 2. Palet dan tipografi
| Token | Hex | Pakai untuk |
|---|---|---|
| black | #0A0A0B | latar, selalu |
| ghost | #1C1C20 | garis huruf hantu di bidang jauh |
| dim | #6E6E73 | kata yang sedang remuk atau sudah lewat |
| paper | #EEEDE8 | kata utama, kalimat pelan |
| volt | #C6FF1A | HANYA kata kunci tiap beat, garis tangga, angka penghitung |

- `DISPLAY` = Archivo variabel (Google, OFL). Dua sumbu: `wght` 100-900 dan `wdth` 62-125. Tulis `fontVariationSettings: vf(wght, wdth)`. Selalu kapital, `lineHeight` 0.8, tracking -0.02em.
- `LIGHT` = Newsreader italic 300. Suara pelan di samping kata besar. Tidak pernah kapital semua. 90-120 px.
- Pasangan wajib: tiap beat punya satu kalimat LIGHT (pembuka) dan satu kata DISPLAY (pukulan). Contoh: "Mulai dari" + SATU.
- Ukuran DISPLAY 180-460 px di dunia. Kata harus muat 1080 px saat zoom 1 (sisakan margin 100 px kiri-kanan).
- Satu kata volt per beat. Kalau dua kata volt muncul bersama, salah satunya harus sudah redup.

## 3. "Tokoh" (kata yang berakting)
Tidak ada orang. Tiap kata punya aksi yang sesuai artinya, dan selalu bergerak:
- `Slam`: kata datang dari 2.6-2.8x ke 1 dalam 8 frame (Easing.out(exp)), dibarengi `shake()` kamera di frame benturan. Untuk kata yang tegas (BESAR).
- Remuk: animasikan `wght` 900 ke 120 dan `wdth` 125 ke 62 sambil skala mengecil dan warna ke `dim`. Kata "besar" yang mengempis = artinya berubah.
- `Letters` + `scatterPose`: kata dipecah per huruf; huruf terlempar (t 0 ke 1) atau berkumpul (pakai 1 - t). Arah acak tetap dari seed.
- `StairWord`: huruf jatuh satu per satu ke tapaknya sendiri, tiap huruf lebih tinggi. Kata menjadi tangga.
- `Flip`: kata dipasang seperti ubin, berengsel di tepi bawah, berputar 3D (rotateX -100 ke 0) dengan overshoot. Untuk pengulangan (LAGI. LAGI. LAGI.), tiap ulangan lebih tebal dan lebih lebar.
- Melebar pelan: `wdth` 62 ke 125 dan tracking naik selama 2-3 detik. Untuk kata yang artinya lambat (PELAN).
- Menebal sambil masuk: `wght` 100 ke 900 selama geser masuk. Untuk kata gerak (JALAN).
- `StepCounter`: odometer kecil di layar (tidak ikut kamera) yang naik di tiap hentakan. Rehook kecil yang terus berjalan.

## 4. Tempat: dunia tipografi
- Satu dunia, koordinat px, y negatif = naik. Tiap beat punya pusat sendiri; letakkan beat berikutnya lebih tinggi dan sedikit ke kanan supaya kamera memanjat.
- `Plane depth=1` bidang utama. `Plane depth=0.45` bidang jauh berisi kata hantu raksasa bergaris tipis (`Word outline`), bergerak lebih pelan = kedalaman (parallax). Hantu jangan saling silang, jangan di belakang kata kunci.
- `StairLine` menggambar tapak dan tegak volt yang menyambung semua kata kunci; `progress` naik sepanjang film.
- Kata yang sudah lewat TIDAK dihapus; ia meredup (`past()`), supaya saat kamera mundur seluruh kalimat terlihat sebagai satu tangga.

## 5. Cahaya dan suasana
Tidak ada cahaya sungguhan; "cahaya" = kecerahan kata. Yang sedang bicara terang, yang lewat redup 0.3-0.5, hantu nyaris tak terlihat. Vinyet halus di tepi.
- Tegas/motivasi: banyak Slam, volt terang, ketukan 15 frame.
- Tenang/haru: lebih banyak MaskLine dan melebar pelan, ketukan 30 frame, volt hanya di akhir.
- Tegang: wdth sempit (62), tracking rapat, guncangan lebih kecil tapi lebih sering.

## 6. Kamera, transisi, caption
- Kamera = `camAt(f, CAM)`: daftar kunci {f, x, y, z, r, tilt}. Antar kunci selalu easing S; zoom diinterpolasi logaritmik. Tidak ada potong keras; pindah beat = kamera terbang ke pusat beat berikutnya (25-35 frame).
- Satu tarikan mundur besar menjelang akhir (z sekitar 0.45, tilt 8-14 derajat) untuk memperlihatkan bentuk kalimat, lalu dorong masuk ke kata terakhir.
- Rotasi kamera kecil (maks 2 derajat). Tidak ada orbit.
- Ketukan tersirat `BEAT` = 15 frame (120 BPM). Hentakan, flip, dan huruf jatuh di kelipatan BEAT atau setengahnya. Video tetap enak tanpa suara, dan pas bila nanti diberi musik 120 BPM.
- Teks adalah caption. Kata penting di y 300-1500 layar. Penghitung kecil boleh di y 170 (dekorasi, bukan isi).
- Kalimat LIGHT masuk dengan `MaskLine` (naik dari balik garis potong), keluar ke atas atau meredup.

## 7. Kesalahan umum dan perbaikannya
- Kata kepotong tepi layar setelah mengendap: kecilkan size atau wdth; cek di frame akhir animasi lebar (wdth 125 jauh lebih lebar dari 100).
- Kata lama bertumpuk dengan kata baru: geser beat baru lebih tinggi, atau redupkan yang lama dengan `past()`.
- Garis tangga menembus kalimat: tegak tangga ada di x1 tapak sebelumnya; panjangkan x1 tapak itu supaya tegaknya lewat di samping teks.
- Titik volt kecil di frame 0: StairLine dengan progress 0 tidak boleh digambar (sudah ditangani).
- Frame 0 hitam: Slam mulai dengan opasitas 0.55, jadi frame pertama sudah ada aksi.
- Huruf hantu terlalu ramai: warna `ghost` jangan lebih terang dari #222226, paling banyak 2-3 hantu terlihat sekaligus.
- Frame putih saat render still: jalankan still satu per satu, ulangi bila hasilnya kosong.
- Jangan pakai Math.random atau jam. Semua acak dari `rnd(seed)`.

## 8. Peta file
- `kit/tokens.ts` palet `C`, font `DISPLAY`/`LIGHT`, `vf()`, `BEAT`, zona aman.
- `kit/motion.ts` `ramp`, `lerp`, easing `E`, `shake`, `rnd`, kamera `camAt` + tipe `CamKey`.
- `kit/World.tsx` `Stage` (latar + vinyet), `Plane` (bidang dunia dilihat kamera, parallax lewat depth), `At` (letakkan di titik dunia).
- `kit/Type.tsx` `Word`, `Light`, `Slam`, `MaskLine`, `Letters`, `scatterPose`, `Flip`.
- `kit/Stair.tsx` `StairLine` (garis tangga tergambar), `StairWord` (kata yang hurufnya naik seperti tangga).
- `kit/Counter.tsx` `StepCounter` (odometer layar).
- `stories/langkah.tsx` contoh: tata letak dunia di atas file (S1-S5, TREADS, CAM, HITS, GHOSTS), lalu satu komponen.
- `entry.tsx` komposisi "Contoh" dan still "Sampul".
