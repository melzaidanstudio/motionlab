# Gaya referensi: token-listrik (gaya 6, "Bongkar terang")
Diambil dari: 1 video, `_video/token-listrik.mp4` (41,7 dtk, 720x1280, 130 kata, 13 shot).

**Bahan analisis**
- `01_token-listrik/`: info.json, transkrip.txt, lembar_01.jpg, potongan.jpg, frame_*.jpg
- `ringkasan.json`

**Bedah detail di `_detail/token-listrik/`**
- `transisi_01.jpg`, `transisi_02.jpg`: 13 frame @10 fps ±0,6 dtk per pergantian
- `efek.jpg`: 3 segmen 2 dtk @10 fps
- `jari/`: 108 frame tangan @30 fps
- `jari_strip_awal.jpg`, `jari_strip_akhir.jpg`
- `crop_*.png`: crop resolusi penuh
- `banding_layar_jari_*.png`: jari video layar sentuh (gaya 4), untuk pembanding
- `metrik.json`, `palet_per_shot.json`, `spektrum.png`

Jari uji 1 kita untuk pembanding: `referensi/gadget-apple/_banding/uji1_tangan_crop.png`.

Skala: semua ukuran px di dokumen ini sudah dikali 1,5 ke 1080x1920.
Kerabat gaya: gaya 4 (`referensi/gadget-apple`) memakai dunia gelap PBR. Gaya 6 ini dunia terang cel-shaded.
**Jangan campur keduanya dalam satu video.**

## Elemen WAJIB dari gaya 2 (threads-dfacry)
Nama akun dari `brand.json`: **@jaditauaku** (brand `jaditauaku`).
1. **Cover / kartu judul.** `intro_cover` layout `bongkar`, `sec 1.5`.
   - Isi: kicker "KITA BONGKAR", judul "[Benda] [kerja]|**bukan karena**|**[asumsi]**", pil "RAHASIANYA DI SINI →",
     stiker 2 kata jawaban.
   - Latar = `window.renderCover()` dari shot x-ray paling padat gaya ini: meteran/benda tembus pandang dengan PCB
     hijau di atas latar cyan.
2. **Hook di awal.** "Kamu tau ga? [aksi onomatope]. [hasil]. Padahal [tidak ada A], [tidak ada B], [tidak ada C].
   Kok [benda] tau? Yuk, kita bongkar." Video referensi memakai "Kita bongkar" di detik 10,6, jadi pola ini sudah asli.
3. **Watermark.** `style.watermark: "auto"` (JADITAUAKU kanan bawah). Bonus: sablon `@jaditauaku` di badan benda
   (referensi menyablon handle di badan meteran).

## Ringkasan satu paragraf
Video ini menjelaskan konsep abstrak (token terenkripsi) dalam 42 detik dengan tiga alat:
- **Benda sehari-hari yang dibuat tembus pandang.** Meteran prabayar yang tutupnya transparan, menampakkan PCB hijau.
- **Metafora fisik besar berwarna kontras di atas PCB.** Pesan = paket bergembok pink, kunci = kunci yang
  ditanam di chip, cap waktu = jam + daftar centang.
- **Layar LCD benda sebagai punchline.** "BENAR / TERPAKAI / GAGAL" tepat pada kata kuncinya.

Gambarnya ilustrasi 3D cel-shaded dengan garis tinta cokelat tua, latar cyan cerah, shading 2-3 tingkat. Semua
terbaca dalam sepersekian detik. Pergantian shot lembut (dissolve 3-6 frame), ritme rapat (~3,2 dtk per shot),
ada musik latar dan klik/tiit yang sinkron dengan aksi. Pemilik menilai **jarinya sempurna**: itu sumber
"Resep tangan & jari" di bawah.

## Format (durasi, tempo, kata)
| | Referensi | Untuk kita |
|---|---|---|
| Durasi | 41,7 dtk | 40-52 dtk (termasuk kartu judul 1,5 dtk) |
| Kata | 130 | 115-145, maks 145 |
| Kata/dtk saat bicara | 3,97 | rapat; Gemini Charon lebih lambat, jadi kata dipangkas |
| Kata pertama | 0,0 dtk | ~1,8 dtk (setelah kartu judul) |
| Jeda | 0,1-0,4 dtk | default 0,2, tanya 0,35 |
| Rata-rata per shot | ~3,2 dtk (13 shot) | 3-4 dtk |
| Loudness | -14,1 LUFS, LRA 1,4 | -14 LUFS |
| CTA lisan | tidak ada, ditutup loop | tidak ada (CTA di caption IG), ditutup loop |

