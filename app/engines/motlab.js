// The motlab engine: its viewer (shown inside the Editor page), rendering a video to MP4, and still images.
// Everything goes through the motlab command line (node bin/motlab.js ...), which is its stable interface.
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { readSettings, DIRS } from '../config.js';
import { which, run } from './run.js';
import { spawnTerbatas, paralelRender } from './batas.js';
import { backsoundEpisode } from '../backsound.js';

const FIRST_PORT = 4173, LAST_PORT = 4190;
const bin = () => path.join(readSettings().motlabDir, 'bin', 'motlab.js');

/** Ends a process and everything it started (Chrome), which child.kill() does not do on Windows. */
export function killTree(pid) {
  if (!pid) return;
  if (process.platform !== 'win32') { try { process.kill(pid, 'SIGTERM'); } catch {} return; }   // Mac / Linux: no taskkill
  spawn('taskkill', ['/pid', String(pid), '/T', '/F'], { windowsHide: true, stdio: 'ignore' }).on('error', () => {});
}

/** The running viewer { port, url, workspace } or null. */
export async function findViewer() {
  for (let port = FIRST_PORT; port <= LAST_PORT; port++) {
    const r = await fetch(`http://127.0.0.1:${port}/__motlab/editor`, { signal: AbortSignal.timeout(600) }).then(x => x.json()).catch(() => null);
    if (r?.motlab === 'editor') return { port, url: `http://127.0.0.1:${port}`, workspace: r.workspace, pid: r.pid };
  }
  return null;
}

/** Start the viewer in the background (listing motionlab's konten folder) unless one already runs. */
export async function ensureViewer() {
  const v = await findViewer();
  if (v) return v;
  const r = await run(process.execPath, [bin(), 'start'], { timeout: 40000, cwd: DIRS.konten });
  const started = await findViewer();
  if (!started) throw Object.assign(new Error(`Viewer motlab tidak mau menyala. ${(r.stderr || r.stdout || r.error || '').trim().slice(-300)}`),
    { saran: 'Coba tutup aplikasi lalu buka lagi. Kalau tetap gagal, lihat file ~/.motlab/viewer.log.' });
  return started;
}

/** Register an episode in the viewer and return the address of its editor page. */
export async function openInViewer(dir) {
  const v = await ensureViewer();
  const r = await fetch(`${v.url}/open`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ file: path.join(dir, 'project.json') }) });
  if (!r.ok) throw new Error(`Viewer menolak membuka video ini: ${(await r.text()).slice(0, 200)}`);
  const { url } = await r.json();
  return `${v.url}${url}`;
}

/**
 * Render an episode to out/<folder>.mp4, telling ctx what is happening in plain words.
 * Resolves with the MP4 path. Cancelled through ctx.signal.
 */
