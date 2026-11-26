// Checks every engine motionlab depends on. Each check returns
// { id, nama, status: 'ok'|'warn'|'err', detail, saran? }.
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import net from 'node:net';
import { readSettings, CHROME_CANDIDATES, STUDIO_KONTEN_PORT, MOTLAB_VIEWER_PORT } from '../config.js';
import { which, firstExisting, run, firstLine } from './run.js';
import { aiConfig, aiSiap, jenisKunci } from '../asisten.js';

const item = (id, nama, status, detail, saran) => ({ id, nama, status, detail, ...(saran ? { saran } : {}) });
const mb = n => `${(n / 1024 / 1024).toFixed(0)} MB`;

export function portOpen(port, host = '127.0.0.1') {
  return new Promise(resolve => {
    const s = net.connect({ port, host });
    s.setTimeout(400);
    s.once('connect', () => { s.destroy(); resolve(true); });
    s.once('timeout', () => { s.destroy(); resolve(false); });
    s.once('error', () => resolve(false));
  });
}

async function checkNode() {
  const major = Number(process.versions.node.split('.')[0]);
  return major >= 24
    ? item('node', 'Node.js', 'ok', `v${process.versions.node}`)
    : item('node', 'Node.js', 'err', `v${process.versions.node} (motlab butuh 24 atau lebih baru)`, 'winget install OpenJS.NodeJS');
}

async function checkMotlab(s) {
  const bin = path.join(s.motlabDir, 'bin', 'motlab.js');
  if (!fs.existsSync(bin)) return item('motlab', 'motlab', 'err', 'Tidak ditemukan', 'npm install -g @motlab/cli lalu npx @motlab/cli setup');
  const r = await run(process.execPath, [bin, 'version']);
  const viewer = await portOpen(MOTLAB_VIEWER_PORT);
  return r.ok
    ? item('motlab', 'motlab', 'ok', `v${firstLine(r.stdout)} · viewer ${viewer ? `jalan di port ${MOTLAB_VIEWER_PORT}` : 'belum jalan (dinyalakan otomatis nanti)'}`)
    : item('motlab', 'motlab', 'err', `Gagal dijalankan: ${r.error}`);
}

async function checkChrome(s) {
  const p = firstExisting([s.chrome, ...CHROME_CANDIDATES]);
  return p ? item('chrome', 'Google Chrome', 'ok', p) : item('chrome', 'Google Chrome', 'err', 'Tidak ditemukan (motlab merender dengan Chrome)', 'winget install Google.Chrome');
}

async function checkFf(id) {
  const p = which(id);
  if (!p) return item(id, id, 'err', 'Tidak ada di PATH', 'winget install Gyan.FFmpeg');
  const r = await run(p, ['-version']);
  const v = firstLine(r.stdout).match(/version (\S+)/)?.[1] || '?';
  return r.ok ? item(id, id, 'ok', `versi ${v}`) : item(id, id, 'err', `Gagal dijalankan: ${r.error}`);
}

async function checkWhisper(s) {
  const bin = firstExisting([s.whisperBin, which('whisper-cli')]);
  if (!bin) return item('whisper', 'whisper.cpp', 'err', 'whisper-cli.exe tidak ditemukan', 'Atur lokasinya di data/settings.json (whisperBin)');
  let model;
  try { model = fs.statSync(s.whisperModel); } catch {}
  if (!model) return item('whisper', 'whisper.cpp', 'warn', `Program ada, tapi model tidak ditemukan: ${s.whisperModel}`);
  const hasCuda = fs.existsSync(path.join(path.dirname(bin), 'ggml-cuda.dll'));
  return item('whisper', 'whisper.cpp', 'ok', `${hasCuda ? 'versi GPU (CUDA)' : 'versi CPU'} · model ${path.basename(s.whisperModel)} (${mb(model.size)})`);
}

async function checkGpu() {
  const smi = which('nvidia-smi');
  if (!smi) return item('gpu', 'GPU NVIDIA', 'warn', 'nvidia-smi tidak ada. Whisper dan render memakai CPU (lebih lambat).');
  const r = await run(smi, ['--query-gpu=name,memory.total,memory.used,driver_version', '--format=csv,noheader,nounits']);
  if (!r.ok) return item('gpu', 'GPU NVIDIA', 'warn', `nvidia-smi gagal: ${r.error}`);
  const [name, total, used, driver] = firstLine(r.stdout).split(',').map(x => x.trim());
  return item('gpu', 'GPU NVIDIA', 'ok', `${name} · VRAM ${used}/${total} MB terpakai · driver ${driver}`);
}

async function checkPython() {
  // Skip the Microsoft Store stub in WindowsApps: it opens the Store instead of running Python.
  const p = (process.env.PATH || '').split(path.delimiter)
    .filter(d => d && !/WindowsApps/i.test(d))
    .map(d => path.join(d, 'python.exe')).find(f => fs.existsSync(f));
  if (!p) return item('python', 'Python 3', 'warn', 'Tidak ditemukan (dipakai script bantu skill motlab)', 'winget install Python.Python.3.12');
  const r = await run(p, ['-c', 'import sys,numpy,scipy,PIL;print(sys.version.split()[0])']);
  if (r.ok) return item('python', 'Python 3', 'ok', `v${firstLine(r.stdout)} · numpy, scipy, Pillow ada`);
  const v = await run(p, ['--version']);
  return item('python', 'Python 3', 'warn', `${firstLine(v.stdout || v.stderr)} · paket numpy/scipy/Pillow belum lengkap`, 'python -m pip install numpy scipy pillow');
}

