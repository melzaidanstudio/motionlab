// The work queue. Heavy jobs (render, stills, later whisper) share one GPU with 4 GB of memory, so they run
// one at a time, in order. Every job reports in plain words what it is doing; the window hears it live (SSE).
import fs from 'node:fs';
import path from 'node:path';
import { DIRS } from './config.js';
import { log } from './log.js';

const HISTORY_FILE = path.join(DIRS.data, 'riwayat-tugas.json');
const KEEP = 60;          // finished jobs kept in the history
const LOG_LINES = 300;    // log lines kept per job

let seq = Date.now();
const jobs = [];          // newest last
const listeners = new Set();

// Jobs from the previous run are history; one that was running when the app closed did not finish.
try {
  for (const j of JSON.parse(fs.readFileSync(HISTORY_FILE, 'utf8'))) {
    if (j.status === 'jalan' || j.status === 'antri') Object.assign(j, { status: 'batal', langkah: 'Terhenti karena aplikasi ditutup.' });
    jobs.push(j);
  }
} catch {}

const pub = j => ({ ...j, run: undefined, ctrl: undefined });

function save() {
  try { fs.writeFileSync(HISTORY_FILE, JSON.stringify(jobs.filter(j => !['antri', 'jalan'].includes(j.status)).slice(-KEEP).map(pub), null, 1)); } catch {}
}

let pending = null;
function emit(j) {
  const msg = `event: tugas\ndata: ${JSON.stringify(pub(j))}\n\n`;
  for (const res of listeners) res.write(msg);
  clearTimeout(pending); pending = setTimeout(save, 500);
}

/** Send any other live event (e.g. chat) to every open window. */
export function broadcast(event, data) {
  const msg = `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`;
  for (const res of listeners) res.write(msg);
}

/** SSE subscription for the window. Sends the current list first. */
export function subscribe(req, res) {
  res.writeHead(200, { 'Content-Type': 'text/event-stream; charset=utf-8', 'Cache-Control': 'no-store', Connection: 'keep-alive' });
  res.write(`event: semua\ndata: ${JSON.stringify(jobs.map(pub))}\n\n`);
  listeners.add(res);
  const ping = setInterval(() => res.write(': ping\n\n'), 25000);
  req.on('close', () => { clearInterval(ping); listeners.delete(res); });
}

export const listJobs = () => jobs.map(pub);

/**
 * Put a job in the queue.
 * `run(ctx)` does the work; ctx has step(text, why, progress), line(text), progress(0..1) and signal.
 * It returns a short result sentence (or an object { pesan, ...extra }).
 */
export function enqueue({ jenis, judul, episode = null, run, lane = 'gpu', pesanan = null, auto }) {
  const j = {
    id: String(++seq), jenis, judul, episode, lane, status: 'antri', ...(pesanan ? { pesanan } : {}), ...(typeof auto === 'boolean' ? { auto } : {}),
    langkah: BEBAS.has(lane) ? 'Memulai…' : (MAKS[lane] > 1 ? `Menunggu giliran (maksimal ${MAKS[lane]} video dibuat bersamaan).` : 'Menunggu giliran (tugas berat dikerjakan satu per satu).'), keterangan: '', progress: null,
    dibuat: new Date().toISOString(), mulai: null, selesai: null, pesan: '', log: [], teknis: [], run, ctrl: new AbortController(),
  };
  jobs.push(j);
  while (jobs.length > KEEP + 20) { const i = jobs.findIndex(x => !['antri', 'jalan'].includes(x.status)); if (i < 0) break; jobs.splice(i, 1); }
  emit(j);
  pump();
  return pub(j);
}

/** Change a few public fields of a job (e.g. its order's AUTO switch) and tell every window. */
export function ubahTugas(id, patch) {
  const j = jobs.find(x => x.id === id);
  if (j) { Object.assign(j, patch); emit(j); }
  return j ? pub(j) : null;
}

export function cancel(id) {
  const j = jobs.find(x => x.id === id);
  if (!j || !['antri', 'jalan'].includes(j.status)) return false;
  j.ctrl.abort(new Error('Dibatalkan oleh pengguna'));
  if (j.status === 'antri') { Object.assign(j, { status: 'batal', langkah: 'Dibatalkan sebelum dimulai.', selesai: new Date().toISOString() }); emit(j); }
  return true;
}

