# Gaya referensi: gadget-apple
Diambil dari: 3 video
- `_video/airpods.mp4`: 90,4 dtk, 309 kata, sekitar 18 shot
- `_video/trackpad-macbook.mp4`: 82,7 dtk, 277 kata, sekitar 20 shot
- `_video/layar-sentuh.mp4`: 80,1 dtk, 271 kata, sekitar 25 shot

Bahan bedah: `01_airpods/`, `03_trackpad-macbook/` (`02_trackpad-macbook/` sama isinya), `02_layar-sentuh/`, `ringkasan.json`.
Bedah detail (dibuat analis): `_detail/<video>/`
- `transisi_*.jpg`: 13 frame @10 fps ±0,6 dtk di tiap pergantian; garis merah = titik potong
- `efek.jpg`: segmen 2 dtk @10 fps
- `crop_*.png`: potongan resolusi penuh
- `metrik.json`: per frame berisi luma, selisih, ketajaman
- `palet_per_shot.json`
- `spektrum.png`: audio

Bahan banding: `_banding/` dan contact sheet episode kita.

Catatan skala: video referensi 720x1280. Semua ukuran px di dokumen ini SUDAH dikali 1,5 ke 1080x1920.

Dunia terang ada di gaya 6 (`referensi/token-listrik`). Gaya 4 ini khusus dunia gelap PBR.

## PELAJARAN UJI 1 (WAJIB DIBACA DULU, mengalahkan bagian lain kalau bertentangan)

Uji pertama gaya 4 (`konten/2026-10-30_kartu-emoney-tanpa-baterai`, lulus QC) dinilai pemilik **visualnya masih kurang**.
Material PBR, cahaya low-key, dan energi emas sudah benar. Yang kurang adalah **kepadatan dan desain gambar**.
Bandingkan frame kita (`_banding/uji1_kita.jpg`) dengan `_banding/uji1_ref_layar.jpg` dan `_banding/uji1_ref_airpods.jpg`.

| Masalah di uji 1 | Aturan baru |
|---|---|
| Benda kecil melayang di tengah, >50% frame abu-abu kosong | **Subjek/panggung mengisi 80-100% frame di hampir semua shot.** Kamera berada DI DALAM benda (potongan memenuhi layar), bukan memotret benda dari luar. Ruang kosong hanya di zona caption (atas) dan maksimal 20% sisanya. |
| Permukaan polos (kartu putih, chip kotak) | **Detail berulang dalam jumlah besar**: `InstancedMesh` ratusan-ribuan elemen kecil (sel, serat, elektroda, butir, sekrup, jalur PCB), pola CanvasTexture (anyaman, grid, serat, noise), normal/bump map prosedural dari canvas noise, angka mono kecil, mikro-teks. Target: setiap frame punya >=3 skala detail (besar, sedang, sangat kecil). |
| Properti mainan balok (mobil, palang tol) | **Dilarang properti low-poly "mainan".** Konteks sehari-hari ditampilkan lewat panggung potongan yang sama (mis. ikon/siluet tipis di latar, atau tangan bersarung rajut seperti referensi layar sentuh). Kalau benda tidak bisa dibuat detail, jangan ditampilkan. |
| Cincin emas sedikit dan tebal | **Energi = banyak garis tipis berderet** (puluhan busur 1-3 px, ritmis, kilau berjalan), seperti busur medan di layar sentuh. Bukan 3-5 cincin tebal. |
| Latar abu-abu kebiruan berkabut, hitam tidak dalam | **Satu warna dominan kuat per topik** (contoh: krem-merah muda anatomi, grafit-emas, tembaga-hangat) + subjek terang tajam. Hitam latar ~#0A0C0E dengan lifted black tipis saja; kurangi fog/haze. Cek histogram: subjek harus punya highlight jelas. |
| 7 set berbeda yang tidak nyambung | **Satu panggung rumah** (potongan melintang benda) yang dipakai >=60% durasi; kamera berkeliling, masuk, dan zoom di dalamnya. Maksimal 2-3 set tambahan, dan masuk ke sana lewat zoom-through dari panggung rumah. |
| Topik benda tipis/datar | **Pilih benda yang isinya berlapis** (banyak komponen bertumpuk, jaringan, mekanisme dalam, material berlapis) sehingga potongan melintangnya kaya visual. |
| Caption kalimat panjang kuning | Pakai `captionMaxWords` 3, kata aktif putih/emas pucat; jangan menumpuk label + disclaimer + caption di zona yang sama. |

**Tambahan dari uji 2 (baterai HP, lulus QC):** aturan di atas berhasil, tapi wajib juga:
- **Shot hero benda utuh** (3/4 rendah fov ~30, mengisi 85-95% frame) di hook, dibelah di depan kamera lalu zoom-through ke panggung rumah; tarik mundur ke benda utuh di bagian akibat; CTA kembali ke pose hero (loop).
- **Variasi tiap shot:** ortografis/frontal maksimal 35% durasi panggung rumah; tiap shot beda dari shot sebelumnya di minimal 2 hal (skala, sudut, fokus); tidak boleh 3 shot berurutan dengan framing sama.
- **Ion/partikel pahlawan:** satu partikel besar (inti putih + halo) diikuti kamera fov ~18 di momen kunci.
- Label penunjuk harus menunjuk benda yang benar (cek ulang tiap label), dan efek panas dibuat lokal, bukan tint seluruh frame.
- Contoh berhasil: `pustaka/baterai-hp*.html` + `baterai-hp.js`.

**Tambahan uji 2b (mengejar kualitas video AirPods, dinilai manajer ~60-70% mirip di uji 2):**
- **Bentuk bersih, bukan berisik:** lebih sedikit bentuk BESAR yang mulus (lapisan, casing, jaringan) dengan tekstur halus DI DALAMNYA (normal/bump + CanvasTexture), bukan puluhan ribu butir kecil. Instancing hanya untuk lapisan detail sekunder.
- **Ambient occlusion wajib:** SSAO/SAOPass atau AO dipanggang ke vertex/tekstur (bayangan lembut di setiap lekukan dan sambungan). Ini dampak terbesar untuk kesan "render mahal".
- **Nada tengah terang + fill lembut:** hemi/fill hangat dinaikkan; hindari frame gelap pekat. Untuk tema tubuh/telinga, palet krem-merah muda anatomi seperti referensi AirPods.
- **Kesan tembus cahaya (SSS palsu)** untuk bahan lunak/organik: wrap lighting, warna merah di terminator, rim lembut; sheen untuk kulit/jaringan.
- **Model produk setara foto produk:** casing plastik satin putih (roughness ~0.38, clearcoat tipis), tepi membulat, sambungan/garis belahan, grill mesh, sensor, tanpa logo merek.
- **Kamera tenang:** gerak pelan (push 1,5-3%/dtk), satu sudut rumah yang terus dikembalikan, whip/blur gerak secukupnya.
- Batas jujur: GI/path tracing seperti referensi (Blender/C4D) tidak bisa di Three.js real-time; target realistis ~75-80%.

**Tambahan uji 3 (earbud bass, lulus QC, kemiripan AirPods ~77%):**
- Earbud/benda bergantian SOLID dan X-RAY; x-ray hanya untuk isi (driver, membran, partikel). CU ear tip/benda solid dan tajam.
- Cangkang x-ray: FrontSide saja, opacity ~0.11, rim ~0.36 (hindari kontur dobel/kabur). Jangan biarkan kamera menembus cangkang atau geometri; berhenti di luar lalu defocus/cut keras.
- Subjek di bawah zona caption (y ≥ ~0.55 frame) supaya caption tidak menimpa.
- Selalu ada WS/MS yang memperlihatkan konteks utuh (bukan hanya CU); target berikutnya: model telinga luar/benda utuh 3D untuk WS.
- Latar dunia hangat gelap (bukan hitam murni) supaya transisi tidak memperlihatkan void.
- Loudnorm I=-14:TP=-1 di mux salinan episode (`tools/build_phase.py` episode earbud) menaikkan ke ~-14,7 LUFS.
- Contoh lulus: `pustaka/earbud-telinga*`.

Cek wajib sutradara sebelum render final: ambil 12 frame merata (contact sheet) dan pastikan
(1) tidak ada frame yang >50% kosong, (2) setiap frame punya detail mikro, (3) satu panggung rumah terlihat berulang,
(4) tidak ada properti mainan. Editor-qc wajib memakai 4 cek ini dan membandingkan contact sheet dengan referensi.

