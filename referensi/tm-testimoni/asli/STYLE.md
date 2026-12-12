# Testimoni Chat: rujukan gaya

## 1. Ciri gaya
Video bukti sosial (social proof) di atas kertas aprikot hangat: gelembung chat bertepi tinta plum, kartu ulasan berbentuk label cucian, bintang yang terisi satu per satu, dan coretan pena tangan yang melingkari frasa kunci.
Pemerannya pelanggan ilustrasi (foto profil digambar kode) yang benar-benar beraksi: mengetik dengan mata ke bawah, lalu tersenyum lebar dan mengangguk saat pesan terkirim. Tiap testimoni membawa "foto bukti" ilustrasi yang memperlihatkan peristiwanya (noda hilang, baju terlipat, setrika lewat, mobil antar tiba).
Bedanya dari gaya lain dan dari aplikasi chat nyata: tidak ada layar HP, tidak ada ekor gelembung, tidak ada hijau atau biru khas aplikasi. Foto profil "dicap" menimpa sudut gelembung, nama ada di dalam gelembung, dan seluruh UI bergaya stiker kertas (tepi tinta 3 px + bayangan keras pendek).

## 2. Palet dan tipografi
| Token | Hex | Pakai untuk |
|---|---|---|
| bgTop / bgBottom | #FFF4E7 / #FCE1D2 | latar gradasi kertas aprikot |
| ink | #2F1F3B | teks, tepi tinta semua kartu |
| ink2 | #6F5C7A | keterangan, meta nama |
| ink3 | #B9A9BE | catatan kaki, garis jalan |
| card | #FFFDF8 | gelembung pelanggan, kartu |
| brand | #5B3B8C | warna usaha: gelembung balasan usaha, tombol, lencana |
| brandSoft | #EDE3F9 | isi lencana, label |
| star | #FFB21E | bintang |
| mark | #EF4E5A | coretan lingkaran/garis bawah pena |
| swipe | rgba(255,206,64,.62) | stabilo kuning |

- Judul hook dan angka rating: Young Serif (`DISPLAY`), 100-260 px.
- Nama, isi testimoni, tombol: Nunito 700-900 (`UI`); isi testimoni 46-52 px, nama 42 px.
- Coretan tangan dan catatan kecil: Sriracha (`HAND`), 32-50 px.
- Angka gaya Indonesia: koma desimal ("4,9"), titik ribuan ("1.284"). Pakai `koma()` dan `ribuan()`.
- Ganti merek: ubah `brand`, `brandSoft`, dan `BrandBadge` saja; sisanya tetap.

## 3. Tokoh (Avatar)
- `Avatar` = lingkaran 200x200 (viewBox) berisi kepala, badan, rambut. `Person` mengatur kulit, rambut (`hijab`, `short`, `long`, `curly`, `receding`, `cap`), kacamata, kumis, warna baju, latar.
- Buat pemeran beragam: warna kulit, usia, kerudung/topi/kacamata berbeda. Jangan memakai foto.
- Ekspresi (`mood`): `focus` saat mengetik (mata ke bawah, senyum kecil), `grin` sesaat sesudah kirim (mata melengkung, mulut terbuka), `smile` tenang, `talk` saat kutipan dibacakan, `think` saat memberi kritik ringan. `nod` 0..1 = anggukan.
- Kepala selalu bergoyang kecil dan berkedip (jadwal kedip dari `seed`, jadi tiap orang beda waktu).
- Usaha memakai `BrandBadge` (kemeja terlipat + gelembung sabun), bukan wajah orang.

## 4. Tempat
Satu "ruang": utas vertikal di atas kertas aprikot dengan gelembung sabun naik pelan (`Backdrop`). Tidak ada bingkai HP.
Zona: bar merek y 178-275 (lencana, nama usaha, pil rating berjalan), penanda kemajuan y 350, jendela utas y 490-1580 (di luar itu dimasker pudar), catatan kaki fiktif y 1730.
Utas bergulir: tiap blok punya posisi y utas (`Y`), kamera = nilai `scroll` dengan easing. Blok lama dipudarkan saat blok baru masuk supaya tidak menumpuk di bawah penanda kemajuan.

