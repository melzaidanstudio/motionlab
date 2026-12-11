// motionlab server: serves the app window and its API on http://127.0.0.1:8766.
// Started hidden by MotionLab.vbs. Pass --no-window to skip opening the Edge window.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { pipeline } from 'node:stream/promises';
import { PORT, VERSION, DIRS, EDGE } from './config.js';
import { log } from './log.js';
import { engineStatus, claudeStatus, portOpen, checkList, runCheck } from './engines/status.js';
import { listEpisodes, readEpisode, createEpisode, episodeDir, setStatus, uploadTarget, listMaterials, MAX_UPLOAD, ID_RE, trashEpisode, restoreEpisode } from './episodes.js';
import { enqueue, cancel, subscribe, listJobs } from './jobs.js';
import { renderEpisode, sceneStill, videoThumb, openInViewer, duration } from './engines/motlab.js';
import { refreshPath } from './engines/run.js';
import { transcribe, readTranscript, writeTranscript, applyEdits, toSrt } from './engines/whisper.js';
import { trim, removePauses, join, addMusic, probe, kecilkanUntukKirim } from './engines/ffmpeg.js';
import { materialPath, newMaterial } from './episodes.js';
import { readBrand, saveBrand, saveSecret, ROOT } from './config.js';
import { synthesize, hasKey, VOICES, GAYA } from './engines/suara.js';
import { runTeam, tesAsisten, mulaiLogin, kirimKodeLogin, statusLogin, keluarLogin } from './engines/claude.js';
import { aiConfig, aiSiap, KUNCI_RE, jenisKunci, rapikanBase, simpanAsisten, putusAsisten, DEFAULT_9ROUTER, MUSE_BASE, museModel, pilihMuseModel } from './asisten.js';
import { activeJob } from './jobs.js';
import { claudeExe } from './engines/status.js';
import { readChat, sendMessage, stopChat, resetChat, isBusy } from './chat.js';
import { buatNarasi, scriptText } from './narasi.js';
import { readTranscript as readTr } from './engines/whisper.js';
import { withGpu } from './engines/gpulock.js';
import { readSettings, saveSettings } from './config.js';
import { keadaan as gpuKeadaan, cekKunci as vastCekKunci, simpanGpuSetelan, matikanSemua as vastMatikan, jagaSewa, ujiSewa, VastError } from './engines/vast.js';
import { hasKeys as replizHasKeys, me as replizMe, accounts as replizAccounts, forgetAccounts as replizForget, upload, createSchedule, getSchedule, removeSchedule, removeFile, jadwalToIso, ReplizError } from './engines/repliz.js';

/** Hold the shared GPU lock for a job, telling the window while it waits for a parallel worker. */
const gpu = (ctx, siapa, fn) => withGpu(siapa, fn, {
  signal: ctx.signal,
  onWait: h => ctx.step('Menunggu giliran GPU', `Kartu grafis sedang dipakai (${h?.siapa || 'pekerjaan lain'}). Pekerjaan ini mulai otomatis setelahnya.`),
});

// ---------------------------------------------------------------- style references (gaya)
function listStyles() {
  let names = [];
  try { names = fs.readdirSync(DIRS.referensi, { withFileTypes: true }).filter(d => d.isDirectory()).map(d => d.name); } catch {}
  return names.map(nama => {
    const dir = path.join(DIRS.referensi, nama);
    let info = {};
    try { info = JSON.parse(fs.readFileSync(path.join(dir, 'info.json'), 'utf8')); } catch {}
    const contoh = (() => { try { return fs.readdirSync(path.join(dir, 'asli')).filter(f => /^contoh-\d+\.jpg$/.test(f)).sort(); } catch { return []; } })();
    return {
      nama, nomor: info.nomor || 999, judul: info.judul || nama, ringkas: info.ringkas || '', cocok_untuk: info.cocok_untuk || '',
      kategori: Array.isArray(info.kategori) ? info.kategori : [], sumber: info.sumber || '', contoh_ide: info.contoh_ide || '',
      siap: fs.existsSync(path.join(dir, 'gaya-motlab.md')),
      thumb: fs.existsSync(path.join(dir, 'thumb.jpg')) ? `/referensi/${encodeURIComponent(nama)}/thumb.jpg` : null,
      contoh: contoh.map(f => `/referensi/${encodeURIComponent(nama)}/asli/${f}`),
    };
  }).sort((a, b) => a.nomor - b.nomor);
}

// ---------------------------------------------------------------- change the voice of a finished video
const KECEPATAN = [0.8, 0.9, 1, 1.1, 1.15, 1.2, 1.3];   // speaking speed choices in Studio → Ganti suara
function queueRevoice(id, opts) {
  const dir = episodeDir(id);
  const ep = readEpisode(id);
  return enqueue({   // waits its turn in the 'produksi' lane if the team is busy
    jenis: 'ganti-suara', lane: 'produksi', episode: id,
    judul: `Ganti suara: ${ep.judul}`,
    run: async ctx => {
      const before = ep.status;
      setStatus(id, 'suara');
      try {
        ctx.step(opts.fromFile ? 'Menyiapkan rekaman suara Anda' : 'Membuat suara baru dari Speko', 'Suara lama diganti. Naskah dan gambar tidak berubah.', 0.1);
        const r = await gpu(ctx, `ganti suara ${id}`, () => buatNarasi(dir, opts, t => ctx.step(t, '', 0.25), ctx));
        ctx.step(`Suara baru siap (${r.durasi.toFixed(1)} detik). Menyesuaikan waktu adegan`, 'Sutradara menyamakan pergantian gambar dengan suara baru, lalu membuat MP4.', 0.4);
        setStatus(id, 'render');
        const prompt = [
          `Suara narasi video di folder ${dir.replace(/\\/g, '/')} baru saja diganti: audio/narasi.wav dan transcript.json sudah baru`,
          '(field "narasi" di transcript.json berisi waktu mulai/selesai setiap baris naskah; kata-katanya untuk caption).',
          'Tugas: sesuaikan waktu adegan dengan suara baru: perbarui peta waktu (misalnya scenes/waktu.js) serta MULAI/TOTAL setiap adegan,',
          'dan pastikan project.json memuat {"file":"audio/narasi.wav","start":0,"volume":1}. Jangan mengubah naskah, isi gambar, atau gaya.',
          'Kalau adegan sudah membaca waktu dari transcript.json saat berjalan, cukup render. Periksa 2-3 gambar diam, lalu render dengan',
          `node "${ROOT.replace(/\\/g, '/')}/app/cli/render.js" "${dir.replace(/\\/g, '/')}" (timeout Bash 600000).`,
          'Kerjakan lewat subagent sutradara-motlab. Jangan bertanya. Laporkan hasilnya dalam 2-3 kalimat bahasa Indonesia sehari-hari.',
        ].join(' ');
        const t = await runTeam(prompt, ctx);
        setStatus(id, before === 'diunggah' ? 'diunggah' : 'siap-upload');
        return `Suara sudah diganti (${r.voice}) dan MP4 dibuat ulang. ${t.laporan.slice(0, 400)}`;
      } catch (e) {
        setStatus(id, before, { catatan: `ganti suara gagal: ${e.message.split('\n')[0]}` });
        throw e;
      }
    },
  });
}

const NO_WINDOW = process.argv.includes('--no-window');
const URL_APP = `http://127.0.0.1:${PORT}/`;

const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
  '.webp': 'image/webp', '.gif': 'image/gif', '.ico': 'image/x-icon', '.woff2': 'font/woff2', '.mp4': 'video/mp4', '.webm': 'video/webm',
  '.mov': 'video/quicktime', '.wav': 'audio/wav', '.mp3': 'audio/mpeg', '.m4a': 'audio/mp4', '.ogg': 'audio/ogg', '.txt': 'text/plain; charset=utf-8',
};

function openWindow() {
  const edge = EDGE.find(p => fs.existsSync(p));
  const [cmd, args] = edge ? [edge, [`--app=${URL_APP}`, '--window-size=1320,900']] : ['cmd', ['/c', 'start', '', URL_APP]];
  spawn(cmd, args, { detached: true, stdio: 'ignore', windowsHide: !edge }).unref();
}

class HttpError extends Error { constructor(code, msg) { super(msg); this.code = code; } }
const need = (cond, code, msg) => { if (!cond) throw new HttpError(code, msg); };

