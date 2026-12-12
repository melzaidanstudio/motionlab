---
name: typemotion-kosmik
description: TypeMotion gaya Explainer Datar Kosmik. Video vertikal gaya Explainer Datar Kosmik di Remotion - explainer sains vektor datar yang cerah: latar angkasa nila-plum bercahaya dengan nebula dan bintang berkelip, Matahari/planet/Bumi bulat bergradasi dengan cahaya tepi lembut, makhluk bulat lucu (Bulet) yang bereaksi di tiap adegan, kisi gravitasi melengkung, paket cahaya, jam henti, kamera mulus dan transisi zoom menyelam/mundur skala. Pakai saat diminta "video gaya explainer sains", "explainer datar", "animasi sains lucu", "gimana kalau...", "ternyata...", "what if science video", "flat vector science explainer", "space explainer", "kurzgesagt-like" (buat versi orisinal sendiri, jangan meniru channel), "animated science short", "edukasi sains anak/remaja", atau konten fakta sains dengan VO narator. Cocok untuk sains "gimana kalau", fakta antariksa, biologi (tubuh, sel, tumbuhan), fisika sehari-hari, cara kerja alam, dan edukasi dengan twist.
---

# Explainer Datar Kosmik

## 1. Yang dihasilkan

- Video 1080x1920, 30 fps, MP4, dibuat dengan Remotion + React (SVG + CSS murni; tanpa gambar dari luar, tanpa AI gambar).
- Ciri: vektor datar tanpa garis luar, gradasi jenuh, cahaya lembut (glow) di sekitar benda terang, kilau tepi putih di
  sisi yang kena cahaya, makhluk bulat lucu yang selalu bereaksi, teks bulat tebal putih bertepi nila dengan kata kunci madu.
- Kamera bergerak terus (dorong pelan, `camPath`), adegan disambung transisi skala: **zoomIn** (menyelam ke titik,
  mis. masuk ke Bumi/sel) dan **zoomOut** (mundur ke gambaran besar), dengan kilau putih singkat.
- Cerita contoh: `stories/matahari-hilang.tsx` "Gimana kalau Matahari tiba-tiba hilang?" (32,3 dtk, 9 adegan:
  Matahari lenyap, pantai tetap cerah (bola pantai), cahaya 8 menit 20 detik, kisi gravitasi "telat 8 menit", gelap, Bumi melesat ~30 km/dtk,
  putar balik, twist "Matahari yang kamu lihat = Matahari 8 menit lalu", CTA). Pilot: `stories/pilot-matahari.tsx`.
  Uji: `stories/uji-biji.tsx` "Yang keluar duluan dari biji ternyata akar" (11 dtk).
- Still `Sampul` 1080x1350 untuk thumbnail feed.
- **Suara dan musik dibuat TERPISAH.** Skill ini hanya gambar dan animasi. Setiap kalimat VO tampil sebagai `BigText`
  dengan waktu per kata (`w("kalimat *kunci*", [frame, ...])`), jadi mudah ditimpa VO apa pun: rekam VO-mu, ukur
  onset tiap kata, lalu ganti angka frame-nya. Gabungkan: `ffmpeg -i video.mp4 -i suara.wav -c:v copy -c:a aac -shortest jadi.mp4`.

## 2. Pasang

1. Salin folder `template/` di dalam skill ini ke folder project baru.
2. Di folder itu jalankan `npm ci` (Node 20.19+ atau 22.13+, ffmpeg di PATH).
3. Cek contoh:
   `node node_modules/@remotion/cli/remotion-cli.js still src/styles/kosmik/entry.tsx Contoh out/kosmik/f30.png --frame=30 --gl=angle`
   Buka PNG-nya. Kalau terlihat Matahari bercahaya di angkasa ungu, Bumi kecil dengan makhluk bulat oranye di atasnya,
   dan teks "Gimana kalau Matahari tiba-tiba hilang?", pemasangan beres.

## 3. Membuat cerita baru

1. **Fakta dulu.** Tiap angka/tanggal/klaim harus didukung DUA sumber yang sepakat (lembaga resmi: NASA, BPS, WHO,
   jurnal, ensiklopedia). Kalau tidak bisa, buang angkanya dan pakai kalimat kualitatif. Angka di layar diberi
   `<Source>` kecil. Catat sumber di komentar atas file cerita.
