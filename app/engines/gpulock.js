// One GPU (4 GB) for everyone: renders and whisper from the app AND from parallel team workers take turns through a
// lock file. A lock whose process is gone, or that is very old, is taken over.
import fs from 'node:fs';
import path from 'node:path';
import { DIRS } from '../config.js';

const LOCK = path.join(DIRS.data, 'gpu.lock');
const STALE_MS = 25 * 60 * 1000;

function alive(pid) { try { process.kill(pid, 0); return true; } catch (e) { return e.code === 'EPERM'; } }

function tryTake(siapa) {
  try {
    fs.writeFileSync(LOCK, JSON.stringify({ pid: process.pid, siapa, mulai: Date.now() }), { flag: 'wx' });
    return true;
  } catch {
    let cur = null;
    try { cur = JSON.parse(fs.readFileSync(LOCK, 'utf8')); } catch {}
    if (!cur || !alive(cur.pid) || Date.now() - cur.mulai > STALE_MS) {   // left behind by a crash: take it over
      try { fs.rmSync(LOCK, { force: true }); } catch {}
      return false;   // try again next round (another waiter may win the race; that is fine)
    }
    return false;
  }
}

export function holder() { try { return JSON.parse(fs.readFileSync(LOCK, 'utf8')); } catch { return null; } }

/**
 * Run fn while holding the GPU. onWait(holder) is called once when we have to wait.
 * maxWaitMs: give up with an error whose code is 'ANTRE' (the CLI turns it into exit 75 so the team retries).
 */
export async function withGpu(siapa, fn, { onWait, maxWaitMs = Infinity, signal } = {}) {
  const t0 = Date.now(); let told = false;
  while (!tryTake(siapa)) {
    if (signal?.aborted) throw new Error('Dibatalkan');
    if (!told) { told = true; onWait?.(holder()); }
    if (Date.now() - t0 > maxWaitMs) throw Object.assign(new Error('GPU sedang dipakai pekerjaan lain'), { code: 'ANTRE' });
    await new Promise(r => setTimeout(r, 1500));
  }
  const release = () => { try { const h = holder(); if (h?.pid === process.pid) fs.rmSync(LOCK, { force: true }); } catch {} };
  process.once('exit', release);
  try { return await fn(); } finally { release(); process.removeListener('exit', release); }
}
