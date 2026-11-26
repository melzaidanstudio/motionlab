// Narration voice through Speko (https://api.speko.dev/v1/synthesize). The API key lives in data/rahasia.json and
// never leaves this machine except in the Authorization header to Speko.
import fs from 'node:fs';
import path from 'node:path';
import { readSecrets, readBrand } from '../config.js';
import { ffmpegRun } from './ffmpeg.js';

const URL_SPEKO = 'https://api.speko.dev/v1/synthesize';
export const NO_KEY = 'KUNCI_SPEKO_BELUM_ADA';

/** Voices offered in the app: all speak Indonesian. `model` pins the provider so the voice id is understood. */
export const VOICES = [
  { id: 'Autonoe', nama: 'Autonoe', jenis: 'wanita', ket: 'Cerah, dipilih untuk motionlab', model: 'google-tts:gemini-3.8-flash-lite-tts', gaya: true },
  { id: 'Kore', nama: 'Kore', jenis: 'wanita', ket: 'Jernih dan tegas', model: 'google-tts:gemini-3.8-flash-lite-tts', gaya: true },
  { id: 'Charon', nama: 'Charon', jenis: 'pria', ket: 'Tenang, suara Studio Konten', model: 'google-tts:gemini-3.8-flash-lite-tts', gaya: true },
  { id: 'Puck', nama: 'Puck', jenis: 'pria', ket: 'Ramah, agak pelan', model: 'google-tts:gemini-3.8-flash-lite-tts', gaya: true },
  { id: 'b441c4fd-4910-4c55-ae56-f0291057e2cc', nama: 'Siti (narator iklan)', jenis: 'wanita', ket: 'Asli Indonesia, cepat', model: 'cartesia:sonic-3.5', gaya: false },
  { id: 'a053f6bc-7df4-40de-96d4-de026bc47ce8', nama: 'Andi (presenter)', jenis: 'pria', ket: 'Asli Indonesia, cepat', model: 'cartesia:sonic-3.5', gaya: false },
];

/** Plain-language style presets → speaking instructions for voices that take them. */
export const GAYA = {
  ceria: 'Bicara dengan ceria, hangat, dan bersemangat seperti kreator konten yang ramah. Tempo sedikit cepat, senyum terdengar di suara, beri penekanan pada kata yang seru.',
  tenang: 'Bicara dengan tenang dan jelas seperti guru yang sabar. Intonasi natural, beri jeda singkat setelah pertanyaan.',
  semangat: 'Bicara dengan sangat bersemangat dan penuh energi seperti presenter acara, tempo cepat dan tegas.',
  serius: 'Bicara dengan serius dan meyakinkan seperti narator dokumenter, tempo sedang.',
};

export const hasKey = () => Boolean(readSecrets().SPEKO_API_KEY);

/** Split long text at sentence ends into pieces no longer than max characters. */
function chunks(text, max = 3500) {
  if (text.length <= max) return [text];
  const out = []; let cur = '';
  for (const s of text.match(/[^.!?…]+[.!?…]*\s*/g) || [text]) {
    if ((cur + s).length > max && cur) { out.push(cur.trim()); cur = ''; }
    cur += s;
  }
  if (cur.trim()) out.push(cur.trim());
  return out;
}

async function synthOnce(text, voice, instructions) {
  const key = readSecrets().SPEKO_API_KEY;
  if (!key) throw Object.assign(new Error('Kunci API Speko belum diisi di Pengaturan.'), { code: NO_KEY });
  const body = { text, intent: { language: 'id', optimizeFor: 'balanced' }, voice: voice.id, constraints: { allowedProviders: { tts: [voice.model] } } };
  if (instructions && voice.gaya) body.instructions = instructions;
  let r;
  for (let attempt = 1; ; attempt++) {
    r = await fetch(URL_SPEKO, { method: 'POST', headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: AbortSignal.timeout(180000) });
    if (r.status === 429 && attempt < 3) { await new Promise(res => setTimeout(res, 1000 * Number(r.headers.get('retry-after') || 3))); continue; }
    break;
  }
  if (!r.ok) {
    let j = {}; try { j = await r.json(); } catch {}
    const msg = { UNAUTHORIZED: 'Kunci API Speko ditolak. Periksa lagi kunci di Pengaturan.', INSUFFICIENT_CREDITS: 'Saldo Speko habis. Isi saldo di dashboard Speko.' }[j.code] || j.error || `Speko menjawab ${r.status}`;
    throw Object.assign(new Error(msg), { code: j.code, status: r.status });
  }
  return { buf: Buffer.from(await r.arrayBuffer()), format: `${r.headers.get('x-speko-audio-format') || ''} ${r.headers.get('content-type') || ''}`.toLowerCase() };
}

/** Write raw Speko audio to a standard WAV (48 kHz mono), whatever container it arrived in. */
async function toWav(buf, format, outWav, tmpDir) {
  fs.mkdirSync(tmpDir, { recursive: true });
  const head = buf.subarray(0, 4).toString('latin1');
  const known = head === 'RIFF' ? '.wav' : head === 'OggS' ? '.ogg' : head === 'fLaC' ? '.flac' : (head.startsWith('ID3') || (buf[0] === 0xff && (buf[1] & 0xe0) === 0xe0)) ? '.mp3' : null;
  const src = path.join(tmpDir, `speko${known || '.pcm'}`);
  fs.writeFileSync(src, buf);
  const rate = Number((/(?:rate|sample_rate)=(\d+)/.exec(format) || [])[1]) || 24000;
  const input = known ? ['-i', src] : ['-f', 's16le', '-ar', String(rate), '-ac', '1', '-i', src];
  await ffmpegRun([...input, '-ac', '1', '-ar', '48000', '-c:a', 'pcm_s16le', outWav]);
  fs.rmSync(src, { force: true });
}

/** Text → narration WAV. Long text is made in pieces and joined. Returns { chars }. */
export async function synthesize(text, outWav, { voiceId, gaya, arahan } = {}, onStep = () => {}) {
  const brand = readBrand();
  const voice = VOICES.find(v => v.id === (voiceId || brand.suara.voice)) || VOICES[0];
  const instructions = arahan || brand.suara.arahan || GAYA[gaya || brand.suara.gaya] || GAYA.ceria;
  const tmp = path.join(path.dirname(outWav), '_suara');
  const parts = chunks(text.replace(/\s+/g, ' ').trim());
  const files = [];
  for (let i = 0; i < parts.length; i++) {
    onStep(parts.length > 1 ? `Membuat suara bagian ${i + 1} dari ${parts.length}` : 'Membuat suara narasi');
    const { buf, format } = await synthOnce(parts[i], voice, instructions);
    const f = path.join(tmp, `bagian-${i + 1}.wav`);
    await toWav(buf, format, f, tmp);
    files.push(f);
  }
  if (files.length === 1) fs.renameSync(files[0], outWav);
  else {
    const list = path.join(tmp, 'daftar.txt');
    fs.writeFileSync(list, files.map(f => `file '${f.replace(/\\/g, '/').replace(/'/g, "'\\''")}'`).join('\n'));
    await ffmpegRun(['-f', 'concat', '-safe', '0', '-i', list, '-c', 'copy', outWav]);
  }
  fs.rmSync(tmp, { recursive: true, force: true });
  return { chars: text.length, voice: voice.nama };
}
