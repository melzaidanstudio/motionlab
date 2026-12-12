#!/usr/bin/env node
// For the agent team (docs/KONTRAK.md §6):  node app/cli/transkrip.js "<episode folder>" "footage/<file>|audio/<file>"
// What is said in the owner's own recording → transcript.json (whisper words, times in that recording) + transcript.srt.
// Last line: "SELESAI durasi=<s> kata=<n> baris=<n>" or "GAGAL <reason>". Exit 3 = no speech heard.
// The GPU is shared with other workers: waits up to 7 minutes, then prints ANTRE and exits 75 (run the same command again).
import fs from 'node:fs';
import path from 'node:path';
import { refreshPath } from '../engines/run.js';
import { transcribe, writeTranscript } from '../engines/whisper.js';
import { withGpu } from '../engines/gpulock.js';

const dir = path.resolve(process.argv[2] || '');
const rel = String(process.argv[3] || '').replace(/\\/g, '/');
const fail = (msg, code = 1) => { console.log(`GAGAL ${msg}`); process.exit(code); };

if (!fs.existsSync(path.join(dir, 'project.json'))) fail(`project.json tidak ada di ${dir}`);
if (!/^(footage|audio)\/[^/]+$/.test(rel) || !fs.existsSync(path.join(dir, rel))) fail(`rekaman ${rel || '(kosong)'} tidak ada di folder footage/audio episode`);

await refreshPath();
const ctx = { signal: new AbortController().signal, step: t => console.log(t), progress: () => {}, line: () => {} };
try {
  await withGpu(`transkrip ${path.basename(dir)}`, async () => {
    const t = await transcribe(path.join(dir, rel), path.join(dir, 'out', '_whisper'), { bahasa: 'id' }, ctx);
    if (!t.segments.length) { console.log('GAGAL tidak ada ucapan yang terdengar di rekaman ini'); process.exit(3); }
    writeTranscript(dir, { ...t, sumber: rel, dibuat: new Date().toISOString(), geser_total: 0 });
    const kata = t.segments.reduce((n, s) => n + s.words.length, 0);
    console.log(`SELESAI durasi=${(t.durasi || 0).toFixed(2)} kata=${kata} baris=${t.segments.length}`);
  }, { maxWaitMs: 7 * 60 * 1000, onWait: h => console.log(`Menunggu giliran GPU (sedang dipakai: ${h?.siapa || 'pekerjaan lain'})...`) });
} catch (e) {
  if (e.code === 'ANTRE') { console.log('ANTRE GPU masih dipakai worker lain. Jalankan ulang perintah yang sama persis.'); process.exit(75); }
  fail(e.message.split('\n')[0]);
}
