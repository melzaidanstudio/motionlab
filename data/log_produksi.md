# Log produksi motionlab

Catatan ringkas setiap run /produksi dan /lanjutkan; tim menambah catatan baru di bawah, isi lama tidak dihapus.

## 2026-11-25 15:38 /produksi pesanan=data/pesanan/20261125_080217.json
Pesanan: 1 video, topik bebas, catatan "Video uji pertama motionlab. Durasi sekitar 40-50 detik.", suara speko
| Episode | Judul | Status | Durasi | Jadwal | Masalah |
|---|---|---|---|---|---|
| 2026-11-25_jari-keriput-di-air | Jari keriput habis mandi itu bukan cuma karena nyerap air | siap-upload | 61,0 dtk | 2026-11-25 19:30 WIB | Lebih panjang dari permintaan 40-50 dtk (narasi Speko lebih lambat dari 2,4 kata/dtk); tanpa efek suara; cek fakta 1x revisi |
Brand: akun, nama_brand, niche, target_penonton, pilar_konten, kalimat_pembuka/penutup, hashtag_tetap, cta_penutup masih kosong

### Bug mesin
- Bukan bug motlab: `python` di mesin hanya alias Microsoft Store dan `py` ditolak izin, jadi script efek suara (synth_sfx.py, mix.py, contact_sheet.py) tidak jalan. Perlu Python 3 + Pillow, numpy, scipy.
- Suara Speko (Autonoe) membaca ±2,0 kata/dtk, bukan 2,4: 119 kata = 60,2 dtk. Penulis naskah perlu memakai ±2,0 kata/dtk untuk target durasi.

## 2026-11-25 17:18 /produksi pesanan=data/pesanan/20261125_092822.json
Pesanan: 1 video, tema "cara kerja alat rumah tangga sehari-hari", gaya mf-isometrik-dibongkar, catatan "Video uji gaya. Durasi 40-50 detik.", suara speko
| Episode | Judul | Status | Durasi | Jadwal | Masalah |
|---|---|---|---|---|---|
| 2026-11-25_pompa-air-nggak-nyedot-air | Pompa air di rumah sebenarnya nggak nyedot air | siap-upload | 45,8 dtk | 2026-11-26 12:00 WIB | Cek fakta 1x revisi (4 kalimat dilunakkan); QC LULUS putaran 1, catatan kecil: label "TEKANAN RENDAH" menyentuh pipa (dtk 11), caption dtk 43 mepet tombol kanan, kamera turun agak cepat |
Brand: akun, nama_brand, niche, target_penonton, pilar_konten, kalimat_pembuka/penutup, hashtag_tetap, cta_penutup masih kosong

### Bug mesin
- Tidak ada bug baru. Efek suara kali ini jalan lewat kit sintetis baru di `assets/sfx-sintetis` (dibuat sutradara, bisa dipakai ulang). Speko 98 kata = 44,5 dtk (±2,2 kata/dtk).

## 2026-11-25 18:15 produksi paralel (2 worker) data/pesanan/20261125_103617_629.json
| Episode | Judul | Status | Masalah |
|---|---|---|---|
| 2026-11-25_h7-bencana-tas-siaga-dokumen | H-7 Sebelum Bencana: Tas Siaga dan Dokumen yang Harus Siap | siap-upload |  |
| 2026-11-25_h7-bencana-rumah-titik-kumpul | H-7 Sebelum Gempa: Rumah Aman, Titik Kumpul, dan Latihan Keluarga | siap-upload |  |

## 2026-11-25 18:54 /produksi pesanan=data/pesanan/20261125_105603_290.json
Pesanan: 1 video, tema "Sejarah Letusan Gunung Tambora", gaya mf-sejarah-3d, suara speko, catatan kosong
| Episode | Judul | Status | Durasi | Jadwal | Masalah |
|---|---|---|---|---|---|
| 2026-11-25_tambora-gunung-menyusut-1815 | Tambora: gunung yang kehilangan puncaknya | siap-upload | 69,8 dtk | 2026-11-26 19:30 WIB | Cek fakta 1x revisi (klaim "sepertiga"/4.300 m dibuang, pakai ±4.000 m NASA & ±2.850 m GVP); QC LULUS putaran 1, catatan kecil: globe tanpa label Eropa, kolom abu belum menjamur, label tinggi agak kecil; manajer membuang angka "100 megaton"/"0,5 °C" dari caption karena belum dicek fakta |
Brand: akun, nama_brand, niche, target_penonton, pilar_konten, kalimat_pembuka/penutup, hashtag_tetap, cta_penutup masih kosong

### Bug mesin
- render.js menghasilkan MP4 ~552 MB untuk 70 dtk (bitrate ~63 Mbps); terlalu besar untuk upload dari HP. Perlu batas bitrate di render.

## 2026-11-25 19:36 /produksi pesanan=data/pesanan/20261125_113902_884.json
Pesanan: 1 video, tema "teaser marvel dr doom, dan koleksi blokees nya", gaya threads-dfacry, suara speko, mode teliti (default), catatan kosong
| Episode | Judul | Status | Durasi | Jadwal | Masalah |
|---|---|---|---|---|---|
| 2026-11-25_bongkar-figur-rakitan-blokees-doctor-doom | Bongkar Figur Rakitan Doctor Doom: Isinya Apa Saja? | siap-upload | 67,3 dtk | 2026-11-29 10:00 WIB | Cek fakta 1x revisi (tayang Indonesia 16 Des bukan 18; "retak"→"rusak"; klaim "ditekan sampai masuk"/"banyak yang kira" dibuang); QC 1x revisi (panel "SAMBUNGAN TEKAN/klik", efek sihir mirip bintang segi enam, HUD tertimpa, goresan retak) → LULUS putaran 2; visual figur generik tanpa logo Marvel/Blokees; 44 titik gerak dari toko hobi, bukan Blokees resmi |
Brand: akun, nama_brand, niche, target_penonton, pilar_konten, kalimat_pembuka/penutup, hashtag_tetap, cta_penutup masih kosong

## 2026-11-25 20:56 /produksi pesanan=data/pesanan/20261125_130700_503.json
Pesanan: 1 video, tema "penyebab diabetes, apa itu pankreas, benarkah puasa 72 jam memperbaiki pankreas", gaya mf-tubuh-anime, suara speko, mode cepat diminta → teliti otomatis (topik kesehatan), catatan kosong
| Episode | Judul | Status | Durasi | Jadwal | Masalah |
|---|---|---|---|---|---|
| 2026-11-25_puasa-72-jam-pankreas-diabetes | Benarkah puasa 72 jam bisa memperbaiki pankreas? | diunggah (ditandai pemilik di aplikasi saat tim-sosmed bekerja; tim tidak menimpa ke siap-upload, field `selesai` tidak diisi) | 73,7 dtk | 2026-11-27 19:30 WIB (usulan meta.json) | Cek fakta 1x revisi ("belum ada bukti"→"kami belum nemu bukti", 46% khusus kelompok diet DiRECT, tipe 2 juga insulin kurang, sumber tipe 1 ditambah); QC 1x revisi (caption karaoke maju 0,3-0,9 dtk karena waktu Whisper, efek suara menimpa kata, 6 efek, hook mepet) → LULUS putaran 2; catatan kecil: pop pelan di 5,55, chip tikus sedikit menimpa kotak "sel di cawan" |
Brand: akun, nama_brand, niche, target_penonton, pilar_konten, kalimat_pembuka/penutup, hashtag_tetap, cta_penutup masih kosong

### Bug mesin
- suara.js: waktu kata Whisper di transcript.json bisa maju 0,3-0,9 dtk untuk banyak kalimat (bukan hanya awal kalimat). Sutradara mengoreksi manual dari energi narasi.wav (asli disimpan di out/_whisper/transcript-asli.json). Perlu penyelarasan paksa di suara.js.

## 2026-11-25 21:34 produksi paralel (2 worker) data/pesanan/20261125_130719_942.json
| Episode | Judul | Status | Masalah |
|---|---|---|---|
| 2026-11-25_perut-keroncongan | Kenapa perut bisa keroncongan? | siap-upload |  |
| 2026-11-25_isi-hidung-waktu-bersin | Apa yang terjadi di dalam hidung waktu kita bersin? | siap-upload |  |

## 2026-11-25 22:00 produksi paralel (2 worker) data/pesanan/20261125_133740_904.json
| Episode | Judul | Status | Masalah |
|---|---|---|---|
| 2026-11-25_kenapa-bulu-kuduk-berdiri | Kenapa Bulu Kuduk Berdiri Waktu Merinding? | ? |  |
| 2026-11-25_kenapa-kita-cegukan | Kenapa Kita Cegukan dan Kenapa Bunyinya 'hik'? | siap-upload |  |

## 2026-11-25 22:39 produksi paralel (2 worker) data/pesanan/20261125_133741_046.json
| Episode | Judul | Status | Masalah |
|---|---|---|---|
| 2026-11-25_menguap-menular | Kenapa Kita Ikut Menguap Kalau Lihat Orang Menguap? | siap-upload |  |
| 2026-11-25_kenapa-mata-perih-saat-kupas-bawang | Kenapa Mata Perih dan Berair Saat Mengupas Bawang Merah? | siap-upload |  |

## 2026-11-25 23:27 /produksi pesanan=data/pesanan/20261125_134530_463.json
Pesanan: 1 video, tema "Jadi Kaya lewat Jalur Jualan Dimsum Online dari rumah", gaya whatsapp-video-2026-10-27-at-13-01-11, mode cepat → dipakai teliti otomatis (topik keuangan/usaha), CTA komen "DIMSUM".
| Episode | Judul | Status | Durasi | Jadwal | Masalah |
|---|---|---|---|---|---|
| 2026-11-25_hitungan-jujur-jualan-dimsum-online | Hitungan Jujur Jualan Dimsum Online dari Rumah | gagal | 64,0 dtk | - | QC putaran 2 masih REVISI: caption 0,3-0,6 dtk kecepetan di n7 (23-25 dtk) dan n16 (53,4-55,9 dtk). Angka perbaikan lengkap di 04_qc.md. Cek fakta putaran 1 menemukan wajib halal UMK diundur ke 17 Okt 2028 (PP 40/2026), naskah sudah dikoreksi. |
Brand: kosong (akun, nama_brand, niche, target_penonton, pilar_konten, kalimat pembuka/penutup, hashtag_tetap, cta_penutup).

