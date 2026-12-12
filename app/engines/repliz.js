// Repliz (https://docs.repliz.com/api): schedule finished videos to the owner's social accounts.
// Keys (Access Key + Secret Key) live in data/rahasia.json and are only read here, never by the team.
// Flow per video: upload MP4 (+ cover) to Repliz Storage (init -> PUT presigned -> complete),
// then one schedule per chosen account. What was sent is kept in <episode>/posting/repliz.json.
import fs from 'node:fs';
import path from 'node:path';
import { readSecrets } from '../config.js';

const BASE = 'https://api.repliz.com';
export const PLATFORM = {
  tiktok: 'TikTok', instagram: 'Instagram', youtube: 'YouTube', facebook: 'Facebook', threads: 'Threads',
  linkedin: 'LinkedIn', twitter: 'X', pinterest: 'Pinterest', shopee: 'Shopee', whatsapp: 'WhatsApp', telegram: 'Telegram',
};
const VIDEO_OK = new Set(['tiktok', 'instagram', 'youtube', 'facebook', 'threads', 'linkedin', 'twitter']);

export const hasKeys = () => { const s = readSecrets(); return Boolean(s.REPLIZ_ACCESS_KEY && s.REPLIZ_SECRET_KEY); };

/** Errors carry a plain Indonesian sentence for the owner. */
export class ReplizError extends Error { constructor(msg, status) { super(msg); this.status = status; } }

function auth(keys) {
  const s = keys || readSecrets();
  const a = s.access ?? s.REPLIZ_ACCESS_KEY, b = s.secret ?? s.REPLIZ_SECRET_KEY;
  if (!a || !b) throw new ReplizError('Repliz belum dihubungkan. Isi kuncinya di Pengaturan.', 400);
  return 'Basic ' + Buffer.from(`${a}:${b}`).toString('base64');
}

function plain(status, body) {
  const msg = String(body?.message || body?.error || '').toLowerCase();
  if (status === 401) return 'Repliz menolak kunci ini. Salin lagi Access Key dan Secret Key dari Repliz → Setting → Public API.';
  if (status === 402 || /storage/.test(msg)) return 'Ruang simpan Repliz tidak cukup. Tambahkan add-on Storage di Repliz, atau hapus file lama di sana.';
  if (status === 403 || /plan|tier|upgrade/.test(msg)) return 'Paket Repliz Anda belum bisa menjadwalkan lewat aplikasi lain. Penjadwalan butuh paket Premium atau Gold.';
  if (status === 404) return 'Data ini tidak ditemukan di Repliz (mungkin sudah dihapus di sana).';
  if (status === 429) return 'Repliz sedang sibuk. Coba lagi sebentar lagi.';
  return `Repliz belum bisa memproses permintaan ini${body?.message ? ` (${String(body.message).slice(0, 160)})` : ''}.`;
}

