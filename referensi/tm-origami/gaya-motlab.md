# Gaya 33 — Origami

Ringkas: Dunia yang benar-benar terlipat dari kertas dalam 3D sungguhan. Tiap benda adalah LEMBAR tipis: muka berwarna (kami), punggung putih yang terlihat di lipatan, tepi tebal krem, serat halus, dan bekas lipatan samar. Benda bisa melipat dan membuka di depan kamera (sudut engsel dianimasikan): pesawat terbentuk dari lembar datar, rumah berdiri dari jaring kertas yang rebah. Hangat, manis, seperti diorama meja studio dekat jendela.

Cocok untuk: cerita hangat tanpa konflik berat, dongeng singkat, brand yang ramah (kafe, mainan, pendidikan anak), "perjalanan" sebuah benda (pesawat, perahu, surat), pesan moral, ucapan. Tidak cocok: data/angka padat, horor, produk nyata yang harus tampil persis, demo aplikasi.

## Palet
- Kami (pekat-lembut, bukan pastel): vermilion `#E0503A`, coral `#EC7A5C`, mustard `#E8B23A`, kuning matahari `#F2C94C`, daun `#6FA75A`, lumut `#4F8A4B`, rumput `#A9C97F`, teal `#2F8F8A`, sungai `#3F86C6`, indigo `#34508F`, plum `#8A4F86`, pink `#E98AA0`, kulit `#F0C49B`, kraft `#B98A5A`, tinta `#2B2A33`.
- Punggung putih `#F8F5EE`, tepi kertas `#ECE4D3`, krem `#F6F1E6`, putih kami `#F7F4EC`.
- Langit = pita kertas bertumpuk `#93C3E0` → `#A5CDE5` → `#B8D8EA` → `#CBE2EE` → `#DCEAEE` → `#EBEEE6` → `#F4ECDC`; latar render `#D9E9F1` (siang) / `#F3DCC4` (sore).
- Satu warna pekat untuk benda/tokoh utama (contoh: pesawat vermilion) supaya mata langsung menemukannya; sisanya lebih tenang.

## Tipografi
- Satu keluarga: **Zen Maru Gothic** (500, 700, 900) — bulat, tenang, seperti tulisan di label kertas.
- Caption: 700, 56-64 px, tinta `#2B2A33`, jarak huruf 2 % ukuran, di atas pita kertas krem `#FBF7EE`.
- Judul pembuka (opsional, hanya bila diucapkan): 700, 88-96 px di pita yang sama, lebih lebar.
- Teks layar minimal 50 px.

## Gerak & kamera
- Kamera 3D berkunci (posisi, target, fov) dengan easeInOutCubic antar kunci; satu gerak kamera menerus per beat, tidak diam.
- Tokoh 1,4 satuan tinggi perlu jarak kamera ±2,8 pada fov 44 (lebar terlihat = 2·d·tan(fov/2)·0,5625). Close-up tangan/lipatan: fov 42-44, jarak 1,6-1,9.
- Benda kecil terbang (pesawat 0,48 satuan): kamera DEKAT di belakang-samping, offset ±[0,7; 0,4; 1,3], fov 50, menunduk ±20° ke target di depan-bawah benda; kamera mengikuti posisi benda 1-3 frame sebelumnya (lag) supaya lembut. Terbangkan rendah di atas atap, langit hanya pita tipis di atas.
- Loop kecil (jari-jari ±0,75) di atas landmark, kamera samping-atas ±2 satuan, target = campuran pusat loop dan benda 0,6 → 0,9 saat keluar.
- Aksi lempar dilihat dari SAMPING tegak lurus arah lempar, ruang ancang-ancang di belakang tokoh; ayunan lepas cepat 9 frame (`twist` -0,5 → +0,38, `lean` -0,16 → +0,24).
- Lipat/buka: engsel berputar di garis lipat, 0,6-1,5 dtk per lipatan, easeInOutCubic; lembar yang melipat ke bawah diangkat dulu (±0,2) supaya tidak tembus.
- Rumah "berdiri" dari jaring datar saat dilewati kamera (dinding berengsel 0 → 90°, atap menyusul ±6 frame).
- Benda terbang meninggalkan `Trail`: 16 serpih kertas putih 0,045 × 0,02, tiap 2,2 frame, mengecil.
- Transisi khas `PaperSweep`: lembar krem `#F4ECDC` miring -14° menyapu kanan → kiri 18 frame (0,6 dtk), sudut depan terlipat putih, bayangan -40 px; pindah kamera tepat di tengah (layar tertutup penuh). Maks satu per 8-10 dtk.
- Seluruh layar diberi `PaperGrain` (serat multiply α .22 + vignette hangat α .22 di tepi).

