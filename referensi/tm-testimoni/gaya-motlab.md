# Gaya 35 — Testimoni Chat

Ringkas: Video bukti sosial di atas kertas aprikot hangat: gelembung chat bertepi tinta plum, kartu ulasan berbentuk label cucian, bintang yang terisi satu per satu, dan coretan pena merah yang melingkari frasa kunci. Pemerannya pelanggan ilustrasi (foto profil digambar kode) yang benar-benar beraksi: mengetik dengan mata ke bawah, lalu tersenyum lebar dan mengangguk saat pesan terkirim. Tiap testimoni membawa "foto bukti" ilustrasi yang memperlihatkan peristiwanya. Semua UI bergaya stiker kertas: tepi tinta 3 px + bayangan keras pendek. Tanpa layar HP.

Cocok untuk: semua UMKM jasa (laundry, bengkel, salon, katering, les, servis AC), "kata pelanggan", rangkuman rating, ajakan coba layanan. Tidak cocok: cerita bertokoh panjang, demo aplikasi langkah demi langkah, produk yang harus diperlihatkan fisiknya.

## Palet
- Latar kertas aprikot: gradasi `#FFF4E7` (atas) → `#FCE1D2` (bawah), cahaya putih radial α .55, butir halus, 16 gelembung sabun naik pelan (tema bisa diganti per usaha: daun, percikan oli, bintik tepung).
- Tinta `#2F1F3B` (teks, tepi semua kartu), tinta 2 `#6F5C7A` (meta nama), tinta 3 `#B9A9BE` (catatan kaki).
- Kartu/gelembung pelanggan `#FFFDF8`, kartu hangat `#FFF7EC`, garis `rgba(47,31,59,.14)`.
- Merek: `#5B3B8C` (gelembung balasan usaha, tombol, lencana), lembut `#EDE3F9`, teks di atas merek `#FFF8EE`. Ganti merek = ganti tiga ini + lencana saja.
- Bintang `#FFB21E` (kosong `#EFE3D8`), coretan pena `#EF4E5A`, stabilo `rgba(255,206,64,.62)`, pipi `#FF8A8A`.
- Malam (bukti antar malam): panel plum tua `#3B2A57`, tanah `#2A1D40`, jendela menyala `#FFD66B`.
- Bayangan stiker: `0 9px 0 rgba(47,31,59,.13)` + `0 30px 50px -18px rgba(47,31,59,.30)`; tepi `3px solid #2F1F3B`.

## Tipografi
- Judul hook dan angka rating: **Young Serif** 400, 100-260 px (angka "4,9" sampai 260 px).
- Nama, isi testimoni, tombol, caption: **Nunito** 700-900; isi gelembung 46-52 px tinggi baris 1,3, nama 42 px 900, meta 28 px 700.
- Coretan tangan dan catatan kecil: **Sriracha** 400, 30-50 px, warna merek atau tinta 2, miring -3° sampai -6°.
- Angka gaya Indonesia: koma desimal "4,9", titik ribuan "1.284" (fungsi `koma()` dan `ribuan()`).

## Gerak & kamera
- Kamera hanya bergulir vertikal di satu utas: tiap blok punya posisi y utas, layar = y utas − `scroll`; pindah 20-24 frame (0,7-0,8 dtk) easeInOutCubic. Tanpa potong keras, tanpa zoom liar.
- Gelembung: titik mengetik dulu 18-26 frame (3 titik berdenyut), lalu gelembung penuh memantul masuk (skala 0,82 → 1, easeOutBack 1,7), naik 40 px. Foto profil "dicap" di sudut gelembung: skala 0 → 1 sambil memutar ±20° → 0 dalam 14 frame.
- Kartu ulasan meluncur naik sambil memutar sedikit (±3°), label "ulasan" miring -3° di bawah kiri.
- Bintang terisi dari kiri satu per satu (±4 frame per bintang), memantul saat penuh. Coretan (`Mark`: lingkaran, garis bawah, atau stabilo) tergambar 18-20 frame sesudah bintang, tebal 5,5-6 px.
- Avatar selalu hidup: kepala bergoyang kecil, berkedip (jadwal dari seed, tiap orang beda), `focus` saat mengetik, `grin` + angguk (`nod` 0..1) sesudah kirim, `talk`, `smile`, `think` saat kritik ringan.
- Foto bukti beraksi: noda hilang, baju jatuh terlipat, setrika lewat, mobil antar tiba di malam hari.
- Ringkasan: `RollNumber` menggulung 0,0 → 4,9, bintang besar terisi 4,9, tumpukan kartu (`CardStack`) dikocok dua kali.
- Penanda kemajuan "ulasan 2 dari 4" + pip (pip aktif melebar 26 → 56 px) = rehook tiap 3-4 dtk; pil rating di bar atas bertambah dan berdenyut tiap testimoni masuk.

