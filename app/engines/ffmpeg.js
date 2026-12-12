// ffmpeg tools for recordings: trim, remove silent pauses, join, add music. Every tool writes a NEW file;
// originals are never changed. Progress comes from ffmpeg's -progress output.
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { which, run } from './run.js';
import { killTree } from './motlab.js';
import { spawnTerbatas } from './batas.js';

const ff = () => which('ffmpeg') || 'ffmpeg';
const fp = () => which('ffprobe') || 'ffprobe';

/** Basic facts about a media file. */
export async function probe(file) {
  const r = await run(fp(), ['-v', 'error', '-show_entries', 'format=duration:stream=codec_type,width,height,avg_frame_rate', '-of', 'json', file], { timeout: 30000 });
  if (!r.ok) throw new Error(`File tidak bisa dibaca: ${path.basename(file)}`);
  const j = JSON.parse(r.stdout || '{}');
  const v = (j.streams || []).find(s => s.codec_type === 'video' && s.width);
  const [n, d] = String(v?.avg_frame_rate || '0/1').split('/').map(Number);
  return {
    duration: parseFloat(j.format?.duration) || 0,
    video: v ? { width: v.width, height: v.height, fps: d ? n / d : 0 } : null,
    audio: (j.streams || []).some(s => s.codec_type === 'audio'),
  };
}

/** Run ffmpeg, reporting progress 0..1 against the expected output duration. */
export function ffmpegRun(args, { duration = 0, signal, onProgress, onLine, terbatas = false } = {}) {   // terbatas: inside the CPU cap (batas.js)
  return new Promise((resolve, reject) => {
    const child = (terbatas ? spawnTerbatas : spawn)(ff(), ['-y', '-hide_banner', '-nostats', '-progress', 'pipe:1', ...args], { windowsHide: true });
    const onAbort = () => killTree(child.pid);
    signal?.addEventListener('abort', onAbort, { once: true });
    let errTail = '', outBuf = '', errBuf = '';
    child.stdout.setEncoding('utf8').on('data', c => {
      outBuf += c; const lines = outBuf.split(/\r?\n/); outBuf = lines.pop();
      for (const l of lines) {
        const m = /^out_time_us=(\d+)/.exec(l);
        if (m && duration > 0 && onProgress) onProgress(Math.min(1, Number(m[1]) / 1e6 / duration));
      }
    });
    child.stderr.setEncoding('utf8').on('data', c => {
      errBuf += c; const lines = errBuf.split(/\r?\n/); errBuf = lines.pop();
      for (const l of lines) { if (!l.trim()) continue; onLine?.(l.trim()); errTail = (errTail + '\n' + l).slice(-1500); }
    });
    child.on('error', e => reject(new Error(`ffmpeg tidak bisa dijalankan: ${e.message}`)));
    child.on('close', code => {
      signal?.removeEventListener('abort', onAbort);
      if (signal?.aborted) return reject(new Error('Dibatalkan'));
      if (code !== 0) return reject(Object.assign(new Error('ffmpeg gagal memproses file.'), { saran: errTail.trim().split('\n').slice(-2).join(' ') }));
      resolve(errTail);
    });
  });
}

// ---------------------------------------------------------------- encoder: the GPU (NVENC) when it works, else the CPU
let nvenc = null;
async function videoCodec() {
  if (nvenc === null) {
    const r = await run(ff(), ['-hide_banner', '-loglevel', 'error', '-f', 'lavfi', '-i', 'color=c=black:s=256x256:d=0.2', '-c:v', 'h264_nvenc', '-f', 'null', '-'], { timeout: 20000 });
    nvenc = r.ok;
  }
  return nvenc
    ? ['-c:v', 'h264_nvenc', '-preset', 'p5', '-rc', 'vbr', '-cq', '20', '-b:v', '0', '-pix_fmt', 'yuv420p']
    : ['-c:v', 'libx264', '-preset', 'veryfast', '-crf', '18', '-pix_fmt', 'yuv420p'];
}
const AUDIO = ['-c:a', 'aac', '-b:a', '192k', '-ar', '48000'];
const fmt = s => { const m = Math.floor(s / 60), r = s - m * 60; return m ? `${m} menit ${Math.round(r)} detik` : `${r.toFixed(1)} detik`; };