## Elemen WAJIB yang dipertahankan dari gaya 2 (threads-dfacry)
Permintaan pemilik: visual 3D ikut gadget-apple, tetapi tiga elemen ini tetap ikut gaya 2
(`referensi/threads-dfacry/gaya.md`, `gaya.json`). Nama akun dari `brand.json`: **@jaditauaku** (brand `jaditauaku`).
1. **Cover / kartu judul.** `intro_cover` layout `bongkar`, `sec 1.5`:
   - kicker pil "KITA BONGKAR"
   - judul 3 baris "[Benda] [kerja]|**bukan karena**|**[asumsi]**"
   - pil "RAHASIANYA DI SINI →"
   - stiker miring 2 kata jawaban

   Cover tampil diam 0-1,5 dtk dan dipakai sebagai cover Instagram (`out/intro_cover.jpg`). Bedanya dengan gaya 2:
   latar cover = `window.renderCover()` dari shot x-ray/makro paling indah gaya ini (gelap, PBR), bukan alas hijau.
   Kata pertama mulai sekitar 1,8 dtk.
2. **Hook di awal video.** Setelah kartu judul, hook paradoks gaya ini dibuka dengan kalimat_pembuka brand
   dan ditutup dengan penanda gaya 2: "Kamu tau ga, [benda] kamu bisa [efek], padahal [yang dikira] nggak ada.
   Terus, [itu] apa? Yuk, kita bongkar." (detik 1,5-8). Impact rendah tepat setelah "bongkar" (lihat Suara).
3. **Watermark nama akun.** `style.watermark: "auto"` (teks jaditauaku kanan bawah, seperti gaya 2). Grafir
   @jaditauaku di objek 3D (gaya referensi) boleh ditambahkan sebagai bonus, bukan pengganti.

## Ringkasan satu paragraf (apa yang membuat referensi ini efektif)
Ketiga video membongkar satu benda yang dipegang penonton tiap hari, mulai dari hook paradoks
("layar bereaksi ke sentuhan paling ringan, tapi cuek ke pulpen yang ditekan sekuat tenaga").
Visualnya terasa mahal karena empat hal:
1. **Satu dunia per video dengan satu shot rumah.** Potongan telinga, meja kayu malam, atau potongan kaca layar
   di ruang gelap. Penonton terus dipulangkan ke shot itu.
2. **Hal tak terlihat digambar sebagai cahaya emas.** Suara, arus, dan muatan digambar menyala, ditemani catatan
   jujur "diberi warna, aslinya tak terlihat".
3. **Transisi punya logika ruang.** Kamera menembus benda (zoom-through), menyapu ke pembanding (whip), atau
   mundur memperlihatkan konteks. Jarang sekadar ganti gambar.
4. **Layar bersih.** Hanya ada caption kecil di atas yang terbangun kata per kata, label putih tipis, angka hidup
   bersumber, dan catatan kecil.

Shot berganti tiap 3,2-5 dtk dan kamera hampir tidak pernah diam. Hasilnya, 80-90 dtk penjelasan teknis terasa
seperti trailer produk.

## Format (durasi target, tempo, kata maksimal untuk naskah kita)
| | AirPods | Trackpad | Layar sentuh | Untuk kita |
|---|---|---|---|---|
| Durasi | 90,4 dtk | 82,7 dtk | 80,1 dtk | 72-88 dtk (batas brand 90) |
| Kata | 309 | 277 | 271 | 195-235, maks 235 (dipotong untuk kartu judul) |
| Kata/dtk saat bicara | 3,99 | 4,00 | 3,88 | cepat, rapat |
| Kata pertama | 0,0 dtk | 0,0 dtk | 0,0 dtk | ~1,8 dtk (setelah kartu judul wajib) |
| Jeda antarkalimat | 0,2-0,5 dtk | 0,2-0,6 dtk | 0,2-0,4 dtk | default 0,25, tanya 0,4 |
| Rata-rata per shot | ~5 dtk | ~4 dtk | ~3,2 dtk | 3,2-5,5 dtk |
| Loudness | -14,1 LUFS | -14,1 LUFS | -14,1 LUFS | -14 LUFS (video kita -17,9: terlalu pelan) |

## Struktur naskah (template per detik + contoh pola hook)
Ketiga video memakai kerangka yang sama (ini identitas akunnya). Detik "untuk kita" sudah termasuk kartu judul 1,5 dtk.

| Detik kita | Bagian | Pola (bukan kalimat asli) | Trackpad | AirPods | Layar |
|---|---|---|---|---|---|
| 0-1,5 | Kartu judul (WAJIB, gaya 2) | cover `bongkar` diam | - | - | - |
| 1,5-5,5 | Hook paradoks (WAJIB) | "[Benda] kamu bisa [efek], padahal [yang dikira] nggak ada." atau kontras "bereaksi ke [paling ringan], cuek ke [paling kuat]" | 0-3,8 | 0-3,6 | 0-5,8 |
| 5,5-8 | Pertanyaan penonton | "Terus, [itu] apa / ke mana? Yuk, kita bongkar." | 4,1-5,5 | 3,9-6,2 | 6,1-8,2 |
| 8-13 | Tesis terbalik | "Dia nggak beneran [A]. Dia [B]." / "Itu bukan [A], itu [B] yang pura-pura jadi [A]." | 5,9-9,8 | 6,6-12,3 | 8,6-12,0 |
| 13-20 | Bayangin | "Bayangin [situasi konkret]..." + fisika dasar 1 kalimat | 10,1-13,7 | 12,6-20,4 | 12,3-15,3 |
| 20-46 | Mekanisme | komponen per kalimat: "Di bawah [X] ada ...", "Terus, ...", "Pas [A], [B]." + "[Pabrik] nyebut ini ___." + "Makanya [hal yang bisa dicoba]." | 14,1-44,7 | 20,6-38,4 | 15,7-47,6 |
| 46-54 | Batasan | "Tapi ..." kondisi saat sistem gagal, kembali ke situasi 'bayangin' | 45,1-53,1 | 38,7-49,3 | 47,9-55,7 |
| 54-66 | Ini juga alasan | 1-2 konsekuensi yang bisa dicek sendiri | 53,5-61,6 | 49,5-63,5 | 56,0-69,5 |
| 66-72 | Coba sendiri | "Di pengaturan/[tempat] ada ___" | 62,0-72,8 | 63,7-66,6 | (sarung tangan khusus) |
| 72-80 | Rumus penutup | "Jadi [benda] nggak pernah [A]. Yang dia [B] cuma [C]." | 73,2-78,5 | 66,9-71,9 | 69,9-76,0 |
| 80-86 | CTA + loop | kalimat_penutup brand / "kirim ke [orang spesifik]"; kamera kembali ke shot pembuka | 79,0-82,3 | 86,9-90,0 | 76,3-79,8 |

Contoh pola hook (topik lain, bukan jiplakan):
- "Kamu tau ga, kunci mobilmu bisa buka pintu dari jauh, padahal nggak ada kabel sama sekali."
- "Kamu tau ga, sensor wastafel langsung nyala kena tanganmu, tapi cuek sama gelas yang kamu sodorin."
- "Kamu tau ga, rice cooker kamu tau nasinya udah mateng, padahal dia nggak pernah ngintip ke dalam."

## Gaya bahasa
- **Santai Jakarta:** "kamu", "nggak/gak", "ngeklik", "neken", "ngecek", "ngantarin", "cuek", "bareng-bareng".
- **Kata sambung khas:** "Terus,", "Jadi", "Pas ..., ...", "Bayangin", "Makanya", "Ini juga alasan", "Buat HP, ...".
- **Personifikasi benda:** "Mac kamu bilang, oke ini klik", "HP ngeliat muatannya turun ... terus bilang, ini sentuhan".
- **Kalimat pendek** 3-12 kata, sering dipotong koma ke baris berikutnya.
- **Pengulangan berirama:** "Gak ada arus, gak ada magnet." / "Persis di titik-titik itu."
- **Angka resmi** 1-2 per video, selalu dengan pemilik klaim ("Apple, iPhone X ke atas"; "Texas Instruments").
- **Nama resmi fitur** disebut sekali sebagai hadiah kosakata.
- **CTA usil** ke orang spesifik ("yang HP-nya selalu mode YouTube Kids").

## Katalog shot per video
Kolom lensa adalah perkiraan dari perspektif yang terlihat. "Datar" berarti nyaris ortografis: garis sejajar tidak
menguncup, pakai `OrthographicCamera` atau fov 8-12 dari jauh.

