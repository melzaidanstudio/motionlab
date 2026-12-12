# Gaya 34 — Demo Aplikasi

Ringkas: HP 3D sungguhan (bingkai aluminium lavender bersudut bulat, kaca depan, modul tiga kamera di punggung) melayang di latar plum gelap dan miring pelan, sementara layarnya menjalankan UI aplikasi buatan sendiri yang hidup: di-scroll, di-tap, berpindah halaman, lembar bawah naik, notifikasi turun. Bagian penting UI (notifikasi, pilihan warna, total bayar) diangkat keluar dari kaca sebagai Callout 3D yang ikut paralaks. "Tokohnya" adalah alur pemakaian aplikasi.

Cocok untuk: toko online, UMKM yang jualan lewat aplikasi/web, startup, cara pesan/booking/bayar langkah demi langkah, fitur baru aplikasi. Tidak cocok: cerita bertokoh, topik tanpa alur layar, produk fisik yang harus diputar 360°.

## Palet
- Latar video: gradasi plum `#2A1533` (atas) → `#140A1C` (bawah); cahaya lilac `#8B5FBF` (α .53, radial 60 × 40 %, bergeser pelan); cahaya mentega `#F2C14E` (α .2, radial di bawah); kisi titik putih α .07 tiap 36 px; untaian benang `#C9A8E8` α .22 tebal 16 px (motif merek, boleh diganti bentuk lain).
- Aplikasi: kertas `#FBF6EE`, kartu `#FFFFFF`, tinta `#2B1633`, tinta lembut `#7A6684`, garis `#EADFD3`, tombol utama plum `#4B2357` + teks krem `#FBF3E4`, aksen mentega `#F2C14E` + teks `#3A2110` (harga, badge, tombol tambah).
- Badan HP: bingkai `#CBB8DC` (logam), punggung `#A68CBD` (doff), kaca `#07060A`, lensa `#0B0B12`.
- Warna produk/varian (contoh benang): plum `#6B3478`, mentega `#EFC152`, langit `#7FA6DD`, mawar `#E48AA0`, krem `#EADBC2`, bata `#B9574A`; tiap kartu produk berlatar versi pucatnya (`#EFE2F2`, `#FBF0D2`, `#E3EDF9`, `#FBE6EA`, `#F5EFE5`, `#F6E3DF`).
- Untuk merek lain: ganti satu objek token (latar, primer, aksen); jangan oranye terang, hijau toko, atau gradasi pink-ungu-oranye milik aplikasi terkenal.

## Tipografi
- **Fraunces** 600 (caption video, judul halaman, logo toko; italic 500 untuk aksen).
- **Manrope** 600-800 (semua UI, harga, tombol, badge).
- UI dirancang di layar logis 360 × 780 px, huruf UI minimal 13 px, harga 17-27 px, judul halaman 22-26 px (digambar 2× = 720 × 1560).
- Caption video: Fraunces 600, 64-70 px, krem `#FBF3E4`, `letterSpacing` -1, bayangan 0 4 px 24 px `rgba(10,4,14,.6)`.
- Tombol ajakan: Manrope 800, 52 px, tinggi 128 px, radius 64 px, mentega; sub-teks Manrope 700 36 px `#D9C7EA`.

## Gerak & kamera
- Kamera diam (fov 30, jarak 12); yang bergerak adalah HP lewat daftar kunci pose `[detik, x, y, z, rx, ry, rz]` dengan easeInOutCubic, ditambah goyang mengambang: y ±0,05 (sin 0,045/frame), rx ±0,035, ry ±0,06, rz ±0,012.
- Posisi dasar HP `(0, 0,22, -1,7)` supaya puncak HP di bawah y ±440. Saat Callout: HP mendekat z +0,9 dan miring ry 0,2-0,36, rx 0,1-0,16 supaya kedalaman terlihat.
- Hook: HP berputar masuk dari jauh `(1,4; -2,6; -9; rx -0,5; ry -3,4; rz -0,3)` → `(0; -0,52; 0,35; 0,04; 0,2)` dalam 1,6 dtk easeOutCubic (punggung dan lensa terlihat dulu), layar diredupkan lalu menyala.
- Dalam aplikasi: halaman baru mendorong dari kanan (halaman lama geser -28 % dan meredup), lembar bawah naik easeOutCubic 0,4 dtk, layar sukses membuka sebagai lingkaran dari titik tap, centang tergambar 0,4 dtk. Tidak ada potong keras.
- Jari (`TapRipple`): ujung jari bulat melayang 34 px di atas kaca dengan bayangan, turun dan mengecil saat tap, lalu cincin riak menyebar 0,5 dtk.
- Elemen UI selalu bereaksi: kartu mengecil 0,96 saat ditekan, tombol menyusut, badge keranjang meloncat (easeOutBack), foto produk berganti warna halus 0,3 dtk, item "terbang" ke ikon keranjang.
- Callout: naik easeOutBack (lift 70-90 px, skala 1,12-1,25), tahan ±1,5 dtk, turun; label kecil (`tag`) di atas/bawah elemen; elemen asli disembunyikan selama terangkat.
- Pita kilau kaca (`GlassSheen`) bergeser mengikuti kemiringan HP.
- Rehook tiap 2-3 dtk: scroll, tap, halaman baru, callout, item terbang, lembar naik, centang.

