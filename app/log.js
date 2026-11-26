// The server runs without a console (started from MotionLab.vbs), so everything goes to a file too.
import fs from 'node:fs';
import path from 'node:path';
import { DIRS } from './config.js';

const FILE = path.join(DIRS.log, 'server.log');
const MAX = 2 * 1024 * 1024;

try { if (fs.statSync(FILE).size > MAX) fs.renameSync(FILE, FILE + '.1'); } catch {}

export function log(...parts) {
  const line = `[${new Date().toISOString()}] ${parts.map(p => (p instanceof Error ? p.stack : typeof p === 'string' ? p : JSON.stringify(p))).join(' ')}`;
  try { fs.appendFileSync(FILE, line + '\n'); } catch {}
  if (process.stdout.isTTY) console.log(line);
}
