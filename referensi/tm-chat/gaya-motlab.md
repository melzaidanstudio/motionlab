# Gaya 46 — Drama Chat

Ringkas: Cerita diceritakan lewat layar HP: pesan masuk satu per satu di aplikasi chat buatan sendiri (kepala jingga, gelembung saya nila tua, gelembung orang lain putih bergaris warna anggota), lengkap dengan titik mengetik, "sedang mengetik…", mata "dilihat N", pesan suara bertranskrip, stiker gumpal, reaksi emoji gambar sendiri, dan pesan yang ditarik. Di pojok atas ada "kamera reaksi": wajah ilustrasi pemilik HP yang kesal, kaget, panik, takut, lalu hancur, dengan caption di sebelahnya. Dramanya datang dari gerak layar: getar, zoom ke pesan mengejutkan, kilat merah di tepi, semburan emoji, dan utas yang bergulir mengikuti kecepatan baca.

Cocok untuk: salah kirim chat, storytime relatable, plot twist grup keluarga/kantor/kelas, horor chat ringan, drama pesanan online, percakapan yang menjelaskan sesuatu (penipuan chat, tanda pacar bohong). Tidak cocok: penjelasan ilmiah, data, tutorial aplikasi nyata, cerita yang butuh tempat dan aksi fisik.

## Palet
- Latar di luar HP `#1A1426` + cahaya radial jingga `#FF6A3D` dan ungu `rgba(139,79,216,.30)`; bingkai HP `#0D0A14`, sudut 96 px
- Kepala aplikasi & bilah status `#FF6A3D` / `#E9532A`, teks kepala `#FFF7F0`, sub `rgba(255,247,240,.78)`
- Dinding chat `#FBF3EA` dengan bintik dan garis kecil `#EADCCB`
- Gelembung saya `#2D2B55`, teks `#FFF6EE`, jam `rgba(255,246,238,.62)`; gelembung orang lain `#FFFFFF`, teks `#231F33` / `#6E6880` / `#A9A3B6`, garis warna anggota 6 px di kiri
- Mata "dilihat N" `#FFB547`; pesan sistem & chip "Hari ini" `#F1E3D3` / `#7A5A3C`; tarik pesan & kilat `#E5383B`
- Papan ketik `#E4DEEA`, tuts `#FFFFFF` huruf `#4A4458`; caption `#FFF7F0`, kata sorot `#FFB547`
- Emoji gambar sendiri: wajah kuning bertepi tinta cokelat tebal (marah, nangis, tawa, senyum, kaget, keringat, kamera, pesta, hati, api, mohon)

## Tipografi
- UI chat: **Plus Jakarta Sans** 500-800 (+ italic 500-600 untuk "sedang mengetik…" dan "pesan ditarik"). Pesan 44 px, nama pengirim 30 px 800 berwarna anggota, jam 24 px, pesan sistem 32 px.
- Caption dan huruf stiker: **Bricolage Grotesque** 800, 58-64 px.
- Label "KAMU" di bawah kamera reaksi: pil jingga 28 px 800.
- `*kata*` di pesan = kata sorot (jingga `#FF6A3D` di gelembung putih, amber di gelembung saya). Jangan emoji sistem (beda tiap OS, bisa jadi kotak kosong).

