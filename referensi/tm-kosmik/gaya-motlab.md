# Gaya 59 — Explainer Datar Kosmik

Ringkas: Explainer sains vektor datar yang cerah dan ramah. Semua benda bentuk bulat tanpa garis luar, diisi gradasi jenuh (terang kiri atas, gelap kanan bawah), satu garis kilau putih di sisi yang kena cahaya, dan pendar lembut di sekitar benda terang. Latar utama angkasa nila-plum dengan nebula merah muda/biru/mint yang sangat lembut, bintang empat sudut berkelip, debu cahaya melayang. Diagram hidup (kisi gravitasi melengkung, paket cahaya merambat, jam henti), makhluk bulat lucu **Bulet** yang selalu bereaksi, dan kamera yang menyelam/mundur skala antar adegan.

Cocok untuk: sains "gimana kalau" dan "ternyata", antariksa (Matahari, Bulan, planet, cahaya, gravitasi), biologi sederhana (tubuh, sel, tumbuhan, hewan kecil), fisika/kimia sehari-hari, cara kerja alam, edukasi anak dan remaja, fakta dengan twist. Tidak cocok: drama/horor berwajah manusia, demo produk/aplikasi, data berat banyak grafik, sejarah tokoh nyata, peta yang harus tepat (benua sengaja abstrak).

## Palet
- Angkasa (gradien miring atas → bawah): `#0B0A2E` → `#1E1257` → `#3A1872` → `#5C1F7E`
- Nebula (α .4-.55, sangat lembut): merah muda `#E2489A`, biru `#3D6BFF`, mint `#2ED3B7`; bintang `#FFF4DD`
- Matahari: inti `#FFF8D6`, tengah `#FFCB47`, tepi `#FF7A3D`, pendar `#FF9A4A`
- Bumi: laut `#38D1E0` / `#1F7FC2` / `#173E8A`, darat `#A6EB6E` / `#4FBF5A`, awan `#FFFFFF`; malam/sisi gelap `#120C38`
- Tinta (tepi teks, pupil, mulut) `#1A0F45`; madu (kata kunci, tag, antena) `#FFD24A`; koral `#FF6F61`; mint `#5EF2C6`
- Siang/pantai: langit `#3FA9FF` → `#8FD8FF` → `#FFE7B8`, laut `#22B8D6` / `#127FB8`, pasir `#FFD99A` / `#F2B66E`
- Bulet [terang, dasar, gelap]: persik `#FFC6A8 #FF9A76 #E06A55`, mint `#B8FFE6 #5EE0B8 #2AA88C`, lila `#E2CCFF #B28BFF #7D58D6`, madu `#FFF0A8 #FFD24A #E0A21E`, langit `#C9EDFF #6CC6FF #3A8AD6`
- Diagram: garis kisi tipis `#9CC4FF`, orbit dan "bekas" benda putus-putus, jejak penting madu atau mint

## Tipografi
- **Baloo 2** 800: caption, judul, angka besar. Putih, bayangan tinta `#1A0F45` tebal ke delapan arah (offset 0,6 / 0,-3 / ±4,0 / ±4,5 / ±3,-3) + bayangan lembut 0,14 blur 26 `rgba(10,5,40,.55)`. Kata kunci madu dan 12 % lebih besar.
- **Nunito** 900: label kecil (sumber, nama akun, tag angka) 26-34 px.

## Gerak & kamera
- Selalu ada yang bergerak: bintang berkelip, debu naik, sinar matahari berputar pelan, benua berputar, Bulet bernapas dan berkedip.
- Kamera `camPath`: kunci {x, y, zoom}, zoom diinterpolasi logaritmik, easing inOut cubic; tiap adegan didorong pelan zoom 1,0 → 1,1.
- Transisi khas (milik adegan yang keluar, ±14 frame di sekitar batas): **zoomIn** = adegan lama membesar sampai 4,5× ke titik fokus sambil memudar, adegan baru tumbuh dari 0,45 → 1 (easeOutCubic), untuk "masuk ke" planet/sel/benda; **zoomOut** = adegan baru mengecil dari 2,6 → 1, mundur ke gambaran besar; kilau putih α .28 di batas. Juga fade 10 frame dan potong.
- Putar balik: adegan diputar mundur cepat + garis pindai + ikon rewind.
- Letusan: pendar putih membesar + cincin kejut (`#FFF1C4`, tebal 22) + 14 serpihan madu terlempar ±320 px + getar kamera 10-14 frame.
- Easing: inOut cubic untuk kamera, out(back) untuk letupan teks/tag/tokoh. Satu sumber cahaya per adegan; semua planet menghadap ke sumber itu.
- Bulet bereaksi lewat mood (senang, kaget, kagum, dingin, tenang, bingung) + squash (lompat/kaget) + menggigil + lengan (0° turun, 90° samping, 150-160° ke atas) + arah pandang + kedip otomatis.