### AirPods (shot rumah: potongan telinga dari samping)
| Detik | Jenis shot | Lensa | Gerak kamera | Subjek | Efek |
|---|---|---|---|---|---|
| 0,00-0,97 | ECU x-ray | datar | diam | AirPods tembus pandang di saluran telinga | kabel suara emas, label SPEAKER (frame loop) |
| 0,97-1,43 | Insert kilat | fov 35 | diam | jendela kabin pesawat | debu emas di bingkai jendela |
| 1,43-12,30 | Rumah, MS ke WS | datar | AirPods solid melayang masuk dari kiri (3,2-3,6, easeOut); dolly-out (5,2-5,7); lalu push pelan | potongan telinga | crossfade solid ke x-ray, label SPEAKER/SUARA MESIN |
| 12,30-16,33 | WS kabin | fov 35 | diam | jendela, kursi merah | tirai naik (12,3-13); ledakan debu emas + garis radial dari jendela "nggiiing" (14,5-15,7) |
| 16,33-21,90 | Rumah WS ke MS | datar | mulai blur lalu fokus + dolly-in | telinga, gendang telinga | label UDARA/GENDANG TELINGA; penghitung 135 ke 230 "dorongan / 1 detik" |
| 21,90-25,90 | Zoom-through ke ECU | fov 25 | dorong masuk menembus cangkang | batang AirPods, mic | cangkang jadi tembus pandang 2-3 frame; tirai debu emas; label MIC LUAR |
| 25,90-28,00 | Makro top-down | fov 15 | push pelan | chip di PCB hitam | gelombang biru menyala "dibalik"; diakhiri blur fokus penuh 1 frame |
| 28,00-45,60 | Rumah x-ray | datar | tarik mundur cepat 0,5 dtk lalu push pelan; 2 punch-in (31,0 dan 33,3) | driver, gendang telinga | gelombang emas vs biru bertemu; label "anti-noise / Apple Newsroom, 2019"; MIC DALAM |
| 45,60-49,40 | Rumah solid (match cut material) | datar | diam | AirPods solid | garis biru-kuning digambar di badan; angka besar "200 kali per detik" + sumber |
| 49,40-54,00 | WS lorong kabin | fov 40 | dolly pelan | kursi merah, penumpang | dissolve-blur masuk; gelombang emas kecil |
| 54,00-58,80 | Potongan MS gelap | datar | diam | telinga | garis gelombang digambar kiri ke kanan; "Ilustratif" |
| 58,80-63,50 | Rumah CU solid | datar | push lalu tarik mundur di 63,4 | karet ujung | debu emas bocor lewat celah; label CELAH |
| 63,50-66,67 | Overlay UI | - | HP naik dari bawah (0,4 dtk easeOutCubic), latar diblur | layar pengaturan HP | UI menggulir |
| 66,67-67,80 | WS kabin | fov 40 | dolly | lorong | - |
| 67,80-71,90 | Rumah WS | datar | dissolve-blur masuk | AirPods kecil di telinga | gelombang emas ke nol |
| 71,90-78,10 | Telinga luar | fov 30 | push pelan | daun telinga 3D + rambut stipple | gelombang tipis |
| 78,10-90,00 | Rumah CU solid | datar | push; AirPods terbang keluar 89,6 | AirPods | kilau emas di mic, amplop masuk dari kiri, label TRANSPARANSI |
| 90,00 | Loop | - | cut ke frame 0 | - | - |

### Trackpad MacBook (shot rumah: laptop gelap di meja walnut, lampu meja)
| Detik | Jenis shot | Lensa | Gerak kamera | Subjek | Efek |
|---|---|---|---|---|---|
| 0,0-3,8 | Hero 3/4 rendah | fov 35-40 | push pelan, lalu push cepat (3,07-3,8) masuk ke cut | laptop, trackpad | pelat trackpad terangkat-terbalik (1,07-1,4, easeOutBack) lalu kembali (2,2); kolam cahaya |
| 3,8-5,4 | Potongan samping | datar | diam | lapisan kaca, kumparan | label KACA |
| 5,4-10,1 | Makro permukaan ke potongan | fov 30 | tilt turun kontinu (6,7) | riak sidik jari di kaca | grafir @hasyaapp di sasis; label KUMPARAN; "Ilustrasi potongan" |
| 10,1-13,77 | WS meja malam | fov 40 | push pelan | laptop mati, cangkir, lampu | gelap |
| 13,77-17,6 | CU 3/4 | fov 35 | dolly | trackpad | lampu menyala, luma naik 18 ke 81 dalam 1 frame |
| 17,6-22,13 | Top-down x-ray | fov 30 | push cepat ke sensor (0,3 dtk), tarik balik (18,5) | sensor di 4 sudut | pad emas, jalur emas tersambung |
| 22,13-26,3 | Exploded di kayu, isometrik tinggi | fov 30 | crane ke konektor | papan + pegas U | grafik F-t + ambang FT1; percik cahaya di chip |
| 26,3-30,87 | Studio abu, low angle | fov 30 | follow pulsa | kabel fleksibel lalu kumparan | pulsa cahaya berjalan; kumparan menyala tekstur mengalir; busur medan putih |
| 30,87-35,77 | Makro top-down ke 3/4 | fov 25 | roll/orbit lalu dolly-out | magnet + rel logam | cincin cahaya; sentakan lateral 2-3 frame; label REL LOGAM |
| 35,77-42,63 | Extreme macro | fov 25 | diam | sidik jari merah menyala | panah haptik; grafik F-t |
| 42,63-44,83 | Komponen di kayu | fov 30 | komponen naik | Taptic Engine | label kapital + logo |
| 44,83-53,17 | Potongan samping | datar | sangat pelan | sensor, kumparan | grafik F-t datar (mati) |
| 53,17-56,73 | CU 3/4 | fov 35 | dolly | trackpad | kaca jadi tembus pandang, 4 sensor menyala (2 frame) |
| 56,73-61,63 | Potongan MacBook lama | datar | dolly | engsel, saklar | animasi tekan; label ENGSEL/SAKLAR |
| 61,63-68,77 | CU ke layar | fov 35 | tilt naik kontinu | trackpad lalu layar | kilau tekan di trackpad; UI Force Click; grafik FT1/FT2 |
| 68,77-71,5 | Layar penuh | - | zoom-through ke layar | UI pengaturan | wallpaper meregang 1 frame |
| 71,5-72,9 | Whip tilt turun | fov 35 | whip 3 frame | trackpad | blur gerak |
| 72,9-78,77 | CU | fov 35 | push | trackpad x-ray | grafik gelombang |
| 78,77-82,33 | WS hero meja | fov 40 | push | laptop, cangkir, mouse | lampu |
| 82,33 | Loop | - | cut ke frame 0 | - | - |

### Layar sentuh (shot rumah: potongan kaca layar di ruang gelap)
| Detik | Jenis shot | Lensa | Gerak kamera | Subjek | Efek |
|---|---|---|---|---|---|
| 0,0-3,6 | Rumah potongan | datar | push sangat pelan | jari (anatomi pink) di atas kaca | busur medan emas di tiap elektroda, strip subpiksel RGB, label KACA/KABEL/MUATAN |
| 3,6-5,3 | Whip-slide horizontal | datar | geser kiri 3 frame | pulpen transparan berujung emas | perbandingan A/B |
| 5,3-6,8 | Whip-slide balik | datar | geser kanan | jari lalu pulpen | - |
| 6,8-11,33 | Rumah | datar | push | pulpen menekan, jari halus turun | jari berubah emas dari ujung (0,3 dtk) saat "listrik" |
| 11,33-12,07 | Tarik mundur cepat | fov 35 | dolly-out 0,4 dtk | jari di perangkat | - |
| 12,07-14,23 | Slide ke | fov 30 | push | tangan sarung rajut mainan memegang HP | butiran salju, napas berkabut |
| 14,23-17,83 | CU | fov 30 | push ke layar | HP panggilan masuk | layar menyala |
| 17,83-21,7 | Layar ke grid (zoom-through + dissolve) | datar | push | jaring elektroda BARIS/KOLOM | belah ketupat menyala berurutan |
| 21,7-24,95 | Makro miring | fov 30, DOF | dolly menyamping | pad kaca + jembatan putih TITIK SILANG | sambungan berkilau |
| 24,95-26,67 | Tarik mundur cepat | fov 30 ke datar | dolly-out 0,4 dtk | seluruh grid | garis pindai menyapu; angka 44 ke 120 "pindaian per detik / Apple, iPhone X ke atas" |
| 26,67-36,63 | Whip vertikal ke rumah | datar | whip 2 frame, mendarat 0,8 dtk | jari turun ke kaca | busur menekuk ke jari; angka mono 100 turun ke 81/62/84 |
| 36,63-40,6 | Grid miring 3/4 tinggi | fov 30 | push | busur emas | area turun disorot |
| 40,6-46,6 | HP miring | fov 35 | dolly | layar HP | penanda sentuh hijau; dua lingkaran jari |
| 46,6-47,8 | Dissolve | fov 35 | - | UI poster kuning + tangan mencubit | gestur zoom |
| 47,8-49,3 | Whip-slide | datar | geser | sarung wol di atas kaca | label WOL |
| 49,3-54,0 | Dissolve wol ke jari, makro | datar | push | loop wol, jari | busur tidak bergerak |
| 54,0-58,17 | Slide-push dari kanan | fov 30 | HP masuk dari kanan | sarung tangan + HP | "nggak ada siapa-siapa" |
| 58,17-59,7 | Slide ke potongan | datar | geser | tetes air di kaca | busur ditarik air |
| 59,7-63,9 | HP | fov 30 | push | layar dengan tetes | cincin per tetes |
| 63,9-65,63 | Zoom-through ke ujung sarung | fov 30 ke makro | push masuk | rajutan | kilau benang konduktif |
| 65,63-69,6 | Potongan makro | datar | push | loop rajutan dengan benang emas menyala | busur |
| 69,6-70,57 | Slide | fov 30 | geser | panggilan diterima | - |
| 70,57-76,13 | Potongan makro | datar | push | satu busur disorot | "kurang dari 1 pF / Texas Instruments", angka 71 |
| 76,13-80,0 | Tarik mundur reveal (meta) | fov 35 | dolly-out 0,6 dtk | potongan ternyata diputar di layar HP berantarmuka Instagram, jari menekan kirim | lembar berbagi = CTA visual |
| 80,0 | Loop | - | cut ke frame 0 | - | - |