// ---------------------------------------------------------------- STANDAR VIDEO SHORTS / REELS (owner's standard)
// Every finished video: 1080x1920, 30 fps, H.264 High yuv420p, NVENC CQ 27 (or x264 CRF 21) capped at 6 Mbit/s, AAC 160 kbit/s 48 kHz,
// faststart. ≈ 30–45 MB per minute; looks the same on a phone (Shorts/Reels re-encode anyway).
// Raw motlab renders can be 5–60 Mbit/s (hundreds of MB), so they are brought down to this after every render.
export const STANDAR = { batasMbps: 7, maxrate: '6M', bufsize: '12M', crf: '21', audio: '160k' };
// The video is encoded on the laptop's GPU (NVIDIA NVENC) when it has one: measured 2026-11-28 on an 87 s video,
// 8.4 s on the GTX 1650 against 34.7 s with libx264 medium on the CPU, same picture (SSIM 0.9989 vs 0.9989) at CQ 27
// (≈ 27 MB per minute, still under the 6 Mbit/s cap). Owner: "maksimalkan CPU dan GPU laptop".
async function standarArgs() {
  const video = (await videoCodec())[1] === 'h264_nvenc'
    ? ['-c:v', 'h264_nvenc', '-preset', 'p6', '-tune', 'hq', '-rc', 'vbr', '-cq', '27', '-b:v', '0', '-spatial-aq', '1', '-bf', '3']
    : ['-c:v', 'libx264', '-preset', 'medium', '-crf', STANDAR.crf];
  return ['-map', '0:v:0', '-map', '0:a?', ...video,
    '-maxrate', STANDAR.maxrate, '-bufsize', STANDAR.bufsize, '-pix_fmt', 'yuv420p', '-profile:v', 'high', '-r', '30',
    '-c:a', 'aac', '-b:a', STANDAR.audio, '-ar', '48000', '-movflags', '+faststart'];
}

async function mbpsOf(file) {
  const info = await probe(file);
  return { info, mbps: info.duration ? (fs.statSync(file).size * 8) / info.duration / 1e6 : 99 };
}

/** Bring one MP4 to the standard, in place (the file is replaced only after the new one is complete). */
export async function standarVideo(file, ctx) {
  const { info, mbps } = await mbpsOf(file);
  const before = fs.statSync(file).size;
  if (mbps <= STANDAR.batasMbps) return { diubah: false, sebelum: before, sesudah: before };
  const part = file.replace(/\.mp4$/i, '.standar.part.mp4');
  await ffmpegRun(['-i', file, ...(await standarArgs()), part], { duration: info.duration, signal: ctx?.signal, onProgress: ctx?.onProgress, terbatas: true });
  const ok = await probe(part).catch(() => null);
  if (!ok || Math.abs(ok.duration - info.duration) > 0.5) { fs.rmSync(part, { force: true }); throw new Error('Hasil pengecilan video tidak utuh.'); }
  fs.renameSync(part, file);
  return { diubah: true, sebelum: before, sesudah: fs.statSync(file).size };
}

/** For sending: a standard-size copy in outDir (older renders may still be large); small files are used as they are. */
export async function kecilkanUntukKirim(src, outDir, ctx) {
  const { info, mbps } = await mbpsOf(src);
  if (mbps <= STANDAR.batasMbps) return { file: src, dikecilkan: false };
  fs.mkdirSync(outDir, { recursive: true });
  const out = path.join(outDir, path.basename(src));
  try { if (fs.statSync(out).mtimeMs >= fs.statSync(src).mtimeMs) return { file: out, dikecilkan: true }; } catch {}
  const part = out.replace(/\.mp4$/i, '.part.mp4');
  await ffmpegRun(['-i', src, ...(await standarArgs()), part], { duration: info.duration, signal: ctx?.signal, onProgress: ctx?.onProgress, terbatas: true });
  fs.renameSync(part, out);
  return { file: out, dikecilkan: true };
}

