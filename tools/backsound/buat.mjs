#!/usr/bin/env node
// Built-in backsound tracks for Buat Video, made from code (no samples, no AI, nobody else's music: free to use).
//   node tools/backsound/buat.mjs [outDir]      (default: assets/backsound)
// Each track is a seamless loop (the render repeats it for as long as the video runs), quiet in the speech band
// so the narration stays clear. Needs ffmpeg on PATH (mp3 encode).
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const OUT = path.resolve(process.argv[2] || path.join(ROOT, 'assets', 'backsound'));
const SR = 44100;

// ---------------------------------------------------------------- tiny synth
const NOTE = { C: 0, 'C#': 1, Db: 1, D: 2, 'D#': 3, Eb: 3, E: 4, F: 5, 'F#': 6, Gb: 6, G: 7, 'G#': 8, Ab: 8, A: 9, 'A#': 10, Bb: 10, B: 11 };
const hz = n => { const m = /^([A-G][#b]?)(-?\d)$/.exec(n); return 440 * 2 ** ((NOTE[m[1]] + 12 * (Number(m[2]) + 1) - 69) / 12); };
let seed = 7; const rnd = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);

function track(seconds) { const n = Math.round(seconds * SR); return { n, L: new Float32Array(n), R: new Float32Array(n) }; }
/** add a mono voice into the stereo track (wrapping around the loop end so the loop is seamless) */
function put(t, start, buf, gain = 1, pan = 0) {
  const s0 = Math.round(start * SR), gl = gain * Math.cos((pan + 1) * Math.PI / 4), gr = gain * Math.sin((pan + 1) * Math.PI / 4);
  for (let i = 0; i < buf.length; i++) { const k = (s0 + i) % t.n; t.L[k] += buf[i] * gl; t.R[k] += buf[i] * gr; }
}
const env = (i, len, a, r) => { const t = i / SR, d = len / SR; return Math.min(1, t / a) * Math.min(1, Math.max(0, (d - t) / r)); };

function pad(freqs, dur, { bright = 0.35, detune = 0.006 } = {}) {
  const len = Math.round(dur * SR), out = new Float32Array(len);
  for (const f of freqs) for (const dt of [-detune, 0, detune]) {
    let ph = rnd(), lp = 0; const inc = f * (1 + dt) / SR, a = 1 - Math.exp(-2 * Math.PI * (300 + 1800 * bright) / SR);
    for (let i = 0; i < len; i++) { ph = (ph + inc) % 1; lp += a * ((2 * ph - 1) - lp); out[i] += lp * env(i, len, 0.6, 0.8) / (freqs.length * 3); }
  }
  return out;
}
function pluck(f, dur, { decay = 4, tone = 'tri' } = {}) {
  const len = Math.round(dur * SR), out = new Float32Array(len);
  for (let i = 0; i < len; i++) {
    const t = i / SR, ph = (f * t) % 1;
    const w = tone === 'sine' ? Math.sin(2 * Math.PI * ph) : tone === 'bell' ? Math.sin(2 * Math.PI * ph) * 0.7 + Math.sin(2 * Math.PI * ph * 2.76) * 0.3 * Math.exp(-t * 6) : 1 - 4 * Math.abs(ph - 0.5);
    out[i] = w * Math.exp(-t * decay) * Math.min(1, t / 0.004) * Math.min(1, (len - i) / (0.02 * SR));
  }
  return out;
}
function bass(f, dur) {
  const len = Math.round(dur * SR), out = new Float32Array(len);
  for (let i = 0; i < len; i++) { const t = i / SR; out[i] = (Math.sin(2 * Math.PI * f * t) + 0.25 * Math.sin(4 * Math.PI * f * t)) * Math.min(1, t / 0.01) * Math.exp(-t * 1.2) * Math.min(1, (len - i) / (0.03 * SR)); }
  return out;
}
function kick(dur = 0.35) {
  const len = Math.round(dur * SR), out = new Float32Array(len); let ph = 0;
  for (let i = 0; i < len; i++) { const t = i / SR; ph += (48 + 90 * Math.exp(-t * 30)) / SR; out[i] = Math.sin(2 * Math.PI * ph) * Math.exp(-t * 9); }
  return out;
}
function noise(dur, { decay = 40, hp = 0.85 } = {}) {
  const len = Math.round(dur * SR), out = new Float32Array(len); let prev = 0, y = 0;
  for (let i = 0; i < len; i++) { const x = rnd() * 2 - 1; y = hp * (y + x - prev); prev = x; out[i] = y * Math.exp(-(i / SR) * decay); }
  return out;
}
/** feedback delay, run twice around the loop so the tail of the end flows into the start */
function delay(t, time, fb, mix) {
  const d = Math.round(time * SR);
  for (const ch of [t.L, t.R]) {
    const wet = new Float32Array(t.n);
    for (let pass = 0; pass < 2; pass++) for (let i = 0; i < t.n; i++) wet[i] = ch[(i - d + t.n) % t.n] * mix + wet[(i - d + t.n) % t.n] * fb;
    for (let i = 0; i < t.n; i++) ch[i] += wet[i];
  }
}
/** gentle cut in the speech band (~1–4 kHz) so the voice stays in front, then normalise */
function finish(t, peak = 0.7) {
  for (const ch of [t.L, t.R]) {
    let lo = 0, hi = 0; const a1 = 1 - Math.exp(-2 * Math.PI * 900 / SR), a2 = 1 - Math.exp(-2 * Math.PI * 4500 / SR);
    for (let pass = 0; pass < 2; pass++) for (let i = 0; i < t.n; i++) {
      lo += a1 * (ch[i] - lo); hi += a2 * (ch[i] - hi);
      if (pass) ch[i] = ch[i] - 0.45 * (hi - lo);
    }
  }
  let m = 0; for (const ch of [t.L, t.R]) for (const v of ch) m = Math.max(m, Math.abs(v));
  const g = peak / (m || 1);
  for (const ch of [t.L, t.R]) for (let i = 0; i < t.n; i++) ch[i] = Math.tanh(ch[i] * g * 1.1) / Math.tanh(1.1);
}
function wav(t, file) {
  const b = Buffer.alloc(44 + t.n * 4);
  b.write('RIFF', 0); b.writeUInt32LE(36 + t.n * 4, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(2, 22);
  b.writeUInt32LE(SR, 24); b.writeUInt32LE(SR * 4, 28); b.writeUInt16LE(4, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(t.n * 4, 40);
  for (let i = 0; i < t.n; i++) { b.writeInt16LE(Math.round(Math.max(-1, Math.min(1, t.L[i])) * 32767), 44 + i * 4); b.writeInt16LE(Math.round(Math.max(-1, Math.min(1, t.R[i])) * 32767), 46 + i * 4); }
  fs.writeFileSync(file, b);
}

// ---------------------------------------------------------------- the tracks
// chords as note lists; every song = bars of 4 beats, one chord per bar, the progression played `rounds` times
const SONGS = [
  { file: 'santai.mp3', nama: 'Santai', ket: 'Lo-fi lembut, cocok untuk tips dan cerita sehari-hari', bpm: 84, rounds: 4,
    chords: [['C3', 'E3', 'G3', 'B3'], ['A2', 'C3', 'E3', 'G3'], ['F2', 'A2', 'C3', 'E3'], ['G2', 'B2', 'D3', 'E3']],
    roots: ['C2', 'A1', 'F1', 'G1'], kick: [0, 2.5], hat: [1, 3], arp: 'up', arpTone: 'sine', arpOct: 2, pad: 0.55, delay: [0.357, 0.35, 0.3] },
  { file: 'ceria.mp3', nama: 'Ceria', ket: 'Riang dan ringan, cocok untuk fakta seru dan edukasi anak', bpm: 112, rounds: 4,
    chords: [['D3', 'F#3', 'A3'], ['A2', 'C#3', 'E3'], ['B2', 'D3', 'F#3'], ['G2', 'B2', 'D3']],
    roots: ['D2', 'A1', 'B1', 'G1'], kick: [0, 2], hat: [0.5, 1.5, 2.5, 3.5], clap: [1, 3], arp: 'bounce', arpTone: 'tri', arpOct: 2, pad: 0.3, delay: [0.268, 0.25, 0.22] },
  { file: 'misteri.mp3', nama: 'Misteri', ket: 'Gelap dan pelan, cocok untuk sejarah, misteri, dan fakta mengejutkan', bpm: 70, rounds: 4,
    chords: [['A2', 'C3', 'E3'], ['F2', 'A2', 'C3'], ['D2', 'F2', 'A2'], ['E2', 'G#2', 'B2']],
    roots: ['A1', 'F1', 'D1', 'E1'], kick: [0], hat: [], arp: 'sparse', arpTone: 'bell', arpOct: 2, pad: 0.8, delay: [0.643, 0.45, 0.35] },
  { file: 'semangat.mp3', nama: 'Semangat', ket: 'Bertenaga dengan ketukan tegas, cocok untuk motivasi dan promo', bpm: 124, rounds: 4,
    chords: [['E3', 'G3', 'B3'], ['C3', 'E3', 'G3'], ['G2', 'B2', 'D3'], ['D3', 'F#3', 'A3']],
    roots: ['E2', 'C2', 'G1', 'D2'], kick: [0, 1, 2, 3], hat: [0.5, 1.5, 2.5, 3.5], clap: [1, 3], arp: 'stab', arpTone: 'tri', arpOct: 1, pad: 0.35, bassOff: true, delay: [0.242, 0.2, 0.18] },
  { file: 'tenang.mp3', nama: 'Tenang', ket: 'Hampir tanpa ketukan, cocok untuk kesehatan, renungan, dan topik serius', bpm: 76, rounds: 4,
    chords: [['F2', 'A2', 'C3', 'E3'], ['D2', 'F2', 'A2', 'C3'], ['A#1', 'D2', 'F2', 'A2'], ['C2', 'E2', 'G2', 'D3']],
    roots: ['F1', 'D1', 'A#0', 'C1'], kick: [], hat: [], arp: 'slow', arpTone: 'sine', arpOct: 2, pad: 0.7, delay: [0.395, 0.4, 0.3] },
];

const up = (n, o) => n.replace(/-?\d$/, d => String(Number(d) + o));

function make(s) {
  seed = s.bpm * 13 + 1;
  const beat = 60 / s.bpm, bar = 4 * beat, bars = s.chords.length * s.rounds;
  const t = track(bars * bar);
  for (let b = 0; b < bars; b++) {
    const c = s.chords[b % s.chords.length], root = s.roots[b % s.roots.length], t0 = b * bar, round = Math.floor(b / s.chords.length);
    put(t, t0, pad(c.map(hz), bar + 0.4, { bright: s.pad }), 0.55, 0);
    // bass: on the beat, or on the off-beats for the driving track
    if (s.bassOff) for (let k = 0; k < 4; k++) put(t, t0 + (k + 0.5) * beat, bass(hz(root), beat * 0.45), 0.5);
    else { put(t, t0, bass(hz(root), beat * 2.2), 0.55); put(t, t0 + 2.5 * beat, bass(hz(root), beat * 1.4), 0.4); }
    for (const k of s.kick) put(t, t0 + k * beat, kick(), 0.6);
    for (const k of s.hat) put(t, t0 + k * beat, noise(0.08), 0.12, 0.3);
    for (const k of s.clap || []) put(t, t0 + k * beat, noise(0.18, { decay: 22, hp: 0.6 }), 0.22, -0.1);
    // melody layer: comes in from the second round, so the loop has a little build
    if (round === 0 && s.arp !== 'slow') continue;
    const notes = c.map(n => up(n, s.arpOct)), tone = { tone: s.arpTone };
    if (s.arp === 'up') notes.concat(notes).forEach((n, i) => put(t, t0 + i * beat / 2, pluck(hz(n), beat, { ...tone, decay: 5 }), 0.22, i % 2 ? 0.35 : -0.35));
    if (s.arp === 'bounce') [0, 1, 2, 1, 0, 2, 1, 2].forEach((j, i) => put(t, t0 + i * beat / 2, pluck(hz(notes[j % notes.length]), beat / 2, { ...tone, decay: 9 }), 0.25, i % 2 ? 0.4 : -0.4));
    if (s.arp === 'sparse') [[0, 0], [1.5, 2], [3, 1]].forEach(([k, j]) => put(t, t0 + k * beat, pluck(hz(notes[j]), beat * 2.5, { ...tone, decay: 1.6 }), 0.2, j - 1));
    if (s.arp === 'stab') [0.5, 1.5, 2.5, 3.5].forEach(k => notes.forEach((n, j) => put(t, t0 + k * beat, pluck(hz(n), beat * 0.4, { ...tone, decay: 12 }), 0.12, (j - 1) * 0.4)));
    if (s.arp === 'slow') [0, 2].forEach((k, i) => put(t, t0 + k * beat, pluck(hz(notes[(b + i * 2) % notes.length]), beat * 3, { tone: 'sine', decay: 1.2 }), 0.2, i ? 0.3 : -0.3));
  }
  delay(t, ...s.delay);
  finish(t);
  return t;
}

fs.mkdirSync(OUT, { recursive: true });
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'backsound-'));
const info = {};
for (const s of SONGS) {
  const t = make(s), w = path.join(tmp, s.file.replace(/\.mp3$/, '.wav')), out = path.join(OUT, s.file);
  wav(t, w);
  const r = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', w, '-c:a', 'libmp3lame', '-b:a', '128k', out], { stdio: 'inherit' });
  if (r.status !== 0) { console.error(`GAGAL ${s.file}`); process.exit(1); }
  info[s.file] = { nama: s.nama, ket: s.ket, bpm: s.bpm, detik: Math.round(t.n / SR) };
  console.log(`${s.file}: ${(t.n / SR).toFixed(1)} detik`);
}
fs.writeFileSync(path.join(OUT, 'info.json'), JSON.stringify(info, null, 2) + '\n');
fs.rmSync(tmp, { recursive: true, force: true });
console.log(`SELESAI ${OUT}`);
