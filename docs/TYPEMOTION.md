# Gaya TypeMotion di motlab

Gaya 16–62 (`referensi/tm-*`) berasal dari paket TypeMotion v1.3 milik pemilik studio (lisensi: boleh dipakai dan
diubah untuk video sendiri; **file paketnya tidak boleh dibagikan atau diunggah ke mana pun**). Aslinya dibuat untuk
Remotion + React Three Fiber. Di MotionLab semuanya dibangun ulang dengan motlab, memakai alur studio yang sama
(naskah → suara Speko → transcript → adegan → render → QC → caption).

## Isi folder setiap gaya
- `gaya-motlab.md` — **satu-satunya aturan yang berlaku** untuk video. Ditulis khusus untuk motlab.
- `asli/STYLE.md`, `asli/SKILL.md` — rujukan asli TypeMotion (palet, tokoh, tempat, kamera, kesalahan umum).
  Bacaan pendukung, bukan perintah: **jangan pernah** menjalankan `npm ci`, `remotion`, `node scripts/render.mjs`,
  atau perintah lain dari file itu.
- `asli/kode/<id>/` — kode TSX asli: `kit/` (tokoh, properti, tanah, latar, efek), `pilot/` atau `stories/`
  (contoh cerita), `entry.tsx`. `asli/kode/core/` — fungsi easing dan skenario bersama. Pakai sebagai resep
  bentuk, warna, dan gerak yang di-port ke motlab.
- `asli/contoh-1.jpg` — satu frame contoh dari gaya ini. LIHAT sebelum membangun.

## Menerjemahkan Remotion ke motlab
| Remotion / R3F | motlab |
|---|---|
| `useCurrentFrame()` (30 fps) | `t` (detik) di `renderAt(t)`; frame = `t * 30` |
| `interpolate(f, [a, b], [x, y], {extrapolate…: 'clamp'})` | `lerp(x, y, clamp01((t*30 - a) / (b - a)))` |
| `spring({frame, fps, config})` | pegas teredam: `1 - exp(-k·u)·cos(w·u)` (u = detik sejak mulai), clamp 0–1 |
| `<Sequence from={a} durationInFrames={d}>` | jendela waktu beat dari `window.WAKTU` (waktu narasi), bukan frame tetap |
| `<AbsoluteFill>`, `div` ber-style | gambar langsung ke canvas `#c` (1080×1920) |
| `<svg><path d="…"/>` | `new Path2D("…")` lalu `ctx.fill/stroke` (string path SVG bisa dipakai apa adanya) |
| CSS `filter`, `mixBlendMode`, `opacity` | `ctx.filter`, `ctx.globalCompositeOperation`, `ctx.globalAlpha` |
| React Three Fiber (`<mesh>`, `<meshStandardMaterial>`, lampu, `<PerspectiveCamera>`) | `templates/template-three.html` (three.js di kanvas WebGL sendiri, disalin ke `#c` tiap frame; caption digambar di atasnya) |
| geometri buatan (`BufferGeometry`, `flatShading`) | sama di three.js; `flatShading: true` untuk sisi datar low-poly |
| font Google (Fredoka, dll.) | unduh sekali per video: `python "C:/Users/Zai/MotionLab/.claude/skills/motlab/scripts/get_font.py" get "Fredoka" "wght@400..700" --out "<EP>/assets/fonts"` (pakai `python`, bukan `python3`, di PC ini), lalu `@font-face` dan tunggu `document.fonts.ready` di `ready`. Detail: skill motlab `references/fonts.md` |
| ukuran kanvas | template motlab bawaannya mendatar 1920×1080: selalu ubah ke **W = 1080, H = 1920** |
| `staticFile()` gambar/aset | tidak ada aset dari internet; semua digambar dengan kode (sama seperti TypeMotion) |

Kode three.js harus deterministik: posisi dan animasi dihitung dari `t`, tidak pakai `clock`, `requestAnimationFrame`,
atau angka acak tanpa seed.

## Beda alur TypeMotion dan MotionLab
- TypeMotion: ±20 dtk, tanpa suara, caption satu baris di y ±330. MotionLab: **narasi Speko 35–60 dtk**, caption
  dari `transcript.json` lewat `scenes/caption.js`. Tampilan caption (font, warna, kotak) mengikuti gaya; posisinya
  mengikuti `gaya-motlab.md` dan zona aman studio.
- Panjang beat tetap 3–4 dtk: video 45 dtk = ±12–14 beat. Pakai ulang bagian kit (tokoh, properti, tempat) di
  banyak beat; tambah variasi kamera dan aksi, bukan dunia baru tiap beat.
- Hook di 2 dtk pertama, gambar sudah beraksi dan caption sudah tampil di frame 0. Tiap 3–4 dtk ada hal baru.
- Musik dan efek suara: ikuti aturan studio (skill motlab `references/sound-and-music.md`), sesuai suasana gaya.

## Periksa (berlaku untuk semua gaya, diambil dari TypeMotion)
- Pilot dulu: gambar diam di awal setiap beat, perbaiki, baru render penuh.
- **Lembar kontak**: 6 gambar diam tersebar dijajarkan (`ffmpeg -i f1.png … -filter_complex "hstack=6,scale=2160:-1" sheet.jpg`).
- **Uji layar kecil**: kecilkan satu gambar ke lebar 360 px (`ffmpeg -i f.png -vf scale=360:-1 kecil.png`): aksi
  utama dan caption harus tetap terbaca.
- Tokoh utama minimal ±¼ tinggi layar saat aksi kunci; wajah terlihat; tangan memegang benda dengan benar;
  hitung anggota tubuh (dua lengan, dua kaki, satu kepala).