async function checkStudioKonten(s) {
  const ada = fs.existsSync(path.join(s.studioKontenDir, 'tools', 'app.py'));
  const jalan = await portOpen(STUDIO_KONTEN_PORT);
  if (!ada) return item('studio', 'Studio Konten', 'warn', 'Folder tidak ditemukan (motionlab tetap bisa jalan)');
  return item('studio', 'Studio Konten', 'ok', `Terpasang · ${jalan ? `sedang jalan di port ${STUDIO_KONTEN_PORT}` : 'tidak sedang jalan'} · motionlab memakai port terpisah`);
}

function checkDisk() {
  try {
    const st = fs.statfsSync(os.homedir());
    const free = (st.bavail * st.bsize) / 1024 ** 3;
    return item('disk', 'Ruang disk', free < 10 ? 'warn' : 'ok', `${free.toFixed(1)} GB kosong di drive C:`, free < 10 ? 'Render dan footage butuh ruang. Kosongkan beberapa GB.' : undefined);
  } catch (e) { return item('disk', 'Ruang disk', 'warn', `Tidak bisa dibaca: ${e.message}`); }
}

/** Every check, in the order the window shows them. `guna` says in plain words what the engine is for,
 *  `proses` what the app is doing while it checks. */
export const CHECKS = [
  { id: 'node', nama: 'Node.js', guna: 'Menjalankan aplikasi motionlab ini.', proses: 'Memeriksa versi Node.js', run: () => checkNode() },
  { id: 'motlab', nama: 'motlab', guna: 'Mesin pembuat video: menyusun adegan dan merender MP4.', proses: 'Menjalankan motlab untuk melihat versinya', run: s => checkMotlab(s) },
  { id: 'chrome', nama: 'Google Chrome', guna: 'Dipakai motlab untuk menggambar setiap frame video.', proses: 'Mencari Google Chrome', run: s => checkChrome(s) },
  { id: 'ffmpeg', nama: 'ffmpeg', guna: 'Memotong, menggabung, dan menambah suara ke video.', proses: 'Menjalankan ffmpeg', run: () => checkFf('ffmpeg') },
  { id: 'ffprobe', nama: 'ffprobe', guna: 'Memeriksa apakah file video utuh dan berapa durasinya.', proses: 'Menjalankan ffprobe', run: () => checkFf('ffprobe') },
  { id: 'whisper', nama: 'whisper.cpp', guna: 'Mengubah suara jadi teks untuk subtitle.', proses: 'Mencari program whisper dan modelnya', run: s => checkWhisper(s) },
  { id: 'gpu', nama: 'Kartu grafis (GPU)', guna: 'Mempercepat whisper dan render.', proses: 'Membaca kartu grafis NVIDIA', run: () => checkGpu() },
  { id: 'python', nama: 'Python 3', guna: 'Menjalankan script bantu (efek suara, lembar contoh gambar).', proses: 'Memeriksa Python dan paketnya', run: () => checkPython() },
  { id: 'studio', nama: 'Studio Konten', guna: 'Aplikasi lama Anda. motionlab berjalan di sampingnya.', proses: 'Memeriksa Studio Konten', run: s => checkStudioKonten(s) },
  { id: 'disk', nama: 'Ruang penyimpanan', guna: 'Tempat menyimpan footage dan hasil render.', proses: 'Menghitung ruang kosong di drive C:', run: () => checkDisk() },
  { id: 'claude', nama: 'Claude', guna: 'Otak tim agent dan teman chat di aplikasi.', proses: 'Menghubungi Claude untuk cek login (bisa sampai 1 menit)', run: () => claudeStatus() },
];

/** The list of checks without running them, so the window can show what it is about to do. */
export const checkList = () => CHECKS.map(({ id, nama, guna, proses }) => ({ id, nama, guna, proses }));

/** Run one check by id. */
export async function runCheck(id) {
  const c = CHECKS.find(x => x.id === id);
  if (!c) return null;
  try { return { ...(await c.run(readSettings())), nama: c.nama, guna: c.guna }; }
  catch (e) { return item(c.id, c.nama, 'err', `Pemeriksaan gagal: ${e.message}`); }
}

/** All checks at once. */
export async function engineStatus() {
  return Promise.all(CHECKS.map(c => runCheck(c.id)));
}

// ---------------------------------------------------------------- Claude Code (the brain of the agent team)
export function claudeExe() {
  return which('claude') || firstExisting([
    path.join(os.homedir(), '.local', 'bin', 'claude.exe'),
    path.join(process.env.APPDATA || '', 'npm', 'claude.cmd'),
  ]);
}

export async function claudeStatus() {
  const exe = claudeExe();
  if (!exe) return item('claude', 'Claude Code', 'err', 'Belum terpasang di komputer ini', 'irm https://claude.ai/install.ps1 | iex');
  const ver = await run(exe, ['--version'], { timeout: 30000 });
  if (!ver.ok) return item('claude', 'Claude Code', 'err', `Ada tapi gagal dijalankan: ${ver.error}`);
  // the app's own AI: a key in Pengaturan → Asisten AI, never this laptop's own Claude login
  const c = aiConfig();
  if (!aiSiap(c)) return item('claude', 'Asisten MotionLab (Claude)', 'warn', `${firstLine(ver.stdout)} · belum disambungkan`, 'Pengaturan → Asisten AI');
  const cara = { login: 'akun Claude', kunci: jenisKunci(c.key) === 'langganan' ? 'kunci langganan' : 'kunci API', '9router': `9router ${c.base}`, server: `server ${c.base}` }[c.mode];
  return item('claude', 'Asisten MotionLab (Claude)', 'ok', `${firstLine(ver.stdout)} · tersambung lewat ${cara}, folder sendiri`);
}