## Katalog transisi + cara membuatnya
Pengukuran dari `metrik.json` (selisih antar-frame 30 fps) dan strip `transisi_*.jpg`.

| Transisi | Porsi | Durasi | Ciri | Resep Three.js / ffmpeg |
|---|---|---|---|---|
| Cut keras pada suku kata pertama | ~45% | 0 frame | selalu tepat di awal kalimat baru, framing baru beda skala minimal 1,5x | `SHOTS` diganti di `T("kata")`. Jangan cut di tengah kata. |
| Whip-slide horizontal (A/B) | layar 7x | 2-4 frame blur + mendarat 0,3-0,5 dtk | dunia sama, kamera bergeser 1 lebar layar, blur arah gerak kuat | Animasikan `cam.position.x` sejauh lebar frustum dengan `easeInOutExpo` 0,35 dtk. Blur gerak sub-frame chair-example (shutter 1.0, 8-12 sub-sampel) otomatis memberi coretan. |
| Whip vertikal | layar 1x | 2 frame + mendarat 0,8 dtk | dua dunia disambung coretan vertikal | 2 frame terakhir shot A: `cam.position.y += 0.6*tinggi` per frame dengan blur sub-frame. Shot B mulai dengan offset `-0.3*tinggi` lalu `easeOutCubic` 0,8 dtk ke posisi. |
| Zoom-through (menembus benda/layar) | 4-5x | percepat 0,4-0,6 dtk, cut 1 frame, mendarat 0,3-0,5 dtk | kamera makin cepat ke objek; di puncak kecepatan cut ke makro bagian dalam yang juga masih bergerak maju | Shot A `easeInCubic` dolly sampai near-plane hampir menyentuh permukaan (fov boleh dikurangi 20%). Shot B mulai dengan kamera 15% lebih jauh, `easeOutCubic` maju. Untuk layar: bidang layar mengisi frame lalu ganti ke UI/grid. |
| Defocus cut | airpods 1x | 1-3 frame blur penuh | gambar meledak jadi bokeh lalu shot baru mundur cepat | `bokeh.uniforms.aperture` naik ke 0.02 dalam 2 frame (maxblur 0.03), cut. Shot B dolly-out `easeOutCubic` 0,5 dtk. |
| Dissolve-blur (pindah dunia) | 5x | 8-10 frame (0,27-0,33 dtk) | dua gambar sama-sama kabur saat bercampur | Render dua shot, gabung di ffmpeg: `xfade=transition=fade:duration=0.3`, ditambah `gblur=sigma=12` yang naik-turun di jendela itu. Di satu scene bisa juga dengan dua render target + shader mix. |
| Match cut material (solid ke x-ray) | 2x | 0-3 frame | framing sama, hanya material berubah | Simpan dua material per mesh. Pada `T("kata")` lerp `opacity` 1 ke 0.22 dalam 0,1 dtk dan nyalakan isi dalam. |
| Slide-in objek UI | 3x | 0,35-0,45 dtk | HP/panel masuk dari bawah/kanan, latar diblur | Mesh HP di depan kamera, `position.y` dari -1,2 tinggi frame ke 0 dengan `easeOutCubic`. Aperture latar naik saat masuk. |
| Punch-in | 2x | 0 frame | skala +10-20% pada kalimat kunci | Cut ke `fov*0.85` dengan target sama. |
| Insert kilat | 1x | 0,45 dtk | cutaway sangat pendek di hook | Shot 13-14 frame. |
| Tarik mundur reveal | 4x | 0,4-0,8 dtk | dari makro ke konteks; meta: potongan ternyata tayang di HP | `easeOutCubic` dolly-out. Untuk meta, render frame potongan sebagai tekstur layar HP (CanvasTexture/RenderTarget). |
| Lampu berubah dalam shot | 1x | 1 frame | luma naik 4x (lampu menyala) | `spot.intensity` lompat + emissive layar naik. |
| Loop | 3/3 | 0 | frame terakhir dipotong ke frame pembuka | Shot terakhir = shot pertama (pose kamera dan state sama). |

Aturan ritme: dalam satu shot kamera tidak pernah diam (push 1,5-3% skala per detik, `easeInOutSine`). Gerak cepat
hanya di transisi. Shot pertama dan cutaway pendek (<1 dtk) boleh diam.

## Katalog efek
| Efek | Kapan | Parameter perkiraan | Durasi / easing | Resep Three.js |
|---|---|---|---|---|
| X-ray cangkang | masuk ke dalam benda | opacity 0.22, tepi fresnel putih 0.6, isi gelap matte detail | 2-3 frame (cepat), bukan fade lambat | `MeshPhysicalMaterial({transparent:true, opacity:.22, depthWrite:false})` + `onBeforeCompile` fresnel: `rim = pow(1.-dot(N,V),3.)*0.6` ditambah ke emissive putih. Isi dalam `roughness .6`. |
| Debu partikel emas (suara/udara) | suara, berisik, bocor | 3000-8000 titik, 2-3 px, `#E8B94A`, additive, opacity 0.5-0.9 | muncul 0,3 dtk; "ledakan" 1,2 dtk mengisi frame | `THREE.Points` + `PointsMaterial({size:2.5,sizeAttenuation:false,blending:AdditiveBlending,depthWrite:false})`. Posisi = noise drift. |
| Garis gelombang menyala | sinyal vs anti-sinyal | lebar 3-4 px, emas `#F2C14E` / biru `#4C8DFF`, kena bloom | digambar kiri ke kanan 0,8-1,2 dtk linear | `Line2`/`LineMaterial` (fat line) + `geometry.instanceCount` atau `setDrawRange` naik per frame. |
| Busur medan (field lines) | muatan, medan listrik | 6-10 kurva per elektroda, emas `#F5C24A`, opacity 0.35-0.8 | kilau berjalan 0,5-1 siklus/dtk; menekuk ke jari 0,3-0,5 dtk easeInOut | `TubeGeometry` tipis (r 0.004) atau Line2 dari `QuadraticBezierCurve3`; titik kontrol di-lerp ke posisi jari. Kilau = `dashOffset` beranimasi atau shader `fract(uv.x - t)`. |
| Kumparan dialiri arus | arus listrik | emissive `#FFE680` intensitas 2-3, pola noise mengalir | nyala/mati dalam 1 frame | CanvasTexture noise (blob memanjang), `emissiveMap`, `map.offset.x += 0.6*dt`. |
| Pulsa di kabel | arus berjalan | bola emissive r 0.01 + ekor 10% panjang | 1 panjang kabel per 0,6 dtk, easeInOut | `CatmullRomCurve3.getPointAt(u)`. Ekor = 8 sprite memudar. |
| Busur magnet/medan putih | magnet aktif | 4-6 elips putih/emas tipis | fade in 0,3 dtk, tahan, fade out 0,3 dtk | `EllipseCurve` diputar 90 derajat, LineBasicMaterial transparan. |
| Angka hidup | jumlah, ukuran sinyal | 135 ke 230; 44 ke 120; 100 ke 71 | 0,4-0,6 dtk easeOutCubic, tiap frame bulat | Overlay HTML di scene: `el.textContent = Math.round(lerp(a,b,easeOut(p)))`. Font mono untuk nilai sensor. |
| Garis pindai | "dicek terus-menerus" | garis putih 2 px + glow, opacity 0.8 | 1 sapuan per 0,25-0,3 dtk, berulang | Bidang tipis `MeshBasic` additive, `position.y` = `fract(t*3.5)` dipetakan ke tinggi grid. |
| Grid menyala berurutan | jaring baris/kolom | belah ketupat putih menyala satu per satu | 30-40 ms per sel | `InstancedMesh` + atribut warna, nyalakan indeks berdasar `(t - t0)/0.035`. |
| Riak sidik jari | tekanan/sentuhan | cincin konsentris di permukaan kaca | mengembang 0,6 dtk, memudar | Shader di bidang kaca: `sin(40.*r - 8.*t)*smoothstep(...)` sebagai alpha/normal. |
| Jari berubah emas | "listrik di tubuh" | gradien emissive dari ujung ke pangkal | 0,3 dtk easeOut | `onBeforeCompile`: `emissive *= smoothstep(prog-0.1, prog, 1.-vUv.y)`. |
| Kilau tekan | klik/tekan | blob cahaya putih di permukaan | naik 2 frame, turun 0,15 dtk | Sprite additive + `spot.intensity` pulse. |
| Sentakan haptik | "kesentak ke samping" | geser lateral 1-2% lebar | 2-3 frame bolak-balik | `obj.position.x += A*sin(t*60)*exp(-t*20)`. |
| DOF / rack focus | makro, pindah perhatian | aperture 0.0015 makro, maxblur 0.012 | rack 0,4 dtk easeInOut | `bokeh.uniforms.focus` di-lerp antar jarak objek. |
| Debu/salju ambien | latar gelap selalu hidup | 150-300 titik putih 1-3 px, opacity 0.15-0.4, beberapa kabur | drift 0,02 unit/dtk | `Points` di depan dan belakang objek; yang terdekat ukuran besar + opacity rendah (bokeh palsu). |
| Grid latar samar | dunia gelap | garis 1 px `#1A1E22` jarak 60 px di atas `#0E1114` | statis | Bidang belakang dengan CanvasTexture grid. |
| Kilau lensa kecil | detail penting (mic, benang konduktif) | bintang 4 sinar putih/emas 40-60 px | muncul 0,2 dtk, berputar pelan | Sprite additive + bloom. |
| Blur latar saat UI masuk | panel HP di depan | aperture naik | 0,3 dtk | Bokeh fokus ke HP. |

