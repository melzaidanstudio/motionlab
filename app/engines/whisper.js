// whisper.cpp: speech to text with a time for every word, grouped into caption lines.
// Saved as transcript.json in the episode, in the shape the motlab skill's edit.captions() reads
// ({ segments: [{ text, start, end, words: [{ word, start, end }] }] }), plus a few motionlab fields.
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { readSettings } from '../config.js';
import { which, firstExisting } from './run.js';
import { killTree } from './motlab.js';
import { ffmpegRun, probe } from './ffmpeg.js';
import { sewaAktif, whisperSewaan, gpuSetelan } from './vast.js';

const MAX_CHARS = 38;     // a caption line on a 9:16 video
const MAX_GAP = 0.7;      // a pause this long starts a new line

export function whisperBin() {
  const s = readSettings();
  return firstExisting([s.whisperBin, which('whisper-cli')]);
}

/** Group single words into caption lines: break at sentence ends, long pauses, or when a line gets too long. */
export function groupLines(words) {
  const lines = [];
  let cur = null;
  for (const w of words) {
    const text = w.word.trim();
    if (!text) continue;
    const startNew = !cur || (w.start - cur.end > MAX_GAP) || (cur.text.length + 1 + text.length > MAX_CHARS) || /[.!?…]$/.test(cur.text);
    if (startNew) { cur = { text, start: w.start, end: w.end, words: [{ word: text, start: w.start, end: w.end }] }; lines.push(cur); }
    else { cur.text += ' ' + text; cur.end = w.end; cur.words.push({ word: text, start: w.start, end: w.end }); }
  }
  return lines;
}

/** whisper.cpp JSON with one word per segment (-ml 1 -sow) → [{ word, start, end }]. Pieces without a leading
 *  space (punctuation, word parts) are glued to the word before them. */
function wordsFromWhisper(json) {
  const out = [];
  for (const seg of json.transcription || []) {
    const raw = seg.text || '';
    const t0 = (seg.offsets?.from ?? 0) / 1000, t1 = (seg.offsets?.to ?? 0) / 1000;
    if (!raw.trim() || /^\s*\[.*\]\s*$/.test(raw)) continue;            // [Musik], [BLANK_AUDIO] and the like
    if (out.length && !/^\s/.test(raw)) { const p = out[out.length - 1]; p.word += raw.trim(); p.end = Math.max(p.end, t1); continue; }
    out.push({ word: raw.trim(), start: t0, end: Math.max(t1, t0 + 0.05) });
  }
  return out;
}

/**
 * Transcribe one media file. ctx is a job context (step/progress/line/signal).
 * Returns the transcript object (not yet saved).
 */
