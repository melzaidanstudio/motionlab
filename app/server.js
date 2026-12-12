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
import { enqueue, cancel, subscribe, listJobs, ubahTugas } from './jobs.js';
import { renderEpisode, sceneStill, videoThumb, openInViewer, duration } from './engines/motlab.js';
import { refreshPath } from './engines/run.js';
import { transcribe, readTranscript, writeTranscript, applyEdits, toSrt } from './engines/whisper.js';
import { trim, removePauses, join, addMusic, probe, kecilkanUntukKirim } from './engines/ffmpeg.js';
import { materialPath, newMaterial } from './episodes.js';
import { readBrand, saveBrand, saveSecret, ROOT } from './config.js';
import { synthesize, hasKey, VOICES, GAYA } from './engines/suara.js';
import { runTeam, tesAsisten, mulaiLogin, kirimKodeLogin, statusLogin, keluarLogin } from './engines/claude.js';
import { aiConfig, aiSiap, KUNCI_RE, MODEL_RE, jenisKunci, rapikanBase, simpanAsisten, putusAsisten, DEFAULT_9ROUTER, MUSE_BASE, museModel, pilihMuseModel } from './asisten.js';
import { activeJob } from './jobs.js';
import { claudeExe } from './engines/status.js';
import { readChat, sendMessage, stopChat, resetChat, isBusy } from './chat.js';
import { buatNarasi, scriptText } from './narasi.js';
import { siapkanBedah, isLink, download as unduhVideo } from './bedah.js';
import { readTranscript as readTr } from './engines/whisper.js';
import { withGpu } from './engines/gpulock.js';
import { listBacksound, findBacksound, uploadName, BACKSOUND, AUDIO_EXT } from './backsound.js';
import { readSettings, saveSettings } from './config.js';
import { keadaan as gpuKeadaan, cekKunci as vastCekKunci, simpanGpuSetelan, matikanSemua as vastMatikan, jagaSewa, ujiSewa, VastError } from './engines/vast.js';
import { hasKeys as replizHasKeys, me as replizMe, accounts as replizAccounts, forgetAccounts as replizForget, upload, createSchedule, getSchedule, removeSchedule, removeFile, jadwalToIso, cekPanjangTeks, ReplizError } from './engines/repliz.js';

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
      // untuk: 'produk' | 'cerita' when a style only fits one Buat Video form (Editor Brain styles); kode: its own number
      untuk: ['produk', 'cerita'].includes(info.untuk) ? info.untuk : '', kode: info.kode || '', bahan: info.bahan || '',
      siap: fs.existsSync(path.join(dir, 'gaya-motlab.md')),
      thumb: ['thumb.jpg', 'thumb.svg'].filter(f => fs.existsSync(path.join(dir, f))).map(f => `/referensi/${encodeURIComponent(nama)}/${f}`)[0] || null,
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

/**
 * The reader voice and backsound chosen in Buat Video → pesanan.json fields (see app/backsound.js).
 * withVoice = false for orders that use the owner's own sound (Video Produk, Upload dari audio).
 */
function pilihanAudio(b, withVoice) {
  const out = {};
  const p = b.pembaca;
  if (withVoice && p && typeof p === 'object') {
    const v = VOICES.find(x => x.id === p.voice);
    need(v, 400, 'Suara pembaca yang dipilih tidak dikenal.');
    const gaya = GAYA[p.gaya] ? p.gaya : 'ceria';
    const kecepatan = KECEPATAN.includes(Number(p.kecepatan)) ? Number(p.kecepatan) : 1;
    out.pembaca = { voice: v.id, nama: v.nama, gaya, kecepatan };
  }
  const s = b.backsound;
  if (s === 'tanpa') out.backsound = 'tanpa';
  else if (s && typeof s === 'object' && s.id) {
    const f = findBacksound(String(s.id));
    need(f, 400, 'Backsound yang dipilih tidak ditemukan. Pilih lagi.');
    const vol = Math.max(5, Math.min(50, Math.round(Number(s.volume) || 15)));
    out.backsound = { file: f.file, nama: f.nama, volume: vol / 100 };
  } else out.backsound = 'otomatis';
  return out;
}

const NO_WINDOW = process.argv.includes('--no-window');
const URL_APP = `http://127.0.0.1:${PORT}/`;

const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
  '.webp': 'image/webp', '.gif': 'image/gif', '.ico': 'image/x-icon', '.woff2': 'font/woff2', '.ttf': 'font/ttf', '.otf': 'font/otf', '.mp4': 'video/mp4', '.webm': 'video/webm',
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

