# Potongan Tanah 3D: rujukan gaya

## 1. Ciri gaya
Dunia diiris seperti kue: muka depan dan muka kanan tanah terpotong dan memperlihatkan lapisan tanah
semi-realistis (humus berakar, lempung, pasir-kerikil, batu, garis air tanah), sedangkan ke belakang dan ke kiri
dunia berlanjut sampai kabut. Di atas irisan, orang-orang kecil membangun sesuatu langkah demi langkah dengan
lompatan waktu; apa pun yang terjadi di bawah tanah (lubang, pondasi, air) terlihat dalam potongan.
Beda dari Diorama Low-Poly (balok pastel bersisi datar yang melayang) dan Denah 3D (rumah putih arsitek tanpa tanah):
di sini bintangnya adalah **penampang tanah bertekstur** dan **proses kerja fisik** di atasnya.

## 2. Palet dan tipografi
- Tanah: humus `#4A3222`, lempung `#A2603A`, pasir `#C8A06A`, kerikil `#8E8576`, batu `#6C6E72`, urug `#6A4A33`.
- Air: sungai `#4F7F7A`, banjir keruh `#C9A66A`, buih `#E9E2D2`, tanah jenuh `#2A5A78` (30% di atas muka potongan).
- Bahan: beton `#B9B5AC` (basah `#9A968E`), kayu `#A87444`, bambu `#D2B26E`, seng `#A9B0B4`, bata `#B5532F`.
- Langit siang `#8EB8D8 -> #D7E6EE -> #F4E6CC`, mendung `#56636F -> #8A949B -> #AEB2AD`; di bawah irisan gradasi coklat gelap.
- Aksen layar: kuning helm `#F2B705`, bahaya `#E0533D`, aman `#3FA463`.
- Huruf: Archivo Black (satu kata caption, huruf kecil, garis tepi coklat tua 14 px + bayangan tebal),
  Barlow Condensed 800 (pil "LANGKAH 2/6", label lompatan waktu). Keduanya Google Fonts (OFL).

## 3. Tokoh (`kit/Worker.tsx`)
- Rig kapsul: panggul, tulang belakang (lean/twist/side), kepala (angguk/tengok), bahu-siku, pinggul-lutut, bola sendi.
- Tinggi panggul dihitung dari sudut kaki, jadi jongkok dan melangkah tidak pernah menembus lantai. Untuk berdiri di
  lantai rumah, beri `position.y = floorTop(SPEC)`.
- Wajah kecil: mata berkilau, alis, pipi, mulut. `face`: tenang, senang, cemas, tegang, kaget.
- Penampilan (`Look`): helm proyek, caping, peci, rambut, jilbab (bukaan wajah menghadap depan), rok, anak `scale 0.62`.
- Aksi: `idle`, `walk`, `dig` (tusuk-angkat-lempar + nilai `toss` untuk gumpalan tanah), `hammer` (berdiri/jongkok),
  `pour` (ember miring), `wave`, `point`, `hold`. Gabungkan dengan `mixPose`.
- Benda di tangan lewat `holdR/holdL` (Sekop, Palu, Ember), di bahu lewat `shoulder` (Papan, Tiang). Benda besar yang
  diangkat dua tangan di atas kepala dibuat sebagai mesh dunia di atas tangan.

## 4. Tempat (`kit/GroundBlock.tsx`, `kit/Building.tsx`, `kit/Scene.tsx`)
- `World`: batas x muka depan, z muka depan (`z1`), z belakang, dasar irisan, dan `profile` permukaan (titik x,y).
  Sungai/parit = bagian profil yang turun di bawah 0.
- `Pit` lubang galian: `cut: true` untuk lubang yang terbelah muka depan (terlihat dalam irisan). Dalamnya dari `GroundState.dig`.
- `GroundState.waterTable` menggelapkan tanah jenuh + garis putus-putus air tanah; `cleared` mengupas rumput lokasi kerja.
- `House` + `HouseState`: telapak/umpak beton, besi stek, urug, tiang kayu (berdiri dari rebah), skor, balok, papan lantai,
  dinding papan, dinding anyaman bambu, pagar bambu, tangga dengan alas bata, kuda-kuda, usuk, seng gelombang.
