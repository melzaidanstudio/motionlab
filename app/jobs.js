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
export function enqueue({ jenis, judul, episode = null, run, lane = 'gpu' }) {
  const j = {
    id: String(++seq), jenis, judul, episode, lane, status: 'antri',
    langkah: 'Menunggu giliran (tugas berat dikerjakan satu per satu).', keterangan: '', progress: null,
    dibuat: new Date().toISOString(), mulai: null, selesai: null, pesan: '', log: [], teknis: [], run, ctrl: new AbortController(),
  };
  jobs.push(j);
  while (jobs.length > KEEP + 20) { const i = jobs.findIndex(x => !['antri', 'jalan'].includes(x.status)); if (i < 0) break; jobs.splice(i, 1); }
  emit(j);
  pump();
  return pub(j);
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

// Lanes run independently, each one job at a time: 'gpu' (render, whisper, ffmpeg) and 'produksi' (the agent team,
// which runs for hours and does its own rendering through app/cli).
const busy = new Set();
function pump() {
  const lanes = new Set(jobs.filter(x => x.status === 'antri').map(x => x.lane || 'gpu'));
  for (const lane of lanes) if (!busy.has(lane)) runNext(lane);
}
async function runNext(lane) {
  const j = jobs.find(x => x.status === 'antri' && (x.lane || 'gpu') === lane);
  if (!j) return;
  busy.add(lane);
  Object.assign(j, { status: 'jalan', mulai: new Date().toISOString(), langkah: 'Memulai…' });
  emit(j);
  const now = () => new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  // log = the plain-language steps people read; teknis = raw engine output, for troubleshooting
  const push = (arr, text) => { arr.push(`${now()}  ${text}`); if (arr.length > LOG_LINES) arr.splice(0, arr.length - LOG_LINES); };
  const line = text => push(j.log, text);
  const ctx = {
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
    busy.delete(lane);
    pump();
  }
}
