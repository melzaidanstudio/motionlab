// Small helpers to find and run the engine programs without a console window.
import fs from 'node:fs';
import path from 'node:path';
import { execFile } from 'node:child_process';

/** Full path of a program on PATH (like `where`), or null. */
export function which(name) {
  const exts = path.extname(name) || process.platform !== 'win32' ? [''] : (process.env.PATHEXT || '.EXE;.CMD;.BAT').split(';').map(e => e.toLowerCase());   // Mac/Linux: no extensions
  for (const dir of (process.env.PATH || '').split(path.delimiter)) {
    if (!dir) continue;
    for (const ext of exts) {
      const p = path.join(dir.replace(/"/g, ''), name + ext);
      try { if (fs.statSync(p).isFile()) return p; } catch {}
    }
  }
  return null;
}

/** First existing file among the candidates, or null. */
export function firstExisting(list) {
  for (const p of list) { try { if (p && fs.statSync(p).isFile()) return p; } catch {} }
  return null;
}

/** Run a program and collect its output. Never throws. */
export function run(file, args = [], { timeout = 20000, cwd } = {}) {
  return new Promise(resolve => {
    const t0 = Date.now();
    execFile(file, args, { timeout, cwd, windowsHide: true, encoding: 'utf8', maxBuffer: 8 * 1024 * 1024 },
      (err, stdout = '', stderr = '') => resolve({
        ok: !err, code: err ? (err.code ?? 1) : 0, stdout: String(stdout), stderr: String(stderr),
        error: err ? (err.killed ? `berhenti setelah ${timeout / 1000} detik` : err.message) : null, ms: Date.now() - t0,
      }));
  });
}

/**
 * Re-read PATH from the registry (machine + user), so programs installed after Windows started the
 * launching process (Explorer, a terminal) are still found. Keeps anything already on PATH.
 */
export async function refreshPath() {
  if (process.platform !== 'win32') return;
  const read = async key => {
    const r = await run('reg', ['query', key, '/v', 'Path'], { timeout: 5000 });
    const m = /Path\s+REG_(?:EXPAND_)?SZ\s+(.*)/i.exec(r.stdout || '');
    return m ? m[1].trim().replace(/%([^%]+)%/g, (all, v) => process.env[v] ?? all) : '';
  };
  const [machine, user] = await Promise.all([
    read('HKLM\\SYSTEM\\CurrentControlSet\\Control\\Session Manager\\Environment'),
    read('HKCU\\Environment'),
  ]);
  // Registry order first (machine, then user — what a fresh login gets), so e.g. a real Python comes before the
  // Microsoft Store "python" stub in WindowsApps. Entries only the launching process had are kept at the end.
  const seen = new Set(), out = [];
  for (const d of [...machine.split(path.delimiter), ...user.split(path.delimiter), ...(process.env.PATH || '').split(path.delimiter)]) {
    const k = d.trim().replace(/[\\/]+$/, '').toLowerCase();
    if (k && !seen.has(k)) { seen.add(k); out.push(d.trim()); }
  }
  process.env.PATH = out.join(path.delimiter);
}

export const firstLine = s => (s || '').split(/\r?\n/).find(l => l.trim())?.trim() || '';
