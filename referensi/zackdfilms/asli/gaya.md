# Gaya referensi: zackdfilms (Gaya 5 - "Kalau kamu ..." film 3D realistis-cerah)
Diambil dari: 6 video (Shorts 1080x1920, 29,97 fps, AV1 + AAC 128k), bahasa Inggris
| Folder | Video | Judul | Durasi | Kata | Kata/dtk bicara |
|---|---|---|---|---|---|
| `01_4fdqwys71oq` | `_video/4fDQWYs71oQ.mp4` | Two Friends Trapped In One Chair (cerita) | 33,0 dtk | 91 | 2,99 |
| `02_9zmtioiemcu` | `_video/9ZMtioiEMcU.mp4` | How To Make A Shape Gauge (TANPA narasi) | 24,4 dtk | 0 | - |
| `03_jjokifvk3fk` | `_video/JjOKIfVK3fk.mp4` | How Foil Surfing Works | 27,7 dtk | 73 | 3,10 |
| `04_rncmpvin8we` | `_video/rnCmPVin8wE.mp4` | How Motion Blindness Works | 28,1 dtk | 82 | 3,40 |
| `05_unmnfbvdmos` | `_video/UnMNFbVDmOs.mp4` | How To Find Tiny Things You Dropped (15 jt views) | 34,3 dtk | 101 | 3,43 |
| `06_xffxtlgdxuq` | `_video/XffxtLGdXUQ.mp4` | How Mantises Kill Huge Prey | 25,4 dtk | 72 | 3,39 |

Bahan bedah dari analis ada di `_detail/<video>/`. Nama foldernya `01_kursi`, `02_pengukur`, `03_foil`, `04_motion`, `05_anting`, `06_mantis`.
- `transisi_*.jpg`: 13 frame @10 fps ±0,6 dtk di tiap potongan dan gerak cepat. Garis merah = titik potong.
- `efek.jpg`: segmen efek 2 dtk @10 fps. Kurva gerak 30 fps tercetak di laporan analis.
- `full_*.png`: frame resolusi penuh. `crop_*.png`: crop wajah, badan, tangan, caption.
- `sampel_penuh.jpg`: 6 frame per video.
- `metrik.json`: per frame berisi luma, selisih, ketajaman, rgb.
- `palet_per_shot.json`: 4 warna dominan + hitam p1 / putih p99 per shot.
- `spektrum.png`: spektrogram audio.
- `_detail/loop_awal_akhir.jpg`: 3 frame pertama vs 3 frame terakhir tiap video.
- `_detail/crop_karakter_1.jpg`: wajah dan badan.

Semua ukuran px di dokumen ini sudah dalam 1080x1920 (resolusi asli referensi).

---

## KEPUTUSAN PEMILIK: VERSI AMAN UNTUK MESIN KITA (WAJIB, mengalahkan bagian lain kalau bertentangan)

Diputuskan 2026-10-30 setelah membandingkan frame Zack (`_banding/sheet_find_tiny.jpg`, `_banding/sheet_motion_blind.jpg`).
Zack memakai dunia lengkap (kamar, jalan kota) + tokoh semi-realistis berbadan utuh; dibuat dari bentuk dasar
Three.js tanpa aset, itu akan terlihat seperti mainan (masalah yang sama dengan uji 1 gaya 4). Jadi:

- **DIPAKAI:** sudut mata orang pertama (POV) dengan tangan/lengan (ikuti resep jari di `referensi/gadget-apple/gaya.md`
  "Resep tangan & jari" dan `referensi/token-listrik/gaya.md`), close-up tangan memegang/melakukan aksi, cutaway tembus
  ke dalam tubuh/benda (kekuatan kita dari gaya 4: bentuk bersih, AO, PBR), sorotan neon pada benda yang dibahas,
  panah 3D tebal / X 3D / cincin target, tempo cepat (ganti sudut 1,5-3,5 dtk, whip + blur gerak), teks putih 2-4 kata,
  efek "cara salah = abu-abu diputar mundur, warna kembali di cara benar".
- **DIHINDARI di uji awal:** tokoh berbadan utuh dengan wajah/rambut, set ruangan/kota lengkap. Latar = permukaan dekat
  yang mengisi layar (meja, lantai, kulit, kain) dengan tekstur kaya + latar jauh buram (DOF/bokeh), bukan ruangan kosong.
- **Aturan kualitas dari gaya 4 tetap berlaku:** subjek mengisi 80-100% frame, detail mikro, tanpa properti mainan,
  label/penunjuk harus benar, panas/efek dibuat lokal.
- **Topik:** yang ada AKSI sehari-hari ("Kalau kamu [aksi]...") dengan akibat di dalam tubuh/benda yang bisa dibelah.
- Sumber tetap tampil kecil di kiri atas (`sourceBottom 1660`).

