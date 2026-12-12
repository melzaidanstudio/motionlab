// Pasang paket Editor Brain (jadi-momot) ke MotionLab: mesinnya di paket/jadi-momot/, kartu gayanya di referensi/jm-NNN/
// (tab "Editor Brain" di jendela pilih gaya). Paket ini berbayar: paket/ dan referensi/jm-*/ ada di .gitignore.
//   node tools/jadimomot/pasang.mjs [jadi-momot.zip | folder-paket]
// Tanpa argumen: pakai paket yang sudah ada di paket/jadi-momot/ (dipasang ulang kartunya saja).
// Dengan zip: isinya (.claude/skills/editor dan .claude/skills/cek) disalin ke paket/jadi-momot/editor dan /cek.
// Untuk setiap gaya di daftar-gaya.md: info.json, gaya-motlab.md (menunjuk ke kartu asli gaya/NNN.md + docs/JADIMOMOT.md)
// dan thumb.svg (kartu bernomor). Kalau ada paket/jadi-momot/thumbs/NNN.jpg, itu yang dipakai jadi thumb.jpg.
// Aman dijalankan berulang kali. Hanya node + unzip bawaan sistem; tidak memasang apa pun.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const PAKET = path.join(ROOT, 'paket', 'jadi-momot');
const REF = path.join(ROOT, 'referensi');
const arg = process.argv.slice(2).find(a => !a.startsWith('--'));

/** Copy a folder tree (files only, no links). */
function salin(src, dst) {
  fs.mkdirSync(dst, { recursive: true });
  for (const e of fs.readdirSync(src, { withFileTypes: true })) {
    const a = path.join(src, e.name), b = path.join(dst, e.name);
    if (e.isDirectory()) salin(a, b);
    else if (e.isFile()) fs.copyFileSync(a, b);
  }
}
/** Find the folder that holds editor/SKILL.md (zip layout: .claude/skills/editor). */
function cariSkills(dir) {
  for (const c of [path.join(dir, '.claude', 'skills'), dir, path.join(dir, 'skills')]) if (fs.existsSync(path.join(c, 'editor', 'SKILL.md'))) return c;
  return null;
}

if (arg) {
  const src = path.resolve(arg);
  let skills, tmp;
  if (/\.zip$/i.test(src)) {
    tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'jadi-momot-'));
    const r = process.platform === 'win32'
      ? spawnSync('tar', ['-xf', src, '-C', tmp], { encoding: 'utf8' })
      : spawnSync('unzip', ['-q', '-o', src, '-d', tmp], { encoding: 'utf8' });
    if (r.status !== 0) { console.error(`GAGAL membuka zip: ${(r.stderr || r.error?.message || '').trim()}`); process.exit(1); }
    skills = cariSkills(tmp);
  } else skills = cariSkills(src);
  if (!skills) { console.error('GAGAL isi paket tidak dikenali (editor/SKILL.md tidak ketemu).'); process.exit(1); }
  for (const s of ['editor', 'cek']) if (fs.existsSync(path.join(skills, s))) {
    // alat/roto/node_modules dan model whisper yang sudah terpasang tetap disimpan
    salin(path.join(skills, s), path.join(PAKET, s));
  }
  if (tmp) fs.rmSync(tmp, { recursive: true, force: true });
  console.log(`Paket disalin ke ${PAKET}`);
}

const EDITOR = path.join(PAKET, 'editor');
if (!fs.existsSync(path.join(EDITOR, 'daftar-gaya.md'))) { console.error(`GAGAL paket belum ada di ${EDITOR}. Jalankan: node tools/jadimomot/pasang.mjs <jadi-momot.zip>`); process.exit(1); }
// MotionLab's package.json says "type": "module"; the engine is CommonJS (require), so mark its own folder
fs.writeFileSync(path.join(PAKET, 'package.json'), JSON.stringify({ name: 'jadi-momot', private: true, type: 'commonjs' }, null, 2) + '\n');