## Tempo & struktur
- 35-60 dtk, ±12-14 beat 3-4 dtk. Satu utas, satu usaha; 4-5 pelanggan, tiap pelanggan 2 beat (gelembung mengetik → bukti beraksi + coretan).
- Hook ≤ 2 dtk: judul "Kata mereka soal [Usaha]..." dengan nama usaha sudah dicoret lingkaran merah, deretan 4 avatar dengan titik mengetik, catatan "4 pelanggan lagi ngetik"; caption pertama sudah tampil di frame 0.
- Isi: pelanggan 1 (chat + bukti) → pelanggan 2 (kartu ulasan + bukti) → pelanggan 3 → pelanggan 4 dengan 4 bintang + saran → balasan usaha (gelembung merek).
- Ringkasan: rata-rata 4,9 + jumlah ulasan + kartu dikocok. Penutup: tombol merek ditekan (riak + tombol turun), lalu usaha langsung mengetik balasan.

## Caption & teks layar
- Gelembung dan kartu adalah teks utama; caption narasi dari `transcript.json` tampil sebagai **pita caption** tetap: Nunito 800 52 px tinta `#2F1F3B`, satu baris 2-5 kata, maks ±38 huruf, tanpa kotak, dengan stabilo `rgba(255,206,64,.62)` yang tersapu di kata kunci tepat saat diucapkan (0,3 dtk). Frame 0: frasa pertama sudah tampil.
- Narator menceritakan, bukan membacakan isi gelembung kata per kata ("Bu Ratna sempat panik soal noda kopi..."); kutipan di gelembung singkat dan berbeda dari kalimat narasi supaya teks tidak dobel.
- Tata zona: bar merek y 178-275 (lencana, nama usaha, pil rating), penanda kemajuan y ±320, **pita caption pusat y ±420**, jendela utas y 500-1540 (tepi atas/bawah dimasker pudar 60 px), catatan kaki y ±1730.
- Caption tidak pernah menimpa avatar; blok utas digulir supaya wajah di dalam y 520-1500.
- Zona aman studio: atas 180, bawah 1540, kiri 70, kanan 930 (gelembung lebar 900-1000 boleh sampai x 1030, tapi teks dan wajah di dalam x 70-930).
- Coretan `Mark` hanya untuk frasa 3-4 kata dalam satu baris (tidak boleh terpotong baris).

## Suara
- Speko: gaya **ceria** (hangat, ramah, bisa dipercaya, tidak heboh); untuk usaha yang serius (klinik, bengkel besar) **tenang**.
- Musik: akustik hangat (ukulele/gitar petik, tepuk tangan ringan), ±16 dB di bawah suara.
- SFX (±15-20): tik-tik mengetik saat titik mengetik, "blup" gelembung terkirim, "ding" naik nada tiap bintang (5 nada), goresan pena saat `Mark`, desir kartu, kocok kartu, tik cepat saat angka menggulung, klik tombol + "pop" riak di penutup.

## Wajib
- Tokoh selalu beraksi: `focus` saat mengetik (mata ke bawah, senyum kecil, alis tidak turun), `grin` + angguk sesudah kirim, `think` saat kritik.
- Pemeran beragam: warna kulit, usia, kerudung/topi/kacamata/kumis berbeda; usaha memakai lencana merek (bukan wajah orang).
- Bukti tampak sebagai peristiwa yang bergerak, bukan gambar diam; tiap testimoni punya bukti atau kartu bermedia (tidak ada ruang kosong besar).
- Satu ulasan tidak sempurna (4 bintang + saran) dan balasan usaha; rating 4,9 lebih dipercaya dari 5,0.
- Ulasan klien nyata = ulasan asli dengan izin pelanggan. Untuk contoh/demo selalu tulis catatan kaki "nama dan ulasan dalam video ini fiktif (contoh)" (Nunito 700 26 px tinta 3, y ±1730).
- Pudarkan blok lama saat blok baru masuk; teks penting di y 330-1540.

