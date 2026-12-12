# Gaya Cukil Kayu (woodcut / linocut)

## 1. Ciri gaya

Setiap frame tampak seperti cetakan blok kayu: dua-tiga tinta datar (indigo, merah vermilion, hitam) di atas
kertas cetak krem, dengan bayangan dan cahaya yang dibuat dari guratan pahat, yaitu garis putih runcing di dua ujung
tempat kayu dibuang. Tinta tidak rata (bintik kertas, bercak tipis), tiap warna sedikit salah register, dan gerak
dibulatkan ke kelipatan 3 frame seperti cetakan yang diganti satu per satu. Bedanya dengan gaya lain: tidak ada
gradasi, tidak ada garis luar, tidak ada bayangan lembut. Terang-gelap hanya dari lebar dan rapat guratan.

## 2. Palet dan tipografi

| Peran | Hex |
|---|---|
| Kertas dasar / terang | `#EEE3C9` / `#F5EDDA` |
| Serat kertas | `#BFA77E` |
| Indigo (langit, laut) | `#203062` |
| Merah (matahari, kain, lentera, huruf penutup) | `#C63F27` |
| Hitam (tokoh, perahu, papan huruf) | `#18140F` |
| Pensil margin | `#7D766B` |

Tidak boleh ada warna lain. Huruf: **Alfa Slab One** untuk papan huruf pahat (huruf putih dicungkil di blok tinta),
**IM Fell English italic** untuk tanda pensil di margin (judul, nomor edisi). Keduanya Google Fonts (OFL).

## 3. Tokoh (`kit/figure.tsx`)

- Siluet hitam penuh dengan otot (lengan dan paha menggembung di tengah ruas), tangan bertelapak dan ibu jari.
  Rangka: pinggul (0,0), `lean` = condong pinggang, `hunch` = punggung membungkuk di atas pinggang (tulang
  punggung melengkung), `tilt` = kepala relatif dada, lengan dan kaki dua ruas (sudut dari arah lurus ke bawah,
  positif = ke depan). Siku dan lutut hampir selalu sedikit menekuk: beri ruas bawah sudut yang beda dari ruas atas.
- `turn` 0..1: 0 = profil samping, 0.4-0.6 = tiga perempat (dada melebar, bahu dan pinggul dekat bergeser ke
  depan, dua mata terlihat, hidung dicungkil). Pakai tiga perempat untuk tokoh yang ekspresinya penting.
- Wajah besar (kepala bapak r=54 pada skala 1) dicungkil putih: alis tebal runcing, mata putih berpupil hitam
  (`gaze` menggeser pupil, `blink` memejamkan), hidung, mulut, telinga, kerut (bapak). Ekspresi: `tekad`
  (alis turun ke hidung, bibir terkatup), `tegang` (mata memicing, gigi terkatup bergaris: untuk mengejan),
  `teriak` (mulut terbuka dengan gigi atas), `kaget`, `senyum` (mata busur, senyum lebar), `rindu`.
  Ukuran minimal: jari-jari kepala di layar 60 px atau lebih supaya alis dan mulut terbaca di lebar 360 px.
- `Potret`: kepala dan bahu sebesar layar (r 220-260), diterangi satu sisi. Sisi terang dicungkil busur
  konsentris yang melebar ke arah cahaya, sisi gelap hitam penuh, tepi wajah diberi garis merah (pantulan
  lentera), jambang dari serpihan putih, fitur wajah bertepi hitam supaya tidak hilang di antara guratan.
  Potret memakai tata letak wajah sendiri (`FaceLayout`), karena proporsi tiga perempat dekat beda dari tokoh kecil.
- Gerak berbobot, bukan bolak-balik sinus. Pola siklus kerja (`cycle(t, periode)` di cerita contoh):
  ancang-ancang pelan (merendah, lutut menekuk, punggung membungkuk, sekitar 50% siklus, ease in-out), lalu aksi
  cepat (sekitar 15%, ease out cubic), lalu tahan sebentar. Benda yang didorong/ditarik bergerak HANYA saat aksi
  (perahu meluncur, jala naik bertahap). Lemparan: siap, jongkok, ayun ke belakang, lempar, ikut terbawa, kembali.
  Lompat: jongkok, melesat, di udara (parabola), mendarat menekuk, berdiri. Ekspresi ikut fase: `tegang` saat
  mengejan, `teriak` saat lepas tenaga, `tekad` saat bersiap. Benda di sekitar ikut bereaksi (perahu oleng saat
  jala dilempar, lentera berayun saat perahu didorong).