async function readBody(req, limit = 1024 * 1024) {
  let size = 0; const chunks = [];
  for await (const c of req) { size += c.length; need(size <= limit, 413, 'Data terlalu besar.'); chunks.push(c); }
  const s = Buffer.concat(chunks).toString('utf8');
  try { return s ? JSON.parse(s) : {}; } catch { throw new HttpError(400, 'Data tidak bisa dibaca.'); }
}

// ---------------------------------------------------------------- jobs that touch episodes
function queueThumb(id) {
  const dir = episodeDir(id);
  return enqueue({
    jenis: 'gambar', judul: `Membuat gambar contoh: ${readEpisode(id).judul}`, episode: id,
    run: async ctx => {
      ctx.step('Menggambar adegan pertama di detik ke-2', 'Gambar ini dipakai sebagai gambar mini di daftar video.', 0.3);
      await sceneStill(dir, 2, path.join(dir, 'out', 'thumb.jpg'), ctx.signal);
      return 'Gambar contoh siap.';
    },
  });
}

function queueRender(id) {
  const ep = readEpisode(id), dir = episodeDir(id);
  const existing = listJobs().find(j => j.episode === id && j.jenis === 'render' && ['antri', 'jalan'].includes(j.status));
  if (existing) return existing;
  const before = ep.status;
  return enqueue({
    jenis: 'render', judul: `Membuat MP4: ${ep.judul}`, episode: id,
    run: async ctx => {
      setStatus(id, 'render');
      try {
        const mp4 = await gpu(ctx, `render ${id}`, () => renderEpisode(dir, ctx));
        ctx.step('Memeriksa file hasil', 'Memastikan MP4 utuh dan bisa diputar.', 0.96);
        const d = await duration(mp4);
        if (!d) throw new Error('File MP4 hasil tidak bisa dibaca.');
        ctx.step('Membuat gambar mini dari video', 'Untuk daftar video dan menu Hasil.', 0.98);
        await videoThumb(mp4, path.join(dir, 'out', 'thumb.jpg'));
        setStatus(id, 'siap-upload');
        return `Video selesai (${d.toFixed(1)} detik). Lihat di menu Hasil.`;
      } catch (e) {
        if (ctx.signal.aborted) setStatus(id, before === 'render' ? 'draf' : before);
        else setStatus(id, 'gagal', { alasan: e.message.split('\n')[0] });
        throw e;
      }
    },
  });
}

// ---------------------------------------------------------------- transcripts (whisper) and recording tools (ffmpeg)
const fmtDur = s => (s >= 60 ? `${Math.floor(s / 60)} menit ${Math.round(s % 60)} detik` : `${s.toFixed(1)} detik`);

function queueTranscript(id, rel, bahasa) {
  const dir = episodeDir(id), src = materialPath(id, rel);
  need(src, 400, 'Rekaman yang dipilih tidak ditemukan di bahan video ini.');
  need(['id', 'en', 'auto'].includes(bahasa), 400, 'Bahasa tidak dikenal.');
  return enqueue({
    jenis: 'transkrip', judul: `Membuat transkrip: ${path.basename(src)}`, episode: id,
    run: async ctx => {
      const t = await gpu(ctx, `transkrip ${id}`, () => transcribe(src, path.join(dir, 'out', '_whisper'), { bahasa }, ctx));
      if (!t.segments.length) throw Object.assign(new Error('Tidak ada ucapan yang terdengar di rekaman ini.'), { saran: 'Periksa apakah rekaman benar-benar berisi suara orang berbicara.' });
      writeTranscript(dir, { ...t, sumber: rel, dibuat: new Date().toISOString(), geser_total: 0 });
      const words = t.segments.reduce((n, s) => n + s.words.length, 0);
      return `Transkrip siap: ${t.segments.length} baris, ${words} kata. Periksa dan perbaiki tulisannya di halaman Transkrip.`;
    },
  });
}

/** Run an ffmpeg tool into a temporary name, then give it its final name, so an unfinished file never shows up. */
async function toolOutput(final, work) {
  const tmp = final.replace(/(\.[^.]+)$/, '.part$1');
  try { const r = await work(tmp); fs.renameSync(tmp, final); return r; }
  finally { fs.rmSync(tmp, { force: true }); }
}

function queueTool(id, body) {
  const dir = episodeDir(id);
  const alat = body.alat;
  if (alat === 'potong' || alat === 'jeda') {
    const src = materialPath(id, body.sumber); need(src, 400, 'Pilih rekaman dulu.');
    const isAudio = body.sumber.startsWith('audio/');
    const kind = isAudio ? 'audio' : 'footage', ext = isAudio ? '.m4a' : '.mp4';
    const out = newMaterial(id, kind, path.basename(src), alat === 'potong' ? 'potong' : 'tanpa-jeda', ext);
    return enqueue({
      jenis: alat, judul: `${alat === 'potong' ? 'Memotong' : 'Membuang jeda'}: ${path.basename(src)}`, episode: id,
      run: async ctx => {
        if (alat === 'potong') {
          const r = await toolOutput(out, tmp => trim(src, tmp, { mulai: body.mulai, selesai: body.selesai }, ctx));
          return `Selesai. Hasilnya "${path.basename(out)}" (${fmtDur(r.durasi)}) ada di Bahan video.`;
        }
        const opt = { minimal: Number(body.minimal) || 0.6, batas: Number(body.batas) || -35 };
        const r = await toolOutput(out, async tmp => {
          const x = await removePauses(src, tmp, opt, path.join(dir, 'out', '_alat'), ctx);
          if (!x.jumlah) fs.copyFileSync(src, tmp);   // nothing to remove: keep a copy so the result is predictable
          return x;
        });
        if (!r.jumlah) { fs.rmSync(out, { force: true }); return 'Tidak ada jeda panjang yang ditemukan. Rekaman sudah rapat, tidak ada file baru.'; }
        return `Selesai. ${r.jumlah} jeda dibuang (${fmtDur(r.dibuang)} lebih pendek). Hasilnya "${path.basename(out)}" ada di Bahan video.`;
      },
    });
  }
  if (alat === 'gabung') {
    const list = (Array.isArray(body.sumber) ? body.sumber : []).map(r => materialPath(id, r));
    need(list.length >= 2 && list.every(Boolean), 400, 'Pilih minimal dua rekaman video.');
    const out = newMaterial(id, 'footage', path.basename(list[0]), 'gabungan', '.mp4');
    return enqueue({
      jenis: 'gabung', judul: `Menggabungkan ${list.length} rekaman`, episode: id,
      run: async ctx => { const r = await toolOutput(out, tmp => join(list, tmp, ctx)); return `Selesai. Hasilnya "${path.basename(out)}" (${fmtDur(r.durasi)}) ada di Bahan video.`; },
    });
  }
  if (alat === 'musik') {
    const video = materialPath(id, body.video), musik = materialPath(id, body.musik);
    need(video && body.video.startsWith('footage/'), 400, 'Pilih video dulu.');
    need(musik, 400, 'Pilih musik dulu.');
    const out = newMaterial(id, 'footage', path.basename(video), 'musik', '.mp4');
    return enqueue({
      jenis: 'musik', judul: `Menambah musik: ${path.basename(video)}`, episode: id,
      run: async ctx => { await toolOutput(out, tmp => addMusic(video, musik, tmp, { volume: Number(body.volume ?? 20) / 100, fade: body.fade !== false }, ctx)); return `Selesai. Hasilnya "${path.basename(out)}" ada di Bahan video.`; },
    });
  }
  throw new HttpError(400, 'Alat tidak dikenal.');
}

// ---------------------------------------------------------------- production by the agent team
const TES_SUARA = path.join(DIRS.data, 'tes-suara.wav');

// ---------------------------------------------------------------- parallel production: several videos at once
const sub = (ctx, label) => ({
  signal: ctx.signal, setEpisode: ctx.setEpisode, progress: () => {},
  step: (t, d) => ctx.step(`${label}: ${t}`, d), line: l => ctx.line(`[${label}] ${l}`),
});