2. **Tulis cerita 4-8 beat** (satu beat = satu kalimat VO = satu adegan atau satu pergantian besar) dan **minta
   persetujuan pengguna** sebelum menggambar. Pola yang terbukti: hook "gimana kalau / pernah nggak" dengan kejadian
   besar -> kejutan kecil ("anehnya...") -> penjelasan bergambar (diagram hidup, bukan slide) -> akibat dramatis ->
   "tapi tunggu" -> twist "ternyata..." yang menyangkut penonton sendiri -> CTA.
3. **Hook = aksi di frame 0.** Benda sudah bergerak/meledak/membesar di frame 0, kamera sudah mendorong. Teks hook tampil
   PENUH dan besar dari frame 0 (semua kata `at: -10`, `size={126}`); kejadian besarnya (letusan) di ~0,5 dtk.
   **Rehook tiap 3-4 detik**: adegan baru lewat zoomIn/zoomOut, angka meletup, letusan (`Burst` + `ShockRing`), lampu
   padam, putar balik, lelucon kecil (bola pantai memantul di kepala). Adegan "tidak terjadi apa-apa" tetap butuh gerak
   lucu. Satu konsep diagram maks ~4 detik dengan bahasa awam; hitungan (jam henti) cukup ~2 detik.
4. **Salin cerita** `stories/uji-biji.tsx` (pendek, 3 adegan) atau `stories/matahari-hilang.tsx` (panjang) menjadi
   `stories/<nama>.tsx`. Impor hanya dari `kit/` dan `src/core/`.
5. **Satu komponen per adegan**, menerima `f` (frame global), dibungkus `<Stage>` (svg + defs + vinyet):
   ```tsx
   const Adegan: React.FC<{ f: number }> = ({ f }) => {
     const k = camPath(f, [{ f: 0, x: 540, y: 1100, z: 1 }, { f: 90, x: 560, y: 1150, z: 1.1 }]);
     return (
       <>
         <Stage>
           <g transform={camOf(k, [540, 1100])}>
             <SpaceBg f={f} drift={f * 0.4} />           {/* atau <Pantai f day> / latar sendiri */}
             <Sun f={f} x={540} y={1200} r={150} />
             <Bulet f={f} x={300} y={1600} color="mint" mood="kagum" armR={150} blink={autoBlink(f)} />
           </g>
         </Stage>
         {/* Tag dan teks HTML di LUAR <Stage> (div tidak tampil di dalam svg) */}
       </>
     );
   };
   ```
   Rakit dengan `<Scenes f list={[{ from, to, el: (g) => <Adegan f={g} />, out: "zoomIn", focus: [x, y] }, ...]} />`,
   lalu di atasnya `BigText` per kalimat, `Source`, `Cta`, `Brand`.
6. **Bahan di kit**:
   - Angkasa: `SpaceBg`, `Stars`, `Dust`. Benda: `Sun`, `Earth` (spin, `lightAng`, `night`, `lights`), `Planet`
     (3 warna + cincin), `Orbit`, `Glow`, `ShockRing`, `Burst`, `LightPacket` (cahaya merambat), `SpeedLines`.
   - Diagram: `WarpGrid` + `well()` + `gridPt()` + `FrontRing` (kisi ruang-waktu/medan melengkung, gelombang merambat).
   - Darat: `Pantai` (siang <-> gelap lewat `day`), `SkyGrad`; properti `Nyiur`, `Payung`, `KursiPantai`, `IstanaPasir`,
     `Kelapa`, `Sekop`, `BolaPantai`, `Stopwatch`.
   - Tokoh: `Bulet` (5 warna `BODY`: persik, mint, lila, madu, langit; 6 mood: senang, kaget, kagum, dingin, tenang,
     bingung; `armL/armR` 0 = turun, 90 = samping, 150 = ke atas; `hold` = benda di tangan kanan; `shiver`, `squash`,
     `glasses`, `dark`). Titik tangan dunia: `buletHand()`. Duduk: taruh `y` di dudukan properti (`SEAT_Y`), jangan tenggelam.
   - Benda bulat baru (sel, atom, buah, biji): salin pola `Planet`: lingkaran gradasi radial 3 warna -> detail di clipPath
     -> bayangan miring -> kilau tepi putih -> `Glow`. Set baru (tubuh, hutan, kota): salin pola `Pantai`: langit/latar
     gradasi -> benda jauh pucat -> tanah -> tokoh -> lapisan gelap opsional.
   - Makhluk baru: salin `Bulet` (badan elips gradasi radial + perut terang + kilau, mata besar berkilau, pipi merah
     muda, dua lengan kapsul, dua kaki) dan ganti antena/warna/bentuk telinga. Tetap DUA lengan dan DUA kaki.
