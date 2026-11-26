# Gaya 5 — "Kalau Kamu ..." Film Kejadian Kilat

Ringkas: Video 30–45 detik yang menaruh penonton di tengah satu kejadian kecil ("Kalau kamu ..."), dengan kamera yang ikut jatuh, benda yang menyala neon saat disebut, panah tebal, dan caption putih tebal 2–4 kata. Penjelasan terjadi di dalam gambar (belah, tembus, sorot), bukan di kartu.

Cocok untuk: aksi sehari-hari dengan akibat yang bisa digambar (membuka soda yang dikocok, HP basah di beras, rambut basah lalu tidur, minyak panas kena air, helm pernah jatuh), mitos yang bisa diperagakan (cara salah lalu cara benar), sains tubuh singkat (cegukan, kesemutan, mata berkunang).

## Palet
- Satu warna dominan cerah per video, hampir monokrom, contoh: cyan ruang `#459BBB` `#0482BF`, toska air `#39AEC4` `#355751`, langit `#2E9BE0` → `#DFF3FB`, kamar malam `#131E33`
- Dunia rumah Indonesia: dinding mint `#7CC4B0` / biru `#6FA8D8` / kuning `#F2C94C`, keramik krem `#EFE6D6` dengan nat `#CFC4B0`
- Kulit stilisasi `#E7A57E`; sarung tangan rajut warna utama brand (default merah `#E63946`, sheen `#FF9AA2`)
- Sorotan neon: oranye `#FF7A1A`, magenta `#E040FB`, merah `#FF3B30`, hijau `#4CFF6A`, kuning `#FFE135`
- Panah merah `#E8102A`, panah dorong kuning `#FFD21A`, panah ukur hijau `#6BFF5A`, X oranye `#FF5A1F`
- Caption putih `#FFFFFF` dengan outline `#000000`

## Tipografi
- Caption: Verdana Bold (font sistem Windows), 70–74 px, putih semua kata, outline hitam 3 px (`strokeText` dulu, lalu `fillText`) + bayangan keras offset 3 px kanan-bawah. Huruf kecil seperti ucapan, tanpa karaoke dan tanpa warna kata.
- Sumber klaim: 22 px putih 85%, kiri atas (y ≈ 220), hanya di kalimat yang membuat klaim.
- Label teks di objek tidak dipakai; kalau terpaksa, satu kata KAPITAL 36 px Verdana Bold putih bergaris hitam.
- Kartu judul opsional 0–1,5 dtk: judul 96–110 px tiga baris di atas freeze frame aksi pembuka, kicker pil kecil.
- Nama akun dari data/brand.json kalau diisi: kecil di kanan bawah, dan boleh "diegetik" sebagai logo di punggung sarung tangan, kaos, atau badan alat.

## Gerak & kamera
- Tidak perlu tokoh berbadan utuh. Pakai sudut mata (POV): lengan + tangan bersarung rajut masuk dari tepi bawah layar, melakukan aksi (menuang, menekan, memegang). Tangan digambar sebagai bentuk kapsul bergradien + pola rajut V tipis + highlight sheen di tepi.
- Latar = permukaan dekat yang mengisi layar (meja, lantai, kain, kulit) dengan tekstur kaya dari noise prosedural (titik/serat acak dengan seed tetap), latar jauh diblur kuat (`ctx.filter = 'blur(18px)'`) sebagai bokeh.
- Kedalaman: 3–4 lapisan dengan kecepatan parallax berbeda (depan 1.4×, tengah 1×, belakang 0.5×) + blur berbeda.
- Kamera tak pernah diam: push 3–8% skala/dtk, roll ±3°, goyang handheld (sinus 0,3 Hz, 0,5°). Dutch angle 15–30° untuk momen panik.
- Ganti sudut atau skala tiap 1,5–3,5 dtk; potong di awal frasa caption.
- Transisi (motion blur berat lewat `motionBlur` motion.js, 12–16 sampel):
  - Whip pan 3–5 frame, mendarat easeOutCubic 0,3 dtk.
  - Zoom-through ke dalam benda/tubuh 0,4–0,6 dtk (easeInCubic), cut ke potongan dalam yang terus maju.
  - Tarik mundur cepat 0,45 dtk (easeOutExpo).
  - Zoom radial: garis radial putih dari tengah + kecerahan naik, 2–3 frame.
  - Kedip mata (POV): dua bilah hitam bertepi lembut menutup 2 frame, buka 3 frame.
  - Portal lingkaran: adegan baru di dalam lingkaran yang membesar 0,5 dtk (`ctx.clip` dengan arc).
  - Satu transisi spesial tiap 6–8 dtk, sisanya cut/whip.