## Tempo & struktur
- 35-60 dtk, ±12-14 beat 3-4 dtk. Satu kampung kertas dipakai ulang: meja/kotak masu (dekat), atap dan pasar (tengah), sungai dan bukit (jauh). Variasi dari sudut kamera, aksi, dan benda yang terlipat, bukan dunia baru.
- Hook ≤ 2 dtk: frame 0 sudah ada lipatan yang bergerak (lembar merah melipat sudutnya sendiri, tangan menekan), caption sudah tampil.
- Alur: buat/mulai (melipat) → hasil (senyum) → aksi besar (lempar/berangkat) → perjalanan 3-5 beat (kampung, pasar, sungai, loop) → belokan → pulang/kembali → penutup hangat. Shot akhir boleh menggemakan shot pembuka (terasa loop).
- Satu momen kunci ±2,5 dtk (lepas lempar atau loop) dan satu jeda tenang ±1,5 dtk (tokoh tersenyum mata terpejam).

## Caption & teks layar
- Caption dari `transcript.json`: frasa 2-5 kata, satu baris, maks ±38 huruf, di **pita kertas krem** (padding 0,32/0,75 × ukuran, ujung kiri-kanan bertakik 3 %, garis lipat tengah tipis `rgba(90,70,50,.13)` + kilau putih, serat multiply α .6, bayangan 0 10 px 22 px `rgba(60,45,30,.22)`).
- Pita pertama membuka seperti lembar dilipat-buka: rotateX 70° → 0, skala 0,6 → 1, 14 frame easeOutBack. Ganti frasa = pita melipat setengah (8 frame) lalu membuka dengan teks baru. Frame 0: pita sudah terbuka penuh.
- Posisi: pusat y 330-420, di atas kepala tokoh (bagian bawah frame biasanya berisi tangan, kotak, dan benda yang dilipat). Bingkai shot supaya puncak kepala di bawah y ±520; kalau tokoh jauh/kecil, caption tetap di atas.
- Zona aman studio: atas 180, bawah 1540, kiri 70, kanan 930. Pita tidak pernah menutupi wajah.
- Nama akun dari data/brand.json kalau diisi: pita kecil 36 px di kanan bawah (y ±1500) atau ditulis di sisi kotak masu.

## Suara
- Speko: gaya **ceria** lembut (hangat, tersenyum, tidak heboh) untuk brand dan cerita anak; **tenang** untuk dongeng/pesan moral.
- Musik: akustik ringan (kalimba, ukulele, glockenspiel, pizzicato), ±18 dB di bawah suara, naik sedikit di momen terbang.
- SFX kertas (±10-15): lipat/tekan (crease "krsk"), lembar berdiri "pap", desir kertas lembut di tiap `PaperSweep`, whoosh tipis saat lempar, kepak sayap bangau kertas, gemericik kecil sungai. Tidak ada efek keras.

## Wajib
- Tiap shot terbaca sebagai KERTAS: punggung putih, tepi tebal, dan garis lipat terlihat. Kalau still bisa disangka low-poly, tambah lembar yang punggung putihnya terlihat.
- Frame 0 sudah ada lipatan bergerak; bukan judul diam.
- Tokoh selalu beraksi dan memandang benda penting (`lookAtHead`, pitch kepala dibatasi); ekspresi sesuai (serius/lidah keluar saat melipat, gembira saat berhasil).
- Tangan benar-benar memegang: benda di titik tangan IK (jangkauan 0,55 dari bahu di y 0,86; benda jangan terlalu jauh). Dua lengan, dua kaki, satu kepala tiap shot.
- Kaki di lantai; lipatan tidak tembus lantai/kotak; engsel lipat 180° diletakkan di permukaan atas (`T/2`) supaya tidak z-fighting.
- Benda kecil terbang berwarna pekat, meninggalkan jejak, dikejar kamera dekat sambil terbang rendah: frame vertikal terisi kampung, bukan langit kosong.
- Latar juga kertas: bukit = `PaperHill` berlapis 3 cincin bertepi putih, gunung = `Mountain` lembar terlipat, langit = pita bertumpuk.

