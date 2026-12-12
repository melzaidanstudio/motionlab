// Episodes: one video = one folder in konten/ = one motlab project, plus motionlab's own status.json.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DIRS } from './config.js';

const TEMPLATE = path.join(path.dirname(fileURLToPath(import.meta.url)), 'templates', '01-judul.html');
export const ID_RE = /^[\w.-]{1,80}$/;

export const STATUS = {   // plain words for every state an episode can be in
  draf: 'Draf', riset: 'Riset ide', naskah: 'Menulis naskah', 'cek-fakta': 'Cek fakta', suara: 'Membuat suara',
  adegan: 'Menyusun adegan', render: 'Sedang dibuat MP4', qc: 'Periksa mutu', 'siap-upload': 'Siap diunggah',
  diunggah: 'Sudah diunggah', gagal: 'Gagal',
};

/** Absolute folder of an episode, or null when the id is not a real episode. */
export function episodeDir(id) {
  if (!ID_RE.test(id || '')) return null;
  const dir = path.join(DIRS.konten, id);
  return fs.existsSync(path.join(dir, 'project.json')) ? dir : null;
}

const readJson = (f, fallback) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return fallback; } };
const writeJson = (f, v) => fs.writeFileSync(f, JSON.stringify(v, null, 2));

/** The newest rendered MP4 in out/, or null. */
function latestVideo(dir) {
  const out = path.join(dir, 'out');
  let best = null;
  try {
    for (const f of fs.readdirSync(out)) {
      if (!f.toLowerCase().endsWith('.mp4')) continue;
      const st = fs.statSync(path.join(out, f));
      if (!best || st.mtimeMs > best.mtimeMs) best = { file: f, mtimeMs: st.mtimeMs, size: st.size };
    }
  } catch {}
  return best;
}

const countFiles = d => { try { return fs.readdirSync(d).filter(f => !f.startsWith('.')).length; } catch { return 0; } };

export function readEpisode(id) {
  const dir = episodeDir(id);
  if (!dir) return null;
  const st = readJson(path.join(dir, 'status.json'), {});
  const proj = readJson(path.join(dir, 'project.json'), {});
  const vid = latestVideo(dir);
  const thumb = fs.existsSync(path.join(dir, 'out', 'thumb.jpg'));
  const meta = readJson(path.join(dir, 'posting', 'meta.json'), null);
  const cover = fs.existsSync(path.join(dir, 'posting', 'cover.jpg'));
  // how long the team took: from the folder's start to "siap-upload" (status.selesai, else the posting file's time)
  let lama = null;
  if (st.sumber === 'produksi' && ['siap-upload', 'diunggah'].includes(st.status) && st.dibuat) {
    let end = st.selesai ? Date.parse(st.selesai) : NaN;
    if (!Number.isFinite(end)) { try { end = fs.statSync(path.join(dir, 'posting', 'meta.json')).mtimeMs; } catch {} }
    const start = Date.parse(st.dibuat);
    if (Number.isFinite(start) && Number.isFinite(end) && end > start) lama = Math.max(1, Math.round((end - start) / 60000));
  }
  // the owner's approval gates (pesanan "auto"): AUTO on = the team goes on by itself; off = it stops after the
  // script (menunggu "naskah") and after the voice (menunggu "audio") until the owner presses "Lulus"
  const pesanan = readJson(path.join(dir, 'pesanan.json'), {});
  const auto = typeof st.auto === 'boolean' ? st.auto : pesanan.auto !== false;
  const menunggu = ['naskah', 'audio'].includes(st.menunggu) ? st.menunggu : '';
  let tinjau = null;   // what the owner reviews before pressing "Lulus"
  if (menunggu === 'naskah') {
    const sc = readJson(path.join(dir, 'script.json'), {});
    tinjau = { naskah: (Array.isArray(sc.narasi) ? sc.narasi.map(n => n?.teks || '').filter(Boolean) : []) };
  } else if (menunggu === 'audio') {
    const wav = ['narasi.wav', 'narasi.mp3'].find(f => fs.existsSync(path.join(dir, 'audio', f)));
    tinjau = { suara: wav ? `/konten/${encodeURIComponent(id)}/audio/${wav}?v=${Math.round(fs.statSync(path.join(dir, 'audio', wav)).mtimeMs)}` : null };
  }
  return {
    id, judul: st.judul || id, status: st.status || 'draf', auto, menunggu, tinjau, acc: Array.isArray(st.acc) ? st.acc : [], statusLabel: STATUS[st.status || 'draf'] || st.status,
    dibuat: st.dibuat || null, diperbarui: st.diperbarui || null, alasan: st.alasan || '', sumber: st.sumber || 'manual',
    adegan: (proj.scenes || []).length, fps: proj.fps || 30,
    bahan: { footage: countFiles(path.join(dir, 'footage')), audio: countFiles(path.join(dir, 'audio')), assets: countFiles(path.join(dir, 'assets')) },
    video: vid ? { url: `/konten/${encodeURIComponent(id)}/out/${encodeURIComponent(vid.file)}`, nama: vid.file, ukuran: vid.size, waktu: new Date(vid.mtimeMs).toISOString() } : null,
    gambar: thumb ? `/konten/${encodeURIComponent(id)}/out/thumb.jpg?v=${Math.round(fs.statSync(path.join(dir, 'out', 'thumb.jpg')).mtimeMs)}` : null,
    posting: meta ? { caption: meta.caption || '', hashtag: Array.isArray(meta.hashtag) ? meta.hashtag : [], jadwal: meta.jadwal || '', catatan: meta.catatan || '' } : null,
    cover: cover ? `/konten/${encodeURIComponent(id)}/posting/cover.jpg` : null,
    catatan: st.catatan || '',
    lama_menit: lama, mode: st.mode || '',
    render_detik: Number(readJson(path.join(dir, 'out', 'render.json'), {}).detik) || null,   // last render's time (motlab.js)
    repliz: (() => {   // social-media schedules sent through Repliz (posting/repliz.json)
      const r = readJson(path.join(dir, 'posting', 'repliz.json'), null);
      const k = (r?.kiriman || []).filter(x => x.status !== 'dihapus');
      if (!k.length) return null;
      return { platform: [...new Set(k.map(x => x.platform))], waktu: k.map(x => x.waktu).sort()[0], menunggu: k.filter(x => x.status === 'pending').length, gagal: k.filter(x => x.status === 'error').length, terkirim: k.filter(x => x.status === 'success').length };
    })(),
    folder: dir,
  };
}