## Struktur naskah (template per detik)
| Detik kita | Bagian | Pola | Referensi |
|---|---|---|---|
| 0-1,5 | Kartu judul (WAJIB) | cover `bongkar` | - |
| 1,5-5 | Hook aksi (WAJIB "Kamu tau ga?") | "Kamu tau ga? [Bunyi aksi]-[bunyi aksi], [aksi], [aksi]. [Bunyi], [hasil]." | 0,0-3,6 |
| 5-10 | Daftar "padahal" | "Padahal [benda] ini nggak punya A, nggak ada B, nggak ada C, [orang] juga nggak dateng." (3-4 butir, tiap butir 1 ikon dicoret) | 3,8-8,9 |
| 10-13 | Pertanyaan + bongkar | "Kok dia tau [X]? Yuk, kita bongkar. Rahasianya di [benda kecil]." | 9,0-13,3 |
| 13-16 | Tesis terbalik | "Itu bukan [anggapan], itu [metafora]." | 13,5-15,6 |
| 16-24 | Isi metafora | 2-3 kalimat: isi paket, siapa pemegang kunci, di mana kuncinya | 15,8-23,3 |
| 24-32 | Proses | "Begitu kamu [aksi], [komponen] [buka]. Terus ngecek: [syarat 1], [syarat 2]? Lolos. [Bunyi], [hasil]." | 23,6-30,7 |
| 32-40 | Dua uji gagal | "[Aksi salah 1]? Ditolak. [alasan]. [Aksi salah 2]? Ditolak juga. [alasan]." | 31,0-35,8 |
| 40-48 | Twist penutup + loop | "Jadi yang [peran tak terduga] itu ... kamu sendiri, tiap kali kamu [aksi]." Kamera kembali ke shot pembuka | 36,8-41,5 |

Contoh pola hook (topik lain, bukan jiplakan):
- "Kamu tau ga? Tap, bip, palang tol kebuka. Padahal kartumu nggak punya baterai, nggak ada sinyal, nggak ada
  kabel. Kok mesinnya tau saldomu? Yuk, kita bongkar."
- "Kamu tau ga? Klik, klik, klik, gembok koper kebuka. Padahal nggak ada kunci, nggak ada chip, nggak ada
  baterai. Kok dia tau angkanya bener? Yuk, kita bongkar."

## Gaya bahasa
- **Santai dan sangat pendek.** Rata-rata 5-7 kata per kalimat. Onomatope sebagai kalimat sendiri ("Tit.").
- **Dialog batin benda:** "ini buat aku? belum pernah dipakai?"
- **Kata kunci khas:** "Padahal", "Kok", "Kita bongkar", "Isinya", "Begitu kamu ketik", "Terus ngecek",
  "Lolos", "Ditolak", "Ditolak juga", "Jadi".
- **Pengulangan bertingkat:** "Ditolak." lalu "Ditolak juga."
- **Penutup twist** yang memutar peran penonton ("yang nganter pesan ... kamu sendiri").
- **Tanpa angka berat.** Satu angka konkret saja ("20 angka").

## Katalog shot
Shot rumah: meteran prabayar 3/4 depan di latar cyan. Lensa: fov 25-35, perspektif ringan (hampir isometrik).

