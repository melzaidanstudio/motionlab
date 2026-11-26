# Gaya referensi: 3d-alur-bebas ("3D Alur Bebas", Gaya 15)
Dibuat studio 10 Nov 2026 atas permintaan pemilik: "gaya 15 dengan alur bebas, gaya 15 adalah 3D".
Bukan bedah video baru. Visual = resep 3D Gaya 5 (`referensi/zackdfilms`), narasi = alur bebas.
Tidak memakai bahan Motion Format.

## Inti gaya
**Narasi tidak punya alur tetap.** Penulis-naskah memilih alur yang paling cocok untuk TOPIK, bukan menempelkan
topik ke template. Yang tetap hanya pagar-pagar di bawah. Visualnya selalu 3D (Three.js), dunianya mengikuti topik.

## Pagar wajib (tidak bebas)
1. Pembuka `brand.json.kalimat_pembuka` ("Kamu tau ga?") lalu hook ≤ 3 dtk: kontradiksi, pertanyaan tajam, atau
   pemandangan aneh. Tanpa salam.
2. Penutup `brand.json.kalimat_penutup` (kecuali pesanan minta lain). Kalimat sebelum CTA = jawaban/kesimpulan.
3. **Naskah harus nyambung dibaca utuh** (aturan penulis-naskah "Naskah harus nyambung"). Kalimat utuh,
   tanpa gaya telegram, tanpa kalimat menggantung, tanpa dua info yang tampak bertentangan.
4. 80–150 kata, 35–70 dtk (sesuaikan dengan isi: topik kecil pendek, topik banyak poin panjang). Jangan memadatkan.
5. Satu ide per kalimat, 6–14 kata. Kata sehari-hari. Semua klaim bersumber.
6. Satu "momen kunci" ±2,5 dtk dan satu jeda tenang ±1,5–2 dtk di mana saja yang paling pas.

## Menu alur (pilih satu, gabung, atau buat sendiri)
Tulis pilihanmu di `script.json` → `alur` (nama + alasan satu kalimat). Contoh pola, BUKAN kewajiban:
| Alur | Cocok untuk | Urutan |
|---|---|---|
| Bongkar mitos | ada salah kaprah populer | mitos → "padahal…" → bukti/mekanisme → kebenaran |
| Masuk ke dalam | benda/tubuh dengan mekanisme tersembunyi | lihat luar → tembus/cutaway → bagian kunci → cara kerja → hasil |
| Kenapa-karena berantai | satu pertanyaan, jawabannya bertingkat | tanya → sebab 1 → sebab dari sebab → akar |
| Percobaan | solusi yang tidak langsung ketemu | cara naif gagal → cara lebih baik → solusi asli |
| Kartu/daftar | beberapa jenis/tanda (warna, tipe) | kelompok 1 → kelompok 2 → yang perlu diwaspadai → cara cek |
| Perbandingan | A vs B | sama-sama… → bedanya → kapan pakai yang mana |
| Cerita kejadian | asal-usul/peristiwa | dulu → masalah → usaha → sekarang |
| Bayangin | skala/angka sulit dibayangkan | angka → analogi sehari-hari → akibatnya |
Hindari mengulang alur yang sama di dua video berturut-turut (cek `data/riwayat_topik.json` bila tercatat).

## Visual (sutradara-3d) = visual Gaya 5 (pemilik 10 Nov 2026: "3D-nya jelas dan detail seperti zackdfilms")
**Ikuti SELURUH resep visual `referensi/zackdfilms/gaya.md`**: bagian "KEPUTUSAN PEMILIK: VERSI AMAN", "Pelajaran uji 1",
§1 DNA (butir 2, 4, 5, 7), §3 statistik shot, §4 katalog transisi, §5 katalog efek, §6 opsi karakter. Yang TIDAK diambil
dari Gaya 5 hanyalah alur/naskahnya (hook kondisional, kerangka per detik, durasi 24–34 dtk): itu diganti alur bebas di atas.
- **Titik awal kode:** adegan Gaya 5 yang sudah lulus QC, `pustaka/bawang-pisau-*.html` + `pustaka/bawang-pisau.js`
  (POV sarung tangan rajut #E63946 berlogo jaditauaku, PBR, AO, bloom, DOF/bokeh, blur gerak sub-frame, sorotan neon,
  panah/X/cincin 3D, whip pan). Ganti benda dan dunia sesuai topik.
- **Kualitas wajib:** subjek mengisi 80–100% frame, detail mikro (tekstur, goresan, serat, tepi bevel), material PBR,
  latar = permukaan dekat bertekstur + latar jauh buram (bukan ruangan kosong/mainan). Ganti sudut atau skala tiap
  1,5–3,5 dtk, kamera tidak pernah diam. Cutaway ke dalam benda/tubuh dengan variasi ukuran/bentuk (jangan "balon seragam").
- **Penunjuk** = sorotan neon, panah 3D, X 3D, cincin target, muncul tepat di kata kuncinya. Label teks boleh bila
  perlu, kata sehari-hari, menempel di benda yang benar.
- **Manusia:** POV tangan/lengan (Opsi A) sebagai default. Tubuh utuh hanya kalau naskah butuh, pakai Opsi B (GLB CC0
  di `pustaka/aset/karakter/` bila sudah ada); wajah jangan close-up lama.
- **Teks layar:** caption putih tebal 2–4 kata (style Gaya 5: `captionSize 70`, `captionMaxWords 4`, `captionBottom 380`),
  sumber kecil di kiri atas (`sourceBottom 1660`), watermark auto. Tanpa kartu judul/cover diam di awal kecuali pesanan minta.
- **Audio:** padat seperti Gaya 5 (bed musik dari 0 dtk, foley tiap aksi, whoosh tiap gerak kamera, loudnorm -14).
- Anti jiplak Gaya 5 tetap berlaku: jangan meniru topik, kalimat, tokoh, atau logo Zack D. Films.

## Suara
- `brand.json.suara` (gemini_web Charon, guru yang sabar). Boleh menyesuaikan `gemini.style` dengan alur
  (cerita = lebih hangat, bongkar mitos = sedikit penasaran), catat di script.json.
- Audio mengikuti Gaya 5 (lihat Visual): bed musik dari 0 dtk, foley tiap aksi, whoosh di gerak kamera, SFX sampai ±25, loudnorm -14.

## QC khusus Gaya 15
- Alur yang dipilih jelas terasa dan cocok dengan topik (tulis nilainya di 04_qc.md).
- Baca naskah utuh sebagai penonton awam: nyambung, tidak loncat, tidak bertentangan.
- Visual 3D, kamera tidak diam, latar sesuai topik, label menunjuk benda yang benar.