- Garis putih pemisah (`halo`) di sekeliling siluet supaya tokoh hitam terbaca di atas indigo; lengan dan kaki
  dekat punya garis putih sendiri supaya terpisah dari badan.
- Pakaian blok warna lain: Bapak caping hitam + sarung merah kotak-kotak, Ibu kerudung merah + kain indigo bertitik,
  Anak baju merah + celana indigo.
- Tangan memegang: `joints(...)` memberi posisi tangan di layar. Taruh benda tepat di `handN`/`handF`, gambar lewat
  `held` (di bawah lengan dekat, jadi jari menutup gagang). `between` untuk benda yang harus di antara badan dan
  lengan dekat (lambung depan perahu: kaki tertutup, lengan tetap di depan). `noLegs` untuk tokoh duduk di perahu.
- Berdiri di tanah: `y = lantai - joints(...).footDrop`, dihitung ulang tiap frame (saat jongkok badan ikut turun).

## 4. Tempat (`kit/scene.tsx`)

- Langit malam `NightSky` wajib beda arah guratan dengan laut (laut = mendatar mengikuti ombak).
  `center`: guratan memancar dari bulan, atau dari titik di bawah cakrawala (sinar fajar yang akan datang).
  `dome`: busur konsentris berpusat di bawah cakrawala, makin lebar dekat cakrawala. Bintang empat dan delapan
  sudut. Garis cakrawala putih tegas di `y1`; pita laut terjauh dibuat hampir gelap penuh supaya garis itu terbaca.
- Isi langit kosong: `Moon` (sabit dengan cincin), `NightCloud` (tumpukan guratan putih mendatar beralas indigo,
  memotong bulan di belakangnya), `Island` (bukit hitam di cakrawala, lampu rumah merah), `Gull`.
- `DawnSky` (kertas terbuka, garis indigo menebal ke atas, matahari merah dengan sinar dan cincin), `Cloud`.
- Laut: `Sea` berlapis pita ombak; pilih `from`/`to` untuk menyelipkan perahu dan tokoh di antara pita. `Swell`
  ombak besar latar depan, `Splash` percikan (`paper` dan `drop` besar untuk ciprat di depan potret), `Beach`
  pasir berbintik dengan tepi basah.
- Benda: `Jukung` (lambung, pita merah, mata haluan, cadik, tiang lentera; `part="back"|"front"`), `Lantern`,
  `LanternGlow` (cincin merah), `Net` (jala), `Fish`, `Basket`, `Palm`, `Hut`.
- Dalam ruangan (untuk cerita baru): dinding = blok hitam dengan guratan papan vertikal (`hatch` angle PI/2),
  lantai = kertas dengan garis hitam mendatar, jendela = lubang kertas dengan tirai merah.
- Generator guratan di `kit/gouge.ts`: `hatch` (garis sejajar putus-putus), `flow` (garis mengikuti bentuk lewat
  `curve(u,v)`), `rings`, `rays`, `chips`, `taper`, `roughPoly`.

## 5. Cahaya dan suasana

- Malam: hampir semua indigo, guratan tipis, hanya lentera merah (cincin merah di gelap) dan bulan.
- Subuh: guratan langit makin lebar dekat cakrawala (`glow` 0.4-0.75), sinar memancar dari bawah cakrawala.
- Fajar/siang: kertas mendominasi, matahari merah, pantulan merah di laut (`sunX`).
- Wajah diterangi lentera: `Potret` dengan `glow` berkedip ikut lentera, cincin `LanternGlow` besar di belakang kepala.
- Seram: hitam lebih banyak, guratan rapat dan sempit, merah hanya satu titik.
- Hangat: merah lebih luas (kain, matahari, papan huruf merah).

## 6. Kamera, transisi, caption