## Gerak & kamera
- Utas rata bawah: tiap pesan baru tumbuh dari tinggi 0 ke tinggi penuh (±8 frame easeOutCubic), pesan lama terdorong ke atas dengan mulus. Gelembung pop masuk skala .92 → 1 (easeOutBack 1,8).
- Pesan "aku" diketik huruf demi huruf di kolom ketik (tuts yang ditekan menyala), lalu terbang ke utas. Pesan orang lain didahului gelembung titik mengetik (3 titik bergelombang) 16-40 frame; status kepala "Rina sedang mengetik…".
- Waktu baca otomatis: 18 frame + 1,35 frame per huruf (emoji = 2 huruf), minimal 34 frame; penonton masih membaca saat titik mengetik berikutnya muncul. Jangan dipercepat.
- Kamera hanya **getar** (geser ±26/16 px meluruh dalam 20-22 frame) dan **zoom** (44 frame: naik 9, tahan, turun 14) ke kepala grup 1,22× atau ke pesan bawah 1,1×. Lapisan HP di-clip di bawah pita kamera reaksi supaya zoom tidak menutupi caption.
- **Kilat** merah di tepi (bayangan dalam 260 px α maks .5, 16 frame), maks 2× per video. **Semburan** emoji dari kolom ketik ke atas, beri jeda 12-18 frame sesudah pesan supaya sempat dibaca.
- Tarik pesan: jari tekan (lingkaran putih) menahan gelembung → lembar menu dari bawah (di atas kolom ketik) → "Tarik pesan" merah → gelembung jadi "Pesan ini telah ditarik" italic abu, tapi mata sudah "dilihat 11".
- Pesan suara: gelembung dengan tombol putar, gelombang bar berjalan, durasi, lalu transkrip muncul di bawahnya.
- Kamera reaksi: wajah 216 px radius 54, bergoyang pelan (bob), berkedip 4 frame tiap 70-120 frame, membesar sesaat tiap ganti ekspresi, gemetar saat panik/takut, meletupkan emoji di sekelilingnya. Ekspresi: `datar, kesal` (urat marah), `ketik` (mata ke bawah), `senyum, kaget` (mata bulat, mulut O), `panik` (gigi rapat, keringat), `takut` (pucat biru dari dahi, gemetar), `lega, tawa, hancur` (air mata), `licik`.

## Tempo & struktur
Durasi 35-55 dtk, ±12-14 beat 3-4 dtk, ±14-20 langkah pesan:
- Beat 1 (0-2 dtk) hook: frame 0 sudah ada 2-4 pesan lama (konteks), pesan "aku" sudah 30-40 % terketik, wajah `kesal`, caption menyebut masalahnya ("Aku mau curhat soal bos…").
- Beat 2-4: pesan terkirim → sadar salah grup (zoom ke kepala grup 1,22×, wajah `kaget`, kilat 1).
- Beat 5-8: panik, tarik pesan, "dilihat 11", orang penting online / sedang merekam suara (titik mengetik lama, wajah `takut`, getar kecil).
- Beat 9-11: pesan suara / balasan yang menegangkan, stiker teman `tawa`.
- Beat 12-14: twist membalik keadaan (wajah `hancur`/`lega`, nama grup diganti lewat pesan sistem, kilat 2 atau semburan), tahan pesan terakhir ≥ 2 dtk tanpa ditutupi efek.
- Rehook tiap 2-4 dtk: pesan baru, status berubah, efek, ganti ekspresi.

## Caption & teks layar
- Tata letak MotionLab (y): **pita kamera reaksi 230-450** (wajah di x 70, caption di x 300-920), HP mulai y 470 (bilah status + kepala grup 484-668), utas 668-1400, kolom ketik 1400-1516, papan ketik di bawahnya (dekoratif, boleh tertutup UI aplikasi).
- Caption dari `transcript.json` = suara pemilik HP, di pita kamera reaksi: Bricolage Grotesque 800 58-64 px `#FFF7F0`, rata kiri, maks 2-3 baris (±17 huruf per baris), tanpa kotak (latar gelap sudah kontras). Kata yang sedang diucapkan amber `#FFB547`; emoji gambar sendiri boleh di akhir frasa. Ganti frasa dengan pop 0,15 dtk. Sembunyikan di jeda > 0,6 dtk.
- Caption tidak pernah di atas gelembung yang sedang dibaca; isi pesan tetap dibaca dari layar HP, narasi tidak wajib membacakan semua pesan.
- Pesan maks ±70 huruf (lebih panjang = pecah dua). Teks penting di x 70-920 dan y 240-1520; lembar menu tarik pesan berakhir di atas kolom ketik.

## Suara
- Speko gaya **ceria** untuk komedi/relatable (bercerita seperti curhat ke teman); **serius** untuk horor chat atau drama penipuan.
- Musik: pluck lo-fi jenaka yang makin tegang menjelang twist, berhenti 0,4 dtk tepat sebelum twist lalu masuk lagi, ±15 dB di bawah suara. SFX: "tuk" notifikasi tiap pesan masuk, ketukan tuts saat aku mengetik, whoosh kirim, swish tarik pesan, dengung getar HP saat shake, bip rekam suara, letupan semburan emoji, sting dramatis kecil di twist.