// ---- kategori (urut daftar-gaya.md): untuk = form Buat Video yang memakainya
const KAT = [
  { n: 1, nama: 'Iklan monolog', untuk: 'produk', bahan: 'rekaman orang bicara ke kamera', warna: ['#1f2a44', '#f5c542'] },
  { n: 2, nama: 'Hook 3 detik', untuk: 'produk', bahan: 'rekaman orang bicara ke kamera', warna: ['#3b0d0d', '#ff6b4a'] },
  { n: 3, nama: 'Monolog IG / TikTok', untuk: 'produk', bahan: 'rekaman orang bicara ke kamera', warna: ['#2b1846', '#e879f9'] },
  { n: 4, nama: 'Typography', untuk: 'produk', bahan: 'rekaman orang bicara ke kamera', warna: ['#111111', '#f4efe6'] },
  { n: 5, nama: 'Explainer 2D', untuk: 'cerita', bahan: 'suara narasi', warna: ['#123524', '#9be29b'] },
  { n: 6, nama: 'Animasi 3D', untuk: 'cerita', bahan: 'suara narasi', warna: ['#14123a', '#8ab4ff'] },
  { n: 7, nama: 'Teks + lagu', untuk: 'produk', bahan: 'klip + baris teks + lagu', warna: ['#3a2a12', '#ffb347'] },
  { n: 8, nama: 'Cerita animasi', untuk: 'cerita', bahan: 'suara narasi', warna: ['#0e2a33', '#5eead4'] },
  { n: 9, nama: 'Rekam layar', untuk: 'produk', bahan: 'rekaman layar (opsional suara, muka)', warna: ['#0b2545', '#4cc9f0'] },
  { n: 10, nama: 'Testimoni & bukti', untuk: 'produk', bahan: 'bukti asli: video testimoni, screenshot, foto', warna: ['#2d1b0e', '#fbbf24'] },
];

// ---- parse daftar-gaya.md: "## N. Judul (001-012)" lalu baris tabel "| 001 | Nama | Sekali liat |"
const daftar = fs.readFileSync(path.join(EDITOR, 'daftar-gaya.md'), 'utf8');
const gaya = [];
let kat = null;
for (const line of daftar.split(/\r?\n/)) {
  const h = /^##\s+(\d+)\./.exec(line);
  if (h) { kat = KAT.find(k => k.n === +h[1]) || null; continue; }
  const m = /^\|\s*(\d{3})\s*\|\s*([^|]+?)\s*\|\s*(.+?)\s*\|\s*$/.exec(line);
  if (m && kat) gaya.push({ no: m[1], nama: m[2], lihat: m[3], kat });
}
if (!gaya.length) { console.error('GAGAL daftar-gaya.md tidak bisa dibaca.'); process.exit(1); }

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const kartuDari = no => { try { return fs.readFileSync(path.join(EDITOR, 'gaya', `${no}.md`), 'utf8'); } catch { return ''; } };
const ambil = (md, label) => (new RegExp(`\\*\\*${label}:?\\*\\*:?\\s*([^\\n]+)`, 'i').exec(md)?.[1] || '').replace(/\*\*/g, '').trim();
const pendek = (s, n) => s.length <= n ? s : s.slice(0, s.lastIndexOf(' ', n) > n * 0.6 ? s.lastIndexOf(' ', n) : n).replace(/[,;:.\s]+$/, '') + '…';