## Tempo & struktur
Durasi 35-60 dtk narasi (±70-120 kata), beat 3-4 dtk = ±12-14 beat. Satu adegan per kalimat besar; pakai ulang latar angkasa/pantai dan Bulet, variasikan kamera, skala, dan diagram.
- 0-2 dtk HOOK: kejadian besar sudah bergerak di frame 0 (benda meledak/menghilang/membesar), kamera sudah mendorong, kalimat hook tampil penuh dan besar (120-126 px); letusan utamanya di ±0,5 dtk.
- Pola yang terbukti: hook "gimana kalau / pernah nggak" → kejutan kecil ("anehnya...") → penjelasan bergambar (diagram hidup, maks ±4 dtk per konsep, bahasa awam) → akibat dramatis → "tapi tunggu" → twist "ternyata..." yang menyangkut penonton sendiri → kalimat penutup brand.
- Rehook tiap 3-4 dtk: adegan baru lewat zoomIn/zoomOut, angka meletup, letusan, lampu padam, putar balik, lelucon kecil (bola pantai memantul di kepala Bulet). Hitungan (jam henti) cukup ±2 dtk.
- Satu jeda tenang ±1,5 dtk sebelum twist (Bulet menatap langit, bintang berkelip).

## Caption & teks layar
- Caption dari `transcript.json`, satu blok per kalimat/klausa: maks 3 baris (104 px) atau 4 baris (96 px), ±16 huruf per baris.
- Tampilan: Baloo 2 800 putih bertepi tinta delapan arah (lihat Tipografi); kata kunci (angka, nama benda, kata twist) madu `#FFD24A` +12 %. Tiap kata meletup saat diucapkan: skala .55 → 1 easeOutBack(2,4) dari 2 frame sebelum sampai 7 frame sesudah waktu ucap, lalu bergoyang ±3 px yang mereda dalam 14 frame. Keluar: fade 6 frame.
- Frame 0: kalimat hook tampil penuh sejak awal (semua kata sudah meletup).
- Posisi: blok teks di ATAS layar, mulai y ±330, lebar 860 (x 70-930), rata tengah, rentang y 330-720. Benda terang (Matahari, planet, ledakan) dan Bulet selalu di bawah y 760 setelah kamera; jangan ada benda terang di belakang teks.
- Angka penting boleh jadi benda (jam henti, tag madu Nunito 900).
- Sumber: Nunito 900 26 px putih α .7 di y ±1478, tidak menutupi tokoh.
- Nama akun (bila diisi di data/brand.json): pil kaca kecil Nunito 900 30 px dengan titik madu, pusat y ±250.
- Zona aman studio: x 70-930, y 180-1540.

## Suara
- Speko gaya **semangat** (antusias, penasaran, nada naik di "gimana kalau" dan "ternyata"); **ceria** untuk konten anak.
- Musik: elektronik ambient yang ceria (pluck, marimba, pad hangat), 100-110 BPM, ±18 dB di bawah suara, mengembang di twist.
- SFX: pop lembut saat benda/tag muncul, whoosh di setiap zoomIn/zoomOut, "dum" rendah + kilau saat letusan, detak jam henti, "boing" untuk lelucon, bunyi rewind saat putar balik. Maks ±20 SFX, variasikan pitch.

## Wajib
- Frame 0 bergerak besar: still frame 0 dan frame 20 harus jelas berbeda.
- Tiap Bulet tepat dua lengan dan dua kaki; benda dipegang di tangan kanan (`hold`); duduk tepat di dudukan properti, tidak tenggelam.
- Tiap tokoh beraksi di tiap adegan (melambai, kaget + squash, menggigil, menunjuk, menggali) dengan ekspresi sesuai situasi (kaget saat lenyap, kagum saat twist, dingin saat gelap).
- Teks penting dan angka di zona aman; benda terang di bawah teks.
- Fakta sains asli dengan dua sumber sepakat (NASA, BMKG, WHO, jurnal, ensiklopedia); yang ragu jadi kalimat kualitatif.
- Semua gerak dari `t`, deterministik.

## Jangan
- Jangan meniru channel sains mana pun (burung/maskot khas, palet khas, huruf khas, komposisi ikonik); jangan sebut nama channel. Pakai Bulet dan palet nila-plum-madu.
- Jangan garis luar hitam, tekstur foto, gambar dari luar, atau emoji.
- Jangan anggota tubuh dobel atau tokoh diam tanpa reaksi.
- Jangan teks lebih dari 4 baris atau benda terang di belakang teks.
- Jangan menampilkan label "TypeMotion" atau kartu "Komen MAU" dari kode asli.