export function listEpisodes() {
  let names = [];
  try { names = fs.readdirSync(DIRS.konten, { withFileTypes: true }).filter(d => d.isDirectory()).map(d => d.name); } catch {}
  return names.map(readEpisode).filter(Boolean)
    .sort((a, b) => String(b.diperbarui || b.dibuat || b.id).localeCompare(String(a.diperbarui || a.dibuat || a.id)));
}

export function setStatus(id, status, extra = {}) {
  const dir = episodeDir(id);
  if (!dir) return null;
  const f = path.join(dir, 'status.json');
  const st = { ...readJson(f, {}), ...extra, status, diperbarui: new Date().toISOString() };
  if (status !== 'gagal') delete st.alasan;
  writeJson(f, st);
  return readEpisode(id);
}

const slugify = s => s.toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40) || 'video';

/** A new empty 9:16 episode with one title scene. */
export function createEpisode(judul) {
  judul = String(judul || '').trim().slice(0, 120);
  if (!judul) throw new Error('Judul video belum diisi.');
  const d = new Date(), tgl = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  let id = `${tgl}_${slugify(judul)}`, n = 2;
  while (fs.existsSync(path.join(DIRS.konten, id))) id = `${tgl}_${slugify(judul)}-${n++}`;
  const dir = path.join(DIRS.konten, id);
  for (const sub of ['scenes', 'audio', 'footage', 'assets', 'out']) fs.mkdirSync(path.join(dir, sub), { recursive: true });
  const scene = fs.readFileSync(TEMPLATE, 'utf8').replace('__JUDUL__', JSON.stringify(judul).replace(/</g, '\\u003c'));
  fs.writeFileSync(path.join(dir, 'scenes', '01-judul.html'), scene);
  writeJson(path.join(dir, 'project.json'), { fps: 30, scenes: ['scenes/01-judul.html'], audio: [] });
  const now = d.toISOString();
  writeJson(path.join(dir, 'status.json'), { judul, status: 'draf', dibuat: now, diperbarui: now, sumber: 'manual' });
  return readEpisode(id);
}

// ---------------------------------------------------------------- materials (bahan)
const KIND = [
  [/\.(mp4|mov|webm|mkv|m4v|avi)$/i, 'footage'],
  [/\.(wav|mp3|m4a|aac|ogg|flac)$/i, 'audio'],
  [/\.(png|jpe?g|webp|gif|svg|glb|gltf|fbx|obj|ttf|otf|woff2?)$/i, 'assets'],
];
export const MAX_UPLOAD = 4 * 1024 ** 3;   // 4 GB per file

