// Pasang gaya Lemo-Opuscar ke MotionLab sebagai referensi/op-<slug>/ (tab "Visual Opus" di jendela pilih gaya).
//   node tools/opuscar/pasang.mjs [folder-opuscar] [--gambar-ulang]
// Folder Opuscar bawaan: C:/Users/Zai/lemo-opuscar (clone git; perbarui dengan `git pull`, lalu jalankan ini lagi).
// Untuk setiap gaya di tools/opuscar/terjemahan.json: info.json, gaya-motlab.md, thumb.jpg (3:4), asli/contoh-1.jpg
// (poster demo) dan asli/contoh-2.jpg (style frame), plus nomornya di referensi/_nomor.json (69 + nomor Opuscar).
// Panduan gaya Opuscar tidak disalin: gaya-motlab.md menunjuk ke STYLE.md di folder clone (lisensi CC BY-NC + izin
// pemakaian sendiri; lihat docs/OPUSCAR.md). Aman dijalankan berulang kali.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const args = process.argv.slice(2);
const ULANG = args.includes('--gambar-ulang');
const SRC = path.resolve(args.find(a => !a.startsWith('--')) || 'C:/Users/Zai/lemo-opuscar');
const REF = path.join(ROOT, 'referensi');
const T = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools', 'opuscar', 'terjemahan.json'), 'utf8'));
const SRC_URL = SRC.replace(/\\/g, '/');

if (!fs.existsSync(path.join(SRC, 'styles'))) { console.error(`Folder Opuscar tidak ditemukan: ${SRC}`); process.exit(1); }

function ffmpeg(...a) {
  const r = spawnSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', ...a], { encoding: 'utf8' });
  if (r.status !== 0) throw new Error(`ffmpeg gagal: ${(r.stderr || r.error?.message || '').trim().split('\n').pop()}`);
}
const perlu = (out, src) => ULANG || !fs.existsSync(out) || fs.statSync(out).mtimeMs < fs.statSync(src).mtimeMs;

function gayaMotlab({ nomor, t, s, slug, kat }) {
  const dir = `${SRC_URL}/styles/${slug}`;
  const uses = (s.uses || []).join(', ');
  return `# Gaya ${nomor} — ${t.nama}

Ringkas: ${t.ringkas}.

Cocok untuk: ${t.cocok}. (Asli: ${uses}.)

Asal: gaya "${s.en}" dari Lemo-Opuscar oleh Lemomo (LemoLab), kategori ${kat}. Demo aslinya: *${s.film}*, ${s.line}
Lisensi dan aturan pemakaian: \`<STUDIO>/docs/OPUSCAR.md\` (wajib dibaca bersama file ini).

## Aturan tampilan (berlaku penuh)
- **Panduan gaya: \`${dir}/STYLE.md\`** (bahasa Inggris). Baca seluruhnya sebelum menulis adegan. Semua bagiannya
  berlaku: inti gaya ("Essence, and what it is not"), bahan dan cara render, logika warna, huruf dan subtitle, gerak,
  kamera, suara, ruang variasi, dan jebakan. Yang diubah hanya hal yang disebut di \`docs/OPUSCAR.md\` (tegak
  1080×1920 30 fps, narasi Speko, caption studio, musik studio, teks bahasa Indonesia).
- Contoh gambar: \`<STUDIO>/referensi/op-${slug}/asli/contoh-1.jpg\` (poster demo) dan \`asli/contoh-2.jpg\` (style
  frame, kalau ada). LIHAT dengan Read sebelum membangun dan bandingkan dengan gambar diammu.
- Resep teknik: \`${dir}/DEMO.md\` dan kode di \`${dir}/demo/\` (engine, index.html, timeline), plus pustaka
  \`${SRC_URL}/core/\`. Boleh dibaca dan disalin/di-port ke folder episode (MIT). Pelajari tekniknya; jangan membuat
  ulang film demonya.
- **Jangan menjalankan** \`build.sh\`, \`setup.sh\`, npm, pip/uv, python, atau skrip apa pun dari folder Opuscar, dan jangan
  mengubah file di sana.

## Tempo & struktur
- Video tegak dengan narasi Speko. Hook di 2 detik pertama: gambar sudah beraksi dan caption sudah tampil di frame 0.
  Setiap 3–4 detik ada hal baru yang terlihat (objek baru, gerak kamera, label, perubahan warna).
- Irama dan bahasa kamera mengikuti bagian "Motion quality", "Camera grammar" dan "Native moves" di \`STYLE.md\`.
  Kalau gaya ini dirancang sebagai satu gerak kamera panjang atau satu halaman yang tumbuh, pertahankan, asal tetap
  ada perubahan tiap 3–4 detik.
- Naskah ditulis supaya bisa digambar dalam gaya ini: benda, tempat, dan aksi yang cocok dengan "Cocok untuk" di atas.

## Wajib
- Inti gaya tetap utuh di format tegak: susun ulang komposisi untuk 1080×1920, jangan memotong gambar mendatar.
- Semua teks di layar dan caption berbahasa Indonesia, dengan huruf dan tampilan caption sesuai "Type & subtitles".
- Deterministik: setiap frame dihitung dari \`t\` saja (seed tetap untuk acak).
- Bahan nyata (rekaman, foto, data, citra) hanya mengikuti bagian "Gaya dengan bahan nyata" di \`docs/OPUSCAR.md\`.

## Jangan
- Semua yang ada di bagian "Pitfalls of the medium" dan "what it is not" di \`STYLE.md\`.
- Gambar atau video dari AI, Clawd (maskot Anthropic), logo/antarmuka/tokoh milik pihak lain, tokoh dan adegan dari
  film yang sudah ada.
- Mengirim isi \`STYLE.md\` / \`DEMO.md\` ke layanan mana pun atau menyalinnya ke luar laptop ini.
`;
}