async function call(method, p, { body, keys, signal } = {}) {
  let res;
  try {
    res = await fetch(BASE + p, {
      method, signal,
      headers: { Authorization: auth(keys), Accept: 'application/json', ...(body ? { 'Content-Type': 'application/json' } : {}) },
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch (e) {
    if (signal?.aborted) throw e;
    throw new ReplizError('Tidak bisa tersambung ke Repliz. Periksa internet Anda.', 502);
  }
  if (res.status === 204) return null;
  const text = await res.text();
  let data = null; try { data = text ? JSON.parse(text) : null; } catch { data = { message: text.slice(0, 200) }; }
  if (!res.ok) throw new ReplizError(plain(res.status, data), res.status);
  return data;
}

export const me = keys => call('GET', '/public/me', { keys });

let cache = { t: 0, akun: null };
/** Connected accounts, newest first, cached for 5 minutes. */
export async function accounts({ fresh = false, keys } = {}) {
  if (!fresh && !keys && cache.akun && Date.now() - cache.t < 300000) return cache.akun;
  const out = [];
  for (let page = 1; page <= 5; page++) {
    const r = await call('GET', `/public/account?page=${page}&limit=100`, { keys });
    for (const a of r?.docs || []) out.push({
      id: a._id || a.id, nama: a.name || a.username || '', username: a.username || '', jenis: a.type,
      platform: PLATFORM[a.type] || a.type, foto: a.picture || '', terhubung: a.isConnected !== false, bisaVideo: VIDEO_OK.has(a.type),
    });
    if (!r?.hasNextPage) break;
  }
  if (!keys) cache = { t: Date.now(), akun: out };
  return out;
}
export const forgetAccounts = () => { cache = { t: 0, akun: null }; };

/** Upload one local file to Repliz Storage; returns its public URL. */
/** Storage space in bytes: { total, terpakai, sisa, file }. */
export async function ruang() {
  const r = await call('GET', '/public/storage/statistic');
  return { total: r?.usage?.total ?? 0, terpakai: r?.usage?.used ?? 0, sisa: r?.usage?.free ?? 0, file: r?.file?.total ?? 0 };
}

export async function upload(file, mimetype, { signal, onProgress } = {}) {
  const size = fs.statSync(file).size;
  const init = await call('POST', '/public/storage/file/init', { body: { filename: path.basename(file), size, mimetype }, signal });
  if (!init?.upload || !init?.id) throw new ReplizError('Repliz tidak memberi tempat untuk mengunggah file.', 502);
  onProgress?.(0.1);
  const put = await fetch(init.upload, { method: 'PUT', headers: { 'Content-Type': mimetype, 'Content-Length': String(size) }, body: fs.readFileSync(file), signal });
  if (!put.ok) throw new ReplizError('Video gagal terkirim ke Repliz. Coba lagi.', put.status);
  onProgress?.(0.9);
  await call('POST', `/public/storage/file/${init.id}/complete`, { body: {}, signal });
  return { id: init.id, url: init.url };
}

/** "2026-11-29 10:00 WIB" -> ISO with offset; null when it can't be read. */
export function jadwalToIso(s) {
  const m = /^(\d{4}-\d{2}-\d{2})[ T](\d{1,2}):(\d{2})\s*(WIB|WITA|WIT)?/i.exec(String(s || '').trim());
  if (!m) return null;
  const off = { WIB: '+07:00', WITA: '+08:00', WIT: '+09:00' }[(m[4] || 'WIB').toUpperCase()];
  const iso = `${m[1]}T${m[2].padStart(2, '0')}:${m[3]}:00${off}`;
  return Number.isFinite(Date.parse(iso)) ? iso : null;
}

/** Longest post text each platform accepts (Instagram refused 2,408: "maximum ... is 2,200"). */
export const BATAS_TEKS = { instagram: 2200, tiktok: 2200, threads: 500, youtube: 5000, linkedin: 3000 };

/**
 * The text as it is posted: caption, then the hashtags once. A hashtag block already at the end of the caption
 * (scripts often include one) is merged into the list instead of being posted twice.
 */
export function teksUnggahan(caption, hashtag) {
  let c = String(caption || '').replace(/\r/g, '').trimEnd();
  let ekor = [];
  const m = /\n+((?:#[^\s#]+[ \t]*)+)$/u.exec(c);
  if (m) { ekor = m[1].trim().split(/\s+/); c = c.slice(0, m.index).trimEnd(); }
  const seen = new Set(), tags = [];
  for (const h of [...(hashtag || []), ...ekor]) {
    const t = '#' + String(h).trim().replace(/^#+/, '');
    if (t.length > 1 && !seen.has(t.toLowerCase())) { seen.add(t.toLowerCase()); tags.push(t); }
  }
  return { teks: [c, tags.join(' ')].filter(Boolean).join('\n\n'), tags };
}

/** null when the text fits this account's platform, else a plain sentence for the owner. */
export function cekPanjangTeks(akun, caption, hashtag) {
  const batas = BATAS_TEKS[akun.jenis];
  const n = teksUnggahan(caption, hashtag).teks.length;
  if (!batas || n <= batas) return null;
  return `Keterangan terlalu panjang untuk ${akun.platform} (${n.toLocaleString('id-ID')} huruf, batasnya ${batas.toLocaleString('id-ID')}). Pendekkan dulu keterangannya, lalu jadwalkan lagi.`;
}

/** YouTube title for a series episode: parts share one title, so add "Part N" (before a trailing #Shorts) unless it is already there.
 *  Owner asked for this on 10 Dec 2026: same-titled parts looked like repeats on the channel. */
export function judulBerpart(judul, part, maks = 100) {
  let t = String(judul || '').trim();
  const n = Number(part);
  if (!n || /\bpart\s*\d+/i.test(t)) return t;
  const m = /\s*#shorts\s*$/i.exec(t);
  if (m) t = t.slice(0, m.index).trim();
  const ekor = ` | Part ${n}${m ? ' #Shorts' : ''}`;
  // too long: drop a trailing "(…)" aside first, then cut words, so the part number always shows
  if (t.length + ekor.length > maks) t = t.replace(/\s*\([^()]*\)$/, '');
  if (t.length + ekor.length > maks) t = t.slice(0, maks - ekor.length).replace(/\s+\S*$/, '');
  return t + ekor;
}

/** One schedule for one account. */
function scheduleBody({ akun, judul, part, caption, hashtag, videoUrl, coverUrl, waktu, ai }) {
  if (akun.jenis === 'youtube') judul = judulBerpart(judul, part);
  const { teks: description, tags: semua } = teksUnggahan(caption, hashtag);
  const tags = semua.map(h => h.slice(1));
  return {
    title: String(judul || '').slice(0, akun.jenis === 'youtube' ? 100 : 90),
    description, topic: '', type: 'video',
    medias: [{ type: 'video', url: videoUrl, thumbnail: coverUrl || '', customThumbnail: Boolean(coverUrl), alt: '' }],
    additionalInfo: { isAiGenerated: Boolean(ai), isDraft: false, isShareToFeed: true, privacy: 'public', tags: tags.slice(0, 15), firstComment: '' },
    replies: [], scheduleAt: waktu,
  };
}
export function createSchedule(f, signal) {
  return call('POST', '/public/schedule', { signal, body: { ...scheduleBody(f), accountId: f.akun.id } });
}
/** Replace a pending schedule's content (every field is replaced; same fields as createSchedule). */
export function updateSchedule(jadwalId, f, signal) {
  return call('PUT', `/public/schedule/${encodeURIComponent(jadwalId)}`, { signal, body: scheduleBody(f) });
}

export const getSchedule = id => call('GET', `/public/schedule/${encodeURIComponent(id)}`);
export const removeSchedule = id => call('DELETE', `/public/schedule/${encodeURIComponent(id)}`);
/** Remove an uploaded file from Repliz Storage. Its URL stops working, so only call it when no schedule still needs it. */
export const removeFile = id => call('DELETE', `/public/storage/file/${encodeURIComponent(id)}`);