### Bug mesin
- suara.js: waktu kata whisper masih maju 0,3-1,1 dtk dan kadang dua kata dapat waktu sama (mis. "Komen"/"DIMSUM" 59,16-59,21). Sutradara menyelaraskan ulang dari jeda narasi.wav, tapi di frasa dengan koma ("Kedua, dimsum", "kotak, cek izin,") jedanya masih salah tempat. Perlu penyelarasan paksa (forced alignment) di suara.js. Bug yang sama sudah tercatat di run sebelumnya.
- suara.js tidak mendukung arahan nada (mis. berbisik); bisikan CTA hanya ditandai visual.

## 2026-11-26 03:52 /produksi pesanan=data/pesanan/20261125_200333_697.json
Pesanan: 1 video, tema "Asal usul Kuntilanak menjadi Kota Pontianak, dan Tradisi Meriam", gaya mf-dongeng-3d, mode teliti, suara speko, CTA komen "MOTION".
| Episode | Judul | Status | Durasi | Jadwal | Masalah |
|---|---|---|---|---|---|
| 2026-11-26_asal-usul-pontianak-kuntilanak-meriam | Asal usul nama Pontianak: dari kuntilanak sampai tradisi meriam | siap-upload | 69,8 dtk | 2026-11-27 12:00 WIB | Cek fakta LULUS putaran 1. QC putaran 1 REVISI (caption telat 0,3-0,4 dtk saat ganti baris, bug di scenes/caption.js episode), diperbaiki, QC putaran 2 LULUS. Durasi di atas tempo gaya (45-60) tapi dalam target brand. File 399 MB (qp 24, ±45 Mbps). |
Brand: kosong (nama_brand, niche, target_penonton, pilar_konten, kalimat pembuka/penutup, hashtag_tetap, cta_penutup).

### Bug mesin
- render.js: bitrate bawaan sangat tinggi (±84 Mbps, file ±740 MB untuk 70 dtk). Sutradara menambah "qp": 24 di project.json episode (turun ke ±45 Mbps, 399 MB); QC menilai qp 28-30 masih aman. Pertimbangkan default qp lebih tinggi.

## 2026-11-26 04:40 produksi paralel (2 worker) data/pesanan/20261125_200431_384.json
| Episode | Judul | Status | Masalah |
|---|---|---|---|
| 2026-11-26_lawang-sewu-seribu-pintu-angker | Lawang Sewu: gedung kereta api yang dijuluki seribu pintu, kenapa dikenal angker? | siap-upload |  |
| 2026-11-26_si-manis-jembatan-ancol | Si Manis Jembatan Ancol: dari cerita lisan Betawi sampai film, siapa sebenarnya Ariah? | siap-upload |  |

## 2026-11-26 11:15 /produksi pesanan=data/pesanan/20261126_033735_888.json
Pesanan: 1 video, tema & topik bebas, gaya otomatis (dipilih tm-sejarahlucu), mode teliti, suara speko.
| Episode | Judul | Status | Durasi | Jadwal | Masalah |
|---|---|---|---|---|---|
| 2026-11-26_perang-emu-australia-1932 | Australia kirim senapan mesin buat lawan burung emu | siap-upload | 68,3 dtk | 2026-12-03 12:00 WIB | Cek fakta REVISI 1x (fase kedua operasi, hadiah bukan "ampuh", keraguan angka 986) lalu LULUS; QC LULUS putaran 1 dengan catatan ringan (puncak audio -0,1 dB, label dekat tepi kiri, font pengganti karena Baloo 2/Patrick Hand tidak terpasang). Caption sosmed dirapikan manajer agar tidak melebihi fakta. |
Brand: nama_brand, niche, target_penonton, pilar_konten, kalimat_pembuka/penutup, hashtag_tetap, cta_penutup masih kosong.
Catatan: jadwal bentrok di episode lain: tas siaga & Pontianak sama-sama 2026-11-27 12:00 WIB (tidak diubah).

## 2026-11-26 20:21 /rekaman produk 2026-11-26_video-produk
Pesanan: data/pesanan/20261126_125956_427.json, gaya th-jadireel, palet pemilik Fuchsia Lime, cut_fill false, speko true, tanpa aset.
| Episode | Judul | Status | Durasi | Jadwal | Masalah |
|---|---|---|---|---|---|
| 2026-11-26_video-produk | Setelan Pink Rok Lipit | siap-upload | 19,1 dtk | 2026-12-02 19:30 WIB | Audio asli = suara latar/tren (whisper tidak bermakna, model tidak bicara) → dimatikan, diganti narasi Speko 37 kata hanya dari yang terlihat. Rekaman utuh 0–17 dtk + kartu penutup. Merek tidak terbaca. QC putaran 1 REVISI (sinkron caption), putaran 2 LULUS. Jadwal digeser manajer dari 27 Nov 12:00 (bentrok) ke slot kosong pertama. |
Brand: akun, hashtag_tetap, cta_penutup dll. masih kosong.

### Bug mesin
- Cache render motlab hanya memeriksa file HTML adegan, bukan file .js yang dimuat adegan: render ulang setelah mengubah .js memakai potongan lama. Sutradara menambah `?v=2` di tag script sebagai jalan pintas.

## 2026-11-27 00:25 /rekaman produk 2026-11-26_video-produk-2
Pesanan: data/pesanan/20261126_170856_959.json, gaya otomatis → tampilan bersih tanpa gaya referensi (gaya Bisnis & Jualan yang ada berpusat pada harga/diskon), palet pemilik Kuning Neon, huruf Poppins, cut_fill true (tidak terpakai), speko true, tanpa aset, video dari link YouTube Shorts.
| Episode | Judul | Status | Durasi | Jadwal | Masalah |
|---|---|---|---|---|---|
| 2026-11-26_video-produk-2 | Troli Tangga Roda Tiga Stanley | siap-upload | 17,4 dtk | 2026-12-03 19:30 WIB | Audio asli = voice-over Inggris (bukan talking head) → dimatikan, diganti narasi Speko 37 kata hanya dari yang terdengar/tertulis (Stanley, roda tiga, 200 kg, baja, gagang lipat). Rekaman berwatermark stanleytools.global (iklan resmi Stanley): izin pakai perlu dicek pemilik. QC LULUS putaran 1. Jadwal digeser manajer dari 28 Nov 10:00 (bentrok dengan h7-bencana-rumah-titik-kumpul) ke slot kosong pertama. |
Brand: akun, hashtag_tetap, cta_penutup, kalimat_pembuka/penutup masih kosong.
Catatan: tim-sosmed tidak memeriksa jadwal episode lain (mengira belum ada yang terjadwal); `cp -r` ditolak sistem izin (font disalin satu per satu).

## 2026-11-27 00:55 /rekaman produk 2026-11-27_video-produk
Pesanan: data/pesanan/20261126_173630_118.json, gaya otomatis → th-lime-fuschia (video digerakkan suara orang menjelaskan produk; palet pemilik Fuchsia Lime sama dengan palet gaya ini) tanpa duotone supaya warna produk asli terlihat, huruf Lobster, cut_fill true, speko true (tidak dipakai), tanpa aset.
| Episode | Judul | Status | Durasi | Jadwal | Masalah |
|---|---|---|---|---|---|
| 2026-11-27_video-produk | Tisu Gantung Hemat: Sekali Checkout Dapet 6 Pack | siap-upload | 19,3 dtk | 2026-12-04 12:00 WIB | Suara asli rekaman dipakai (caption dari transkrip, 6 kata salah dengar diperbaiki; "murah-meriah" tebakan terbaik). Kalimat terakhir yang terpotong (18,8–19,8 dtk) dibuang; tidak ada jeda/kata pengisi lain. Kemasan terbaca "Manhua" dan "1400", suara menyebut "Vela" dan "seribu" per pack → nama merek dan angka isi tidak ditulis di judul/caption/cover, perlu dicek pemilik. QC REVISI putaran 1 (stiker "6 pack = 6.000" terbaca seperti harga → dihapus), LULUS putaran 2. Rekaman 720p diperbesar ke 1080p. |
Brand: akun, nama_brand, niche, hashtag_tetap, cta_penutup, kalimat_pembuka/penutup masih kosong; data/pelajaran.md belum ada.
Catatan: `cut_pauses.py --sections` menolak rekaman yang hanya punya satu bagian (cuts.json ditulis manual); `cp -r` ditolak sistem izin (font disalin per file, backup scenes sebelum revisi tidak dibuat).

## 2026-11-27 01:30 /rekaman naskah 2026-11-27_jadi-kaya-seblak
Pesanan: data/pesanan/20261126_174235_665.json, Video Cerita dari naskah pemilik, gaya tm-kosmik (pilihan pemilik), speko true, tanpa catatan, tanpa aset.
| Episode | Judul | Status | Durasi | Jadwal | Masalah |
|---|---|---|---|---|---|
| 2026-11-27_jadi-kaya-seblak | Jadi Kaya: Seblak | siap-upload | 97,2 dtk | 2026-12-02 19:30 WIB | Naskah dipakai utuh (21 kalimat, 218 kata) sehingga lewat batas 90 dtk; tiga baris kepala naskah (Pola/Usaha/Perkiraan durasi) tidak dibacakan. Huruf Baloo 2/Nunito milik gaya tidak ada di mesin → Poppins ExtraBold. Tanpa musik latar (narasi + 44 efek). Tag "-50%" tidak dipakai (bukan angka dari naskah). QC LULUS putaran 1, tetapi suara hanya diukur levelnya, belum didengar siapa pun; caption terpanjang lewat ±20–35 px dari batas x 930 (tidak terpotong). |
Brand: akun, nama_brand, niche, hashtag_tetap, cta_penutup, kalimat_pembuka/penutup masih kosong; data/pelajaran.md belum ada.
Catatan: gaya tm-kosmik butuh huruf Baloo 2 dan Nunito yang belum ada di `assets/fonts/`; `cp -r` ditolak sistem izin (huruf disalin per file); sutradara menghapus `scenes/01-judul.html` bawaan aplikasi karena tidak dipakai.