## Resep material dan pencahayaan per jenis benda
Dasar renderer untuk semua resep:
```js
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.95;
const pm = new THREE.PMREMGenerator(renderer);
scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
// post: Bokeh -> UnrealBloom(0.6, 0.4, 0.85) -> vinyet(offset .9, darkness 1.4) -> grain 0.018 -> OutputPass
```
Materialnya:
| Benda | Material | Catatan dari crop |
|---|---|---|
| Plastik putih (earbud, charger) | `MeshPhysicalMaterial({color:'#F2F2F0', roughness:.38, clearcoat:.3, clearcoatRoughness:.3})` | Satin, highlight lebar lembut, bukan kaca mengilap. Grafir teks `#D9D9D9` lewat CanvasTexture. |
| Cangkang tembus pandang | opacity 0.22 + rim fresnel putih (lihat X-ray) | Tepi tetap terbaca sebagai garis putih tipis. |
| Aluminium gelap (laptop midnight) | `color:'#2B2F3A', metalness:1, roughness:.4` | Chamfer tepi tertangkap cahaya. Tambah bevel 1-2 mm. |
| Aluminium perak | `color:'#C9CCD1', metalness:1, roughness:.3, anisotropy:.6` | Sikat halus di studio abu. |
| Kaca permukaan (trackpad/layar) | `color:'#1C1E22', roughness:.12, clearcoat:1` | Pantulan lampu sebagai sapuan panjang. |
| Tembaga kumparan | `color:'#B86A3C', metalness:1, roughness:.3` + lilitan nyata (TubeGeometry/InstancedMesh per lilitan) | Saat aktif: `emissiveMap` noise emas. |
| PCB | `color:'#15171A', roughness:.6` + CanvasTexture sablon putih (nomor part, TP5, barcode, QR); pad `#C9A14A` metal 1 rough .25; solder krom | Detail mikro adalah kunci "mahal". |
| Kayu walnut | `color:'#5A3622', roughness:.55, clearcoat:.2` + CanvasTexture serat bergaris lebar | Serat terlihat jelas, DOF di kejauhan. |
| Kulit jari (stilasi) | `color:'#E3B79B', roughness:.6, sheen:.4, sheenColor:'#FFD9C2'` + rim hangat | Gradien halus tanpa pori. Versi anatomi = bidang ilustrasi berlapis. |
| Sarung tangan rajut (figur mainan) | `color:'#5C5F66', roughness:.95, sheen:.6, sheenColor:'#9AA0A8'` + normalMap pola V rajutan | Jari kapsul, ibu jari kapsul, sesuai aturan figur mainan studio. |
| Layar/UI | `MeshBasicMaterial({map: canvasUI, toneMapped:false})`, kecerahan 0.85 | Layar juga jadi sumber cahaya: RectAreaLight biru `#4C6FFF` 2-4 di depan layar. |
| Bidang anatomi/ilustrasi | `MeshBasicMaterial` + CanvasTexture prosedural (sel bulat, serat, bintik) | Tidak diterangi. Hanya produk 3D yang kena lampu. |

Pencahayaan per dunia:
| Dunia | Lampu | Latar dan level |
|---|---|---|
| Meja malam (produk di meja) | Key `SpotLight('#FFC58A', 60, 0, .45, .8)` dari atas-belakang kiri seperti lampu meja; RectAreaLight biru dari layar; hemi 0.05 | Latar hampir hitam (p1 0-12), kolam cahaya di objek, vinyet 0.5 |
| Studio abu (komponen) | RectAreaLight putih 6 di kanan atas, besar | Latar gradasi `#2A2A2A` ke `#8A8A8A` mengikuti jatuh cahaya |
| Void gelap (potongan teknis) | Hemi dingin 0.15, rim `#9DB8FF` 0.6 dari atas; objek terutama diterangi emissive busur | Latar `#0E1114`, hitam diangkat (p1 ~12 = `#0C0F12`), grid samar, debu, vinyet kuat (sudut/tengah 0.2-0.4) |
| Ilustrasi anatomi | Ilustrasi tanpa lampu; produk diberi key lembut kiri atas + env | Hitam terangkat tinggi (p1 ~50), palet pink pudar |

Highlight jarang clip (p99 200-240): jangan overexpose, pakai exposure 0.9-1.0.
Grain hampir nol (std <1,5 level, sebagian hilang karena kompresi): pakai 0.015-0.02 saja, atau matikan.
Chromatic aberration tidak terlihat: jangan dipakai.

## Tipografi dan tata letak teks (px di 1080x1920)
| Elemen | Font | Ukuran | Warna dan gaya | Posisi |
|---|---|---|---|---|
| Caption | sans geometris membulat (Google Sans; pengganti bebas: Plus Jakarta Sans, cadangan Inter) | 64-66 px, line-height 84 px | kata aktif 700 `#FFFFFF`; kata lampau 500 putih 45% (abu); kata mendatang TIDAK tampil (caption terbangun kata per kata) | blok y 312-480, rata tengah, lebar maks ~780 px (sekitar 18 karakter per baris), maks 2 baris |
| Bayangan caption | - | - | `0 2px 8px rgba(0,0,0,.45)`, tanpa outline | - |
| Kotak kata kunci | - | - | garis biru `#3B82F6` 2,5 px di atas dan bawah kata (padding 6 px) + titik pegangan bulat r 8 px biru bergaris putih di kiri-atas dan kanan-bawah | ~1 kata per kalimat |
| Emoji di caption | emoji sistem | 0,9 em | sebelum kata benda (tetes air, petir, sarung tangan, hujan, amplop, mic, laptop, mouse) | sebaris |
| Label komponen | sama | 31 px, 800, KAPITAL, tracking 0,5 px | putih + outline gelap 2 px `rgba(15,15,15,.7)` | garis penunjuk 2 px putih 90%, titik 6 px di ujung objek |
| Label bersumber | sama | istilah 40 px 700; sumber 28 px 500 | putih / `#C9CDD3` | dekat objek, dua baris |
| Angka besar | sama | 105-120 px 800 | putih + bayangan; satuan 30 px 600 di kanan; sumber 22 px 500 `#A9AEB6` di bawah | sepertiga bawah atau samping objek |
| Angka sensor | mono (JetBrains Mono/IBM Plex Mono) | 32 px | `#C9CED6`; nilai yang berubah jadi 105 px putih | di bawah elektroda |
| Disclaimer | sans | 23 px 500 | putih 85% | x 60 px, di bawah objek (y ~1450-1500) |
| Grafik HUD | sans | teks 28 px 700 | garis 2 px putih 85%, ambang putus-putus 8/6, kurva emas 3 px | sudut kosong frame |

