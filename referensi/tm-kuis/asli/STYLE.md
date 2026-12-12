# Gaya: Kuis Interaktif (`kuis`)

## 1. Ciri gaya

Acara kuis TV yang cerah, digambar seluruhnya dengan kode: panggung biru dengan dinding LED melengkung dari ratusan
titik cahaya, lampu sorot lembut yang menyapu, lantai mengilap bercincin, dan penonton siluet yang bersorak.
Di atas panggung: kartu soal krem berbingkai bohlam yang berputar masuk, empat ubin jawaban A-D, stopwatch bundar yang
terkuras, dan host maskot "Kiko" (bulat oranye, antena tanda tanya) yang bereaksi tiap detik. Bedanya dari gaya lain:
ini format interaktif (penonton menebak lalu menulis skor di komentar), bukan cerita; ritmenya dikunci jadwal soal
(masuk, 3 detik berpikir, jawaban dibuka) sehingga tiap 1-3 detik selalu ada kejadian baru.

## 2. Palet dan tipografi

| Peran | Hex | Aturan |
|---|---|---|
| Panggung atas / tengah / pendar | `#0B1150` `#1A2BB0` `#3D5BFF` | latar radial, jangan diganti warna terang |
| Kartu / tepi kartu / tinta | `#FFFBF0` `#E9DFC6` `#1B1446` | semua teks gelap di kartu |
| Ubin / tepi ubin / lencana huruf | `#22207A` `#4A47D6` `#FFD23F` | ubin sebelum dibuka |
| Emas benar | `#FFC21A` `#FFE58A` `#E08A00` | HANYA untuk jawaban benar, bintang skor, semburan |
| Hijau / kuning / merah timer | `#29D98B` `#FFB020` `#FF5A6E` | cincin timer berubah: <50 %, <80 %, sisanya |
| LED | `#38E1FF` `#FF4FD8` `#FFD23F` | titik dinding, bohlam |
| Host | badan `#FF7A2E`, perut `#FFC89A`, bayangan `#D9531A`, dasi `#E8318A` | |

Font Google (OFL): **Lilita One** untuk soal, huruf A-D, angka timer, judul (tebal membulat ala papan acara);
**Fredoka** 500-700 untuk teks jawaban, label kecil, pita fakta. Garis luar tebal `#1B1446` 6-7 px di semua benda,
bayangan "cetak" keras ke bawah (`0 12px 0`) supaya terasa papan fisik.

## 3. Cara membangun tokoh (host maskot)

- `kit/Host.tsx`. Satu tubuh bulat (kepala dan badan menyatu), dua lengan dua ruas (bahu-siku-tangan, sudut mutlak
  `r1/r2`, `l1/l2` dalam derajat), dua kaki pendek bersepatu, berdiri di podium bundar. Tinggi 400 satuan, `scale` 0.95.
- Tangan kiri (sisi kiri layar) SELALU memegang mikrofon: gagang digambar dulu, sarung tangan digambar sesudahnya
  sehingga kepalan benar-benar menggenggam. Tangan kanan yang beraksi (`hand`: open / point / fist).
- Pose siap pakai: `wave`, `present` (tunjuk kartu), `pointRight`, `pointDown` (tunjuk ubin benar), `think`
  (tangan di dagu, mata ke atas, kaki mengetuk), `nervous` (alis cemas, keringat), `cheer` (dua tangan naik, lompat),
  `wow`, `idle`. Pose berpindah halus 8 frame lewat `keys: [{ at, pose }]`.
- Hidup otomatis: napas, kedip tiap ~2,5 detik, antena bergoyang, lampu antena menyala saat senang.
- Hitung anggota tubuh tiap still: 2 lengan, 2 sarung tangan, 2 kaki, 1 mikrofon. Mikrofon tidak boleh menembus
  podium atau menutupi mata.

## 4. Cara membangun tempat

- Hanya satu tempat: studio kuis (`kit/Stage.tsx`). Dinding LED = grid 22x26 titik di permukaan silinder (kolom
  melebar di tepi, baris melengkung), tiap titik diberi warna dan terang dari fungsi pola per `mood`.
- Mood: `idle` (gelombang diagonal pelan), `tense` (denyut tiap detik, makin merah saat waktu habis), `correct`
  (cincin emas memancar dari ubin benar), `party` (kejar-kejaran warna di kartu akhir).