- Sorotan neon: bentuk benda diisi warna neon opasitas 0.5 + glow (`shadowBlur 30`, `globalCompositeOperation='lighter'`), masuk 0,2 dtk, tahan 0,5–1,5 dtk, keluar 0,2 dtk.
- Panah 3D tebal palsu: bentuk panah + sisi tebal digeser 8 px lebih gelap (kesan extrude), pop easeOutBack 0,2 dtk, memantul 2–3 Hz.
- Cincin target hijau berdenyut, X oranye pop, chevron berjalan, panah ukur dua ujung yang tumbuh dari tengah.
- "Cara salah": layar jadi abu-abu (`ctx.filter='grayscale(1) contrast(1.1)'`) dalam 1 frame dan animasi diputar mundur 1,6× selama ±0,9 dtk; warna kembali tepat di kata "Padahal".
- Cutaway: retak menjalar 0,4 dtk lalu terbuka ke potongan dalam (lapisan berwarna, tepi potong krem).

## Tempo & struktur
- 35–45 dtk total, 85–110 kata, 7–10 kalimat, hampir tanpa jeda (maks 0,6 dtk diam).
- 0–3 dtk hook: gambar sudah beraksi di frame 0; "Kamu tau ga, kalau kamu [aksi], [akibat aneh]? Yuk, kita bongkar." (≤4,5 dtk).
- Cara naif gagal (abu-abu + mundur) → kata pivot ("Padahal," "Ternyata,") → mekanisme 2–3 langkah, tiap langkah satu sorotan/cutaway, analogi satu benda sebagai cutaway kilat 2–3 dtk → "Tapi kalau ..." kondisi kedua → punchline praktis yang ironis → shot terakhir mirip shot pembuka (loop), ekor 0,7 dtk.
- Tanpa CTA lisan; ajakan di caption posting.

## Caption & teks layar
- Caption di 3/4 bawah: tengah blok y ≈ 1495, rata tengah, 1 baris.
- 2–4 kata per frasa, maks ±22 karakter; ganti per frasa (0,6–1,3 dtk) dengan cut, tanpa animasi masuk.
- Tanpa highlight, tanpa header, tanpa kartu, tanpa angka besar.
- Objek penting tidak boleh berada di y 1440–1560.

## Suara
- Speko gaya **semangat** (pendongeng antusias, sedikit jahil, tempo cepat dan mengalir).
- Bed musik playful sintetis (pluck/marimba pendek berulang) dari detik 0 sampai akhir, ±15 dB di bawah suara, tidak pernah hening.
- SFX padat: `synth whoosh short` di setiap whip/zoom/tarik mundur; `synth thud` sesudah "kita bongkar" dan di setiap jatuh/retak; `synth pop` + nada bip pendek untuk tiap sorotan neon dan panah; `synth tick` untuk aksi tangan; `synth whoosh medium` diputar terbalik untuk efek mundur.
- Master keras sekitar −12 LUFS.

## Wajib
- "Kamu" di kalimat pertama, dan gambar sudah bergerak di frame 0.
- Setiap kalimat punya satu aksi yang bisa digambar.
- Benda yang disebut menyala neon tepat di katanya; objek kunci sudah ada di layar sejak awal kata itu.
- Subjek/permukaan mengisi 80–100% layar; benda besar (bilah, jari) maks ±45% layar, aksi selalu di depan.
- Perbandingan salah vs benar: dua objek saja, merah vs hijau.
- Satu sumber kecil di kiri atas untuk setiap klaim.

## Jangan
- Jangan tokoh berwajah realistis atau set ruangan/kota lengkap yang kosong; pakai POV tangan dan permukaan dekat.
- Jangan kartu UI, grafik, angka hidup, atau HUD.
- Jangan karaoke berwarna atau caption lebih dari 4 kata.
- Jangan grain, vignette berat, atau latar gelap kusam; dunia cerah dan jenuh.
- Jangan memakai topik contoh (anting di karpet, kursi ruang tunggu, foil surfing, belalang sembah, motion blindness) atau logo kreator aslinya.
- Jangan durasi di atas 50 dtk.

## Contoh frame
- `asli/contoh-1.jpg` — satu warna dominan biru jenuh, dutch angle, DOF kuat ke latar, caption Verdana putih bergaris hitam di y ±1500.
- `asli/contoh-2.jpg` — POV tangan bersarung rajut dengan logo di punggung tangan, blur gerak berat saat whip, permukaan dekat bertekstur.
- `asli/contoh-3.jpg` — cutaway bawah air: benda utama tajam, garis aliran putih, latar toska monokrom berbayang.
- `asli/contoh-4.jpg` — POV fisheye: tangan sendiri memegang cangkir, kaki di bawah frame, latar ruangan buram.
- `asli/contoh-5.jpg` — makro permukaan karpet bertekstur tinggi dengan bayangan panjang benda kecil: cara "detail mikro" membuat gambar terasa nyata.
- `asli/contoh-6.jpg` — extreme close-up: duri menancap di sisik, mengisi layar penuh, warna jenuh kontras.