## Membangun di motlab
- **2D canvas** (`templates/template-2d.html`). Kamera = `ctx.setTransform` dari `camPath`; transisi zoomIn/zoomOut = gambar adegan ke kanvas cadangan lalu `drawImage` dengan skala ke titik fokus dan `globalAlpha`.
- Port dari `asli/kode/kosmik/kit/`:
  - `palette.ts` → warna `K`, `BODY`, `hash`, `mix`.
  - `space.tsx` → `SpaceBg` (gradien miring + awan nebula + bintang + debu), `Stars` (bintang empat sudut berkelip), `Dust`, `Vignette` nila; `KDefs` jadi `createRadialGradient`/`createLinearGradient`.
  - `bodies.tsx` → `Sun` (cakram madu-koral, korona, sinar berputar, butiran, kilau tepi), `Earth` (laut bergradasi + benua bulat berputar di dalam clip lingkaran, terminator mengikuti `lightAng`, kilau tepi, atmosfer, `night`), `Planet` (3 warna bergaris + cincin), `Orbit`, `Glow`, `ShockRing`, `Burst`, `LightPacket`, `SpeedLines`.
  - `bulet.tsx` → `Bulet`: badan elips 132×128 gradien radial 3 warna + perut lebih terang + kilau, mata putih besar dengan pupil tinta dan kilau, pipi merah muda, mulut per mood, dua lengan kapsul dari sisi badan, dua kaki elips, antena keriting berujung bintang madu bercahaya; tinggi ±150 + antena; titik asal di tanah antara kaki; `buletHand`, `autoBlink`.
  - `grid.tsx` → `WarpGrid` (bidang miring pseudo-3D, garis `#9CC4FF`), `well`, `gridPt`, `FrontRing` (gelombang merambat). `land.tsx` → `Pantai` (siang ↔ gelap lewat `day`), `SkyGrad`. `props.tsx` → `Kelapa`, `KursiPantai` + `SEAT_Y`, `Sekop`, `IstanaPasir`, `Nyiur`, `Payung`, `Stopwatch`, `BolaPantai`.
  - `camera.tsx` → `cam`, `camPath`, `camOf`, `shake`, `Scenes` (zoomIn/zoomOut/fade/cut). `text.tsx` `BigText` → `scenes/caption.js` versi gaya ini; `Tag`, `Source`. `closing.tsx` `Cta` tidak dipakai (ganti kalimat penutup brand).
  - Pola cerita: `stories/uji-biji.tsx` (pendek; contoh set baru `Kebun` dan benda baru `Biji`, `Akar`, `Tunas`, `Gembor`), `stories/matahari-hilang.tsx` (panjang, 9 adegan), `stories/pilot-matahari.tsx` (`HookScene`). Jangan menjalankan apa pun dari folder asli.
- Benda bulat baru (sel, atom, buah): lingkaran gradien radial 3 warna → detail di dalam `ctx.clip()` → bayangan miring menjauhi cahaya → busur kilau putih di sisi terang → pendar radial. Set baru (tubuh, hutan, kota): pola `Pantai` = langit/latar gradien → benda jauh pucat → tanah → tokoh → lapisan gelap opsional. Makhluk baru: salin `Bulet`, ganti warna/antena/telinga, tetap dua lengan dua kaki.
- Huruf: `get_font.py get "Baloo 2" "wght@700;800"` dan `"Nunito" "wght@800;900"`; tunggu di `window.ready`.
- Performa: pendar pakai gradien radial, bukan `ctx.filter`; awan nebula digambar SEKALI ke kanvas cadangan (blur 60-80 px) lalu digeser; tepi teks delapan arah = 8× `fillText` tinta per kata, murah. Kisi melengkung + banyak pendar paling berat: uji `?scale=0.5`.

## Contoh frame
- `asli/contoh-1.jpg` — tiru: angkasa nila-plum dengan cahaya ungu di kanan, planet lila bercincin kecil di kiri dan planet teal kecil di kanan, lingkaran orbit putus-putus di tempat Matahari tadinya, jejak madu berkelok menuju titik putih (sisa cahaya), Bumi di kiri bawah dengan pendar mint di tepinya dan Bulet persik berantena yang kaget berdiri di atasnya, caption Baloo putih tebal "Gimana kalau Matahari hilang?" di atas dengan "Matahari hilang?" madu. Pil "TypeMotion" di atas diganti nama akun atau dihapus.