| Detik | Jenis shot | Lensa | Gerak kamera | Subjek | Efek |
|---|---|---|---|---|---|
| 0,0-2,4 | CU meteran + jari | fov 28-30 | diam | jari mengetik keypad | 4 ketukan @0,37 dtk, LCD mengisi angka |
| 2,4-3,97 | sama | fov 30 | diam | LCD "BENAR", LED hijau | status ganti 1 frame + "tiit" |
| 3,97-10,9 | MS 3/4 | fov 30 | orbit pelan ~10 derajat + dolly-out | meteran utuh | 4 ikon bulat dicoret merah (SIM, WiFi, Bluetooth, petugas) pop satu per satu di tiap frasa |
| 10,9-15,8 | WS | fov 30 | dolly-out 1,0 dtk easeOutCubic | tutup jadi tembus pandang 0,3 dtk, PCB terlihat; HP masuk dari kiri | jalur titik data HP ke keypad; paket + gembok muncul di keypad |
| 15,8-28,6 | Makro PCB (masuk lewat dissolve) | fov 25 | truck lateral menyusuri PCB | gembok pink, kunci, jam cap waktu, baterai kWh, chip dekoder | kunci menyala hijau, gembok terbuka, centang pop, pil "GERAK LAMBAT", label pil "• kunci" |
| 28,6-29,53 | MS meteran x-ray | fov 30 | push | PCB di balik tutup | dissolve 5 frame |
| 29,53-32,23 | sama | fov 30 | diam | LCD "BENAR" | tiit |
| 32,23-32,9 | sama | fov 30 | diam | LCD "TERPAKAI", LED merah | status ganti 1 frame |
| 32,9-35,0 | PCB | fov 25 | push | daftar cap waktu, entri merah + X | X pop |
| 35,0-35,87 | meteran | fov 30 | diam | LCD "GAGAL" | - |
| 35,87-36,9 | PCB | fov 25 | diam | kunci hijau "tetangga" gagal | X pop di gembok |
| 36,9-40,63 | WS dunia | fov 35, sudut tinggi | push pelan | dinding + meteran, PLTU berasap, figur datar memegang paket | jalur titik PLTU ke orang ke meteran |
| 40,63-41,7 | Loop | fov 30 | dissolve ke frame 0 | meteran + jari mengetik | - |

Panggung: dua skala dari satu benda, yaitu luar (meteran) dan dalam (PCB). Dipakai bolak-balik, sekitar 85% durasi.
Hanya satu kali keluar ke dunia luas untuk kesimpulan. Ini sejalan dengan PELAJARAN UJI 1 gaya 4: satu panggung rumah.

## Katalog transisi
| Transisi | Pengukuran | Resep |
|---|---|---|
| Dissolve pendek ("cut lembut") | 3-6 frame (0,1-0,2 dtk), dipakai di hampir semua pergantian | ffmpeg `xfade=transition=fade:duration=0.15`; atau di scene dua render target dicampur 5 frame |
| Masuk ke dalam lewat dissolve | push-in 0,4 dtk + dissolve 5 frame ke makro PCB | skala/posisi kamera lalu crossfade |
| Status ganti (cut di dalam shot) | 1 frame | ganti CanvasTexture LCD + warna LED |
| Dolly-out + x-ray | tutup opacity 1 ke 0,25 dalam 0,3 dtk, kamera mundur 1,0 dtk easeOutCubic | lerp opacity + `cam.position` |
| Truck lateral | menyusuri PCB 0,6-1,0 dtk easeInOutSine antar metafora | `cam.position.x` |
| Loop | dissolve 5 frame ke frame pembuka | state + pose kamera = shot 1 |

## Katalog efek
| Efek | Parameter | Durasi / easing | Resep Three.js |
|---|---|---|---|
| Ikon dicoret | lingkaran putih d 105 px, ikon abu `#3A3F44`, garis coret merah `#E5484D` 6 px | coret digambar 0,15 dtk; pop 0→1,1→1 dalam 0,2 dtk easeOutBack | overlay HTML/SVG di scene, `stroke-dashoffset` |
| Jalur titik data | titik d 14 px `#7FD0E0` bergaris tinta, jarak 22 px | berjalan 1 dtk sumber ke tujuan | `Points`/instanced spheres di `CatmullRomCurve3`, `drawRange` naik |
| Gembok/kunci | kunci emissive hijau `#5BE38A`; gembok pink `#E8457A` jadi abu `#9A9A9A` saat terbuka | kunci masuk + putar 0,3 dtk; shackle naik 0,4 dtk easeOutBack | grup terpisah: `rotation.z`, `position.y`, lerp warna |
| Centang / X | lingkaran putih + simbol hijau `#22B573` / merah `#E5484D` | pop 0,2 dtk easeOutBack | overlay HTML |
| LCD status | latar `#C9D3A6`, teks 7-segmen `#2E3A2A`, bar daya | ganti 1 frame | CanvasTexture + font segmen |
| LED | hijau `#3DDC6A` / merah `#E5484D` dengan halo | nyala 1 frame | emissive + sprite halo |
| Tutup tembus pandang | opacity .25, garis tinta tetap | 0,3 dtk | `transparent:true, depthWrite:false`; outline tetap |
| Asap PLTU | bola putih semi-transparan naik | loop 2 dtk | sprite |
| Pil "GERAK LAMBAT" | pil `#22262A` 90%, teks putih 800 30 px, kiri atas (x 45, y 190) | muncul selama sekuens metafora | overlay HTML |
| Label pil | "• kunci": pil putih, titik kecil, teks 26 px 700 `#1A1A1A` | fade 0,2 dtk | label bawaan toon-hud |

