# Gaya 2 — Bongkar Benda di Meja Kerja

Ringkas: Satu benda sehari-hari tergeletak di atas cutting mat hijau, digambar seperti ilustrasi teknis bergaris tinta, lalu "dibongkar" bab demi bab dengan HUD ala alat ukur, label pil, dan panel skema. Narasi tenang seperti guru sabar, diakhiri rangkuman tiga kata kunci yang berputar kembali ke bingkai pembuka.

Cocok untuk: mekanisme benda genggam (stapler, gembok, resleting, jepit jemuran, korek gas, pemotong kuku, pulpen cetek), fisika sederhana (tuas, gesek, tekanan), meluruskan salah kaprah tentang alat rumah tangga.

## Palet
- `#4E9A6E` / `#60A57B` hijau cutting mat; garis grid putih `#FFFFFF` opasitas 0.5–0.7
- `#C99A6B` meja kayu di tepi; `#F2F1EC` kertas/putih tulang
- `#FBFDFA` panel skema dan pil label
- Warna benda: satu warna dominan cerah (mis. oranye `#F4845F`) + logam abu terang `#E6E9EC`
- `#1B1B1B` garis tinta (outline 3–4 px), bayangan lembut `rgba(0,0,0,0.25)`
- `#FFD84A` stabilo/kata aktif/panah/bagian yang disorot
- `#E5484D` merah untuk kesalahan (baut longgar, celah), titik label merah
- `#2E9D5B` hijau panah "benar" di panel skema
- `#5A5C56` teks HUD abu gelap

## Tipografi
- Caption: sans sistem tebal (Segoe UI/Arial 700), 46–50 px, putih, kata aktif `#FFD84A`, kata yang belum diucapkan putih 45%. Bayangan halus, tanpa outline tebal.
- Judul gagasan kiri atas: 52–58 px weight 800, hitam, kata kunci diberi stabilo kuning (kotak `#FFD84A` miring sedikit di belakang kata). Sering berupa pertanyaan.
- HUD: monospace (Consolas/Courier New) 24–26 px, kapital, letter-spacing 4 px, abu `#3A3A3A`: "BAB 1 · TUAS". Angka hidup kanan atas 54–60 px tebal + satuan mono 22 px.
- Label pil: 30–34 px weight 700 di pil putih radius penuh, titik warna 10 px di kiri.
- Ukuran/dimensi: 28 px "gaya · 66 mm" dengan garis putus-putus.
- Stiker puncak: 80–100 px kapital tebal, kuning dengan outline hitam 6 px, miring −10°.
- Kartu judul pembuka: 96–110 px, 3 baris, kata kunci di kotak kuning bergaris hitam.

## Gerak & kamera
- Seluruh dunia digambar 2D dengan "perspektif top-down miring": mat dan kertas sebagai poligon miring (transform skew/rotate ±25°), grid digambar dengan garis yang sedikit mengecil ke atas.
- Benda tersusun dari lapisan bentuk (bilah, gagang, baut, ring) dengan fill rata + outline tinta + satu tingkat bayangan (cel shading: sisi gelap 15% lebih tua). Bayangan jatuh di mat sebagai salinan bentuk yang digeser 20–30 px, blur 8 px.
- Kamera = scale + translate + rotate kanvas pelan (zoom 1.0 → 1.6 dalam 8–12 dtk, rotasi ±3°). Hampir tanpa potongan: ±5 perpindahan per 90 dtk, pakai pan cepat 0,5 dtk ease-in-out.
- Exploded view: tiap bagian bergeser keluar dari pusatnya dengan spring, berhenti 1–2 dtk berlabel, lalu menyatu lagi.
- Bagian yang dibahas berubah warna sementara (lerp ke kuning muda) atau diberi cincin merah berdenyut.
- Tampak samping tidak dengan memutar kamera, tapi lewat panel skema putih (kartu 900×260 px) yang slide masuk dari bawah dan menggambar diagram garis secara bertahap (stroke-dash).
- Angka HUD dihitung naik/turun mengikuti gerak benda (sudut buka, mm, kali lipat).
- Penutup: kamera kembali persis ke bingkai pembuka (loop).

