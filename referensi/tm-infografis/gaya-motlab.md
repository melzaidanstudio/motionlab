# Gaya 30 — Infografis Gerak

Ringkas: Data story di atas lembar desain krem: grid 12 kolom tipis, tanda registrasi "+", tinta hitam hangat, dan SATU warna aksen oranye. Pemerannya angka dan benda data: odometer yang menggulung, koin yang jatuh ke toples, kalender yang melipat, batang dan garis yang tumbuh, ikon yang berubah bentuk. Tiap gerak membawa satu angka yang benar; hierarki huruf (angka raksasa, rumus, kalimat serif, label mono) yang menceritakan datanya. Kamera diam, hanya data yang bergerak.

Cocok untuk: keuangan pribadi (tabungan, pengeluaran, cicilan), laporan dan data bisnis, statistik, perbandingan angka, "kalau dihitung setahun jadi berapa". Tidak cocok: cerita bertokoh, emosi, kuliner, produk yang perlu dilihat bentuknya, topik tanpa angka.

## Palet
- Kertas `#F2EDE3`, kertas dalam `#E7E0D1` (jalur kosong, isi toples).
- Tinta `#16130F` (angka, batang lama, garis), tinta 2 `#5C554A` (kalimat serif, label sumbu), tinta 3 `#A8A091` (placeholder, tanda registrasi).
- Garis grid `rgba(22,19,15,.08)` 2 px; garis zona `rgba(22,19,15,.22)` 2 px; garis kepala tinta 3 px.
- Aksen `#FF4F1F` HANYA untuk data yang sedang dibahas, koin, pertanyaan hook, dan ajakan. Arsir di bawah garis `rgba(255,79,31,.16)`.
- Butir kertas halus α .16. Tidak ada navy, kotak kuning, gradien, atau glow.

## Tipografi
- Angka besar dan rumus: Bricolage Grotesque 800 (prefix "Rp" 500 di 0,42× ukuran angka, warna tinta 2). Angka besar mengecil otomatis supaya muat lebar 936 px.
- Kalimat manusia: Instrument Serif italic 56–64 px.
- Label, sumbu, catatan, kepala: JetBrains Mono 500/700, KAPITAL dengan letter-spacing 2 px; kepala 30 px, sumbu 30 px, label batang 32 px, minimal 28 px.
- Format Indonesia: "Rp3.650.000" (titik ribuan, tanpa spasi); sumbu ringkas "300 rb", "2 jt".

## Gerak & kamera
- Kamera tidak bergerak. Satu-satunya "kamera": denyut skala 2,5 % pada angka besar saat nilai mendarat (sinus 0 → 1 → 0 selama 14 frame).
- Satu nilai berjalan (mis. `hari`) menggerakkan odometer, grafik, toples, dan penggaris sekaligus, sehingga angka di layar selalu sama dengan grafik di frame itu.
- Easing: data mendarat easeOutCubic; perpindahan easeInOutCubic; ikon/angka pop easeOutBack(1,8).
- Odometer: tiap kolom angka menggulung halus; kolom di atas ikut berputar hanya saat ada simpanan (carry, 10 % terakhir); kolom depan baru melebar halus; kolom angka 1 lebih sempit (0,44 em vs 0,6 em); titik ribuan 0,24 em.
- Toples koin: koin jatuh 18 frame dengan percepatan dan berputar, rebah saat masuk mulut toples, menumpuk 3 per baris (baris naik 24 px, selang-seling geser 18 px, miring ±4°), toples sedikit menekan dan muncul garis benturan; label toples menghitung koin.
- Kalender split-flap: separuh atas melipat turun, lalu separuh bawah menutup, dengan bayangan.
- Batang: tumbuh dari dasar, tutup batang 6 px lebih lebar 10 px; batang lain tinta, yang dibahas aksen; placeholder "?" bergaris putus `12 10`. Kejutan: ubah skala dengan label "SKALA DIUBAH", batang lama menyusut jadi garis tipis.
- Garis kumulatif: garis aksen 10 px tergambar, titik ujung r 16 berjalan dengan label ujung, penanda r 14 dengan angka 46 px.
- Ikon bab berubah bentuk (lingkaran → kotak) dengan pop dan putar kecil.
- Transisi panel: GridWipe, 6 jalur vertikal mengikuti grid, terbuka atas → bawah bergiliran (jeda 0,45). Teks masuk dengan MaskLine: baris naik dari balik garis potong (easeOutCubic), keluar ke atas (easeInCubic).