const nomorFile = path.join(REF, '_nomor.json');
let nomorMap = {}; try { nomorMap = JSON.parse(fs.readFileSync(nomorFile, 'utf8')); } catch {}

const hasil = { dipasang: [], dilewati: [], belum: [], gagal: [] };
const slugs = fs.readdirSync(path.join(SRC, 'styles'), { withFileTypes: true })
  .filter(d => d.isDirectory() && fs.existsSync(path.join(SRC, 'styles', d.name, 'style.json'))).map(d => d.name);

for (const slug of slugs) {
  if (slug === '_template' || slug === 'my-style') continue;
  if (T._dilewati[slug]) { hasil.dilewati.push(`${slug} (${T._dilewati[slug]})`); continue; }
  const t = T.gaya[slug];
  if (!t) { hasil.belum.push(slug); continue; }
  try {
    const sdir = path.join(SRC, 'styles', slug);
    const s = JSON.parse(fs.readFileSync(path.join(sdir, 'style.json'), 'utf8'));
    const nomor = 69 + Number(s.num);
    const kat = T._kategori[s.category_en] || s.category_en;
    const nama = `op-${slug}`;
    const dir = path.join(REF, nama);
    fs.mkdirSync(path.join(dir, 'asli'), { recursive: true });

    fs.writeFileSync(path.join(dir, 'info.json'), JSON.stringify({
      nama, nomor, judul: `Gaya ${nomor}: ${t.nama}`, ringkas: t.ringkas, cocok_untuk: t.cocok, kategori: [kat],
      sumber: 'Opuscar', contoh_ide: t.ide,
      opuscar: { slug, nama_asli: s.en, nomor_asli: s.num, kategori_asli: s.category_en, film_demo: s.film, folder: `${SRC_URL}/styles/${slug}` },
    }, null, 2) + '\n');
    fs.writeFileSync(path.join(dir, 'gaya-motlab.md'), gayaMotlab({ nomor, t, s, slug, kat }));

    const poster = path.join(sdir, 'poster.jpg');
    if (fs.existsSync(poster)) {
      const thumb = path.join(dir, 'thumb.jpg'), c1 = path.join(dir, 'asli', 'contoh-1.jpg');
      if (perlu(thumb, poster)) ffmpeg('-i', poster, '-vf', 'crop=ih*3/4:ih,scale=432:576:flags=lanczos', '-q:v', '4', thumb);
      if (perlu(c1, poster)) ffmpeg('-i', poster, '-vf', 'scale=1280:-2:flags=lanczos', '-q:v', '3', c1);
    }
    const frame = path.join(sdir, 'demo', 'stills', 'styleframe.jpg'), c2 = path.join(dir, 'asli', 'contoh-2.jpg');
    if (fs.existsSync(frame) && perlu(c2, frame)) ffmpeg('-i', frame, '-vf', 'scale=1280:-2:flags=lanczos', '-q:v', '3', c2);

    nomorMap[nama] = nomor;
    hasil.dipasang.push(`${nomor} ${nama}`);
  } catch (e) { hasil.gagal.push(`${slug}: ${e.message}`); }
}

fs.writeFileSync(nomorFile, JSON.stringify(nomorMap, null, 2) + '\n');
console.log(`Dipasang: ${hasil.dipasang.length} gaya (Gaya ${hasil.dipasang.map(x => +x.split(' ')[0]).sort((a, b) => a - b).filter((v, i, a) => i === 0 || i === a.length - 1).join('–')})`);
if (hasil.dilewati.length) console.log(`Sengaja dilewati: ${hasil.dilewati.join('; ')}`);
if (hasil.belum.length) console.log(`Gaya baru yang belum diterjemahkan (tambahkan ke terjemahan.json): ${hasil.belum.join(', ')}`);
if (hasil.gagal.length) { console.log(`Gagal: ${hasil.gagal.join('; ')}`); process.exitCode = 1; }
