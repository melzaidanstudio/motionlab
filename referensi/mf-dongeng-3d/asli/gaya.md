# Gaya referensi: mf-dongeng-3d ("Dongeng Sejarah 3D", Gaya 14)
Dibuat studio 8 Nov 2026 atas permintaan pemilik ("gaya 8 kalau dibuat seperti cerita/dongeng"). Turunan dari
`referensi/mf-sejarah-3d/gaya.md` (Gaya 8, resep kelas Motion Format, PAKAI PRIBADI, jangan dibagikan/diunggah).
**Semua aturan visual, kamera, cahaya, bahan, jebakan teknis, dan larangan Gaya 8 tetap berlaku.** File ini hanya
menulis yang BERBEDA: cara bertutur dan lapisan dongeng.

Template: `pustaka/mf/dongeng-3d.html` (+ `pustaka/mf/_inti/`). Isinya template Gaya 8 + bagian `[0b] BAB DONGENG`
dan `[10b] LAPIS DONGENG`. Contoh: `pustaka/mf/contoh/dongeng-3d.jpg` (kiri bab masa lampau, kanan bab masa kini).

Rasa gaya: orang tua bercerita sebelum tidur, tapi semua isinya fakta. Penonton diajak MENGIKUTI KEJADIAN dari awal
sampai akhir, bukan diberi penjelasan. Masa lampau tampil seperti halaman buku tua (sepia, serat kertas, pinggir
gelap), dan begitu cerita sampai ke masa kini warnanya pulih penuh.

> **Keputusan pemilik 8 Nov 2026: TANPA tulisan hook dan TANPA kartu bab di video.** Hook studio (`pustaka/hook/`)
> tidak dipasang dan kartu bab (`#tBab`) tidak ditampilkan (`BAB_KARTU=false` di template). Bab tetap ada di NASKAH
> (penanda waktu diucapkan) dan di VISUAL (sepia lampau ↔ warna penuh kini, dip gelap ganti bab, kamera beda per bab).
> Subtitle MF dan label 3D tetap. Frame pertama langsung gambar (tanpa fade dari hitam). Cover = latar bersih
> `render3d --cover` + judul dari tim-sosmed (`cover.py`), bukan still hook. Bagian di bawah yang menyebut hook/kartu bab
> hanya berlaku bila pesanan secara eksplisit memintanya.

## Cocok / tidak cocok
- **Cocok:** asal-usul benda/tempat dengan urutan waktu jelas dan ada "belokan" cerita: kapal pinisi, Borobudur,
  rel kereta Belanda, Monas, mercusuar, kincir/subak, jembatan tua, gedung tua, benda sehari-hari yang punya sejarah
  panjang (kalau objeknya bisa dibangun 3D). Paling kuat: ada masalah → usaha → akibat yang terasa sampai sekarang.
- **Cocok juga (mode cerita rakyat, otomatis):** legenda yang terikat tempat/benda nyata: Tangkuban Perahu,
  Danau Toba, batu Malin Kundang (Pantai Air Manis), Candi Sewu/Roro Jonggrang, Danau Kelimutu, dll.
- **Tidak cocok:** topik tanpa urutan waktu (tips, "kenapa X begini" yang jawabannya sains murni), biografi tokoh
  (butuh wajah), konsep abstrak.

## Cara bertutur (INTI gaya ini)
1. **Pembuka** = `brand.json.kalimat_pembuka` lalu langsung masuk dongeng:
   "Kamu tau ga? Dulu sekali, tahun tujuh ratus delapan puluhan, di sebuah bukit di Jawa Tengah…"
   Hook di layar tetap pertanyaan/janji cerita ("Kisah batu yang nggak pernah dilem").
