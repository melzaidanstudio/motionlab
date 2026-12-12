# Infografis Gerak: rujukan gaya

## 1. Ciri gaya
Data story di atas lembar desain krem: grid 12 kolom tipis, tanda registrasi "+", tinta hitam hangat, dan SATU warna aksen oranye.
Tokohnya adalah angka dan benda data: odometer yang menggulung, koin yang jatuh ke toples, kalender yang melipat, batang dan garis yang tumbuh.
Bedanya dari gaya lain: tidak ada ilustrasi dekoratif atau tokoh. Tiap gerak membawa satu angka yang benar, dan hierarki huruf (angka raksasa, rumus, kalimat serif, label mono) yang menceritakan datanya.
Hindari tampilan kompetitor: tidak pakai latar navy, tidak pakai kotak kuning, tidak pakai gradien atau glow.

## 2. Palet dan tipografi
| Token | Hex | Pakai untuk |
|---|---|---|
| paper | #F2EDE3 | latar |
| paperDeep | #E7E0D1 | jalur kosong, isi toples |
| ink | #16130F | angka, batang lama, garis |
| ink2 | #5C554A | kalimat serif, label sumbu |
| ink3 | #A8A091 | placeholder, tanda registrasi |
| accent | #FF4F1F | HANYA data yang sedang dibahas, koin, pertanyaan hook, ajakan |
| accentSoft | rgba(255,79,31,.16) | arsir di bawah garis |

- Angka besar dan rumus: Bricolage Grotesque 800 (`DISPLAY`).
- Kalimat manusia: Instrument Serif italic (`SERIF`), 56-64 px.
- Label, sumbu, catatan: JetBrains Mono 500/700 (`MONO`), huruf besar dengan letter-spacing, minimal 28 px.
- Format angka Indonesia: `rp(3650000)` menghasilkan "Rp3.650.000" (titik ribuan, tanpa spasi). Sumbu memakai `shortRp`: "300 rb", "2 jt".

## 3. "Tokoh"
Tidak ada orang. Pemerannya benda data dan semuanya selalu bergerak:
- `CoinJar`: koin jatuh dengan percepatan, berputar, rebah saat masuk mulut toples, menumpuk dengan pantulan kecil, toples ikut menekan dan muncul garis benturan. Label toples menghitung koin.
- `CalendarFlip`: angka split-flap, separuh atas melipat turun lalu separuh bawah menutup, dengan bayangan.
- `Counter`: odometer sungguhan yang digerakkan nilai berjalan. Angka di layar selalu sama dengan batang, garis, dan penggaris pada frame itu.
- `IconMorph`: ikon bab berubah bentuk (lingkaran ke kotak) dengan sedikit pop dan putar.

## 4. Tempat
Satu "ruangan" saja: lembar A-vertikal dengan zona tetap (`Z` di tokens.ts):
kepala (judul seri + pip bab) y 196, eyebrow y 300, angka besar y 360, dua baris rumus y 610, zona visual y 800-1390, penggaris hari y 1470.
Garis zona tipis + tanda "+" di ujungnya. Butir kertas halus (feTurbulence) 16%. Jangan menambah latar foto atau ilustrasi pemandangan.

## 5. Suasana
- Netral/edukasi: semua tinta, aksen hanya pada nilai yang sedang naik.
- Kejutan (angka besar): ubah skala grafik (`max` BarChart) dengan label "SKALA DIUBAH", batang lama menyusut jadi garis tipis.
- Hangat/ajakan: aksen dipakai untuk kalimat ajakan dan cincin kemajuan; layar lebih lapang.
- Serius/peringatan: aksen tetap satu, tambahkan `Callout` bertag "CATATAN" untuk batasan hitungan (mis. tanpa bunga).

## 6. Kamera, transisi, caption
- Kamera tidak bergerak. Gerak hanya pada data. Satu-satunya "kamera" adalah denyut skala 2,5% pada angka besar saat nilai mendarat.
- Transisi panel: `GridWipe` (jalur vertikal mengikuti grid, membuka bergiliran). Panel yang berbagi data (minggu, bulan, tahun) tetap satu grafik tanpa transisi.
- Teks: `MaskLine`, baris naik dari balik garis potong lalu keluar ke atas. Eyebrow, rumus baris 1, kalimat serif baris 2.
- Satu angka besar bertahan sepanjang video. Rehook tiap 3-4 detik = nilai baru.

## 7. Kesalahan yang sering terjadi
- Angka besar tidak cocok dengan grafik: jangan animasikan Counter terpisah; turunkan semua dari satu nilai (mis. `day * 10000`).
- Lebih dari satu warna aksen, atau aksen di semua batang: hanya batang yang sedang dibahas.
- Label menumpuk di atas garis/arsir: pindahkan, atau buang penanda yang tidak perlu.
- Label nilai saat batang tumbuh berangka aneh (Rp1.344.782): pakai `labelStep` (mis. 10000).
- Teks label di bawah 28 px tidak terbaca di HP (cek versi lebar 360 px).
- Angka 1 berongga di kolom tetap: Counter sudah mempersempit kolom angka 1, jangan ganti font tanpa mengecek.
- Hitungan harus benar dan jujur: tuliskan batasan (dihitung 30 hari, tanpa bunga).

## 8. Peta file
| File | Isi |
|---|---|
| kit/tokens.ts | palet, font, grid, zona |
| kit/format.ts | `ribuan`, `rp` |
| kit/motion.ts | `ramp`, `lerp`, `pulse`, easing |
| kit/Stage.tsx | lembar, grid, kepala + pip bab |
| kit/Reveal.tsx | `MaskLine`, `GridWipe` |
| kit/Counter.tsx | odometer |
| kit/BarChart.tsx | batang, skala berubah, placeholder "?" |
| kit/LineChart.tsx | garis kumulatif, label ujung berjalan, penanda |
| kit/Callout.tsx | catatan dengan garis penunjuk |
| kit/ProgressRing.tsx | cincin kemajuan dengan tick |
| kit/IconMorph.tsx | ikon bab yang berubah bentuk |
| kit/CoinJar.tsx, kit/CalendarFlip.tsx, kit/DayRuler.tsx | benda data |
| stories/tabungan.tsx | contoh: Rp10.000 sehari |
| entry.tsx | komposisi Contoh + Sampul |