## Tempo & struktur
- 35-60 dtk, ±12-14 beat 3-4 dtk. Satu aplikasi, satu HP; variasi dari halaman, tap, callout, dan pose HP.
- Hook ≤ 2 dtk: HP sudah berputar di frame 0, notifikasi menarik ("Pesanan baru!", "Slot tersisa 2") turun lalu terangkat; caption pertama sudah tampil.
- Isi: langkah bernomor 1-5 (tiap langkah 1-2 beat: tunjukkan → tap/callout → hasil), misalnya katalog → detail → pilih varian → keranjang → total → bayar.
- Penutup: layar sukses + notifikasi kurir/konfirmasi, lalu HP mundur ke atas `(0; 0,48; -2,6)` dan tombol ajakan muncul lalu ditekan (cincin mentega).

## Caption & teks layar
- Caption dari `transcript.json`: satu frasa 2-6 kata, satu baris (maks 2), muncul kata demi kata tepat di `word.start` (naik 30 px → 0, opasitas 0 → 1, 0,33 dtk easeOutCubic), keluar pudar 8 frame. Frame 0: frasa pertama sudah tampil penuh.
- Saat narasi menyebut langkah, nomor langkah tampil di bulatan mentega 84 px (Manrope 800 46 px, teks `#3A2110`) di kiri caption, masuk easeOutBack(2) 10 frame.
- Posisi: pusat y 300-400, di atas HP. Puncak HP selalu di bawah y ±440; caption tidak pernah tertutup HP atau Callout.
- Tombol ajakan di y ±1430 sesudah HP mundur ke atas.
- Zona aman studio: atas 180, bawah 1540, kiri 70, kanan 930. Callout yang terangkat tetap di dalam x 70-930.
- Nama toko/akun dari data/brand.json dipakai di `Logo` aplikasi dan di tombol ajakan; tidak ada logo merek nyata.

## Suara
- Speko: gaya **semangat** (cepat, jelas, ramah jualan) untuk promo aplikasi/toko; **ceria** untuk UMKM santai.
- Musik: pop/lo-fi ringan dengan petikan (pluck) dan ketukan bersih, ±15 dB di bawah suara.
- SFX UI (±15-20): klik lembut tiap tap, "ting" notifikasi, swish halus tiap dorong halaman dan lembar naik, pop saat Callout naik, "plop" item masuk keranjang, chime sukses saat centang, whoosh saat HP berputar masuk dan mundur.

## Wajib
- Frame 0 sudah bergerak (HP berputar), bukan judul diam.
- Layar pas di muka HP, tidak bergeser dari bingkai; punggung HP terlihat saat berbalik dan layar disembunyikan saat muka membelakangi kamera.
- Callout: elemen asli disembunyikan selama terangkat (tidak dobel); label tidak menutupi informasi kunci; kartu notifikasi berlatar penuh (tidak transparan).
- Jari menekan tepat di tombol/elemen yang berubah; tiap tap diikuti reaksi UI.
- Harga konsisten: total = subtotal + ongkir dihitung kode (`cartTotal`), format `rupiah()` = `Rp189.000`.
- Ukuran HP dan layar diubah bersama (`PHONE` 2,2 × 4,62 × 0,24, radius 0,36, layar 2,0 lebar rasio 360:780, radius layar 0,27).
- Ikon digambar sendiri dengan garis.

## Jangan
- Jangan warna, ikon, logo, atau susunan layar yang bisa dikenali sebagai aplikasi belanja/sosial nyata.
- Jangan teks UI kabur: jangan menskala tekstur layar kecil; gambar UI 2× (atau 3× untuk close-up).
- Jangan orbit kamera; jangan HP menutupi caption.
- Jangan ketik total harga manual; jangan harga berbeda antar halaman.
- Jangan tap tanpa reaksi, jangan layar diam lebih dari 3 dtk.