## 5. Suasana
- Hangat dan bisa dipercaya: semua tokoh tersenyum sesudah mengirim; ada satu ulasan 4 bintang dengan saran, dan usaha membalasnya (gelembung warna merek). Rating 4,9 terasa lebih jujur dari 5,0.
- Malam (bukti antar malam): panel plum tua, bulan, jendela kuning menyala.
- Penutup: tombol warna merek ditekan (riak + tombol turun), lalu usaha langsung mengetik balasan.

## 6. Kamera, transisi, caption
- Kamera hanya bergulir vertikal (utas) dengan `EASE_IO`, 20-24 frame per pindah. Tidak ada potong keras.
- Gelembung: titik mengetik dulu (`typeFor` 18-26 frame), lalu gelembung penuh memantul masuk (`EASE_POP`). Kartu ulasan meluncur naik sambil memutar sedikit.
- Bintang terisi dari kiri, memantul saat penuh. Coretan (`Mark`) tergambar 18-20 frame sesudah bintang.
- Penanda "ulasan 2 dari 4" + pip = rehook tiap 3-4 detik. Jumlah ulasan di pil atas bertambah dan berdenyut tiap testimoni masuk.
- Ringkasan: `RollNumber` menggulung 0,0 ke 4,9, bintang besar terisi 4,9, tumpukan kartu (`CardStack`) dikocok dua kali.
- Teks layar adalah caption; tidak perlu caption tambahan. Semua teks penting di y 330-1600.

## 7. Kesalahan umum
- Terlalu mirip aplikasi chat nyata: jangan menambah ekor gelembung, centang biru/abu, latar hijau/doodle, bilah judul HP, logo aplikasi.
- Ruang kosong besar di bawah: tiap testimoni perlu "foto bukti" (`ProofArt`) atau kartu dengan media, dan posisi gulir yang menaruh blok di tengah jendela.
- Coretan lingkaran memotong baris di atasnya: `Mark` mengukur frasa; jangan pakai di frasa yang dipatahkan baris (Mark selalu nowrap, frasa maksimal 3-4 kata).
- Blok lama terlihat samar di bawah penanda kemajuan: pudarkan blok saat blok berikutnya mulai.
- Wajah `focus` terlihat cemberut: alis jangan diturunkan; senyum kecil + mata melirik ke bawah.
- Angka ulasan palsu yang terlihat asli: untuk contoh/demo selalu tulis "angka contoh, toko fiktif". Untuk klien nyata pakai ulasan asli dengan izin pelanggan.
- Teks Indonesia sehari-hari, pendek (maks 3 baris per gelembung pada 52 px).

## 8. Peta file
| File | Isi | Dipakai ulang |
|---|---|---|
| kit/tokens.ts | font, palet `C`, `SHADOW`, `OUTLINE`, zona | ganti palet untuk merek baru |
| kit/motion.ts | `span`, `ramp`, easing, `pulse`, `ribuan`, `koma` | ya |
| kit/Avatar.tsx | `Avatar`, `Person`, `Mood`, `BrandBadge` | ya |
| kit/Bits.tsx | `TypingDots`, `Stars`, `Mark`, `RollNumber`, `RatingPill` | ya |
| kit/ChatBubble.tsx | gelembung pelanggan / usaha dengan fase mengetik | ya |
| kit/ReviewCard.tsx | kartu ulasan label cucian (+ `media`, `height`) | ya |
| kit/ProofArt.tsx | foto bukti ilustrasi: stain, fold, iron, night | tambah jenis baru per usaha |
| kit/CardStack.tsx | tumpukan kartu dikocok | ya |
| kit/Stage.tsx | `Backdrop`, `BrandBar`, `HandNote`, `Van`, `CTAButton`, `Progress`, `Panel` | ya |
| stories/wangiBersih.tsx | contoh 20 detik laundry fiktif | pola untuk cerita baru |
| entry.tsx | komposisi "Contoh" dan still "Sampul" | daftarkan cerita baru |