Nilai `script.json` (sudah di `gaya.json`):
```
"layout": "full",
"style": { "bg": "#0E1114", "accent": "#FFC94A", "highlight": "#FFE08A",
           "captionStyle": "text", "captionFuture": "dim", "captionSize": 64,
           "captionMaxWords": 5, "captionMaxChars": 30,
           "captionBottom": 1440, "sourceBottom": 420, "watermark": "auto" }
```
Aturan pemakaian:
- **Highlight emas pucat** `#FFE08A` adalah pendekatan terdekat: mesin hanya bisa mewarnai kata aktif dan
  meredupkan kata mendatang. Mesin belum bisa membuat kata lampau abu dan menyembunyikan kata mendatang.
  Emas dipilih karena sama dengan warna "energi" di gaya ini.
- **Tanpa** `header`, `cards`, `shade`. `stamp` hanya untuk satu angka resmi. `source` pendek, hanya di baris klaim.
- **Label, angka hidup, grafik, dan disclaimer** digambar di overlay HTML adegan 3D. render3d mengambil screenshot
  halaman, jadi CSS di adegan ikut terekam.

## Suara (arahan untuk ElevenLabs/Gemini)
- **Nada suara:** median ~165 Hz di ketiga video (perbatasan pria bernada sedang-tinggi / wanita rendah). Energi
  sedang-tinggi, teman antusias, bukan guru.
- **Tempo:** rapat 3,9-4,0 kata/dtk, jeda 0,2-0,5 dtk.
- **Parameter:**
  - ElevenLabs: `speed 1.08, stability 0.40, similarity_boost 0.8, style 0.30`
  - Gemini Charon: "teman antusias, tempo cepat dan rapat, jeda sangat pendek, intonasi naik di kata kunci"
  - Edge: `+12%`
- **Loudness:** referensi -14,1 LUFS, LRA 1,6-2,1 LU (suara dikompres rapat). Video kita -17,9 LUFS, 4 dB lebih pelan
  di feed. Saat mux pakai `loudnorm=I=-14:TP=-1:LRA=7`. Kalau itu belum bisa di mesin, tambahkan sebagai usulan.

## Desain suara/SFX (diukur dari jeda antarkalimat dan spektrogram)
- **Tanpa musik.** Banyak jeda turun ke -46 s/d -57 dBFS dan spektrogram menunjukkan kolom hening. Tidak ada bed
  musik kontinu.
- **Impact rendah (sub, <150 Hz)**, terdengar di jeda:
  - layar 5,8-6,1: tepat setelah hook "sekuat tenaga.", RMS -11,5 dBFS, pusat 69 Hz, paling keras di video
  - airpods 6,2-6,6: setelah "Nggak kemana-mana!"
  - trackpad 22,1-22,7: cut ke komponen di meja
  - trackpad 37,6 / 44,7 / 67,1 / 75,4: sentakan, Taptic Engine, Force Click, kalimat penutup

  Untuk kita: satu impact rendah di akhir hook (setelah "Yuk, kita bongkar"), lalu 3-5 lagi di reveal
  komponen / nama resmi.
- **Whoosh udara (pusat 3-7 kHz)** di transisi cepat:
  - layar 26,4: whip vertikal
  - layar 45,3: "dua jari sekaligus" ke zoom
  - airpods 15,9: ledakan "nggiiing"
  - airpods 66,6 / 84,8
  - trackpad 39,8 / 78,5

  Untuk kita: whoosh di setiap whip/zoom-through, -10 dB.
- **Klik/tik pendek** untuk tekan, haptik, dan angka berganti (tipis).
- **Implementasi:**
  - `window.SFX = [{t:T("bongkar")+0.35, type:"impact", gain_db:-6}, {t: tWhip, type:"whoosh", gain_db:-10}, ...]`
  - `sfx_auto: true`, `sfx_db -8`
  - `music` dikosongkan

## Caption dan cover
- Cover wajib gaya 2 (lihat atas), latar dari shot x-ray/makro terbaik.
- Caption Instagram: baris pertama kontras ("Layar bereaksi ke sentuhan paling ringan, tapi cuek sama pulpen?").
  CTA brand plus ajakan kirim ke orang spesifik.

## Topik (jenis topik yang cocok)
Benda yang dipakai setiap hari dan punya "ilusi" (yang dirasakan berbeda dari yang terjadi), ada bagian dalam
yang bisa dibelah, dan ada satu hal tak terlihat yang bisa diberi cahaya:
- **Gadget:** getar HP (motor LRA), Face ID/titik inframerah, charger nirkabel, kunci mobil remote, stabilizer
  kamera HP, kartu e-money/NFC, smartwatch detak jantung, earphone mode transparansi.
- **Rumah:** kompor induksi, sensor lampu/wastafel otomatis, rice cooker (sensor suhu magnet), AC inverter, meteran listrik token.
- **Tubuh + benda:** kacamata minus, sedotan, helm.

## Apa yang khas di video layar sentuh dibanding dua lainnya
1. **Palet paling gelap dan dingin.** Dasar `#0D1114`/`#13171C` (hitam diangkat ke ~12, bukan 0), hampir tanpa
   warna hangat lingkungan. Aksen hanya busur emas + strip subpiksel RGB (`#E2403A #3FC25A #3D6BE0`) sebagai pita
   warna permanen. Video lain punya dunia hangat (pink anatomi, kayu walnut).
2. **Lebih stilistik 2,5D.** Shot rumah adalah potongan datar (ortografis) yang mengisi sekitar 55% durasi. Jari
   digambar halus bergradasi, bukan fotoreal. Ini lebih mudah ditiru di Three.js daripada render Cycles trackpad.
3. **Karakter mainan.** Tangan bersarung rajut dengan jari kapsul cocok persis dengan aturan figur low-poly
   studio. Bukti bahwa figur mainan bisa tampil premium kalau materialnya (rajutan + sheen) bagus.
4. **Paling banyak whip-slide.** Sekitar 8 sapuan horizontal untuk perbandingan A/B (jari vs pulpen, wol vs jari,
   HP vs potongan). Rata-rata shot terpendek (~3,2 dtk).
5. **HUD data paling hidup.** Angka mono di bawah tiap elektroda turun saat jari mendekat (100 ke 62), penghitung
   "120 pindaian per detik" bersumber, nilai "kurang dari 1 pF" bersumber, garis pindai.
6. **Akhir meta.** Kamera mundur memperlihatkan potongan yang sama sedang tayang di HP berantarmuka Instagram,
   jari menekan kirim. CTA divisualkan. Tiru konsepnya dengan UI buatan sendiri (bukan UI Instagram asli).
7. **Atmosfer selalu hidup.** Debu/salju samar, grid latar tipis, napas berkabut. Layar tidak pernah statis
   meski kamera pelan.
8. **SFX paling tegas.** Impact sub paling keras ada di akhir hook (5,8 dtk), whoosh di whip vertikal.

## Resep tangan & jari
Pemilik menilai jari di video token "sempurna" (video token kini gaya 6, `referensi/token-listrik`; di sini hanya dipakai sebagai acuan jari). Bahan:
- `_detail/token-listrik/jari/` (108 frame 30 fps)
- `jari_strip_awal.jpg`, `jari_strip_akhir.jpg`
- `crop_jari_*.png`
- banding: `_detail/token-listrik/banding_layar_jari_*.png` (layar sentuh), `_banding/uji1_tangan_crop.png` (uji 1 kita)