## Membangun di motlab
- **three.js** lewat `templates/template-three.html` (kosongkan `MODEL`, buang kotak placeholder dan lantai bayangan bawaan). Badan HP three.js; layar = canvas 2D 720 × 1560 (UI 360 × 780 digambar `ctx.scale(2,2)`) dijadikan `CanvasTexture` pada bidang tepat di depan kaca (`FRONT_Z + 0,006`), `needsUpdate = true` hanya saat isi berubah. Latar, caption, tombol ajakan digambar di canvas 2D `#c` (latar sebelum salinan WebGL dengan renderer `alpha: true`, caption sesudahnya). Alternatif lebih ringan: `scripts/gl3d.js` + `templates/template-3d.html` (panel layar + badan kaca gelap + tumpukan irisan tepi, lihat "A phone" di `engine-3d.md`).
- Port dari `asli/kode/mockup/`: `kit/tokens.ts` (THEME, YARN, `rupiah`, layar logis) apa adanya; `kit/pose.ts` (`PHONE`, `poseAt`, `float`, `addPose`, `phoneMatrix` Euler "YXZ", `project`, `facesCamera`) — `screenCss`/`cameraCss` tidak perlu karena layar jadi tekstur.
- `kit/Phone.tsx` → `PhoneBody`: `ExtrudeGeometry` persegi bulat (bevel 0,05, 6 segmen, curveSegments 24), kaca `ShapeGeometry` sedikit lebih kecil, punggung, modul 3 lensa + cincin, tombol samping; bahan bingkai MeshPhysical metalness 1 roughness 0,22 clearcoat 0,6, punggung roughness 0,55, kaca roughness 0,04 clearcoat 1. Ruang softbox PMREM (panel atas, strip kiri putih, kanan hangat, depan lilac) dibuat sekali. `FloorShadow` → elips radial di canvas 2D di bawah HP (membesar dan pudar saat HP naik).
- `kit/Screen.tsx` (`StatusBar`, `Icon`, `Logo`, `AppBar`, `BottomNav`, `Page` transisi dorong), `kit/ProductGrid.tsx` (`cardRect`), `kit/ProductDetail.tsx` (`Swatches`, `AddButton`, `DETAIL`), `kit/CartSheet.tsx` (`TotalRow`, `PayButton`, `CART`, `cartTotal`), `kit/Toast.tsx` (`ToastCard`, `SuccessScreen`), `kit/KnitBag.tsx` (produk SVG → Path2D): port tata letak dan angkanya jadi fungsi gambar canvas yang menerima nilai 0..1 per gerak.
- `kit/Callout.tsx` → `Callout` = bidang terpisah bertekstur kecil (gambar elemen yang sama) di koordinat lokal HP, z naik `height × lift`, skala 1 → `scale`, bayangan lembut di kaca; `TapRipple` = lingkaran jari + bayangan + cincin di bidang yang sama. `kit/Overlay.tsx` → `Backdrop`, `Caption`, `CtaButton` di canvas 2D. `stories/rajut-nina.tsx` = contoh tabel pose dan beat (baca saja).
- Font: `python "C:/Users/Zai/MotionLab/.claude/skills/motlab/scripts/get_font.py" get "Fraunces" "ital,wght@0,500;0,600;0,700;1,500"` dan `"Manrope" "wght@500..800"`; tunggu `document.fonts.load` untuk keduanya sebelum menggambar tekstur layar pertama.
- Performa (GTX 1650): tanpa shadow map (bayangan lantai digambar 2D), satu PMREM statis, satu lampu kunci + dua rim; geometri HP ±10-20 ribu segitiga sudah cukup; tekstur layar 720 × 1560 (1080 × 2340 hanya saat close-up); update tekstur maks sekali per frame. `SUB` 1, blur gerak hanya saat putaran masuk.

## Contoh frame
- `asli/contoh-1.jpg` — tiru: HP lavender melayang miring sedikit di latar plum gelap dengan untaian benang samar, layar katalog toko tas rajut (banner "Koleksi Musim Hujan", chip kategori, grid kartu produk berlatar pastel, harga Manrope, tombol + mentega, nav bawah plum), notifikasi "Pesanan baru!" terangkat keluar kaca dengan bayangan; caption Fraunces krem "Ting! Pesanan baru masuk." di y ±330 di atas HP.
