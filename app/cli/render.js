#!/usr/bin/env node
// For the agent team (docs/KONTRAK.md §6):  node app/cli/render.js "<episode folder>"
// motlab render at 1080x1920 → ffprobe check → out/thumb.jpg. Last line: "SELESAI <mp4> durasi=<s>" or "GAGAL <reason>".
// The GPU is shared with other workers: waits up to 7 minutes, then prints ANTRE and exits 75 (run the same command again).
import fs from 'node:fs';
import path from 'node:path';
import { refreshPath } from '../engines/run.js';
import { renderEpisode, videoThumb, duration } from '../engines/motlab.js';
import { withGpu } from '../engines/gpulock.js';

const dir = path.resolve(process.argv[2] || '');
if (!fs.existsSync(path.join(dir, 'project.json'))) { console.log(`GAGAL project.json tidak ada di ${dir}`); process.exit(1); }
await refreshPath();
const ctx = {
  signal: new AbortController().signal,
  step: t => console.log(t), progress: () => {}, line: l => { if (/^(Page:|Encoder:|FAILED|SAVED)/.test(l)) console.log(`  ${l}`); },
};
try {
  await withGpu(`render ${path.basename(dir)}`, async () => {
    const mp4 = await renderEpisode(dir, ctx);
    const d = await duration(mp4);
    if (!d) throw new Error('file MP4 hasil tidak bisa dibaca ffprobe');
    await videoThumb(mp4, path.join(dir, 'out', 'thumb.jpg'));
    console.log(`SELESAI ${mp4} durasi=${d.toFixed(2)}`);
  }, { maxWaitMs: 7 * 60 * 1000, onWait: h => console.log(`Menunggu giliran GPU (sedang dipakai: ${h?.siapa || 'pekerjaan lain'})...`) });
} catch (e) {
  if (e.code === 'ANTRE') { console.log('ANTRE GPU masih dipakai worker lain. Jalankan ulang perintah yang sama persis.'); process.exit(75); }
  console.log(`GAGAL ${e.message.split('\n')[0]}${e.saran ? ` (${e.saran})` : ''}`);
  process.exit(1);
}
