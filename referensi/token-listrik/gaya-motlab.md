# Gaya 6 — Bongkar Terang Bergaris Tinta

Ringkas: Benda sehari-hari digambar seperti ilustrasi bergaris tinta coklat di atas latar cyan cerah, tutupnya dibuat tembus pandang, lalu proses abstrak di dalamnya diwujudkan jadi metafora besar (gembok, kunci, paket, daftar centang). Layar kecil di benda menjadi punchline: statusnya berganti tepat di kata kunci.

Cocok untuk: benda yang "tahu" sesuatu tanpa koneksi yang terlihat (kartu e-money, gembok koper angka, barcode kasir, OTP, remote inframerah, timbangan digital, ATM membaca kartu, kunci mobil remote); konsep abstrak (enkripsi, verifikasi, sensor) yang butuh metafora fisik.

## Palet
- Latar radial cyan: tengah `#76D3EB` / `#61CEE8`, tepi `#36B7E6`
- Garis tinta `#2E211C` (coklat tua, bukan hitam), tebal 3 px; garis halus 2 px
- Badan benda abu muda `#C8C7C4` / `#BFC7C9`, sisi gelap `#A9A8A5`; keypad `#54575A`
- PCB hijau `#26603D`, jalur emas `#C9A14A`; kabel tembaga `#B97A5E`
- Metafora: pink `#E8457A`, hijau neon `#5BE38A`, kuning `#F2C230`, paket coklat `#C68A4E`, abu terbuka `#9A9A9A`
- LCD `#C9D3A6` dengan teks segmen `#2E3A2A`; LED hijau `#3DDC6A`, merah `#E5484D`
- Centang hijau `#22B573`, X/coret merah `#E5484D`; pil gelap `#22262A`
- Kulit jari: bayangan `#C58E72`, tengah `#DFAC8F`, terang `#F1CAB1`, kuku `#F3D6C6`, garis `#3A2A24`, kerut `#8E5E4C`
- Dinding WS krem `#C9C2B3`

## Tipografi
- Caption: sans membulat tebal (Segoe UI Black / Arial Rounded MT Bold kalau ada, cadangan Arial 900), 52–56 px, putih, outline gelap tipis 3 px + bayangan lembut; kata aktif sedikit lebih tebal/terang, frasa tampil utuh.
- Label pil: pil putih radius penuh, titik 10 px hijau/kuning di kiri, teks 26–28 px 700 `#1A1A1A`, padding 8×16, huruf kecil ("• kunci").
- Pil status: `#22262A` 90%, teks putih 30 px 800 KAPITAL tracking 0,5 px, kiri atas (x 45, y 190), mis. "GERAK LAMBAT".
- LCD: huruf gaya 7-segmen (digambar dari ruas-ruas persegi), tinggi ±6% lebar LCD, KAPITAL ("BENAR", "GAGAL").
- Sablon di benda: blok-blok teks palsu abu bergaris, barcode, nama akun dari data/brand.json kalau diisi.
- Ikon bulat: d 105 px, isi putih, garis tinta 3 px, ikon abu `#3A3F44`.

## Gerak & kamera
- Gaya ini paling cocok untuk 2D canvas: semua bentuk = path berisi warna rata + 2–3 tingkat bayangan (cel shading: sisi terang, tengah, gelap) + garis tinta coklat. Tanpa gradien realistis, tanpa bloom (kecuali halo LED).
- Benda digambar 3/4 depan dengan perspektif ringan hampir isometrik (sisi kanan dan atas terlihat sebagai paralelogram lebih gelap). Detail padat: sekrup segel di sudut, terminal sekrup berderet, barcode, komponen kecil di PCB, kabel melengkung (bezier).
- Tutup tembus pandang: tutup digambar opasitas 0.25 dengan garis tinta tetap penuh; PCB terlihat di belakangnya. Transisi tutup solid → tembus 0,3 dtk.
- Dua skala satu benda sebagai panggung (±85% durasi): luar (benda utuh) dan dalam (makro PCB). Hanya sekali keluar ke dunia luas (WS) untuk kesimpulan.
- Kamera: diam atau orbit pelan (kesan putar ±10° lewat sedikit menggeser sisi samping), dolly-out 1,0 dtk easeOutCubic, truck lateral menyusuri PCB 0,6–1,0 dtk easeInOutSine antar metafora.
- Transisi utama: dissolve pendek 3–6 frame (0,1–0,2 dtk) di hampir semua pergantian; masuk ke dalam = push-in 0,4 dtk + dissolve 5 frame ke makro.
- Status LCD/LED berganti dalam 1 frame (cut di dalam shot) tepat di kata kunci.
- Metafora: kunci masuk + putar 0,3 dtk; shackle gembok naik 0,4 dtk easeOutBack lalu warnanya berubah ke abu; centang/X pop 0→1,1→1 dalam 0,2 dtk easeOutBack.
- Ikon dicoret: muncul pop satu per satu di tiap frasa, garis coret merah 6 px digambar 0,15 dtk (dash offset).
- Jalur titik data: titik d 14 px `#7FD0E0` bergaris tinta, jarak 22 px, berjalan sepanjang kurva 1 dtk dari sumber ke tujuan.
- Jari (kalau ada): hanya telunjuk + ujung ibu jari + buku jari mengepal, masuk dari tepi kanan diagonal 20–25°, mengisi 55–65% lebar. Ruas meruncing (2,3 : 1,4 : 1), kuku, 2–3 garis kerut di sendi, tiga nada kulit. Tekan: turun 4 frame easeInQuad, tahan 2–3 frame (tombol turun, LCD berubah, klik), angkat 4–5 frame easeOutCubic; pindah tombol lewat busur. Bayangan elips lembut di bawah ujung jari yang menggelap saat mendekat.
- Figur orang di WS: datar tanpa wajah, kepala bulat, ±25% tinggi layar, bergaris tinta.