- `Cam`: zoom 1.00-1.08 dan geser kecil, dibulatkan per 3 frame. Tidak ada orbit.
- Transisi `roller`: brayer lewat dari atas (silinder karet bertinta indigo dengan tutup ujung dan baut as, rangka
  garpu besi, gagang kayu bubut merah bercincin logam), cetakan baru tertinggal di belakangnya dengan kilap tinta
  basah dan bayangan guratan di depannya.
- Transisi `press`: lembar baru yang SUDAH bertinta diletakkan dari kanan di atas cetakan lama (sedikit miring,
  tepi bayangan dari guratan hitam), lalu ditekan (zoom 1.2% selama 4 frame) sementara bintik "cetakan pertama"
  tipis menghilang. Tinta lama dan baru selalu terlihat; tidak ada frame kertas kosong. Pakai `press` untuk
  pindah ke shot dekat atau suasana baru (malam ke fajar).
- Caption = `Plank`: papan tinta bertepi kasar, huruf putih dipahat kiri ke kanan dengan serpihan kayu, y 250-560.
  Hitam atau merah. Jangan indigo di atas langit indigo. Baris puisi boleh dipecah di dua shot. Baris penutup boleh
  papan merah, akhiri dengan `Seal` (cap merah).
- Tanda pensil (judul, nomor edisi, coretan tanda tangan) di margin bawah memperkuat kesan cetakan asli.

## 7. Kesalahan umum

- Bidang kertas kosong di shot baru membuat shot lama tembus: `PrintReel` sudah mengalasi tiap shot dengan kertas;
  jangan hapus.
- Kaki tokoh tenggelam di pita laut depan: pakai `from` pita terakhir saja, atau `between` lambung perahu.
- Langit dan laut terlihat sama: jangan pernah beri langit guratan mendatar. Pakai `center` (memancar) atau `dome`
  (busur). Guratan tegak pendek terbaca sebagai HUJAN; hindari kecuali memang hujan.
- Langit kosong di atas tokoh: isi dengan bulan, awan guratan, pulau di cakrawala, atau naikkan cakrawala.
- Tokoh kaku: kalau semua sendi lurus dan gerak hanya sinus, tambahkan `hunch`, tekuk lutut dan siku, dan pakai
  siklus ancang-ancang, aksi, tahan. Wajah tidak terbaca: perbesar skala, pakai `turn` 0.4-0.6, atau shot `Potret`.
- Tiga perempat: lengan dekat yang diangkat lurus ke atas menutupi wajah. Arahkan ke depan-atas (sudut 2.1-2.4).
- `Potret`: tepi caping di atas alis (sudah digeser), lentera digantung di bawah tepi caping, bukan menembusnya.
- Caping seperti tongkat saat menunduk: sudut caping sudah dibatasi; jangan memutar kepala lebih dari 0.6 rad.
- Gerak halus 30 fps merusak rasa cetakan: selalu `onThrees(f)` untuk gerak tokoh, ombak, kamera.
- Filter berat: lebih dari ~3 proses still sekaligus bisa menghasilkan frame putih; render still berurutan. Cek
  video penuh: rata-rata luma tiap frame (ffmpeg `signalstats`) tidak boleh melonjak ke warna kertas polos.

## 8. Peta file

```
kit/palette.ts    warna, font, ukuran, area pelat
kit/gouge.ts      generator guratan (hatch, flow, rings, rays, chips, taper, roughPoly)
kit/print.tsx     filter cetak, kertas, salah register (Ink, PrintShot), InkLoad, PencilMarks, onThrees
kit/figure.tsx    Orang (bapak/ibu/anak), Potret (close-up), Face, Pose (hunch, turn), mixPose, joints
kit/scene.tsx     NightSky (center/dome), Moon, NightCloud, Island, DawnSky, Cloud, laut, pantai, perahu,
                  lentera, jala, ikan, bakul, kelapa, rumah, burung
kit/lettering.tsx Plank (papan huruf pahat), InkWords, Seal
kit/reel.tsx      sequence, PrintReel (transisi roller/press, brayer), Cam
stories/nelayan.tsx  contoh: puisi "Subuh", 6 shot (termasuk close-up wajah), 590 frame; pola siklus gerak
entry.tsx         Contoh (1080x1920) dan Sampul (1080x1350, potret diterangi lentera)
```
