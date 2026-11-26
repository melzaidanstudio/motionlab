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
