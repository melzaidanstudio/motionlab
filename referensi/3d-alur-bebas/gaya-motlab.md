# Gaya 15 — 3D Alur Bebas

Ringkas: Visual ala film animasi 3D yang cerah dan detail dari Gaya 5 (sudut mata orang pertama, tangan bersarung, benda menyala neon, panah tebal, kamera cepat dengan blur gerak), tetapi alur ceritanya bebas: penulis memilih alur yang paling cocok untuk topik. Di motlab semua "3D" itu dipalsukan di canvas 2D dengan bayangan berlapis, kedalaman ruang tajam-buram, dan paralaks.

Cocok untuk: aksi sehari-hari yang akibatnya terjadi di dalam benda/tubuh, salah kaprah populer, cara kerja benda, perbandingan A vs B, angka yang sulit dibayangkan, jenis/tanda (warna, tipe), asal-usul singkat. Tidak cocok: cerita bertokoh berwajah close-up lama, data/tabel padat, topik tanpa benda yang bisa diperlihatkan.

## Palet
- Latar cerah jenuh: langit `#2E9BE0` → `#8FD3FF`, studio cyan polos `#56CEF2` untuk cutaway
- Permukaan dekat hangat: kayu talenan `#C98A4B / #E3A867 / #8A5A2E`, ubin krem `#EFE6D8` dengan nat `#D9CDBA`
- Sarung tangan rajut warna brand (bawaan `#E63946`, terang `#FF6B6B`, bayang `#A61E2A`); logo/nama akun dari data/brand.json kalau diisi di punggung sarung tangan
- Sorotan neon (overlay α .45-.6 + glow): oranye `#FF7A1A`, magenta `#E040FB`, merah `#FF3B30`, hijau `#4CFF6A`, kuning `#FFE135`
- Panah: merah `#E8102A` (naik/turun), kuning `#FFD21A` (dorong); chevron hijau `#5BFF5B`; X oranye `#FF5A1F`; cincin target hijau `#4CFF6A`; sinyal saraf ungu `#8A6BFF`
- Teks putih `#FFFFFF` dengan kontur hitam `#000000`

## Tipografi
- Caption: 70 px, `"Verdana"` Bold, huruf biasa (kapital di awal kalimat), putih, kontur hitam tipis 4-5 px (`strokeText` lalu `fillText`) + bayangan lembut 6 px.
- Label teks (jarang, hanya bila perlu): 46-52 px Verdana Bold, kata sehari-hari, menempel ke benda yang benar.
- Sumber: 26 px kecil di kiri atas.
- Tanpa kartu judul/cover diam di awal kecuali diminta.

## Gerak & kamera
Cara memalsukan 3D yang "jelas dan detail" di canvas 2D:
- Subjek mengisi 80-100 % frame; benda besar (bilah, jari) maksimal 35-45 % agar aksi (kabut, robekan, panah) tetap di depan.
- Volume palsu: setiap benda = isi gradien (terang kiri atas → gelap kanan bawah) + pita bayangan lembut + highlight specular tipis + garis bevel terang di tepi + bayangan kontak gelap di permukaan. Tekstur mikro (serat kayu, goresan, rajutan pola V, pori) dari pola kecil berulang α .1-.2.
- Ruang tajam-buram (DOF): latar jauh digambar ke canvas cadangan lalu `ctx.filter = 'blur(10-18px)'`, bokeh lingkaran cahaya; benda fokus tajam; lapisan paling depan juga buram.
- Paralaks antara permukaan dekat, subjek, dan latar jauh; kamera berupa transform (geser, zoom, putar/roll ±3° "handheld" sinus 0,3 Hz). Kamera tidak pernah diam.
- Ganti sudut atau skala tiap 1,5-3,5 dtk; potongan jatuh di awal frasa caption (match on action, pose tidak di-reset).
- Whip pan: geser 1 lebar layar dalam 0,10-0,17 dtk, mendarat easeOutCubic 0,25-0,35 dtk, dengan blur gerak berat (gambar 8-12 sub-frame bertumpuk α rata atau `motionBlur` motlab).
- Transisi spesial (satu per 6-8 dtk): zoom menembus ke dalam benda/tubuh (percepat 0,4-0,6 dtk, ganti ke penampang saat layar penuh tekstur), tarik mundur cepat 0,45 dtk, dissolve singkat 0,15 dtk, zoom radial, portal lingkaran, kedip mata POV, occluder wipe.
- Penampang/cutaway: lapisan dalam dengan variasi ukuran, bentuk, dan tekstur (jangan "balon/telur" seragam).
- Penunjuk muncul tepat di kata kuncinya: sorotan neon pada benda (masuk 0,15-0,3 dtk), panah tebal ber-bevel (pop 0,2 dtk easeOutBack, memantul 2-3 Hz), X (pop 0,3 dtk), cincin target berdenyut, chevron berjalan, panah ukur dua ujung. Digambar paling akhir agar tetap berwarna.
- "Cara salah": layar abu-abu dalam 1 frame (`ctx.filter = 'grayscale(1) contrast(1.1)'`), animasi diputar mundur 0,9 dtk, warna kembali di kata pivot ("Padahal...").
- Partikel foley visual (serbuk, cipratan, debu) 0,3-0,8 dtk dengan gravitasi; kilau bokeh melayang.

