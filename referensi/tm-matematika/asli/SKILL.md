---
name: typemotion-matematika
description: TypeMotion gaya Matematika Gelap. Video vertikal gaya animasi matematika gelap yang elegan (dark math explainer): latar hampir hitam, persamaan yang menulis dirinya sendiri, suku persamaan yang meluncur mulus ke persamaan berikutnya, garis bilangan yang di-zoom tanpa batas, grafik dan kurva yang tergambar dengan ujung pena bercahaya, bentuk geometri yang berubah bentuk (lingkaran ke persegi), kisi koordinat yang bertransformasi, dan warna sorot pada suku yang sedang dibahas. Dibuat dengan Remotion + SVG murni (tanpa gambar dari luar, tanpa LaTeX). Pakai saat diminta "video gaya matematika", "animasi matematika", "explainer matematika", "rumus bergerak", "pembuktian visual", "math animation", "math explainer", "visual proof", "equation animation", "dark math style", "animasi persamaan", "fakta matematika", "kenapa rumus ini benar", atau konten edukasi angka/logika yang ingin terlihat tenang, cerdas, dan indah. Cocok untuk fakta matematika mengejutkan, bukti visual (Pythagoras, deret, limit), teka-teki logika dan peluang, bunga majemuk dan persentase, fisika sederhana, dan data/angka yang perlu dijelaskan langkah demi langkah.
---

# Matematika Gelap

## 1. Yang dihasilkan

- Video 1080x1920, 30 fps, MP4, dibuat dengan Remotion + React, gambar SVG murni.
- Latar tinta malam hampir hitam dengan kisi titik samar yang bergeser, vinyet, butiran halus. Garis dan huruf utama
  warna gading; tiga warna sorot (kunyit, delima, lembayung) masing-masing satu makna.
- Persamaan dari token berkunci: ditulis kiri ke kanan, lalu tiap suku meluncur ke posisinya di persamaan berikutnya,
  simbol `≈` berubah bentuk menjadi `=`, pecahan bertumpuk, pangkat, kotak sorot yang tergambar.
- Garis bilangan bertingkat yang bisa di-zoom 10 juta kali tetap rapi, bidang koordinat dengan kisi bertransformasi,
  garis/kurva/bentuk yang tergambar dengan pena bercahaya dan bisa berubah bentuk.
- Teks besar untuk setiap kalimat narasi (Fraunces 600), kata menyala tepat saat diucapkan.
- **Gambar dan animasi saja.** Suara narator, musik, dan efek bunyi dibuat TERPISAH oleh pembeli lalu digabung
  (misalnya dengan ffmpeg). Teks layar memakai waktu per kata (`words("...", [frame,...])`), jadi tinggal menyamakan
  angka frame dengan rekaman suaramu.
- Cerita contoh: `stories/sembilan.tsx` "0,999… = 1" (27,1 dtk): pertanyaan besar sejak frame 0 dan "≈" jadi "=" di detik 1,2,
  tiga langkah besar 1 − 0,9 = 0,1 / 0,01 / 0,001, rentetan zoom lalu "= 0", persegi luas 1 yang diisi 9/10 berulang
  dengan kamera menyelam, payoff, kartu penutup.
- Cerita uji: `stories/uji-pythagoras.tsx` (11 dtk): bukti Pythagoras dengan menggeser empat segitiga.
- Still `Sampul` 1080x1350 untuk thumbnail feed. Pilot: `stories/pilot-sembilan.tsx` (4 dtk). Demo bidang
  koordinat: `stories/demo-kisi.tsx` (Composition `Kisi`, 4 dtk) untuk pola grafik + kisi bertransformasi.

## 2. Pasang

1. Salin folder `template/` di dalam skill ini ke folder project baru.
2. Di folder itu jalankan `npm ci` (Node 20.19+ atau 22.13+). ffmpeg harus ada di PATH.
3. Cek contoh:
   `node node_modules/@remotion/cli/remotion-cli.js still src/styles/matematika/entry.tsx Contoh out/matematika/f240.png --frame=240 --gl=angle`
   Kalau terlihat persamaan `1 − 0,999 = 0,001` di atas garis bilangan pada latar hitam, pemasangan beres.
   Huruf (STIX Two Text, Fraunces, Inter Tight) diunduh dari Google Fonts saat render, jadi butuh internet.

## 3. Membuat cerita baru

