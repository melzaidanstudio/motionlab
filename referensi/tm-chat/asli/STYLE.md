# Drama Chat: rujukan gaya

## 1. Ciri gaya
Cerita yang diceritakan lewat layar HP: pesan mengetik masuk satu per satu di aplikasi chat buatan sendiri, dengan indikator mengetik, mata "dilihat N", pesan suara bertranskrip, stiker, reaksi emoji, dan pesan yang ditarik. Pembaca ikut bereaksi lewat "kamera reaksi" (wajah ilustrasi pemilik HP di pojok kiri atas) dan caption reaksi di sebelahnya.
Dramanya datang dari gerak layar: getar dan zoom pada pesan yang mengejutkan, kilat merah di tepi, semburan emoji, dan utas yang bergulir mengikuti kecepatan baca.
Bedanya dari gaya lain: tokohnya hanya wajah kecil, ceritanya adalah teks itu sendiri. Bedanya dari aplikasi nyata: kepala jingga, gelembung saya nila tua, gelembung orang lain putih dengan garis warna anggota di kiri, mata "dilihat" sebagai ganti centang, tanpa logo atau ekor gelembung.

## 2. Palet dan tipografi
| Token | Hex | Pakai untuk |
|---|---|---|
| canvas | #1A1426 | latar di luar HP (+ cahaya jingga dan ungu) |
| header / headerDeep | #FF6A3D / #E9532A | kepala aplikasi, bilah status |
| wall / wallDot | #FBF3EA / #EADCCB | dinding chat dengan bintik dan garis kecil |
| mine / mineInk | #2D2B55 / #FFF6EE | gelembung saya |
| theirs / ink | #FFFFFF / #231F33 | gelembung orang lain |
| read | #FFB547 | mata "dilihat N" |
| pill / pillInk | #F1E3D3 / #7A5A3C | pesan sistem, chip "Hari ini" |
| danger | #E5383B | tarik pesan, kilat |
| captionInk / captionHot | #FFF7F0 / #FFB547 | caption reaksi, kata sorot |

- UI chat: Plus Jakarta Sans 600-800 (`UI`). Pesan 44 px (= 14,7 px di layar lebar 360), nama 30 px, jam 24 px.
- Caption reaksi dan huruf stiker: Bricolage Grotesque 800 (`DISPLAY`), 64 px.
- Emoji digambar sendiri (`Emoji`): wajah kuning bertepi tinta cokelat tebal. Tulis di teks sebagai `:nama:` (marah, nangis, tawa, senyum, kaget, keringat, kamera, pesta, hati, api, mohon). Jangan pakai emoji sistem (beda tiap OS dan bisa jadi kotak kosong saat render).
- `*kata*` di teks = warna sorot.

## 3. Tokoh
- `Face` (viewBox 200x200): kepala, telinga, badan, rambut `acak | hijab | topi | keriting | botak | rapi`, kacamata, kumis. Kulit, warna rambut, baju, latar diatur di `Look`; `seed` membedakan jadwal kedip.
- Ekspresi (`Mood`): `datar`, `kesal` (urat marah), `ketik` (mata ke bawah), `senyum`, `kaget` (mata bulat, mulut O), `panik` (gigi rapat, keringat), `takut` (pucat biru dari dahi, mulut bergelombang, gemetar), `lega`, `tawa`, `hancur` (mata datar, air mata mengalir), `licik`.
- Kamera reaksi selalu beraksi: bergoyang pelan, berkedip, membesar sesaat tiap ganti ekspresi, gemetar saat panik/takut, dan meletupkan emoji di sekelilingnya (`camBurst`).
- Foto profil anggota memakai `senderMood` per pesan (bos `licik` saat menjatuhkan twist, teman `tawa` saat kirim stiker). Gelembung mengetik memakai `ketik`.
- Tidak ada tangan di layar kecuali jari tekan (lingkaran putih) saat memilih menu.

## 4. Tempat
- Satu tempat: layar HP (bingkai gelap, sudut 96 px) di atas latar gelap bercahaya. HP mulai y 318, bagian bawah terpotong frame dengan papan ketik terlihat.
- Zona: pita kamera reaksi y 64-300, bilah status + kepala grup y 332-516, utas y 516-1588, kolom ketik y 1588-1704, papan ketik di bawahnya (boleh tertutup UI Reels).
- Utas rata bawah: tiap pesan baru tumbuh dari tinggi 0 (`Slot`, grid 0fr ke 1fr) sehingga pesan lama terdorong ke atas dengan mulus.
- `history` = pesan lama yang sudah ada sejak frame 0, memberi konteks (misal bos menyuruh lembur).