## Material, cahaya, warna (template toon-hud)
- **Renderer:** salin `templates/three/toon-hud-example.html`. `MeshToonMaterial` + gradientMap 3 tingkat,
  `OutlineEffect` thickness .004, warna garis **cokelat tua `#2E211C`** (bukan hitam murni). `NoToneMapping`.
- **Latar:** gradasi radial cyan, tengah `#76D3EB`/`#61CEE8`, tepi `#36B7E6`. Lantai/dinding hanya di WS
  (dinding krem `#C9C2B3`). Hitam terangkat (p1 33-40); putih hampir penuh (p99 ~245).
- **Palet:**

  | Elemen | Warna |
  |---|---|
  | Badan benda | abu muda `#C8C7C4` / `#BFC7C9` |
  | Keypad | gelap `#54575A` |
  | Kabel | tembaga `#B97A5E` |
  | PCB | `#26603D`, jalur emas `#C9A14A` |
  | Metafora | pink `#E8457A`, hijau neon `#5BE38A`, kuning baterai `#F2C230` |
  | Paket | cokelat `#C68A4E` |
  | LCD | `#C9D3A6` |

- **Cahaya:** ambient 1.0 + directional 1.6 dari kiri atas. Bayangan lunak hanya di bawah benda besar.
  Tidak ada bloom kecuali LED.
- **Detail padat (PELAJARAN UJI 1 tetap relevan):**
  - sekrup segel di keempat sudut
  - sablon teks abu bergaris (blok teks palsu)
  - barcode, terminal sekrup ×10, MCB berlogo
  - kabel melengkung, komponen SMD, jalur PCB
  - Tiap shot punya ≥3 skala detail.
- **Figur orang:** datar tanpa wajah, kepala bola, rambut blok, baju hijau `#4E8F6E`, celana navy `#2C3E5C`,
  garis tinta, kecil (~25% tinggi frame), hanya di WS. Bukan figur tanah liat besar.

## Tipografi dan caption (bisa ditiru frame.html)
Caption referensi:
- **Posisi:** bawah-tengah, pusat y ≈ 1300 px @1080 (68% tinggi), maks 2 baris.
- **Font:** membulat tebal (mirip Nunito Black).
- **Ukuran:** ~52 px.
- **Warna:** putih + outline gelap tipis + bayangan.
- **Karaoke:** kata aktif sedikit lebih tebal, frasa tampil utuh.

`frame.html` mampu persis kecuali jenis font:
```
"layout": "full",
"style": { "bg": "#57C3E9", "accent": "#E8457A", "highlight": "#FFFFFF",
           "captionStyle": "text", "captionSize": 52, "captionMaxWords": 5, "captionMaxChars": 28,
           "captionBottom": 590, "sourceBottom": 470, "watermark": "auto" }
```
Aturan overlay:
- Tanpa `header`, tanpa `cards`, tanpa `shade` (latar terang, shade membuat kotor).
- `captionFuture` dibiarkan default (frasa tampil utuh seperti referensi).
- Label pil dan pil "GERAK LAMBAT" digambar di HTML adegan.
- Ikon dicoret ditaruh di sisi benda, bukan di zona caption (y 1240-1360).

Elemen teks lain:
| Elemen | Nilai |
|---|---|
| Label pil | putih, titik `#22B573`/kuning 10 px, teks 26 px 700 `#1A1A1A`, padding 8/16, radius 999 |
| Pil status | `#22262A` 90%, teks putih 30 px 800, tracking 0,5 |
| Ikon bulat | d 105 px, isi putih, garis tinta 3 px |
| LCD | font 7-segmen, tinggi huruf ~6% lebar LCD |

## Suara, musik, SFX
- **Suara:** ritme sangat rapat (3,97 kata/dtk), energi riang. Gemini Charon dengan arahan "cepat, ceria,
  jeda sangat pendek". ElevenLabs `speed 1.1, stability .4, style .35`. Edge `+15%`.