export function renderEpisode(dir, ctx, { scale = 1 } = {}) {
  return new Promise((resolve, reject) => {
    const proj = JSON.parse(fs.readFileSync(path.join(dir, 'project.json'), 'utf8'));
    const scenes = proj.scenes || [], total = scenes.length;
    if (!total) return reject(new Error('Video ini belum punya adegan.'));
    // Parts motlab renders: every scene, plus a transition before each scene that declares one.
    const parts = total + scenes.slice(1).filter(s => s && typeof s === 'object' && s.transition).length;
    const out = path.join(dir, 'out', `${path.basename(dir)}.mp4`);
    let last = '';
    const mulai = Date.now();
    const say = (text, why, p) => { if (text === last) { if (p !== undefined) ctx.progress(p); return; } last = text; ctx.step(text, why, p); };
    say('Menyalakan Chrome untuk menggambar video', `Video punya ${total} adegan. Setiap frame digambar lalu disimpan sebagai MP4.`, 0.02);

    // inside the laptop's CPU cap (batas.js), with enough scenes at once to use the allowed share
    const child = spawnTerbatas(process.execPath, [bin(), 'render', dir, out, '--scale', String(scale), '--parallel', String(paralelRender())], { cwd: dir, windowsHide: true });
    const onAbort = () => killTree(child.pid);
    ctx.signal.addEventListener('abort', onAbort, { once: true });

    let partsDone = 0, saved = null, errText = '', buf = '';
    const partDone = () => {
      partsDone++;
      const p = 0.05 + 0.85 * partsDone / parts;
      if (partsDone >= parts) say('Menggabungkan semua adegan dan suara', 'Hampir selesai: bagian-bagian video disatukan jadi satu file MP4.', 0.92);
      else ctx.progress(p);
    };
    const handle = raw => {
      const l = raw.replace(/\r/g, '').trim();
      if (!l) return;
      ctx.line(l);
      let m;
      if ((m = l.match(/^Scene (\d+)\/(\d+): (.+?)( \(cached\)| \(no cached part.*\))?$/))) {
        if (m[4] === ' (cached)') {
          say(`Adegan ${m[1]} dari ${m[2]} tidak berubah`, 'Memakai hasil sebelumnya, jadi tidak perlu digambar ulang.');
          partDone();
        } else say(`Menggambar adegan ${m[1]} dari ${m[2]}`, `File adegan: ${m[3]}`, 0.05 + 0.85 * partsDone / parts);
      } else if ((m = l.match(/^Transition (\d+) to (\d+).*?( \(cached\))?$/))) {
        say(`Membuat transisi adegan ${m[1]} ke ${m[2]}`, 'Perpindahan halus antar adegan.');
        if (m[3]) partDone();
      } else if ((m = l.match(/^Rendering (\d+) more parts, (\d+) at a time/))) {
        say(`Menggambar ${m[1]} bagian lain, ${m[2]} sekaligus`, 'Beberapa adegan digambar bersamaan supaya lebih cepat.');
      } else if (/^probe /i.test(l)) {
        say('Mengukur kecepatan pengode video', 'Hanya sekali di komputer ini, supaya render berikutnya memakai cara tercepat.');
      } else if ((m = l.match(/^SAVED (.+?) \(/))) {
        if (path.resolve(m[1]) === path.resolve(out)) saved = m[1];
        else partDone();                                   // one part (scene or transition) finished
      } else if (/^FAILED:/.test(l)) {
        errText = l.replace(/^FAILED:\s*/, '');
      }
    };
    const feed = chunk => { buf += chunk; const parts = buf.split(/\n/); buf = parts.pop(); parts.forEach(handle); };
    child.stdout.setEncoding('utf8').on('data', feed);
    child.stderr.setEncoding('utf8').on('data', feed);
    child.on('error', e => reject(new Error(`motlab tidak bisa dijalankan: ${e.message}`)));
    child.on('close', code => {
      ctx.signal.removeEventListener('abort', onAbort);
      if (buf) handle(buf);
      if (ctx.signal.aborted) return reject(new Error('Dibatalkan'));
      if (code === 0 && fs.existsSync(out)) {
        // owner's standard: Shorts/Reels size (see STANDAR in ffmpeg.js); dynamic import avoids a load cycle
        const file = saved || out;
        // how long this render took, shown on the video's card (episodes.js → render_detik)
        const catat = () => { try { fs.writeFileSync(path.join(dir, 'out', 'render.json'), JSON.stringify({ detik: Math.round((Date.now() - mulai) / 1000), selesai: new Date().toISOString() })); } catch {} };
        // the backsound the owner chose in Buat Video (pesanan.json "backsound"), looped under the whole video
        const musik = async m => {
          const bs = backsoundEpisode(dir);
          if (!bs) return;
          const tmp = file.replace(/\.mp4$/i, '.musik.part.mp4');
          try {
            await m.addMusic(file, bs.file, tmp, { volume: bs.volume, fade: true }, { ...ctx, step: () => say('Menambahkan backsound', `${bs.nama}, volume ${Math.round(bs.volume * 100)}%. Diputar ulang sepanjang video dan mengecil pelan di akhir.`, 0.93), progress: () => {} });
            fs.renameSync(tmp, file);
          } catch (e) { fs.rmSync(tmp, { force: true }); if (ctx.signal.aborted) throw e; ctx.line?.(`backsound gagal: ${e.message}`); }
        };
        return import('./ffmpeg.js').then(async m => {
          await musik(m);
          say('Mengecilkan ukuran video ke standar Shorts/Reels', 'Gambarnya tetap tajam di HP, filenya jauh lebih kecil.', 0.95);
          return m.standarVideo(file, { signal: ctx.signal });
        }).then(() => { catat(); resolve(file); }, e => {
          if (ctx.signal.aborted) return reject(new Error('Dibatalkan'));
          ctx.line?.(`standar video gagal: ${e.message}`);
          catat();
          resolve(file);   // the full-size render is still a good video
        });
      }
      reject(Object.assign(new Error(errText || `motlab berhenti dengan kode ${code}.`),
        { saran: 'Buka "Lihat langkah" untuk rinciannya, atau minta Claude memperbaiki adegannya.' }));
    });
  });
}

/** A still image of the first scene (used as the episode's thumbnail before it is rendered). */
export async function sceneStill(dir, t, outJpg, signal) {
  const proj = JSON.parse(fs.readFileSync(path.join(dir, 'project.json'), 'utf8'));
  const first = proj.scenes?.[0];
  const file = typeof first === 'string' ? first : first?.file;
  if (!file) throw new Error('Video ini belum punya adegan.');
  const tmp = path.join(dir, 'out', '_still');
  fs.rmSync(tmp, { recursive: true, force: true });
  const child = run(process.execPath, [bin(), 'stills', path.join(dir, file), tmp, String(t), '--format', 'jpg'], { timeout: 90000, cwd: dir });
  const r = await child;
  if (signal?.aborted) throw new Error('Dibatalkan');
  const got = fs.existsSync(tmp) ? fs.readdirSync(tmp).find(f => f.endsWith('.jpg')) : null;
  if (!r.ok || !got) throw new Error(`Gambar contoh gagal dibuat: ${(r.stderr || r.error || '').trim().slice(-200)}`);
  await shrinkJpg(path.join(tmp, got), outJpg);
  fs.rmSync(tmp, { recursive: true, force: true });
}

/** A frame from a rendered MP4, as the episode's thumbnail. */
export async function videoThumb(mp4, outJpg) {
  const ff = which('ffmpeg');
  if (!ff) return false;
  const r = await run(ff, ['-y', '-loglevel', 'error', '-ss', '1', '-i', mp4, '-frames:v', '1', '-vf', 'scale=540:-2', '-q:v', '4', outJpg], { timeout: 30000 });
  return r.ok;
}

async function shrinkJpg(src, dst) {
  const ff = which('ffmpeg');
  const r = ff ? await run(ff, ['-y', '-loglevel', 'error', '-i', src, '-vf', 'scale=540:-2', '-q:v', '4', dst], { timeout: 30000 }) : { ok: false };
  if (!r.ok) fs.copyFileSync(src, dst);
}

/** Length in seconds of a media file, via ffprobe. */
export async function duration(file) {
  const fp = which('ffprobe');
  if (!fp) return null;
  const r = await run(fp, ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file], { timeout: 20000 });
  const d = parseFloat(r.stdout);
  return Number.isFinite(d) ? d : null;
}