1. **Tulis cerita dulu dalam 4-8 beat** dan **minta persetujuan pengguna** sebelum membuat kode. Per beat: kalimat
   narasi, apa yang tergambar, persamaan di layar, perkiraan detik.
   - Hook = GERAK + PERTANYAAN di frame 0: klaim yang terdengar salah, besar dan terbaca (mis. "Ini SAMA dengan 1?"),
     garis bilangan sudah menyelam; kejutan pertama (morph + dentum + zoom cepat) di detik 1-1,5.
     Persamaan pembuka sudah utuh di frame 0 (bukan judul kosong).
   - Rehook tiap 3-4 detik: persamaan berubah (`EqMorph`), zoom 10x, bentuk menyatu/pecah, kotak sorot, kilat lembut.
   - Payoff/twist di akhir: angka yang tak terduga, "= 0", "= 1", bentuk yang ternyata sama.
   - Padat: satu persamaan besar per beat, maksimal 3 langkah sebelum dipercepat jadi "…"; satu bukti visual
     kuat lebih baik dari dua bukti yang mengulang. Target 25-30 detik termasuk penutup.
   - **Fakta wajib benar.** Tiap angka/klaim dicek ke dua sumber; tulis sumber kecil di layar (`SourceNote`).
     Data grafik dari sumber resmi (BPS, Bank Dunia). Yang tidak pasti dibuang.
2. Salin `stories/uji-pythagoras.tsx` (pendek, satu adegan) atau `stories/sembilan.tsx` (panjang, banyak adegan)
   menjadi `stories/<nama>.tsx`. Pakai komponen dari `kit/` saja.
3. Kerangka komponen:
   ```tsx
   const f = useCurrentFrame();
   <MathStage f={f}>                              // latar, filter, butiran; menunggu huruf
     <Scene f={f} from={0} to={300} first>        // dissolve 12 frame + dorong pelan
       <Backdrop f={f} />                         // kisi titik samar
       ...isi...
       <Caption f={f} from={-6} to={120} lines={[words("Kalimat *penting*", [0, 12])]} />
     </Scene>
     <Brand />                                    // "TypeMotion" kecil di y 300
   </MathStage>
   ```
4. Persamaan (`kit/eq.tsx`): susun token, beri KUNCI yang sama pada suku yang "sama" di persamaan berikutnya.
   ```tsx
   const A: Tok[] = [frac("fr", "1", "3"), sym("eq", "="), t("r", "0,333…", "saffron")];
   const B: Tok[] = [t("fr", "1", "violet"), sym("eq", "="), t("r", "0,999…", "saffron")];
   <Eq toks={A} y={640} size={130} shown={ramp(f, 0, 10) + ramp(f, 12, 20) + ramp(f, 22, 30)} />  // tulis per suku sesuai VO
   <EqMorph a={A} b={B} t={ramp(f, 60, 78)} yA={640} sizeA={130} sizeB={150} />                  // suku meluncur
   <EqBox toks={B} keys={["r"]} y={640} size={150} p={ramp(f, 90, 110)} color="saffron" />      // kotak sorot
   ```
   Token: `t` teks tegak, `v` variabel miring, `sup` pangkat, `frac` pecahan, `sym` simbol garis
   (`= ≈ + − × →`, bisa morph). Spasi tambahan setelah suku: `t("k", "1,5", undefined, { sp: 0.12 })` (em).
   Pakai koma desimal Indonesia (`0,5`) dan `…` untuk berulang.
   Persamaan panjang: kecilkan `size` (lebar layar 1080, sisakan 60 px kiri-kanan). `tokCenter()` memberi titik
   tengah suku untuk panah/label.
5. Gambar (`kit/draw.tsx` + `kit/geom.ts`): semua bentuk = daftar titik.
   - Tergambar: `<Stroke pts={circlePts(540, 980, 220)} closed p={ramp(f, 0, 30)} pen />`.
   - Bidang berisi: `<Shape pts={rectPts(x, y, w, h)} fill="saffron" fillOp={0.3} stroke="saffron" p={...} />`.
   - Berubah bentuk: `lerpPts(resample(A, 120, true), resample(B, 120, true), t)` (lingkaran ke persegi, dll).
     Untuk bukti luas, geser benda dengan `lerpPts` antar titik yang hanya bertranslasi (bentuk tetap sama).
   - Lainnya: `polygonPts`, `sectorPts` (juring pie), `fnPts` (grafik fungsi), `Dot`, `Arrow`, `Brace`, `Label`.