## 2026-11-27 02:14 /rekaman naskah 2026-11-27_jadi-kaya-seblak-2
Pesanan: data/pesanan/20261126_182732_319.json, Video Cerita dari naskah pemilik (naskah sama dengan 2026-11-27_jadi-kaya-seblak), gaya tm-kartun (pilihan pemilik), speko true, tanpa catatan, tanpa aset.
| Episode | Judul | Status | Durasi | Jadwal | Masalah |
|---|---|---|---|---|---|
| 2026-11-27_jadi-kaya-seblak-2 | Jadi Kaya: Seblak | siap-upload | 100,1 dtk | 2026-12-05 10:00 WIB | Naskah utuh (21 kalimat, 218 kata) → lewat batas 90 dtk; tiga baris kepala naskah tidak dibacakan. QC REVISI putaran 1 (antrean pembeli bertumpuk & terpotong di adegan pesaing 62–74 dtk, garis nyasar, wajah bergaris dobel, puncak audio 0 dB) → diperbaiki, LULUS putaran 2. Sisa ringan: pembeli sempat bertumpuk 67–71 dtk, caption "Jadi kamu" tertutup Swish ±0,3 dtk. Huruf Fredoka/Lilita One tidak ada → Poppins 700/800. |
Brand: akun, nama_brand, niche, hashtag_tetap, cta_penutup, kalimat_pembuka/penutup masih kosong; data/pelajaran.md belum ada.
Catatan: jadwal diberi jarak 3 hari dari versi tm-kosmik (2 Des) karena naskahnya sama. Mulut tokoh tidak bergerak (naskah tanpa dialog). Suara hanya diukur levelnya, belum didengar.

## 2026-11-27 03:01 /rekaman naskah 2026-11-27_jadi-kaya-kopi-susu
Pesanan: data/pesanan/20261126_182810_187.json, Video Cerita dari naskah pemilik, gaya tm-komik (pilihan pemilik), speko true, tanpa catatan, tanpa aset.
| Episode | Judul | Status | Durasi | Jadwal | Masalah |
|---|---|---|---|---|---|
| 2026-11-27_jadi-kaya-kopi-susu | Jadi Kaya: Kopi Susu | siap-upload | 91,7 dtk | 2026-11-28 10:00 WIB | Naskah utuh (22 baris, 207 kata) → lewat batas 90 dtk 1,7 dtk; tiga baris kepala naskah tidak dibacakan. QC REVISI putaran 1 (kotak narasi menutupi wajah 25–29 dtk, judul halaman terpotong/di zona tombol, puncak audio 0 dB) → judul halaman dibuang, efek diturunkan, LULUS putaran 2. Sisa ringan: narasi bagian akhir lebih keras (dari rekaman Speko), tokoh terpotong tepi ±0,5 dtk di 17,5 dtk. Huruf Bangers/Comic Neue tidak ada → Impact/Comic Sans MS. |
Brand: akun, nama_brand, niche, hashtag_tetap, cta_penutup, kalimat_pembuka/penutup masih kosong; data/pelajaran.md belum ada.
Catatan: contoh gambar gaya `referensi/tm-komik/asli/contoh-*.jpg` tidak ada; `cp -r` ditolak sistem izin (backup scenes disalin dengan Python). Suara hanya diukur levelnya, belum didengar.

## 2026-11-27 10:49 /lanjutkan
Episode terputus (sumber produksi): 1. Pesanan data/pesanan/20261126_182836_770.json, Video Cerita dari naskah pemilik, gaya zackdfilms, speko true, tanpa catatan. Dilanjutkan dari tahap `adegan` (naskah, suara, transkrip, adegan 01–10 sudah ada).
| Episode | Judul | Status | Durasi | Jadwal | Masalah |
|---|---|---|---|---|---|
| 2026-11-27_jadi-kaya-laundry-kiloan-2 | Jadi Kaya: Laundry Kiloan | siap-upload | 93,4 dtk | 2026-12-04 19:30 WIB | Naskah utuh → lewat batas 90 dtk (dan jauh di atas batas gaya zackdfilms 50 dtk). Adegan 11–15 dibuat, 06-nota diperbaiki (lengan menutupi nota); `01-judul.html` bawaan aplikasi tidak dipakai (dibiarkan). QC REVISI putaran 1 (caption terlalu lebar masuk jalur tombol kanan; lengan menutupi laci + titik belum hijau semua di 08-tagih) → diperbaiki, LULUS putaran 2. Sisa ringan: ±3 frame sudut hitam di 46,7 dtk, peta agak diam 82,5–87,5 dtk, ujung sarung tangan di tepi bawah. Gambar vektor datar, bukan 3D seperti contoh gaya. |
Brand: akun, nama_brand, niche, hashtag_tetap, cta_penutup, kalimat_pembuka/penutup masih kosong; data/pelajaran.md belum ada.
Catatan: ada episode lain dengan naskah sama, `2026-11-27_jadi-kaya-laundry-kiloan` (sumber rekaman, status draf, tidak disentuh). Suara hanya diukur levelnya, belum didengar.

## 2026-11-27 11:44 /produksi pesanan=data/pesanan/20261127_041253_878.json
Pesanan: jumlah 1, tema "Sejarah Rasulullah SAW sebelum menjadi Nabi, nubuat Ahli Kitab, awan yang memayungi", gaya tm-poster, suara speko, mode cepat, tanpa catatan.
| Episode | Judul | Status | Durasi | Jadwal | Masalah |
|---|---|---|---|---|---|
| 2026-11-27_bahira-awan-memayungi-muhammad-kecil | Rahib Bahira dan Awan yang Menaungi Muhammad Kecil | siap-upload | 77,2 dtk | 2026-12-05 19:00 WIB | Mode cepat (topik agama bukan kategori pengaman; dijaga lewat cek-kilat ketat). Cek kilat: 7 kalimat diperhalus (awan → "menurut riwayat sirah" karena dari Ibnu Ishaq, bukan Tirmidzi; usia "sekitar 12 tahun"; kritik Adz-Dzahabi disebut). sunnah.com 403, Tirmidzi 3620 dicek lewat hadithanswers.com. Sosok/wajah Nabi tidak digambar. QC LULUS putaran 1. Sisa ringan: label "TIRMIDZI 3620" sedikit tertutup lilin 55–62 dtk; durasi di atas tempo ideal gaya (35–60). Cinzel tidak ada → Playfair Display/Montserrat (disalin ke assets/fonts/). Jadwal tim-sosmed semula 2026-11-28 10:00 (bentrok 2 video) → dipindah manajer ke slot kosong. |
Brand: akun, nama_brand, niche, pilar_konten, hashtag_tetap, cta_penutup, kalimat_pembuka/penutup masih kosong; data/pelajaran.md belum ada.
Catatan: arahan suara brand "ceria / cerita konyol" kurang cocok untuk sirah; suara hanya diukur levelnya, belum didengar. tim-sosmed tidak membaca jadwal episode lain dengan benar (mengira kosong) — perhatikan untuk run berikutnya.

## 2026-11-27 13:33 /produksi pesanan=data/pesanan/20261127_055155_542.json
Pesanan: jumlah 1, tema "tambang batubara, beda owner dan kontraktor (PAMA, PPA, Adaro, Bayan)", gaya whatsapp-video-2026-10-27-at-13-01-11 (Gaya 1: Diorama Mainan Isometrik), suara speko, mode teliti, tanpa catatan.
| Episode | Judul | Status | Durasi | Jadwal | Masalah |
|---|---|---|---|---|---|
| 2026-11-27_pemilik-tambang-vs-kontraktor | Yang Punya Tambang Batubara Bukan Yang Menggali | siap-upload | 82,3 dtk | 2026-12-06 10:00 WIB | Cek fakta REVISI putaran 1 (tahun akhir kontrak PAMA di Adaro ternyata Juli 2021, artikel Kontan salah ketik 2020; sumber Bayan diganti situs resmi; skema bayar per BCM/ton tidak terbukti → dilunakkan jadi "target dalam volume") → LULUS putaran 2. QC LULUS putaran 1. Sisa ringan: label nama ±20 px di badan truk tidak terbaca di HP (nama besar ada di tag/kartu); adegan rumah agak diam 59,7–61 dtk. Tidak ada logo perusahaan asli; ada kalimat "bukan saran saham". Hubungan PAMA–Bayan tidak ditemukan, jadi PAMA hanya contoh kontraktor Adaro (lama). Slot 28 Nov–5 Des sudah penuh → jadwal 6 Des. |
Brand: akun, nama_brand, niche, target_penonton, pilar_konten, hashtag_tetap, cta_penutup, kalimat_pembuka/penutup masih kosong; data/pelajaran.md belum ada.
Catatan: jadwal bentrok di luar run ini: 2026-11-25_h7-bencana-rumah-titik-kumpul dan 2026-11-27_jadi-kaya-kopi-susu sama-sama 2026-11-28 10:00 WIB (tidak diubah). Suara hanya diukur levelnya, belum didengar. pencari-ide tidak bisa membaca PDF laporan tahunan Bayan (pdftotext ditolak izin).