// Every video of the order gets its script and voice at the same time (no queue); each one goes on to the drawing
// queue as soon as its own voice is ready.
async function runParallel(pesananRel, pesanan, ctx) {
  const N = pesanan.jumlah, W = N;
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
  ctx.step(`${topik.length} topik siap. Naskah dan suaranya dibuat bersamaan`, topik.map((t, i) => `${i + 1}. ${t.judul}`).join(' · '), 0.08);

  const slotEp = i => { try { const e = JSON.parse(fs.readFileSync(path.join(runDir, `slot-${i + 1}.json`), 'utf8')).episode || ''; return path.basename(e.replace(/[\\/]+$/, '')); } catch { return ''; } };
  let next = 0, done = 0;
  const hasil = [];
  const worker = async () => {
    while (next < topik.length) {
      const i = next++;
      try { const r = await runTeam(`/produksi-satu slot=${rel(`slot-${i + 1}.json`)} tahap=awal`, sub(ctx, `Video ${i + 1}`)); hasil[i] = { ok: true, baris: r.laporan.split('\n').filter(Boolean).pop() || '' }; }
      catch (e) { if (ctx.signal.aborted) throw e; hasil[i] = { ok: false, baris: e.message.split('\n')[0] }; }
      if (hasil[i].ok && slotEp(i)) hasil[i].antre = !!teruskanKeGambar(slotEp(i), ctx.id);
      done++;
      ctx.progress(0.08 + 0.9 * done / topik.length);
      ctx.step(`${done} dari ${topik.length} naskah dan suara selesai`, '');
    }
  };
  await Promise.all(Array.from({ length: W }, worker));

  // run notes (workers do not write them, so they never collide)
  const rows = topik.map((t, i) => {
    const ep = slotEp(i), st = ep ? bacaStatus(ep) : {};
    if (ep) ctx.setEpisode(ep);   // so the app knows this order's videos even when another order ran at the same time
    return { judul: st.judul || t.judul, status: st.status || (hasil[i]?.ok ? '?' : 'gagal'), ep, antre: hasil[i]?.antre, menunggu: st.menunggu, alasan: st.alasan || (!hasil[i]?.ok ? hasil[i]?.baris : '') };
  });
  const when = new Date().toLocaleString('sv-SE', { timeZone: 'Asia/Jakarta' }).slice(0, 16);
  fs.appendFileSync(path.join(DIRS.data, 'log_produksi.md'),
    `\n## ${when} naskah+suara bersamaan (${W} worker) ${pesananRel}\n| Episode | Judul | Status | Masalah |\n|---|---|---|---|\n` +
    rows.map(r => `| ${r.ep || '-'} | ${r.judul} | ${r.status}${r.antre ? ' → antre dibuat' : ''} | ${r.alasan || ''} |`).join('\n') + '\n');
  return ringkasAwal(rows);
}

/** One sentence about the script-and-voice half: how many went on to the drawing queue, wait for "Lulus", failed. */
function ringkasAwal(rows) {
  const antre = rows.filter(r => r.antre).length, tunggu = rows.filter(r => r.menunggu).length;
  const gagal = rows.filter(r => r.status === 'gagal');
  return [antre && `${antre} video masuk antrean dibuat.`, tunggu && `${tunggu} video menunggu Lulus.`,
    gagal.length && `Gagal: ${gagal.map(r => `"${r.judul}"${r.alasan ? ` (${r.alasan})` : ''}`).join('; ')}.`].filter(Boolean).join(' ');
}

// ---------------------------------------------------------------- the two halves of every team video
// 1. lane 'awal' (never waits, every order starts at once): research, script, fact check, voice. The owner's
//    approval gates (AUTO off → "Lulus") are in this half.
// 2. lane 'produksi' (one video at a time: the board's "Antre" → "Sedang dibuat"): scenes, render, QC, posting text.
// Owner, 2026-11-28: "naskah dan audio selalu dibuat dengan tidak antre".
const SELESAI = ['siap-upload', 'diunggah', 'gagal'];
const TAHAP_AWAL = ['riset', 'naskah', 'cek-fakta', 'draf'];
const ringkasTim = r => r.laporan.split('\n').map(s => s.trim()).filter(Boolean).slice(0, 6).join(' ').slice(0, 600);
const menitSejak = t0 => Math.max(1, Math.round((Date.now() - t0) / 60000));
const AKTIF_TIM = j => ['antri', 'jalan'].includes(j.status) && ['produksi', 'awal'].includes(j.lane);
/** Is a job of its own (not an order's) working on or waiting for this one video? */
const adaTugasVideo = (id, selain) => listJobs().some(j => j.id !== selain && AKTIF_TIM(j) && j.episode === id);
/** Has this video not finished its script and voice yet? */
function masihAwal(id) {
  const st = bacaStatus(id), dir = episodeDir(id);
  if (TAHAP_AWAL.includes(st.status)) return true;
  return st.status === 'suara' && !(fs.existsSync(path.join(dir, 'audio', 'narasi.wav')) && fs.existsSync(path.join(dir, 'transcript.json')));
}
/** Script and voice are done: the video joins the drawing queue (unless it waits for "Lulus", failed, or is queued). */
function teruskanKeGambar(id, selain) {
  if (!id || !episodeDir(id)) return null;
  const st = bacaStatus(id);
  if (st.menunggu || SELESAI.includes(st.status) || TAHAP_AWAL.includes(st.status) || adaTugasVideo(id, selain)) return null;
  return queueGambar(id);
}
const judulPendek = id => { const j = bacaStatus(id).judul || id; return j.length > 70 ? j.slice(0, 69) + '…' : j; };
function siapTim() {
  need(claudeExe(), 400, 'Claude Code belum terpasang. Lihat menu Pengaturan.');
  need(aiSiap(), 400, 'Asisten MotionLab belum disambungkan. Buka Pengaturan → Asisten AI.');
}
/** Half 2 for one video: waits its turn, then the team draws, renders, checks and writes the posting text. */
function queueGambar(id) {
  siapTim();
  return enqueue({
    jenis: 'produksi', lane: 'produksi', episode: id, judul: `Melanjutkan: ${judulPendek(id)}`,
    run: async ctx => {
      ctx.setEpisode(id);
      const r = await runTeam(`/lanjutkan ${id}`, ctx);
      return { pesan: `Tim selesai dalam ${Math.max(1, Math.round(r.menit))} menit. ${ringkasTim(r)}`, laporan: r.laporan };
    },
  });
}
/** Half 1 again for one video that stopped before its voice was ready (or just passed the script gate). */
function queueAwalVideo(id) {
  siapTim();
  return enqueue({
    jenis: 'produksi', lane: 'awal', episode: id, judul: `Melanjutkan: ${judulPendek(id)}`,
    run: async ctx => {
      ctx.setEpisode(id);
      const r = await runTeam(`/lanjutkan ${id} sampai=suara`, ctx);
      const antre = teruskanKeGambar(id, ctx.id);
      return { pesan: `Naskah dan suara selesai dalam ${Math.max(1, Math.round(r.menit))} menit.${antre ? ' Video masuk antrean dibuat.' : ''} ${ringkasTim(r)}`, laporan: r.laporan };
    },
  });
}
/** Carry on with one stopped video from where it is. */
const queueLanjutEpisode = id => masihAwal(id) ? queueAwalVideo(id) : queueGambar(id);