async function runParallel(pesananRel, pesanan, workers, ctx) {
  const N = pesanan.jumlah, W = Math.min(workers, N);
  const stamp = path.basename(pesananRel, '.json');
  const runDir = path.join(DIRS.data, 'run_paralel', stamp);
  fs.mkdirSync(runDir, { recursive: true });
  const rel = f => `data/run_paralel/${stamp}/${f}`;

  ctx.step(`Membagi ${N} topik untuk ${W} worker`, 'Supaya video yang dibuat bersamaan tidak kembar topiknya. Sekitar 2–5 menit.', 0.02);
  await runTeam(`/persiapan-paralel pesanan=${pesananRel} rencana=${rel('rencana.json')} jumlah=${N}`, sub(ctx, 'Persiapan'), { model: 'sonnet' });
  let rencana;
  try { rencana = JSON.parse(fs.readFileSync(path.join(runDir, 'rencana.json'), 'utf8')); } catch { throw new Error('Pembagian topik gagal dibuat.'); }
  const topik = (rencana.topik || []).slice(0, N);
  need(topik.length, 500, 'Tim tidak menghasilkan daftar topik.');
  topik.forEach((t, i) => fs.writeFileSync(path.join(runDir, `slot-${i + 1}.json`), JSON.stringify({
    nomor: i + 1, pesanan: pesananRel, gaya: t.gaya || '', topik: t,
    mode: pesanan.mode === 'teliti' ? 'teliti' : (t.mode === 'teliti' ? 'teliti' : 'cepat'),
    topik_lain: topik.filter((_, k) => k !== i).map(x => x.judul), episode: '',
  }, null, 2)));
  ctx.step(`${topik.length} topik siap. ${W} video dikerjakan bersamaan`, topik.map((t, i) => `${i + 1}. ${t.judul}`).join(' · '), 0.08);

  let next = 0, done = 0;
  const hasil = [];
  const worker = async () => {
    while (next < topik.length) {
      const i = next++;
      try { const r = await runTeam(`/produksi-satu slot=${rel(`slot-${i + 1}.json`)}`, sub(ctx, `Video ${i + 1}`)); hasil[i] = { ok: true, baris: r.laporan.split('\n').filter(Boolean).pop() || '' }; }
      catch (e) { if (ctx.signal.aborted) throw e; hasil[i] = { ok: false, baris: e.message.split('\n')[0] }; }
      done++;
      ctx.progress(0.08 + 0.9 * done / topik.length);
      ctx.step(`${done} dari ${topik.length} video selesai dikerjakan`, '');
    }
  };
  await Promise.all(Array.from({ length: W }, worker));

  // run notes (workers do not write them, so they never collide)
  const rows = topik.map((t, i) => {
    let ep = '', st = {};
    try { ep = JSON.parse(fs.readFileSync(path.join(runDir, `slot-${i + 1}.json`), 'utf8')).episode || ''; } catch {}
    try { st = JSON.parse(fs.readFileSync(path.join(ROOT, ep, 'status.json'), 'utf8')); } catch {}
    return { judul: st.judul || t.judul, status: st.status || (hasil[i]?.ok ? '?' : 'gagal'), ep, alasan: st.alasan || (!hasil[i]?.ok ? hasil[i]?.baris : '') };
  });
  const when = new Date().toLocaleString('sv-SE', { timeZone: 'Asia/Jakarta' }).slice(0, 16);
  fs.appendFileSync(path.join(DIRS.data, 'log_produksi.md'),
    `\n## ${when} produksi paralel (${W} worker) ${pesananRel}\n| Episode | Judul | Status | Masalah |\n|---|---|---|---|\n` +
    rows.map(r => `| ${path.basename(r.ep) || '-'} | ${r.judul} | ${r.status} | ${r.alasan || ''} |`).join('\n') + '\n');
  const siap = rows.filter(r => r.status === 'siap-upload').length;
  return `${siap} dari ${rows.length} video siap diunggah. ${rows.filter(r => r.status !== 'siap-upload').map(r => `"${r.judul}": ${r.status}${r.alasan ? ` (${r.alasan})` : ''}`).join('; ')}`;
}

// Orders never get refused while the team is busy: the 'produksi' lane runs them one after another.
function queueProduction(kind, pesananRel, label = '', { pesanan = null, workers = 1 } = {}) {
  need(claudeExe(), 400, 'Claude Code belum terpasang. Lihat menu Pengaturan.');
  need(aiSiap(), 400, 'Asisten MotionLab belum disambungkan. Buka Pengaturan → Asisten AI.');
  const prompt = kind === 'lanjutkan' ? '/lanjutkan' : `/produksi pesanan=${pesananRel}`;
  const paralel = kind !== 'lanjutkan' && pesanan && pesanan.jumlah > 1 && workers > 1;
  return enqueue({
    jenis: 'produksi', lane: 'produksi',
    judul: kind === 'lanjutkan' ? 'Melanjutkan video yang terputus' : `Produksi ${label || 'video oleh tim'}${paralel ? ` · ${Math.min(workers, pesanan.jumlah)} bersamaan` : ''}`,
    run: async ctx => {
      const t0 = Date.now();
      if (paralel) {
        const ringkas = await runParallel(pesananRel, pesanan, workers, ctx);
        return `Tim selesai dalam ${Math.max(1, Math.round((Date.now() - t0) / 60000))} menit. ${ringkas}`;
      }
      const r = await runTeam(prompt, ctx);
      const ringkas = r.laporan.split('\n').map(s => s.trim()).filter(Boolean).slice(0, 6).join(' ');
      return { pesan: `Tim selesai dalam ${Math.max(1, Math.round(r.menit))} menit. ${ringkas.slice(0, 600)}`, laporan: r.laporan };
    },
  });
}

// ---------------------------------------------------------------- Repliz: send a finished video to social media
const replizFile = dir => path.join(dir, 'posting', 'repliz.json');
const readRepliz = dir => { try { return JSON.parse(fs.readFileSync(replizFile(dir), 'utf8')); } catch { return null; } };
const writeRepliz = (dir, v) => { fs.mkdirSync(path.join(dir, 'posting'), { recursive: true }); fs.writeFileSync(replizFile(dir), JSON.stringify(v, null, 2)); };
const replizErr = e => { if (e instanceof ReplizError) throw new HttpError(e.status && e.status < 500 ? 400 : 502, e.message); throw e; };

function latestMp4(dir) {
  let best = null;
  try {
    for (const f of fs.readdirSync(path.join(dir, 'out'))) {
      if (!/\.mp4$/i.test(f)) continue;
      const st = fs.statSync(path.join(dir, 'out', f));
      if (!best || st.mtimeMs > best.t) best = { file: path.join(dir, 'out', f), t: st.mtimeMs };
    }
  } catch {}
  return best?.file || null;
}