- **Musik: ADA.**
  - Bed kontinu: jeda tidak pernah turun di bawah ~-19 dBFS RMS, energi <150 Hz konstan.
  - Nada petik berulang di ~800 Hz dan ~2 kHz: musik ringan ber-groove, tidak dramatis.
  - Level musik sekitar 8-10 dB di bawah suara.
  - Pakai file musik bebas royalti yang ringan/petik kalau ada (`--music`), atau `"ambient"` di `music_db -14`,
    `duck_db -6`, mulai dari detik 0 setelah kartu judul.
- **SFX (tipe yang ada di mesin: impact, whoosh, pop, ding, tick, snip):**
  - **Klik tombol** di frame kontak jari: `tick` -6 dB, tiap ketukan.
  - **"Tiit"** saat LCD berubah: `ding` -6 dB. Referensi berupa nada sinus ~2,1 kHz sekitar 0,3 dtk. Lihat usulan
    fitur `beep`.
  - **Pop** saat ikon/centang/X muncul: `pop` -8 dB.
  - **Whoosh kecil** di dissolve masuk/keluar PCB: `whoosh` -12 dB.
  - **Impact** setelah "Yuk, kita bongkar": `impact` -6 dB (elemen gaya 2).
- **Loudness:** -14 LUFS.

## Resep tangan & jari (versi toon, sumber jari terbaik)
Bahan:
- `_detail/token-listrik/jari/` (108 frame @30 fps)
- `jari_strip_awal.jpg`, `jari_strip_akhir.jpg`
- `crop_jari_tekan_awal.png`, `crop_jari_ruas_awal.png`, `crop_jari_tekan_akhir.png`, `crop_jari_angkat_akhir.png`

Pembanding:
- jari layar sentuh (gaya 4, PBR halus): `_detail/token-listrik/banding_layar_jari_*.png`
- tangan uji 1: `referensi/gadget-apple/_banding/uji1_tangan_crop.png` (silinder tanah liat tanpa kuku/kerutan, telapak
  utuh, satu warna)

Versi PBR untuk dunia gelap ada di gaya 4 (`referensi/gadget-apple/gaya.md`, "Resep tangan & jari").

**Kenapa jari token terlihat sempurna**
1. **Hanya satu jari.** Telunjuk + ujung ibu jari + buku jari mengepal di tepi frame. Telapak, pergelangan, dan
   lengan tidak pernah tampil.
2. **Siluet anatomis.** Ruas proksimal : tengah : distal ≈ 2,3 : 1,4 : 1 (dalam lebar pangkal W). Lebar
   menyusut 100% ke 80% di ujung, penampang pipih, bantalan ujung sedikit menggembung.
3. **Tiga penanda manusia.** Kuku (lempeng terang + tepi bebas), 2-3 garis kerut pendek di sendi PIP dan DIP
   (hanya sisi atas), dan buku jari mengepal.
4. **Tiga nada kulit + garis cokelat.** Bayangan `#C58E72`, tengah `#DFAC8F`, terang `#F1CAB1`, kuku `#F3D6C6`,
   garis luar `#3A2A24` sekitar 3 px, garis kerut `#8E5E4C` 2 px.
5. **Timing tekan.** 4 ketukan @0,37 dtk sinkron dengan "tik-tik-tik". Tombol turun dan LCD merespons di frame kontak.
6. **Framing.** Diagonal 20-25 derajat, masuk dari kanan, mengisi 55-65% lebar frame, ujung di sepertiga kiri.

**Resep Three.js (toon)**
1. **Geometri:** satu `SkinnedMesh` prosedural.
   - Tabung 96 cincin × 32 radial, penampang elips 1,0 : 0,86.
   - Profil radius `1.0 (u0) → .93 (PIP u.48) → .86 (DIP u.78) → .80`, ujung setengah-elipsoid 0,55W.
   - Tonjolan sendi +4% di sisi atas, bantalan distal +6% di sisi bawah.
   - 4 bone (MCP, PIP, DIP, tip), bobot dicampur ±0,05.
   - Jari lain = 3 buku jari pendek mengepal (75/95/50 derajat), ibu jari terlipat dengan kuku mengintip.
   - Minimal 32 radial, normal halus (tanpa flatShading).
2. **Material:** `MeshToonMaterial` gradientMap 3 tingkat (`#C58E72`, `#DFAC8F`, `#F1CAB1`) + `OutlineEffect`
   (thickness .004, `#2E211C`).