2. **Tiga atau empat BAB**, urut waktu. Setiap bab dibuka penanda waktu yang diucapkan: "Dulu sekali…",
   "Seratus tahun kemudian…", "Lalu suatu hari…", "Sampai akhirnya, tahun…", "Dan sekarang…".
   | Bab | Isi | Masa |
   |---|---|---|
   | I | dunia awal: siapa, di mana, mulai membangun/berlayar | lampau |
   | II | masalah/rintangan (ditinggal, rusak, bencana, perang) | lampau |
   | III | usaha/penemuan/pemugaran (sinar-x Gaya 8 dipakai di sini) | lampau atau kini |
   | IV | akhir cerita: apa yang tersisa sampai hari ini (twist boleh) | kini |
3. **Kalimat bercerita, bukan menjelaskan.** Kata kerja kejadian (mengangkut, tertimbun, ditemukan, dibongkar),
   suasana yang FAKTUAL (ribuan orang, abu gunung, hutan menutupi), jeda dramatis sebelum belokan. Hindari pola
   "Kenapa…? Karena…" lebih dari sekali.
4. **Penutup** gaya akhir dongeng, satu kalimat yang mengikat masa lalu dan sekarang:
   "…dan batu-batu yang dulu diangkut dari sungai itu, sampai hari ini masih saling mengunci."
   Ajakan follow TIDAK diucapkan kecuali pesanan meminta; tim sosmed menaruhnya di caption.
5. **Larangan isi mode sejarah (aturan studio "klaim harus bersumber"; untuk legenda lihat MODE CERITA RAKYAT):** tidak ada tokoh karangan, nama karangan, dialog
   karangan, atau perasaan tokoh yang dikarang ("raja sedih"). Legenda/cerita rakyat boleh HANYA bila diucapkan
   sebagai legenda ("Menurut cerita rakyat…") dan ada sumber yang mencatat legenda itu; jangan dicampur dengan fakta.
   Tahun yang tidak pasti diucapkan "sekitar"/"abad ke-…".
6. 110–140 kata, 45–60 dtk. Kalimat pendek. Angka diucapkan sebagai kata di TTS.

## MODE CERITA RAKYAT (otomatis, keputusan pemilik 8 Nov 2026)
**Pemicu:** tema/topik pesanan menyebut legenda, cerita rakyat, mitos asal-usul, dongeng daerah, atau nama legenda
(Sangkuriang, Malin Kundang, Roro Jonggrang, Danau Toba, Timun Mas, dll.). Tidak perlu tombol: pencari-ide menulis
`mode: cerita-rakyat` di 01_riset.md, dan semua agent berikutnya memakai aturan di bawah. Topik sejarah biasa = mode sejarah (aturan di atas).

**Alur wajib: LEGENDA → FAKTA.**
| Bab | Isi | Masa |
|---|---|---|
| I–II (atau I–III) | legendanya, dibuka "Konon…" / "Menurut cerita rakyat [daerah]…" | lampau (sepia, buku dongeng) |
| terakhir | "Dan sekarang…" / "Tapi ternyata…": fakta asli tempat/benda itu (geologi, sejarah, arkeologi) | kini (warna penuh) |
Sinar-x Gaya 8 dipakai di bab fakta (mis. kawah di dalam gunung, lapisan batu, struktur candi).

**Aturan isi khusus:**
- Tokoh, kejadian ajaib, dan dialog yang MEMANG ADA di cerita rakyat boleh diceritakan, karena itu isi legendanya.
  Tetap tidak boleh menambah tokoh/adegan/dialog baru di luar versi yang tercatat.
- Pilih SATU versi cerita dan sebut daerahnya bila versinya banyak. Sumber versi: Kemdikbud/Badan Bahasa,
  buku/situs pemda/museum, ensiklopedia. Cek fakta memverifikasi bahwa versi itu memang tercatat.
- Kalimat legenda selalu berbingkai "konon/menurut cerita" (cukup di awal bab dan saat berpindah adegan legenda);
  JANGAN menyatakan legenda sebagai fakta. Bab fakta wajib bersumber ilmiah/resmi seperti biasa.