export async function transcribe(srcFile, workDir, { bahasa = 'id' } = {}, ctx) {
  const bin = whisperBin();
  const model = readSettings().whisperModel;
  const sewa = sewaAktif();   // Pengaturan → Kartu grafis: whisper di GPU sewaan Vast.ai
  const lokalAda = Boolean(bin) && fs.existsSync(model);
  if (!sewa && !bin) throw Object.assign(new Error('Program whisper tidak ditemukan.'), { saran: 'Periksa menu Pengaturan.' });
  if (!sewa && !fs.existsSync(model)) throw Object.assign(new Error('Model whisper tidak ditemukan.'), { saran: `Lokasi yang dicari: ${model}` });
  fs.mkdirSync(workDir, { recursive: true });
  const wav = path.join(workDir, 'suara-16k.wav');
  const base = path.join(workDir, 'whisper');

  const info = await probe(srcFile);
  if (!info.audio) throw new Error('File ini tidak punya suara, jadi tidak ada yang bisa ditulis.');
  const dur = info.duration || 0;

  ctx.step('Mengambil suara dari rekaman', 'Suara diubah ke format yang dibaca whisper (16 kHz, mono). File asli tidak diubah.', 0.03);
  await ffmpegRun(['-i', srcFile, '-vn', '-ac', '1', '-ar', '16000', '-c:a', 'pcm_s16le', wav], { duration: dur, signal: ctx.signal, onProgress: p => ctx.progress(0.03 + 0.07 * p), onLine: ctx.line });

  const args = ['-m', model, '-f', wav, '-l', bahasa, '-ml', '1', '-sow', '-oj', '-of', base, '-pp', '-sns'];
  let selesai = false;
  if (sewa) {
    try {
      const m = `/models/ggml-${gpuSetelan().model}.bin`;
      await whisperSewaan(wav, base, args.map(a => (a === model ? m : a)), ctx);
      selesai = true;
    } catch (e) {
      if (e.message === 'Dibatalkan' || ctx.signal.aborted) throw e;
      if (!lokalAda) throw Object.assign(new Error(`GPU sewaan gagal: ${e.message}`), { saran: 'Periksa Pengaturan → Kartu grafis.' });
      ctx.line(`GPU sewaan gagal (${e.message}), pindah ke komputer ini.`);
    }
  }
  if (!selesai) {
  ctx.step('Mendengarkan dan menulis kata per kata', `Memakai kartu grafis. Untuk rekaman ${Math.round(dur)} detik biasanya butuh sekitar ${Math.max(10, Math.round(dur / 3))} detik. Saat pertama setelah komputer menyala bisa lebih lama.`, 0.1);
  await new Promise((resolve, reject) => {
    const child = spawn(bin, args, { windowsHide: true, cwd: workDir });
    const onAbort = () => killTree(child.pid);
    ctx.signal.addEventListener('abort', onAbort, { once: true });
    let tail = '', buf = '';
    const handle = l => {
      l = l.trim(); if (!l) return;
      const m = /progress\s*=\s*(\d+)%/.exec(l);
      if (m) { ctx.progress(0.1 + 0.85 * Number(m[1]) / 100); return; }
      ctx.line(l); tail = (tail + '\n' + l).slice(-800);
    };
    const feed = c => { buf += c; const parts = buf.split(/\r?\n/); buf = parts.pop(); parts.forEach(handle); };
    child.stdout.setEncoding('utf8').on('data', feed);
    child.stderr.setEncoding('utf8').on('data', feed);
    child.on('error', e => reject(new Error(`whisper tidak bisa dijalankan: ${e.message}`)));
    child.on('close', code => {
      ctx.signal.removeEventListener('abort', onAbort);
      if (buf) handle(buf);
      if (ctx.signal.aborted) return reject(new Error('Dibatalkan'));
      if (code !== 0 || !fs.existsSync(base + '.json')) return reject(Object.assign(new Error(`whisper berhenti dengan kode ${code}.`), { saran: tail.split('\n').slice(-2).join(' ') }));
      resolve();
    });
  });
  }

  ctx.step('Menyusun kata menjadi baris caption', `Satu baris paling banyak ${MAX_CHARS} huruf, dan baris baru dimulai setelah jeda atau akhir kalimat.`, 0.97);
  const json = JSON.parse(fs.readFileSync(base + '.json', 'utf8'));
  const words = wordsFromWhisper(json);
  const segments = groupLines(words);
  fs.rmSync(wav, { force: true });
  return { segments, language: bahasa, durasi: dur };
}

// ---------------------------------------------------------------- known script + whisper timing
const norm = w => w.toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]/g, '');
function close(a, b) {
  if (!a || !b) return false;
  if (a === b) return true;
  if (Math.min(a.length, b.length) >= 3 && (a.startsWith(b) || b.startsWith(a))) return true;
  if (Math.abs(a.length - b.length) > 1 || a.length < 4) return false;
  let i = 0; while (i < a.length && a[i] === b[i]) i++;            // one edit apart?
  return a.slice(i + 1) === b.slice(i + 1) || a.slice(i) === b.slice(i + 1) || a.slice(i + 1) === b.slice(i);
}

/**
 * When we know exactly what was said (the script), keep its spelling and take only the timing from whisper.
 * Words are matched in order (longest common subsequence); words whisper missed get times spread between
 * their matched neighbours.
 */