// ---------------------------------------------------------------- 1. trim start and end
export async function trim(src, out, { mulai = 0, selesai }, ctx) {
  const info = await probe(src);
  const a = Math.max(0, Number(mulai) || 0), b = Math.min(info.duration, Number(selesai) || info.duration);
  if (!(b > a + 0.1)) throw new Error('Waktu selesai harus lebih besar dari waktu mulai.');
  ctx.step(`Memotong dari detik ${a.toFixed(1)} sampai ${b.toFixed(1)}`, `Hasilnya ${fmt(b - a)}. Disimpan sebagai file baru.`, 0.02);
  const args = ['-ss', String(a), '-to', String(b), '-i', src];
  if (info.video) args.push(...await videoCodec(), ...(info.audio ? AUDIO : ['-an']), '-movflags', '+faststart', out);
  else args.push('-vn', ...AUDIO, out);
  await ffmpegRun(args, { duration: b - a, signal: ctx.signal, onProgress: p => ctx.progress(0.02 + 0.96 * p), onLine: ctx.line });
  return { durasi: b - a };
}

// ---------------------------------------------------------------- 2. remove silent pauses
export async function removePauses(src, out, { minimal = 0.6, batas = -35, sisa = 0.15 }, workDir, ctx) {
  const info = await probe(src);
  if (!info.audio) throw new Error('File ini tidak punya suara, jadi jeda tidak bisa dicari.');
  ctx.step('Mencari bagian yang diam', `Jeda yang dicari: lebih dari ${minimal} detik dan lebih pelan dari ${batas} dB.`, 0.02);
  const silenceLines = [];
  await ffmpegRun(['-i', src, '-vn', '-af', `silencedetect=noise=${batas}dB:d=${minimal}`, '-f', 'null', '-'],
    { duration: info.duration, signal: ctx.signal, onProgress: p => ctx.progress(0.02 + 0.25 * p), onLine: l => { if (/silence_(start|end)/.test(l)) silenceLines.push(l); else ctx.line(l); } });
  // pairs of [start, end] of silence
  const sil = []; let open = null;
  for (const l of silenceLines) {
    let m;
    if ((m = /silence_start:\s*(-?[\d.]+)/.exec(l))) open = Math.max(0, parseFloat(m[1]));
    else if ((m = /silence_end:\s*([\d.]+)/.exec(l)) && open !== null) { sil.push([open, parseFloat(m[1])]); open = null; }
  }
  if (open !== null) sil.push([open, info.duration]);
  // keep everything except the middle of each pause (leave `sisa` seconds on both sides so speech is not clipped)
  const cut = sil.map(([s, e]) => [s + sisa, e - sisa]).filter(([s, e]) => e - s > 0.05);
  if (!cut.length) return { dibuang: 0, jumlah: 0 };
  const keep = []; let t = 0;
  for (const [s, e] of cut) { if (s > t + 0.02) keep.push([t, s]); t = e; }
  if (info.duration > t + 0.02) keep.push([t, info.duration]);
  const kept = keep.reduce((n, [s, e]) => n + (e - s), 0), removed = info.duration - kept;
  ctx.step(`Membuang ${cut.length} jeda (${fmt(removed)})`, `Rekaman ${fmt(info.duration)} menjadi ${fmt(kept)}. Disimpan sebagai file baru.`, 0.28);

  const expr = keep.map(([s, e]) => `between(t,${s.toFixed(3)},${e.toFixed(3)})`).join('+');
  fs.mkdirSync(workDir, { recursive: true });
  const script = path.join(workDir, 'buang-jeda.txt');
  const parts = [];
  if (info.video) parts.push(`[0:v]select='${expr}',setpts=N/FRAME_RATE/TB[v]`);
  parts.push(`[0:a]aselect='${expr}',asetpts=N/SR/TB[a]`);
  fs.writeFileSync(script, parts.join(';\n'));
  const args = ['-i', src, '-/filter_complex', script];
  if (info.video) args.push('-map', '[v]', '-map', '[a]', ...await videoCodec(), ...AUDIO, '-movflags', '+faststart', out);
  else args.push('-map', '[a]', ...AUDIO, out);
  await ffmpegRun(args, { duration: kept, signal: ctx.signal, onProgress: p => ctx.progress(0.3 + 0.68 * p), onLine: ctx.line });
  fs.rmSync(script, { force: true });
  return { dibuang: removed, jumlah: cut.length, durasi: kept, potongan: keep };
}