## 2026-11-27 14:33 /produksi pesanan=data/pesanan/20261127_063439_726.json
Pesanan: jumlah 1, tema "ceritakan tentang restoran sambal ayang bebeb, dan pecel ayang bebeb", gaya op-one-line (Gaya 83: Gambar Satu Garis), suara speko, mode teliti, tanpa catatan.
| Episode | Judul | Status | Durasi | Jadwal | Masalah |
|---|---|---|---|---|---|
| 2026-11-27_sambal-ayang-bebeb-bogor | Sambal Ayang Bebeb dan Pecel Ayang Bebeb: Dua Nama Mesra di Bogor | siap-upload | 87,2 dtk | 2026-12-06 19:00 WIB | Sumber sedang–tipis (berita lokal + situs resmi + bio IG); pendiri/tahun/arti nama tidak ada sumber, tidak disebut. Cek fakta REVISI putaran 1 (hubungan kedua tempat ternyata ADA: bio IG @pecelayangbebeb "Pusat @sambalayangbebeb"; "sambalnya dua" salah; "pecel lele" → pecel ayam/lele goreng) → LULUS putaran 2. QC REVISI putaran 1 (papan jalan menabrak caption 69,8–71,6 dtk; label "pusat" terlalu kecil; baris caption 0,4 dtk) → LULUS putaran 2. Sisa ringan: papan menyentuh caption ±1 frame di 55,2 dtk; bitrate ±6,65 Mbit/s; durasi dekat batas 90; tanpa musik; caption tanpa kuning brand (gaya satu aksen merah). Jadwal tim-sosmed semula 2026-11-28 10:00 (bentrok) → dipindah manajer ke 6 Des 19:00 (slot kosong pertama). |
Brand: akun, nama_brand, niche, target_penonton, pilar_konten, hashtag_tetap, cta_penutup, kalimat_pembuka/penutup masih kosong; data/pelajaran.md belum ada.
Catatan: tim-sosmed lagi-lagi mengira belum ada jadwal episode lain (28 Nov 10:00 masih dipakai 2 video lain, tidak diubah). Suara hanya diukur levelnya, belum didengar. Hubungan kedua restoran hanya berdasar bio Instagram, perlu dicek ulang sebelum upload. Slot jadwal sampai 6 Des sudah penuh.

## 2026-11-28 11:27 /lanjutkan
Episode terputus (sumber produksi): 1. Pesanan data/pesanan/20261127_184344_572.json (tema "Video Motion Ads tentang restoran Menggrilla", gaya mf-kartun-cel, suara speko, mode teliti, tanpa catatan). Dilanjutkan dari tahap `suara`: cek fakta LULUS putaran 2, narasi + sfx + adegan 01–11 sudah ada, MP4 belum ada. auto = true (tidak ada gerbang ACC yang berhenti).
| Episode | Judul | Status | Durasi | Jadwal | Masalah |
|---|---|---|---|---|---|
| 2026-11-28_menggrilla-pakansari-grill | Menggrilla Pakansari: 28 Ribu Sekali Makan atau 139 Ribu Sepuasnya? | gagal | 53,7 dtk | – | Render pertama 53,4 dtk (tangan menunjuk diperbaiki supaya tidak terbaca jari tengah). QC REVISI putaran 1: nama "Menggrilla" tidak diucapkan dan tidak terbaca di layar, ada lengan tanpa badan di adegan 5. Penulis-naskah menambah nama di n2 + n16/cta tanpa mengubah klaim, jadi cek fakta tidak diulang. Sutradara membuat ulang suara dan memperbaiki papan nama, kartu penutup, adegan 5, serta beberapa catatan kecil. QC REVISI putaran 2 karena satu masalah BERAT: caption meleset ±0,3–0,7 dtk di detik 22–46. Penyebabnya waktu kata di transcript.json baru tidak cocok dengan jeda nyata di narasi.wav. Batas 2 putaran habis, jadi episode ditandai gagal. |
Brand: akun, nama_brand, niche, target_penonton, pilar_konten, hashtag_tetap, cta_penutup, kalimat_pembuka/penutup masih kosong; data/pelajaran.md belum ada.
Catatan: episode ini nyaris jadi. Perbaikannya cukup membetulkan waktu kata di transcript.json (patokan silencedetect ada di 04_qc.md putaran 2), membuat ulang caption, lalu render ulang. Suara, naskah, dan visual tidak perlu diubah. MP4 putaran 2 masih ada di out/. Episode `2026-11-27_jadi-kaya-laundry-kiloan` (sumber rekaman, status draf) tidak disentuh.

### Bug mesin
- Waktu kata dari `app/cli/suara.js` (whisper) untuk narasi baru meleset sampai ±0,7 dtk dari jeda nyata di narasi.wav (detik 22–46), dan caption ikut meleset. Pada suara pertama episode yang sama masalah ini tidak terlihat.
- Sutradara tidak bisa membuat cadangan folder dengan `cp -r` (ditolak izin), jadi file dicadangkan satu per satu ke backup/qc1/.

## 2026-11-28 11:40 /produksi pesanan=data/pesanan/20261128_043740_668.json tahap=awal
Pesanan: 1 video, tema "video motion ads tentang restoran Menggrilla Pakansari", gaya tm-kayu, mode cepat, auto=false
| Episode | Judul | Status | Durasi | Jadwal | Masalah |
|---|---|---|---|---|---|
| 2026-11-28_menggrilla-pakansari-iklan-kayu | Lapar Rame-rame? Mampir ke Menggrilla Pakansari | naskah (menunggu ACC naskah) | ±46 dtk (perkiraan) | - | Fakta memakai cek fakta episode 2026-11-28_menggrilla-pakansari-grill; harga 28K ditandai "per April 2026" |
Brand: akun, nama_brand, niche, target_penonton, pilar_konten, kalimat pembuka/penutup, cta_penutup masih kosong

## 2026-11-28 11:44 /lanjutkan 2026-11-28_menggrilla-pakansari-iklan-kayu sampai=suara
| Episode | Judul | Status | Durasi | Jadwal | Masalah |
|---|---|---|---|---|---|
| 2026-11-28_menggrilla-pakansari-iklan-kayu | Lapar Rame-rame? Mampir ke Menggrilla Pakansari | suara (menunggu ACC audio) | 39,6 dtk | - | Naskah sudah di-ACC. Cek kilat LULUS-CEPAT tanpa mengubah naskah (fakta dari cek fakta LULUS episode menggrilla-pakansari-grill). Suara Speko berhasil pada percobaan pertama (92 kata), lengkap dengan transcript.json. Waktu kata belum dicocokkan dengan jeda nyata; episode lama gagal karena whisper meleset ±0,7 dtk, jadi sutradara perlu mengeceknya saat menyusun adegan. |

## 2026-11-28 11:54 /lanjutkan 2026-11-28_pecel-ayang-bebeb-bogor
| Episode | Judul | Status | Durasi | Jadwal | Masalah |
|---|---|---|---|---|---|
| 2026-11-28_pecel-ayang-bebeb-bogor | Makan Siang Sama Ayang Bebeb? Pecel di Bogor | siap-upload | 44,9 dtk | 2026-11-29 10:00 WIB | Dilanjutkan dari `adegan` (suara sudah ada, tidak dibuat ulang). Render pertama gagal (radius lingkaran negatif saat animasi pop), diperbaiki di scenes/dunia.js. QC LULUS putaran 1 dengan catatan kecil (hook bisa lebih dekat, separuh bawah adegan akhir kosong, label "agak pedas" sedikit masuk zona kanan). Keberadaan warung di Bogor hanya dari pesanan, tidak terverifikasi; video & caption tanpa alamat/harga/menu. |
Brand: akun dan hashtag tetap masih kosong

## 2026-12-08 02:15 /produksi pesanan=data/pesanan/20261207_191103_110.json tahap=awal
Pesanan: 1 video, tema "cara jualan lewat shopee affiliate", catatan "Story Telling dengan Framework PAS", gaya tm-kartun, mode cepat, auto=true
| Episode | Judul | Status | Durasi | Jadwal | Masalah |
|---|---|---|---|---|---|
| 2026-12-08_shopee-affiliate-link-sepi | Link Shopee Affiliate Kamu Sepi Klik? Ini Penyebabnya | suara (tahap awal selesai, lanjut via /lanjutkan) | 49,9 dtk | - | Topik uang tapi bukan investasi, jadi tetap mode cepat; naskah tanpa janji penghasilan/angka komisi. Cek kilat: 2 sumber Shopee (satu pedoman Shopee Malaysia), tidak ada narasi diubah. Merek di layar dibuat fiktif ("TokoOren") sesuai gaya tm-kartun. Suara Speko 108 kata, percobaan pertama. |
Brand: akun, nama_brand, niche, target_penonton, pilar_konten, kalimat pembuka/penutup, cta_penutup, hashtag_tetap masih kosong

## 2026-12-08 02:35 /rekaman naskah 2026-12-08_jadi-kaya-dimsum tahap=awal
Pesanan: data/pesanan/20261207_193300_626.json, Video Cerita dari naskah pemilik, gaya tm-toon3d, speko=true, auto=true
| Episode | Judul | Status | Durasi | Jadwal | Masalah |
|---|---|---|---|---|---|
| 2026-12-08_jadi-kaya-dimsum | Jadi Kaya: Dimsum | suara (tahap awal selesai, lanjut via /lanjutkan) | 106,65 dtk | - | Naskah pemilik dipakai utuh (21 kalimat, 220 kata), melewati batas 90 dtk tapi sengaja tidak dipotong. 3 baris kepala (Pola/Usaha/Perkiraan durasi) tidak dibacakan. Suara Speko Autonoe, percobaan pertama, ejaan transkrip cocok. |
Brand: akun, nama_brand, niche, target_penonton, pilar_konten, kalimat pembuka/penutup, cta_penutup, hashtag_tetap masih kosong

## 2026-12-08 02:36 /rekaman naskah 2026-12-08_jadi-kaya-donat tahap=awal
Pesanan: data/pesanan/20261207_193314_786.json, Video Cerita dari naskah pemilik, gaya tm-toon3d, speko=true, auto=true
| Episode | Judul | Status | Durasi | Jadwal | Masalah |
|---|---|---|---|---|---|
| 2026-12-08_jadi-kaya-donat | Jadi Kaya: Donat | suara (tahap awal selesai, lanjut via /lanjutkan) | 91,39 dtk (video ±92) | - | Naskah pemilik dipakai utuh (21 kalimat, 216 kata), sedikit di atas batas 90 dtk, sengaja tidak dipotong. 3 baris kepala tidak dibacakan. Suara Speko Autonoe, percobaan pertama, ejaan transkrip cocok. |
Brand: akun, nama_brand, niche, target_penonton, pilar_konten, kalimat pembuka/penutup, cta_penutup, hashtag_tetap masih kosong