export function alignToScript(heard, scriptText) {
  const said = scriptText.replace(/\s+/g, ' ').trim().split(' ').filter(Boolean);
  const n = said.length, m = heard.length;
  if (!n) return [];
  if (!m) return null;
  const a = said.map(norm), b = heard.map(w => norm(w.word));
  const dp = Array.from({ length: n + 1 }, () => new Int32Array(m + 1));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--)
    dp[i][j] = close(a[i], b[j]) ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
  const match = new Array(n).fill(-1);
  for (let i = 0, j = 0; i < n && j < m;) {
    if (close(a[i], b[j]) && dp[i][j] === dp[i + 1][j + 1] + 1) { match[i] = j; i++; j++; }
    else if (dp[i + 1][j] >= dp[i][j + 1]) i++; else j++;
  }
  const out = said.map((w, i) => (match[i] >= 0 ? { word: w, start: heard[match[i]].start, end: heard[match[i]].end } : { word: w }));
  const total = heard[m - 1].end;
  for (let i = 0; i < n;) {                                   // fill gaps
    if (out[i].start !== undefined) { i++; continue; }
    let k = i; while (k < n && out[k].start === undefined) k++;
    const from = i > 0 ? out[i - 1].end : 0, to = k < n ? out[k].start : total;
    const step = Math.max(0.05, (to - from) / (k - i));
    for (let x = i; x < k; x++) { out[x].start = from + (x - i) * step; out[x].end = from + (x - i + 1) * step; }
    i = k;
  }
  return out;
}

/** Transcript for a narration whose text is known: whisper timing, script spelling. */
export async function timeNarration(wav, scriptText, workDir, ctx) {
  const t = await transcribe(wav, workDir, { bahasa: 'id' }, ctx);
  const heard = t.segments.flatMap(s => s.words);
  const words = alignToScript(heard, scriptText);
  if (!words) throw new Error('whisper tidak mendengar ucapan apa pun di suara narasi.');
  const matched = heard.length ? Math.min(1, heard.length / words.length) : 0;
  return { segments: groupLines(words), language: 'id', durasi: t.durasi, sumber: 'audio/narasi.wav', cocok: matched };
}

// ---------------------------------------------------------------- saving, editing, SRT
export const transcriptFile = dir => path.join(dir, 'transcript.json');

export function readTranscript(dir) {
  try { return JSON.parse(fs.readFileSync(transcriptFile(dir), 'utf8')); } catch { return null; }
}

export function writeTranscript(dir, t) {
  fs.writeFileSync(transcriptFile(dir), JSON.stringify({ ...t, diperbarui: new Date().toISOString() }, null, 1));
  fs.writeFileSync(path.join(dir, 'transcript.srt'), toSrt(t.segments));
}

/**
 * Apply edits from the window: new text per line and an optional time shift (seconds, + = later).
 * Word times are kept when the word count is unchanged, otherwise spread evenly over the line.
 */
export function applyEdits(t, lines, shift = 0) {
  const sh = Number(shift) || 0;
  const segs = t.segments.map((seg, i) => {
    const text = String(lines?.[i]?.text ?? seg.text).replace(/\s+/g, ' ').trim();
    const start = Math.max(0, seg.start + sh), end = Math.max(start + 0.05, seg.end + sh);
    const tokens = text ? text.split(' ') : [];
    let words;
    if (tokens.length === seg.words.length) words = seg.words.map((w, k) => ({ word: tokens[k], start: Math.max(0, w.start + sh), end: Math.max(0, w.end + sh) }));
    else { const step = (end - start) / Math.max(1, tokens.length); words = tokens.map((w, k) => ({ word: w, start: start + k * step, end: start + (k + 1) * step })); }
    return { text, start, end, words };
  }).filter(s => s.text);
  return { ...t, segments: segs, geser_total: (t.geser_total || 0) + sh };
}

const srtTime = s => {
  const ms = Math.max(0, Math.round(s * 1000));
  const h = Math.floor(ms / 3600000), m = Math.floor(ms / 60000) % 60, sec = Math.floor(ms / 1000) % 60, r = ms % 1000;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')},${String(r).padStart(3, '0')}`;
};
export const toSrt = segs => segs.map((s, i) => `${i + 1}\n${srtTime(s.start)} --> ${srtTime(s.end)}\n${s.text}\n`).join('\n');
