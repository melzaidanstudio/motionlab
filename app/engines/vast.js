// Sewa GPU dari Vast.ai (pilihan, bawaan MATI): whisper (waktu setiap kata) dijalankan di kartu grafis sewaan
// alih-alih di komputer ini. Render motlab tetap di komputer ini.
//
// Alur: cari penawaran termurah yang cocok → sewa (PUT /asks/{id}/) dengan image whisper.cpp CUDA → tunggu
// "running" → pasang kunci SSH milik aplikasi → tunggu model selesai diunduh → kirim WAV lewat scp, jalankan
// whisper-cli dengan argumen yang SAMA dengan di komputer ini, ambil JSON-nya. Mesin dipakai ulang selama masih
// menyala, lalu DIHANCURKAN (DELETE, tagihan berhenti) oleh tiga penjaga:
//   1. server aplikasi: setiap menit, kalau menganggur > diamMenit atau umur > maksJam;
//   2. penjaga di mesin sewaan itu sendiri (pakai instance_api_key yang hanya bisa mengurus mesin itu),
//      jadi tetap mati walau laptop tertidur atau aplikasi ditutup;
//   3. tombol "Matikan sekarang" di Pengaturan (juga menghancurkan sisa sewa berlabel motionlab).
// Dokumentasi: https://docs.vast.ai/api-reference/creating-instances-with-api
// Kunci API Vast ada di data/rahasia.json (VAST_API_KEY) dan hanya dikirim ke console.vast.ai.
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { DIRS, readSettings, saveSettings, readSecrets } from '../config.js';
import { which, run } from './run.js';
import { log } from '../log.js';

const API = process.env.VAST_API_URL || 'https://console.vast.ai/api/v0';   // env hanya untuk pengujian
const LABEL = 'motionlab-whisper';
const DIR = path.join(DIRS.data, 'vast');
const STATE = path.join(DIR, 'sewa.json');
const LOCK = path.join(DIR, 'sewa.lock');
const KEY = path.join(DIR, 'id_ed25519');
const REMOTE = '/root/ml';

export const GPU_BAWAAN = {
  pakai: false,                       // mati = semuanya di komputer ini seperti biasa
  maksHarga: 0.35,                    // USD per jam, termasuk penyimpanan & internet
  gpu: ['RTX_3090', 'RTX_4090', 'RTX_4080', 'RTX_A5000', 'RTX_A4000', 'L4', 'A10'],
  cudaMin: 13.0,                      // image whisper.cpp main-cuda dibangun dengan CUDA 13
  image: 'ghcr.io/ggml-org/whisper.cpp:main-cuda',
  model: 'large-v3-turbo',            // sama dengan model di komputer ini
  disk: 20,                           // GB
  diamMenit: 10,                      // dihancurkan setelah menganggur selama ini
  maksJam: 2,                         // dan paling lama hidup selama ini, apa pun yang terjadi
};

export const gpuSetelan = () => ({ ...GPU_BAWAAN, ...(readSettings().gpuSewa || {}) });
export function simpanGpuSetelan(patch) {
  const cur = gpuSetelan();
  const n = (v, lo, hi, d) => { const x = Number(v); return Number.isFinite(x) ? Math.min(hi, Math.max(lo, x)) : d; };
  const next = {
    ...cur,
    ...(patch.pakai !== undefined ? { pakai: Boolean(patch.pakai) } : {}),
    ...(patch.maksHarga !== undefined ? { maksHarga: n(patch.maksHarga, 0.05, 5, cur.maksHarga) } : {}),
    ...(patch.diamMenit !== undefined ? { diamMenit: Math.round(n(patch.diamMenit, 3, 120, cur.diamMenit)) } : {}),
    ...(patch.maksJam !== undefined ? { maksJam: n(patch.maksJam, 0.25, 12, cur.maksJam) } : {}),
  };
  saveSettings({ gpuSewa: next });
  return next;
}

