# Gaya: Poster Sinematik

## 1. Ciri gaya

Tiap shot adalah poster film fakta yang hidup. Langit gradasi dramatis memenuhi layar, satu elemen langit raksasa
(Bulan, Matahari, Bumi) menjadi pahlawan, di depannya siluet berlapis (kota, candi, gunung, perahu, orang) dengan
tepi cahaya tipis dari arah benda langit. Atmosfer menumpuk: sinar dewa, garis cahaya diagonal seperti cincin
planet, kabut, debu cahaya melayang, vinyet, grain film. Judul serif kapital raksasa berisi gradasi emas atau krem
dengan kilau yang menyapu. Kamera selalu mendorong pelan dengan paralaks; antar poster zoom-through.
Bedanya dengan gaya lain: tanpa wajah, tanpa garis tepi kartun, tanpa panel; satu gambar megah per kalimat VO.

## 2. Palet dan tipografi

Lihat `kit/palette.ts`. Langit selalu 6 titik gradasi (atas -> cakrawala).

| Nama | Nilai | Dipakai untuk |
|---|---|---|
| `skyOf(bright, dark)` | ungu `#24104A` -> merah muda `#E57390` -> jingga `#FFD49A` | malam biasa; bright = malam terang; dark = malam pekat (twist) |
| `SKY.dawn` | `#1E1446` -> `#E2827C` -> `#FFE0A6` | fajar keemasan, sejarah, harapan |
| `SKY.ember` | `#1A0620` -> `#C4482E` -> `#FFB060` | api, gunung api, Bumi purba |
| `SKY.storm` | `#0E0A1E` -> `#9A7EA0` | badai, laut gelap, ancaman |
| `GOLD` | `#FFF3CF` `#F8D98E` `#E3A94F` `#B87B33` | kata kunci, angka, merek |
| `CREAM` | `#FFFFFF` `#FFF1E2` `#F4D6C4` | baris pengantar judul |
| siluet | `#170C1D` (depan), `#2A1730` (tengah), `#4A2A52`-`#5A3460` (jauh) | makin jauh makin terang/ungu |
| rim | `#FFC9B8` / `#FFD6B0` / `#FFC9A0` | tepi cahaya siluet dan bangunan |
| emas penanda | `#F8D98E` | garis ukur, sambungan menyala, label |

- Judul: **Cinzel** 700 (OFL), kapital, spasi huruf 0.05em (gold) / 0.12em (cream). Ukuran gold 110-190, cream 60-80.
  Bayangan ganda gelap ungu. Otomatis diperkecil agar muat 1000 px (`fit`).
- Label, caption, CTA, nama merek: **Montserrat** 600-700, spasi huruf lebar untuk merek (0.42em).

## 3. "Tokoh" dan bentuk

- Pemeran utama = benda: `Moon`, `Sun`, `Earth` (gambar di lingkaran r=100 lalu diskalakan; halo + sinar dewa di
  belakang), `Candi`/`Stupa`/`Monument`, air (`Water`, `Flood`, `WaveWall`, `WaterSheet`, `Spray`), api (`Volcano`, `Embers`).
- Siluet bertepi cahaya: isi gelap rata, satu tepi terang ke arah sumber cahaya (2-3 px), tanpa garis luar hitam.
- Tokoh manusia: `Siluet` (tinggi 150-300 px, tanpa wajah), sendi bahu-siku dan pinggul-lutut, pose `POSE`
  (`berdiri`, `menunjuk`, `takjub`, `melangkah`, `rentang`) dicampur `mixPose`. Satu komponen = satu orang.
- Bangunan: balok bergradasi `stoneLit`/`stoneShade`, sisi kanan lebih gelap, lis atas bercahaya, garis sambungan
  tipis. Kota: jendela menyala acak deterministik + glow.

## 4. Lapisan, gerak dan kamera

- Lapisan paralaks `camT(push, k, dy)`: langit k 0.3, garis cahaya 0.5, elemen pahlawan 0.6-0.7, latar jauh 0.85-0.9,
  aksi utama 1.0-1.1, latar depan 1.3-1.4. `push` 0..1 sepanjang poster (linear atau ease-out).
- Getar `shakeT(f, amp, k)` hanya saat hantaman (ombak, teras jatuh, balok mengunci), amp 6-15, < 1 detik.
- Hentakan judul: baris muncul di onset kata (`at`), skala 1.14 -> 1 dalam 12 f, kilau menyapu 54 f.
- Transisi `zoomThrough`: 5 f maju (skala 1.28 + blur 7) lalu 6 f mundur (1.16 -> 1), kilat krem <= 0.22.
  Judul ikut setengah skalanya.
