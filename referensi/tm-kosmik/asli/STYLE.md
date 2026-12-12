# Gaya: Explainer Datar Kosmik

## 1. Ciri gaya

Explainer sains vektor datar yang cerah dan ramah. Semua benda adalah bentuk geometris bulat tanpa garis luar,
diisi gradasi jenuh (terang di kiri atas, gelap di kanan bawah), dengan satu garis kilau putih di sisi yang kena
cahaya dan pendar lembut (glow radial) di sekitar benda terang. Latar utama angkasa nila-plum dengan awan nebula
merah muda, biru, dan mint yang sangat lembut, bintang empat sudut yang berkelip, dan debu cahaya melayang.
Penonton langsung mengenali genre "explainer sains animasi" dari: angkasa bercahaya, planet bulat bergradasi,
diagram yang hidup (kisi melengkung, cahaya merambat, jam henti), makhluk lucu yang bereaksi, dan kamera yang
menyelam/mundur skala antar adegan.

Versi TypeMotion sendiri: tokoh **Bulet** (makhluk bulat dengan antena keriting berujung bintang madu), palet
nila-plum + madu + koral + mint, huruf Baloo 2 bulat tebal dengan tepi tinta nila. Jangan meniru maskot, palet,
huruf, atau komposisi khas channel mana pun.

## 2. Palet dan tipografi

| Nama | Hex | Dipakai untuk |
|---|---|---|
| angkasa | `#0B0A2E` -> `#1E1257` -> `#3A1872` -> `#5C1F7E` | latar `SpaceBg` (gradasi miring) |
| nebula | `#E2489A` `#3D6BFF` `#2ED3B7` (opasitas 0,4-0,55) | awan lembut di latar |
| bintang | `#FFF4DD` | titik + bintang empat sudut |
| matahari | inti `#FFF8D6`, tengah `#FFCB47`, tepi `#FF7A3D`, pendar `#FF9A4A` | `Sun`, glow hangat |
| bumi | laut `#38D1E0` `#1F7FC2` `#173E8A`, darat `#A6EB6E` `#4FBF5A` | `Earth` |
| malam/bayangan | `#120C38` | sisi gelap planet, lapisan gelap |
| tinta | `#1A0F45` | tepi teks, pupil, mulut |
| madu | `#FFD24A` | kata kunci, tag, antena Bulet |
| koral | `#FF6F61` | aksen, payung, kursi |
| mint | `#5EF2C6` | aksen kedua, jejak, tag twist |
| siang | langit `#3FA9FF` `#8FD8FF` `#FFE7B8`, laut `#22B8D6` `#127FB8`, pasir `#FFD99A` `#F2B66E` | `Pantai` |
| Bulet | persik `#FFC6A8/#FF9A76/#E06A55`, mint, lila, madu, langit (lihat `BODY`) | tokoh |

- **Baloo 2 ExtraBold** (Google Fonts, OFL) untuk teks VO, judul, CTA: putih, bayangan tinta nila tebal di delapan arah
  + bayangan lembut. Kata kunci madu dan 12% lebih besar. Ukuran 96-120 px. Kata meletup (skala 0,55 -> 1, ease back).
- **Nunito Black** untuk label kecil (merek, sumber data) 26-34 px.

## 3. Tokoh dan bentuk

- Bentuk dasar lingkaran/elips. Satu benda = gradasi radial 3 warna (terang/dasar/gelap) + detail di dalam clipPath
  + bayangan miring ke arah jauh dari cahaya + kilau tepi putih + glow (untuk benda terang).
- `Bulet`: badan elips 132x128 bergradasi, perut lebih terang, mata putih besar dengan pupil nila dan kilau, pipi
  merah muda, mulut sesuai mood, dua lengan kapsul (bahu di sisi badan), dua kaki elips, antena keriting dengan bintang
  madu bercahaya. Tinggi ~150 satuan + antena. Reaksi lewat mood + `squash` (melompat/kaget) + `shiver` + lengan.
- Planet/Bumi: benua bulat abstrak (bukan peta nyata), awan pipih, terminator gelap mengikuti arah cahaya.
- Diagram: garis tipis biru muda (`#9CC4FF`) untuk kisi, putus-putus untuk orbit dan "bekas" benda, garis madu/mint
  untuk yang bergerak penting (cahaya, jejak).

## 4. Gerak dan kamera

