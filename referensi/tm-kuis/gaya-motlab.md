# Gaya 44 — Kuis Interaktif

Ringkas: Acara kuis TV yang cerah, digambar seluruhnya dengan kode: panggung biru dengan dinding LED melengkung dari ratusan titik cahaya, lampu sorot yang menyapu, lantai mengilap bercincin, dan penonton siluet yang bersorak. Di atas panggung: kartu soal krem berbingkai bohlam yang berputar masuk, empat ubin jawaban A-D, stopwatch bundar yang terkuras hijau → kuning → merah, dan host maskot "Kiko" (bulat oranye, antena tanda tanya, memegang mikrofon) yang berpikir, cemas, menunjuk, dan bersorak. Jawaban benar menyala emas dengan sinar berputar dan semburan konfeti. Semua benda bergaris tebal dengan bayangan "cetak" keras ke bawah, terasa seperti papan fisik.

Cocok untuk: tebak-tebakan pengetahuan umum, kuis pelajaran (IPA, geografi, bahasa), "kamu tim mana", kuis produk/brand, mitos atau fakta dengan pilihan ganda. Tidak cocok: jawaban yang bisa diperdebatkan atau berubah (rekor, status hukum, "tertinggi" yang beda definisi), cerita, tutorial.

## Palet
- Panggung (gradasi radial): atas `#0B1150`, tengah `#1A2BB0`, pendar `#3D5BFF`; lantai `#0A0E3A`, cincin lantai `#5B7CFF`
- Kartu soal `#FFFBF0`, tepi `#E9DFC6`, tinta / garis luar semua benda `#1B1446` (6-7 px), tinta lembut `#5A5486`
- Ubin `#22207A`, tepi `#4A47D6`, teks putih, lencana huruf kuning `#FFD23F`; ubin salah diredupkan `brightness(.68) saturate(.25)` (bukan transparan), warna redup `#3A3A66`
- **Emas** `#FFC21A` / `#FFE58A` / `#E08A00`: HANYA jawaban benar, bintang skor, semburan
- Timer: hijau `#29D98B` (< 50 %), kuning `#FFB020` (< 80 %), merah `#FF5A6E` (sisanya)
- LED dinding & bohlam: cyan `#38E1FF`, magenta `#FF4FD8`, kuning `#FFD23F`; papan nama acara magenta bercahaya
- Host: badan `#FF7A2E`, perut `#FFC89A`, bayangan `#D9531A`, dasi kupu-kupu `#E8318A`, sarung tangan `#FFFFFF`, sepatu `#2A2A6E`

## Tipografi
- **Lilita One**: soal (66 px, maks 2 baris ±45 huruf), huruf A-D (58 px di lencana bulat), angka timer (110 px), judul, papan nama acara (80 px), huruf jawaban besar (112 px).
- **Fredoka** 500-700: teks jawaban (54 px, otomatis 46 px bila > 11 huruf, maks ±12 huruf), label kecil, pita fakta (44 px), balon host (maks ±14 huruf), caption.
- Lencana "SOAL 1" magenta 40 px menempel di tepi atas kartu; skor "SOAL 1/3" 44 px + tiga bintang di pil gelap `rgba(5,7,31,.55)`.
- Semua kotak: radius besar (kartu 46, ubin 36, pil 999), garis `#1B1446` 6-7 px, bayangan keras `0 12-16px 0 #1B1446` + bayangan lembut `0 30px 60px rgba(0,0,30,.55)`.