**Pelajaran uji 1 gaya 5 (bawang pisau tumpul, lulus QC, rasa Zack ~65-70%):**
- Tangan WAJIB sarung tangan rajut warna brand (#E63946) + logo jaditauaku (tekstur rajut V + sheen). Tangan kulit prosedural terlihat seperti tanah liat. Pasang decal logo supaya TEGAK dari sudut POV di kedua tangan.
- Sorotan neon, X 3D, cincin target = pengganti label: gambar di pass overlay (tidak pucat oleh bloom, tetap berwarna saat layar abu-abu), muncul tepat di kata kunci, harus jelas.
- Objek besar (bilah, jari) maksimal ~35-45% frame; aksi (kabut, robekan, panah) selalu di depan.
- Cutaway sel/jaringan: hindari tumpukan "balon/telur" seragam; beri variasi ukuran, bentuk, dan tekstur.
- Perbandingan salah vs benar: dua objek saja, jelas warna (merah vs hijau), sisi benar tetap realistis (bukan nol) sesuai sumber.
- Objek kunci harus sudah di frame sejak awal kata kuncinya.
- Bed musik dari 0 dtk + loudnorm -14 di mux salinan episode. Contoh: `pustaka/bawang-pisau*`.

## Elemen WAJIB yang dipertahankan dari gaya 2 (threads-dfacry)
Pemilik ingin visual ikut Zack D. Films, tetapi tiga elemen ini tetap mengikuti gaya 2
(`referensi/threads-dfacry/gaya.md`, `gaya.json`). Nama akun dari `brand.json`: **@jaditauaku** (brand `jaditauaku`).

1. **Cover / kartu judul.** `intro_cover` layout `bongkar`, `sec 1.5`. Isinya:
   - kicker pil "KITA BONGKAR"
   - judul 3 baris "[Benda] [kerja]|**bukan karena**|**[asumsi]**", atau varian kondisional "Kalau kamu [aksi]|**ini yang**|**terjadi**"
   - pil "RAHASIANYA DI SINI →"
   - stiker miring 2 kata

   **Cara memadukan dengan Zack:** Zack tidak punya kartu judul. Frame 0 miliknya adalah aksi yang sedang terjadi
   (orang terpeleset, anting jatuh, kadal berhadapan dengan belalang). Jadi latar cover = `window.renderCover()`
   berupa **freeze frame shot pembuka tepat di puncak aksi**: badan miring sebelum jatuh, benda melayang di udara,
   blur gerak dibekukan. Begitu cover hilang di 1,5 dtk, aksi yang sama langsung berlanjut. Penonton merasakan
   "pause lalu play", bukan iklan pembuka. Cover yang sama menjadi cover Instagram (`out/intro_cover.jpg`).
   Latar cover cerah dan jenuh (langit biru, ruangan berwarna). Gradasi putih tulang bawaan layout `bongkar` di atas
   tetap dipakai supaya judul hitam terbaca.
2. **Hook di awal video.** Kalimat pembuka brand ("Kamu tau ga") dilebur dengan pola kondisional Zack. Penanda
   akhir hook dari gaya 2 tetap dipakai:

   > "Kamu tau ga, kalau kamu [aksi sehari-hari], [akibat aneh yang kelihatan]? Yuk, kita bongkar."

   Hook ini jalan di detik 1,5-6. Saat kalimat pertama diucapkan, gambar sudah memperlihatkan aksinya (in medias res).
   "Yuk, kita bongkar" diucapkan cepat (≤0,9 dtk) dan diikuti impact + whoosh. Jangan ada jeda panjang: Zack tidak
   pernah diam lebih dari 0,6 dtk.
3. **Watermark nama akun.** `style.watermark: "auto"` (teks jaditauaku kanan bawah, seperti gaya 2). Zack sendiri tidak
   memakai watermark layar. Identitasnya **diegetik**: logo "ZACK D FILMS" di kaos tokoh, logo "D" di sarung tangan,
   livery pesawat, badan gergaji. Kita meniru caranya, bukan logonya. Logo teks `jaditauaku` dipasang di kaos figur,
   punggung sarung tangan, atau badan alat lewat CanvasTexture. Ini **tambahan**, watermark teks tetap wajib.

---

## 1. DNA gaya Zack D. Films (yang membuat langsung dikenali)
Setiap video adalah **satu kejadian kecil yang difilmkan seperti film animasi 3D**, bukan penjelasan dengan diagram.
Ciri-cirinya:

1. **Kalimat pertama = situasi kondisional orang kedua, diucapkan di detik 0,00.** "Kalau kamu [melakukan X] ..."
   (4 dari 5 video bernarasi). Gambar sudah bergerak di frame 0, rata-rata selisih antar-frame di 0,3 dtk pertama 8-28.
   Tidak ada salam, judul, atau logo.
2. **Penonton DI DALAM kejadian.** Sudut kamera rendah, POV orang pertama (kaki dan tangan sendiri terlihat, lensa
   fisheye), dutch angle 15-90°, kamera nyaris menempel ke benda. Kamera tidak pernah diam: median selisih antar-frame
   6-14, dan shot diam hampir tidak ada.
3. **Satu tokoh manusia semi-realistis yang mengalami.** Proporsi orang dewasa asli, kulit halus tanpa pori, mata
   sedikit dibesarkan, ekspresi dilebih-lebihkan (melotot, meringis). Kualitasnya "game cinematic", sengaja sedikit
   uncanny dan lucu.
4. **Penjelasan terjadi di dalam dunia, bukan di kartu.** Tengkorak retak lalu terbuka ke otak, bola mata dibelah
   memperlihatkan bayangan di retina, kamera menyelam ke bawah air melihat sayap foil, awan pikiran muncul di atas
   kepala. Tidak ada panel, tabel, angka, atau sumber di layar. (Untuk akun kita, sumber TETAP tampil kecil di sudut atas: keputusan pemilik.)
5. **Sorotan warna pada benda.** Benda yang sedang disebut menyala sesaat dengan warna neon tembus pandang dan glow:
   - oranye, magenta, hijau, merah, kuning
   - panah 3D tebal (merah naik/turun, chevron kuning/hijau)
   - panah ukur hijau dua ujung
   - huruf X 3D oranye
   - cincin target hijau

   Inilah "label" Zack.
6. **Caption frasa putih tebal di 3/4 bawah layar.** 2-4 kata, 1 baris, Verdana Bold ±72 px, outline hitam tipis +
   bayangan. Tanpa highlight warna, tanpa karaoke.
7. **Blur gerak berat dan gerak kamera cepat.**
   - Whip pan 3-5 frame, ketajaman turun sampai 5-30% (02: dari 3000 ke 9-40).
   - Zoom radial, putaran kubus, kedip mata.
   - Rasanya seperti video yang di-edit oleh editor TikTok, bukan film dokumenter.
8. **Durasi 24-34 dtk, tutup tanpa CTA.** Video berhenti 0,55-0,75 dtk setelah kata terakhir pada gambar resolusi
   (anting ditemukan, papan terbang menjauh). Banyak penutup mirip pembuka, sehingga video terasa loop.
9. **Audio padat dan keras.** -10 s/d -12 LUFS, tidak pernah hening (tidak ada segmen <-40 dB). Ada bed rendah
   kontinu ±13 dB di bawah suara, foley untuk setiap aksi, whoosh di setiap gerak kamera, dan narator pria antusias.

Singkatnya: **"kamu" + kejadian aneh + kamera ikut jatuh + benda menyala + 30 detik selesai.**

---

## 2. Struktur dan tempo naskah

### Format terukur
| | Kursi | Foil | Motion | Anting | Mantis | Untuk kita |
|---|---|---|---|---|---|---|
| Durasi | 33,0 | 27,7 | 28,1 | 34,3 | 25,4 | **35-45 dtk** (batas bawah brand 35, termasuk cover 1,5) |
| Kata | 91 | 73 | 82 | 101 | 72 | **85-110, maks 110** kata Indonesia |
| Kata/dtk saat bicara | 2,99 | 3,10 | 3,40 | 3,43 | 3,39 | Indonesia ~2,6-2,9 (kata lebih panjang) |
| Kata/dtk seluruh video | 2,76 | 2,64 | 2,92 | 2,94 | 2,83 | ~2,5 |
| Kata pertama | 0,00 | 0,00 | 0,00 | 0,00 | 0,00 | ~1,7 (setelah cover wajib) |
| Jeda antarkalimat | 0,3-0,5 | 0,3-0,6 | 0-0,7 | 0,2-0,3 | 0,3-0,5 | default 0,2, tanya 0,3, akhir adegan 0,15 |
| Ekor setelah kata terakhir | 0,67 | 0,55 | 0,60 | 0,59 | 0,75 | `tail` 0,7 |
| Kalimat | 7 | 6 | 5 | 7 | 7 | 7-10 |
| Kata per kalimat | 8-16 | 7-18 | 12-19 | 9-20 | 6-13 | 8-16 (lisan, sering pakai koma) |

Video 02 (alat ukur bentuk) tanpa narasi dan tanpa caption. Isinya foley pelan saja (-28,8 LUFS). Ini format
"tonton dan tiru". Untuk akun kita **tidak dipakai** (brand wajib narasi), tetapi gaya tangan bersarung POV-nya
adalah pola karakter paling mudah ditiru (lihat bagian 6).

### Kerangka per detik (identitas akun; tiru polanya)
Detik "kita" sudah termasuk cover 1,5 dtk. Contoh video 45 dtk.

| Detik kita | Bagian | Pola Zack (bukan kalimat asli) | Bukti di referensi |
|---|---|---|---|
| 0-1,5 | Cover (WAJIB gaya 2) | freeze frame aksi pembuka + layout `bongkar` | - |
| 1,5-6 | **Hook kondisional** (WAJIB) | "Kamu tau ga, kalau kamu [aksi], [akibat aneh]? Yuk, kita bongkar." | anting 0-5,4; motion 0-11; foil 0-5,8 |
| 6-11 | Cara naif / dugaan umum, lalu gagal | "Kebanyakan orang [cara biasa], tapi [hasilnya gagal]." Visual: tokoh mencoba lalu gagal, layar **abu-abu + mundur** | foil 0-5,8 (tenggelam), lalu "Instead," |
| 11-14 | Pembalik | satu kata pivot: "Padahal," / "Caranya," / "Ternyata," | foil 6,1 "Instead"; anting 19,0 "Instead" |
| 14-30 | Mekanisme 2-3 langkah | "[Aksi] ini bikin [X]. Persis kayak [analogi], [X] jadi [Y]." Tiap langkah = 1 sorotan warna / 1 cutaway tubuh | foil 9,2-19,2 (analogi pesawat); motion 11,4-22,7; mantis seluruh video |
| 30-36 | **"Tapi kalau ..."** twist kondisi kedua | situasi lebih sulit + solusi kedua, atau konsekuensi lucu | anting 15,1-33,7 (kerikil); kursi 13,8 "But then" |
| 36-43 | Hasil / punchline | gambar resolusi + kalimat ironis/praktis: "Jadi kalau kamu [kondisi], mending [saran lucu]." | motion 23,4-27,4; anting 31,1-33,7 |
| 43-45 | Tutup / loop | **tanpa CTA lisan**, shot terakhir mirip shot pembuka, ekor 0,7 dtk | semua video |

Video cerita (kursi) memakai kerangka narasi orang ketiga:
"Dia [kejadian] → temannya mencoba menolong → **tapi** ikut celaka → sekarang keduanya [situasi absurd] → [penyelamat]
akhirnya [solusi]". Untuk akun edukasi kita, format ini hanya dipakai kalau ada kejadian nyata yang bisa
dicek beritanya, dan diberi sudut "kenapa bisa terjadi" (fisika/benda).

### Pola hook (tiru bentuknya, topik ganti)
Bentuk Zack ada empat:
1. Kondisional orang kedua + akibat yang mustahil: "Kalau kamu [aksi], [hal mustahil]."
2. Instruksi langsung: "Kalau [masalah], [lakukan X]."
3. Tengah aksi: "Pas [makhluk] [mendekat], dia [aksi brutal]."
4. Cerita: "Dia bangun dan sadar [kondisi absurd]."

Versi kita (contoh pola. Klaim belum dicek fakta, wajib lewat pemeriksa-fakta):
- "Kamu tau ga, kalau kamu nyalain senter mepet lantai, benda kecil yang hilang tiba-tiba kelihatan?"
  JANGAN dipakai: ini topik Zack. Contoh ini hanya menunjukkan bentuk kalimat.
- "Kamu tau ga, kalau kamu kocok botol soda terus ketuk-ketuk tutupnya, itu nggak bikin busanya berkurang? Yuk, kita bongkar."
- "Kamu tau ga, kalau kamu tiup api lilin dari jarak sejengkal, apinya malah condong ke arah kamu? Yuk, kita bongkar."
- "Kamu tau ga, kalau helm kamu pernah jatuh sekali aja, bagian dalamnya bisa udah nggak nolong lagi? Yuk, kita bongkar."

### Pola kalimat
- Kalimat panjang yang mengalir dengan konjungsi: "dan pas ...", "jadi ...", "karena ...", "sampai ...".
  Kalimat dipecah oleh caption, bukan oleh titik.
- Kata pivot di awal kalimat sebagai penanda babak: "Tapi kalau", "Padahal", "Sekarang", "Terus", "Jadi kalau".
- Setiap kalimat = satu aksi yang bisa digambar. Tidak ada kalimat abstrak yang tidak punya gambar.
- Analogi satu kata benda besar: "persis kayak sayap pesawat". Muncul sebagai cutaway kilat 2-3 dtk.
- Angka hampir tidak ada (0 angka di 5 video). Kita boleh 1 angka bersumber, diucapkan tanpa kartu.

### Penutup dan loop
- Tidak ada "follow", "like", atau "simpan" lisan.
  - Gaya 2 juga tanpa CTA lisan. CTA brand cukup di caption Instagram.
  - Kalau pemilik tetap ingin `kalimat_penutup`, ucapkan maksimal 3 dtk sesudah punchline.
- Punchline terakhir: saran praktis yang ironis atau gambar hasil.
- Shot terakhir memakai set, sudut, atau objek yang sama dengan shot pembuka. Durasi ekor 0,6-0,75 dtk, lalu video
  langsung habis.

---

## 3. Katalog shot per video
Lensa adalah perkiraan dari distorsi perspektif. "POV-fish" = fov 95-115 dengan distorsi tong (kaki/tangan sendiri
terlihat di tepi frame). Dutch = kamera dimiringkan (roll).

### 01 Kursi (cerita, satu ruang tunggu RS, kamera hampir satu take)
| Detik | Jenis | Lensa | Gerak kamera | Subjek | Aksi / efek |
|---|---|---|---|---|---|
| 0,0-3,4 | ECU wajah, dutch 30° | fov 24 | push + roll pelan | kepala terjepit sandaran kursi | bangun, meringis |
| 3,4-6,1 | High angle WS, dutch 25° | fov 40 | crane turun | tidur di deret kursi | **kursi menyala oranye-magenta** (3,6-4,5, glow masuk 0,3 dtk) |
| 6,1-8,1 | Dissolve 4 frame → high angle MS | fov 35 | push maju | teman datang | wajah teman ditekuk |
| 8,1-14,1 | Dissolve → CU kepala, dutch 90° | fov 30 | orbit 20°/dtk | kepala di lubang | **cincin oranye glow** di lubang (11,0) |
| 14,1-17,1 | CU wajah kedua, dutch 70° | fov 30 | push | kepala kedua terjepit | ekspresi pasrah |
| 17,1-21,4 | Tarik mundur cepat 0,5 dtk ke high WS | fov 45 | dolly-out easeOut | dua orang di sisi kursi berlawanan | - |
| 21,4-30,1 | WS/MS, dissolve 3 frame | fov 35-45 | orbit + handheld | berdiri sambil menggotong kursi | **kursi menyala pink + panah naik** (25,8-26,6) |
| 29,0-30,1 | MS punggung satpam | fov 35 | follow | satpam berjalan, tulisan SECURITY di punggung | - |
| 30,13 | **Zoom radial** 2-3 frame | - | punch-in | - | transisi |
| 30,2-31,4 | ECU obeng di baut | fov 25, DOF | diam-push | tangan + obeng | foley obeng |
| 31,4-33,0 | Whip-putar 6 frame → MS | fov 35 | whip + roll | satpam melepas kepala | akhir: kepala di kursi (mirip pembuka) |

### 02 Alat ukur bentuk (tanpa narasi, POV tangan bersarung)
| Detik | Jenis | Lensa | Gerak | Subjek | Aksi / efek |
|---|---|---|---|---|---|
| 0,0-1,3 | POV top-down miring | fov 50 | push pelan | tangan sarung biru-tosca berlogo, sedotan warna-warni di kaki pipa | **panah 3D kuning** mendorong |
| 1,3-3,3 | Push makro | fov 30, DOF kuat | push cepat 0,5 dtk + blur | ujung sedotan | **sedotan menyala merah**, 3 panah kuning |
| 3,3-6,9 | Tarik mundur ke POV | fov 45 | dolly-out + whip | garis kontur oranye | kontur menyala oranye, selotip masuk |
| 6,9-11,5 | POV MS | fov 40 | handheld cepat | selotip ditekan | **selotip menyala hijau** (7,4) + panah kuning menunjuk arah |
| 11,5-14,0 | POV top-down | fov 45 | tilt | sedotan diangkat jadi bentuk U | **kontur menyala kuning** |
| 14,0-15,2 | Makro miring | fov 30 | slide | pensil menjiplak di papan | - |
| 15,2-17,7 | 3/4 tinggi | fov 35 | push | garis jiplakan | **X 3D oranye** muncul (pop 0,3 dtk), area menyala merah |
| 17,7-18,7 | 3/4 | fov 35 | push cepat | gergaji jigsaw | **muncul hologram hijau → solid** (0,4 dtk) |
| 18,7-21,0 | Makro | fov 25 | push + whip | mata gergaji, serbuk kayu | area potong menyala merah lalu lepas |
| 21,0-24,4 | POV → 3/4 | fov 40 | whip + slide | papan masuk ke pipa | papan menyala hijau, garis cahaya biru di sela |

### 03 Foil surfing (danau toska, langit cyan bergradasi)
| Detik | Jenis | Lensa | Gerak | Subjek | Aksi / efek |
|---|---|---|---|---|---|
| 0,0-2,6 | WS setinggi air | fov 35 | track samping | lompat dari dermaga ke papan | aksi di frame 0 |
| 2,6-5,6 | MS frontal | fov 35 | track mundur | meluncur lalu tenggelam | cipratan |
| 5,64-6,57 | **Abu-abu + mundur** | sama | rewind 0,9 dtk | tenggelam dibalik | saturasi 0 dalam 1 frame |
| 6,57-9,0 | MS → CU kaki | fov 35 → 30 | push | memompa papan | **panah merah 3D** naik/turun |
| 9,0-13,0 | Bawah air | fov 40 | track | sayap foil | **garis aliran air putih** lewat atas/bawah sayap |
| 13,0-16,0 | Dissolve → analogi | fov 30 | slide | sayap pesawat di awan (livery merek) | - |
| 16,0-16,1 | Bawah air | fov 35 | - | sayap | **chevron hijau lift** |
| 16,1-19,7 | MS kaki + papan | fov 30 | push | papan terangkat | panah merah naik |
| 19,75-23,0 | Bawah air | fov 40 | track + roll | tiang + **sayap menyala kuning** | - |
| 23,0-27,7 | MS → WS | fov 35 | tarik mundur panjang | meluncur menjauh | panah merah di samping papan, akhir lebar |

### 04 Motion blindness (kota siang, interior, anatomi)
| Detik | Jenis | Lensa | Gerak | Subjek | Aksi / efek |
|---|---|---|---|---|---|
| 0,0-0,9 | Low WS | fov 35 | diam | pria terpeleset kulit pisang | aksi di frame 0 |
| 0,9-1,5 | Follow jatuh | fov 35 → 25 | tilt + push cepat | kepala membentur tiang | - |
| 1,5-2,8 | **Zoom-through** ke ubun-ubun | fov 25 | push menembus rambut | tengkorak | **retak menjalar 0,4 dtk → pecah 1 frame → otak**, area menyala ungu lalu merah |
| 2,8-3,9 | Tarik mundur lewat rambut | fov 30 | dolly-out 0,4 dtk | pria terduduk | - |
| 3,9-4,5 | **Occluder wipe** | fov 35 | pan melewati pilar | - | transisi |
| 4,5-8,7 | **POV-fish** jalan | fov 100 | handheld | kaki sendiri di bawah frame, orang lewat | **orang "teleport"** (duplikat transparan + hilang), **kedip mata** 2x |
| 8,7-9,3 | MS duduk | fov 35 | push cepat | menuang teko | - |
| 9,3-12,4 | **POV-fish top-down** | fov 110 | goyang pelan | air dari teko ke cangkir **membeku** | - |
| 12,4-13,0 | MS | fov 35 | diam | cangkir meluap | - |
| 13,0-14,0 | Dissolve 3 frame → studio cyan | fov 30 | push cepat ke mata | wajah | latar cyan polos `#56CEF2` |
| 14,0-16,3 | **Potongan bola mata** | fov 30 | push | lapisan mata, bayangan orang di retina | - |
| 16,3-18,9 | Dalam otak | fov 40 | track sepanjang saraf | kabel saraf + butir sinyal putih | **petir ungu**, area rusak menyala merah |
| 18,9-19,9 | **Portal lingkaran** | - | lingkaran membesar 0,6 dtk | adegan jalan | transisi |
| 19,9-24,6 | MS frontal di jalan | fov 35 | diam | pria melambai | **gerak patah-patah** (pose ditahan ±0,25 dtk) + kedip mata |
| 24,6-28,0 | POV-fish jalan | fov 100 | handheld | tangan sendiri terangkat, mobil lewat | akhir: jalan kosong |

### 05 Anting (kamar → jalan kerikil malam)
| Detik | Jenis | Lensa | Gerak | Subjek | Aksi / efek |
|---|---|---|---|---|---|
| 0,0-0,7 | ECU telinga | fov 25 | push | melepas anting, anting jatuh | aksi di frame 0 |
| 0,7-1,8 | Tilt turun mengikuti jatuh → cut | fov 30 | tilt cepat | kaki, laci | - |
| 1,8-3,0 | Low angle frontal setinggi lantai | fov 40 | push pelan | merangkak mencari | - |
| 3,0-4,0 | Low MS | fov 35 | push | menyalakan senter | - |
| 4,0-10,1 | Setinggi lantai | fov 40 | track sejajar sorot senter | senter rebah, sorot menyapu karpet | karpet bertekstur kuat |
| 10,1-15,0 | Makro lantai | fov 30, DOF | slide pelan | anting + bayangan panjang | **panah ukur hijau** tumbuh 0,5 dtk; jari menunjuk, mengambil |
| 15,0 | **Putar kubus** 2 frame | - | - | - | transisi ke malam |
| 15,0-16,3 | CU leher/telinga | fov 30 | tilt turun | anting jatuh lagi | - |
| 16,3-18,0 | Low kerikil | fov 35 | diam | anting hilang di kerikil (titik hijau sesaat) | - |
| 18,0-21,6 | MS → WS | fov 35-45 | tarik mundur | menyorot kerikil, mengangkat bahu | ekspresi putus asa |
| 21,6-23,3 | ECU wajah di belakang anting | fov 25, DOF | push | mata melotot | - |
| 23,3-26,1 | MCU | fov 30 | push | **awan pikiran** di atas kepala, sketsa anting digambar di dalamnya | - |
| 26,1-32,1 | POV bahu ke kerikil | fov 40 | push panjang | **titik merah memindai** → menyusut → **cincin hijau** pada target | - |
| 32,1-34,3 | CU tangan | fov 30 | push | sepasang anting lengkap | resolusi |

### 06 Mantis (alam void: tanah batu merah + langit biru gradasi)
| Detik | Jenis | Lensa | Gerak | Subjek | Aksi / efek |
|---|---|---|---|---|---|
| 0,0-1,8 | Low hero | fov 35 | orbit 15°/dtk | kadal mendekati belalang | aksi di frame 0 |
| 1,8-3,3 | Low MS | fov 30 | whip 4 frame | kaki menjepit | - |
| 3,3-5,3 | Whip → low WS | fov 35 | whip + orbit | menyergap | - |
| 5,3-9,0 | MS → makro | fov 30 → 20 | push | duri di kaki | duri menyala oranye-merah |
| 9,0-10,8 | Makro | fov 20, DOF | diam-push | duri menancap di sisik | - |
| 10,8-15,5 | Whip makro → low MS | fov 30 | whip 3 frame + handheld | kadal meronta | - |
| 15,5-17,4 | Low MS | fov 35 | whip + orbit | mengangkat ke mulut | - |
| 17,4-19,9 | MCU dari bawah | fov 30 | push | kepala belalang | - |
| 19,9-22,0 | **ECU rahang** | fov 20 | push + whip | rahang mengiris | - |
| 22,0-25,4 | Low MS | fov 30 | orbit | makan | akhir: komposisi mirip awal |

### Statistik shot
- Rata-rata per shot (termasuk whip):
  - motion 1,9 dtk
  - mantis 2,3 dtk
  - kursi ~3 dtk
  - anting 3,4 dtk
  - foil 3,5 dtk
- Ganti sudut atau skala setiap **1,5-3,5 dtk**. Dalam satu shot, kamera tetap bergerak.
- Potongan selalu jatuh di awal frasa caption (2-4 kata).

---

## 4. Katalog transisi + resep Three.js / ffmpeg
Durasi diukur dari strip 10 fps dan kurva selisih 30 fps (`efek.jpg`).

| # | Transisi | Porsi | Durasi | Ciri | Resep |
|---|---|---|---|---|---|
| T1 | **Cut di awal frasa** | ~40% | 0 | sudut/skala berbeda ≥1,5x, aksi berlanjut (match on action) | Ganti shot di `T("kata")`. Pose karakter tetap kontinu antar-shot (jangan reset animasi). |
| T2 | **Whip pan + blur gerak** | mantis 8x, kursi 3x, 02 6x | 3-5 frame (0,10-0,17 dtk). Ketajaman turun ke 5-30%, mendarat easeOutCubic 0,25-0,35 dtk | kamera berputar 40-90° atau bergeser 1 lebar frame | `yaw += 70°` dalam 0,13 dtk `easeInOutQuad`. Blur sub-frame chair-example (sampel 12-16, shutter 1,0). Cut di frame tengah ke shot B yang mulai dengan sisa putaran 15° lalu `easeOutCubic` 0,3 dtk. |
| T3 | **Kamera kontinu / orbit** | semua | sepanjang shot | orbit 10-25°/dtk, push 3-8%/dtk, roll ±3° | Kamera = fungsi halus dari t (noise sinus 0,3 Hz amplitudo 0,5° untuk "handheld"). |
| T4 | **Zoom-through ke dalam tubuh/benda** | motion 2x, 02 1x | percepat 0,4-0,6 dtk, ganti model saat near-plane menyentuh permukaan | rambut → tengkorak → otak; wajah → mata → potongan | Shot A `easeInCubic` dolly sampai permukaan memenuhi frame (fov turun 20%). Tukar ke model cutaway pada frame saat layar tertutup permukaan. Shot B lanjut `easeOutCubic` 0,4 dtk. |
| T5 | **Tarik mundur cepat** | motion, kursi, anting | 0,4-0,6 dtk | dari makro/dalam tubuh kembali ke dunia | dolly-out `easeOutExpo` 0,45 dtk + blur gerak. |
| T6 | **Dissolve ghost** | kursi 3x, motion 2x | 3-5 frame (0,1-0,17 dtk) | kedua gambar tumpang 50%, terasa seperti "loncat waktu" | ffmpeg: `xfade=transition=fade:duration=0.15`. Dalam scene: dua render target + mix shader. Kalau sudut sama, cukup lerp material opacity. |
| T7 | **Zoom radial (punch)** | kursi 1x (masuknya tokoh baru) | 2-3 frame + mendarat 0,3 dtk | garis radial putih dari tengah, gambar terang (luma 88→162) | ShaderPass radial blur: 12 sampel ke arah pusat, strength 0→0,35→0, exposure +0,4. Cut di puncak. SFX whoosh + impact. |
| T8 | **Putar kubus / pintu** | anting 1x (ganti lokasi siang→malam) | 2 frame (0,07 dtk) | panel gambar A berputar pada sumbu vertikal, latar hitam terlihat | Render shot A ke RenderTarget, tempel ke bidang 9:16 di depan kamera ortografis, `rotation.y` 0→90° dalam 2 frame. Shot B masuk dari -90°→0 dalam 2 frame. Latar `#000`. |
| T9 | **Kedip mata (POV)** | motion 3x | tutup 2 frame, gelap 1-2 frame, buka 2-3 frame (total 0,2-0,25 dtk) | bilah hitam atas-bawah bertepi lembut, bisa menunjukkan "lompatan" gambar | Dua bidang hitam di depan kamera (ortografis overlay) dengan tepi gradien 80 px. `y` bergerak ke tengah dengan `easeInQuad`. Ganti state dunia saat tertutup. |
| T10 | **Portal lingkaran** | motion 1x | 0,5-0,6 dtk | adegan B tampak di jendela bulat di dalam A, lalu membesar menutup frame | Shader mask: `step(r, R(t))`, R dari 0,15 ke 1,2 tinggi layar `easeInCubic`. Tepi lingkaran diberi rim biru muda 6 px + glow. |
| T11 | **Occluder wipe** | motion 1x | 4-6 frame | benda depan (pilar, dinding, badan tokoh) melewati lensa | Pan kamera melewati mesh dekat kamera. Ganti shot saat mesh menutup >90% layar. |
| T12 | **Abu-abu + mundur** ("cara salah") | foil 1x | saturasi 0 dalam 1 frame, rewind 0,9 dtk, warna kembali di kata pivot | menandai cara yang gagal, lalu dibatalkan | Scene: `t_anim = tGagal - (t - t0)*1.6` (mundur lebih cepat), ShaderPass saturasi 0 + kontras 1,1 + vinyet terang. Kembali berwarna tepat di `T("Padahal")`. |
| T13 | **Cutaway analogi** | foil 1x | dissolve 0,15 dtk, 2-3 dtk | benda lain yang prinsipnya sama (sayap pesawat) | Set kecil terpisah di scene yang sama (jauh dari origin), kamera teleport + T6. |
| T14 | **Gerak patah-patah** | motion 1x | pose ditahan 0,2-0,3 dtk | memvisualkan "gambar diam beruntun" | Animasi pakai `t_q = floor(t/0.25)*0.25`. Kamera tetap halus. |
| T15 | **Muncul hologram** | 02 1x | 0,4 dtk | alat muncul hijau tembus pandang lalu padat | Material A `MeshBasic #4CFF6A opacity .5 additive` + fresnel → lerp ke material asli, skala 0,9→1 easeOutBack. |
| T16 | **Loop** | 4/6 | 0 | shot akhir sejenis shot pembuka | Pose kamera dan set akhir = shot 1 (tanpa cover). |

Aturan ritme:
- Satu transisi "spesial" (T4, T7-T12) per 6-8 dtk. Sisanya T1/T2.
- Setiap T2/T4/T5/T7 diberi whoosh.
- T8/T9 diberi klik/swish pendek.
- T12 diberi efek "rewind" (sapuan pitch turun).

---

## 5. Katalog efek
| Efek | Kapan | Parameter (diukur/perkiraan) | Durasi / easing | Resep Three.js |
|---|---|---|---|---|
| **Sorotan benda (highlight glow)** | benda/bagian yang sedang disebut | warna neon, overlay opacity 0,45-0,6 + rim terang + bloom. Oranye `#FF7A1A`, magenta `#E040FB`, merah `#FF3B30`, hijau `#4CFF6A`, kuning `#FFE135` | masuk 0,15-0,3 dtk easeOut, tahan 0,5-1,5 dtk, keluar 0,2 dtk. Kadang berdenyut 2 Hz | Kloning mesh (`scale 1.002`), `MeshBasicMaterial({color, transparent:true, opacity, blending:Additive, depthWrite:false})` + `onBeforeCompile` fresnel `pow(1-dot(N,V),2.)`. UnrealBloom (0,8 / 0,5 / 0,7). |
| **Panah 3D tebal** | arah gaya/gerak | merah `#E8102A` (naik/turun), kuning `#FFD21A` (dorong), panjang ±12% tinggi frame, ber-bevel, sedikit glow | pop 0,2 dtk easeOutBack, memantul 2-3 Hz amplitudo 6%, hilang 0,15 dtk | `ExtrudeGeometry` dari Shape panah, bevel 0,02. `MeshStandard` emissive 0,6. Selalu menghadap kamera di sumbu yang benar. |
| **Chevron** | gaya angkat/aliran | 3 chevron hijau `#5BFF5B` atau kuning, berurutan | berjalan 1 siklus/0,6 dtk | 3 instance, `opacity = fract(t*1.6 - i/3)`. |
| **Panah ukur dua ujung** | panjang/jarak | hijau `#6BFF5A`, outline gelap 2 px, glow | tumbuh dari tengah 0,5 dtk easeOut | `Line2` tebal 6 px + 2 kepala panah. Panjang dari 2 titik 3D. |
| **X 3D** | "bukan ini / tandai" | oranye `#FF5A1F` emissive, setinggi 9% frame | pop 0,3 dtk easeOutBack | TextGeometry/extrude dua balok bersilang. |
| **Cincin target** | benda ketemu | hijau `#4CFF6A` + glow, diameter 1,3x benda | muncul 0,2 dtk, berdenyut | `RingGeometry` billboard + additive. |
| **Titik pindai** | otak/mata mencari | 60-120 titik merah `#FF3B3B` 6-10 px, berkedip | kedip 8 Hz acak, menyusut ke 1 titik dalam 1,5 dtk | `Points` + atribut fase. Visibility = `fract(t*8+phase) > .5`. |
| **Garis aliran** | air/udara mengalir | 6-10 pita putih/biru muda, ujung meruncing, opacity 0,6 | geser 1 panjang/0,5 dtk | `TubeGeometry` sepanjang kurva + shader `fract(uv.x*2 - t*2)` alpha. |
| **Awan pikiran** | "otak mengingat" | awan putih kebiruan berfresnel di atas kepala, isi gambar sketsa garis merah/emas | tumbuh 0,3 dtk easeOutBack, sketsa digambar 0,8 dtk | Kumpulan 8-12 bola `MeshPhysical(transmission .3, color #DDEEFF)` + sprite di dalamnya (CanvasTexture yang digambar progresif). |
| **Retak lalu terbuka** | masuk ke dalam benda/tubuh | garis retak hitam menjalar dari titik pukul | menjalar 0,4 dtk, pecah 1 frame, kepingan jatuh 0,3 dtk | CanvasTexture Voronoi di-mask radius `r(t)` sebagai decal. Lalu tukar ke mesh pecahan (`ConvexGeometry` dari titik Voronoi) dengan gravitasi. |
| **Potongan anatomi (cutaway)** | mata, otak, organ | lapisan merah-pink berlapis, tepi potong krem, PBR basah (roughness 0,35, clearcoat 0,6) | push masuk | `LatheGeometry` berlapis + `clippingPlanes`. Gambar dunia di "retina" = RenderTarget yang ditempel ke bidang cekung. |
| **Petir / sinyal saraf** | sinyal listrik | garis ungu-biru `#8A6BFF` bercabang, glow kuat; butir putih berjalan di kabel | petir dibuat ulang tiap 2 frame, butir 1 panjang/0,8 dtk | Polyline acak (seed dari `floor(t*15)`), `Line2` + bloom. Butir dari `CatmullRomCurve3.getPointAt`. |
| **Duplikat "teleport"** | orang muncul-hilang | salinan karakter opacity 0,3-0,4 | tiap 0,3-0,5 dtk | Clone figur + material transparan, posisi lompat. |
| **Air beku** | waktu berhenti | aliran air ditahan | - | Hentikan parameter animasi cairan, kamera tetap bergerak. |
| **POV fisheye** | "kamu" melihat | fov 95-115 + distorsi tong k ±0,15 | - | ShaderPass barrel: `uv = c + d*(1+k*dot(d,d))`. Kaki/tangan sendiri dipasang di depan kamera. |
| **Dutch angle** | kejadian absurd/panik | roll 15-90° | roll berubah 3-10°/dtk | `camera.up` diputar. |
| **DOF makro** | ECU benda kecil | latar blur kuat, fokus tipis | rack 0,3 dtk | BokehPass aperture 0,002-0,004, maxblur 0,015. |
| **Blur gerak berat** | setiap gerak cepat | ketajaman turun 70-99% | - | Sub-frame 12-16 (chair-example) + shutter 1,0. Jangan dikurangi. |
| **Layar abu-abu** | cara salah | saturasi 0, kontras +10%, sudut terang | 1 frame masuk | ShaderPass `mix(vec3(luma), col, sat)`. |
| **Foley visual** | cipratan, serbuk, debu | partikel kecil | 0,3-0,8 dtk | `Points` + gravitasi. |

Efek yang **tidak** dipakai Zack:
- kartu UI, angka hidup, grafik, garis pindai HUD
- label teks yang menempel di objek. Tidak ada satu pun label teks di 6 video; yang menjelaskan adalah warna, panah, dan narasi.
- grain, chromatic aberration, vinyet berat

Kalau kita butuh label, maksimal 1 kata pendek KAPITAL di dekat objek (lihat Tipografi), dan sebaiknya diganti
dengan sorotan warna.

---

## 6. Karakter manusia

### Bagaimana Zack membuatnya (dari crop resolusi penuh)
- **Model:** karakter semi-realistis kelas aset game/sinematik (gaya Character Creator / Daz / MetaHuman yang
  disederhanakan). Proporsi dewasa asli 7-7,5 kepala, tangan beruas lengkap dengan kuku.
- **Kulit:** halus tanpa pori, subsurface scattering hangat. Highlight lebar di dahi dan pipi. Kadang terlihat
  "plastik" atau berupa foto wajah yang ditempel (teman di video kursi: tekstur wajah datar, sengaja/tidak sengaja
  uncanny).
- **Mata:** bola mata dibesarkan ±10-20%, iris jernih, sclera terang, ekspresi melotot saat kaget.
  Alis dan mulut dianimasikan berlebihan.
- **Rambut:** kartu rambut/strand, cokelat atau hitam, sanggul.
- **Pakaian:** kaos dan jeans dengan material kain sungguhan (lipatan, denim). Kaos berlogo merek akun.
- **Video 02 berbeda:** hanya **lengan + tangan bersarung** POV. Lengan oranye-kulit mulus bergaya kartun (Pixar
  ringan), sarung tangan rajut tosca `#3FB7D9` berlogo putih. Paling mudah ditiru, tetap dikenali sebagai "gaya Zack".
- **Animasi:** motion capture/preset (jalan, jatuh, berlutut, mengangkat bahu) + pose kunci untuk adegan ekstrem
  (kepala terjepit). Ada blur gerak di anggota badan.
- **Realisme:** sekitar 6/10. Lebih realistis dari Pixar, jauh di bawah film. Yang membuatnya bekerja adalah kamera
  dan aksi, bukan kualitas wajah. Wajah close-up hanya 10-20% durasi.

### Apa yang bisa dicapai mesin kita (Three.js r170 di reel-explainer)
Kemampuan yang sudah dicek:
- `GLTFLoader` (+ `BufferGeometryUtils`, `SkeletonUtils`) ada di `templates/three/lib/jsm`.
- `render3d.py` melayani file dari folder scene, jadi `.glb` bisa dimuat.
- `AnimationMixer.setTime(t)` deterministik, cocok dengan kontrak `renderFrame(t)`.
- **Tidak ada** DRACOLoader, KTX2Loader, atau meshopt. GLB harus tidak terkompresi.
- Render tidak punya internet, jadi aset diunduh sekali dan disimpan lokal.

| Opsi | Hasil vs Zack | Otomatis? | Biaya / risiko |
|---|---|---|---|
| A. **POV tangan/lengan bersarung prosedural** (kapsul + jari kapsul + sarung rajut berlogo jaditauaku) | 85% mirip video 02. Sangat "Zack" untuk konten cara pakai benda | Ya, penuh | Paling murah dan paling aman. Jari 3 ruas kapsul, ibu jari terpisah, pergelangan manset. Pose jari dari 5-6 pose kunci yang di-lerp. |
| B. **Figur glTF CC0 bertulang + animasi CC0** (mis. Quaternius "Universal Base Characters" + "Universal Animation Library", Kenney "Animated Characters"; semua CC0) | 55-65% mirip. Badan, proporsi, dan gerak meyakinkan di MS/WS, wajah stilisasi tanpa ekspresi detail | Ya, setelah aset diunduh sekali ke `pustaka/aset/karakter/` | Harus dicek: GLB tanpa Draco, skala, nama tulang. Warna baju dan tekstur logo kaos diganti di runtime. Ekspresi wajah terbatas (morph target belum tentu ada), jadi wajah jangan di-ECU lama. |
| C. **Figur mainan prosedural** (kepala bola, badan kapsul) - aturan studio sekarang | 30% mirip. Terbaca "mainan", bukan film | Ya, penuh | Aman sebagai cadangan. Kurang "Zack". |
| D. **Ilustrasi AI + Ken Burns** (mode `image`) | Wajah bisa sangat mirip still Zack, tetapi tidak bergerak. Gaya Zack bergantung pada aksi dan kamera | Tidak. Pemilik harus membuat gambar manual di generator | Bertentangan dengan prinsip produksi otomatis. Hanya untuk cover/thumbnail kalau pemilik mau. |
| E. **Mixamo / MetaHuman / Character Creator** | 75-90% | Tidak. Perlu akun, unduh manual, lisensi tidak boleh didistribusikan ulang, dan MetaHuman terikat Unreal | Tidak disarankan untuk pipeline otomatis. |

**Rekomendasi terbaik (bertingkat):**
1. **Default = Opsi A** untuk semua topik "cara pakai/cara kerja benda di tangan": POV orang pertama, tangan
   bersarung berlogo `jaditauaku`, kamera di posisi mata, lensa fov 45-55 (tanpa fisheye). Ini paling dekat dengan
   referensi dan paling stabil.
2. **Kalau naskah butuh tubuh utuh** (jatuh, tidur, berjalan, reaksi): **Opsi B**.
   - Pemilik atau agen mengunduh SATU paket karakter CC0 + paket animasi CC0 sekali, dalam format `.glb` tanpa kompresi.
   - Simpan di `pustaka/aset/karakter/`, dan tulis lisensinya di `pustaka/aset/karakter/LISENSI.txt`.
   - Sutradara-3d menyalin GLB ke folder `scenes/` episode, lalu memuatnya dengan GLTFLoader.
   - Pakai `SkeletonUtils.clone` untuk dua tokoh dan `mixer.setTime(t)` per frame.
   - Baju dan logo diganti per episode, wajah dibiarkan stilisasi.
   - **Framing aturan:** wajah maksimal MCU 1,5 dtk; aksi lebih banyak di MS/WS, low angle, POV.
3. **Cadangan = Opsi C** kalau aset B belum ada atau gagal dimuat (jangan menunda produksi).
4. **Ekspresi** diganti dengan:
   - "aksi tubuh" (bahu naik, tangan di kepala)
   - efek di atas kepala (awan pikiran, tanda tanya 3D, keringat sprite)
   - kamera dutch + zoom cepat

   Bagian ini yang membuat Zack lucu, dan semuanya bisa dibuat tanpa wajah realistis.

**Batas jujur:**
- Wajah dan ekspresi semi-realistis seperti Zack **tidak bisa** dicapai otomatis dengan Three.js real-time + aset bebas.
- Kulit SSS, rambut strand, kain simulasi, dan cairan realistis hanya bisa dicapai sebagian:
  - kulit: `MeshPhysical` dengan `sheen` + `transmission` kecil
  - rambut: kartu alpha
  - kain: tekstur
- Animasi kontak rumit (kepala masuk lubang kursi, dua orang menggotong benda) butuh pose manual per tulang dan
  waktu produksi besar. Pilih topik yang aksinya sederhana: jatuh, menuang, menekan, memegang, berjalan, berlutut.

### Resep material karakter (Opsi A/B/C)
```js
// kulit stilisasi hangat (lengan, tangan, wajah figur)
new THREE.MeshPhysicalMaterial({ color:'#E7A57E', roughness:.55, sheen:.5, sheenColor:'#FFD2B8',
  clearcoat:.15, clearcoatRoughness:.6 }) // + rim hangat dari key belakang
// sarung tangan rajut (pengganti tosca Zack; pakai warna brand sendiri, mis. kuning #FFD400 atau merah #E63946)
new THREE.MeshPhysicalMaterial({ color:'#E63946', roughness:.9, sheen:.8, sheenColor:'#FF9AA2', normalMap:rajutanV })
// logo jaditauaku putih di punggung tangan / dada kaos: CanvasTexture sebagai decal (DecalGeometry ada di lib)
// denim: color '#3E5C8A' roughness .85 + normalMap twill; kaos katun: '#F2F2EE' roughness .95 sheen .3
```

---

## 7. Material, pencahayaan, palet, latar

### Karakter visual umum
- **High-key, cerah, jenuh.** Rata-rata putih p99 155-238 (jarang clip). Hitam p1 bervariasi 0-60: hitam penuh hanya
  di interior gelap dan anatomi. Dunia cerah mengangkat hitam ke 20-40.
- **Satu warna dominan per video**, hampir monokrom, lalu dipecah oleh warna sorotan neon:
  - kursi: biru-cyan
  - foil: toska
  - mantis: biru langit + merah bata
  - anting: biru malam
  - 02: abu + kayu
- **Langit/latar gradasi studio:** biru jenuh ke putih di dekat cakrawala (glow di belakang subjek, terlihat di foil dan
  mantis). Dunia luar sering berupa void stilisasi: tanah satu material + langit gradasi, bukan lingkungan lengkap.
- **Material PBR** dengan tekstur kuat: karpet bertekstur tinggi (ketajaman 4000-8000 di anting 10-14 dtk), kerikil,
  sisik, serat kayu, kain denim. Detail mikro tekstur adalah kunci "realistis".
- **Cahaya:** satu matahari/key keras dengan bayangan tegas + skylight terang. Bayangan kontak jelas (bayangan
  panjang anting). Interior: lampu neon putih rata (kursi) atau lampu gantung hangat (motion). Malam: key biru
  bulan `#7F8FBF` + fill ungu.
- **Bloom** hanya pada sorotan neon. **DOF** kuat di makro. **Blur gerak** berat. Tanpa grain, tanpa vinyet berat.

### Palet per video (k-means per shot, `palet_per_shot.json`)
| Video | Dunia | Warna dominan |
|---|---|---|
| Kursi | ruang tunggu RS | `#459BBB #176392 #0482BF #062D5C #8EB8CA` + kulit `#AC978A`, sorot oranye/magenta |
| 02 | lantai abu + kayu + dinding toska | `#859490 #828D98 #B19572 #C7A280 #326275` + sarung `#55BDDD`, sedotan merah/hijau/kuning |
| Foil | danau toska | `#5F857D #355751 #39AEC4 #56AEBE #254A4D` + langit `#3AACC1→#A4BFC9` |
| Motion | kota / interior / anatomi | jalan `#2F3538 #436177`, interior `#1F1B18 #574435`, studio `#56CEF2`, anatomi `#904139 #9A6563 #421826`, petir `#8A6BFF` |
| Anting | kamar biru → malam | kamar `#809BB0 #4A5157`, malam `#131E33 #181D2E #0E1930 #2A3045`, kulit `#B79C93` |
| Mantis | void tanah + langit | `#4DB3E8 #35A1E4 #68CAEE` + tanah `#8E6E5E #937958` + belalang `#75883B #BCBF7D` |
| **Sorotan (semua)** | neon | oranye `#FF7A1A`, magenta `#E040FB`, merah `#FF3B30`, hijau `#4CFF6A`, kuning `#FFE135`, panah merah `#E8102A` |

### Resep renderer (salin chair-example lalu ubah)
```js
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.1;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;   // refleksi wajib
// langit gradasi: bola besar BackSide dengan shader mix(#2E9BE0, #DFF3FB, pow(1.-h, 3.))
const sun = new THREE.DirectionalLight('#FFF4E0', 3.2); sun.castShadow = true; sun.shadow.radius = 3; // bayangan tegas
const sky = new THREE.HemisphereLight('#BFE6FF', '#8A7A6A', 1.2);
// post: RenderPass -> Bokeh (makro saja) -> UnrealBloom(0.8, 0.5, 0.7) [hanya neon karena threshold] ->
//       (opsional) saturasi 1.15 -> OutputPass. Grain 0. Vinyet ringan (darkness .6) atau mati.
```
Dunia siap pakai untuk topik kita (ganti per episode):
| Dunia | Latar | Lampu |
|---|---|---|
| Kamar/rumah Indonesia | dinding cat jenuh (hijau mint `#7CC4B0`, biru `#6FA8D8`, kuning `#F2C94C`), lantai keramik 40x40 putih-krem dengan nat | matahari jendela + hemi |
| Dapur/warung | keramik dinding, meja kayu, kompor | key hangat `#FFD9A8` |
| Jalan/teras siang | langit gradasi `#3AA6E8→#E6F6FF`, aspal, trotoar | matahari keras |
| Void studio (penjelasan) | lantai satu warna + langit gradasi cyan `#56CEF2` | key + rim putih |
| Malam | `#131E33` + bulan biru | key `#7F8FBF`, fill `#6A596B` |

---

## 8. Tipografi dan caption (px di 1080x1920)
| Elemen | Nilai Zack (diukur) | Untuk kita |
|---|---|---|
| Font | **Verdana Bold** (huruf lebar, "y" berkaki lurus, "a" dua tingkat) | mesin hanya punya Inter 800. Pendekatan terdekat: Inter 800. Usulan fitur `captionFont: "Verdana"` |
| Ukuran | x-height 40 px, ascender 56 px → **±72-74 px** | `captionSize 70` (Inter lebih tinggi x-height-nya, jadi 70 setara) |
| Warna | putih `#FFFFFF` semua kata, **tanpa** highlight/karaoke, tanpa kata redup | `highlight "#FFFFFF"` (kata aktif tetap putih = tidak terlihat beda), `captionFuture` tidak dipakai |
| Outline | hitam tipis 2-3 px + bayangan keras offset ±3 px ke kanan-bawah | outline bawaan mesin (2 px + bayangan 8 px) sudah dekat |
| Potongan | frasa **2-4 kata**, 1 baris, lebar 290-830 px | `captionMaxWords 4`, `captionMaxChars 22` (kata Indonesia lebih panjang) |
| Posisi | tengah horizontal. Ascender y≈1453-1470, baseline y≈1509-1525, bawah huruf ±1545 (tengah blok ≈ 1495, 78% tinggi) | `captionBottom 380` |
| Ganti | tiap frasa (0,6-1,3 dtk), muncul/hilang tanpa animasi (cut) | default mesin |
| Header, kartu, sumber, stamp, label | **tidak ada** | **Keputusan pemilik:** `source` tampil di **sudut atas** (kiri atas, y≈220 dari atas) di setiap baris berklaim, 22 px putih, `sourceBottom 1660` |
| Teks di dunia | merek di kaos, sarung, alat, pesawat (diegetik) | logo `jaditauaku` di kaos/sarung/benda (CanvasTexture) |
| Watermark | tidak ada | WAJIB `watermark "auto"` (gaya 2) |

Nilai `script.json`:
```json
"layout": "full",
"style": { "bg": "#2E9BE0", "accent": "#FF7A1A", "highlight": "#FFFFFF",
           "captionStyle": "text", "captionSize": 70, "captionMaxWords": 4, "captionMaxChars": 22,
           "captionBottom": 380, "sourceBottom": 1660, "watermark": "auto" }
```
- Jangan pasang `shade` (Zack tidak memakai gradasi gelap).
- Jangan pasang `header`, `cards`, `stamp`, atau `callouts`.
- Pastikan objek penting tidak berada di y 1440-1560.

---

## 9. Audio
| Ukuran | Kursi | 02 | Foil | Motion | Anting | Mantis |
|---|---|---|---|---|---|---|
| Loudness terintegrasi | -12,0 | -28,8 | -10,8 | -10,5 | -10,0 | -11,1 LUFS |
| LRA | 2,1 | 2,2 | 1,5 | 2,6 | 1,7 | 1,6 LU |
| True peak | -0,2 | -7,2 | +0,3 | +0,2 | +1,5 | +0,6 dBTP (sedikit clip, master sangat keras) |
| Hening (<-40 dB, ≥0,12 dtk) | tidak ada | (foley saja) | hanya 0,13 dtk di akhir | 0,3 dtk di akhir | 0,15 dtk di akhir | 0,16 dtk di akhir |
| RMS di celah antarkalimat | -19 s/d -25 | - | -18 s/d -27 | -19 | -20 s/d -25 | -17 s/d -29 dBFS |
| Ekor setelah kata terakhir | 0,67 dtk | - | 0,55 | 0,60 | 0,59 | 0,75 |

Temuan:
- **Narator:** pria, nada median 158-174 Hz dengan rentang lebar p10-p90 ≈100-280 Hz. Intonasinya sangat ekspresif,
  energi tinggi, gaya "pendongeng kocak", bukan guru. Tempo 3,0-3,4 kata/dtk Inggris, jeda nyaris tidak ada.
- **Bed kontinu.** Celah antarkalimat tidak pernah turun di bawah -29 dBFS. Spektrum celah bernada (puncak stabil
  100-135 Hz, 200-260 Hz, 523 Hz, 1 kHz; flatness 0,003-0,06 = tonal, bukan desis). Artinya ada **bed musik/drone
  rendah ±12-15 dB di bawah suara** dari detik 0 sampai akhir. Tidak ada jeda musik dan tidak ada "drop".
  Catatan jujur: pemisahan musik dari foley tidak sempurna. Bisa jadi sebagian adalah ambience bernada.
- **Foley untuk setiap aksi** (paling jelas di 02 yang tanpa suara narator): selotip ditarik, gergaji, sedotan,
  ketukan, bip/ding sintetis bernada (garis horizontal 1-2 kHz di spektrum 02 saat benda menyala). Puncak band rendah
  muncul setiap 0,5-1,5 dtk: impact dan langkah.
- **Whoosh** di setiap whip/zoom (puncak 4-11 kHz 15-35 dB di atas rata-rata lokal). Contoh:
  - motion 0,25 / 6,0 / 19,6
  - anting 15,2 / 33,8
  - mantis 0,15 / 3,45
  - foil 0,35 / 15,35
- **Sorotan warna diberi "bip/shimmer" bernada pendek** (02: 1,2-2,5 dtk; 17,0-19,4).

Untuk kita:
- `music`: file musik bebas royalti ringan dan playful (pizzicato/marimba/synth pluck) atau `"ambient"`, mulai dari
  detik 0 (**berbeda dari gaya 2** yang diam sampai "bongkar"; elemen itu tidak termasuk yang wajib).
  `music_db -20`, `duck_db -5` supaya bed tetap terdengar di celah.
- `sfx_auto: true`, `sfx_db -4`, ditambah `window.SFX` di scene:
  - whoosh setiap whip/zoom-through/tarik mundur (-6 dB)
  - impact setelah "Yuk, kita bongkar" dan di setiap retak/jatuh (-4 dB)
  - pop/ding untuk tiap sorotan warna dan panah (-10 dB)
  - snip/tick untuk aksi tangan
  - rewind (whoosh dibalik) untuk efek abu-abu
- Target master: **-12 LUFS, TP -1 dBTP** (referensi -10 s/d -12). Mesin belum menormalkan loudness, jadi masuk usulan fitur.
- `tail 0.7`.

Suara:
- **ElevenLabs:** `speed 1.12, stability 0.32, similarity_boost 0.8, style 0.55`. Pria, energi tinggi, ekspresif,
  intonasi naik-turun lebar, tersenyum.
- **Gemini (Charon):** "Bacakan seperti pendongeng yang antusias dan sedikit jahil, tempo cepat dan mengalir, hampir
  tanpa jeda antarkalimat, intonasi naik-turun lebar, tekan kata kejutan, nada seperti sedang menahan tawa."
- **Edge:** `id-ID-ArdiNeural`, `+15%`.

---

## 10. Memadukan elemen wajib gaya 2 dengan gaya Zack (ringkas)
| Elemen | Gaya 2 asli | Versi gaya 5 |
|---|---|---|
| Cover 0-1,5 dtk | alas hijau, benda diagonal | freeze frame puncak aksi pembuka (cerah, blur gerak dibekukan) + layout `bongkar`; kicker "KITA BONGKAR", stiker 2 kata |
| Hook | "Coba lihat [benda] ini ... Yuk, kita bongkar." tenang | "Kamu tau ga, kalau kamu [aksi], [akibat aneh]? Yuk, kita bongkar." Cepat, ≤4,5 dtk, gambar sudah beraksi. Impact + whoosh tepat sesudah "bongkar", dan kamera langsung whip ke shot mekanisme |
| Watermark | teks kanan bawah | teks kanan bawah (`auto`) + logo diegetik jaditauaku di kaos/sarung/alat |
| Musik | masuk setelah "bongkar" | bed playful dari detik 0 (bukan elemen wajib, mengikuti Zack) |
| CTA | tanpa CTA lisan | tanpa CTA lisan, loop ke shot pembuka; CTA brand di caption Instagram |

---

## 11. Adaptasi ke akun kita
**Durasi disarankan:**
- 35-45 dtk (cover 1,5 + 33-43 dtk isi). Ini lebih pendek dari batas brand 35-75. Kecepatan inilah yang membuat gaya
  Zack ditonton ulang.
- Jangan melebihi 50 dtk.
- Naskah 85-110 kata, 7-10 kalimat.

**Topik yang cocok:**
- Situasi "kalau kamu ..." dengan benda sehari-hari Indonesia yang punya akibat visual.
- Bongkar mitos yang bisa diperagakan tokoh: cara salah (abu-abu + mundur) lalu cara benar.
- Contoh jenis (wajib cek fakta):
  - membuka botol soda yang dikocok
  - mengeringkan HP basah di beras
  - menyalakan kipas di kamar tertutup
  - tidur dengan rambut basah
  - menuang minyak panas ke air
  - helm yang pernah jatuh
  - galon yang dibalik
  - rice cooker dibuka di tengah masak
  - senter HP untuk mencari benda di bawah kasur (jangan memakai anting/kerikil, itu topik Zack)
- Juga cocok: tubuh dan sains sehari-hari (kenapa kesemutan, cegukan, kenapa mata berkunang-kunang) dengan cutaway
  tubuh.

**Untuk penulis-naskah:**
1. Kalimat pertama sesudah cover: "Kamu tau ga, kalau kamu ..." + akibat yang bisa digambar. Tutup dengan
   "Yuk, kita bongkar." Hook total ≤4,5 dtk.
2. Pakai orang kedua ("kamu") sepanjang video. Tokoh di layar = "kamu".
3. Urutan: cara biasa → gagal → "Padahal," → 2-3 langkah mekanisme (masing-masing satu aksi visual + satu analogi
   benda) → "Tapi kalau ..." (kondisi kedua) → punchline praktis yang lucu.
4. Kalimat 8-16 kata, mengalir dengan "terus", "jadi", "pas", "sampai". Tanpa angka, kecuali 1 angka bersumber.
5. Tanpa sapaan, tanpa CTA lisan, tanpa "guys".
6. Di `script.json`:
   - tiap baris diberi catatan visual `aksi:` (apa yang dilakukan tokoh) dan `sorot:` (benda/warna yang menyala)
     supaya sutradara bisa memetakan ke `T("kata")`
   - satu adegan `three` per lokasi (2-3 lokasi maksimal)

**Untuk sutradara-3d (urut dampak terbesar):**
1. **Salin `chair-example.html` (gaya "lembut")**, ganti tone mapping ke ACES exposure 1,1 dan pasang env PMREM.
   Lampunya matahari keras + hemi terang. Buang toon/outline sepenuhnya.
2. **Kamera "ikut kejadian":**
   - Ganti sudut setiap 1,5-3,5 dtk, dan kamera selalu bergerak (orbit/push/handheld noise).
   - Minimal 1 POV, 2 low angle setinggi lantai, 1 dutch, dan 1 makro DOF per video.
   - Frame 0 setelah cover sudah dalam aksi.
3. **Transisi:**
   - Per video minimal 3 whip pan blur (T2) + 1 zoom-through atau tarik mundur (T4/T5).
   - Ditambah satu transisi spesial: kedip, putar kubus, zoom radial, portal, atau abu-abu-mundur.
   - Dissolve ghost 0,15 dtk untuk lompatan waktu.
4. **Ganti label dan kartu dengan sorotan neon + panah 3D + X/cincin** (resep bagian 5). Setiap kata kunci = satu
   sorotan berwarna. Gunakan warna berbeda per konsep.
5. **Karakter:**
   - Default tangan/lengan POV bersarung berlogo jaditauaku (Opsi A).
   - Tubuh utuh pakai GLB CC0 dari `pustaka/aset/karakter/` (Opsi B), cadangan figur mainan (Opsi C).
   - Wajah maksimal MCU 1,5 dtk.
6. **Dunia cerah dan jenuh:**
   - Satu warna dominan per video, langit/latar gradasi, tekstur permukaan kuat (keramik, kayu, kain, aspal).
   - Bayangan tegas, bloom hanya untuk neon.
7. **Blur gerak:** sub-frame 12-16 pada setiap gerak cepat. Jangan dikurangi demi kecepatan render
   (gunakan `--preview` saat iterasi).
8. **Audio:**
   - `window.SFX` padat: whoosh di setiap transisi, ding di setiap sorotan, impact di jatuh/retak.
   - Musik bed dari detik 0.
   - Master target -12 LUFS.
9. **Penutup:** shot terakhir = sudut/set shot pertama, `tail 0.7`.
10. **Cover:** `window.renderCover()` = shot pertama di puncak aksi (kontras tinggi, objek di tengah-atas, area judul
    di atas tetap bersih).

---

## 12. Yang tidak bisa ditiru persis dan penggantinya
| Ciri Zack | Batas mesin | Pengganti |
|---|---|---|
| Karakter semi-realistis dengan ekspresi wajah | tidak ada aset/rig wajah otomatis | POV tangan, figur CC0 tanpa ekspresi detail, efek di atas kepala, kamera dutch/zoom |
| Rambut strand, kulit SSS, kain simulasi | real-time WebGL | sheen + clearcoat, kartu rambut sederhana, normal map kain |
| Cairan dan cipratan realistis | tidak ada simulasi fluida | mesh cairan stilisasi (tabung/lathe yang dianimasikan) + partikel Points |
| Lingkungan kota/ruangan lengkap | membangun manual mahal | void studio + 3-6 properti kunci + langit gradasi; DOF menyembunyikan latar |
| Font Verdana, outline tipis | `frame.html` memakai Inter 800 + outline tetap | `captionSize 70`, `highlight #FFFFFF`; usulan `captionFont` |
| Master -10 LUFS | mesin belum loudnorm | usulan fitur `loudnorm I=-12:TP=-1` |
| Transisi lintas scene (kubus, dissolve, portal antar file scene) | build.py menyambung scene tanpa transisi | taruh beberapa lokasi dalam SATU file scene, lalu lakukan transisi dengan RenderTarget di dalam scene; usulan fitur transisi xfade di build.py |
| Video tanpa narasi (02) | brand wajib narasi | tidak dipakai |

---

## 13. Larangan (agar tidak menjiplak)
- **Karakter dan identitas:**
  - jangan meniru tokoh Zack (wanita pink bersanggul, pria jaket putih-abu, pria kaos abu "ZACK D FILMS", satpam RS)
  - jangan meniru logo "D"/kamera, tulisan "ZACK D FILMS" atau "ZACK D PIPES", dan sarung tangan tosca berlogo D
  - pakai warna sarung/baju dan logo jaditauaku sendiri
- **Kalimat:**
  - jangan menerjemahkan kalimat asli ("If you dropped an earring...", "Just like an airplane, it creates lift",
    "you should definitely avoid crossing the street", "eating the lizard alive", "It looked ridiculous...")
  - yang ditiru hanya pola "Kalau kamu ..." dan ritmenya
- **Judul:** jangan memakai pola judul Inggris "How X Works" / "How To ..." secara terjemahan langsung untuk topik yang
  sama. Judul kita mengikuti cover gaya 2.
- **Topik/cerita:** jangan membuat ulang:
  - mencari anting dengan senter/kerikil
  - motion blindness / akinetopsia
  - foil surfing
  - belalang sembah memakan kadal
  - pengukur bentuk dari sedotan
  - dua teman terjepit kursi
- **Komposisi khas:** jangan meniru:
  - tengkorak retak memperlihatkan otak dengan sudut sama
  - orang melambai di dalam bola mata
  - sayap pesawat berlivery akun
  - awan pikiran berisi anting

  Efeknya (retak, cutaway, awan pikiran) boleh dipakai dengan benda, warna, dan komposisi sendiri.
- **Klaim:** gaya Zack tanpa sumber layar tidak membebaskan kita dari cek fakta. Setiap mekanisme tetap lewat
  pemeriksa-fakta, dan topik dibuang kalau tidak ada sumber.
- **Konten sadis:** jangan meniru kekerasan grafis (memakan hewan hidup, darah). Akibat dramatis cukup lucu dan aman.