## Tempo & struktur
Durasi 35–60 dtk, ±2,3 kata/dtk, beat 3–4 dtk (45 dtk ≈ 12–13 beat). Satu lembar, satu angka besar yang bertahan sepanjang video; rehook tiap 3–4 dtk = nilai baru.
- 0–2 dtk hook: pertanyaan beraksen ("setahun jadi berapa?") + angka awal + aksi data (koin pertama jatuh) sudah di frame 0.
- Isi: tangga angka (sehari → seminggu → sebulan → setahun), tiap tingkat 1–2 beat. Panel yang berbagi data tetap satu grafik tanpa transisi; GridWipe hanya saat ganti jenis visual (toples → batang → garis → cincin).
- Momen kunci ±2,5 dtk: angka terbesar mendarat, skala diubah, batang lama menyusut. Jeda tenang ±1,5 dtk dengan Callout "CATATAN" untuk batasan hitungan (tanpa bunga, 30 hari).
- Penutup: cincin kemajuan + ajakan beraksen ("Mulai hari ini") + kalimat penutup dari data/brand.json.

## Caption & teks layar
- Zona tetap: kepala (judul seri kiri, pip bab 26 × 10 + "01/06" kanan) y 196 dengan garis y 238; eyebrow (ikon + label mono) y 300; angka besar y 360; dua baris teks y 610–770; zona visual y 800–1390; penggaris hari y 1470.
- Caption transkrip = baris serif di zona teks, baris pertama y ±640: Instrument Serif italic 60 px tinta 2, frasa dari `transcript.json` 3–7 kata (maks ±30 huruf, satu baris). Masuk/keluar dengan MaskLine 0,3 dtk, frasa baru tepat saat kata pertamanya diucapkan. Angka yang sedang dibahas di dalam frasa boleh aksen; sisanya tinta 2.
- Baris kedua y ±720: rumus atau pernyataan kunci dari naskah (Bricolage Grotesque 800 64 px tinta, angka/pertanyaan beraksen), berganti per beat.
- Frasa pertama sudah tampil di frame 0. Label dan angka tidak menumpuk di atas garis/arsir. Sumber: JetBrains Mono 28 px tinta 3 di bawah penggaris (y ±1520).
- Tidak ada wajah. Zona aman: atas 180, bawah 1540, kiri 70, kanan 930 (kolom kanan grid tetap dipakai grafik, teks penting di kiri 930).

## Suara
- Speko gaya **tenang** (jelas seperti pembawa berita ekonomi yang santai, jeda kecil sebelum angka besar); gaya **serius** untuk laporan bisnis formal.
- Musik: elektronik minimal/lo-fi piano 90–100 BPM, ketukan lembut, ±18 dB di bawah suara.
- SFX: tick odometer saat carry (jarak antar tick ≥ 70 ms), denting koin (pop tinggi) tiap koin mendarat, flap kertas untuk kalender, whoosh lembut untuk GridWipe, pop untuk ikon berubah, thud rendah saat skala diubah, riser pendek sebelum angka terbesar.