3. **Kuku:** mesh terpisah, persegi panjang membulat (radius 35%), panjang 0,55 ruas distal, lebar 0,72W, offset
   +0,012W, toon `#F3D6C6`, tepi bebas `#FFF3EC`, outline tipis.
4. **Kerutan:** CanvasTexture 1024×256 (u = panjang, v = keliling).
   - PIP u .46-.50: 3 busur pendek. DIP u .76-.79: 2 busur.
   - Hanya v .15-.35 (sisi atas), garis `#8E5E4C` 2 px.
   - Rona merah `#E3998A` 20% di ujung dan buku jari.
5. **Pose (MCP/PIP/DIP, derajat):**

   | Pose | MCP | PIP | DIP |
   |---|---|---|---|
   | Menunjuk | 10 | 12 | 8 |
   | Tekan | 14 | 20 | -4 |
   | Angkat | 8 | 10 | 10 |

   Jangan 0/0/0. Pergelangan pivot di luar frame (1,6 panjang jari di belakang pangkal), putar ±3 derajat antar tombol.
6. **Timing:** satu siklus 0,33-0,40 dtk.
   - Turun 4 frame `easeInQuad`, tahan 2-3 frame, angkat 4-5 frame `easeOutCubic`.
   - Tinggi angkat ~3% tinggi frame; pindah tombol lewat busur.
   - Masuk 0,5 dtk `easeOutCubic` dari kanan, keluar 0,6 dtk `easeInCubic`.
   - Ketukan di `T("tik")`/kata aksi. SFX `tick` dan perubahan LCD di frame kontak.
7. **Kontak:** tombol turun 2-3% kedalaman; bayangan toon lunak (elips gelap 25% di bawah ujung, mengecil saat
   mendekat); clamp supaya tidak tembus; squash tip y .94 saat kontak.
8. **Framing:** CU fov 28-30; jari 45-65% diagonal frame; jangan tampilkan telapak/lengan; jangan pose
   menggenggam 5 jari. Tangan utuh hanya sebagai figur datar kecil di WS.

**Yang tidak bisa:** deformasi bantalan yang nyata (dipalsukan squash), genggaman realistis (hindari).

## Topik yang cocok
Benda sehari-hari yang "tahu" sesuatu tanpa koneksi yang terlihat, dan proses abstraknya bisa dibuat metafora fisik
(gembok, kunci, paket, daftar):
- kartu e-toll/e-money (saldo di chip)
- gembok koper angka
- barcode/QR kasir
- OTP SMS
- remote TV inframerah
- kunci mobil rolling code
- timbangan digital
- lampu lalu lintas sensor
- mesin ATM membaca kartu

Syarat: ada layar/indikator di benda yang bisa berganti status (punchline).

## Yang tidak bisa ditiru persis
- **Font caption Nunito.** Mesin memakai Inter 800, terlihat mirip tapi lebih kaku. Usulan `captionFont`.
- **Nada "tiit" sinus.** Pakai `ding` sampai ada tipe `beep`.
- **Musik ber-groove.** Butuh file musik bebas royalti dari pemilik; `ambient` bawaan lebih datar.

## Usulan fitur mesin (file skill tidak diubah)
- `captionFont` (mis. "Nunito" 900)
- tipe SFX `beep` (sinus 2,1 kHz, 0,25 dtk, attack/decay 10 ms)
- transisi `xfade` pendek antar scene 3D (`transition: {type: "fade", dur: 0.15}`)
- folder musik bebas royalti bawaan bergenre ringan/petik

## Larangan (agar tidak menjiplak)
- **Kalimat asli:** jangan pakai topik token listrik PLN dengan metafora gembok/paket/cap waktu yang sama, atau
  kalimat "Itu bukan nomor acak, itu pesan yang digembok", "yang nganter pesan ... kamu sendiri".
- **Identitas:** jangan pakai merek "SOTOY", handle "@hasyaapp", desain meteran persis, atau figur dengan
  baju/warna yang sama.
- **Komposisi:** jangan meniru urutan visual persis (meteran, HP, PCB gembok pink, PLTU). Ganti benda, metafora,
  dan warna metafora per topik. Pink dan hijau neon boleh, asal komposisinya berbeda.
- **Angka/klaim:** wajib bersumber yang bisa dibuka.