- Durasi poster 2,5-4,5 detik; panjang total 10-35 detik.
- Penutup opsional: `CloseShade` + `ChatBox` (prompt diketik) + `Cta` (pertanyaan, instruksi, merek emas).

## 5. Tekstur dan suasana

- Grain film (`#grain`, turbulence berganti seed tiap frame, overlay 0.09), vinyet ungu tua, debu cahaya 80 butir.
- Cahaya hangat (`wash`) layar penuh mode screen untuk malam terang / fajar.
- Kabut `Mist` di kaki bangunan memberi kedalaman; `CloudBands` melintasi Bulan.
- Twist/suram: `skyOf(0, 1)` + lapisan gelap 0.28; harapan/fajar: `SKY.dawn` + wash 0.5-1.

## 6. Larangan

- Poster diam di 2 detik pertama; judul tanpa gerak di belakangnya.
- Kejadian merusak yang samar (air tipis, api titik kecil, tanpa buih/cipratan/getar).
- Judul emas di atas cakram terang, atau bangunan menembus baris judul.
- Kalimat panjang di layar; lebih dari 3 baris judul; teks di luar y 300-1450 (kecuali label di tanah gelap y 1600-1760).
- Angka/klaim tanpa dua sumber; angka yang sumbernya tidak konsisten.
- Wajah detail, gaya kartun bergaris tepi, warna neon jenuh, logo atau landmark yang meniru foto/merek nyata.
- `Math.random()`, potong keras, fade panjang ke hitam.

## 7. Cocok dan kurang cocok (jujur)

Cocok: sains "gimana kalau", fakta mengejutkan dengan satu angka kuat, hook sejarah (candi, monumen, peristiwa),
teaser/trailer, pembuka mini dokumenter, konten tanpa wajah dengan VO narator, kutipan epik.

Kurang cocok: dialog antar tokoh, komedi situasi, tutorial langkah demi langkah, data banyak angka (pakai gaya
infografis), produk/iklan dengan foto, cerita yang butuh ekspresi wajah. Bentuk baru (hewan, kendaraan rumit)
harus digambar sendiri sebagai siluet; kit hanya menyediakan langit, alam, kota, candi, air, api, orang siluet.
Rendernya berat (blur SVG): sekitar 1-2 detik per frame di mesin biasa.

## 8. Peta file

| File | Isi |
|---|---|
| `kit/palette.ts` | `W`, `H`, `hash`, huruf `SERIF`/`SANS`, `GOLD`, `CREAM`, `P`, `NIGHT`, `skyOf`, `SKY` |
| `kit/defs.tsx` | `Defs`: semua gradien dan filter bersama (id tercantum di kepala file) |
| `kit/frame.tsx` | `Frame`, `SkyFill`, `camT`, `shakeT`, `zoomThrough`, `ZoomStage` |
| `kit/atmosphere.tsx` | `Stars`, `Streaks`, `Dust`, `CloudBands` |
| `kit/celestial.tsx` | `Moon`, `Sun`, `Earth`, `GodRays` |
| `kit/city.tsx` | `makeCity`, `FAR`, `NEAR`, `GROUND`, `City`, `Bushes`, `Monument`, `Plaza` |
| `kit/kota.tsx` | `CityPoster`: set kota malam lengkap (Bulan, banjir, dinding air, getar, `hero` pengganti) |
| `kit/water.tsx` | `Water`, `Flood`, `WaveWall`, `WaterSheet`, `Spray`, `wavyEdge`, `crestPts` |
| `kit/landscape.tsx` | `Volcano`, `Embers`, `ForeRocks`, `Ridge`, `Mist`, `Sea` |
| `kit/landmark.tsx` | `Candi`, `CANDI_TIERS`, `candiImpact`, `Stupa`, `StoneBlock`, `DustPuff` |
| `kit/figure.tsx` | `Siluet`, `POSE`, `mixPose` |
| `kit/props.tsx` | `Crane`, `Boat`, `Ruler`, `RulerDefs` |
| `kit/split.tsx` | `SplitScreen` (SEKARANG vs KALAU) |
| `kit/text.tsx` | `Title`, `Titles`, `TitleBlock`, `TitleLine`, `Caption`, `Billing`, `Label`, `GoldText` |
| `kit/closing.tsx` | `ChatBox`, `CloseShade`, `Cta` |
| `stories/bulan-dekat.tsx` | cerita contoh 32 detik (8 poster) + `BulanSampul` |
| `stories/pilot-bulan.tsx` | pilot 9 detik, 1 poster + caption kata demi kata |
| `stories/uji-candi.tsx` | uji 11 detik, 3 poster: candi tersusun, balok terkunci, siluet di depan candi |
| `entry.tsx` | `Contoh`, `Sampul`, `Uji`, `Cerita`, `Pilot` |