// ---------------------------------------------------------------- 3. join recordings in order
export async function join(srcs, out, ctx) {
  if (srcs.length < 2) throw new Error('Pilih minimal dua rekaman untuk digabung.');
  ctx.step('Memeriksa rekaman yang akan digabung', `${srcs.length} rekaman, digabung sesuai urutan pilihan Anda.`, 0.02);
  const infos = [];
  for (const s of srcs) {
    const i = await probe(s);
    if (!i.video) throw new Error(`${path.basename(s)} bukan video. Untuk suara, pakai "Tambah musik".`);
    infos.push(i);
  }
  const W = infos[0].video.width - (infos[0].video.width % 2), H = infos[0].video.height - (infos[0].video.height % 2);
  const total = infos.reduce((n, i) => n + i.duration, 0);
  ctx.step(`Menggabungkan ${srcs.length} rekaman jadi satu`, `Ukuran mengikuti rekaman pertama (${W}x${H}). Rekaman dengan ukuran lain diberi bingkai hitam, tidak dipotong. Total ${fmt(total)}.`, 0.05);
  const args = [], f = [], pairs = [];
  srcs.forEach(s => args.push('-i', s));
  let extra = srcs.length;
  infos.forEach((info, i) => {
    f.push(`[${i}:v]scale=${W}:${H}:force_original_aspect_ratio=decrease,pad=${W}:${H}:(ow-iw)/2:(oh-ih)/2,setsar=1,fps=30,format=yuv420p[v${i}]`);
    if (info.audio) f.push(`[${i}:a]aresample=48000,aformat=channel_layouts=stereo[a${i}]`);
    else { args.push('-f', 'lavfi', '-t', info.duration.toFixed(3), '-i', 'anullsrc=r=48000:cl=stereo'); f.push(`[${extra++}:a]anull[a${i}]`); }
    pairs.push(`[v${i}][a${i}]`);
  });
  f.push(`${pairs.join('')}concat=n=${srcs.length}:v=1:a=1[v][a]`);
  args.push('-filter_complex', f.join(';'), '-map', '[v]', '-map', '[a]', ...await videoCodec(), ...AUDIO, '-movflags', '+faststart', out);
  await ffmpegRun(args, { duration: total, signal: ctx.signal, onProgress: p => ctx.progress(0.05 + 0.93 * p), onLine: ctx.line });
  return { durasi: total };
}

// ---------------------------------------------------------------- 4. add background music
export async function addMusic(video, music, out, { volume = 0.2, fade = true }, ctx) {
  const vi = await probe(video), mi = await probe(music);
  if (!vi.video) throw new Error('Pilih video, bukan file suara, sebagai dasar.');
  if (!mi.audio) throw new Error('File musik tidak punya suara.');
  const D = vi.duration, vol = Math.max(0, Math.min(1, Number(volume)));
  ctx.step('Menambahkan musik ke video', `Musik diputar ulang bila lebih pendek dari video, volume ${Math.round(vol * 100)}%${fade ? ', mengecil pelan di 2 detik terakhir' : ''}. Gambar video tidak diubah.`, 0.03);
  const m = `[1:a]aresample=48000,aformat=channel_layouts=stereo,volume=${vol}${fade && D > 3 ? `,afade=t=out:st=${(D - 2).toFixed(3)}:d=2` : ''},atrim=0:${D.toFixed(3)}[m]`;
  const graph = vi.audio ? `${m};[0:a]aresample=48000,aformat=channel_layouts=stereo[v];[v][m]amix=inputs=2:duration=first:normalize=0[a]` : `${m};[m]anull[a]`;
  await ffmpegRun(['-i', video, '-stream_loop', '-1', '-i', music, '-filter_complex', graph, '-map', '0:v', '-map', '[a]', '-c:v', 'copy', ...AUDIO, '-t', D.toFixed(3), '-movflags', '+faststart', out],
    { duration: D, signal: ctx.signal, onProgress: p => ctx.progress(0.03 + 0.95 * p), onLine: ctx.line });
  return { durasi: D };
}