## Jangan
- Jangan balok padat bersisi datar pastel (itu gaya low-poly); jangan kerucut berlipit simetris untuk gunung.
- Jangan gradasi langit halus; jangan kolase datar 2D.
- Jangan kepala kotak + rambut hitam (berat); pakai balon kertas segi sepuluh, rambut coklat hangat, poni setinggi dahi, wajah tiga panel.
- Jangan benda dipegang lewat di depan wajah dari sudut kamera; jangan meja/kotak lebih tinggi dari pinggul (0,38) yang menutupi badan.
- Jangan shot terbang kosong (benda titik kecil di langit).
- Jangan tangan "melayang" karena target di luar jangkauan.

## Membangun di motlab
- **three.js** lewat `templates/template-three.html` (kosongkan `MODEL`, buang kotak placeholder dan lantai bawaan, bangun dunia dengan kode; ganti lampu bawaan dengan rig di bawah). Caption, pita, `PaperSweep`, dan `PaperGrain` digambar di canvas 2D `#c` sesudah salinan WebGL.
- Port dari `asli/kode/origami/`: `kit/paper.ts` — `drawFibres`, `drawCrease`, `fibreTexture` (canvas 512 jadi `CanvasTexture` map + bump), palet `KAMI`, `kamiMat` (MeshStandardMaterial roughness 0,92, `glow` emissive kecil ±0,1), `paper()` (array material muka/punggung/tepi), `slabGeometry` (poligon diekstrusi tebal 0,012; grup 0 muka, 1 punggung, 2 tepi), `pleatGeometry`, `prismGeometry`, `creasedTexture`.
- `kit/fold.tsx` → fungsi `hinge(p, d, angle)` = Group di p, quaternion sumbu d, Group balik -p; `Slab`, `PleatShell`. `kit/plane.tsx` → `PaperPlane` dengan `fold {corner, half, wing}` (engsel bersarang).
- `kit/child.tsx` → `PaperChild` (kaki/lengan prisma, rok 8 lipit, kepala `facetLathe` 10 segi, wajah `ThreePanel`, rambut tutup kraft dengan dalam putih), `solveArm` IK, `lookAtHead`; ukuran `CHILD` (kaki 0,42, badan 0,48, bahu y 0,86 x ±0,17, lengan 0,28 + 0,27, kepala 0,36). Wajah (mata dua kilau, alis, pipi pink, ekspresi focus/joy/wow/happy/blink/calm) digambar di canvas kecil jadi tekstur.
- `kit/village.tsx` → `House`, `Tree`, `FanTree`, `Stall`, `PaperRiver`, `PaperBoat`, `Crane`, `MasuBox`, `Ground`, `Patch`, `TentHill`, `PaperHill`, `Mountain`, `SkyBackdrop`, `Cloud`, `PaperSun`, `faceYaw`. `kit/flight.ts` → `makeFlight` (jalur + bank). `kit/light.tsx` → `DAYLIGHT`/`GOLDEN` dan rig (matahari + hemisphere + rim `#FFF6E8` 0,6 + isi dingin `#DCE8FF` 0,35, ACES, exposure 1). `kit/motion.ts` → `keys`, `keysV`, `ramp`, `sway`. `kit/overlay.tsx` → port `PaperLabel`, `PaperSweep`, `PaperGrain` ke canvas 2D. `stories/pesawat.tsx` = contoh tabel beat dan kamera (baca saja).
- Semua dari `t`: `f = t*30`, tidak ada `Clock`/`Math.random`; ganti `random(seed)` dengan PRNG berseed.
- Font: `python "C:/Users/Zai/MotionLab/.claude/skills/motlab/scripts/get_font.py" get "Zen Maru Gothic" "wght@500;700;900"` ke `<video>/assets/fonts`, tunggu `document.fonts.load('700 60px "Zen Maru Gothic"')` di `window.ready`.
- Performa (GTX 1650): satu DirectionalLight pemberi bayangan, shadow map 1024 (bukan 2048), PCFSoft, frustum bayangan ±3-5 mengikuti target kamera; lampu lain tanpa bayangan. Kampung ±30-60 benda, lembar sederhana (poligon < 12 titik), tekstur serat satu dan dipakai bersama; cache material dan geometri; bangunan di luar frame disembunyikan. `setPixelRatio(1)`, `SUB` 1 (blur gerak hanya di shot terbang bila perlu, `SUB` 4).

## Contoh frame
- `asli/contoh-1.jpg` — tiru: anak kertas berbaju mustard dengan rambut kraft coklat dan jambul terlipat, wajah tiga panel (mata kecil berkilau, pipi pink) menunduk melipat lembar vermilion di atas kotak masu teal; pohon kerucut hijau di kiri, bukit kertas berlapis bertepi putih dan gunung teal terlipat di belakang, langit pita biru pucat; pita label krem "Pesawat Kertas" di y ±330 di atas kepala.