const kunci = () => readSecrets().VAST_API_KEY || '';
export const adaKunci = () => Boolean(kunci());
/** Dipakai oleh whisper.js: true kalau pemilik menyalakan sewa GPU dan kuncinya ada. */
export const sewaAktif = () => gpuSetelan().pakai && adaKunci() && Boolean(which('ssh') && which('scp'));

export class VastError extends Error {}

async function vast(p, { method = 'GET', body, key = kunci(), timeout = 30000 } = {}) {
  if (!key) throw new VastError('Kunci API Vast.ai belum diisi di Pengaturan.');
  let r;
  try {
    r = await fetch(API + p, {
      method, signal: AbortSignal.timeout(timeout),
      headers: { Authorization: `Bearer ${key}`, ...(body ? { 'Content-Type': 'application/json' } : {}) },
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch { throw new VastError('Vast.ai tidak bisa dihubungi. Periksa internet.'); }
  let j = {}; try { j = await r.json(); } catch {}
  if (r.status === 401 || r.status === 403) throw Object.assign(new VastError('Kunci API Vast.ai ditolak. Periksa lagi kuncinya.'), { status: r.status });
  if (!r.ok || j.success === false) throw Object.assign(new VastError(`Vast.ai menjawab: ${j.msg || j.error || r.status}`), { status: r.status });
  return j;
}

/** Cek kunci (dipakai sebelum disimpan). Mengembalikan saldo bila Vast menyebutkannya. */
export async function cekKunci(key) {
  const u = await vast('/users/current/', { key });
  const saldo = [u.credit, u.balance].find(x => typeof x === 'number');
  return { saldo: saldo ?? null };
}

// ---------------------------------------------------------------- catatan sewa yang sedang berjalan
export function bacaSewa() { try { return JSON.parse(fs.readFileSync(STATE, 'utf8')); } catch { return null; } }
function tulisSewa(s) { fs.mkdirSync(DIR, { recursive: true }); if (s) fs.writeFileSync(STATE, JSON.stringify(s, null, 2)); else fs.rmSync(STATE, { force: true }); }
const tandaiDipakai = () => { const s = bacaSewa(); if (s) { s.terakhir = Date.now(); tulisSewa(s); } };

const satuInstance = j => (Array.isArray(j.instances) ? j.instances[0] : j.instances) || j.instance || null;
async function infoInstance(id) { return satuInstance(await vast(`/instances/${id}/`)); }

/** Hancurkan satu mesin sewaan (tagihan berhenti). Tidak melempar error kalau mesinnya sudah tidak ada. */
async function hancurkan(id, alasan) {
  try { await vast(`/instances/${id}/`, { method: 'DELETE' }); log(`Vast: mesin ${id} dihancurkan (${alasan}).`); }
  catch (e) { if (e.status !== 404) throw e; }
}

/** Matikan sewa yang tercatat, plus mesin lain berlabel motionlab yang mungkin tertinggal. */
export async function matikanSemua(alasan = 'diminta pemilik') {
  const s = bacaSewa();
  let jumlah = 0;
  if (s?.id) { await hancurkan(s.id, alasan); jumlah++; }
  tulisSewa(null);
  try {
    const j = await vast('/instances/');
    for (const i of j.instances || []) if (String(i.label || '').startsWith('motionlab') && i.id !== s?.id) { await hancurkan(i.id, `sisa: ${alasan}`); jumlah++; }
  } catch (e) { log('Vast: daftar mesin gagal dibaca', e.message); }
  return jumlah;
}

/** Dipanggil server setiap menit dan saat menyala: hancurkan sewa yang menganggur atau terlalu lama. */
export async function jagaSewa() {
  const s = bacaSewa();
  if (!s?.id || !adaKunci()) return;
  const set = gpuSetelan(), now = Date.now();
  if (fs.existsSync(LOCK) && now - fs.statSync(LOCK).mtimeMs < 20 * 60000) return;   // sedang dipakai
  const diam = now - (s.terakhir || s.dibuat), umur = now - s.dibuat;
  if (diam > set.diamMenit * 60000) { await hancurkan(s.id, `menganggur ${Math.round(diam / 60000)} menit`); tulisSewa(null); }
  else if (umur > set.maksJam * 3600000) { await hancurkan(s.id, `sudah ${(umur / 3600000).toFixed(1)} jam`); tulisSewa(null); }
}

/** Keadaan untuk Pengaturan. */
export async function keadaan({ cekSaldo = false } = {}) {
  const set = gpuSetelan(), s = bacaSewa();
  const out = { adaKunci: adaKunci(), adaSsh: Boolean(which('ssh') && which('scp')), setelan: set, sewa: null, saldo: null };
  if (!out.adaKunci) return out;
  if (s?.id) {
    let st = null;
    try { st = await infoInstance(s.id); } catch (e) { if (e.status === 404) tulisSewa(null); }
    if (st || bacaSewa()) out.sewa = { id: s.id, gpu: s.gpu, harga: s.harga, dibuat: s.dibuat, terakhir: s.terakhir, status: st?.actual_status || s.status || 'tidak diketahui' };
  }
  if (cekSaldo) { try { out.saldo = (await cekKunci(kunci())).saldo; } catch (e) { out.galat = e.message; } }
  return out;
}

// ---------------------------------------------------------------- SSH
async function pastikanKunciSsh() {
  if (fs.existsSync(KEY) && fs.existsSync(KEY + '.pub')) return fs.readFileSync(KEY + '.pub', 'utf8').trim();
  fs.mkdirSync(DIR, { recursive: true });
  const kg = which('ssh-keygen');
  if (!kg) throw new VastError('Program ssh-keygen tidak ada di komputer ini.');
  const r = await run(kg, ['-t', 'ed25519', '-N', '', '-C', 'motionlab', '-f', KEY], { timeout: 20000 });
  if (!r.ok) throw new VastError(`Kunci SSH gagal dibuat: ${r.stderr || r.error}`);
  return fs.readFileSync(KEY + '.pub', 'utf8').trim();
}

const SSH_OPT = ['-o', 'StrictHostKeyChecking=no', '-o', 'UserKnownHostsFile=/dev/null', '-o', 'BatchMode=yes', '-o', 'ConnectTimeout=20',
  '-o', 'ServerAliveInterval=15', '-o', 'LogLevel=ERROR', '-o', 'IdentitiesOnly=yes'];
const sshArgs = (s, cmd) => ['-i', KEY, '-p', String(s.port), ...SSH_OPT, `root@${s.host}`, cmd];

/** Jalankan perintah di mesin sewaan. onLine menerima setiap baris keluaran (untuk progres whisper). */
function ssh(s, cmd, { input, onLine, signal, timeout = 15 * 60000 } = {}) {
  return new Promise((resolve, reject) => {
    const child = spawn(which('ssh') || 'ssh', sshArgs(s, cmd), { windowsHide: true });
    const t = setTimeout(() => child.kill(), timeout);
    const onAbort = () => child.kill();
    signal?.addEventListener('abort', onAbort, { once: true });
    let out = '', tail = '', buf = '';
    const feed = c => { buf += c; const parts = buf.split(/\r?\n/); buf = parts.pop(); for (const l of parts) { tail = (tail + '\n' + l).slice(-800); onLine?.(l); } };
    child.stdout.setEncoding('utf8').on('data', c => { out += c; feed(c); });
    child.stderr.setEncoding('utf8').on('data', feed);
    child.on('error', e => { clearTimeout(t); reject(new VastError(`ssh tidak bisa dijalankan: ${e.message}`)); });
    child.on('close', code => {
      clearTimeout(t); signal?.removeEventListener('abort', onAbort);
      if (buf) onLine?.(buf);
      if (signal?.aborted) return reject(new Error('Dibatalkan'));
      resolve({ ok: code === 0, code, out, tail: tail.trim() });
    });
    if (input) child.stdin.end(input); else child.stdin.end();
  });
}

async function scp(s, from, to, signal) {
  const child = spawn(which('scp') || 'scp', ['-i', KEY, '-P', String(s.port), ...SSH_OPT, from, to], { windowsHide: true });
  const onAbort = () => child.kill();
  signal?.addEventListener('abort', onAbort, { once: true });
  let err = '';
  child.stderr.setEncoding('utf8').on('data', c => { err = (err + c).slice(-500); });
  const code = await new Promise(r => { child.on('close', r); child.on('error', () => r(1)); });
  signal?.removeEventListener('abort', onAbort);
  if (signal?.aborted) throw new Error('Dibatalkan');
  if (code !== 0) throw new VastError(`Kirim file ke mesin sewaan gagal: ${err.trim().split('\n').pop() || code}`);
}
const remote = (s, p) => `root@${s.host}:${p}`;

// ---------------------------------------------------------------- menyewa
const tidur = ms => new Promise(r => setTimeout(r, ms));

/** Satu proses saja yang boleh menyewa pada satu waktu (server dan worker CLI bisa berjalan bersamaan). */
async function denganKunciSewa(fn, signal) {
  fs.mkdirSync(DIR, { recursive: true });
  const t0 = Date.now();
  for (;;) {
    try { fs.writeFileSync(LOCK, String(process.pid), { flag: 'wx' }); break; }
    catch {
      let stale = true;
      try { stale = Date.now() - fs.statSync(LOCK).mtimeMs > 30 * 60000; } catch {}
      if (stale) { fs.rmSync(LOCK, { force: true }); continue; }
      if (signal?.aborted) throw new Error('Dibatalkan');
      if (Date.now() - t0 > 30 * 60000) throw new VastError('Menunggu sewa GPU terlalu lama.');
      await tidur(2000);
    }
  }
  const beat = setInterval(() => { try { fs.utimesSync(LOCK, new Date(), new Date()); } catch {} }, 60000);
  try { return await fn(); } finally { clearInterval(beat); fs.rmSync(LOCK, { force: true }); }
}

function onstart(set) {
  const m = set.model.replace(/[^\w.-]/g, '');
  return [
    `mkdir -p ${REMOTE} /models`,
    'export -p > /root/ml/env.sh',                                        // PATH & pustaka CUDA dari image, untuk sesi ssh
    `(command -v whisper-cli || ls /app/build/bin/whisper-cli) > ${REMOTE}/WHISPER 2>/dev/null`,
    `[ -s /models/ggml-${m}.bin ] || (cd /app && ./models/download-ggml-model.sh ${m} /models) > ${REMOTE}/unduh.log 2>&1`,
    `touch ${REMOTE}/terakhir`,
    `[ -s /models/ggml-${m}.bin ] && touch ${REMOTE}/SIAP || touch ${REMOTE}/GAGAL`,
  ].join('; ');
}

/** Skrip penjaga yang berjalan DI mesin sewaan: menghancurkan dirinya sendiri kalau menganggur / terlalu lama. */
const skripPenjaga = (id, ikey, set) => `#!/bin/bash
MULAI=$(date +%s)
while sleep 30; do
  NOW=$(date +%s); LAST=$(stat -c %Y ${REMOTE}/terakhir 2>/dev/null || echo $MULAI)
  if [ $((NOW-LAST)) -gt ${Math.round(set.diamMenit * 60) + 120} ] || [ $((NOW-MULAI)) -gt ${Math.round(set.maksJam * 3600) + 300} ]; then
    curl -s -X DELETE -H "Authorization: Bearer ${ikey}" ${API}/instances/${id}/ >/dev/null
  fi
done
`;

async function sewaBaru(say, signal) {
  const set = gpuSetelan();
  const pub = await pastikanKunciSsh();
  say('Mencari kartu grafis sewaan termurah di Vast.ai', `Batas harga ${set.maksHarga} USD per jam. Mesin dihancurkan otomatis setelah menganggur ${set.diamMenit} menit.`);
  const cari = await vast('/bundles/', {
    method: 'POST', body: {
      limit: 8, type: 'ondemand', verified: { eq: true }, rentable: { eq: true }, rented: { eq: false },
      gpu_name: { in: set.gpu }, num_gpus: { eq: 1 }, gpu_ram: { gte: 8000 }, reliability: { gte: 0.98 },
      cuda_max_good: { gte: set.cudaMin }, inet_down: { gte: 200 }, dph_total: { lte: set.maksHarga },
      allocated_storage: set.disk, order: [['dph_total', 'asc']],
    },
  });
  const offers = cari.offers || [];
  if (!offers.length) throw new VastError(`Tidak ada kartu grafis di bawah ${set.maksHarga} USD/jam saat ini. Naikkan batas harga di Pengaturan atau coba lagi nanti.`);

  for (const o of offers.slice(0, 3)) {
    if (signal?.aborted) throw new Error('Dibatalkan');
    let c;
    try {
      c = await vast(`/asks/${o.id}/`, { method: 'PUT', body: { image: set.image, disk: set.disk, label: LABEL, runtype: 'ssh', onstart: onstart(set), cancel_unavail: true } });
    } catch (e) { log('Vast: penawaran ditolak', o.id, e.message); continue; }
    const id = c.new_contract;
    if (!id) continue;
    const s = { id, gpu: o.gpu_name, harga: o.dph_total, dibuat: Date.now(), terakhir: Date.now(), status: 'menyewa' };
    tulisSewa(s);
    log(`Vast: menyewa ${o.gpu_name} (${o.dph_total?.toFixed?.(3)} USD/jam), mesin ${id}.`);
    try {
      say(`Menyalakan ${String(o.gpu_name).replace(/_/g, ' ')} sewaan`, `Sekitar ${o.dph_total?.toFixed?.(2)} USD per jam. Menyalakan mesin biasanya 1–5 menit.`);
      let info = null;
      const t0 = Date.now();
      while (Date.now() - t0 < 12 * 60000) {
        if (signal?.aborted) throw new Error('Dibatalkan');
        await tidur(8000);
        info = await infoInstance(id).catch(() => null);
        if (['exited', 'offline', 'unknown'].includes(info?.actual_status) && Date.now() - t0 > 90000) throw new VastError(`mesin berhenti (${info.actual_status})`);
        if (info?.actual_status === 'running' && info.ssh_host && info.ssh_port) break;
      }
      if (info?.actual_status !== 'running') throw new VastError('mesin tidak menyala dalam 12 menit');
      Object.assign(s, { host: info.ssh_host, port: info.ssh_port, status: 'running' });
      tulisSewa(s);
      await vast(`/instances/${id}/ssh`, { method: 'POST', body: { ssh_key: pub } });

      say('Menunggu model whisper selesai diunduh di mesin sewaan', 'Hanya sekali per sewa (±1,6 GB). Pekerjaan berikutnya langsung jalan selama mesin masih menyala.');
      const t1 = Date.now();
      for (;;) {
        if (signal?.aborted) throw new Error('Dibatalkan');
        if (Date.now() - t1 > 15 * 60000) throw new VastError('model whisper tidak selesai diunduh dalam 15 menit');
        const r = await ssh(s, `test -f ${REMOTE}/SIAP && echo SIAP; test -f ${REMOTE}/GAGAL && echo GAGAL; true`, { timeout: 60000 }).catch(() => ({ ok: false, out: '' }));
        if (/GAGAL/.test(r.out)) throw new VastError('model whisper gagal diunduh di mesin sewaan');
        if (/SIAP/.test(r.out)) break;
        await tidur(8000);
      }
      if (c.instance_api_key && /^[\w-]{10,200}$/.test(c.instance_api_key)) {
        await ssh(s, `cat > ${REMOTE}/jaga.sh && chmod +x ${REMOTE}/jaga.sh && (nohup setsid ${REMOTE}/jaga.sh >/dev/null 2>&1 &)`, { input: skripPenjaga(id, c.instance_api_key, set), timeout: 60000 });
      } else log('Vast: instance_api_key tidak ada, penjaga di mesin sewaan tidak dipasang (penjaga di server tetap jalan).');
      s.siap = true; s.terakhir = Date.now(); tulisSewa(s);
      return s;
    } catch (e) {
      log(`Vast: mesin ${id} gagal disiapkan (${e.message}), dihancurkan.`);
      await hancurkan(id, 'gagal disiapkan').catch(() => {});
      tulisSewa(null);
      if (e.message === 'Dibatalkan') throw e;
    }
  }
  throw new VastError('Tiga mesin sewaan berturut-turut gagal disiapkan. Coba lagi nanti.');
}

/** Mesin sewaan yang siap pakai: dipakai ulang kalau masih menyala, kalau tidak disewa baru. */
async function mesinSiap(say, signal) {
  return denganKunciSewa(async () => {
    const s = bacaSewa();
    if (s?.id && s.siap) {
      const info = await infoInstance(s.id).catch(e => (e.status === 404 ? null : { actual_status: 'running', ssh_host: s.host, ssh_port: s.port }));
      if (info?.actual_status === 'running') {
        const r = await ssh(s, `test -f ${REMOTE}/SIAP && echo SIAP`, { timeout: 60000 }).catch(() => ({ out: '' }));
        if (/SIAP/.test(r.out)) return s;
      }
      await hancurkan(s.id, 'tidak bisa dipakai lagi').catch(() => {});
      tulisSewa(null);
    }
    return sewaBaru(say, signal);
  }, signal);
}

/**
 * whisper-cli di mesin sewaan, dengan argumen yang sama seperti di komputer ini. wav = file 16 kHz mono.
 * Hasil: <base>.json di komputer ini (sama persis dengan keluaran whisper lokal).
 */
export async function whisperSewaan(wav, base, args, ctx) {
  const s = await mesinSiap((t, why) => ctx.step(t, why || '', 0.1), ctx.signal);
  const job = `job-${process.pid}-${Date.now()}`;
  tandaiDipakai();
  ctx.step('Mengirim suara ke kartu grafis sewaan', `${String(s.gpu || 'GPU').replace(/_/g, ' ')} di Vast.ai.`, 0.12);
  await scp(s, wav, remote(s, `${REMOTE}/${job}.wav`), ctx.signal);
  ctx.step('Mendengarkan dan menulis kata per kata (GPU sewaan)', 'Biasanya beberapa detik saja.', 0.15);
  const q = a => `'${String(a).replace(/'/g, `'\\''`)}'`;
  const remoteArgs = args.map(a => (a === wav ? `${REMOTE}/${job}.wav` : a === base ? `${REMOTE}/${job}` : a));
  const cmd = `source ${REMOTE}/env.sh 2>/dev/null; touch ${REMOTE}/terakhir; cd ${REMOTE} && "$(cat ${REMOTE}/WHISPER)" ${remoteArgs.map(q).join(' ')}; RC=$?; touch ${REMOTE}/terakhir; rm -f ${job}.wav; exit $RC`;
  const r = await ssh(s, cmd, {
    signal: ctx.signal, timeout: 20 * 60000,
    onLine: l => { l = l.trim(); if (!l) return; const m = /progress\s*=\s*(\d+)%/.exec(l); if (m) ctx.progress(0.15 + 0.8 * Number(m[1]) / 100); else ctx.line(l); },
  });
  if (!r.ok) throw new VastError(`whisper di mesin sewaan berhenti dengan kode ${r.code}. ${r.tail.split('\n').slice(-2).join(' ')}`);
  await scp(s, remote(s, `${REMOTE}/${job}.json`), base + '.json', ctx.signal);
  ssh(s, `rm -f ${REMOTE}/${job}.json`, { timeout: 30000 }).catch(() => {});
  tandaiDipakai();
}

/** Uji dari Pengaturan: sewa (atau pakai yang ada) lalu tanya nvidia-smi. Mesin tetap dihancurkan oleh penjaga. */
export async function ujiSewa(ctx) {
  const s = await mesinSiap((t, why) => ctx.step(t, why || '', 0.2), ctx.signal);
  tandaiDipakai();
  const r = await ssh(s, `source ${REMOTE}/env.sh 2>/dev/null; touch ${REMOTE}/terakhir; nvidia-smi --query-gpu=name,memory.total --format=csv,noheader`, { timeout: 60000 });
  return { gpu: r.out.trim() || s.gpu, harga: s.harga };
}