## Gerak & kamera
- Kamera hanya skala 1,00-1,07 dan geser < 30 px, berpusat (540, 960), selalu ber-easing. Saat timer berjalan kamera mendorong 3,5 %; saat jawaban benar hentak kecil ke arah ubin lalu kembali. Tidak ada orbit, tidak ada potong keras.
- Transisi = benda fisik berputar: kartu soal `rotateX` masuk dari bawah (20 frame, easeOutBack 1,3) dan keluar ke atas (10 frame, easeInCubic); ubin `rotateY` bergiliran tiap 4 frame. Antar soal tidak pernah layar kosong lebih dari 6 frame.
- Timer: cincin tebal terkuras searah jarum jam, 30 garis tik di luar padam satu per satu, angka berdenyut tiap ganti detik, tombol stopwatch ikut ditekan, bergetar ±3 px di sepertiga terakhir.
- Dinding LED: grid 22×26 titik di permukaan silinder (kolom melebar di tepi, baris melengkung). Mood: `idle` gelombang diagonal pelan, `tense` denyut tiap detik makin merah, `correct` cincin emas memancar dari ubin benar, `party` kejar-kejaran warna di kartu akhir.
- Benar: ubin jadi emas, 18 sinar berputar di belakangnya, semburan konfeti, lencana huruf besar, pita fakta di bawah kartu, bohlam kartu emas, penonton mengangkat tangan. Bohlam kartu merah berkedip di detik terakhir.
- Host: tubuh bulat setinggi 400 satuan di podium bundar, lengan dua ruas (sudut mutlak bahu/siku). Pose berpindah halus 8 frame: `wave`, `present` (tunjuk kartu), `think` (tangan di dagu, mata ke atas, kaki mengetuk), `nervous` (alis cemas, keringat), `pointDown` (tunjuk ubin benar), `cheer` (dua tangan naik, lompat), `wow`, `idle`. Hidup otomatis: napas, kedip ±2,5 dtk, antena bergoyang, lampu antena menyala saat senang.

## Tempo & struktur
Durasi 35-55 dtk, 3-4 soal, ±11-14 beat; tiap soal = 3 beat:
- Beat 1 (0-3 dtk) hook: frame 0 kartu tantangan sudah berputar masuk ("4 soal, 3 detik. Bisa jawab semua?"), host melambai, LED berkejaran, caption tampil.
- Per soal: **soal** (3-4 dtk: kartu + ubin masuk, host `present`, narasi membaca soal) → **timer** (3 dtk: host `think` lalu `nervous` di detik terakhir; narasi menghitung "Tiga… dua… satu…" sesuai angka) → **jawaban** (3-4 dtk: ubin benar emas, host `pointDown` lalu `cheer`, narasi menyebut jawaban + satu fakta pendek di pita).
- Penutup (4-5 dtk): kartu "Berapa skor kamu?", ringkasan jawaban, panel "Tulis di komentar!" dengan titik mengetik dan panah memantul, LED `party`, host `pointRight` lalu `cheer`.
- Tiap 1-3 dtk selalu ada kejadian baru (putar, tik, denyut, semburan).

## Caption & teks layar
- Tata letak MotionLab (y): papan nama acara 150-230 (dekoratif), skor 290, kartu soal x 60 y 370 960×310, host kiri (kaki di y 1000, skala .9), balon host di (372, 720), timer pusat (830, 860) r 112, ubin x 60 y 1030 468×166 jarak 24/20 (selesai y ±1382), **caption 1410-1510**, penonton siluet di bawah 1540 (dekoratif).
- Caption dari `transcript.json`: pil `#22207A` garis `#1B1446` 6 px + bayangan keras `0 8px 0 #1B1446`, radius 999, padding 16/34 px, pusat x 540 y 1460. Fredoka 700 46-50 px putih, maks ±26 huruf satu baris. Kata yang sedang diucapkan kuning `#FFD23F` (bukan emas, emas milik jawaban benar). Masuk pop 0,15 dtk. Sembunyikan di jeda > 0,6 dtk.
- Caption tidak boleh menutupi ubin atau pita fakta; balon host tidak menutupi pita fakta (balon pikiran (372, 720), balon sorak sedikit lebih rendah).
- Kartu dan ubin boleh selebar x 60-1020 (bidangnya, bukan teksnya), tetapi teks jawaban di ubin kanan harus selesai sebelum x ±940 (maks ±11 huruf pada 50 px) dan angka timer (pusat x 830) tetap terbaca walau tombol aplikasi menutupi tepi kanan. Caption, balon, dan pita fakta tetap di x 70-920.

## Suara
- Speko gaya **semangat** (pembawa acara kuis yang bersemangat, jelas, tidak berteriak); kuis untuk anak kecil boleh **ceria**.
- Musik: synth game-show riang di soal dan penutup, turun jadi denyut tegang + tik-tok jam saat timer, ±14 dB di bawah suara. SFX: whoosh putar kartu, klik bergiliran ubin, tik tiap detik, bel/buzzer waktu habis, ding + fanfar pendek jawaban benar, letupan konfeti, sorak penonton, pop balon host.

