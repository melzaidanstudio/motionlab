// Backsound (music under the narration) and the reader voice chosen in Buat Video.
// Built-in tracks live in assets/backsound/ (made by tools/backsound/buat.mjs, original, free to use);
// the owner's own uploads go to data/backsound/ (not in git). An order keeps the choice in pesanan.json:
//   "pembaca":   { "voice": "Autonoe", "gaya": "ceria", "kecepatan": 1 }          (absent = brand.json suara)
//   "backsound": "otomatis" | "tanpa" | { "file": "assets/backsound/santai.mp3", "nama": "Santai", "volume": 0.15 }
// app/cli/suara.js reads "pembaca"; the render (engines/motlab.js) mixes "backsound" under the finished video.
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, DIRS } from './config.js';

export const BACKSOUND = {
  bawaan: path.join(ROOT, 'assets', 'backsound'),
  milik: path.join(DIRS.data, 'backsound'),
};
export const AUDIO_EXT = /\.(mp3|wav|m4a|aac|ogg|opus|flac)$/i;

let info = {};
try { info = JSON.parse(fs.readFileSync(path.join(BACKSOUND.bawaan, 'info.json'), 'utf8')); } catch {}

const judul = f => f.replace(AUDIO_EXT, '').replace(/^\d{8}-\d{6}-/, '').replace(/[-_]+/g, ' ').replace(/\b\w/g, c => c.toUpperCase());

/** Every backsound the owner can pick: built-in first, then their own uploads (newest first). */
export function listBacksound() {
  const out = [];
  for (const sumber of ['bawaan', 'milik']) {
    let files = [];
    try { files = fs.readdirSync(BACKSOUND[sumber]).filter(f => AUDIO_EXT.test(f) && !f.startsWith('.')); } catch {}
    if (sumber === 'milik') files.sort().reverse(); else files.sort();
    for (const f of files) {
      const i = sumber === 'bawaan' ? info[f] || {} : {};
      out.push({
        id: `${sumber}/${f}`, sumber, nama: i.nama || judul(f), ket: i.ket || '',
        file: path.relative(ROOT, path.join(BACKSOUND[sumber], f)).split(path.sep).join('/'),
        url: `/backsound/${sumber}/${encodeURIComponent(f)}`,
      });
    }
  }
  return out;
}

/** "bawaan/x.mp3" or "milik/x.mp3" → the list entry, or null. */
export const findBacksound = id => listBacksound().find(b => b.id === id) || null;

/** A safe file name for an upload into data/backsound/. */
export function uploadName(nama) {
  const ext = (path.extname(String(nama || '')).toLowerCase().match(AUDIO_EXT) || [])[0];
  if (!ext) return null;
  const base = path.basename(String(nama), path.extname(String(nama))).toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'backsound';
  const stamp = new Date().toISOString().replace(/[-:]/g, '').replace('T', '-').slice(0, 15);
  return `${stamp}-${base}${ext}`;
}

/** The order of an episode: its own pesanan.json, else the file status.json points to. */
export function pesananEpisode(dir) {
  const read = f => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return null; } };
  const own = read(path.join(dir, 'pesanan.json'));
  if (own) return own;
  const st = read(path.join(dir, 'status.json'));
  if (st?.pesanan && /^data\/pesanan\/[\w.-]+\.json$/.test(st.pesanan)) return read(path.join(ROOT, st.pesanan));
  return null;
}

/** The backsound file to mix under an episode's video ({ file, volume, nama }), or null. */
export function backsoundEpisode(dir) {
  const b = pesananEpisode(dir)?.backsound;
  if (!b || typeof b !== 'object' || !b.file) return null;
  const file = path.resolve(ROOT, b.file);
  const inside = Object.values(BACKSOUND).some(d => file.startsWith(d + path.sep));
  if (!inside || !fs.existsSync(file)) return null;
  const volume = Math.max(0.02, Math.min(0.6, Number(b.volume) || 0.15));
  return { file, volume, nama: b.nama || path.basename(file) };
}