/** Where an uploaded file goes, or an error message. */
export function uploadTarget(id, name) {
  const dir = episodeDir(id);
  if (!dir) return { error: 'Video tidak ditemukan.' };
  const clean = path.basename(String(name || '')).replace(/[<>:"/\\|?*\x00-\x1f]/g, '_').slice(0, 120);
  const kind = KIND.find(([re]) => re.test(clean))?.[1];
  if (!clean || !kind) return { error: 'Jenis file ini belum didukung. Yang bisa: video, suara/musik, gambar, font, model 3D.' };
  let file = path.join(dir, kind, clean), n = 2;
  const ext = path.extname(clean), base = clean.slice(0, clean.length - ext.length);
  while (fs.existsSync(file)) file = path.join(dir, kind, `${base}-${n++}${ext}`);
  return { file, kind, nama: path.basename(file) };
}

/** Absolute path of a material given as "footage/name.mp4" or "audio/name.wav", or null if it is not one. */
export function materialPath(id, rel) {
  const dir = episodeDir(id);
  const m = /^(footage|audio)\/([^/\\]+)$/.exec(String(rel || ''));
  if (!dir || !m || m[2].startsWith('.')) return null;
  const file = path.join(dir, m[1], m[2]);
  return fs.existsSync(file) && fs.statSync(file).isFile() ? file : null;
}

/** A new file next to the materials, never overwriting: footage/<base>-<suffix>.mp4, -2, -3 ... */
export function newMaterial(id, kind, base, suffix, ext) {
  const dir = episodeDir(id);
  const stem = `${base.replace(/\.[^.]+$/, '').replace(/[<>:"/\\|?*\x00-\x1f]/g, '_').slice(0, 80)}-${suffix}`;
  let file = path.join(dir, kind, `${stem}${ext}`), n = 2;
  while (fs.existsSync(file)) file = path.join(dir, kind, `${stem}-${n++}${ext}`);
  return file;
}

const KIND_LABEL = { footage: 'Rekaman', audio: 'Suara & musik', assets: 'Gambar & lainnya' };
export function listMaterials(id) {
  const dir = episodeDir(id);
  if (!dir) return null;
  return Object.entries(KIND_LABEL).map(([kind, label]) => {
    let files = [];
    try {
      files = fs.readdirSync(path.join(dir, kind)).filter(f => !f.startsWith('.') && !f.endsWith('.upload') && !/\.part\.[^.]+$/.test(f))
        .map(f => ({ nama: f, rel: `${kind}/${f}`, ukuran: fs.statSync(path.join(dir, kind, f)).size, url: `/konten/${encodeURIComponent(id)}/${kind}/${encodeURIComponent(f)}` }));
    } catch {}
    return { jenis: kind, label, files };
  });
}

// ---------------------------------------------------------------- delete = move to data/sampah (can be undone)
const BIN = path.join(DIRS.data, 'sampah');
const pindah = (from, to) => {
  try { fs.renameSync(from, to); }
  catch (e) {
    if (!['EPERM', 'EBUSY', 'EACCES', 'EXDEV'].includes(e.code)) throw e;
    fs.cpSync(from, to, { recursive: true });               // a file is held open (e.g. by the preview): copy, then remove
    try { fs.rmSync(from, { recursive: true, force: true }); }
    catch { fs.rmSync(to, { recursive: true, force: true }); throw Object.assign(new Error('Video ini sedang dibuka. Tutup Editor atau pemutar videonya, lalu coba lagi.'), { kode: 'SIBUK' }); }
  }
};
/** Move an episode folder to the bin. Returns the bin folder name, or null when the episode does not exist. */
export function trashEpisode(id) {
  const dir = episodeDir(id);
  if (!dir) return null;
  fs.mkdirSync(BIN, { recursive: true });
  const name = `${id}__${Date.now()}`;
  pindah(dir, path.join(BIN, name));
  return name;
}
/** Bring the newest binned copy of an episode back. */
export function restoreEpisode(id) {
  let names = [];
  try { names = fs.readdirSync(BIN).filter(n => n.startsWith(id + '__')).sort(); } catch {}
  const name = names.pop();
  if (!name) return null;
  const target = path.join(DIRS.konten, id);
  if (fs.existsSync(target)) throw Object.assign(new Error('Sudah ada video dengan nama yang sama.'), { kode: 'ADA' });
  pindah(path.join(BIN, name), target);
  return readEpisode(id);
}