/** A new order: its script and voice start at once, whatever else the team is doing. */
function queueProduction(pesananRel, label, pesanan) {
  siapTim();
  const banyak = pesanan.jumlah > 1;
  return enqueue({
    jenis: 'produksi', lane: 'awal', pesanan: pesananRel, auto: pesanan.auto !== false,
    judul: `Produksi ${label}${banyak ? ` · ${pesanan.jumlah} bersamaan` : ''}`,
    run: async ctx => {
      const t0 = Date.now();
      if (banyak) return `Naskah dan suara selesai dalam ${menitSejak(t0)} menit. ${await runParallel(pesananRel, pesanan, ctx)}`;
      const r = await runTeam(`/produksi pesanan=${pesananRel} tahap=awal`, ctx);
      const rows = listEpisodes().filter(e => bacaStatus(e.id).pesanan === pesananRel).map(e => {
        const st = bacaStatus(e.id);
        ctx.setEpisode(e.id);
        return { judul: st.judul, status: st.status, alasan: st.alasan, menunggu: st.menunggu, antre: !!teruskanKeGambar(e.id, ctx.id) };
      });
      return { pesan: `Naskah dan suara selesai dalam ${menitSejak(t0)} menit. ${ringkasAwal(rows) || ringkasTim(r)}`, laporan: r.laporan };
    },
  });
}

// Talk Head / Produk: the team edits the owner's recording (.claude/commands/rekaman.md). The title keeps the
// "Produksi 1 video: … · mode …" shape so the board shows it like any other order.
const JENIS_REKAMAN = { talkhead: 'Video Talk Head', produk: 'Video Produk', naskah: 'Video Cerita dari naskah', audio: 'Video Cerita dari audio' };
// colour moods for Video Produk (same as motionrev's Talking Head): background, main, accent
const PALET = {
  'fuchsia-lime': { nama: 'Fuchsia Lime', warna: ['#2a0f2e', '#e0218a', '#c6f432'] },
  'krem-oranye': { nama: 'Krem Oranye', warna: ['#f5ebdd', '#2b2118', '#f28c28'] },
  'biru-langit': { nama: 'Biru Langit', warna: ['#0e2a47', '#8ec9ff', '#ffffff'] },
  'plum-lilac': { nama: 'Plum Lilac', warna: ['#3b1f4a', '#c8a2f0', '#f4eef8'] },
  'navy-krem': { nama: 'Navy Krem', warna: ['#14213d', '#f3e9d2', '#e8a33d'] },
  monokrom: { nama: 'Monokrom', warna: ['#111111', '#ffffff', '#9a9a9a'] },
  'kuning-neon': { nama: 'Kuning Neon', warna: ['#111111', '#ffe600', '#ffffff'] },
  'hijau-sage': { nama: 'Hijau Sage', warna: ['#344e41', '#a3b18a', '#f1f3ec'] },
};
// caption fonts for Video Produk (motionrev's list), in assets/fonts/<id>/ with @font-face in assets/fonts/huruf.css
const HURUF = {
  poppins: { nama: 'Poppins', family: 'Poppins' }, inter: { nama: 'Inter', family: 'Inter' },
  'instrument-serif': { nama: 'Instrument Serif', family: 'Instrument Serif' }, montserrat: { nama: 'Montserrat', family: 'Montserrat' },
  'bebas-neue': { nama: 'Bebas Neue', family: 'Bebas Neue' }, playfair: { nama: 'Playfair Display', family: 'Playfair Display' },
  'space-grotesk': { nama: 'Space Grotesk', family: 'Space Grotesk' }, lobster: { nama: 'Lobster', family: 'Lobster' },
  yellowtail: { nama: 'Yellowtail', family: 'Yellowtail' }, pacifico: { nama: 'Pacifico', family: 'Pacifico' },
  caveat: { nama: 'Caveat', family: 'Caveat' }, 'great-vibes': { nama: 'Great Vibes', family: 'Great Vibes' },
};
/** Video Produk with a link as its main video: download it into footage/ and record it in both order files. */
async function unduhLinkUtama(id, pesananRel, ctx) {
  const dir = episodeDir(id), f = path.join(dir, 'pesanan.json');
  let p; try { p = JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return; }
  if (!p.link || p.berkas?.length) return;
  const kerja = path.join(dir, 'out', '_link'); fs.mkdirSync(kerja, { recursive: true });
  try {
    const video = await unduhVideo(p.link, kerja, ctx, 'utama');
    const target = newMaterial(id, 'footage', 'video-dari-link', 'utama', path.extname(video).toLowerCase());
    fs.renameSync(video, target);
    p.berkas = [`footage/${path.basename(target)}`];
    fs.writeFileSync(f, JSON.stringify(p, null, 2));
    fs.writeFileSync(path.join(ROOT, pesananRel), JSON.stringify(p, null, 2));
  } catch (e) {
    if (e.teknis) ctx.line(String(e.teknis).slice(-600));
    if (!ctx.signal.aborted) setStatus(id, 'gagal', { alasan: `${e.message} ${e.saran || ''}`.trim() });
    throw e;
  }
}

