#!/usr/bin/env node
// For the agent team (docs/JADIMOMOT.md): runs the Editor Brain (jadi-momot) engine for an episode whose gaya is jm-NNN.
// The engine lives in <STUDIO>/paket/jadi-momot/editor (paid package, not in git; installed by tools/jadimomot/pasang.mjs).
// Its work folder for an episode is <EP>/jm/. Every command prints a last line "SELESAI ..." or "GAGAL <reason>".
//
//   node app/cli/jadimomot.js siapin "<EP>" <footage/x.mp4 | audio/narasi.wav> [--matte] [--mulai s] [--durasi s] [--bahasa id]
//        → <EP>/jm/: dasar.mp4, frames/, kata.json, suara.json, info.json (+ matte/, kepala.json with --matte).
//          Audio + <EP>/transcript.json (suara.js / transkrip.js) → kata.json is taken from it (script spelling, no whisper).
//   node app/cli/jadimomot.js mesin "<EP>" <lagu.js|layar.js|bukti.js|potong.js|gabung.js> <args...>
//        → any other engine script, run inside <EP> (relative paths are from <EP>; the work folder is "jm").
//   node app/cli/jadimomot.js cek "<EP>" <NNN> <t1,t2,...> [--hook 0NN]      → PNG stills in <EP>/jm/cek-<NNN>/
//   node app/cli/jadimomot.js render "<EP>" <NNN> [--hook 0NN] [--tanpa-backsound]
//        → <EP>/out/<folder>.mp4 (+ backsound from pesanan.json, Shorts/Reels size, ffprobe check, out/thumb.jpg).
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { ROOT, readSettings } from '../config.js';
import { refreshPath } from '../engines/run.js';
import { whisperBin, readTranscript } from '../engines/whisper.js';
import { videoThumb, duration } from '../engines/motlab.js';
import { addMusic, standarVideo } from '../engines/ffmpeg.js';
import { backsoundEpisode } from '../backsound.js';
import { withGpu } from '../engines/gpulock.js';

export const PAKET = path.join(ROOT, 'paket', 'jadi-momot', 'editor');
const MESIN = path.join(PAKET, 'mesin');
const fail = (msg, code = 1) => { console.log(`GAGAL ${msg}`); process.exit(code); };

const [cmd, epArg, ...rest] = process.argv.slice(2);
const USAGE = 'pakai: jadimomot.js siapin|mesin|cek|render "<folder episode>" ...';
if (!cmd || !epArg) fail(USAGE);
if (!fs.existsSync(path.join(MESIN, 'render.js'))) fail(`mesin Editor Brain belum dipasang (${MESIN}). Jalankan: node tools/jadimomot/pasang.mjs <jadi-momot.zip>`);
const EP = path.resolve(epArg);
if (!fs.existsSync(path.join(EP, 'status.json')) && !fs.existsSync(path.join(EP, 'project.json'))) fail(`ini bukan folder episode: ${EP}`);
const KERJA = path.join(EP, 'jm');
fs.mkdirSync(KERJA, { recursive: true });
const opt = (list, name) => { const i = list.indexOf(name); return i >= 0 ? list[i + 1] : undefined; };
const nomor = s => (/^(\d{1,3}|P\d+)$/i.test(String(s || '')) ? (/^\d+$/.test(s) ? String(s).padStart(3, '0') : String(s).toUpperCase()) : null);

/** The engine finds whisper through WHISPER_CLI / WHISPER_MODEL: hand it the same whisper MotionLab uses. */
function env() {
  const e = { ...process.env };
  const bin = whisperBin(), model = readSettings().whisperModel;
  if (bin && !e.WHISPER_CLI) e.WHISPER_CLI = bin;
  if (model && fs.existsSync(model) && !e.WHISPER_MODEL) e.WHISPER_MODEL = model;
  return e;
}
/** Run one engine script; its output goes straight to ours. Resolves with the exit code. */
function jalan(script, args, cwd = EP) {
  return new Promise(resolve => {
    const child = spawn(process.execPath, [path.join(MESIN, script), ...args], { cwd, env: env(), stdio: ['ignore', 'pipe', 'pipe'], windowsHide: true });
    let tail = '';
    const out = d => { const s = d.toString(); tail = (tail + s).slice(-1500); process.stdout.write(s); };
    child.stdout.on('data', out); child.stderr.on('data', out);
    child.on('error', e => { tail += e.message; resolve({ code: 1, tail }); });
    child.on('close', code => resolve({ code, tail }));
  });
}
const alasan = tail => (tail.split('\n').map(l => l.trim()).filter(Boolean).reverse().find(l => /GAGAL|gak|error|Error|tidak/i.test(l)) || 'mesin berhenti').replace(/^GAGAL:?\s*/, '');
const lock = (siapa, fn) => withGpu(siapa, fn, { maxWaitMs: 7 * 60 * 1000, onWait: h => console.log(`Menunggu giliran (sedang dipakai: ${h?.siapa || 'pekerjaan lain'})...`) })
  .catch(e => { if (e.code === 'ANTRE') { console.log('ANTRE komputer masih dipakai worker lain. Jalankan ulang perintah yang sama persis.'); process.exit(75); } throw e; });