## Tempo & struktur
- 40–52 dtk, 115–145 kata, rapat ±4 kata/dtk, jeda 0,1–0,35 dtk; shot 3–4 dtk.
- 0–3 dtk hook aksi: "Kamu tau ga? [bunyi]-[bunyi], [aksi]. [Bunyi], [hasil]." (jari mengetik, LCD berubah).
- Daftar "padahal" (3–4 butir, tiap butir satu ikon dicoret) → "Kok dia tau ...? Yuk, kita bongkar. Rahasianya di ..." → tesis terbalik "Itu bukan ..., itu [metafora]." → isi metafora (2–3 kalimat) → proses "Begitu kamu ..., terus ngecek: ...? Lolos." → dua uji gagal ("Ditolak." lalu "Ditolak juga.") → twist peran penonton + loop ke shot pembuka.
- Tanpa CTA lisan.

## Caption & teks layar
- Caption bawah-tengah, pusat y ≈ 1300 (68% tinggi), maks 2 baris, maks 5 kata / ±28 karakter.
- Tanpa header, tanpa kartu, tanpa gradasi gelap di bawah (latar terang).
- Ikon dicoret ditaruh di sisi benda, di luar zona caption (y 1240–1360).
- Label pil hanya saat bagiannya diucapkan.
- Nama akun dari data/brand.json kalau diisi: kanan bawah, dan sebagai sablon kecil di badan benda.

## Suara
- Speko gaya **ceria** (cepat, riang, jeda sangat pendek, onomatope diucapkan sebagai kalimat sendiri: "Tit.").
- Musik latar ringan ber-groove dari pluck sintetis berulang, ±9 dB di bawah suara, mulai detik 0, tanpa jeda.
- SFX: `synth tick` di setiap frame kontak jari; nada "tiit" sinus ±2,1 kHz 0,3 dtk saat LCD berubah (sintesis sendiri, atau `synth pop` bernada tinggi); `synth pop` untuk ikon/centang/X; `synth whoosh short` pelan di dissolve masuk/keluar PCB; `synth thud` sesudah "kita bongkar".
- Loudness ±−14 LUFS.

## Wajib
- Garis tinta coklat tua di semua bentuk, latar cyan cerah.
- Satu benda dua skala (luar/dalam) sebagai panggung utama.
- Metafora fisik besar berwarna kontras untuk setiap konsep abstrak.
- Layar/indikator benda yang berganti status di kata kunci.
- Setiap shot punya ≥3 skala detail (benda, komponen, sekrup/sablon).
- Penutup kembali ke shot pembuka (loop).

## Jangan
- Jangan dicampur dengan dunia gelap bercahaya emas (itu Gaya 4).
- Jangan garis hitam murni atau warna rata tanpa bayangan.
- Jangan tampilkan telapak tangan utuh atau pose menggenggam lima jari.
- Jangan bloom/glow berlebihan selain LED.
- Jangan meniru topik token listrik dengan metafora gembok-paket-cap waktu yang sama, desain meteran persis, atau merek fiktif di video contoh.
- Jangan angka tanpa sumber yang bisa dibuka.

## Contoh frame
- `asli/contoh-1.jpg` — benda tembus pandang dengan PCB hijau, HP masuk dari kiri, latar cyan radial, caption putih membulat di bawah tengah.
- `asli/contoh-2.jpg` — lembar kontak: jari mengetik, ikon bulat dicoret pop satu per satu, makro PCB dengan gembok pink dan kunci hijau, pil "GERAK LAMBAT", LCD "BENAR/TERPAKAI/GAGAL", WS figur datar, loop.
- `asli/contoh-3.jpg` — close-up kepadatan detail: LCD segmen, LED hijau, keypad, sekrup segel, barcode, sablon abu, tutup bening bergaris tinta.