function queueRekaman(id, pesananRel, label) {
  need(claudeExe(), 400, 'Claude Code belum terpasang. Lihat menu Pengaturan.');
  let autoPesanan = true; try { autoPesanan = JSON.parse(fs.readFileSync(path.join(ROOT, pesananRel), 'utf8')).auto !== false; } catch {}
  return enqueue({   // half 1 (script and voice) starts at once; the drawing waits its turn (queueGambar)
    jenis: 'produksi', lane: 'awal', episode: id, pesanan: pesananRel, auto: autoPesanan,
    judul: `Produksi 1 video: ${label.length > 70 ? label.slice(0, 69) + '…' : label} · mode rekaman`,
    run: async ctx => {
      const t0 = Date.now();
      // from now on it is the team's video: it shows on the board (made "now", inside this order's time)
      let auto = true; try { auto = JSON.parse(fs.readFileSync(path.join(ROOT, pesananRel), 'utf8')).auto !== false; } catch {}
      const lama = bacaStatus(id);
      setStatus(id, 'naskah', { sumber: 'produksi', dibuat: new Date().toISOString(), pesanan: pesananRel, alasan: '',
        auto: typeof lama.auto === 'boolean' ? lama.auto : auto, acc: Array.isArray(lama.acc) ? lama.acc : [] });
      ctx.setEpisode(id);
      await unduhLinkUtama(id, pesananRel, ctx);
      const r = await runTeam(`/rekaman pesanan=${pesananRel} tahap=awal`, ctx);
      const antre = teruskanKeGambar(id, ctx.id);
      return { pesan: `Naskah dan suara selesai dalam ${menitSejak(t0)} menit.${antre ? ' Video masuk antrean dibuat.' : ''} ${ringkasTim(r)}`, laporan: r.laporan };
    },
  });
}

// ---------------------------------------------------------------- the owner's approval gates (AUTO / "Lulus")
// AUTO off: the team stops after the script (menunggu "naskah") and after the voice (menunggu "audio"); "Lulus"
// records the gate in status.json "acc" and queues the team again for that one video (/lanjutkan <folder>).
const bacaStatus = id => { try { return JSON.parse(fs.readFileSync(path.join(episodeDir(id), 'status.json'), 'utf8')); } catch { return {}; } };
function ubahStatus(id, fn) {   // change status.json fields without touching the stage
  const f = path.join(episodeDir(id), 'status.json');
  const st = bacaStatus(id); fn(st); st.diperbarui = new Date().toISOString();
  fs.writeFileSync(f, JSON.stringify(st, null, 2));
}
/** Is the team busy with this video (its own job, or an order that is working on it right now)? */
const sedangDikerjakan = id => listJobs().some(j => AKTIF_TIM(j) && (j.episode === id || (j.status === 'jalan' && (j.episodeAktifSemua || []).includes(id))));
/** Pass one gate: it goes into "acc", the wait ends, and the team carries on with this video: after the script
 *  gate its voice is made at once, after the voice gate it joins the drawing queue. An order that stopped at the
 *  gate has already moved on (to its other videos, or closed), so only a job of this video's own counts as busy. */
function lulusGerbang(id, tahap) {
  ubahStatus(id, st => { st.acc = [...new Set([...(Array.isArray(st.acc) ? st.acc : []), tahap])]; delete st.menunggu; });
  return adaTugasVideo(id) ? null : queueLanjutEpisode(id);
}
/** "Lanjutkan membuat": every stopped team video carries on from where it is (script/voice at once, drawing queued). */
function lanjutkanSemua() {
  siapTim();
  return listEpisodes().map(e => e.id).filter(id => {
    const st = bacaStatus(id);
    return st.sumber === 'produksi' && !SELESAI.includes(st.status) && !st.menunggu && !sedangDikerjakan(id);
  }).map(queueLanjutEpisode);
}

// ---------------------------------------------------------------- Bedah Video (from motionrev): a video → a new style
// data/bedah/<id>/ holds the work (kerja.json, the video, frames, fakta.md); the result is referensi/<gaya>/.
const BEDAH = path.join(DIRS.data, 'bedah');
const UNTUK = { cerita: 'Video Cerita', produk: 'Video Produk' };
const kerjaFile = id => path.join(BEDAH, id, 'kerja.json');
const bacaKerja = id => { try { return JSON.parse(fs.readFileSync(kerjaFile(id), 'utf8')); } catch { return null; } };
const tulisKerja = (id, k) => fs.writeFileSync(kerjaFile(id), JSON.stringify(k, null, 2));
const slugGaya = s => String(s || '').toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 36);