/** Wrap words into lines of at most `max` characters. */
function bungkus(teks, max, baris) {
  const out = []; let cur = '';
  for (const w of teks.split(/\s+/)) {
    if ((cur + ' ' + w).trim().length > max && cur) { out.push(cur); cur = w; } else cur = (cur + ' ' + w).trim();
  }
  if (cur) out.push(cur);
  if (out.length > baris) { out.length = baris; out[baris - 1] = out[baris - 1].replace(/\s*\S*$/, '') + '…'; }
  return out;
}
function thumbSvg(g) {
  const [bg, ak] = g.kat.warna;
  const nama = bungkus(g.nama, 11, 2);
  const lihat = bungkus(pendek(g.lihat, 90), 26, 4);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 400" width="300" height="400">
<defs><linearGradient id="b" x1="0" y1="0" x2="0.6" y2="1"><stop offset="0" stop-color="${bg}"/><stop offset="1" stop-color="#05060a"/></linearGradient>
<radialGradient id="c" cx="0.85" cy="0.1" r="0.7"><stop offset="0" stop-color="${ak}" stop-opacity="0.45"/><stop offset="1" stop-color="${ak}" stop-opacity="0"/></radialGradient></defs>
<rect width="300" height="400" fill="url(#b)"/><rect width="300" height="400" fill="url(#c)"/>
<text x="22" y="46" font-family="Helvetica, Arial, sans-serif" font-size="15" font-weight="700" letter-spacing="2" fill="${ak}">${esc(g.kat.nama.toUpperCase())}</text>
<text x="16" y="168" font-family="Helvetica, Arial, sans-serif" font-size="118" font-weight="900" fill="${ak}" fill-opacity="0.95" letter-spacing="-4">${g.no}</text>
${nama.map((l, i) => `<text x="22" y="${222 + i * 38}" font-family="Georgia, 'Times New Roman', serif" font-style="italic" font-size="36" fill="#ffffff">${esc(l)}</text>`).join('\n')}
${lihat.map((l, i) => `<text x="22" y="${(nama.length > 1 ? 292 : 262) + i * 20}" font-family="Helvetica, Arial, sans-serif" font-size="14" fill="#ffffff" fill-opacity="0.72">${esc(l)}</text>`).join('\n')}
<rect x="22" y="368" width="56" height="4" rx="2" fill="${ak}"/>
</svg>
`;
}

function gayaMotlab(g, kartu) {
  const matte = /potong orang:?\*\*\s*iya/i.test(kartu);
  return `# Editor Brain ${g.no} — ${g.nama}

Ringkas: ${g.lihat}

Kategori: ${g.kat.nama} (Editor Brain / jadi-momot). Bahan: ${g.kat.bahan}. Form: ${g.kat.untuk === 'cerita' ? 'Video Cerita (narasi)' : 'Video Produk (rekaman pemilik)'}.
Butuh potong orang (matte): ${matte ? 'iya' : 'tidak'}.

**Gaya ini TIDAK dibangun sebagai adegan motlab.** Videonya dibuat oleh mesin Editor Brain lewat
\`node "C:/Users/Zai/MotionLab/app/cli/jadimomot.js" ...\`. Wajib baca, berurutan:
1. \`<STUDIO>/docs/JADIMOMOT.md\` (alur, perintah, aturan studio yang tetap berlaku).
2. Kartu gaya asli: \`<STUDIO>/paket/jadi-momot/editor/gaya/${g.no}.md\` (format \`naskah-${g.no}.json\`, isian, batas).
   Hanya kartu ini; jangan membaca kartu gaya lain.
3. Kalau naskah memakai blok \`aset\`: \`<STUDIO>/paket/jadi-momot/editor/panduan-aset.md\`.

Jangan menyalin isi paket ke luar folder studio atau mengirimnya ke layanan mana pun (paket berbayar).
`;
}

fs.mkdirSync(REF, { recursive: true });
let n = 0;
for (const g of gaya) {
  const dir = path.join(REF, `jm-${g.no}`);
  fs.mkdirSync(dir, { recursive: true });
  const kartu = kartuDari(g.no);
  const cocok = ambil(kartu, 'Cocok buat') || g.lihat;
  const info = {
    nama: `jm-${g.no}`, nomor: 1000 + +g.no, judul: `${g.no} · ${g.nama}`,
    ringkas: g.lihat, cocok_untuk: pendek(cocok.replace(/\.$/, ''), 110),
    kategori: [g.kat.nama], sumber: 'Editor Brain', untuk: g.kat.untuk, bahan: g.kat.bahan,
    matte: /potong orang:?\*\*\s*iya/i.test(kartu), kode: g.no,
  };
  fs.writeFileSync(path.join(dir, 'info.json'), JSON.stringify(info, null, 2) + '\n');
  fs.writeFileSync(path.join(dir, 'gaya-motlab.md'), gayaMotlab(g, kartu));
  const jpg = path.join(PAKET, 'thumbs', `${g.no}.jpg`);
  if (fs.existsSync(jpg)) { fs.copyFileSync(jpg, path.join(dir, 'thumb.jpg')); fs.rmSync(path.join(dir, 'thumb.svg'), { force: true }); }
  else fs.writeFileSync(path.join(dir, 'thumb.svg'), thumbSvg(g));
  n++;
}
// gaya yang sudah tidak ada di daftar: dibuang
const ada = new Set(gaya.map(g => `jm-${g.no}`));
for (const d of fs.readdirSync(REF)) if (/^jm-\d{3}$/.test(d) && !ada.has(d)) fs.rmSync(path.join(REF, d), { recursive: true, force: true });

// ---- alat: ringkas apa yang sudah siap
const roto = path.join(EDITOR, 'alat', 'roto');
const rotoSiap = fs.existsSync(path.join(roto, 'node_modules', 'onnxruntime-node'));
console.log(`SELESAI ${n} gaya Editor Brain dipasang di referensi/jm-*`);
console.log(`Potong orang (matte): ${rotoSiap ? 'siap' : `belum. Pasang sekali: cd "${roto}" && npm install (±60 MB, onnxruntime-node; Mac Intel: npm install onnxruntime-node@1.19.2, versi baru tidak mendukung Intel)`}`);