- Untuk brand: ganti warna `stage*`/`led*` di tokens; untuk kelas: nama acara di `SHOW.name`.

## 5. Cahaya dan suasana

- Normal: biru cerah, lampu sorot putih 15 %, LED berwarna-warni lembut.
- Tegang (timer jalan): LED berdenyut, bohlam kartu jadi merah berkedip di detik terakhir, stopwatch bergetar,
  kamera mendorong pelan 3,5 %.
- Benar: semua emas sesaat (LED, cincin lantai, bohlam kartu), sinar berputar di belakang ubin, konfeti, penonton
  mengangkat tangan, kamera hentak kecil ke arah ubin lalu kembali.

## 6. Kamera, transisi, dan caption

- Kamera hanya skala 1.00-1.07 dan geser < 30 px, selalu ber-easing (`QuizShow`). Tidak ada orbit, tidak ada potong keras.
- Transisi = benda fisik berputar: kartu `rotateX` (masuk dari bawah, keluar ke atas), ubin `rotateY` bergiliran
  4 frame. Antar soal tidak pernah layar kosong lebih dari 6 frame.
- Teks di layar: semua di y 300-1500. Soal maks ~45 karakter (2 baris, 66 px), jawaban maks ~12 karakter
  (54 px, otomatis 46 px bila lebih panjang), balon host maks ~14 karakter. Papan nama acara (y 160) dekoratif.
- Jadwal per soal (`kit/quiz.ts` `BEAT`): masuk 20 f, timer mulai f 22 selama 90 f (3 detik), jawaban dibuka 38 f,
  keluar 10 f = 160 f. Intro 30 f, kartu akhir 84 f.

## 7. Kesalahan yang sering terjadi

- Jawaban yang bisa diperdebatkan (ibu kota yang statusnya berubah, "tertinggi" yang beda definisi, rekor yang
  berganti). Pakai hanya fakta pasti; kalau ragu, ganti soalnya.
- Jawaban benar selalu di huruf yang sama: acak posisinya (contoh: B, C, D).
- Teks jawaban terlalu panjang sampai keluar ubin: pendekkan ("Gajah Afrika", bukan "Gajah semak Afrika").
- Emas dipakai untuk dekorasi: emas hanya milik jawaban benar.
- Ubin salah dibuat transparan: sinar di belakang tembus dan berantakan. Redupkan dengan `brightness/saturate`, bukan opacity.
- Balon host menutupi pita fakta: balon pikiran di (372, 790), balon sorak lebih rendah (412, 860).
- Still putih saat render banyak sekaligus: render berurutan (lihat `out/kuis/stills.sh`), ulang yang putih.

## 8. Peta file

| File | Isi | Dipakai ulang? |
|---|---|---|
| `kit/tokens.ts` | font, `SHOW`, palet `C`, `LAYOUT` | ubah untuk re-skin |
| `kit/quiz.ts` | tipe `Question`, `BEAT`, `questionState`, `quizTimeline` | ya |
| `kit/QuizShow.tsx` | sutradara: susun semua komponen dari array soal, pose host, mood, kamera | ya (inti) |
| `kit/Stage.tsx` | panggung, dinding LED, lampu sorot, lantai, `Crowd` | ya |
| `kit/Host.tsx` | maskot, pose, `poseAt` | ya |
| `kit/QuestionCard.tsx` | kartu soal + `Bulbs` bingkai bohlam | ya |
| `kit/AnswerTile.tsx` | ubin A-D, `tileBox` | ya |
| `kit/TimerRing.tsx` | stopwatch terkuras | ya |
| `kit/Reveal.tsx` | `RaysBehind`, `Burst`, `AnswerBadge`, `NoteRibbon` | ya |
| `kit/ScoreBar.tsx` | pelacak soal + bintang, `ShowSign` | ya |
| `kit/Bubble.tsx` | balon kata / pikiran host | ya |
| `kit/EndCard.tsx` | `EndCard` skor, `Recap`, `CommentCTA` | ya |
| `stories/pengetahuan.tsx` | contoh: 3 soal pengetahuan umum | contoh |
| `entry.tsx` | komposisi `Contoh` dan still `Sampul` | daftar cerita baru di sini |