- `Kampung`: rumah panggung latar, pohon, semak; semua di dalam batas x irisan dan masuk kabut.
- Dalam ruangan: gaya ini hampir selalu luar ruangan; untuk interior, iris dinding depan (bukan tanah) dengan pola yang sama.

## 5. Cahaya dan suasana (`Lights`, `Sky`, `Weather`)
- Siang hangat: matahari dari depan-kanan atas supaya muka depan dan kanan sama-sama terang; isian biru dari kiri.
- `sunShift` menggeser matahari tiap lompatan waktu (terasa hari berganti).
- Hujan: `storm` 0..1 (langit abu, matahari redup tapi tetap terbaca), `Rain` 2D, `RainRings` di permukaan air, `flash` kilat.
- Jangan terlalu gelap: penampang harus tetap terbaca saat hujan; atur exposure tetap, jangan turunkan cahaya langit.

## 6. Kamera, transisi, caption
- Kamera selalu dari arah yang sama (`DIR` 3/4 depan-kanan, agak tinggi). Tiap langkah: satu dorong pelan (jarak berkurang
  0.5-1.5 m) atau bingkai ulang. Tidak ada orbit. Ganti posisi kamera hanya di bawah kilat `TimeJump`.
- Langkah sempit (gali, pondasi): jarak 11-13 m, titik pandang di permukaan tanah. Langkah tinggi (dinding, atap): 17-20 m.
- `TimeJump`: kilat krem lembut 15 frame + pil "+3 hari" di atas (y 300) dengan jam berputar.
- `StepCaption`: satu kata tebal di bawah (y 1270), di atas lapisan batu/kerikil (bagian paling tidak penting), dengan pil
  "LANGKAH n/6" dan titik progres. Nada `bahaya` (merah) untuk masalah, `aman` (hijau) untuk penutup.

## 7. Kesalahan umum
- Kamera terlalu dekat: rumah terpotong, irisan tidak terlihat. Selalu cek bahwa garis tanah ada di tengah layar.
- Caption di atas menutupi tokoh di teras. Taruh caption di lapisan bawah.
- Banjir gelap pekat: naikkan warna air (krem-coklat, opasitas 0.6) dan pertahankan cahaya langit.
- Tiang rebah menembus badan pengangkat: taruh pengangkat 0.5 m di belakang garis tiang.
- Lubang terbelah harus punya takik di muka depan DAN takik di permukaan; lubang biasa = lubang di permukaan.
- Tekstur papan dipakai untuk tiang -> terlihat seperti bata. Pakai `postTex` (serat vertikal).
- Lembar atap meluncur dari arah yang salah: turunkan dari atas (normal lereng), bukan dari balik bubungan.
- Jangan pakai angka teknik (ukuran besi, mutu beton) kecuali pasti; cerita cukup umum dan masuk akal.

## 8. Peta file
- `kit/palette.ts` warna dan huruf; `kit/textures.ts` semua tekstur prosedural (strata, tanah, urug, beton, bata,
  papan, lantai, gedek, seng, rumput, tanah becek, tiang).
- `kit/GroundBlock.tsx` irisan tanah, lubang, gundukan, air tanah; `kit/Water.tsx` air dalam potongan + riak hujan.
- `kit/Worker.tsx` tokoh + aksi; `kit/Props.tsx` sekop, palu, ember, papan, tiang, bata, gerobak, tangga.
- `kit/Building.tsx` rumah panggung bertahap; `kit/Scene.tsx` kamera, cahaya, langit, hujan, kampung latar;
  `kit/Overlay.tsx` caption satu kata, lompatan waktu, vignet.
- `stories/rumah-panggung.tsx` contoh lengkap: WORLD, SPEC, STEPS, JUMPS, houseAt/groundAt/waterAt/weatherAt, CAM, cast().