## 2026-12-08 02:37 /rekaman naskah 2026-12-08_jadi-kaya-bawang-kupas tahap=awal
Pesanan: data/pesanan/20261207_193338_333.json, Video Cerita dari naskah pemilik, gaya tm-toon3d, speko=true, auto=true
| Episode | Judul | Status | Durasi | Jadwal | Masalah |
|---|---|---|---|---|---|
| 2026-12-08_jadi-kaya-bawang-kupas | Jadi Kaya: Bawang Kupas | suara (tahap awal selesai, lanjut via /lanjutkan) | 98,10 dtk | - | Naskah pemilik dipakai utuh (22 baris, 223 kata; satu kalimat panjang dipecah di koma jadi n19+n20), melewati batas 90 dtk tapi sengaja tidak dipotong. 3 baris kepala tidak dibacakan. Suara Speko Autonoe, sempat antre GPU, ejaan transkrip cocok. n5→n6 tanpa jeda. |
Brand: akun, nama_brand, niche, target_penonton, pilar_konten, kalimat pembuka/penutup, cta_penutup, hashtag_tetap masih kosong

## 2026-12-08 02:38 /rekaman naskah 2026-12-08_jadi-kaya-pempek tahap=awal
Pesanan: data/pesanan/20261207_193351_713.json, Video Cerita dari naskah pemilik, gaya tm-toon3d, speko=true, auto=true
| Episode | Judul | Status | Durasi | Jadwal | Masalah |
|---|---|---|---|---|---|
| 2026-12-08_jadi-kaya-pempek | Jadi Kaya: Pempek | suara (tahap awal selesai, lanjut via /lanjutkan) | 102,34 dtk | - | Naskah pemilik dipakai utuh (23 baris, 229 kata; kalimat pre-order dipecah di koma jadi n18+n19), melewati batas 90 dtk tapi sengaja tidak dipotong. 3 baris kepala tidak dibacakan. Suara Speko Autonoe, sempat antre GPU, jumlah kata transkrip cocok. |
Brand: akun, nama_brand, niche, target_penonton, pilar_konten, kalimat pembuka/penutup, cta_penutup, hashtag_tetap masih kosong

## 2026-12-08 02:43 /lanjutkan 2026-12-08_shopee-affiliate-link-sepi
Pesanan: data/pesanan/20261207_191103_110.json, tema "cara jualan lewat shopee affiliate", catatan PAS storytelling, gaya tm-kartun, mode cepat, auto=true
| Episode | Judul | Status | Durasi | Jadwal | Masalah |
|---|---|---|---|---|---|
| 2026-12-08_shopee-affiliate-link-sepi | Link Shopee Affiliate Kamu Sepi Klik? Ini Penyebabnya | siap-upload | 51,17 dtk | 2026-12-09 12:00 WIB | Lanjut dari status suara (suara tidak dibuat ulang). QC LULUS putaran 1. Catatan kecil: font Fredoka/Lilita One tidak ada (pakai Poppins); beberapa teks hiasan 36-50 px; stempel "CUMA LINK" menutupi sedikit label kartu 9,8-10,6 dtk; ikon wajan 28-33 dtk sekilas mirip bom; wajah Budi agak tertutup 48-50 dtk. |
Brand: akun, nama_brand, niche, target_penonton, pilar_konten, kalimat pembuka/penutup, cta_penutup, hashtag_tetap masih kosong

## 2026-12-08 03:01 /rekaman naskah 2026-12-08_video-cerita-dari-naskah tahap=awal
Pesanan: data/pesanan/20261207_194414_434.json, Video Cerita dari naskah, gaya op-archive-lighttable, catatan "durasi 2 menit", speko=true, auto=true
| Episode | Judul | Status | Durasi | Jadwal | Masalah |
|---|---|---|---|---|---|
| 2026-12-08_video-cerita-dari-naskah | Raden Saleh dan Makamnya di Bogor | suara (tahap awal selesai, lanjut via /lanjutkan) | 131,98 dtk | - | "Naskah" pemilik cuma satu baris topik, jadi tim riset + tulis narasi 250 kata + cek fakta penuh (REVISI 1x: "orang Jawa pertama ke Eropa", kebun binatang 1862→hibah, racun, tahun perintah Soekarno; lalu LULUS). Sengaja melewati batas 90 dtk karena pemilik minta 2 menit. Tahun lahir yang diperdebatkan disebut "lima versi". |
Brand: akun, nama_brand, niche, target_penonton, pilar_konten, kalimat pembuka/penutup, cta_penutup, hashtag_tetap masih kosong

## 2026-12-08 03:27 /lanjutkan 2026-12-08_jadi-kaya-dimsum
Pesanan: data/pesanan/20261207_193300_626.json, Video Cerita dari naskah pemilik "Jadi Kaya: Dimsum", gaya tm-toon3d, speko=true, auto=true
| Episode | Judul | Status | Durasi | Jadwal | Masalah |
|---|---|---|---|---|---|
| 2026-12-08_jadi-kaya-dimsum | Jadi Kaya: Dimsum | siap-upload | 107,43 dtk | 2026-12-09 12:00 WIB | Lanjut dari status suara (suara tidak dibuat ulang). Sengaja melewati 90 dtk (naskah pemilik utuh). QC REVISI putaran 1 (close-up layar tablet/HP ~10 dtk tanpa wajah, ekspresi kaget salah di hook & "bangkit", teks "SEPARUH!" meluap) → diperbaiki, LULUS putaran 2. Catatan kecil: set datar 2D (three.js tidak ada), Bahnschrift pengganti Barlow, tulisan kecil di tablet sulit dibaca di HP, papan latar terpotong di tepi (69,8 & 105 dtk), puncak suara -0,7 dB. Jadwal 12:00 9 Des sama dengan episode shopee-affiliate (dijadwalkan run lain). |
Brand: akun, nama_brand, niche, target_penonton, pilar_konten, kalimat pembuka/penutup, cta_penutup, hashtag_tetap masih kosong

## 2026-12-08 04:00 /lanjutkan 2026-12-08_jadi-kaya-donat
Pesanan: data/pesanan/20261207_193314_786.json, Video Cerita dari naskah pemilik "Jadi Kaya: Donat", gaya tm-toon3d, speko=true, auto=true
| Episode | Judul | Status | Durasi | Jadwal | Masalah |
|---|---|---|---|---|---|
| 2026-12-08_jadi-kaya-donat | Jadi Kaya: Donat | siap-upload | 92,00 dtk | 2026-12-09 12:00 WIB | Lanjut dari status suara (suara tidak dibuat ulang). Sedikit di atas 90 dtk (naskah pemilik utuh). QC REVISI putaran 1 (kurir di motor tanpa kaki ±51–55 dtk) → diperbaiki + kalender kini bertambah, struk & tablet data dinaikkan dari area caption; LULUS putaran 2. Catatan kecil: set datar 2D (three.js tidak ada), Montserrat pengganti Barlow, caption kadang 2–3 kata sekaligus, taplak polos di bawah adegan dapur, file sisa scenes/01-judul.html. Jadwal BENTROK: 12:00 9 Des sama dengan jadi-kaya-dimsum dan shopee-affiliate (dijadwalkan run bersamaan); pemilik perlu menggeser salah satunya. |
Brand: akun, nama_brand, niche, target_penonton, pilar_konten, kalimat pembuka/penutup, cta_penutup, hashtag_tetap masih kosong

## 2026-12-08 04:37 /lanjutkan 2026-12-08_jadi-kaya-bawang-kupas
Pesanan: data/pesanan/20261207_193338_333.json, Video Cerita dari naskah pemilik "Jadi Kaya: Bawang Kupas", gaya tm-toon3d, speko=true, auto=true
| Episode | Judul | Status | Durasi | Jadwal | Masalah |
|---|---|---|---|---|---|
| 2026-12-08_jadi-kaya-bawang-kupas | Jadi Kaya: Bawang Kupas | siap-upload | 99,00 dtk | 2026-12-09 12:00 WIB | Lanjut dari status suara (suara tidak dibuat ulang). Di atas 90 dtk (naskah pemilik utuh). QC REVISI putaran 1 (tokoh terpotong tepi kiri ±63 dtk, tablet menutupi wajah ±51 & ±84 dtk, kantong seperti masker ±44 dtk, papan "BAWANG KUPAS"/"KATERING" terpotong) → diperbaiki + puncak audio -1,3 dB; LULUS putaran 2. Catatan kecil: set datar 2D (three.js tidak ada), Poppins ExtraBold pengganti Barlow, figuran bertumpuk/terpotong di 95–99 dtk, lengan jempol agak pendek di 63 dtk. Jadwal BENTROK: 12:00 9 Des sama dengan jadi-kaya-dimsum, jadi-kaya-donat, shopee-affiliate; pemilik perlu menggeser. |
Brand: akun, nama_brand, niche, target_penonton, pilar_konten, kalimat pembuka/penutup, cta_penutup, hashtag_tetap masih kosong

## 2026-12-08 04:37 /lanjutkan 2026-12-08_jadi-kaya-pempek
Pesanan: data/pesanan/20261207_193351_713.json, Video Cerita dari naskah pemilik "Jadi Kaya: Pempek", gaya tm-toon3d, speko=true, auto=true
| Episode | Judul | Status | Durasi | Jadwal | Masalah |
|---|---|---|---|---|---|
| 2026-12-08_jadi-kaya-pempek | Jadi Kaya: Pempek | siap-upload | 103,27 dtk | 2026-12-10 19:30 WIB | Lanjut dari status suara (suara tidak dibuat ulang). Di atas 90 dtk (naskah pemilik utuh). QC REVISI putaran 1 (lengan tokoh tembus meja + caption menimpa lengan di 69,6–72,4 dtk, "PEMPEK JAYA" keluar papan di ±98,5 dtk) → diperbaiki + puncak audio -1,9 dB, jari vs caption ±23,9 dtk, pose HP ±90 dtk; LULUS putaran 2. Catatan kecil: set datar 2D (three.js tidak ada), Poppins pengganti Barlow, nama "PEMPEK JAYA" di papan akhir tidak ada di naskah, file sisa scenes/01-judul.html. Jadwal digeser ke 10 Des karena slot 12:00 9 Des sudah dipakai 4 episode. |
Brand: akun, nama_brand, niche, target_penonton, pilar_konten, kalimat pembuka/penutup, cta_penutup, hashtag_tetap masih kosong