function queueRepliz(id, akunList, waktu, ai) {
  const dir = episodeDir(id);
  const ep = readEpisode(id);
  return enqueue({
    jenis: 'repliz', lane: 'unggah', episode: id,
    judul: `Kirim ke media sosial: ${ep.judul}`,
    run: async ctx => {
      const video = latestMp4(dir);
      if (!video) throw new Error('Videonya belum ada. Buat videonya dulu.');
      const meta = (() => { try { return JSON.parse(fs.readFileSync(path.join(dir, 'posting', 'meta.json'), 'utf8')); } catch { return {}; } })();
      const prev = readRepliz(dir) || {};
      let videoUrl = prev.video?.url, coverUrl = prev.cover?.url;
      try {
        // upload once per rendered file; a newer render is uploaded again
        const vStat = fs.statSync(video);
        if (!videoUrl || prev.video?.nama !== path.basename(video) || prev.video?.waktu !== vStat.mtimeMs) {
          ctx.step('Mengecilkan ukuran video untuk dikirim', 'Gambarnya tetap tajam di HP; filenya jauh lebih kecil. Video asli tidak berubah.', 0.03);
          const kirim = await kecilkanUntukKirim(video, path.join(dir, 'out', '_kirim'), { signal: ctx.signal });
          ctx.step('Mengirim video ke Repliz', 'Biasanya 1–3 menit, tergantung kecepatan internet.', 0.1);
          const up = await upload(kirim.file, 'video/mp4', { signal: ctx.signal, onProgress: p => ctx.progress?.(0.1 + p * 0.6) });
          // older uploads may still be used by pending schedules: keep them listed so the cleanup removes them later
          prev.lama = [...(prev.lama || []), prev.video, prev.cover].filter(f => f?.id);
          delete prev.cover;
          videoUrl = up.url; prev.video ={ url: up.url, id: up.id, nama: path.basename(video), waktu: vStat.mtimeMs };
          coverUrl = null;
        }
        const cover = path.join(dir, 'posting', 'cover.jpg');
        if (!coverUrl && fs.existsSync(cover)) {
          ctx.step('Mengirim sampul ke Repliz', '', 0.75);
          const up = await upload(cover, 'image/jpeg', { signal: ctx.signal });
          coverUrl = up.url; prev.cover = { url: up.url, id: up.id };
        }
      } catch (e) { writeRepliz(dir, prev); throw e; }
      ctx.step('Menjadwalkan unggahan', '', 0.85);
      const kiriman = prev.kiriman || [];
      const gagal = [];
      for (const akun of akunList) {
        try {
          const r = await createSchedule({ akun, judul: meta.judul || ep.judul, caption: meta.caption || '', hashtag: meta.hashtag || [], videoUrl, coverUrl, waktu, ai }, ctx.signal);
          kiriman.push({ akunId: akun.id, nama: akun.nama, platform: akun.platform, jadwalId: r?.scheduleId || r?._id || r?.id || null, waktu, status: 'pending', pesan: '', dibuat: new Date().toISOString() });
        } catch (e) {
          if (ctx.signal.aborted) throw e;
          gagal.push(`${akun.platform} (${e.message})`);
        }
      }
      prev.kiriman = kiriman;
      writeRepliz(dir, prev);
      const ok = akunList.length - gagal.length;
      if (!ok) throw new Error(`Belum terjadwal. ${gagal.join('; ')}`);
      const kapan = new Date(waktu).toLocaleString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Jakarta' });
      return `Terjadwal di ${ok} akun untuk ${kapan} WIB.${gagal.length ? ` Belum berhasil: ${gagal.join('; ')}.` : ''}`;
    },
  });
}

/** Ask Repliz how pending schedules went; when every one went out, the card moves to "Sudah diunggah". */
let replizPolling = false;
async function pollRepliz(onlyId = null) {
  if (replizPolling || !replizHasKeys()) return;
  replizPolling = true;
  try {
    for (const ep of listEpisodes()) {
      if (onlyId && ep.id !== onlyId) continue;
      const dir = episodeDir(ep.id);
      const r = dir && readRepliz(dir);
      if (!r?.kiriman?.some(k => k.status === 'pending' && k.jadwalId)) continue;
      let changed = false;
      for (const k of r.kiriman) {
        if (k.status !== 'pending' || !k.jadwalId || Date.parse(k.waktu) > Date.now() + 60000) continue;
        try {
          const s = await getSchedule(k.jadwalId);
          const st = String(s?.status || '').toLowerCase();
          if (st && st !== 'pending' && st !== 'process' && st !== 'processing') {
            k.status = st === 'success' ? 'success' : 'error';
            k.pesan = k.status === 'error' ? String(s?.errorMessage || s?.message || '').slice(0, 200) : '';
            changed = true;
          }
        } catch (e) { if (e.status === 404) { k.status = 'dihapus'; changed = true; } }
      }
      if (changed) {
        writeRepliz(dir, r);
        const aktif = r.kiriman.filter(k => k.status !== 'dihapus');
        if (aktif.length && aktif.every(k => k.status === 'success') && ep.status === 'siap-upload') setStatus(ep.id, 'diunggah');
        broadcastEpisodes?.();
      }
    }
  } finally { replizPolling = false; }
}
let broadcastEpisodes = null;
setInterval(() => pollRepliz().catch(e => log('Repliz poll', e.message)), 5 * 60000).unref();

/**
 * Uploaded files are only needed until the post went out. When a video has no schedule waiting any more
 * (and at least one post succeeded), its files are removed from Repliz Storage to free space.
 * Sending the same video again later simply uploads it again. Returns true when `r` changed.
 */
async function tidyRepliz(id, r) {
  // owner's switch (settings.json "replizBersihJeda": true): nothing is deleted while it is on
  if (readSettings().replizBersihJeda) return false;
  const kiriman = r.kiriman || [];
  if (!kiriman.some(k => k.status === 'success') || kiriman.some(k => k.status === 'pending')) return false;
  // a send job for this video may be reusing the uploaded file right now
  if (listJobs().some(j => j.jenis === 'repliz' && j.episode === id && ['antri', 'jalan'].includes(j.status))) return false;
  const slots = [['video', r.video], ['cover', r.cover], ...(r.lama || []).map(f => ['lama', f])].filter(([, f]) => f?.id);
  if (!slots.length) return false;
  const sisa = [];
  let changed = false;
  for (const [slot, f] of slots) {
    try { await removeFile(f.id); }
    catch (e) { if (e.status !== 404) { log('Repliz: file belum bisa dihapus', e.message); if (slot === 'lama') sisa.push(f); continue; } }
    r.terhapus = [...(r.terhapus || []), { id: f.id, nama: f.nama, dihapus: new Date().toISOString() }];
    if (slot !== 'lama') delete r[slot];
    changed = true;
  }
  if (r.lama) { if (sisa.length) r.lama = sisa; else delete r.lama; }
  return changed;
}

/** Every 2 days: remove files of videos that went out and have no schedule left. */
const BERSIH_SETIAP = 2 * 24 * 3600000;
async function bersihkanRepliz({ paksa = false } = {}) {
  if (replizPolling || !replizHasKeys() || readSettings().replizBersihJeda) return;
  const terakhir = Date.parse(readSettings().replizBersih || '') || 0;
  if (!paksa && Date.now() - terakhir < BERSIH_SETIAP) return;
  replizPolling = true;
  let jumlah = 0;
  try {
    for (const ep of listEpisodes()) {
      const dir = episodeDir(ep.id);
      const r = dir && readRepliz(dir);
      if (!r) continue;
      try { if (await tidyRepliz(ep.id, r)) { writeRepliz(dir, r); jumlah++; } } catch (e) { log('Repliz bersih', e.message); }
    }
    saveSettings({ replizBersih: new Date().toISOString() });
    log(`Repliz: pembersihan selesai, file dari ${jumlah} video yang sudah tayang dihapus dari penyimpanan Repliz.`);
  } finally { replizPolling = false; }
}
setInterval(() => bersihkanRepliz().catch(e => log('Repliz bersih', e.message)), 3600000).unref();
setTimeout(() => bersihkanRepliz().catch(() => {}), 120000).unref();
setTimeout(() => pollRepliz().catch(() => {}), 30000).unref();
// sewa GPU Vast.ai: tagihan berjalan sampai mesin dihancurkan, jadi diperiksa setiap menit (dan saat server menyala)
setInterval(() => jagaSewa().catch(e => log('Vast jaga', e.message)), 60000).unref();
setTimeout(() => jagaSewa().catch(e => log('Vast jaga', e.message)), 5000).unref();
const vastErr = e => { if (e instanceof VastError) throw new HttpError(400, e.message); throw e; };

