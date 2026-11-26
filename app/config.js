// Paths and settings shared by the server and the engines.
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const PORT = 8766;                      // Studio Konten keeps 8765
export const STUDIO_KONTEN_PORT = 8765;
export const MOTLAB_VIEWER_PORT = 4173;
export const VERSION = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8')).version;

export const DIRS = {
  web: path.join(ROOT, 'web'),
  data: path.join(ROOT, 'data'),
  log: path.join(ROOT, 'data', 'log'),
  konten: path.join(ROOT, 'konten'),
  referensi: path.join(ROOT, 'referensi'),
  kits: path.join(ROOT, 'assets', 'kits'),
  claude: path.join(ROOT, 'data', 'claude-app'),   // the app's own Claude home: no personal memory, connectors or login of this laptop
};
for (const d of Object.values(DIRS)) fs.mkdirSync(d, { recursive: true });

const HOME = os.homedir();
const LOCAL = process.env.LOCALAPPDATA || path.join(HOME, 'AppData', 'Local');
const APPDATA = process.env.APPDATA || path.join(HOME, 'AppData', 'Roaming');

// Defaults that match how this computer was set up. Anything in data/settings.json wins.
const DEFAULTS = {
  whisperBin: path.join(HOME, 'tools', 'whisper.cpp', 'bin', 'whisper-cli.exe'),
  whisperModel: process.env.WHISPER_MODEL || path.join(HOME, 'tools', 'whisper.cpp', 'models', 'ggml-large-v3-turbo.bin'),
  // motlab ships inside the app folder, so it works whether or not anything else installed it globally
  motlabDir: fs.existsSync(path.join(ROOT, 'tools', 'motlab-cli', 'bin', 'motlab.js')) ? path.join(ROOT, 'tools', 'motlab-cli') : path.join(APPDATA, 'npm', 'node_modules', '@motlab', 'cli'),
  studioKontenDir: path.join(LOCAL, 'StudioKontenPribadi'),
  chrome: process.env.CHROME || '',
};

const SETTINGS_FILE = path.join(DIRS.data, 'settings.json');

export function readSettings() {
  try { return { ...DEFAULTS, ...JSON.parse(fs.readFileSync(SETTINGS_FILE, 'utf8')) }; }
  catch { return { ...DEFAULTS }; }
}

export function saveSettings(patch) {
  const cur = (() => { try { return JSON.parse(fs.readFileSync(SETTINGS_FILE, 'utf8')); } catch { return {}; } })();
  const next = { ...cur, ...patch };
  fs.writeFileSync(SETTINGS_FILE, JSON.stringify(next, null, 2));
  return { ...DEFAULTS, ...next };
}

// ---------------------------------------------------------------- secrets (API keys): only this server reads them
const SECRET_FILE = path.join(DIRS.data, 'rahasia.json');
export function readSecrets() { try { return JSON.parse(fs.readFileSync(SECRET_FILE, 'utf8')); } catch { return {}; } }
export function saveSecret(name, value) {
  const s = readSecrets();
  if (value) s[name] = String(value).trim(); else delete s[name];
  fs.writeFileSync(SECRET_FILE, JSON.stringify(s, null, 2));
}

// ---------------------------------------------------------------- brand (identity of the account), see docs/KONTRAK.md §3
const BRAND_FILE = path.join(DIRS.data, 'brand.json');
export const BRAND_DEFAULT = {
  akun: '', nama_brand: '', niche: '', target_penonton: '', pilar_konten: [],
  produksi: { video_per_hari: 1, durasi_target_detik: [35, 75], batas_maks_detik: 90, bahasa: 'id', kalimat_pembuka: '', kalimat_penutup: '' },
  sosmed: { maks_hashtag: 5, hashtag_tetap: [], cta_penutup: '', slot_upload_wib: { 'senin-jumat': ['12:00', '19:30'], 'sabtu-minggu': ['10:00', '19:00'] } },
  visual: { accent: '#0f766e', highlight: '#facc15', bg: '#f0fdfa' },
  suara: { voice: 'Autonoe', gaya: 'ceria', arahan: '' },
};
const merge = (a, b) => {
  if (Array.isArray(a) || typeof a !== 'object' || a === null) return b === undefined ? a : b;
  const out = { ...a };
  for (const k of Object.keys(b || {})) out[k] = merge(a[k], b[k]);
  return out;
};
export function readBrand() {
  let b = {};
  try { b = JSON.parse(fs.readFileSync(BRAND_FILE, 'utf8')); } catch {}
  return merge(BRAND_DEFAULT, b);
}
export function saveBrand(patch) {
  const next = merge(readBrand(), patch);
  fs.writeFileSync(BRAND_FILE, JSON.stringify(next, null, 2));
  return next;
}
if (!fs.existsSync(BRAND_FILE)) fs.writeFileSync(BRAND_FILE, JSON.stringify(BRAND_DEFAULT, null, 2));

export const EDGE = [
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
];

export const CHROME_CANDIDATES = [
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
  path.join(LOCAL, 'Google', 'Chrome', 'Application', 'chrome.exe'),
];