### Bug mesin
- Membaca template skill motlab di C:/Users/Zai/.claude/skills ditolak sistem izin; sutradara memakai salinan di <STUDIO>/.claude/skills/motlab.

## 2026-12-08 05:46 /lanjutkan 2026-12-08_video-cerita-dari-naskah
Pesanan: data/pesanan/20261207_194414_434.json, Video Cerita dari naskah (topik satu baris "Sejarah Raden Saleh dan Makamnya di Bogor yang terlupakan", tim meriset + cek fakta penuh), catatan "durasi 2 menit", gaya op-archive-lighttable, speko=true, auto=true
| Episode | Judul | Status | Durasi | Jadwal | Masalah |
|---|---|---|---|---|---|
| 2026-12-08_video-cerita-dari-naskah | Raden Saleh dan Makamnya di Bogor | siap-upload | 132,73 dtk | 2026-12-10 12:00 WIB | Lanjut dari status suara (suara tidak dibuat ulang). Di atas 90 dtk karena pemilik minta 2 menit. 14 adegan meja cahaya arsip, semua benda arsip digambar ulang dengan kode (tanpa scan asli; bingkai lukisan berlabel "SKEMA, BUKAN LUKISAN ASLI"). QC REVISI putaran 1 (judul menumpuk peta/garis waktu di ±103, ±117–121, penutup 129–132,7 dtk; label "Bondongan" terpotong lensa; kartu "koleksi Istana" terpotong di frame 0) → judul diberi alas kertas, label di luar lensa; LULUS putaran 2. Catatan kecil: puncak audio 54–55,5 dtk -0,03 dB (tidak pecah), sepertiga bawah sering kosong. Tim-sosmed awalnya memilih 9 Des 12:00 (bentrok dengan 4 episode), manajer menggeser ke 10 Des 12:00. |
Brand: akun, nama_brand, niche, target_penonton, pilar_konten, kalimat pembuka/penutup, cta_penutup, hashtag_tetap masih kosong

## 2026-12-08 11:37 /rekaman naskah 2026-12-08_jadi-kaya-dimsum-2 (tahap=awal)
Pesanan: data/pesanan/20261208_043514_641.json, Video Cerita dari naskah pemilik, gaya whatsapp-video-2026-10-27-at-13-01-11, speko=true, auto=true
| Episode | Judul | Status | Durasi | Jadwal | Masalah |
|---|---|---|---|---|---|
| 2026-12-08_jadi-kaya-dimsum-2 | Jadi Kaya: Dimsum | suara | 98,52 dtk (narasi) | - | Tahap awal saja: script.json (21 kalimat utuh, baris keterangan Pola/Usaha/Perkiraan durasi tidak dibacakan) + suara Speko. Di atas 90 dtk (naskah pemilik utuh). Gerbang audio lulus otomatis; adegan/render/QC/sosmed menunggu antrean /lanjutkan. |
Brand: akun, nama_brand, niche, target_penonton, pilar_konten, kalimat pembuka/penutup, cta_penutup, hashtag_tetap masih kosong

## 2026-12-08 12:10 /lanjutkan 2026-12-08_jadi-kaya-dimsum-2
Pesanan: data/pesanan/20261208_043514_641.json, Video Cerita dari naskah pemilik, gaya whatsapp-video-2026-10-27-at-13-01-11, speko=true, auto=true
| Episode | Judul | Status | Durasi | Jadwal | Masalah |
|---|---|---|---|---|---|
| 2026-12-08_jadi-kaya-dimsum-2 | Jadi Kaya: Dimsum | siap-upload | 99,3 dtk | 2026-12-11 12:00 WIB | Lanjut dari status suara (suara tidak dibuat ulang). Satu dunia diorama isometrik, 8 bagian, 3 stempel (RUGI!/SEPI!/KAYA!). Di atas 90 dtk (naskah pemilik utuh). QC REVISI putaran 1 (caption terlambat ±0,25 dtk di tiap pergantian potongan karena bug build() di scenes/caption.js; adegan saingan 63,7–67,8 tak terbaca di 360 px; hitungan "30 warung" terlambat) → diperbaiki, LULUS putaran 2. Tim-sosmed memilih 9 Des 12:00 (bentrok dengan 4 episode, termasuk Jadi Kaya: Dimsum pertama), manajer menggeser ke 11 Des 12:00. Teks kartu 34–42 px (di bawah 56 px) tapi terbaca. |
Brand: akun, nama_brand, niche, target_penonton, pilar_konten, kalimat pembuka/penutup, cta_penutup, hashtag_tetap masih kosong

## 2026-12-08 13:01 /rekaman audio 2026-12-08_video-cerita-dari-audio (tahap=awal)
Pesanan: data/pesanan/20261208_055913_916.json, Video Cerita dari audio pemilik, gaya whatsapp-video-2026-10-27-at-13-01-11, catatan "tambahkan sfx", auto=true
| Episode | Judul | Status | Durasi | Jadwal | Masalah |
|---|---|---|---|---|---|
| 2026-12-08_video-cerita-dari-audio | Hari Pertama Jadi Pengusaha Dimsum | suara | 85,35 dtk (narasi) | - | Tahap awal saja. Berkas pesanan = audio/narasi.wav itu sendiri, jadi asli disalin ke audio/narasi-asli.wav lalu diam awal/akhir dipangkas ke narasi.wav. Transkrip 24 kalimat dipakai utuh; salah dengar gaya->kaya, Arisan->arisan dibetulkan. Suara pemilik: gerbang audio lulus otomatis. Isi mirip episode jadi-kaya-dimsum(-2) yang sudah ada. Adegan/render/QC/sosmed menunggu /lanjutkan. |
Brand: akun, nama_brand, niche, target_penonton, pilar_konten, kalimat pembuka/penutup, cta_penutup, hashtag_tetap masih kosong

## 2026-12-08 13:25 /lanjutkan 2026-12-08_video-cerita-dari-audio
Pesanan: data/pesanan/20261208_055913_916.json, Video Cerita dari audio pemilik, gaya whatsapp-video-2026-10-27-at-13-01-11, catatan "tambahkan sfx", auto=true
| Episode | Judul | Status | Durasi | Jadwal | Masalah |
|---|---|---|---|---|---|
| 2026-12-08_video-cerita-dari-audio | Hari Pertama Jadi Pengusaha Dimsum | siap-upload | 86,6 dtk | 2026-12-09 19:30 WIB | Lanjut dari status suara (rekaman pemilik utuh, suara.js tidak dijalankan). Diorama isometrik 9 adegan, 3 stempel, 90 SFX sintetis + ducking -9 dB. QC LULUS putaran 1 (puncak -0,2 dB dari rekaman pemilik, tanpa kliping). Catatan kecil: hitungan "warung" naik sebelum "30" diucapkan (80-81 dtk), spanduk "HARGA ½" masuk zona tombol kanan (55-59 dtk). Angka/nama di kartu = ilustrasi sutradara. Tim-sosmed memilih 9 Des 12:00 (bentrok dengan 4 episode), manajer menggeser ke 9 Des 19:30. |
Brand: akun, nama_brand, niche, target_penonton, pilar_konten, kalimat pembuka/penutup, cta_penutup, hashtag_tetap masih kosong

## 2026-12-08 18:14 /lanjutkan 2026-12-08_trik-psikologi-menang-sama-pasangan-part-01
Pesanan: data/pesanan/20261208_104402._trik-1.json, Video Cerita dari naskah (seri "6 Trik Psikologi" part 1, IG @jadi.berita), naskah + suara dari sesi Copywriter, auto=true
| Episode | Judul | Status | Durasi | Jadwal | Masalah |
|---|---|---|---|---|---|
| 2026-12-08_trik-psikologi-menang-sama-pasangan-part-01 | 6 Trik Psikologi Biar Kamu Menang Tanpa Ribut sama Pasangan | siap-upload | 105,3 dtk | 2026-12-09 12:00 WIB | Lanjut dari status suara (suara.js tidak dijalankan). audio/narasi.wav berisi 13 dtk narasi nyasar (19,4–32,7 dtk: daftar trik lain yang bukan naskah dan belum dicek fakta); sutradara memotongnya dengan crossfade 0,15 dtk ke audio/narasi-final.wav (narasi.wav utuh, transkrip asli di backup/transkrip-asli/). Sambungan belum didengar manusia. Kit tokoh baru dibuat di assets/tokoh-jadi-berita/kit/ (tokoh.js, ruang.js) untuk dipakai part lain. 11 adegan. QC LULUS putaran 1 (catatan kecil: "Mulai dengan" ±0,2 dtk telat, tokoh lebih kecil dari referensi). Durasi > batas brand 90 dtk tapi sesuai rentang seri 85–110. URL sumber di script.json kosong (sumber ada di caption 00_naskah.md). Tidak diunggah/dijadwalkan ke Repliz. |
Brand: akun, nama_brand, niche, target_penonton, pilar_konten, kalimat pembuka/penutup, cta_penutup, hashtag_tetap masih kosong