// ---------------------------------------------------------------- API
const routes = [
  // the app's own AI ("Asisten MotionLab"): its key lives in data/rahasia.json, never shown back
  ['GET', /^\/api\/asisten$/, async () => {
    const c = aiConfig();
    const out = { mode: c.mode, siap: aiSiap(c), base: c.base, adaKunci: Boolean(c.key), jenis: c.mode === 'kunci' ? jenisKunci(c.key) : '', bawaan9router: DEFAULT_9ROUTER };
    if (c.mode === 'muse') out.museModel = museModel();
    if (c.mode === 'login') out.login = await statusLogin();
    return out;
  }],
  // save a connection: tested first, stored only when it answers
  ['POST', /^\/api\/asisten\/simpan$/, async req => {
    const b = await readBody(req);
    const mode = String(b.mode || '');
    need(['kunci', '9router', 'server', 'muse'].includes(mode), 400, 'Cara menyambung tidak dikenal.');
    const old = aiConfig();
    const key = String(b.key || '').trim();
    let c;
    if (mode === 'kunci') {
      need(KUNCI_RE.test(key) || (!key && old.mode === 'kunci' && old.key), 400, 'Kunci ini tidak dikenali. Kunci langganan diawali "sk-ant-oat", kunci API diawali "sk-ant-api".');
      c = { mode, base: '', key: key || old.key };
    } else if (mode === 'muse') {
      need(key || (old.mode === 'muse' && old.key), 400, 'Isi kunci Model API dari dev.meta.ai.');
      c = { mode, base: MUSE_BASE, key: key || old.key };
    } else {
      const base = rapikanBase(b.base || (mode === '9router' ? DEFAULT_9ROUTER : ''));
      need(base, 400, 'Alamat server belum benar. Contoh: http://localhost:20128');
      need(mode === '9router' || key || (old.mode === mode && old.key), 400, 'Isi secret key dari server itu.');
      c = { mode, base, key: key || (old.mode === mode ? old.key : '') };
    }
    need(/^[\x21-\x7e]{0,500}$/.test(c.key), 400, 'Secret key berisi huruf yang tidak dikenal. Salin lagi.');
    if (c.mode !== 'kunci') {   // a quick knock first: a server that is not there answers in seconds, not after Claude's 2-minute retries
      try { await fetch(c.base + '/v1/models', { headers: c.key ? { Authorization: `Bearer ${c.key}`, 'x-api-key': c.key } : {}, signal: AbortSignal.timeout(6000) }); }
      catch { throw new HttpError(400, mode === '9router' ? `9router tidak ditemukan di ${c.base}. Pastikan 9router sudah dinyalakan, lalu coba lagi.` : mode === 'muse' ? 'Server Muse AI (api.meta.ai) tidak bisa dihubungi. Periksa internet Anda, lalu coba lagi.' : `Server ${c.base} tidak bisa dihubungi. Periksa alamatnya dan internet Anda.`); }
    }
    if (mode === 'muse') {   // ask Meta which models this key may use, and pick per tier from those
      let r = null, j = null;
      try { r = await fetch(MUSE_BASE + '/v1/models', { headers: { Authorization: `Bearer ${c.key}` }, signal: AbortSignal.timeout(10000) }); j = await r.json().catch(() => null); } catch {}
      need(!r || ![401, 403].includes(r.status), 400, 'Kunci Muse AI ditolak. Salin lagi dari dev.meta.ai dengan lengkap, atau buat yang baru.');
      const ids = (j?.data || j?.models || []).map(m => m?.id || m?.name).filter(Boolean);
      log(`Muse AI: model untuk kunci ini: ${ids.join(', ') || '(daftar kosong)'}`);
      if (ids.length) {
        c.museModel = pilihMuseModel(ids);
        need(c.museModel, 400, `Kunci ini belum bisa memakai Muse Wonder, Spark, atau Ember. Model yang terbuka: ${ids.slice(0, 8).join(', ')}.`);
      }
    }
    const t = await tesAsisten(c);
    need(t.ok, 400, t.pesan + (t.teknis ? ` (${t.teknis})` : ''));
    simpanAsisten({ mode, base: c.base, key: c.key, museModel: c.museModel });
    log(`Asisten disambungkan (${mode}).`);
    return { siap: true, pesan: t.pesan };
  }],
  ['POST', /^\/api\/asisten\/login$/, async () => {
    simpanAsisten({ mode: 'login' });
    const st = await statusLogin();
    if (st.masuk) return { masuk: true, ...st };
    try { return { masuk: false, ...(await mulaiLogin()) }; } catch (e) { throw new HttpError(400, e.message); }
  }],
  ['POST', /^\/api\/asisten\/login\/kode$/, async req => {
    const { kode } = await readBody(req);
    need(/^[\w#.~-]{6,600}$/.test(String(kode || '').trim()), 400, 'Kode belum lengkap. Salin lagi dari halaman masuk.');
    try { kirimKodeLogin(kode); } catch (e) { throw new HttpError(400, e.message); }
    return { ok: true };
  }],
  ['POST', /^\/api\/asisten\/keluar$/, async () => { await keluarLogin(); return { ok: true }; }],
  ['POST', /^\/api\/asisten\/putus$/, async () => { putusAsisten(); log('Sambungan Asisten diputus.'); return { ok: true }; }],
  ['POST', /^\/api\/asisten\/tes$/, async () => tesAsisten()],
  ['GET', /^\/api\/repliz$/, async () => {
    const pilihan = readSettings().repliz || { akun: [], ai: true };
    if (!replizHasKeys()) return { terhubung: false, akun: [], pilihan };
    try {
      const [who, akun] = await Promise.all([replizMe(), replizAccounts()]);
      return { terhubung: true, paket: who?.plan || '', nama: who?.name || '', bisaJadwal: ['premium', 'gold'].includes(String(who?.plan || '').toLowerCase()), akun, pilihan };
    } catch (e) {
      if (e instanceof ReplizError) return { terhubung: true, galat: e.message, akun: [], pilihan };
      throw e;
    }
  }],
  ['POST', /^\/api\/repliz\/kunci$/, async req => {
    const b = await readBody(req);
    const access = String(b.access || '').trim(), secret = String(b.secret || '').trim();
    if (!access && !secret) {
      saveSecret('REPLIZ_ACCESS_KEY', ''); saveSecret('REPLIZ_SECRET_KEY', ''); replizForget();
      log('Kunci Repliz dihapus.');
      return { terhubung: false };
    }
    need(access && secret, 400, 'Isi keduanya: Access Key dan Secret Key.');
    need(/^[\x21-\x7e]{6,300}$/.test(access) && /^[\x21-\x7e]{6,300}$/.test(secret), 400, 'Kunci berisi huruf yang tidak dikenal. Salin lagi dari Repliz.');
    let who;
    try { who = await replizMe({ access, secret }); } catch (e) { replizErr(e); }
    saveSecret('REPLIZ_ACCESS_KEY', access); saveSecret('REPLIZ_SECRET_KEY', secret); replizForget();
    log('Kunci Repliz disimpan.');
    return { terhubung: true, paket: who?.plan || '', nama: who?.name || '' };
  }],
  ['POST', /^\/api\/repliz\/pilihan$/, async req => {
    const b = await readBody(req);
    const akun = Array.isArray(b.akun) ? b.akun.map(String).filter(s => /^[\w-]{1,64}$/.test(s)).slice(0, 30) : [];
    return { pilihan: saveSettings({ repliz: { akun, ai: b.ai !== false } }).repliz };
  }],
  ['GET', /^\/api\/episode\/([^/]+)\/repliz$/, async (req, url, id) => {
    const dir = episodeDir(id); need(dir, 404, 'Video tidak ditemukan.');
    if (url.searchParams.get('cek') === '1') await pollRepliz(id).catch(() => {});
    const r = readRepliz(dir) || {};
    const meta = (() => { try { return JSON.parse(fs.readFileSync(path.join(dir, 'posting', 'meta.json'), 'utf8')); } catch { return {}; } })();
    return { kiriman: r.kiriman || [], jadwalTim: jadwalToIso(meta.jadwal), jadwalTeks: meta.jadwal || '' };
  }],
  ['POST', /^\/api\/episode\/([^/]+)\/repliz$/, async (req, url, id) => {
    const dir = episodeDir(id); need(dir, 404, 'Video tidak ditemukan.');
    need(replizHasKeys(), 400, 'Repliz belum dihubungkan. Isi kuncinya di Pengaturan.');
    need(latestMp4(dir), 400, 'Videonya belum ada. Buat videonya dulu.');
    const b = await readBody(req);
    let semua; try { semua = await replizAccounts(); } catch (e) { replizErr(e); }
    const ids = new Set(Array.isArray(b.akun) ? b.akun.map(String) : []);
    const akunList = semua.filter(a => ids.has(a.id) && a.terhubung && a.bisaVideo);
    need(akunList.length, 400, 'Pilih minimal satu akun tujuan.');
    let waktu;
    if (b.waktu === 'sekarang') waktu = new Date(Date.now() + 2 * 60000).toISOString();
    else {
      waktu = b.waktu === 'jadwal-tim' ? (() => { try { return jadwalToIso(JSON.parse(fs.readFileSync(path.join(dir, 'posting', 'meta.json'), 'utf8')).jadwal); } catch { return null; } })() : String(b.waktu || '');
      need(waktu && Number.isFinite(Date.parse(waktu)), 400, 'Waktu unggah belum benar.');
      if (Date.parse(waktu) < Date.now() + 60000) waktu = new Date(Date.now() + 2 * 60000).toISOString();
    }
    saveSettings({ repliz: { akun: akunList.map(a => a.id), ai: b.ai !== false } });
    return { tugas: queueRepliz(id, akunList, waktu, b.ai !== false) };
  }],
  ['DELETE', /^\/api\/episode\/([^/]+)\/repliz\/([\w-]{1,64})$/, async (req, url, id, jadwalId) => {
    const dir = episodeDir(id); need(dir, 404, 'Video tidak ditemukan.');
    const r = readRepliz(dir) || { kiriman: [] };
    const k = (r.kiriman || []).find(x => x.jadwalId === jadwalId); need(k, 404, 'Jadwal ini tidak ditemukan.');
    need(k.status === 'pending', 400, 'Video ini sudah terunggah, jadi tidak bisa dibatalkan dari sini.');
    try { await removeSchedule(jadwalId); } catch (e) { if (e.status !== 404) replizErr(e); }
    k.status = 'dihapus'; writeRepliz(dir, r);
    return { kiriman: r.kiriman };
  }],
  // Kartu grafis sewaan (Vast.ai). Kuncinya di data/rahasia.json (VAST_API_KEY), tidak pernah dikirim balik.
  ['GET', /^\/api\/gpu$/, async (req, url) => gpuKeadaan({ cekSaldo: url.searchParams.get('saldo') === '1' })],
  ['POST', /^\/api\/gpu\/kunci$/, async req => {
    const kunci = String((await readBody(req)).kunci || '').trim();
    if (!kunci) {
      await vastMatikan('kunci dihapus').catch(() => {});
      saveSecret('VAST_API_KEY', ''); simpanGpuSetelan({ pakai: false });
      log('Kunci Vast.ai dihapus.');
      return gpuKeadaan();
    }
    need(/^[\x21-\x7e]{20,300}$/.test(kunci), 400, 'Kunci API Vast.ai belum benar. Salin lagi dari halaman Keys di console.vast.ai.');
    let r; try { r = await vastCekKunci(kunci); } catch (e) { vastErr(e); }
    saveSecret('VAST_API_KEY', kunci);
    log('Kunci Vast.ai disimpan.');
    return { ...(await gpuKeadaan()), saldo: r.saldo };
  }],
  ['POST', /^\/api\/gpu\/setelan$/, async req => {
    const b = await readBody(req);
    return { setelan: simpanGpuSetelan({ pakai: b.pakai, maksHarga: b.maksHarga, diamMenit: b.diamMenit, maksJam: b.maksJam }) };
  }],
  ['POST', /^\/api\/gpu\/matikan$/, async () => { let n; try { n = await vastMatikan('tombol Matikan sekarang'); } catch (e) { vastErr(e); } return { dimatikan: n }; }],
  ['POST', /^\/api\/gpu\/uji$/, async () => ({
    tugas: enqueue({
      jenis: 'uji-gpu', judul: 'Menguji kartu grafis sewaan',
      run: async ctx => {
        const r = await ujiSewa(ctx);
        return `Kartu grafis sewaan siap: ${r.gpu} (${Number(r.harga || 0).toFixed(2)} USD per jam). Mesin dihancurkan otomatis setelah menganggur.`;
      },
    }),
  })],
  ['GET', /^\/api\/brand$/, () => ({ brand: readBrand() })],
  ['POST', /^\/api\/brand$/, async req => {
    const b = await readBody(req);
    need(b && typeof b === 'object' && !Array.isArray(b), 400, 'Data brand tidak valid.');
    return { brand: saveBrand(b) };
  }],
  ['GET', /^\/api\/suara$/, () => ({ adaKunci: hasKey(), voices: VOICES.map(({ id, nama, jenis, ket, gaya }) => ({ id, nama, jenis, ket, gaya })), gaya: Object.keys(GAYA), pilihan: readBrand().suara })],
  ['POST', /^\/api\/suara\/kunci$/, async req => {
    const { kunci } = await readBody(req);
    need(kunci === '' || /^sk_[A-Za-z0-9_-]{10,200}$/.test(String(kunci || '').trim()), 400, 'Kunci Speko biasanya diawali "sk_". Periksa lagi yang Anda tempel.');
    saveSecret('SPEKO_API_KEY', kunci);
    log(kunci ? 'Kunci Speko disimpan.' : 'Kunci Speko dihapus.');
    return { adaKunci: hasKey() };
  }],
  ['POST', /^\/api\/suara\/tes$/, async req => {
    const { teks, voice, gaya } = await readBody(req);
    need(hasKey(), 400, 'Kunci API Speko belum diisi.');
    const text = String(teks || 'Halo! Ini contoh suara narasi motionlab. Gimana, sudah pas belum?').slice(0, 400);
    return {
      tugas: enqueue({
        jenis: 'tes-suara', judul: 'Membuat contoh suara',
        run: async ctx => {
          ctx.step('Meminta suara ke Speko', `Suara ${VOICES.find(v => v.id === voice)?.nama || 'pilihan'}, gaya ${gaya || 'ceria'}. Biayanya kurang dari Rp10.`, 0.2);
          await synthesize(text, TES_SUARA, { voiceId: voice, gaya }, t => ctx.step(t, '', 0.5));
          return 'Contoh suara siap. Tekan putar di Pengaturan untuk mendengarkan.';
        },
      }),
    };
  }],
  ['GET', /^\/api\/suara\/tes\.wav$/, () => ({ __file: TES_SUARA })],
  ['POST', /^\/api\/produksi$/, async req => {
    const b = await readBody(req);
    need(aiSiap(), 400, 'Asisten MotionLab belum disambungkan. Buka Pengaturan → Asisten AI.');   // before any order file is written
    const jumlah = Math.max(1, Math.min(10, Math.round(Number(b.jumlah) || 1)));
    const tema = String(b.tema || '').trim().slice(0, 2000);
    const topik = tema.includes(';') ? tema.split(';').map(s => s.trim()).filter(Boolean) : [];
    const pesanan = {
      jumlah: topik.length || jumlah, tema: topik.length ? '' : tema, topik_persis: topik,
      catatan: String(b.catatan || '').trim().slice(0, 2000), dibuat: new Date().toISOString(),
      gaya: (() => { const g = String(b.gaya || '').trim(); if (!g || g === 'otomatis') return 'otomatis'; need(ID_RE.test(g) && fs.existsSync(path.join(DIRS.referensi, g, 'gaya-motlab.md')), 400, 'Gaya yang dipilih belum siap.'); return g; })(),
      suara: hasKey() ? 'speko' : 'tanpa suara (kunci Speko belum diisi)',
      mode: b.mode === 'teliti' ? 'teliti' : 'cepat',
    };
    const dir = path.join(DIRS.data, 'pesanan'); fs.mkdirSync(dir, { recursive: true });
    // one file per order, never overwritten (two orders in the same second must not collide)
    let stamp = pesanan.dibuat.replace(/[-:]/g, '').replace('T', '_').replace('.', '_').slice(0, 19), n = 2;
    while (fs.existsSync(path.join(dir, `${stamp}.json`))) stamp = `${stamp.replace(/-\d+$/, '')}-${n++}`;
    fs.writeFileSync(path.join(dir, `${stamp}.json`), JSON.stringify(pesanan, null, 2), { flag: 'wx' });
    const gayaJudul = pesanan.gaya !== 'otomatis' ? (listStyles().find(g => g.nama === pesanan.gaya)?.judul.split(':')[0] || pesanan.gaya) : '';
    const what = topik.length ? topik.join('; ') : tema || 'topik bebas';
    const label = `${pesanan.jumlah} video: ${what.length > 60 ? what.slice(0, 59) + '…' : what}${gayaJudul ? ` (${gayaJudul})` : ''} · mode ${pesanan.mode}`;
    const workers = Math.max(1, Math.min(3, Math.round(Number(b.worker) || 2)));
    pesanan.worker = workers;
    fs.writeFileSync(path.join(dir, `${stamp}.json`), JSON.stringify(pesanan, null, 2));
    const tugas = queueProduction('produksi', `data/pesanan/${stamp}.json`, label, { pesanan, workers });
    const antrian = listJobs().filter(j => j.lane === 'produksi' && ['antri', 'jalan'].includes(j.status)).length;
    return { tugas, pesanan, antrian };
  }],
  ['POST', /^\/api\/produksi\/lanjutkan$/, () => ({ tugas: queueProduction('lanjutkan') })],

  ['GET', /^\/api\/ping$/, () => ({ app: 'motionlab', versi: VERSION, pid: process.pid })],
  ['GET', /^\/api\/info$/, () => ({ versi: VERSION, folder: path.dirname(DIRS.web), port: PORT })],
  ['GET', /^\/api\/status$/, async () => ({ mesin: await engineStatus(), waktu: new Date().toISOString() })],
  ['GET', /^\/api\/status\/claude$/, () => claudeStatus()],
  ['GET', /^\/api\/status\/daftar$/, () => ({ cek: checkList() })],
  ['GET', /^\/api\/status\/cek$/, async (req, url) => (await runCheck(url.searchParams.get('id'))) || { error: 'Pemeriksaan tidak dikenal' }],

  ['GET', /^\/api\/episode$/, () => ({ episode: listEpisodes() })],
  ['POST', /^\/api\/episode$/, async req => {
    const { judul } = await readBody(req);
    let ep;
    try { ep = createEpisode(judul); } catch (e) { throw new HttpError(400, e.message); }
    queueThumb(ep.id);
    return { episode: ep };
  }],
  ['GET', /^\/api\/episode\/([^/]+)$/, (req, url, id) => {
    const ep = readEpisode(id); need(ep, 404, 'Video tidak ditemukan.');
    return { episode: ep, bahan: listMaterials(id) };
  }],
  ['POST', /^\/api\/episode\/([^/]+)\/render$/, (req, url, id) => { need(episodeDir(id), 404, 'Video tidak ditemukan.'); return { tugas: queueRender(id) }; }],
  ['POST', /^\/api\/episode\/([^/]+)\/gambar$/, (req, url, id) => { need(episodeDir(id), 404, 'Video tidak ditemukan.'); return { tugas: queueThumb(id) }; }],
  ['POST', /^\/api\/episode\/([^/]+)\/editor$/, async (req, url, id) => {
    const dir = episodeDir(id); need(dir, 404, 'Video tidak ditemukan.');
    try { return { url: await openInViewer(dir) }; } catch (e) { throw new HttpError(502, e.message); }
  }],
  ['POST', /^\/api\/episode\/([^/]+)\/status$/, async (req, url, id) => {
    const { status } = await readBody(req);
    need(['diunggah', 'siap-upload', 'draf'].includes(status), 400, 'Status tidak dikenal.');
    const ep = setStatus(id, status); need(ep, 404, 'Video tidak ditemukan.');
    return { episode: ep };
  }],
  // delete a video: the folder goes to data/sampah, so "Batalkan" can bring it back
  ['DELETE', /^\/api\/episode\/([^/]+)$/, (req, url, id) => {
    need(episodeDir(id), 404, 'Video tidak ditemukan.');
    const sibuk = listJobs().some(j => ['antri', 'jalan'].includes(j.status) && (j.episode === id || (j.status === 'jalan' && j.jenis === 'produksi' && (j.episodeAktifSemua || []).includes(id))));
    need(!sibuk, 409, 'Video ini sedang dikerjakan. Hentikan dulu pekerjaannya, lalu hapus.');
    try { trashEpisode(id); } catch (e) { throw new HttpError(e.kode ? 409 : 500, e.kode ? e.message : 'Video belum bisa dihapus. Coba lagi.'); }
    log('Video dipindah ke sampah:', id);
    return { ok: true };
  }],
  ['POST', /^\/api\/episode\/([^/]+)\/pulihkan$/, (req, url, id) => {
    let ep;
    try { ep = restoreEpisode(id); } catch (e) { throw new HttpError(409, e.message); }
    need(ep, 404, 'Video ini tidak ada di tempat sampah.');
    log('Video dikembalikan dari sampah:', id);
    return { episode: ep };
  }],
  ['POST', /^\/api\/episode\/([^/]+)\/buka-folder$/, (req, url, id) => {
    const dir = episodeDir(id); need(dir, 404, 'Video tidak ditemukan.');
    spawn('explorer.exe', [dir], { detached: true, stdio: 'ignore' }).unref();
    return { ok: true };
  }],
  ['PUT', /^\/api\/episode\/([^/]+)\/bahan$/, async (req, url, id) => {
    const t = uploadTarget(id, url.searchParams.get('nama'));
    need(!t.error, 400, t.error);
    need(Number(req.headers['content-length'] || 0) <= MAX_UPLOAD, 413, 'File lebih dari 4 GB.');
    const tmp = t.file + '.upload';
    try { await pipeline(req, fs.createWriteStream(tmp)); fs.renameSync(tmp, t.file); }
    catch (e) { fs.rmSync(tmp, { force: true }); throw new HttpError(500, `Gagal menyimpan file: ${e.message}`); }
    log('Bahan diunggah', id, t.kind, t.nama);
    return { ok: true, jenis: t.kind, nama: t.nama };
  }],

  ['GET', /^\/api\/episode\/([^/]+)\/transkrip$/, (req, url, id) => {
    const dir = episodeDir(id); need(dir, 404, 'Video tidak ditemukan.');
    return { transkrip: readTranscript(dir) };
  }],
  ['POST', /^\/api\/episode\/([^/]+)\/transkrip$/, async (req, url, id) => {
    need(episodeDir(id), 404, 'Video tidak ditemukan.');
    const { sumber, bahasa = 'id' } = await readBody(req);
    return { tugas: queueTranscript(id, sumber, bahasa) };
  }],
  ['POST', /^\/api\/episode\/([^/]+)\/transkrip\/simpan$/, async (req, url, id) => {
    const dir = episodeDir(id); need(dir, 404, 'Video tidak ditemukan.');
    const t = readTranscript(dir); need(t, 404, 'Belum ada transkrip.');
    const { baris, geser = 0 } = await readBody(req, 8 * 1024 * 1024);
    need(Array.isArray(baris) && baris.length === t.segments.length, 400, 'Transkrip berubah di tempat lain. Muat ulang halaman ini.');
    need(Math.abs(Number(geser) || 0) <= 10, 400, 'Geser waktu paling banyak 10 detik.');
    const next = applyEdits(t, baris, geser);
    writeTranscript(dir, next);
    return { transkrip: readTranscript(dir) };
  }],
  ['GET', /^\/api\/episode\/([^/]+)\/transkrip\.srt$/, (req, url, id, res) => {
    const dir = episodeDir(id); need(dir, 404, 'Video tidak ditemukan.');
    const t = readTranscript(dir); need(t, 404, 'Belum ada transkrip.');
    return { __raw: toSrt(t.segments), type: 'application/x-subrip; charset=utf-8', name: `${id}.srt` };
  }],
  ['GET', /^\/api\/episode\/([^/]+)\/info-bahan$/, async (req, url, id) => {
    const f = materialPath(id, url.searchParams.get('rel')); need(f, 404, 'File tidak ditemukan.');
    return probe(f);
  }],
  ['POST', /^\/api\/episode\/([^/]+)\/alat$/, async (req, url, id) => {
    need(episodeDir(id), 404, 'Video tidak ditemukan.');
    return { tugas: queueTool(id, await readBody(req)) };
  }],

  ['GET', /^\/api\/chat\/([^/]+)$/, (req, url, key) => {
    need(key === 'umum' || episodeDir(key), 404, 'Video tidak ditemukan.');
    return { pesan: readChat(key).pesan, sibuk: isBusy(key) };
  }],
  ['POST', /^\/api\/chat\/([^/]+)$/, async (req, url, key) => {
    const { teks } = await readBody(req);
    const t = String(teks || '').trim().slice(0, 4000);
    need(t, 400, 'Pesan masih kosong.');
    const dir = key === 'umum' ? null : episodeDir(key);
    need(key === 'umum' || dir, 404, 'Video tidak ditemukan.');
    try { sendMessage(key, t, { epDir: dir, judul: dir ? readEpisode(key).judul : '' }); } catch (e) { throw new HttpError(409, e.message); }
    return { ok: true };
  }],
  ['POST', /^\/api\/chat\/([^/]+)\/hentikan$/, (req, url, key) => ({ ok: stopChat(key) })],
  ['POST', /^\/api\/chat\/([^/]+)\/baru$/, (req, url, key) => { need(!isBusy(key), 409, 'Hentikan dulu pesan yang sedang dikerjakan.'); return { pesan: resetChat(key).pesan }; }],

  ['GET', /^\/api\/referensi$/, () => ({ gaya: listStyles() })],
  ['GET', /^\/api\/episode\/([^/]+)\/suara$/, (req, url, id) => {
    const dir = episodeDir(id); need(dir, 404, 'Video tidak ditemukan.');
    const wav = path.join(dir, 'audio', 'narasi.wav');
    const t = readTr(dir);
    const ada = fs.existsSync(wav);
    return {
      ada, url: ada ? `/konten/${encodeURIComponent(id)}/audio/narasi.wav?v=${Math.round(fs.statSync(wav).mtimeMs)}` : null,
      naskah: Boolean(scriptText(dir).text), teks: scriptText(dir).text, suara: t?.suara || (ada ? 'tidak diketahui' : ''),
      durasi: t?.durasi || null, kata: t ? t.segments.reduce((n, s) => n + (s.words?.length || 0), 0) : 0,
    };
  }],
  ['POST', /^\/api\/episode\/([^/]+)\/suara$/, async (req, url, id) => {
    const dir = episodeDir(id); need(dir, 404, 'Video tidak ditemukan.');
    need(hasKey(), 400, 'Kunci API Speko belum diisi di Pengaturan.');
    need(scriptText(dir).text, 400, 'Video ini belum punya naskah (script.json), jadi tidak ada yang bisa dibacakan.');
    const { voice, gaya, arahan, kecepatan } = await readBody(req);
    need(!voice || VOICES.some(v => v.id === voice), 400, 'Suara tidak dikenal.');
    need(!gaya || GAYA[gaya], 400, 'Gaya bicara tidak dikenal.');
    const cepat = kecepatan == null ? 1 : Number(kecepatan);
    need(KECEPATAN.includes(cepat), 400, 'Kecepatan bicara tidak dikenal.');
    return { tugas: queueRevoice(id, { voiceId: voice, gaya, arahan: String(arahan || '').slice(0, 500), kecepatan: cepat }) };
  }],
  ['PUT', /^\/api\/episode\/([^/]+)\/suara-sendiri$/, async (req, url, id) => {
    const dir = episodeDir(id); need(dir, 404, 'Video tidak ditemukan.');
    const ext = (path.extname(url.searchParams.get('nama') || '').toLowerCase().match(/^\.(wav|mp3|m4a|aac|ogg|flac|webm)$/) || [])[0];
    need(ext, 400, 'Pilih file suara (wav, mp3, m4a, ogg, flac).');
    need(Number(req.headers['content-length'] || 0) <= 500 * 1024 * 1024, 413, 'File suara lebih dari 500 MB.');
    const up = path.join(dir, 'out', `_rekaman-sendiri${ext}`);
    fs.mkdirSync(path.dirname(up), { recursive: true });
    await pipeline(req, fs.createWriteStream(up));
    return { tugas: queueRevoice(id, { fromFile: up }) };
  }],

  ['GET', /^\/api\/tugas$/, () => ({ tugas: listJobs() })],
  ['POST', /^\/api\/tugas\/([^/]+)\/batal$/, (req, url, id) => ({ ok: cancel(id) })],
];

function sendJson(res, obj, code = 200) {
  res.writeHead(code, { 'Content-Type': MIME['.json'], 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(obj));
}

/** Serve a file from inside `root`, with Range support so videos can be scrubbed. */
function serveFile(req, res, root, rel) {
  let file;
  try { file = path.resolve(root, '.' + decodeURIComponent(rel)); } catch { res.writeHead(400); return res.end(); }
  if (file !== root && !file.startsWith(root + path.sep)) { res.writeHead(403); return res.end(); }
  fs.stat(file, (err, st) => {
    if (err || !st.isFile()) { res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }); return res.end('Tidak ditemukan'); }
    const type = MIME[path.extname(file).toLowerCase()] || 'application/octet-stream';
    const range = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range || '');
    if (range && (range[1] || range[2])) {
      let start = range[1] ? Number(range[1]) : st.size - Number(range[2]);
      let end = range[1] && range[2] ? Number(range[2]) : st.size - 1;
      start = Math.max(0, start); end = Math.min(end, st.size - 1);
      if (start > end) { res.writeHead(416, { 'Content-Range': `bytes */${st.size}` }); return res.end(); }
      res.writeHead(206, { 'Content-Type': type, 'Content-Length': end - start + 1, 'Content-Range': `bytes ${start}-${end}/${st.size}`, 'Accept-Ranges': 'bytes', 'Cache-Control': 'no-cache' });
      if (req.method === 'HEAD') return res.end();
      return fs.createReadStream(file, { start, end }).pipe(res);
    }
    res.writeHead(200, { 'Content-Type': type, 'Content-Length': st.size, 'Accept-Ranges': 'bytes', 'Cache-Control': 'no-cache' });
    if (req.method === 'HEAD') return res.end();
    fs.createReadStream(file).pipe(res);
  });
}