- Hormati legenda: jangan mengejek ("bohong", "ngarang"). Pakai "Faktanya…", "Para ahli menjelaskan…".
- Legenda yang terkait agama/ritual yang masih dijalankan: hati-hati, tanpa sosok suci, nada netral.

**Visual khusus:**
- Pemeran utama = TEMPAT/BENDA (gunung, danau, batu, candi, perahu terbalik), dibangun 3D skala nyata.
- Tokoh legenda hanya SILUET kecil/jauh atau bayangan (tanpa wajah, sesuai Gaya 8). Kejadian ajaib boleh
  digambarkan dengan cahaya/kabut/partikel (perahu terbalik jadi gunung = morph pelan di sepia).
- Pergantian legenda → fakta = dip gelap + warna pulih penuh; kamera berubah dari "dongeng" (rendah, hangat)
  ke "dokumenter" (crane, sinar-x, label ilmiah).

**Penutup:** satu kalimat yang menyatukan keduanya, mis. "Legendanya hidup di cerita, tapi gunungnya terbentuk dari api di
perut bumi." Tanpa ajakan follow lisan kecuali pesanan minta.

## Lapis dongeng di template (bagian [0b] dan [10b])
- `BAB = [{t, no, jd, sb, masa}]`: `t` dari `kt('kata pertama bab')`, `no` 'BAB I'…, `jd` judul bab (tahun atau
  2–3 kata, ≤ 14 huruf per baris), `sb` anak judul miring ≤ 28 huruf, `masa` `'lampau'`|`'kini'`.
- Kartu bab (Cormorant Garamond: nomor berjarak lebar + garis ornamen + judul 112 px + anak judul miring) tampil
  ±2,6 dtk di atas, menggantikan judul tahun besar Gaya 8 (`#tJudul` dibiarkan tersembunyi). Jangan muncul bersamaan
  dengan hook studio: bab I masuk SETELAH hook keluar.
- Masa lampau: shader akhir `sepia` (warna buku tua) + `#kertas` (serat kertas, multiply) + `#tepi` (pinggir halaman
  gelap). Pergantian masa memudar 0,8 dtk. Pergantian bab = dip gelap singkat (seperti membalik halaman). Jangan kilat putih.
- Aksen sinar-x tetap dingin (`#9FE8FF`) supaya menonjol di atas sepia.
- Set palet & font objek mengikuti Gaya 8 (A–D); font kartu bab tetap Cormorant Garamond supaya "rasa buku" konsisten.

## Kamera per bab
Satu adegan panjang. Setiap bab punya gerak kamera BERBEDA yang dimulai tepat saat dip gelap: bab I crane reveal,
bab II time-lapse/orbit (matahari bergeser, kabut/abu menebal), bab III dolly masuk + sinar-x, bab IV crane mundur
cahaya emas. Waktu di dunia boleh "melompat" saat dip gelap (objek setengah jadi → jadi, bersih → tertimbun).

## Suara
- Narator: `gemini_style` di gaya.json (pendongeng hangat, pelan). Edge `-6%`.
- Musik ambient pelan (mesin belum bisa file musik; kalau pemilik memberi file, pakai itu).
- SFX maksimal 5: satu "halaman berganti" (whoosh tipis -18 dB) per pergantian bab, satu ding saat sinar-x.
  Hook memakai `sfx:'hemat'` bila tersedia, atau kurangi manual sampai total ≤ 5.

## QC khusus Gaya 14
- Terasa seperti cerita? Ada penanda waktu di tiap bab, urutan waktu tidak loncat mundur, ada belokan.
- Tidak ada tokoh/dialog karangan; legenda diberi label legenda.
- Kartu bab terbaca, tidak bertabrakan dengan hook, subtitle, atau label.
- Bab masa lampau sepia, bab masa kini berwarna penuh; transisi tanpa kilat putih.