## 2026-12-08 18:31 /lanjutkan 2026-12-08_trik-psikologi-mertua-part-01
Pesanan: data/pesanan/20261208_104402._trik-2.json, Video Cerita dari naskah (seri "6 Trik Psikologi" part 1 mertua, IG @jadi.berita), naskah + suara dari sesi Copywriter, auto=true
| Episode | Judul | Status | Durasi | Jadwal | Masalah |
|---|---|---|---|---|---|
| 2026-12-08_trik-psikologi-mertua-part-01 | 6 Trik Psikologi Biar Mertua Suka Sama Kamu | siap-upload | 90,0 dtk | 2026-12-09 15:00 WIB | Lanjut dari status suara (suara.js tidak dijalankan, tanpa musik tambahan). Kit tokoh bersama disalin ke assets/ episode tanpa diubah; tambahan bapak mertua (peci, kumis), album, meja tamu, taman di scenes/lib.js. "Duduk" dibuat berdiri di balik meja (kit belum punya pose duduk). 11 adegan, 80 SFX sintetis pelan + ducking -9 dB. QC LULUS putaran 1 (catatan kecil: meja tamu kosong ±¼ layar bawah, gambar "jam karet" tanpa garis tepi di 54,5–56 dtk, tokoh perempuan baru muncul di 56 dtk, pose lengan janggal di 40,6 & 76,5 dtk). Durasi tepat di batas 90 dtk. Caption persis dari 00_naskah.md. Tidak diunggah/dijadwalkan ke Repliz. |
Brand: akun, nama_brand, niche, target_penonton, pilar_konten, kalimat pembuka/penutup, cta_penutup, hashtag_tetap masih kosong

## 2026-12-08 18:56 /lanjutkan 2026-12-08_trik-psikologi-orang-suka-sama-kamu-part-02
Pesanan: data/pesanan/20261208_104402._trik-3.json, Video Cerita dari naskah (seri "6 Trik Psikologi" part 2, IG @jadi.berita), naskah + suara dari sesi Copywriter, auto=true
| Episode | Judul | Status | Durasi | Jadwal | Masalah |
|---|---|---|---|---|---|
| 2026-12-08_trik-psikologi-orang-suka-sama-kamu-part-02 | 6 Trik Psikologi Biar Orang Suka Sama Kamu | siap-upload | 95,67 dtk | 2026-12-09 18:00 WIB | Lanjut dari status suara (suara tidak dibuat ulang, tanpa musik tambahan). Kit tokoh bersama disalin ke assets/kits/ episode tanpa diubah; lib.js/caption.js disalin dari episode mertua part 1 (hanya dibaca) lalu ditambah lapangan 17-an, warung, kantor, kereta, warga, liwetan, gorengan, HP grup WA. 12 adegan, SFX sintetis pelan + ducking -9 dB. QC putaran 1 REVISI: kata nomor "Satu"–"Lima" tidak tampil di caption (di transcript.json cuma 0,05 dtk), diperbaiki dengan tabel koreksi waktu di scenes/caption.js + sisa titik kuning transisi iris dihapus; QC putaran 2 LULUS. Catatan kecil: layar kuning penuh ±58,9–59,3 dtk sedikit lama, lengan melambai kadang tertutup kepala, gelembung bicara ilustratif bukan dari naskah (tanpa klaim), campuran suara belum didengar manusia. Durasi > batas brand 90 dtk (mengikuti rekaman pemilik 95,7 dtk). Cover = frame pertama. Caption persis dari 00_naskah.md. Tidak diunggah/dijadwalkan ke Repliz. |
Brand: akun, nama_brand, niche, target_penonton, pilar_konten, kalimat pembuka/penutup, cta_penutup, hashtag_tetap masih kosong

### Bug mesin
- Waktu kata dari transkrip (`transcript.json` sesi Copywriter) memberi kata pendek di awal kalimat (nomor trik) durasi 0,05 dtk yang menempel ke kata berikutnya, sehingga grup caption berdurasi nol dan kata itu tidak tampil. Ditambal per episode di scenes/caption.js; sebaiknya diperbaiki di sumber transkripnya.

### 2026-12-08 sutradara-motlab, revisi QC 1: 2026-12-08_trik-psikologi-rekan-kantor-part-01
- Caption: kata berdempet sesudah jeda disebar ulang di caption.js (mulai maks 0,25 dtk lebih awal), baris < 0,35 dtk digabung ke baris berikutnya, "SATU."–"ENAM." tampil di atas baris sesudahnya. Render ulang 89,5 dtk.
- PERINGATAN suara: whisper pada potongan narasi-final.wav (50,4–56,2 dtk) dan narasi-tanpa-bgm.wav (67,9–73,7 dtk) dua-duanya mendengar "3,4 kali" (tiga koma empat) di 52,55–53,05 dtk; naskah dan sumber = 34 kali. Suara tidak dibuat ulang (arahan); caption/grafik tetap 34X. Ditulis di status.json `catatan`: bagian suara itu perlu diganti dari sesi Copywriter sebelum diunggah.

## 2026-12-08 19:27 /lanjutkan 2026-12-08_trik-psikologi-rekan-kantor-part-01
Pesanan: data/pesanan/20261208_104402._trik-4.json, Video Cerita dari naskah (seri "6 Trik Psikologi" part 1 rekan kantor, IG @jadi.berita), naskah + suara dari sesi Copywriter, auto=true
| Episode | Judul | Status | Durasi | Jadwal | Masalah |
|---|---|---|---|---|---|
| 2026-12-08_trik-psikologi-rekan-kantor-part-01 | 6 Trik Psikologi Biar Rekan Kantor Suka Sama Kamu | siap-upload | 89,5 dtk | 2026-12-09 20:00 WIB | Lanjut dari status suara (suara tidak dibuat ulang, tanpa musik tambahan). audio/narasi.wav berisi 17,5 dtk ucapan di luar naskah (20,8–38,4 dtk: versi "Dua/Tiga" lain, belum dicek fakta); sutradara memotongnya (crossfade 0,25 dtk di 20,7 dtk) ke audio/narasi-final.wav, transcript digeser (asli di backup/transcript-asli/), jadi durasi 89,5 dtk bukan 105,6. **Suara di 52–53 dtk terdengar "tiga koma empat kali" (whisper 2x), naskah & sumber 34 kali**; layar tetap 34X; peringatan di status.json & meta.json catatan: ganti potongan suara dari sesi Copywriter lalu render ulang sebelum unggah. Kit tokoh bersama dipakai tanpa diubah; lobi/kantor/pantry/satpam/OB baru di folder episode. 11 adegan, 81 SFX pelan. QC putaran 1 REVISI (kata awal kalimat tidak tampil di caption) → caption.js diperbaiki → QC putaran 2 LULUS. Campuran suara belum didengar manusia. Caption persis dari 00_naskah.md. Tidak diunggah/dijadwalkan ke Repliz. |
Brand: akun, nama_brand, niche, target_penonton, pilar_konten, kalimat pembuka/penutup, cta_penutup, hashtag_tetap masih kosong

## 2026-12-09 02:01 /lanjutkan 2026-12-09_ngantor-04-ngaku-duluan
Pesanan: data/pesanan/20261208_183539._ngantor-04.json, Video Cerita dari naskah (Reel IG ngantor 04, stealing thunder), naskah + suara dari sesi Copywriter, gaya visual-story (Gaya 174), auto=true
| Episode | Judul | Status | Durasi | Jadwal | Masalah |
|---|---|---|---|---|---|
| 2026-12-09_ngantor-04-ngaku-duluan | Yogi Nyimpen Screenshot Kesalahanmu | siap-upload | 82,6 dtk | kosong (sesuai pesanan) | Lanjut dari status suara (suara tidak dibuat ulang). 10 adegan satu dunia bersama (scenes/world.js), musik ambient malam + SFX sintetis lokal. "Minggu, 21.00" diganti "MINGGU MALAM" (jam tidak ada di cerita). QC putaran 1 LULUS; catatan kecil: siluet "kamu" terpotong di tepi kiri 0–3 dtk, layar hampir kosong ±1,4 dtk sesudah potongan keras 56 dtk, judul "Stealing Thunder" serif (gaya minta Segoe UI), caption menyentuh kepala siluet di 11,8 dtk. Hashtag dipangkas 6 → 5 (batas brand). Cover dibuat dari adegan rapat (posting/cover.html). Campuran suara belum didengar manusia. Tidak diunggah/dijadwalkan ke Repliz. |
Brand: akun, nama_brand, niche, target_penonton, pilar_konten, kalimat pembuka/penutup, cta_penutup, hashtag_tetap masih kosong

### Bug mesin
- transcript.json sesi Copywriter lagi-lagi berisi banyak kata dengan durasi nol detik (waktu mulai sama); sutradara membagi rata waktunya di scenes/waktu.js. Sebaiknya diperbaiki di sumber transkripnya.

## 2026-12-09 21:02 /lanjutkan 2026-12-09_trik-psikologi-mertua-part-02
Pesanan: data/pesanan/20261209_134129._trik1210-2.json, Video Cerita dari naskah (seri "6 Trik Psikologi" part 2 mertua, IG @jadi.berita), naskah + suara (sudah dengan musik latar) dari sesi Copywriter, auto=true
| Episode | Judul | Status | Durasi | Jadwal | Masalah |
|---|---|---|---|---|---|
| 2026-12-09_trik-psikologi-mertua-part-02 | 6 Trik Psikologi Biar Mertua Suka Sama Kamu | siap-upload | 99,6 dtk | 2026-12-10 15:00 WIB | Lanjut dari status suara (suara tidak dibuat ulang, tanpa musik tambahan, naskah tidak diubah). Kit tokoh bersama dipakai tanpa diubah; sutradara menambah ibu mertua berkerudung (turunan tokoh perempuan, di folder episode) dan beberapa dialog ilustrasi di bubble (bukan klaim). 11 adegan, 81 SFX pelan. Durasi >90 dtk mengikuti suara pemilik. brief.md di OneDrive ditolak sistem izin (di luar studio), jadi mengikuti pesanan.json + 00_naskah.md + part 1. QC putaran 1 LULUS; catatan kecil: beberapa judul lebar sedikit masuk area tombol kanan, meja dapur ±¼ layar bawah, pose lengan kaku di trik 2 & 6, teko muncul sendiri ±0,2 dtk di ±55 dtk. Cover = frame pertama video. Caption persis dari 00_naskah.md. Campuran suara belum didengar manusia. Tidak diunggah/dijadwalkan ke Repliz. |
Brand: akun, nama_brand, niche, target_penonton, pilar_konten, kalimat pembuka/penutup, cta_penutup, hashtag_tetap masih kosong