- Selalu ada yang bergerak: bintang berkelip, debu naik, sinar matahari berputar, benua berputar, Bulet bernapas dan berkedip.
- Kamera: `camPath` (keyframe x, y, zoom; zoom diinterpolasi logaritmik), dorong pelan 1,0 -> 1,1 per adegan.
- Transisi: `zoomIn` (adegan lama membesar 4,5x ke titik fokus, adegan baru tumbuh dari 0,45) untuk "masuk ke"
  benda; `zoomOut` untuk mundur ke gambaran besar; kilau putih 0,28 di batas. Putar balik: render adegan dengan
  frame mundur cepat + garis scan + ikon rewind.
- Letusan: `Glow` putih membesar + `ShockRing` + `Burst` + getar kamera 10-14 frame.
- Easing: `inOut(cubic)` untuk kamera, `out(back)` untuk letupan teks/tag/tokoh.

## 5. Tekstur dan cahaya

- Tidak ada tekstur kasar: kesan premium datang dari gradasi bersih, glow lembut, dan vinyet nila di tepi layar.
- Satu sumber cahaya per adegan; semua `lightAng` planet mengarah ke sumber itu.
- Gelap/malam: `Pantai day={0}` (langit angkasa, bintang muncul, lapisan malam di atas semua), Bulet `dark`.

## 6. Larangan

- Meniru channel sains tertentu (burung/maskot khas, palet khas, huruf khas, komposisi ikonik). Jangan sebut nama channel.
- Garis luar hitam, tekstur foto, gambar dari luar, emoji di teks.
- `Math.random()`/`Date`; id gradasi/clip yang sama untuk dua benda berbeda dalam satu adegan.
- HTML (div) di dalam `<Stage>` (tidak akan tampil).
- Teks di luar y 300-1450, lebih dari 4 baris, atau benda terang di belakang teks.
- Anggota tubuh dobel, tokoh diam tanpa reaksi, angka tanpa dua sumber.

## 7. Cocok / kurang cocok

Cocok: sains "gimana kalau" dan "ternyata", antariksa (Matahari, Bulan, planet, cahaya, gravitasi), biologi
sederhana (tubuh, sel, tumbuhan, hewan kecil), fisika/kimia sehari-hari, cara kerja alam, edukasi anak dan remaja,
fakta dengan twist, pembuka materi pelajaran.
Kurang cocok: cerita drama/horor berwajah manusia (Bulet terlalu lucu untuk emosi berat), demo produk/aplikasi,
data berat banyak grafik (pakai gaya infografis), sejarah dengan tokoh nyata, peta detail. Benua dan tempat sengaja
abstrak, jadi kurang cocok untuk "di mana persisnya". Render sedang: 0,5-1 detik per frame (kisi + glow paling berat).

## 8. Peta file

| File | Isi |
|---|---|
| `kit/palette.ts` | `W`, `H`, huruf `ROUND` (Baloo 2) dan `SMALL` (Nunito), `K` (warna), `BODY` (warna Bulet), `hash`, `mix` |
| `kit/space.tsx` | `KDefs` (gradasi/glow/filter bersama), `SpaceBg`, `Stars`, `Dust`, `Vignette` |
| `kit/bodies.tsx` | `Sun`, `Earth`, `Planet`, `Orbit`, `Glow`, `ShockRing`, `Burst`, `LightPacket`, `SpeedLines` |
| `kit/bulet.tsx` | `Bulet`, `Mood`, `buletHand`, `handLocal`, `autoBlink` |
| `kit/grid.tsx` | `WarpGrid`, `well`, `gridPt`, `FrontRing`, tipe `Plane` |
| `kit/land.tsx` | `Pantai` (siang/gelap), `SkyGrad` |
| `kit/props.tsx` | `Kelapa`, `KursiPantai` + `SEAT_Y`, `Sekop`, `IstanaPasir`, `Nyiur`, `Payung`, `Stopwatch`, `BolaPantai` |
| `kit/camera.tsx` | `Stage`, `cam`, `camPath`, `camOf`, `shake`, `Scenes` (zoomIn/zoomOut/fade/cut) |
| `kit/text.tsx` | `BigText` + `w()`, `Brand`, `Source`, `Tag` |
| `kit/closing.tsx` | `Cta` (penutup standar) |
| `stories/matahari-hilang.tsx` | cerita contoh 32,3 dtk + `MatahariSampul` |
| `stories/pilot-matahari.tsx` | pilot 3,7 dtk + `HookScene` |
| `stories/uji-biji.tsx` | cerita uji 11 dtk (pola terpendek: set baru `Kebun`, benda baru `Biji`, `Akar`, `Tunas`, `Gembor`) |
| `entry.tsx` | `Contoh`, `Sampul`, `Uji`, `Cerita`, `Pilot` |