7. **Teks**: satu `BigText` per kalimat VO, `from/to` = rentang kalimat. Tandai kata kunci dengan `*kata*`, gabungkan
   dua kata jadi satu unit dengan `_` (`*8_menit*`). Maks ~3 baris (size 104) atau 4 baris (size 96). Angka penting
   juga boleh jadi benda (Stopwatch, Tag).
8. **Penutup**: `<Cta f at />` minimal 105 frame (3,5 dtk) sebelum akhir, di atas adegan penutup yang tetap bergerak.
9. Daftarkan di `entry.tsx`, render still 6 frame, cek aturan di bawah, render pilot `--frames=0-90`, baru render penuh.

## 4. Aturan yang paling sering dilanggar (periksa tiap still)

- **Frame 0 harus bergerak besar.** Bandingkan still frame 0 dan 20; kalau hampir sama, hook gagal.
- **Benda terang jangan di belakang teks.** Teks di y 330-~720. Taruh Matahari/planet terang di y > 760 (cek posisi
  LAYAR setelah kamera: `540 + (x - k.x) * k.z`). Saat kamera bergerak, cek still di awal dan akhir adegan.
- **HTML di dalam `<Stage>` tidak tampil.** `Tag`, `BigText`, `Source`, `Cta` adalah div: taruh di luar `<Stage>`.
- **Urutan JSX: `<Scenes>` dulu, baru `BigText`/`Source`/`Cta`/`Brand` sesudahnya**, supaya teks tampil di atas adegan.
- Hitung anggota tubuh: tiap Bulet tepat dua lengan dua kaki. Benda yang dipegang lewat `hold` (otomatis di tangan).
- Tiap tokoh beraksi di tiap adegan (melambai, kaget + squash, menggigil, menunjuk, menggali); ekspresi sesuai situasi
  (kaget saat lenyap, kagum saat twist, dingin saat gelap).
- `id` unik untuk tiap `Earth`, `Planet`, `Bulet` dalam satu adegan (gradasi/clip memakai id).
- Teks penting dan angka di y 300-1450; `Source` boleh di bawah (1478 atau 1790) asal tidak menutupi tokoh.
- Semua gerak dari nomor frame (`ramp`, `lerp`, `Math.sin(f*..)`, `hash(n)`), tanpa `Math.random()` atau `Date`.
- Nama tokoh, merek, tempat fiktif; fakta sains asli dengan dua sumber.
- Jangan meniru channel tertentu (burung/maskot/palet/font khas). Pakai Bulet dan palet nila-plum-madu kit ini.

Cara periksa: render 6 still `--scale=0.4`, gabungkan jadi satu lembar (`ffmpeg ... hstack`), lihat seukuran layar HP.

## 5. Perintah render

```
node node_modules/@remotion/cli/remotion-cli.js still src/styles/kosmik/entry.tsx Contoh out/kosmik/f300.png --frame=300 --gl=angle --scale=0.5
node node_modules/@remotion/cli/remotion-cli.js render src/styles/kosmik/entry.tsx Contoh out/kosmik/contoh.mp4 --gl=angle --concurrency=2
node node_modules/@remotion/cli/remotion-cli.js still src/styles/kosmik/entry.tsx Sampul out/kosmik/sampul.png --gl=angle
```

Atau `node scripts/render.mjs Contoh out/kosmik/contoh.mp4 --entry=src/styles/kosmik/entry.tsx`.
Jalankan `node` langsung (bukan `npx`). Pilot cepat: `--frames=0-90`. Kecepatan: kira-kira 0,5-1 detik per frame
(kisi gravitasi dan banyak glow paling berat).
Lembar kontak video: `ffmpeg -ss 3 -i video.mp4 -vf "fps=1,scale=216:384,tile=10x3" -frames:v 1 sisa.jpg`.

## 6. Rujukan

Palet, tipografi, aturan bentuk, gerak, larangan, jenis cerita yang cocok, dan peta file ada di `references/STYLE.md`.
