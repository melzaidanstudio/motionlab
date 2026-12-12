// Keeps heavy work (rendering a video, shrinking it to the Shorts/Reels standard) from taking the whole laptop.
// The work runs inside tools/terbatas/terbatas.exe: a Windows job object that hard-caps the CPU use of the program AND
// everything it starts (Chrome, ffmpeg) at `batasCpuRender` % of the whole computer (data/settings.json).
// The owner first asked for 80% on 2026-11-27, then lifted it the same day ("batasan render 80% saya cabut, boleh
// maksimal proses"): the default is now 100 = no cap. Setting `batasCpuRender` below 100 turns the cap back on.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { ROOT, readSettings } from '../config.js';

const HELPER = path.join(ROOT, 'tools', 'terbatas', 'terbatas.exe');

/** CPU cap in percent (10–100); 100 = no cap. */
export function batasCpu() {
  const v = Number(readSettings().batasCpuRender ?? 100);
  return Number.isFinite(v) ? Math.max(10, Math.min(100, Math.round(v))) : 100;
}

/**
 * How many scenes motlab renders at once. Each one is its own Chrome, so more of them fill the allowed CPU share
 * instead of leaving it idle; the cap keeps the total at batasCpu(). `paralelRender` in settings overrides.
 * Auto: one per 2 threads of the allowed share, at most 3, and ~1.5 GB free memory each.
 * Measured 2026-11-28 on this laptop (i5-10300H + GTX 1650, full render of a 16-scene, 92 s video): 2 at once 115 s,
 * 3 at once 73–75 s, 4 at once 106–126 s, 6 at once 270 s. Chrome draws on the GPU, so past 3 the scenes only fight
 * over it. 3 is the fastest, so "use the laptop to the maximum" means 3, not more.
 */
export function paralelRender() {
  const set = Number(readSettings().paralelRender);
  if (Number.isInteger(set) && set >= 1 && set <= 8) return set;
  const threads = os.availableParallelism() * batasCpu() / 100;
  return Math.max(1, Math.min(3, Math.floor(threads / 2), Math.floor(os.freemem() / 1.5e9)));
}

/**
 * spawn(), but inside the helper: the CPU cap (none at 100) and HIGH priority for the render and everything it starts
 * (Chrome, its GPU process, ffmpeg), so a render is not slowed by the AI team writing scripts at the same time
 * (owner, 2026-12-08: "maksimalkan kinerja CPU dan GPU saat render, agar cepat waktunya").
 * Falls back to a plain spawn when the helper is missing.
 */
export function spawnTerbatas(file, args = [], opts = {}) {
  const persen = batasCpu();
  if (process.platform === 'win32' && fs.existsSync(HELPER)) return spawn(HELPER, [String(persen), file, ...args], opts);
  return spawn(file, args, opts);
}