await refreshPath();
try {
  if (cmd === 'siapin') {
    const rel = String(rest[0] || '').replace(/\\/g, '/');
    if (!rel || !fs.existsSync(path.join(EP, rel))) fail(`bahan ${rel || '(kosong)'} tidak ada di folder episode`);
    const suaraDoang = /\.(mp3|m4a|wav|aac|ogg|flac|opus)$/i.test(rel);
    fs.rmSync(path.join(KERJA, 'kata.json'), { force: true });
    if (suaraDoang) {
      // narration already timed by suara.js / transkrip.js: same words, script spelling, no second whisper run
      const t = readTranscript(EP);
      const kata = (t?.segments || []).flatMap(s => s.words || []).map(w => ({ w: String(w.word).trim(), t0: +(+w.start).toFixed(3), t1: +(+w.end).toFixed(3) })).filter(k => k.w);
      if (kata.length) { fs.writeFileSync(path.join(KERJA, 'kata.json'), JSON.stringify(kata, null, 1)); console.log(`kata.json dari transcript.json (${kata.length} kata)`); }
    }
    const r = await lock(`jadimomot siapin ${path.basename(EP)}`, () => jalan('siapin.js', [path.join(EP, rel), KERJA, ...rest.slice(1)]));
    if (r.code !== 0) fail(alasan(r.tail));
    const info = JSON.parse(fs.readFileSync(path.join(KERJA, 'info.json'), 'utf8'));
    console.log(`SELESAI ${path.join(KERJA)} durasi=${(+info.durasi || 0).toFixed(2)} frame=${info.nf} matte=${info.nm || 0}`);
  } else if (cmd === 'mesin') {
    const script = path.basename(String(rest[0] || ''));
    if (!/^[a-z0-9-]+\.js$/.test(script) || !fs.existsSync(path.join(MESIN, script))) fail(`skrip mesin tidak dikenal: ${rest[0] || '(kosong)'}`);
    const r = await lock(`jadimomot ${script} ${path.basename(EP)}`, () => jalan(script, rest.slice(1)));
    if (r.code !== 0) fail(alasan(r.tail));
    console.log(`SELESAI ${script}`);
  } else if (cmd === 'cek') {
    const no = nomor(rest[0]), detik = rest[1];
    if (!no || !/^[\d.,]+$/.test(detik || '')) fail('pakai: jadimomot.js cek "<EP>" <NNN> <t1,t2,...> [--hook 0NN]');
    const hook = nomor(opt(rest, '--hook'));
    const out = path.join(KERJA, `cek-${no}${hook ? '+' + hook : ''}`);
    const r = await lock(`jadimomot cek ${path.basename(EP)}`, () => jalan('render.js', [KERJA, no, 'cek', detik, out, ...(hook ? ['--hook', hook] : [])]));
    if (r.code !== 0 || /GAGAL|ERROR di halaman/.test(r.tail)) fail(alasan(r.tail));
    console.log(`SELESAI ${out}`);
  } else if (cmd === 'render') {
    const no = nomor(rest[0]);
    if (!no) fail('pakai: jadimomot.js render "<EP>" <NNN> [--hook 0NN] [--tanpa-backsound]');
    const hook = nomor(opt(rest, '--hook'));
    const hasil = path.join(KERJA, `hasil-${no}${hook ? '+' + hook : ''}.mp4`);
    const mp4 = path.join(EP, 'out', `${path.basename(EP)}.mp4`);
    fs.mkdirSync(path.dirname(mp4), { recursive: true });
    const mulai = Date.now();
    await lock(`jadimomot render ${path.basename(EP)}`, async () => {
      fs.rmSync(hasil, { force: true });
      const r = await jalan('render.js', [KERJA, no, 'video', hasil, ...(hook ? ['--hook', hook] : [])]);
      if (r.code !== 0 || !fs.existsSync(hasil)) fail(alasan(r.tail));
      const part = mp4.replace(/\.mp4$/i, '.part.mp4');
      fs.copyFileSync(hasil, part);
      const bs = rest.includes('--tanpa-backsound') ? null : backsoundEpisode(EP);
      const ctx = { signal: new AbortController().signal, step: () => {}, progress: () => {}, line: l => console.log(`  ${l}`) };
      if (bs) {
        const tmp = mp4.replace(/\.mp4$/i, '.musik.part.mp4');
        try { await addMusic(part, bs.file, tmp, { volume: bs.volume, fade: true }, ctx); fs.renameSync(tmp, part); console.log(`backsound: ${bs.nama}`); }
        catch (e) { fs.rmSync(tmp, { force: true }); console.log(`backsound gagal: ${e.message}`); }
      }
      fs.renameSync(part, mp4);
      try { await standarVideo(mp4, ctx); } catch (e) { console.log(`standar video gagal: ${e.message}`); }
    });
    const d = await duration(mp4);
    if (!d) fail('file MP4 hasil tidak bisa dibaca ffprobe');
    await videoThumb(mp4, path.join(EP, 'out', 'thumb.jpg'));
    try { fs.writeFileSync(path.join(EP, 'out', 'render.json'), JSON.stringify({ detik: Math.round((Date.now() - mulai) / 1000), selesai: new Date().toISOString(), mesin: 'editor-brain', gaya: `jm-${no}` })); } catch {}
    console.log(`SELESAI ${mp4} durasi=${d.toFixed(2)}`);
  } else fail(USAGE);
} catch (e) {
  fail(e.message.split('\n')[0]);
}