## 5. Suasana
- Komedi: caption pendek bernada panik, emoji ringan, ending twist yang membalik keadaan.
- Tegang: status kepala "X online" lalu "X sedang merekam suara…", titik mengetik yang lama (30-40 frame), wajah `takut`, getar kecil.
- Malam: jam bilah status "21.47" sudah cukup; jangan ganti tema warna di tengah cerita.
- Sedih/haru: kurangi efek (tanpa getar dan kilat), caption kecil, ekspresi `hancur` atau `lega`.

## 6. Kamera, transisi, caption
- Kamera hanya menggetar (`shake`, reda dalam 20 frame) dan mendekat (`zoom`, 44 frame: naik 9, turun 14). Zoom ke kepala grup 1,22x, ke pesan bawah 1,1x. Lapisan HP dipotong di y 300 supaya zoom tidak menutupi caption.
- `flash` = kilat merah di tepi (maks 50%). Pakai paling banyak 2 kali per video.
- `burst:emoji` menyembur dari kolom ketik ke atas; beri jeda (`"burst:pesta@16"`) supaya pesan sempat dibaca dulu. Jangan semburkan di atas pesan terakhir di akhir video.
- Waktu baca otomatis: 18 frame + 1,35 frame per huruf (emoji = 2 huruf), dikurangi waktu mengetik pesan berikutnya (penonton masih membaca saat titik mengetik muncul). Pesan aku diketik huruf demi huruf di kolom ketik, tombol huruf menyala.
- Caption reaksi berganti di momen kunci (rehook tiap 2-4 detik), maksimal 6 kata, ada satu kata sorot.

## 7. Kesalahan umum
- Terlalu mirip aplikasi nyata: jangan pakai hijau/biru khas, centang dua, ekor gelembung, pola doodle, logo. Pakai token di `tokens.ts`.
- Frame pertama kosong: isi `history` dan `startTyped` (0,3-0,4) supaya frame 0 sudah ada percakapan dan ketikan.
- Pesan terlalu cepat: jangan pasang `hold` kecil untuk pesan panjang; biarkan `readFrames` yang menghitung. Pesan > 70 huruf pecah jadi dua pesan.
- Semburan emoji menutupi pesan yang sedang dibaca: jeda dengan `@frame`, atau hapus.
- Menu tarik pesan tertutup UI Reels: lembar menu sudah dibatasi di atas kolom ketik (y < 1590); jangan dipindah ke bawah.
- Zoom ke pesan bawah terlalu kuat memotong kepala grup: tetap 1,1x.
- Caption terlalu panjang (lebih dari 3 baris di 64 px) menabrak HP.
- Emoji `:nama:` salah ketik akan tampil sebagai teks; cek daftar `EMOJI_NAMES`.

## 8. Peta file
| File | Isi | Dipakai ulang |
|---|---|---|
| `kit/tokens.ts` | palet, font, zona layar, ukuran huruf | ganti tema di sini |
| `kit/timeline.ts` | tipe `Step`, `Member`, `Effect`, `buildTimeline`, `readFrames` | naskah data |
| `kit/ChatScreen.tsx` | mesin: utas, kepala, kolom ketik, efek, kamera reaksi | `<ChatScreen story={...} />` |
| `kit/Bubbles.tsx` | `Slot`, `Row`, `TextBubble`, `TypingBubble`, `VoiceBubble`, `StickerBubble`, `SystemPill`, `DeletedBubble`, `Reactions`, `DeleteSheet` | ya |
| `kit/Phone.tsx` | `PhoneFrame`, `StatusBar`, `Header` (ganti nama grup), `InputBar`, `Keyboard`, `Wallpaper` | ya |
| `kit/Face.tsx` | wajah ilustrasi + 11 ekspresi | foto profil, kamera reaksi |
| `kit/Emoji.tsx` | emoji gambar sendiri, `RichText` (`:emoji:`, `*sorot*`) | ya |
| `kit/Sticker.tsx` | stiker gumpal "Mochi": `ngakak`, `kabur` | tambah stiker baru di sini |
| `kit/ReaderCam.tsx` | kamera reaksi + caption, `Burst`, `RingBurst` | ya |
| `kit/Cover.tsx` | `ChatCover` sampul 1080x1350 | sampul cerita baru |
| `stories/salahGrup.tsx` | contoh: anggota, `history`, `script`, sampul | salin untuk cerita baru |
| `entry.tsx` | komposisi "Contoh" dan "Sampul" | daftar cerita baru |