## Wajib
- Jawaban tidak bisa diperdebatkan; angka spesifik dicek dua sumber (ikuti cek fakta studio). Posisi jawaban benar diacak antar soal.
- Emas hanya untuk jawaban benar, bintang skor, dan semburan.
- Host selalu beraksi sesuai fase. Tangan kiri (sisi kiri layar) SELALU memegang mikrofon: gagang digambar dulu, sarung tangan sesudahnya. Hitung tiap still: 2 lengan, 2 sarung tangan, 2 kaki, 1 mikrofon.
- Teks jawaban muat di ubin; soal muat 2 baris di kartu.
- Narasi menghitung mundur pas dengan angka timer, dan menyebut jawaban tepat saat ubin menyala.

## Jangan
- Jangan ubin salah dibuat transparan (sinar di belakang tembus berantakan).
- Jangan emas untuk dekorasi biasa; jangan latar panggung diganti warna terang.
- Jangan potong keras atau layar kosong antar soal.
- Jangan mikrofon menembus podium atau menutupi mata host.
- Jangan soal dengan jawaban yang bergantung waktu atau tafsir.

## Membangun di motlab
- **2D canvas** (`template-2d.html`), tanpa three.js. Putaran kartu/ubin dipalsukan dengan skala (`scaleY = cos(rotX)` untuk kartu, `scaleX = cos(rotY)` untuk ubin) + sedikit gelap di sisi yang menjauh; ganti isi saat ubin tepat menyamping.
- Port dari `asli/kode/kuis/kit/`:
  - `tokens.ts` (palet `C`, `SHOW`, `LAYOUT` → ganti dengan tata letak di atas), `quiz.ts` (`Question`, `BEAT`, `questionState`; waktu fase diambil dari `window.WAKTU`, bukan frame tetap).
  - `QuizShow.tsx` → sutradara: daftar kunci pose host per fase (`present` 4 frame sebelum soal, `think` saat timer mulai, `nervous` 2 dtk kemudian, `pointDown` saat dibuka, `cheer` 14 frame sesudahnya), mood panggung, kamera.
  - `Stage.tsx` → gradasi panggung, dinding LED (grid titik, warna dari fungsi pola per mood), 3 lampu sorot (trapesium putih α .15 + glow), lantai bercincin, `Crowd` (siluet kepala + lengan terangkat saat sorak).
  - `Host.tsx` → maskot + tabel pose `P` + `poseAt` (salin angka sudut apa adanya). `QuestionCard.tsx` + `Bulbs` (bingkai bohlam: chase/merah/emas), `AnswerTile.tsx` + `tileBox`, `TimerRing.tsx`, `Reveal.tsx` (`RaysBehind`, `Burst`, `AnswerBadge`, `NoteRibbon`), `ScoreBar.tsx` + `ShowSign`, `Bubble.tsx` (balon kata/pikiran), `EndCard.tsx` (`EndCard`, `Recap`, `CommentCTA`).
- Font: unduh Lilita One (`wght@400`) dan Fredoka (`wght@500..700`) dengan `C:/Users/Zai/MotionLab/.claude/skills/motlab/scripts/get_font.py` ke `C:/Users/Zai/MotionLab/assets/fonts/`; tunggu `'400 66px "Lilita One"'` dan `'700 48px "Fredoka"'` di `ready`.
- Performa: 572 titik LED digambar dengan `arc` biasa tiap frame tidak masalah; glow LED/lampu sorot pakai satu lapisan blur di canvas cadangan setengah resolusi, bukan `shadowBlur` per titik. Konfeti maks ±60 partikel ber-seed.

## Contoh frame
- `asli/contoh-1.jpg` — tiru: panggung biru tua dengan dinding titik LED dan lampu sorot di atas, papan nama magenta "KUIS KILAT" berbingkai bohlam, pil "SOAL 1/3" + tiga bintang, kartu krem berbingkai bohlam dengan lencana "SOAL 1" dan soal tebal "Planet terbesar di tata surya kita?", host oranye memegang mikrofon di podium biru sambil berpikir dengan balon "Hmm…", stopwatch hijau angka 3 di kanan, empat ubin biru A Saturnus / B Jupiter / C Neptunus / D Bumi dengan lencana kuning, lantai bercincin dan siluet penonton di bawah.