function bedahBaru(untuk, nama, sumber) {
  need(aiSiap(), 400, 'Asisten MotionLab belum disambungkan. Buka Pengaturan → Asisten AI.');
  need(claudeExe(), 400, 'Claude Code belum terpasang. Lihat menu Pengaturan.');
  need(UNTUK[untuk], 400, 'Pilih dulu: gaya ini untuk Video Cerita atau Video Produk.');
  fs.mkdirSync(BEDAH, { recursive: true });
  let id = new Date().toISOString().replace(/[-:]/g, '').replace('T', '_').slice(0, 15), n = 2;
  while (fs.existsSync(path.join(BEDAH, id))) id = `${id.replace(/-\d+$/, '')}-${n++}`;
  fs.mkdirSync(path.join(BEDAH, id));
  tulisKerja(id, { id, untuk, nama: String(nama || '').trim().slice(0, 60), ...sumber, status: 'antri', dibuat: new Date().toISOString() });
  return id;
}

const bedahTugas = new Map();   // bedah id -> its job id, in this server process
function queueBedah(id) {
  const k0 = bacaKerja(id);
  const tugas = enqueue({
    jenis: 'bedah', lane: 'bedah',
    judul: `Bedah video untuk ${UNTUK[k0.untuk]}${k0.nama ? `: ${k0.nama}` : ''}`,
    run: async ctx => {
      const dir = path.join(BEDAH, id);
      const k = { ...bacaKerja(id), status: 'jalan', mulai: new Date().toISOString() }; tulisKerja(id, k);
      try {
        const hasil = await siapkanBedah(dir, { url: k.url, file: k.file ? path.join(dir, k.file) : null }, ctx);
        // reserve the style's folder name and number now, so two runs never take the same one
        const nomorFile = path.join(DIRS.referensi, '_nomor.json');
        let nomor = {}; try { nomor = JSON.parse(fs.readFileSync(nomorFile, 'utf8')); } catch {}
        const dasar = `bd-${slugGaya(k.nama || hasil.judul) || id.toLowerCase()}`;
        let gaya = dasar, i = 2;
        while (fs.existsSync(path.join(DIRS.referensi, gaya)) || nomor[gaya]) gaya = `${dasar}-${i++}`;
        nomor[gaya] = Math.max(0, ...Object.values(nomor).map(Number).filter(Number.isFinite)) + 1;
        fs.writeFileSync(nomorFile, JSON.stringify(nomor, null, 2) + '\n');
        Object.assign(k, { gaya, nomor: nomor[gaya], durasi: hasil.durasi, judul_platform: hasil.judul }); tulisKerja(id, k);

        ctx.step('Tim membedah gayanya', `${hasil.frame} gambar penting dan lembar kontak dilihat satu per satu. Biasanya 5–15 menit.`, 0.6);
        await runTeam(`/bedah-video kerja=data/bedah/${id}`, ctx);
        const ref = path.join(DIRS.referensi, gaya);
        if (!fs.existsSync(path.join(ref, 'gaya-motlab.md')) || !fs.existsSync(path.join(ref, 'info.json'))) throw new Error('Tim tidak menyelesaikan gaya barunya.');
        let info = {}; try { info = JSON.parse(fs.readFileSync(path.join(ref, 'info.json'), 'utf8')); } catch {}
        Object.assign(k, { status: 'siap', selesai: new Date().toISOString(), judul: info.judul || gaya }); tulisKerja(id, k);
        return `Gaya baru siap: "${info.judul || gaya}". Pilih di ${UNTUK[k.untuk]} → Pilihan gaya.`;
      } catch (e) {
        Object.assign(k, { status: ctx.signal.aborted ? 'batal' : 'gagal', alasan: e.message.split('\n')[0], selesai: new Date().toISOString() }); tulisKerja(id, k);
        throw e;
      }
    },
  });
  bedahTugas.set(id, tugas.id);
  return tugas;
}

