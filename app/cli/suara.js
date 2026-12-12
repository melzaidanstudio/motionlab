#!/usr/bin/env node
// For the agent team (docs/KONTRAK.md §6):  node app/cli/suara.js "<episode folder>"
// script.json narasi → audio/narasi.wav (Speko, voice from pesanan.json "pembaca" or brand.json) → transcript.json + transcript.srt (whisper timing, script spelling).
// Last line: "SELESAI durasi=<s> kata=<n>". Exit 2 with KUNCI_SPEKO_BELUM_ADA when no Speko key is set.
import fs from 'node:fs';
import path from 'node:path';
import { refreshPath } from '../engines/run.js';
import { hasKey, NO_KEY } from '../engines/suara.js';
import { buatNarasi, scriptText } from '../narasi.js';
import { withGpu } from '../engines/gpulock.js';
import { pesananEpisode } from '../backsound.js';

const dir = path.resolve(process.argv[2] || '');
const say = s => console.log(s);
const fail = (msg, code = 1) => { console.log(`GAGAL ${msg}`); process.exit(code); };

if (!fs.existsSync(path.join(dir, 'script.json'))) fail(`script.json tidak ada di ${dir}`);
if (!hasKey()) { console.log(NO_KEY); console.log('Kunci API Speko belum diisi pemilik di Pengaturan. Lanjutkan tanpa suara (lihat KONTRAK.md).'); process.exit(2); }
if (!scriptText(dir).text) fail('script.json tidak punya narasi.');

// the reader voice chosen in Buat Video (pesanan.json "pembaca"); none = brand.json suara
const p = pesananEpisode(dir)?.pembaca;
const opts = p && typeof p === 'object' ? { voiceId: p.voice, gaya: p.gaya, kecepatan: p.kecepatan } : {};
if (p?.voice) say(`Suara pilihan pemilik: ${p.nama || p.voice}, gaya ${p.gaya || 'ceria'}, kecepatan ${p.kecepatan || 1}`);

await refreshPath();
try {
  // whisper uses the GPU that other workers render on: take turns (wait up to 7 minutes, then exit 75 = run again)
  const r = await withGpu(`suara ${path.basename(dir)}`, () => buatNarasi(dir, opts, say),
    { maxWaitMs: 7 * 60 * 1000, onWait: h => say(`Menunggu giliran GPU (sedang dipakai: ${h?.siapa || 'pekerjaan lain'})...`) });
  if (r.cocok < 0.8) say(`PERINGATAN: whisper hanya mengenali sekitar ${Math.round(r.cocok * 100)}% kata; periksa sinkron caption.`);
  say(`SELESAI durasi=${r.durasi.toFixed(2)} kata=${r.kata}`);
} catch (e) {
  if (e.code === NO_KEY) { console.log(NO_KEY); process.exit(2); }
  if (e.code === 'ANTRE') { console.log('ANTRE GPU masih dipakai worker lain. Jalankan ulang perintah yang sama persis.'); process.exit(75); }
  fail(e.message.split('\n')[0]);
}
