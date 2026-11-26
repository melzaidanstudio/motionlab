# Gaya 1 — Diorama Mainan Isometrik

Ringkas: Satu kota mainan isometrik yang mengambang di ruang krem, dijelajahi kamera tanpa potongan, dengan kartu UI putih yang muncul tepat saat kalimatnya diucapkan dan caption karaoke berpil merah. Isinya "kenapa orang bisa begitu?" yang dipecah jadi 4–5 poin psikologi bernomor.

Cocok untuk: kejadian viral atau kebiasaan massal yang kelihatan tidak masuk akal, psikologi perilaku (belanja, antre, ikut-ikutan), tips bisnis kecil, penjelasan "N alasan kenapa ...".

## Palet
- `#F6E3D3` krem latar, pita judul atas, kabut di puncak gedung
- `#825F5C` coklat sisi lempeng tanah (terlihat saat zoom-out)
- `#8A8F8C` aspal jalan; `#D9D6CF` trotoar
- `#B2B79C` rumput; `#D3DABB` rumput muda/sorotan
- `#7FB3E0` gedung kaca biru (gradasi ke krem di bagian atas)
- `#E63946` aksen merah: kata kunci judul, gerbang, barikade, judul kartu
- `#E5484D` pil caption; `#FFD400` latar kata aktif karaoke
- `#F4A261` oranye cone/rompi; `#F5D2AF` kulit figur
- `#1A1A1A` teks judul; `#FFFFFF` kartu dan kotak catatan kaki
- Kaos figur: merah, kuning `#F2C94C`, hijau `#4CAF7A`, ungu `#8E6CCF`, oranye

## Tipografi
- Font sistem sans tebal (Segoe UI / Arial, weight 800).
- Judul bagian di pita krem atas: 58–64 px, rata kiri, margin kiri 56 px, huruf kapital hanya di awal kalimat. Nomor poin dan kata kunci merah `#E63946`, sisanya hitam. Maks 2 baris. Format: "**2** · Nama poin".
- Caption karaoke: 48–52 px, weight 800, putih di atas pil merah `#E5484D` (radius 18 px, padding 14×22 px, garis tipis putih 3 px). Kata aktif: kotak kuning `#FFD400` dengan teks hitam.
- Judul kartu: 34 px kapital, putih di atas strip hitam/merah/hijau/oranye. Isi kartu 30–34 px, angka besar merah 64–72 px.
- Catatan kaki sumber: 24–26 px, weight 600, hitam di kotak putih membulat di dasar layar.
- Label dunia (spanduk, papan): kapital tebal 40–56 px, digambar miring mengikuti sumbu isometrik.
- Stempel: 120–160 px kapital, merah dengan outline putih 10 px dan bayangan, miring −8°.