6. Garis bilangan dan bidang (`kit/plane.tsx`):
   - `<NumberLine y lo hi />`: animasikan `lo/hi` untuk zoom; tanda dan label bertingkat muncul sendiri.
   - `<Approach z target seq label gapLabel />`: barisan menuju target dengan celah merah (limit, deret, pembulatan).
     Naikkan `z` 1 = zoom 10x; pasang perubahan persamaan tepat saat z melewati bilangan bulat.
   - `planeMap(O, unit, M, warp?)` + `<Plane map />`: kisi koordinat; animasikan matriks dengan `lerpM` atau beri
     `warp` (dengan `samples={40}`) untuk kisi melengkung. Grafik: `<Stroke pts={fnPts(Math.sin, -6, 6, 200, map)} />`.
   - Zoom ke dalam bentuk (seperti persegi di cerita contoh): bungkus isi dengan `clipPath` jendela tetap lalu
     `transform={camT(qx, qy, zoom, sx, sy)}`; garis di dalamnya pakai `vectorEffect="non-scaling-stroke"`.
7. Teks besar: satu `Caption` per kalimat narasi, maksimal 3 baris x ~22 huruf, ukuran 68-80, `y` 1270-1330.
   Kata di antara `*bintang*` diberi warna sorot (parameter ketiga `words`). Penutup: `<Cta f={f} f0={...} />`
   selama >= 105 frame (3,5 dtk).
8. Daftarkan di `entry.tsx` (`Composition` + `durationInFrames`), render still di 6-10 frame, periksa, baru render penuh.

## 4. Aturan yang paling sering dilanggar (periksa tiap still)

- **Satu warna = satu makna** sepanjang video (mis. kunyit = yang dicari, delima = celah/selisih, lembayung = hasil).
  Jangan menambah warna keempat; sisanya gading/abu.
- Persamaan tidak boleh keluar layar: cek suku terpanjang (mis. `1 − 0,999999 = 0,000001`), turunkan `size`.
- Kunci token harus konsisten antar persamaan; kalau kunci berbeda, suku memudar alih-alih meluncur.
- Dua persamaan di y yang sama saat dissolve antar adegan saling tumpuk: pudarkan yang lama lebih dulu.
- Label angka harus cocok dengan persamaan di frame yang sama (celah 0,001 di garis = 0,001 di persamaan).
- Matematika harus benar di setiap frame: animasi luas hanya boleh menggeser/memutar, bukan meregangkan.
- Teks di y 300-1450, tidak menutupi persamaan atau bentuk utama. Satu teks besar per layar.
- Frame 0 sudah bergerak dan persamaan pembuka sudah terbaca; tanpa layar hitam/fade-in.
- Semua gerak dari nomor frame (`useCurrentFrame`, `ramp`, `interpolate`, `Math.sin(f*k)`, `hash`), tanpa `Math.random()`.
- Kilat (`Flash`) maksimal opacity 0,15: lebih dari itu latar jadi ungu keruh.
- Filter `#glow`/`#glowBig` sudah `userSpaceOnUse`; kalau membuat filter sendiri, pakai juga, karena garis lurus
  mendatar/tegak (tinggi kotak 0) hilang dengan filter berbasis persen.
- Tidak meniru channel mana pun: jangan menambah maskot, jangan memakai palet biru-cokelat-kuning khas atau huruf
  Computer Modern.

Cara periksa: render still `--scale=0.4` di banyak frame, gabungkan dengan ffmpeg `hstack`, lihat seukuran HP.

## 5. Perintah render

```
node node_modules/@remotion/cli/remotion-cli.js still src/styles/matematika/entry.tsx Contoh out/matematika/f240.png --frame=240 --gl=angle --scale=0.5
node scripts/render.mjs Contoh out/matematika/contoh.mp4 --entry=src/styles/matematika/entry.tsx --concurrency=2
node node_modules/@remotion/cli/remotion-cli.js still src/styles/matematika/entry.tsx Sampul out/matematika/sampul.png --gl=angle
```

Jalankan `node` langsung (bukan `npx`). Pilot cepat: tambahkan `--frames=0-120` pada render.
Lembar kontak: `ffmpeg -i f1.png -i f2.png ... -filter_complex hstack=inputs=6 sheet.jpg`.
Gabung suara buatanmu: `ffmpeg -i video.mp4 -i suara.wav -c:v copy -c:a aac video-bersuara.mp4`.
Render ringan (SVG tanpa filter berat): video 35 detik dengan concurrency 1 kira-kira 8-12 menit.

## 6. Rujukan

Palet, tipografi, aturan bentuk, gerak, larangan, jenis cerita yang cocok, dan peta file ada di `references/STYLE.md`.