### Perbandingan tiga tangan
| Aspek | Token listrik (jari "sempurna") | Layar sentuh | Uji 1 kita (kartu e-money) |
|---|---|---|---|
| Gaya | cel-shaded + garis tinta, gradasi lembut 2-3 tingkat | halus bergradasi tanpa garis; sarung rajut kapsul | tanah liat kapsul polos |
| Yang terlihat | HANYA telunjuk + ujung ibu jari + buku jari yang tertekuk, dipotong tepi kanan frame | telunjuk dari bawah; sarung = tangan mainan utuh tapi bertekstur | seluruh telapak + 4 jari + lengan baju |
| Siluet | meruncing, ruas jelas, pangkal lebih lebar | meruncing, ruas jelas | silinder sama tebal, ujung bulat seperti sosis, sudut poligon terlihat |
| Kuku | ada: lempeng lebih terang, tepi bebas putih, kutikula melengkung | ada: mengilap + highlight | tidak ada |
| Kerutan | 2-3 garis pendek di sendi DIP dan PIP, hanya sisi atas | garis ganda di tiap sendi | tidak ada |
| Warna | 3 nada: bayangan `#C58E72`, tengah `#DFAC8F`, terang `#F1CAB1`, kuku `#F3D6C6`, garis `#3A2A24` | `#C9A27F`-`#E7C3A4` + rim gelap | satu nada `#E8C9B0` datar |
| Pose | telunjuk nyaris lurus tapi melengkung halus, jari lain mengepal | tegak, sedikit menekuk | menjepit kartu tanpa oposisi ibu jari (tidak terbaca) |
| Gerak | 4 ketukan @0,37 dtk, angkat kecil, pindah tombol lewat busur, pergelangan berputar ±3 derajat | turun pelan, tekan, angkat | diam |
| Kontak | tombol turun + bayangan lembut di bawah ujung + layar LCD merespons di frame yang sama | penanda sentuh menyala di layar | tidak ada bayangan kontak |
| Framing | diagonal 20-25 derajat dari horizontal, mengisi 55-65% lebar frame, ujung jari di sepertiga kiri | vertikal dari bawah | tangan di tengah, kecil, terpotong canggung |

**Kenapa jari token terlihat sempurna:**
1. **Hanya satu jari.** Bagian tersulit (telapak, pergelangan, 5 jari berinteraksi) disembunyikan di luar frame.
2. **Siluet anatomis.** Ruas meruncing dengan perbandingan proksimal : tengah : distal ≈ 2,3 : 1,4 : 1 (lebar pangkal
   = 1). Lebar menyusut 100% ke 80% di ujung. Penampang pipih (lebar > tinggi). Bantalan ujung jari sedikit menggembung.
3. **Tiga penanda "manusia".** Kuku, kerutan sendi, dan buku jari mengepal di tepi frame. Tanpa ketiganya jari
   terbaca sebagai sosis.
4. **Nada warna kulit 3 tingkat, tepi lebih merah.** Bukan satu warna datar. Garis tinta coklat tua, bukan hitam.
5. **Waktu tekan yang meyakinkan.** Turun cepat, berhenti tepat di tombol, tombol ikut turun, lampu/LCD merespons
   di frame kontak, lalu angkat. Ritme sinkron dengan "tik-tik-tik" di suara.
6. **Kontak dengan permukaan.** Bayangan lembut di bawah ujung yang menggelap saat mendekat. Jari tidak pernah
   tembus tombol.

### Resep Three.js (bisa dibangun sutradara-3d)
**1. Geometri: satu `SkinnedMesh` prosedural, bukan kapsul bertumpuk.**
- Buat tabung di sepanjang sumbu X: 96 cincin × 32 segmen radial.
- Penampang elips: lebar 1,0, tinggi 0,86. Sisi bawah (bantalan) sedikit lebih rata.
- Profil jari-jari `r(u)` (u=0 pangkal, 1 ujung): `1.0 → 0.93 (PIP, u=.48) → 0.86 (DIP, u=.78) → 0.80`, lalu ujung
  setengah-elipsoid sepanjang 0,55 lebar.
- Tonjolan sendi +4% di sisi atas (u .48 dan .78); cekungan -3% di tengah ruas.
- Bantalan distal menggembung +6% di sisi bawah (u .80-.95).
- Panjang dalam satuan lebar pangkal W: proksimal 2,3W, tengah 1,4W, distal 1,0W.
- Skinning: 4 bone (MCP di u=0, PIP u=.48, DIP u=.78, tip). Bobot dicampur linier ±0,05 di sekitar tiap sendi.
- Jari lain cukup 3 "buku jari" mengepal (geometri sama, pendek, ditekuk 75/95/50 derajat) + ujung ibu jari dengan kuku.
  Semuanya di tepi frame.
- Sudut poligon tidak boleh terlihat: minimal 32 segmen radial, `computeVertexNormals()`, tanpa `flatShading`.

**2. Kuku: mesh terpisah yang menempel.**
- Bentuk: persegi panjang membulat (radius 35%), panjang 0,55 dari ruas distal, lebar 0,72W.
- Ikuti kelengkungan permukaan: proyeksikan grid 12×8 ke permukaan jari, offset normal +0,012W.
- Tepi bebas 0,05W melewati ujung, warna lebih putih.
- Material: `MeshPhysicalMaterial({color:'#F2D2C4', roughness:.25, clearcoat:.8, clearcoatRoughness:.1})`.
- Lunula/tepi bebas lewat CanvasTexture 256×128 (gradasi `#F7E2D8` di pangkal ke `#FFF3EC` di tepi).

**3. Kulit, dunia gelap PBR (default gaya ini).**
- Material: `MeshPhysicalMaterial({color:'#D9A48A', roughness:.55, sheen:.35, sheenColor:'#FFD6C2', sheenRoughness:.5, clearcoat:.06})`.
- Kesan SSS lewat `onBeforeCompile`:
  - wrap lighting `(dot(N,L)+0.45)/1.45`
  - warna merah di garis terminator `#E0705A * pow(1.-abs(dot(N,L)),3.) * .18`
  - rim hangat `pow(1.-dot(N,V),3.) * .25` ditambah ke emissive
- JANGAN pakai `transmission`/`thickness` di kulit: hasilnya seperti jeli/kaca. Itu batas jujur Three.js,
  karena SSS sungguhan tidak ada.
- Variasi warna: CanvasTexture 1024×256 (u = panjang, v = keliling) dipakai sebagai `map` + `bumpMap`:
  - ujung jari dan buku jari lebih merah (`#E3998A`, alpha 25%), pangkal lebih kuning
  - kerutan PIP (u .46-.50) 3 garis, DIP (u .76-.79) 2 garis: busur pendek hanya di sisi atas
    (v .15-.35), lebar 2 px, `#9E6A55` alpha .6
  - di bumpMap kerutan = lekukan, `bumpScale .5`
  - sidik jari (garis konsentris) di bantalan hanya untuk shot makro

**4. Versi toon/terang:** ada di gaya 6 (`referensi/token-listrik/gaya.md`, "Resep tangan & jari"), termasuk analisis lengkap jari token.

**5. Rig pose kunci (derajat fleksi MCP / PIP / DIP).**
| Pose | MCP | PIP | DIP | Catatan |
|---|---|---|---|---|
| Menunjuk (istirahat) | 10 | 12 | 8 | jangan pernah 0/0/0: jari lurus kaku terlihat palsu |
| Tekan | 14 | 20 | -4 | DIP sedikit hiperekstensi saat menekan keras |
| Angkat | 8 | 10 | 10 | - |
| Jari lain mengepal | 75 | 95 | 50 | hanya buku jari terlihat |
| Ibu jari | lipat ke dalam 35 | 20 | - | ujung + kuku mengintip di bawah telunjuk |

Pergelangan (pivot di luar frame, 1,6 panjang jari di belakang pangkal) berputar ±3 derajat mengikuti tombol.

**6. Timing tekan (diukur dari video token).**
- Satu siklus 0,33-0,40 dtk:
  - turun 4 frame `easeInQuad`
  - kontak tahan 2-3 frame (tombol turun 2-3% kedalaman, LED/LCD berubah di frame ini, SFX klik di frame ini)
  - angkat 4-5 frame `easeOutCubic`
- Tinggi angkat hanya ~3% tinggi frame. Pindah tombol lewat busur, bukan garis lurus.
- Masuk dari luar frame 0,5 dtk `easeOutCubic`; keluar 0,6 dtk `easeInCubic` ke arah datang.
- Ketukan disinkronkan ke onomatope/kata di cues (`T("tik")`), bukan ritme acak.

**7. Kontak dan bayangan.**
- Sprite bayangan radial (`#000`, gradasi lembut, lebar 1,2W) di permukaan di bawah ujung jari.
- Opacity bayangan = `lerp(.15,.5, 1 - jarak/1.5W)`, skala mengecil saat mendekat.
- Saat kontak: tombol `position.y -= kedalaman`. Jari tidak boleh menembus: hitung jarak ke permukaan per frame
  dan clamp.