## Wajib
- Aplikasi chat buatan sendiri: kepala jingga, gelembung nila/putih bergaris warna anggota, mata "dilihat N", tanpa ekor gelembung, tanpa centang dua, tanpa logo.
- Frame 0 tidak kosong: riwayat pesan + ketikan aku + caption.
- Setiap pesan terbaca di HP (44 px, waktu baca otomatis); uji 360 px.
- Kamera reaksi selalu beraksi dan ekspresinya cocok dengan momen.
- Semua nama, grup, dan jam fiktif; anggota punya warna dan tampilan berbeda (kulit, rambut acak/hijab/topi/keriting/botak/rapi, kacamata, kumis).

## Jangan
- Jangan meniru WhatsApp/Telegram/LINE (hijau/biru khas, centang dua, pola doodle, ekor gelembung).
- Jangan emoji sistem; pakai emoji gambar sendiri dari kit.
- Jangan semburan emoji menutupi pesan yang sedang dibaca atau pesan terakhir; kilat maks 2×.
- Jangan zoom ke pesan bawah lebih dari 1,1× (kepala grup terpotong).
- Jangan ganti tema warna di tengah cerita (malam cukup jam "21.47").
- Jangan caption lebih dari 3 baris.

## Membangun di motlab
- **2D canvas** (`template-2d.html`), tanpa three.js. Bungkus teks pesan dengan fungsi wrap berbasis `measureText` (lebar gelembung maks ±720 px), hitung tinggi tiap gelembung sekali di `ready`, lalu animasikan tinggi slot dari `t`.
- Port dari `asli/kode/chat/kit/`:
  - `tokens.ts` (palet `C`, ukuran huruf `T`, zona `L` → ganti dengan tata letak di atas), `motion.ts` (`bump`, `decay`, `isBlinking`, easing), `timeline.ts` (tipe `Step`/`Member`/`Effect`, `buildTimeline`, `readFrames`; titik waktu langkah dikunci ke kata di `window.WAKTU`).
  - `ChatScreen.tsx` → mesin: utas, kepala, kolom ketik, getar/zoom/kilat/semburan, kamera reaksi. `Bubbles.tsx` → `Slot`, `Row`, `TextBubble`, `TypingBubble`, `VoiceBubble`, `StickerBubble`, `SystemPill`, `DeletedBubble`, `Reactions`, `DeleteSheet`.
  - `Phone.tsx` → `PhoneFrame`, `StatusBar`, `Header` (ganti nama grup), `InputBar`, `Keyboard`, `Wallpaper`. `Face.tsx` → wajah 200×200 + 11 ekspresi (foto profil dan kamera reaksi). `Emoji.tsx` → emoji + `RichText` (`:emoji:`, `*sorot*`). `Sticker.tsx` → stiker gumpal "Mochi" (`ngakak`, `kabur`). `ReaderCam.tsx` → kamera reaksi, `Burst`, `RingBurst`. `Cover.tsx` → sampul.
  - Contoh naskah data: `stories/salahGrup.tsx` (anggota, `history`, `script`).
- Font: unduh Plus Jakarta Sans (`ital,wght@0,500..800;1,500..600`) dan Bricolage Grotesque (`wght@700..800`) dengan `C:/Users/Zai/MotionLab/.claude/skills/motlab/scripts/get_font.py` ke `C:/Users/Zai/MotionLab/assets/fonts/`; tunggu `'700 44px "Plus Jakarta Sans"'`, `'italic 500 44px "Plus Jakarta Sans"'`, `'800 64px "Bricolage Grotesque"'` di `ready`.
- Performa: ringan. Wajah dan emoji digambar ke canvas cadangan per ekspresi lalu `drawImage`; dinding chat bertitik dibuat sekali sebagai pola.

## Contoh frame
- `asli/contoh-1.jpg` — tiru: latar ungu gelap bercahaya, kamera reaksi kiri atas (wajah kartun rambut acak, mata bulat kaget, label "KAMU") dengan caption putih tebal "…tapi kekirim ke GRUP KANTOR" (kata sorot amber + emoji kaget) dan emoji kaget bertebaran, HP dengan bilah status 21.47 dan kepala jingga "Divisi Kreatif · 12 anggota · termasuk Pak Hendra", gelembung putih bergaris warna (Pak Hendra coklat dengan kata "lembur" disorot, Sari biru, Bayu hijau, Rina pink) dengan foto profil ilustrasi, gelembung nila milikku di kanan bawah dengan emoji marah dan "21.47 (ikon mata) dilihat 11" amber, kolom "Tulis pesan" di bawah.