/** Is a job of this kind waiting or running? */
export const activeJob = jenis => jobs.find(x => x.jenis === jenis && ['antri', 'jalan'].includes(x.status));

// Lanes run independently, one job at a time unless MAKS says more: 'gpu' (render, whisper, ffmpeg) and 'produksi' (the agent team
// drawing the scenes and rendering, which runs for a long time and does its own rendering through app/cli).
// Lanes in BEBAS never wait: every job starts at once. 'awal' = the team writing the script and making the voice
// (owner, 2026-11-28: "naskah dan audio selalu dibuat dengan tidak antre"); only the drawing waits its turn.
const BEBAS = new Set(['awal']);
// How many jobs a lane may run at once (default 1). 'produksi' runs two videos side by side so one slow video
// (e.g. waiting on the plan limit) does not hold up the next (owner, 2026-12-09: "perbaiki antrian, jangan macet").
// Safe because every render/whisper inside a team run takes turns through engines/gpulock.js.
const MAKS = { produksi: 2 };
const busy = new Map();   // lane -> number of jobs running
const sibuk = lane => busy.get(lane) || 0;
function pump() {
  for (const j of jobs.filter(x => x.status === 'antri' && BEBAS.has(x.lane))) runJob(j);
  const lanes = new Set(jobs.filter(x => x.status === 'antri' && !BEBAS.has(x.lane)).map(x => x.lane || 'gpu'));
  for (const lane of lanes) while (sibuk(lane) < (MAKS[lane] || 1) && runNext(lane));
}
function runNext(lane) {
  // never two jobs on the same video at once
  const jalan = new Set(jobs.filter(x => x.status === 'jalan' && x.episode).map(x => x.episode));
  const j = jobs.find(x => x.status === 'antri' && (x.lane || 'gpu') === lane && !(x.episode && jalan.has(x.episode)));
  if (!j) return false;
  busy.set(lane, sibuk(lane) + 1);
  runJob(j);
  return true;
}
async function runJob(j) {
  const lane = j.lane || 'gpu';
  Object.assign(j, { status: 'jalan', mulai: new Date().toISOString(), langkah: 'Memulai…' });
  emit(j);
  const now = () => new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  // log = the plain-language steps people read; teknis = raw engine output, for troubleshooting
  const push = (arr, text) => { arr.push(`${now()}  ${text}`); if (arr.length > LOG_LINES) arr.splice(0, arr.length - LOG_LINES); };
  const line = text => push(j.log, text);
  const ctx = {
    id: j.id,
    signal: j.ctrl.signal,
    line: text => push(j.teknis, text),
    step: (langkah, keterangan = '', progress) => {
      Object.assign(j, { langkah, keterangan }); if (progress !== undefined) j.progress = progress;
      line(langkah); emit(j);
    },
    progress: p => { j.progress = p; emit(j); },
    setEpisode: id => {   // several videos can be in the works at once (parallel workers)
      const all = j.episodeAktifSemua || (j.episodeAktifSemua = []);
      const fresh = !all.includes(id);
      if (fresh) all.push(id);
      if (j.episodeAktif !== id || fresh) { j.episodeAktif = id; emit(j); }
    },
  };
  try {
    const r = await j.run(ctx);
    const extra = typeof r === 'object' && r ? r : { pesan: r || 'Selesai.' };
    Object.assign(j, extra, { status: 'selesai', langkah: extra.pesan, keterangan: '', progress: 1 });
    line(`Selesai: ${extra.pesan}`);
  } catch (e) {
    const batal = j.ctrl.signal.aborted;
    Object.assign(j, { status: batal ? 'batal' : 'gagal', langkah: batal ? 'Dibatalkan.' : `Gagal: ${e.message.split('\n')[0]}`, keterangan: batal ? '' : (e.saran || '') });
    line(batal ? 'Dibatalkan.' : `Gagal: ${e.message.split('\n')[0]}`);
    if (!batal) push(j.teknis, e.message);
    if (!batal) log('Tugas gagal', j.jenis, j.judul, e);
  } finally {
    j.selesai = new Date().toISOString();
    emit(j);
    if (!BEBAS.has(lane)) busy.set(lane, Math.max(0, sibuk(lane) - 1));
    pump();
  }
}