**8. Aturan framing supaya jari tidak terlihat murah.**
1. Jangan pernah memperlihatkan telapak + pergelangan + lengan baju sekaligus. Jari masuk dari tepi frame dan terpotong.
2. Diagonal 20-35 derajat terhadap tepi frame; ujung jari di sepertiga kiri/atas, pangkal keluar di tepi kanan/bawah.
3. Di close-up, jari mengisi 45-65% diagonal frame. fov 25-30; jangan wide (jari jadi gemuk).
4. Fokus di ujung jari. Pangkal boleh sedikit lembut (aperture .0008).
5. Cahaya key dari kiri atas membuat garis highlight di punggung jari. Di dunia gelap, rim dari belakang memisahkan
   jari dari latar.
6. Hindari pose menggenggam benda dengan 5 jari (paling sulit, paling murah hasilnya). Pakai menunjuk, menekan,
   mencubit 2 jari, atau sarung tangan rajut (layar sentuh) kalau perlu tangan utuh.
7. Tangan utuh hanya untuk figur kecil di WS (gaya token: datar, tanpa wajah, ~25% tinggi frame).

**Yang tidak bisa ditiru persis:**
- SSS kulit sungguhan dan pori mikro: pakai wrap + sheen + variasi warna.
- Deformasi bantalan jari saat menekan: bisa dipalsukan dengan skala-y bone tip 0,94 saat kontak.
- Tangan menggenggam dengan interaksi jari realistis: hindari, lihat aturan 6.

## Beda dengan video kita sekarang
Dibandingkan dengan `konten/2026-10-30_kloset-sifon` dan `konten/2026-10-29_jam-quartz-32768`
(lihat `out/contact_sheet.jpg` masing-masing dan `_banding/`).

| Aspek | Video kita | Referensi |
|---|---|---|
| Shading | MeshToonMaterial + OutlineEffect, NoToneMapping | PBR satin/metal + env, atau ilustrasi bergradasi halus, tanpa garis tinta |
| Cahaya | Ambient 1,1 + matahari 2,2, rata | Low-key: kolam cahaya / rim, objek emissive di ruang gelap |
| Latar | Alas hijau jenuh + grid putih | Gelap (`#0E1114`, walnut) atau pink pudar; grid kalau ada sangat samar |
| Warna | 5+ warna jenuh sekaligus | Monokrom + emas (energi) + biru (lawan) |
| Overlay | 6 lapis (header, bar, judul, kartu, caption bawah, sumber permanen) | 3 lapis (caption atas, label tipis, disclaimer) + angka hidup |
| Penjelasan | kartu skema 2D | x-ray, potongan datar, cahaya di dalam dunia 3D |
| Kamera | sudut tinggi yang sama, objek kecil | makro, potongan datar, sudut rendah, DOF, tak pernah diam |
| Transisi | cut biasa | zoom-through, whip-slide, defocus, dissolve-blur, reveal |
| Ritme | shot panjang di satu set | 3,2-5 dtk, 3-5 dunia, kembali ke shot rumah |
| Detail model | primitif polos | tepi membulat, sablon, lilitan, rajutan, sekrup |
| Atmosfer | statis | debu, partikel, kilau berjalan di busur |
| Audio | -17,9 LUFS, musik ambien | -14 LUFS, tanpa musik, impact + whoosh |

### Daftar perubahan untuk sutradara-3d (urut dampak terbesar)
1. **Buang toon, pakai PBR + env.**
   - Hapus `OutlineEffect`/`MeshToonMaterial`.
   - Pasang `RoomEnvironment` PMREM, `ACESFilmicToneMapping` exposure 0.95.
   - Ikuti tabel material di atas.
2. **Pilih satu dunia gelap dan satu shot rumah.**
   - Default: void `#0E1114` + grid samar + debu (resep layar sentuh). Ini paling mudah dan paling konsisten.
   - Untuk benda di meja: meja walnut malam + lampu spot hangat.
   - Potongan datar pakai `OrthographicCamera`.
3. **Transisi berlogika ruang.**
   - Minimal 1 zoom-through, 2 whip-slide A/B, dan 1 tarik-mundur reveal per video.
   - Sisanya cut keras tepat di suku kata pertama.
   - Durasi dan easing ikuti katalog transisi.
4. **Hal tak terlihat jadi cahaya emas.**
   - Busur medan / partikel / pulsa, emas `#F5C24A` + bloom (0.6/0.4/0.85).
   - Kilau berjalan 0,5-1 siklus/dtk.
   - Disclaimer "Warna diberi, aslinya tak terlihat".
5. **Bersihkan overlay dan pindahkan caption ke atas.**
   - Nilai `style` di atas, tanpa header/kartu/shade.
   - Label tipis KAPITAL 31 px + garis 2 px di HTML adegan.
6. **HUD data hidup.**
   - Angka mono yang berubah sesuai state 3D, penghitung bersumber, grafik garis putih minimal.
   - Ganti kartu checklist dengan ini.
7. **Kamera selalu bergerak.**
   - Push 1,5-3%/dtk `easeInOutSine`, ganti shot 3,2-5,5 dtk.
   - DOF makro aperture 0.0015, rack focus 0,4 dtk.
8. **Atmosfer.** 150-300 partikel debu (beberapa kabur di depan kamera), vinyet offset .9 darkness 1.4-1.6, grain ≤0.02.
9. **Detail mikro.**
   - `RoundedBoxGeometry`, CanvasTexture sablon/nomor part/barcode, lilitan nyata, normalMap rajutan.
   - Grafir @jaditauaku sebagai bonus.
10. **Figur mainan premium.** Tangan/figur kapsul dengan material rajutan/sheen dan warna redup, seperti sarung
    tangan di video layar sentuh.
11. **Audio.**
    - -14 LUFS.
    - Tanpa musik.
    - Impact sub setelah hook + di reveal, whoosh di setiap whip/zoom-through.
12. **Loop.** Frame terakhir = frame pembuka (pose kamera dan state sama).

## Yang tidak bisa ditiru persis dan penggantinya
- **Render path-traced (trackpad).** Three.js real-time tidak punya GI.
  - Pengganti: PMREM + RectAreaLight + bloom + bayangan kontak.
  - Untuk benda di meja, utamakan dunia void/potongan yang memang stilistik (resep layar sentuh).
- **Ilustrasi anatomi berlukis tangan (AirPods).** Pengganti: bidang CanvasTexture prosedural berlapis (sel, serat,
  bintik), palet `#C5927F/#966D5F/#5E4941/#E0D5CF`.
- **Caption referensi:**
  - kata lampau abu dan kata mendatang tersembunyi
  - tanpa outline, font Google Sans
  - kotak seleksi biru

  `frame.html` saat ini hanya bisa: kata aktif berwarna (`highlight`), kata mendatang redup
  (`captionFuture: "dim"`), outline hitam tebal permanen, font Inter. Pendekatan terdekat: `highlight #FFE08A`.
  Usulan fitur untuk pemilik (file skill tidak diubah, juga ada di `gaya.json.usulan_fitur_mesin`):
  - `captionFuture: "hide"`
  - `captionPast: "dim"`
  - `captionOutline: "none"`
  - `captionFont`
  - `captionKeyBox: "select"`
  - `captionAnchor: "top"`
  - loudnorm -14 LUFS di mux
- **Emoji di caption.** Teks caption sama dengan teks suara, jadi emoji bisa terbaca TTS. Ganti dengan ikon kecil di
  overlay HTML adegan dekat objek.
- **Model produk asli berlogo dan UI asli (iOS, macOS, Instagram).** Pakai model generik dan UI buatan sendiri
  di CanvasTexture.
- **Manusia (penumpang).** Figur mainan kapsul.

## Larangan (agar tidak menjiplak)
- **Topik:** jangan memakai topik AirPods ANC, trackpad Taptic Engine, atau layar sentuh kapasitif dengan sudut yang sama.
- **Kalimat asli:** jangan memakai "magnet yang lagi pura-pura jadi klik", "Dia ngukur listrik di tubuh kamu",
  "Dia dengerin berisiknya, terus muterin kebalikannya", "Jadi kamu nggak pernah beneran ngeklik", "Follow akun ini,
  dan kirim ke ...". Tiru polanya saja.
- **Muatan politik:** jangan meniru twist satire politik (pejabat, amplop, MBG, korupsi, poster demo, nama
  politisi di layar panggilan/kontak).
- **Identitas referensi:** jangan memakai "@hasyaapp", logo Apple, wallpaper macOS, UI iOS/macOS/Instagram asli.
- **Komposisi khas:** potongan telinga dengan AirPods, sidik jari merah menyala, meja walnut + cangkir + laptop
  midnight, sarung tangan abu memegang HP berwallpaper jam. Pakai benda, setting, dan palet sendiri per topik.
- **Angka pabrik:** hanya boleh kalau sumber resminya bisa dibuka.