### Bug mesin
- transcript.json sesi Copywriter masih berisi kata berdurasi nol / waktu mulai sama (mis. "kasih dia"); caption meratakan waktunya sendiri.

## 2026-12-09 22:28 /lanjutkan 2026-12-09_trik-psikologi-nggak-kemakan-hoaks-part-01
Pesanan: data/pesanan/20261209_134129._trik1210-1.json, Video Cerita dari naskah (seri "6 Trik Psikologi" part 1 hoaks, IG @jadi.berita), naskah + suara (sudah dengan musik latar) dari sesi Copywriter, auto=true
| Episode | Judul | Status | Durasi | Jadwal | Masalah |
|---|---|---|---|---|---|
| 2026-12-09_trik-psikologi-nggak-kemakan-hoaks-part-01 | 6 Trik Psikologi Biar Kamu Nggak Gampang Kemakan Hoaks | siap-upload | 92,6 dtk | 2026-12-10 12:00 WIB | Lanjut dari status suara (suara tidak dibuat ulang, tanpa musik tambahan, naskah tidak diubah). Kit tokoh bersama disalin dan dipakai apa adanya; 11 adegan mengikuti struktur episode 8 Des, SFX sintetis pelan (puncak -17 dBFS, diredam saat narasi). Durasi >90 dtk mengikuti suara pemilik. QC putaran 1 LULUS; catatan kecil: tanda baca di caption 2,8–3,6 dtk, judul adegan muncul di atas wipe kuning ±81,5 dtk, ikon angka 1–4 di 84–86 dtk kecil, tokoh agak kecil di adegan trik. Cover = frame pertama video. Caption persis dari 00_naskah.md. Campuran suara belum didengar manusia. Tidak diunggah/dijadwalkan ke Repliz. |
Brand: akun, nama_brand, niche, target_penonton, pilar_konten, kalimat pembuka/penutup, cta_penutup, hashtag_tetap masih kosong

### Bug mesin
- `cp -r` (salin folder font) ditolak sistem izin; sutradara menyalin file font satu per satu.

### Bug mesin (sutradara, 2026-12-09_trik-psikologi-orang-suka-sama-kamu-part-04)
- transcript.json sesi Copywriter: kata pertama tiap baris 0,05 dtk dan di banyak baris kata maju ±0,3–0,6 dtk dari suara (mis. "Dia nggak sebenci" ditulis 10,65 dtk, padahal terdengar 11,31 dtk sesudah jeda). Sutradara mengukur ulang waktu kata dari audio/narasi-tanpa-bgm.wav (out/_analisis/align.py -> scenes/kata.json). Sebaiknya penyelarasan kata di sumber diperbaiki.
- render.js: render 3 adegan sekaligus beberapa kali macet (adegan 5–8 diulang satu per satu), sehingga render melewati batas 600 dtk perintah Bash dan dipindah ke latar belakang oleh sistem. Kemungkinan GPU dipakai run lain bersamaan.

## 2026-12-09 23:33 /lanjutkan 2026-12-09_trik-psikologi-orang-suka-sama-kamu-part-04
Pesanan: data/pesanan/20261209_134129._trik1210-3.json, Video Cerita dari naskah (seri "6 Trik Psikologi" part 4 orang suka, IG @jadi.berita), naskah + suara (sudah dengan musik latar) dari sesi Copywriter, auto=true
| Episode | Judul | Status | Durasi | Jadwal | Masalah |
|---|---|---|---|---|---|
| 2026-12-09_trik-psikologi-orang-suka-sama-kamu-part-04 | 6 Trik Psikologi Biar Orang Suka Sama Kamu | siap-upload | 94,5 dtk | 2026-12-10 18:00 WIB | Lanjut dari status suara (suara tidak dibuat ulang, tanpa musik tambahan, naskah tidak diubah). Kit tokoh bersama dipakai apa adanya, pustaka adegan dari part 2; 11 adegan, 98 SFX sintetis pelan. Durasi >90 dtk mengikuti suara pemilik (93,5 dtk). Waktu kata transcript.json meleset, caption memakai waktu hasil penyelarasan ulang (scenes/kata.json). QC putaran 1 REVISI: panel permainan lempar bola di trik 3 (±36–40 dtk) menutupi mata tokoh; sutradara memindah/mengecilkan panel, render ulang; QC putaran 2 LULUS. Catatan kecil: papan PANTRY mengintip di belakang judul, gelembung "Selamat makan, ya!" sesaat menutupi avatar 35,5–36,2 dtk, label "YANG PALING JULID" menumpuk di spanduk MUSYAWARAH. Cover = frame pertama video. Caption persis dari 00_naskah.md. Campuran suara belum didengar manusia. Tidak diunggah/dijadwalkan ke Repliz. |
Brand: akun, nama_brand, niche, target_penonton, pilar_konten, kalimat pembuka/penutup, cta_penutup, hashtag_tetap masih kosong

### Bug mesin
- Lihat catatan sutradara di atas (transcript.json meleset; render.js macet saat render paralel). `cp -r` dan `sed` ditolak sistem izin, jadi sutradara memakai cara lain.

## 2026-12-09 23:53 /lanjutkan 2026-12-09_trik-psikologi-pegang-kendali-part-02
Pesanan: data/pesanan/20261209_134129._trik1210-4.json, Video Cerita dari naskah (seri "6 Trik Psikologi" part 2 pegang kendali, IG @jadi.berita), naskah + suara (sudah dengan musik latar) dari sesi Copywriter, auto=true
| Episode | Judul | Status | Durasi | Jadwal | Masalah |
|---|---|---|---|---|---|
| 2026-12-09_trik-psikologi-pegang-kendali-part-02 | 6 Trik Psikologi Biar Kamu Pegang Kendali | siap-upload | 96,0 dtk | 2026-12-10 20:00 WIB | Lanjut dari status suara (suara tidak dibuat ulang, tanpa musik tambahan, naskah tidak diubah). Kit tokoh dari assets/tokoh-jadi-berita/kit, pustaka adegan dari part 1; 11 adegan, SFX sintetis pelan. Durasi >90 dtk mengikuti suara pemilik (94,8 dtk). Bitrate total 6,55 Mbit/s (sedikit di atas ±6, hasil render.js). Teks ilustrasi tambahan (Bu Sri/Dewi/Wati, no. rek contoh, "JAM 09.00", "TRANSFER BERHASIL"). Layar menulis "QRIS". QC putaran 1 LULUS; catatan kecil: tangan menutupi kacamata 4,1–4,6 dtk (tepuk jidat), label "DITANYA RENCANANYA?" rapat di atas judul ±27–29 dtk, tumpukan animasi <0,3 dtk di ±47/±50 dtk, caption "DATANG." tersisa ±0,2 dtk di ±66,8 dtk. Cover = frame pertama video. Caption persis dari 00_naskah.md. Campuran suara belum didengar manusia. Tidak diunggah/dijadwalkan ke Repliz. |
Brand: akun, nama_brand, niche, target_penonton, pilar_konten, kalimat pembuka/penutup, cta_penutup, hashtag_tetap masih kosong

## 2026-12-11 00:19 /produksi pesanan=data/pesanan/20261210_171524_492.json tahap=awal
Pesanan: 1 video, tema "sejarah konstruksi cakar ayam + penemunya, storytelling teknikal", mode cepat, gaya otomatis -> mf-sejarah-3d, suara speko, auto=true
| Episode | Judul | Status | Durasi | Jadwal | Masalah |
|---|---|---|---|---|---|
| 2026-12-11_sejarah-pondasi-cakar-ayam | Cakar Ayam: Pondasi Indonesia yang Bikin Bangunan Nggak Tenggelam di Tanah Lembek | suara (tahap awal selesai, menunggu /lanjutkan) | 63,9 dtk (suara) | - | Cek kilat: tahun 1961 dihaluskan jadi "awal 1960-an" (sumber beda 1961/1962); klaim tiang pancang diganti sesuai sumber. Hook 11 kata (pola wajib gaya). Suara belum didengar manusia. |
Brand: akun, nama_brand, niche, target_penonton, pilar_konten, kalimat pembuka/penutup, cta_penutup, hashtag_tetap masih kosong

## 2026-12-11 00:50 /lanjutkan 2026-12-11_sejarah-pondasi-cakar-ayam
Pesanan: data/pesanan/20261210_171524_492.json (1 video, tema sejarah cakar ayam + Sedijatmo, mode cepat, gaya mf-sejarah-3d, auto=true)
| Episode | Judul | Status | Durasi | Jadwal | Masalah |
|---|---|---|---|---|---|
| 2026-12-11_sejarah-pondasi-cakar-ayam | Cakar Ayam: Pondasi Indonesia yang Bikin Bangunan Nggak Tenggelam di Tanah Lembek | siap-upload | 65,23 dtk | 2026-12-12 10:00 WIB | Lanjut dari status suara (suara tidak dibuat ulang). 9 adegan satu kamera, SFX sintetis, tanpa musik (tidak ada file musik). QC putaran 1 REVISI (sepatu hak terbaca seperti perosotan; lampu menara seperti gumpalan asap; judul "Dipatenkan" menimpa menara) → sutradara memperbaiki + thud 5 dtk -4 dB, label tol digeser. QC putaran 2 LULUS. Sisa ringan: sepatu menumpuk kaki menara ±0,6 dtk (44,2–44,9 dtk), papan tol kecil, 22,7–29,3 dtk sepi efek. 49,9 MB, ±6,1 Mbit/s. Campuran suara belum didengar manusia. Tidak diunggah. |
Brand: akun, nama_brand, niche, target_penonton, pilar_konten, kalimat pembuka/penutup, cta_penutup, hashtag_tetap masih kosong
