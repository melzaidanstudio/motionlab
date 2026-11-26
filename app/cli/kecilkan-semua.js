#!/usr/bin/env node
// Bring every finished video (konten/*/out/<folder>.mp4) to the Shorts/Reels standard (STANDAR in engines/ffmpeg.js).
//   node app/cli/kecilkan-semua.js [--uji]
// The large original is moved to data/sampah/video-besar-<date>/ (can be restored or deleted later).
// Videos with a job running in the app are skipped.
import fs from 'node:fs';
import path from 'node:path';
import { DIRS, PORT } from '../config.js';
import { refreshPath } from '../engines/run.js';
import { standarVideo, probe, STANDAR } from '../engines/ffmpeg.js';

const uji = process.argv.includes('--uji');
await refreshPath();
let sibuk = new Set();
try {
  const t = await (await fetch(`http://127.0.0.1:${PORT}/api/tugas`)).json();
  sibuk = new Set((t.tugas || []).filter(j => ['antri', 'jalan'].includes(j.status)).map(j => j.episode).filter(Boolean));
} catch {}
const stamp = new Date().toISOString().slice(0, 10).replace(/-/g, '');
const simpan = path.join(DIRS.data, 'sampah', `video-besar-${stamp}`);
const MB = b => `${(b / 1048576).toFixed(0)} MB`;
let total0 = 0, total1 = 0;
for (const d of fs.readdirSync(DIRS.konten, { withFileTypes: true }).filter(x => x.isDirectory()).map(x => x.name).sort()) {
  const mp4 = path.join(DIRS.konten, d, 'out', `${d}.mp4`);
  if (!fs.existsSync(mp4)) continue;
  const size = fs.statSync(mp4).size;
  const info = await probe(mp4).catch(() => null);
  if (!info?.duration) { console.log(`LEWATI ${d}: file tidak bisa dibaca`); continue; }
  const mbps = size * 8 / info.duration / 1e6;
  total0 += size;
  if (mbps <= STANDAR.batasMbps) { total1 += size; console.log(`SUDAH ${d}: ${MB(size)} (${mbps.toFixed(1)} Mbit/s)`); continue; }
  if (sibuk.has(d)) { total1 += size; console.log(`LEWATI ${d}: sedang dikerjakan aplikasi`); continue; }
  if (uji) { total1 += size; console.log(`UJI ${d}: ${MB(size)} (${mbps.toFixed(1)} Mbit/s) akan dikecilkan`); continue; }
  fs.mkdirSync(simpan, { recursive: true });
  const cadangan = path.join(simpan, `${d}.mp4`);
  fs.copyFileSync(mp4, cadangan);
  const mtime = fs.statSync(mp4).mtime;
  try {
    const r = await standarVideo(mp4);
    fs.utimesSync(mp4, new Date(), mtime);   // keep the date: the app and Repliz treat it as the same render
    total1 += r.sesudah;
    console.log(`OK ${d}: ${MB(r.sebelum)} -> ${MB(r.sesudah)}`);
  } catch (e) {
    fs.rmSync(cadangan, { force: true });
    total1 += size;
    console.log(`GAGAL ${d}: ${e.message}`);
  }
}
console.log(`TOTAL ${MB(total0)} -> ${MB(total1)}${uji ? ' (uji)' : ''}`);