## Gerak & kamera
- Bangun SATU dunia isometrik sebagai satu fungsi gambar besar: proyeksi iso (x−y)·cos30°, (x+y)·sin30°−z. Gambar urut dari belakang ke depan (painter's order) supaya tumpukan benar.
- Kamera = transformasi kanvas (translate + scale) atas dunia itu. Tidak ada potongan: pindah sudut dengan pan/zoom kontinu.
- Pembuka: lebar seluruh diorama, push-in pelan (skala 1.0 → 1.15 dalam 6–8 dtk) ke objek kunci.
- Ganti sudut tiap 3–6 dtk dengan whip-pan 0,3–0,45 dtk: easeInOutCubic cepat + motion blur (`motionBlur` dari motion.js, atau gambar 4–6 salinan transparan sepanjang arah gerak).
- Kesan "sudut rendah" di 2D: zoom besar (2–3×) ke kerumunan figur di bagian bawah, sisanya di luar layar.
- Saat kartu muncul: kamera bergeser agar objek penting di sisi kartu, latar diberi `ctx.filter = 'blur(6px)'` ringan dan sedikit digelapkan.
- Figur: kepala lingkaran, badan kapsul, garis luar gelap tipis, bayangan elips lembut di kaki. Gerak sederhana: loncat (sinus), angkat tangan, jalan berbaris dengan bob kecil.
- Kartu UI: pop masuk scale 0.85 → 1.0 dengan spring (overshoot kecil), item daftar muncul berurutan tiap 0,3–0,5 dtk.
- Gedung jauh memudar ke krem di bagian atas (gradien), memberi kesan kabut dan kedalaman.
- Penutup: zoom-out ke diorama utuh yang mengambang, sisi coklat terlihat, sama dengan bingkai pembuka.

## Tempo & struktur
- Durasi 70–85 dtk, tanpa intro: kata pertama di detik 0.
- 0–3 dtk hook: kejadian konkret + angka, judul pertanyaan merah-hitam sudah tampil, stempel 1 kata di detik ~1,5.
- 3–10 dtk: kontras "Padahal ..." lalu "Terus kenapa ...?" dan janji jumlah poin.
- Poin 1–4 (atau 5): 11–12 dtk per poin, pola: nama poin → kasus konkret + kartu → analogi sehari-hari → prinsip 1 kalimat + catatan kaki sumber.
- Rem etis 5–6 dtk ("tetap nggak boleh"), lalu twist sudut pandang 10–12 dtk dengan kartu rangkuman semua poin, lalu ajakan simpan/bagikan.
- 2–3 sudut kamera per poin, 1 scene motlab per bagian; gerakan kamera menyambung antar scene.

## Caption & teks layar
- Caption di sekitar 62–68% tinggi layar (y ≈ 1200–1300), tepat di bawah kartu; tengah horizontal.
- 2–4 kata per potongan, maks 2 baris pil, maks ±18 karakter per baris.
- Kata aktif kotak kuning `#FFD400`, teks hitam; kata lain putih di pil merah.
- Judul bagian di pita krem atas (y 150–330), ganti di tiap poin.
- Kotak catatan kaki putih di bawah (y ≈ 1780–1860), muncul di setiap adegan yang membuat klaim.
- Bubble ucapan kecil putih di atas kepala figur, 2–4 kata.
- Nama akun dari data/brand.json kalau diisi, kecil di pojok atau di stempel penutup "FOLLOW".

## Suara
- Speko gaya **ceria** (teman yang bercerita, cepat dan hangat); bagian rem etis boleh **tenang**.
- Tempo padat ±2,8 kata/dtk, jeda 0,25 dtk antarkalimat, 0,45 dtk saat ganti poin.
- SFX sintetis lokal: `synth pop` saat kartu dan item muncul, `synth tick` untuk tiap item daftar, `synth whoosh short` di setiap whip-pan, `synth thud` di stempel, `synth riser` sebelum twist.
- Musik latar opsional: loop ringan ceria (ukulele/lo-fi sintetis), volume rendah, suara narator dominan.

## Wajib
- Satu dunia yang sama dari awal sampai akhir; variasi hanya dari kamera dan kartu.
- Kartu muncul tepat di kata yang membicarakannya.
- Setiap klaim punya catatan kaki sumber yang benar.
- Header bernomor merah per poin, selalu terbaca di pita krem.
- Analogi ke pengalaman sehari-hari penonton di setiap poin.
- Subjek penting di 70% tengah vertikal, jauh dari zona antarmuka aplikasi.

## Jangan
- Jangan memotong keras antar sudut; selalu pan/zoom atau whip-pan.
- Jangan pakai lebih dari 3 stempel per video.
- Jangan gambar figur dengan wajah detail atau realistis.
- Jangan meniru set dan kalimat video contoh (lomba lari, gerbang cut-off, judul kartunya).
- Jangan menjiplak urutan poin dan sumber yang sama; pilih bias dan riset sendiri.
- Jangan pakai latar gelap; dunia harus terang dan krem.

## Contoh frame
- `asli/contoh-1.jpg` — tata letak utuh: judul bernomor di pita krem, kartu progres putih di tengah, pil caption merah dengan kata kuning, kotak sumber di bawah.
- `asli/contoh-2.jpg` — lembar kontak awal: cara kamera berpindah sudut di satu diorama, kartu daftar yang terisi berurutan, stempel "NEROBOS!".
- `asli/contoh-3.jpg` — lembar kontak tengah: kartu feed, kartu larangan, kartu hijau alasan, kartu rangkuman dengan ikon bulat warna-warni, blur saat whip-pan.
- `asli/contoh-4.jpg` — penutup: zoom-out ke diorama mengambang dengan sisi tanah coklat dan stempel FOLLOW.
- `asli/contoh-5.jpg` — bingkai hook: judul pertanyaan dua warna, kota isometrik lebar, caption di tengah layar.