## Wajib
- Satu warna aksen saja, hanya untuk data yang sedang dibahas.
- Angka besar sama dengan grafik di frame yang sama: semua diturunkan dari satu nilai berjalan.
- Format Indonesia "Rp3.650.000"; sumbu "300 rb", "2 jt"; label nilai saat tumbuh dibulatkan ke langkah wajar (mis. 10.000).
- Teks terpenting di y 300–1520, label minimal 28 px, terbaca di lebar 360 px.
- Kamera diam; transisi panel GridWipe, teks MaskLine.
- Hitungan benar dan jujur: tulis batasannya (dihitung 30 hari, tanpa bunga). Angka yang bukan hitungan sederhana dicek dua sumber.

## Jangan
- Jangan latar navy, kotak kuning, gradien, glow, foto, atau ilustrasi pemandangan.
- Jangan aksen di semua batang atau lebih dari satu warna aksen.
- Jangan menganimasikan angka besar terpisah dari grafik.
- Jangan potong keras, zoom kamera, atau goyang kamera.
- Jangan menjalankan `npm`, `remotion`, atau perintah apa pun dari `asli/`.

## Membangun di motlab
- **2D canvas** dari `templates/template-2d.html` (W 1080, H 1920, POSES 0). Lembar (grid, garis zona, tanda "+", butir) digambar sekali ke kanvas cadangan.
- Port dari `asli/kode/infografis/`:
  - `kit/tokens.ts` → `C`, `W`, `H`, margin `M = 72`, `COLS = 12`, `COL_W = 78`, zona `Z`. `kit/format.ts` → `ribuan`, `rp` (tambah `shortRp`). `kit/motion.ts` → `ramp`, `lerp`, `pulse`, easing.
  - `kit/Stage.tsx` → lembar + kepala + pip bab. `kit/Reveal.tsx` → `MaskLine` (clip persegi setinggi baris, teks digeser 105 %), `GridWipe` (clip gabungan 6 persegi).
  - `kit/Counter.tsx` → odometer: per kolom `clip` selebar kolom, gambar dua angka (dasar dan dasar+1) digeser `−pecahan·1em`; ukuran mengecil supaya muat `maxWidth`.
  - `kit/BarChart.tsx` (batang 190 px, sumbu mono 30 px, placeholder "?" 84 px, catatan skala), `kit/LineChart.tsx` (garis kumulatif + arsir + label ujung), `kit/Callout.tsx`, `kit/ProgressRing.tsx`, `kit/IconMorph.tsx`, `kit/CoinJar.tsx` (koin depan r 56 bertuliskan nilai, koin rebah elips 52 × 15), `kit/CalendarFlip.tsx` (split-flap: setengah atas `scale(1, cos θ)`), `kit/DayRuler.tsx` (penggaris 0–365, tick minggu dan bulan, segitiga penanda).
  - `stories/tabungan.tsx` → pola saja: satu nilai berjalan, jadwal beat, isi eyebrow/rumus per beat.
- Font: `get_font.py get "Bricolage Grotesque" "wght@500;800"`, `get "Instrument Serif" "ital@1"`, `get "JetBrains Mono" "wght@500;700"`; tunggu `'800 200px "Bricolage Grotesque"'`, `'italic 400 60px "Instrument Serif"'`, `'700 30px "JetBrains Mono"'` di `ready`.
- Kinerja (GTX 1650): sangat ringan. Simpan lembar statis dan butir kertas di kanvas cadangan; hitung semua posisi koin dari waktu (bukan simulasi bertahap).

## Contoh frame
- `asli/contoh-1.jpg` — tiru: kepala "TABUNGAN HARIAN" mono dengan pip bab aksen dan "01/06", eyebrow ikon "Rp" + "SEHARI · 1 KOIN", angka raksasa "Rp10.000", baris serif miring "Ditabung tiap hari," lalu baris tebal aksen "setahun jadi berapa?", toples kaca garis tinta berlabel "KOIN 1 × 10rb" dengan satu koin oranye, catatan "1 koin = Rp10.000", penggaris "HARI 1" 0–365, grid kolom tipis dan tanda "+".