// Only answer pages opened as 127.0.0.1/localhost (blocks DNS-rebinding tricks from other sites).
const hostOk = h => /^(127\.0\.0\.1|localhost)(:\d+)?$/i.test(h || '');
const originOk = req => !req.headers.origin || /^http:\/\/(127\.0\.0\.1|localhost):8766$/i.test(req.headers.origin);

const server = http.createServer(async (req, res) => {
  try {
    if (!hostOk(req.headers.host)) { res.writeHead(403); return res.end(); }
    const write = !['GET', 'HEAD'].includes(req.method);
    if (write && !originOk(req)) { res.writeHead(403); return res.end(); }
    const url = new URL(req.url, URL_APP);
    const { pathname } = url;

    if (pathname === '/api/peristiwa' && req.method === 'GET') return subscribe(req, res);
    for (const [method, re, handler] of routes) {
      if (method !== req.method) continue;
      const m = re.exec(pathname);
      if (!m) continue;
      const params = m.slice(1).map(decodeURIComponent);
      if (params.length) need(ID_RE.test(params[0]), 400, 'Alamat tidak valid.');
      const out = await handler(req, url, ...params);
      if (out?.__file) return serveFile(req, res, path.dirname(out.__file), '/' + path.basename(out.__file));
      if (out?.__raw !== undefined) {   // a download (e.g. an SRT file) instead of JSON
        res.writeHead(200, { 'Content-Type': out.type, 'Content-Disposition': `attachment; filename="${out.name.replace(/[^\w.-]/g, '_')}"`, 'Cache-Control': 'no-store' });
        return res.end(out.__raw);
      }
      return sendJson(res, out);
    }
    if (pathname.startsWith('/api/')) return sendJson(res, { error: 'Tidak dikenal' }, 404);
    if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405); return res.end(); }

    if (pathname.startsWith('/referensi/')) return serveFile(req, res, DIRS.referensi, pathname.slice('/referensi'.length));
    const k = /^\/konten\/([^/]+)(\/.*)$/.exec(pathname);
    if (k) {
      const dir = episodeDir(decodeURIComponent(k[1]));
      if (!dir) { res.writeHead(404); return res.end(); }
      return serveFile(req, res, dir, k[2]);
    }
    return serveFile(req, res, DIRS.web, pathname === '/' ? '/index.html' : pathname);
  } catch (e) {
    if (!(e instanceof HttpError)) log('ERROR', req.method, req.url, e);
    if (!res.headersSent) sendJson(res, { error: e.message }, e instanceof HttpError ? e.code : 500); else res.end();
  }
});

async function main() {
  await refreshPath();
  // Already running? Just show the window again.
  if (await portOpen(PORT)) {
    try {
      const r = await fetch(`${URL_APP}api/ping`).then(x => x.json());
      if (r.app === 'motionlab') { if (!NO_WINDOW) openWindow(); log('Sudah jalan (pid', r.pid + '), jendela dibuka lagi.'); return; }
    } catch {}
    log(`Port ${PORT} dipakai program lain. motionlab tidak bisa jalan.`);
    process.exitCode = 1;
    return;
  }
  server.listen(PORT, '127.0.0.1', () => {
    log(`motionlab ${VERSION} jalan di ${URL_APP}`);
    if (!NO_WINDOW) setTimeout(openWindow, 300);
  });
}

process.on('uncaughtException', e => log('UNCAUGHT', e));
process.on('unhandledRejection', e => log('UNHANDLED', e));
main();