## Tempo & struktur
Durasi 35-70 dtk, 80-150 kata, ±2,5 kata/dtk; tidak pernah diam lebih dari 0,6 dtk.
- Pembuka: kalimat pembuka dari data/brand.json ("Kamu tau ga?") lalu hook ≤ 3 dtk (kontradiksi, pertanyaan tajam, atau pemandangan aneh). Gambar sudah beraksi di frame 0.
- Isi: pilih satu alur (atau gabungan) yang paling cocok dengan topik dan catat alasannya: bongkar mitos (mitos → padahal → bukti → kebenaran); masuk ke dalam (luar → tembus → bagian kunci → cara kerja → hasil); kenapa-karena berantai; percobaan (cara naif gagal → lebih baik → solusi); kartu/daftar; perbandingan; cerita kejadian (dulu → masalah → usaha → sekarang); bayangin (angka → analogi sehari-hari → akibat).
- Satu momen kunci ±2,5 dtk dan satu jeda tenang ±1,5-2 dtk di tempat yang paling pas.
- Penutup: kesimpulan, lalu kalimat penutup dari data/brand.json. Shot terakhir boleh mirip shot pembuka (terasa loop).
- Naskah harus nyambung dibaca utuh: kalimat utuh 6-14 kata, satu ide per kalimat, kata sehari-hari, tanpa gaya telegram.

## Caption & teks layar
- Caption putih tebal 2-4 kata, satu baris, pusat y ±1450 px (3/4 bawah layar).
- Tanpa karaoke warna: seluruh frasa putih; yang "menyala" adalah benda di dunia (sorotan neon), bukan kata.
- Potongan shot jatuh di awal frasa caption.
- Sumber kecil di kiri atas (y ±260). Nama akun dari data/brand.json kalau diisi: kecil di kanan bawah + di punggung sarung tangan.
- Zona aman: atas 180, bawah 1540, kiri 70, kanan 930.

## Suara
- Speko: gaya **semangat** (antusias tapi jelas) untuk bongkar mitos, percobaan, dan perbandingan; gaya **tenang** untuk alur cerita kejadian.
- Audio padat dan tidak pernah hening: bed musik sintetis rendah sejak 0 dtk (pulsa bass + pad, ±13 dB di bawah suara), foley tiap aksi (tick untuk ketukan/potongan, pop untuk muncul, thud untuk benturan, shutter untuk klik), whoosh short/medium di setiap whip pan dan gerak kamera cepat, riser sebelum momen kunci. Sampai ±25 SFX, keras merata (target sekitar -14 LUFS).

## Wajib
- Kamera selalu bergerak; ganti sudut/skala tiap 1,5-3,5 dtk.
- POV tangan bersarung rajut warna brand sebagai "pemeran" default; tubuh utuh hanya bila naskah butuh, wajah jangan close-up lama.
- Latar = permukaan dekat bertekstur + latar jauh buram, bukan ruangan kosong.
- Benda kunci sudah di frame sejak awal kata kuncinya; penunjuk muncul tepat di kata itu.
- Perbandingan salah vs benar: dua objek saja, merah vs hijau, sisi benar tetap realistis.
- Semua klaim bersumber.

## Jangan
- Jangan properti seperti mainan atau tanah liat (tanpa tekstur, tanpa bayangan kontak).
- Jangan tangan kulit polos (terlihat seperti tanah liat); pakai sarung tangan rajut.
- Jangan kartu, tabel, atau panel diagram di layar kosong; penjelasan terjadi di dalam dunia.
- Jangan meniru topik, kalimat, tokoh, atau logo kanal asal gaya visual ini.
- Jangan mengulang alur yang sama di dua video berturut-turut.

## Contoh frame
- `asli/contoh-1.jpg` — tiru: POV dua tangan bersarung rajut merah (logo nama akun di punggung) memotong bawang di talenan kayu, bilah pisau mengilap mengisi diagonal frame, ubin krem buram di belakang, bokeh kilau dan percikan, caption putih tebal berkontur di 3/4 bawah, nama akun kecil kanan bawah.
- Untuk sorotan neon, panah, dan suasana latar, lihat juga frame Gaya 5 di `referensi/zackdfilms/asli/contoh-*.jpg` (mis. `contoh-3.jpg`: kamera bawah air miring, blur gerak, caption putih berkontur).
