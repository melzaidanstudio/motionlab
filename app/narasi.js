// Narration for an episode: Speko voice (or the owner's own recording) → audio/narasi.wav → transcript.json with
// script spelling and whisper timing, plus when each narasi line starts/ends. Used by app/cli/suara.js and the app.
import fs from 'node:fs';
import path from 'node:path';
import { synthesize } from './engines/suara.js';
import { timeNarration, transcribe, writeTranscript } from './engines/whisper.js';
import { ffmpegRun } from './engines/ffmpeg.js';

const noop = () => {};

/** Read the spoken text from script.json (null when there is no script). */
export function scriptText(dir) {
  try {
    const s = JSON.parse(fs.readFileSync(path.join(dir, 'script.json'), 'utf8'));
    return { script: s, text: (s.narasi || []).map(n => String(n.teks || '').trim()).filter(Boolean).join(' ') };
  } catch { return { script: null, text: '' }; }
}

/**
 * opts: { voiceId, gaya, arahan } for Speko, or { fromFile } to use a recording the owner made.
 * say(text) reports progress. Returns { durasi, kata, cocok, voice }.
 */
export async function buatNarasi(dir, opts = {}, say = noop, ctx = null) {
  const { script, text } = scriptText(dir);
  const wav = path.join(dir, 'audio', 'narasi.wav');
  fs.mkdirSync(path.dirname(wav), { recursive: true });
  let voice = 'rekaman sendiri';

  if (opts.fromFile) {
    say('Mengubah rekaman Anda ke format narasi');
    const tmp = wav.replace(/\.wav$/, '.baru.wav');
    await ffmpegRun(['-i', opts.fromFile, '-vn', '-ac', '1', '-ar', '48000', '-c:a', 'pcm_s16le', tmp]);
    fs.renameSync(tmp, wav);
  } else {
    if (!text) throw new Error('script.json tidak punya narasi.');
    const tmp = wav.replace(/\.wav$/, '.baru.wav');
    const r = await synthesize(text, tmp, opts, say);
    fs.renameSync(tmp, wav);
    voice = r.voice;
  }

  // speaking speed (0.8–1.3): ffmpeg atempo keeps the pitch of the voice
  const cepat = Number(opts.kecepatan) || 1;
  if (cepat !== 1 && cepat >= 0.5 && cepat <= 2) {
    say(`Mengatur kecepatan bicara ${String(cepat).replace('.', ',')}x`);
    const tmp = wav.replace(/\.wav$/, '.cepat.wav');
    await ffmpegRun(['-i', wav, '-filter:a', `atempo=${cepat}`, '-ac', '1', '-ar', '48000', '-c:a', 'pcm_s16le', tmp]);
    fs.renameSync(tmp, wav);
    voice += ` (kecepatan ${String(cepat).replace('.', ',')}x)`;
  }

  say('Mengukur waktu setiap kata dengan whisper');
  const c = ctx || { signal: new AbortController().signal, step: noop, progress: noop, line: noop };
  const work = path.join(dir, 'out', '_whisper');
  let t;
  if (text) t = await timeNarration(wav, text, work, c);   // known script: keep its spelling
  else {                                                   // no script: plain transcript of what was said
    const r = await transcribe(wav, work, { bahasa: 'id' }, c);
    t = { ...r, sumber: 'audio/narasi.wav', cocok: 1 };
  }
  const words = t.segments.flatMap(s => s.words);
  let k = 0;
  const narasi = (script?.narasi || []).filter(n => String(n.teks || '').trim()).map(n => {
    const count = String(n.teks).replace(/\s+/g, ' ').trim().split(' ').length;
    const part = words.slice(k, k + count); k += count;
    return { id: n.id, start: part[0]?.start ?? null, end: part[part.length - 1]?.end ?? null };
  });
  writeTranscript(dir, { ...t, narasi, suara: voice, dibuat: new Date().toISOString(), geser_total: 0 });
  return { durasi: t.durasi, kata: words.length, cocok: t.cocok, voice };
}