/** The Bedah Video list on its page: newest first, with the style it made. */
function daftarBedah() {
  let ids = [];
  try { ids = fs.readdirSync(BEDAH).filter(d => fs.existsSync(kerjaFile(d))); } catch {}
  const aktif = new Set(listJobs().filter(j => j.jenis === 'bedah' && ['antri', 'jalan'].includes(j.status)).map(j => j.id));
  return ids.map(bacaKerja).filter(Boolean).sort((a, b) => String(b.dibuat).localeCompare(String(a.dibuat))).slice(0, 30).map(k => {
    const g = k.gaya && k.status === 'siap' ? listStyles().find(s => s.nama === k.gaya) : null;
    // a run that was cut off by a restart is no longer active: say so instead of "sedang dikerjakan" forever
    const putus = ['antri', 'jalan'].includes(k.status) && !aktif.has(bedahTugas.get(k.id));
    return { id: k.id, untuk: k.untuk, untukLabel: UNTUK[k.untuk], nama: k.nama, sumber: k.url ? 'link' : 'file', status: putus ? 'gagal' : k.status,
      alasan: putus ? 'Pekerjaan ini terhenti. Kirim ulang videonya.' : (k.alasan || ''), dibuat: k.dibuat,
      gaya: g ? { nama: g.nama, judul: g.judul, thumb: g.thumb, ringkas: g.ringkas } : null };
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
          const r = await createSchedule({ akun, judul: meta.judul || ep.judul, part: /-part-(\d+)$/.exec(id)?.[1], caption: meta.caption || '', hashtag: meta.hashtag || [], videoUrl, coverUrl, waktu, ai }, ctx.signal);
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
    const out = { mode: c.mode, siap: aiSiap(c), base: c.base, model: c.model, adaKunci: Boolean(c.key), jenis: c.mode === 'kunci' ? jenisKunci(c.key) : '', bawaan9router: DEFAULT_9ROUTER };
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
      if (mode === 'server') {
        c.model = String(b.model || '').trim();
        need(!c.model || MODEL_RE.test(c.model), 400, 'Nama model agent belum benar. Salin persis dari server itu, tanpa spasi.');
      }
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
    simpanAsisten({ mode, base: c.base, key: c.key, model: c.model, museModel: c.museModel });
    log(`Asisten disambungkan (${mode}).`);
    return { siap: true, pesan: t.pesan };
  }],
  // the models another server offers (for the "Model agent" list). The saved key only goes to the saved server.
  ['POST', /^\/api\/asisten\/model$/, async req => {
    const b = await readBody(req);
    const base = rapikanBase(b.base);
    if (!base) return { model: [] };
    const old = aiConfig();
    const key = String(b.key || '').trim() || (old.mode === 'server' && old.base === base ? old.key : '');
    try {
      const r = await fetch(base + '/v1/models', { headers: key ? { Authorization: `Bearer ${key}`, 'x-api-key': key, 'anthropic-version': '2023-06-01' } : {}, signal: AbortSignal.timeout(8000) });
      if (!r.ok) return { model: [], status: r.status };
      const j = await r.json();
      const list = (Array.isArray(j?.data) ? j.data : Array.isArray(j?.models) ? j.models : Array.isArray(j) ? j : [])
        .map(m => String(typeof m === 'string' ? m : m?.id || m?.name || '')).filter(id => MODEL_RE.test(id));
      return { model: [...new Set(list)].sort().slice(0, 300) };
    } catch { return { model: [] }; }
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
    {
      // refuse now rather than fail at posting time (Instagram rejected a 2,408-character caption on 9 Dec 2026)
      const meta = (() => { try { return JSON.parse(fs.readFileSync(path.join(dir, 'posting', 'meta.json'), 'utf8')); } catch { return {}; } })();
      const terlalu = akunList.map(a => cekPanjangTeks(a, meta.caption, meta.hashtag)).filter(Boolean);
      need(!terlalu.length, 400, terlalu[0]);
    }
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
  // Buat Video → Backsound: the list (built-in + the owner's own) and an upload of the owner's own track
  ['GET', /^\/api\/backsound$/, () => ({ backsound: listBacksound() })],
  ['PUT', /^\/api\/backsound$/, async (req, url) => {
    const nama = uploadName(url.searchParams.get('nama'));
    need(nama, 400, 'Pilih file musik (mp3, m4a, wav, ogg, flac).');
    need(Number(req.headers['content-length'] || 0) <= 100 * 1024 * 1024, 413, 'File musik lebih dari 100 MB.');
    fs.mkdirSync(BACKSOUND.milik, { recursive: true });
    const f = path.join(BACKSOUND.milik, nama), tmp = `${f}.part`;
    try { await pipeline(req, fs.createWriteStream(tmp)); }
    catch (e) { fs.rmSync(tmp, { force: true }); throw new HttpError(500, `Gagal menyimpan file: ${e.message}`); }
    const pr = await probe(tmp).catch(() => null);
    if (!pr?.audio) { fs.rmSync(tmp, { force: true }); throw new HttpError(400, 'File ini tidak berisi musik atau suara.'); }
    fs.renameSync(tmp, f);
    log(`Backsound baru: ${nama}`);
    return { backsound: findBacksound(`milik/${nama}`) };
  }],
  ['DELETE', /^\/api\/backsound$/, (req, url) => {
    const id = String(url.searchParams.get('id') || '');
    need(/^milik\/[^/\\]+$/.test(id) && AUDIO_EXT.test(id), 400, 'Hanya backsound milik Anda yang bisa dihapus.');
    const f = path.join(BACKSOUND.milik, id.slice('milik/'.length));
    need(fs.existsSync(f), 404, 'Backsound ini sudah tidak ada.');
    fs.rmSync(f, { force: true });
    return { ok: true };
  }],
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
      auto: b.auto !== false,   // AUTO off: the team stops after the script and after the voice for the owner's "Lulus"
      ...pilihanAudio(b, true),
    };
    const dir = path.join(DIRS.data, 'pesanan'); fs.mkdirSync(dir, { recursive: true });
    // one file per order, never overwritten (two orders in the same second must not collide)
    let stamp = pesanan.dibuat.replace(/[-:]/g, '').replace('T', '_').replace('.', '_').slice(0, 19), n = 2;
    while (fs.existsSync(path.join(dir, `${stamp}.json`))) stamp = `${stamp.replace(/-\d+$/, '')}-${n++}`;
    fs.writeFileSync(path.join(dir, `${stamp}.json`), JSON.stringify(pesanan, null, 2), { flag: 'wx' });
    const gayaJudul = pesanan.gaya !== 'otomatis' ? (listStyles().find(g => g.nama === pesanan.gaya)?.judul.split(':')[0] || pesanan.gaya) : '';
    const what = topik.length ? topik.join('; ') : tema || 'topik bebas';
    const label = `${pesanan.jumlah} video: ${what.length > 60 ? what.slice(0, 59) + '…' : what}${gayaJudul ? ` (${gayaJudul})` : ''} · mode ${pesanan.mode}`;
    const tugas = queueProduction(`data/pesanan/${stamp}.json`, label, pesanan);
    const antrian = listJobs().filter(j => j.lane === 'produksi' && ['antri', 'jalan'].includes(j.status)).length;
    return { tugas, pesanan, antrian };
  }],
  ['POST', /^\/api\/produksi\/lanjutkan$/, () => ({ tugas: lanjutkanSemua() })],
  // "Lulus": the owner approves the script or the voice of a video that waits for it
  ['POST', /^\/api\/episode\/([^/]+)\/lulus$/, async (req, url, id) => {
    need(episodeDir(id), 404, 'Video tidak ditemukan.');
    const { tahap } = await readBody(req);
    const st = bacaStatus(id);
    need(['naskah', 'audio'].includes(tahap) && st.menunggu === tahap, 409, 'Video ini sedang tidak menunggu persetujuan untuk tahap itu.');
    need(typeof st.auto === 'boolean' ? !st.auto : true, 409, 'AUTO sedang menyala, jadi tim melanjutkan sendiri.');
    return { tugas: lulusGerbang(id, tahap) };
  }],
  // the AUTO switch of one video; switching it on while the video waits lets it go on at once
  ['POST', /^\/api\/episode\/([^/]+)\/auto$/, async (req, url, id) => {
    need(episodeDir(id), 404, 'Video tidak ditemukan.');
    const auto = (await readBody(req)).auto === true;
    ubahStatus(id, st => { st.auto = auto; });
    const tunggu = bacaStatus(id).menunggu;
    return { auto, tugas: auto && ['naskah', 'audio'].includes(tunggu) ? lulusGerbang(id, tunggu) : null };
  }],
  // the AUTO switch of an order that has not made its video yet (written into its order file)
  ['POST', /^\/api\/tugas\/([^/]+)\/auto$/, async (req, url, jobId) => {
    const j = listJobs().find(x => x.id === jobId);
    need(j && j.pesanan && ['antri', 'jalan'].includes(j.status), 404, 'Pesanan ini sudah tidak berjalan.');
    const auto = (await readBody(req)).auto === true;
    const f = path.join(ROOT, j.pesanan);
    let p; try { p = JSON.parse(fs.readFileSync(f, 'utf8')); } catch { throw new HttpError(404, 'Pesanan ini tidak ditemukan.'); }
    p.auto = auto; fs.writeFileSync(f, JSON.stringify(p, null, 2));
    ubahTugas(jobId, { auto });
    // its videos already started follow the switch too (a waiting one goes on at once when AUTO is switched on)
    for (const id of new Set([j.episode, ...(j.episodeAktifSemua || [])].filter(Boolean))) {
      if (!episodeDir(id)) continue;
      ubahStatus(id, st => { st.auto = auto; });
      const tunggu = bacaStatus(id).menunggu;
      if (auto && ['naskah', 'audio'].includes(tunggu)) lulusGerbang(id, tunggu);
    }
    return { auto };
  }],
  // Buat Video → Bedah Video: a link (JSON) or a file (PUT, small fields in the query) → a new style
  ['GET', /^\/api\/bedah$/, () => ({ bedah: daftarBedah() })],
  ['POST', /^\/api\/bedah$/, async req => {
    const b = await readBody(req);
    const url = String(b.url || '').trim();
    need(isLink(url), 400, 'Link videonya belum benar. Salin link lengkap dari YouTube, TikTok, Instagram, Facebook, atau Shopee Video.');
    const id = bedahBaru(b.untuk, b.nama, { url });
    return { tugas: queueBedah(id), id };
  }],
  ['PUT', /^\/api\/bedah$/, async (req, url) => {
    const nama = path.basename(String(url.searchParams.get('file') || ''));
    const ext = (path.extname(nama).toLowerCase().match(/^\.(mp4|mov|m4v|webm|mkv|avi)$/) || [])[0];
    need(ext, 400, 'Yang bisa dibedah hanya file video.');
    need(Number(req.headers['content-length'] || 0) <= 1024 ** 3, 413, 'File lebih dari 1 GB.');
    const id = bedahBaru(url.searchParams.get('untuk'), url.searchParams.get('nama'), { file: `video${ext}`, nama_file: nama.slice(0, 120) });
    const f = path.join(BEDAH, id, `video${ext}`);
    try { await pipeline(req, fs.createWriteStream(f)); }
    catch (e) { fs.rmSync(path.join(BEDAH, id), { recursive: true, force: true }); throw new HttpError(500, `Gagal menyimpan file: ${e.message}`); }
    return { tugas: queueBedah(id), id };
  }],
  // Buat Video → Video Talk Head / Video Produk: the owner's own recording, edited by the team.
  // 1) POST /api/rekaman makes the video's folder and keeps the order in it, 2) the page uploads the recordings
  // with PUT /api/episode/:id/bahan, 3) POST /api/rekaman/:id/mulai hands it to the team.
  ['POST', /^\/api\/rekaman$/, async req => {
    const b = await readBody(req);
    need(aiSiap(), 400, 'Asisten MotionLab belum disambungkan. Buka Pengaturan → Asisten AI.');
    need(JENIS_REKAMAN[b.jenis], 400, 'Jenis video tidak dikenal.');
    const teks = (v, n = 2000) => String(v || '').trim().slice(0, n);
    // Video Produk: only a main video, extra assets and a style; the team works out the rest from the footage.
    // Video Cerita from a script (naskah) or the owner's voice (audio): also a style, plus the script text.
    if (b.jenis === 'naskah') need(teks(b.naskah, 6000).length >= 20, 400, 'Naskahnya masih terlalu pendek.');
    const gaya = ['produk', 'naskah', 'audio'].includes(b.jenis) ? (() => { const g = String(b.gaya || '').trim(); if (!g || g === 'otomatis') return 'otomatis'; need(ID_RE.test(g) && fs.existsSync(path.join(DIRS.referensi, g, 'gaya-motlab.md')), 400, 'Gaya yang dipilih belum siap.'); return g; })() : '';
    const audio = pilihanAudio(b, b.jenis === 'naskah');   // checked before the video's folder is made
    const judul = teks(b.judul, 120) || JENIS_REKAMAN[b.jenis];
    let ep;
    try { ep = createEpisode(judul); } catch (e) { throw new HttpError(400, e.message); }
    const pesanan = {
      jenis: b.jenis, judul: teks(b.judul, 120), catatan: teks(b.catatan), ...(gaya ? { gaya } : {}),
      // Talking Head choices (from motionrev): colour mood over the style's own, and Cut & Fill
      ...(b.jenis === 'produk' ? { palet: PALET[b.palet] ? { id: b.palet, ...PALET[b.palet] } : 'gaya', font: HURUF[b.font] ? { id: b.font, ...HURUF[b.font] } : 'gaya', cut_fill: !!b.cut_fill } : {}),
      ...(b.jenis === 'naskah' ? { naskah: teks(b.naskah, 6000) } : {}),
      suara: { produk: 'otomatis', naskah: hasKey() ? 'speko' : 'tanpa suara (kunci Speko belum diisi)' }[b.jenis] || 'asli',
      speko: hasKey(), dibuat: new Date().toISOString(), auto: b.auto !== false,
      ...audio,
    };
    fs.writeFileSync(path.join(episodeDir(ep.id), 'pesanan.json'), JSON.stringify(pesanan, null, 2));
    setStatus(ep.id, 'draf', { sumber: 'rekaman', jenis: b.jenis });
    return { episode: ep.id };
  }],
  ['POST', /^\/api\/rekaman\/([^/]+)\/mulai$/, async (req, url, id) => {
    const dir = episodeDir(id); need(dir, 404, 'Video tidak ditemukan.');
    let pesanan = null;
    try { pesanan = JSON.parse(fs.readFileSync(path.join(dir, 'pesanan.json'), 'utf8')); } catch {}
    need(pesanan && JENIS_REKAMAN[pesanan.jenis], 400, 'Pesanan video ini tidak ditemukan.');
    need(!listJobs().some(j => j.episode === id && ['antri', 'jalan'].includes(j.status)), 409, 'Video ini sudah dikirim ke tim.');
    const { berkas, aset, link: linkBody } = await readBody(req);
    const list = (Array.isArray(berkas) ? berkas : []).slice(0, 5);
    // naskah needs no file; audio = one sound file in audio/; the others = recordings in footage/
    const folder = pesanan.jenis === 'audio' ? 'audio/' : 'footage/';
    // Video Produk may name its main video by a link instead: the job downloads it before the team starts
    const link = pesanan.jenis === 'produk' && !list.length ? String(linkBody || '').trim() : '';
    if (link) need(isLink(link), 400, 'Link videonya belum benar. Salin link lengkap dari YouTube, TikTok, Instagram, Facebook, atau Shopee Video.');
    else if (pesanan.jenis !== 'naskah') need(list.length && list.every(r => String(r).startsWith(folder) && materialPath(id, r)), 400, 'Rekamannya belum terunggah. Coba kirim lagi.');
    if (link) pesanan.link = link;
    // extra assets (Video Produk): videos in footage/, pictures in assets/
    const ada = r => /^(footage|assets)\/[^/\\]+$/.test(String(r)) && !String(r).split('/')[1].startsWith('.') && fs.existsSync(path.join(dir, String(r)));
    const tambahan = (Array.isArray(aset) ? aset : []).slice(0, 10);
    need(tambahan.every(ada), 400, 'Ada aset yang belum terunggah. Coba kirim lagi.');
    pesanan.berkas = list; pesanan.aset = tambahan; pesanan.episode = `konten/${id}`;
    const pdir = path.join(DIRS.data, 'pesanan'); fs.mkdirSync(pdir, { recursive: true });
    let stamp = new Date().toISOString().replace(/[-:]/g, '').replace('T', '_').replace('.', '_').slice(0, 19), n = 2;
    while (fs.existsSync(path.join(pdir, `${stamp}.json`))) stamp = `${stamp.replace(/-\d+$/, '')}-${n++}`;
    const rel = `data/pesanan/${stamp}.json`;
    fs.writeFileSync(path.join(ROOT, rel), JSON.stringify(pesanan, null, 2), { flag: 'wx' });
    fs.writeFileSync(path.join(dir, 'pesanan.json'), JSON.stringify(pesanan, null, 2));
    const nama = pesanan.judul;
    const gayaJudul = pesanan.gaya && pesanan.gaya !== 'otomatis' ? (listStyles().find(g => g.nama === pesanan.gaya)?.judul.split(':')[0] || '') : '';
    return { tugas: queueRekaman(id, rel, `${JENIS_REKAMAN[pesanan.jenis]}${nama ? `: ${nama}` : ''}${gayaJudul ? ` (${gayaJudul})` : ''}`) };
  }],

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
    // the Video Produk font picker shows each name in its own font (assets/fonts/huruf.css)
    // Buat Video → Backsound: listen before choosing
    const bs = /^\/backsound\/(bawaan|milik)(\/.+)$/.exec(pathname);
    if (bs) return serveFile(req, res, BACKSOUND[bs[1]], bs[2]);
    if (pathname.startsWith('/huruf/')) return serveFile(req, res, path.join(ROOT, 'assets', 'fonts'), pathname.slice('/huruf'.length));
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