## Tempo & struktur
- 60–85 dtk. 0–1,5 dtk kartu judul diam (kicker merah "KITA BONGKAR", judul 3 baris, panah "rahasianya di sini →", stiker 2 kata).
- 1,5–3 dtk hook visual: kontradiksi yang terlihat ("masih tajam, tapi kertasnya cuma terlipat").
- 3–15 dtk: balik asumsi + "Lalu di mana? Kita bongkar." Musik masuk tepat setelah kalimat ini.
- Bab 1 dasar (bagian-bagian), Bab 2 prinsip fisika + koreksi salah kaprah, Bab 3 rahasia sebenarnya + apa yang terjadi kalau rusak, Bonus (varian benda), Rangkuman 3 kunci.
- Satu scene motlab per bab, 9–20 dtk tiap bab; tiap 4–6 dtk ada perubahan (label, zoom, panel).

## Caption & teks layar
- Caption di bawah (y ≈ 1640–1720), di atas gradasi gelap bawah (shade 0 → 70% hitam di 35% bawah layar).
- Maks 6 kata / ±38 karakter per baris, maks 2 baris.
- Kata aktif kuning `#FFD84A`, kata yang akan datang diredupkan.
- HUD tipis di atas (y 60–140): bar progres bersegmen per bab, label bab kiri, angka hidup kanan.
- Judul gagasan di bawah HUD (y ≈ 180).
- Nama akun dari data/brand.json kalau diisi, kecil di kanan bawah (y ≈ 1850).

## Suara
- Speko gaya **tenang** (guru sabar, pelan, banyak jeda: 0,35 dtk normal, 0,55 dtk setelah pertanyaan).
- Musik: pad/piano hangat tanpa drum, frekuensi tinggi diredam, sekitar 13 dB di bawah suara; diam selama hook, masuk setelah "kita bongkar", ekor 2 dtk sesudah kata terakhir.
- SFX sintetis pelan (±20–25 per video): `synth thud` di awal tiap bab, `synth whoosh medium` di exploded view dan pan, `synth pop` saat label/panel muncul, `synth shutter` untuk bunyi "potong/putus", `synth tick` saat angka HUD berganti, nada ding lembut di frasa rangkuman.

## Wajib
- Satu benda, satu meja, satu sudut dasar; kedalaman dari bayangan dan skala, bukan rotasi 3D.
- HUD bab + angka hidup selalu ada sesudah kartu judul.
- Setiap konsep punya visual bukti (label ukuran, panel skema, panah gaya).
- Kalimat pendek 3–10 kata, satu ide per kalimat, angka dengan satuan.
- Rangkuman 3 kunci lalu kembali ke bingkai pembuka.

## Jangan
- Jangan CTA lisan atau jualan di video; ajakan cukup di caption posting.
- Jangan narasi heboh atau teriak.
- Jangan ganti latar per bab; mat hijau tetap.
- Jangan memakai topik gunting atau kalimat rangkuman video contoh.
- Jangan memasang logo/watermark merek lain; hanya nama akun dari data/brand.json.

## Contoh frame
- `asli/contoh-1.jpg` — HUD bab kiri atas + angka besar kanan atas, label pil "· teks", garis ukuran putus-putus, panah kuning gaya, caption dengan kata kuning.
- `asli/contoh-2.jpg` — lembar kontak awal: kartu judul dengan stiker, exploded view bagian, sorotan warna bagian, panel skema slide dari bawah, stiker "Putus!".
- `asli/contoh-3.jpg` — lembar kontak akhir: titik kuning yang berjalan di sepanjang bilah, angka mm yang berubah, panel bonus di atas, rangkuman dan zoom-out.
- `asli/contoh-4.jpg` — bingkai loop penutup: benda kecil di tengah mat, meja kayu di tepi.
- `asli/contoh-5.jpg` — close-up dengan cincin merah dan label "Baut longgar": cara menandai bagian bermasalah.
