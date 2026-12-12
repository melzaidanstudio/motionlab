// Gambar contoh asli untuk kartu gaya Editor Brain yang tidak butuh rekaman (animasi 2D, 3D, cerita: 046-067, 079-089).
// Setiap gaya dirender sekali dari contoh naskah di kartunya (gaya/NNN.md) dengan suara hening, lalu satu frame di
// tengahnya disimpan sebagai paket/jadi-momot/thumbs/NNN.jpg dan referensi/jm-NNN/thumb.jpg (menggantikan thumb.svg).
// Gaya lain (butuh rekaman orang, layar, lagu, bukti) tetap memakai kartu bernomor dari pasang.mjs.
//   node tools/jadimomot/thumbs.mjs [NNN ...] [--ulang]
// Butuh Google Chrome dan internet (huruf Google Fonts, three.js untuk gaya 3D). Sekitar 10-20 detik per gaya.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const PAKET = path.join(ROOT, 'paket', 'jadi-momot');
const EDITOR = path.join(PAKET, 'editor'), MESIN = path.join(EDITOR, 'mesin');
const args = process.argv.slice(2);
const ULANG = args.includes('--ulang');
if (!fs.existsSync(path.join(MESIN, 'render.js'))) { console.error('GAGAL paket belum dipasang. Jalankan dulu: node tools/jadimomot/pasang.mjs <jadi-momot.zip>'); process.exit(1); }

const rentang = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => String(a + i).padStart(3, '0'));
const SEMUA = [...rentang(46, 67), ...rentang(79, 89)];
const pilih = args.filter(a => /^\d{1,3}$/.test(a)).map(a => a.padStart(3, '0'));
const daftar = pilih.length ? pilih : SEMUA;
const OUT = path.join(PAKET, 'thumbs');
fs.mkdirSync(OUT, { recursive: true });

const contohNaskah = no => {
  try { const m = /```json\n([\s\S]*?)```/.exec(fs.readFileSync(path.join(EDITOR, 'gaya', `${no}.md`), 'utf8')); return m ? JSON.parse(m[1]) : null; }
  catch { return null; }
};
/** Cards that only describe the differences ("format sama kayak 057") borrow the first example of their category. */
const awalKategori = no => { const n = +no; return n >= 79 ? '079' : n >= 57 ? '057' : '046'; };
const jalan = (cmd, a) => spawnSync(cmd, a, { encoding: 'utf8', maxBuffer: 1 << 26 });

const hasil = { ok: [], gagal: [] };
for (const no of daftar) {
  const jpg = path.join(OUT, `${no}.jpg`);
  if (!ULANG && fs.existsSync(jpg)) { hasil.ok.push(no); continue; }
  const naskah = contohNaskah(no) || contohNaskah(awalKategori(no));
  if (!naskah) { hasil.gagal.push(`${no} (kartu tanpa contoh naskah)`); continue; }
  // scenes may be called adegan, panel, ...: take every object with a t1 to find the length and the visible texts
  const adegan = [];
  (function cari(v) { if (Array.isArray(v)) v.forEach(cari); else if (v && typeof v === 'object') { if ('t1' in v || 't0' in v) adegan.push(v); Object.values(v).forEach(cari); } })(naskah);
  const lama = Math.max(8, ...adegan.map(a => +a.t1 || 0).filter(Number.isFinite));
  const kerja = fs.mkdtempSync(path.join(os.tmpdir(), `jm-thumb-${no}-`));
  try {
    // words for the subtitles: the visible texts of the example, spread over its length
    const kata = adegan.flatMap(a => ['judul', 'teks', 'label', 'kalimat'].map(k => a[k]).filter(v => typeof v === 'string')).join(' ').replace(/\|/g, ' ').split(/\s+/).filter(Boolean);
    const kk = kata.length ? kata : ['contoh', 'narasi'];
    fs.writeFileSync(path.join(kerja, 'kata.json'), JSON.stringify(kk.map((w, i) => ({ w, t0: +(i * lama / kk.length).toFixed(3), t1: +((i + 0.9) * lama / kk.length).toFixed(3) }))));
    fs.writeFileSync(path.join(kerja, `naskah-${no}.json`), JSON.stringify(naskah));
    const wav = path.join(kerja, 'hening.wav');
    let r = jalan('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-f', 'lavfi', '-i', 'anullsrc=r=48000:cl=mono', '-t', String(lama + 0.5), wav]);
    if (r.status !== 0) throw new Error('ffmpeg gagal');
    r = jalan(process.execPath, [path.join(MESIN, 'siapin.js'), wav, kerja]);
    if (r.status !== 0) throw new Error((r.stderr || r.stdout).trim().split('\n').pop());
    const t = +Math.min(lama * 0.55, lama - 0.5).toFixed(2);
    r = jalan(process.execPath, [path.join(MESIN, 'render.js'), kerja, no, 'cek', String(t), path.join(kerja, 'cek')]);
    const png = path.join(kerja, 'cek', `cek_${no}_${t}.png`);
    if (r.status !== 0 || /GAGAL|ERROR di halaman/.test(r.stdout) || !fs.existsSync(png)) throw new Error((r.stdout || r.stderr).trim().split('\n').pop());
    // 3:4 like every style card: the middle of the 9:16 frame
    r = jalan('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-i', png, '-vf', 'crop=1080:1440:0:240,scale=480:640', '-q:v', '4', jpg]);
    if (r.status !== 0) throw new Error('gambar tidak bisa disimpan');
    const ref = path.join(ROOT, 'referensi', `jm-${no}`);
    if (fs.existsSync(ref)) { fs.copyFileSync(jpg, path.join(ref, 'thumb.jpg')); fs.rmSync(path.join(ref, 'thumb.svg'), { force: true }); }
    hasil.ok.push(no); console.log(`${no} ✓`);
  } catch (e) { hasil.gagal.push(`${no} (${e.message})`); console.log(`${no} gagal: ${e.message}`); }
  finally { fs.rmSync(kerja, { recursive: true, force: true }); }
}
console.log(`SELESAI ${hasil.ok.length} gambar contoh${hasil.gagal.length ? `, ${hasil.gagal.length} tetap kartu bernomor: ${hasil.gagal.join('; ')}` : ''}`);