## Jangan
- Jangan meniru aplikasi chat nyata: tanpa ekor gelembung, centang biru/abu, latar hijau/doodle, bilah judul HP, logo aplikasi.
- Jangan foto orang; jangan wajah `focus` yang terlihat cemberut.
- Jangan coretan memotong baris lain; jangan coretan pada frasa yang patah baris.
- Jangan angka gaya Inggris ("4.9", "1,284"); jangan angka ulasan karangan yang tampak asli tanpa label fiktif.
- Jangan gelembung lebih dari 3 baris pada 52 px; bahasa sehari-hari, pendek.

## Membangun di motlab
- **Canvas 2D** (`#c` 1080×1920), tanpa three.js. Satu halaman untuk seluruh utas (scroll dari `t`) atau dibagi per 2-3 beat.
- Port dari `asli/kode/testimoni/`: `kit/tokens.ts` (palet `C`, `SHADOW`, `OUTLINE`, zona) dan `kit/motion.ts` (`span`, `pulse`, `ribuan`, `koma`, easing pop/io/out) apa adanya ke JS.
- `kit/Avatar.tsx`: `Avatar` lingkaran viewBox 200 (kepala, badan, rambut `hijab`/`short`/`long`/`curly`/`receding`/`cap`, kacamata, kumis, baju, latar), `Mood`, kedip dari seed, `BrandBadge` (kemeja terlipat + gelembung sabun). String path SVG langsung jadi `new Path2D(d)`, gambar di `ctx.scale(size/200)`.
- `kit/ChatBubble.tsx`: kotak radius 46, padding 22/40/30/40, lebar 900-1000, avatar 160 menimpa sudut (offset setengah ukuran), fase mengetik → terkirim. `kit/ReviewCard.tsx`: radius 40, padding 40/46/44, avatar 128, lubang label di kanan atas, label Sriracha 30 px. Bayangan stiker = dua kali gambar (bayangan keras offset 9 px tanpa blur, lalu `shadowBlur` 50 offset 30).
- `kit/Bits.tsx`: `TypingDots`, `Stars` (path bintang, isi `#FFB21E`, tepi 1,6 px), `Mark` (ukur lebar frasa dengan `measureText`, gambar lingkaran/garis bawah/stabilo dengan `setLineDash([len])` + `lineDashOffset = len*(1-p)`), `RollNumber` (kolom digit 0-9 bergulir dengan clip), `RatingPill`.
- `kit/ProofArt.tsx` (stain, fold, iron, night; 400 × 260 atau 900 × 260 lebar), `kit/CardStack.tsx`, `kit/Stage.tsx` (`Backdrop`, `BrandBar`, `HandNote` tulisan terbuka kiri→kanan dengan clip + panah, `Van`, `CTAButton` tinggi ±128 Nunito 900 58 px + riak, `Progress`, `Panel`). Tambah jenis bukti baru per usaha dengan pola yang sama (fungsi gambar menerima `t` 0..1). `stories/wangiBersih.tsx` = contoh posisi utas dan jadwal (baca saja).
- Font: `python "C:/Users/Zai/MotionLab/.claude/skills/motlab/scripts/get_font.py" get "Nunito" "wght@600..900"`, `"Young Serif" "wght@400"`, `"Sriracha" "wght@400"`; tunggu ketiganya di `window.ready`.
- Performa: ringan. Cache tiap gelembung/kartu yang sudah selesai animasinya ke canvas cadangan (gambar ulang hanya avatar yang berkedip); butir kertas dibuat sekali. `shadowBlur` besar mahal: pakai sekali per kartu, bukan per elemen.

## Contoh frame
- `asli/contoh-1.jpg` — tiru: bar merek kiri atas (lencana bulat plum berikon kemeja + "Wangi Bersih / laundry kiloan") dan pil rating kanan atas "★ 4,9 · 1.280 ulasan"; judul Young Serif besar "Kata mereka soal Wangi Bersih..." dengan nama usaha warna merek dilingkari coretan merah; catatan Sriracha "4 pelanggan lagi ngetik" dengan panah; empat avatar bulat beragam (kerudung pink tersenyum lebar, ikat kepala oranye, kacamata, kakek) masing-masing dengan gelembung titik mengetik; gelembung sabun di latar aprikot; catatan kaki fiktif kecil di bawah.
