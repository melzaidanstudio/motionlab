// The agent team: runs `claude -p "/produksi ..."` headless in the studio folder and turns its stream-json
// output into plain-language steps for the "Sedang dikerjakan" bar and Pantau.
import path from 'node:path';
import { spawn } from 'node:child_process';
import { ROOT } from '../config.js';
import { claudeExe } from './status.js';
import { killTree } from './motlab.js';
import { aiConfig, aiSiap, envFor, setLoginOk, NO_MCP, cocokkanMuse, simpanMuseModel, museModel } from '../asisten.js';

// ---------------------------------------------------------------- the app's own AI ("Asisten MotionLab"), see app/asisten.js
export function claudeEnv(extra = {}) {
  const c = aiConfig();
  if (!aiSiap(c)) throw Object.assign(new Error('Asisten MotionLab belum disambungkan.'), { kode: 'NO_AI', saran: 'Buka Pengaturan → Asisten AI.' });
  return envFor(c, extra);
}

// ---- "Masuk dengan akun Claude": `claude auth login` inside the app's own folder; the browser opens for the owner
let login = null;   // { child, url, out, selesai, kode }
export function mulaiLogin() {
  const exe = claudeExe();
  if (!exe) throw new Error('Claude Code belum terpasang di komputer ini. Minta bantuan teknisi.');
  if (login?.child && login.selesai === null) killTree(login.child.pid);
  const child = spawn(exe, ['auth', 'login', '--claudeai'], { cwd: ROOT, windowsHide: true, env: envFor({ mode: 'login' }), stdio: ['pipe', 'pipe', 'pipe'] });
  const L = login = { child, url: '', out: '', selesai: null, kode: null };
  const read = c => {
    L.out = (L.out + c).slice(-4000);
    const m = /https:\/\/\S+/.exec(L.out.replace(/\x1b\[[0-9;]*m/g, ''));
    if (m && !L.url) L.url = m[0].replace(/[)\].,'"]+$/, '');
  };
  child.stdout.setEncoding('utf8').on('data', read);
  child.stderr.setEncoding('utf8').on('data', read);
  child.on('error', () => { L.selesai = 'gagal'; });
  child.on('close', code => { L.kode = code; L.selesai = code === 0 ? 'ok' : 'gagal'; if (code === 0) setLoginOk(true); });
  setTimeout(() => { if (L.selesai === null) killTree(child.pid); }, 10 * 60000);   // give up after 10 minutes
  return new Promise(res => setTimeout(() => res({ url: L.url }), 4000));            // the login page opens by itself; the link is a fallback
}
/** A code copied from the login page, for when the browser could not hand it back by itself. */
export function kirimKodeLogin(kode) {
  if (!login?.child || login.selesai !== null) throw new Error('Proses masuk sudah selesai. Tekan "Masuk dengan akun Claude" lagi.');
  login.child.stdin.write(String(kode).trim() + '\n');
}
function runAuth(args) {
  return new Promise(resolve => {
    const exe = claudeExe(); if (!exe) return resolve({ ok: false, out: '' });
    const child = spawn(exe, ['auth', ...args], { cwd: ROOT, windowsHide: true, env: envFor({ mode: 'login' }) });
    let out = ''; const t = setTimeout(() => killTree(child.pid), 60000);
    child.stdout.setEncoding('utf8').on('data', c => { out += c; });
    child.on('error', () => { clearTimeout(t); resolve({ ok: false, out }); });
    child.on('close', code => { clearTimeout(t); resolve({ ok: code === 0, out }); });
  });
}
/** Is the app's own Claude login active? { masuk, email, paket, sedangMasuk, url } */
export async function statusLogin() {
  const r = await runAuth(['status']);
  let st = {}; try { st = JSON.parse(r.out || '{}'); } catch {}
  const masuk = Boolean(st.loggedIn);
  setLoginOk(masuk);
  const paket = { max: 'Max', pro: 'Pro', team: 'Team', enterprise: 'Enterprise' }[st.subscriptionType] || st.subscriptionType || '';
  return { masuk, email: st.email || st.account?.email || '', paket, sedangMasuk: login?.selesai === null, url: login?.selesai === null ? login.url : '' };
}
export async function keluarLogin() { await runAuth(['logout']); setLoginOk(false); }

export const ALLOWED_TOOLS = [
  'WebSearch', 'WebFetch', 'Read', 'Edit', 'Write', 'Glob', 'Grep', 'Agent', 'Task', 'Skill',
  'Bash(node *)', 'Bash(python *)', 'Bash(ffmpeg *)', 'Bash(ffprobe *)', 'Bash(mkdir *)', 'Bash(cp *)', 'Bash(mv *)',
  'Bash(ls *)', 'Bash(cat *)', 'Bash(head *)', 'Bash(tail *)', 'Bash(grep *)', 'Bash(find *)', 'Bash(echo *)',
  'Bash(date *)', 'Bash(wc *)',
].join(',');

const PERAN = {
  'pencari-ide': 'Pencari ide', 'penulis-naskah': 'Penulis naskah', 'pemeriksa-fakta': 'Pemeriksa fakta',
  'sutradara-motlab': 'Sutradara', 'editor-qc': 'Editor mutu', 'tim-sosmed': 'Tim media sosial', 'general-purpose': 'Asisten',
};
const PERAN_KERJA = {
  'pencari-ide': 'mencari topik dan sumbernya', 'penulis-naskah': 'menulis naskah', 'pemeriksa-fakta': 'memeriksa setiap klaim ke sumber aslinya',
  'sutradara-motlab': 'membuat suara, adegan, dan video', 'editor-qc': 'memeriksa mutu video', 'tim-sosmed': 'menulis caption, hashtag, dan sampul',
};

const short = (s, n = 140) => { s = String(s || '').replace(/\s+/g, ' ').trim(); return s.length > n ? s.slice(0, n - 1) + '…' : s; };
const host = u => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch { return short(u, 40); } };
const epOf = s => (/konten[\\/]+(\d{4}-\d{2}-\d{2}_[\w.-]+)/.exec(String(s || '')) || [])[1] || null;

/** One tool call → a plain-language step, or null when it is not worth showing. */
export function describe(name, input = {}) {
  const f = String(input.file_path || input.path || '').replace(/\\/g, '/');
  const base = path.posix.basename(f);
  switch (name) {
    case 'Agent': case 'Task': {
      const who = input.subagent_type;
      return [`${PERAN[who] || who || 'Anggota tim'} mulai bekerja${input.description ? `: ${short(input.description, 80)}` : ''}`,
        PERAN_KERJA[who] ? `Tugasnya: ${PERAN_KERJA[who]}.` : ''];
    }
    case 'WebSearch': return [`Mencari sumber: "${short(input.query, 80)}"`, 'Setiap fakta di video harus punya sumber yang bisa dibuka.'];
    case 'WebFetch': return [`Membaca sumber dari ${host(input.url)}`, ''];
    case 'Skill': return input.skill ? [`Membuka panduan ${input.skill}`, ''] : null;
    case 'Write': case 'Edit': {
      if (base === 'status.json' || base === 'log_produksi.md') return null;
      const map = { 'script.json': 'Menulis naskah', '01_riset.md': 'Menulis hasil riset', '03_cek-fakta.md': 'Menulis hasil cek fakta',
        '04_qc.md': 'Menulis hasil periksa mutu', 'meta.json': 'Menulis caption dan hashtag', 'project.json': 'Mengatur urutan adegan dan suara' };
      if (map[base]) return [map[base], ''];
      if (/\/scenes\/.*\.html$/.test(f)) return [`Menyusun adegan ${base.replace(/\.html$/, '')}`, 'Adegan digambar dengan kode, frame demi frame.'];
      return null;
    }
    case 'Bash': {
      const c = String(input.command || '');
      if (/app\/cli\/suara\.js|app\\cli\\suara\.js/.test(c)) return ['Membuat suara narasi dan mengukur waktu setiap kata', 'Suara dari Speko, lalu whisper mencatat kapan setiap kata diucapkan supaya caption pas.'];
      if (/app\/cli\/render\.js|app\\cli\\render\.js/.test(c)) return ['Membuat file MP4', 'Chrome menggambar setiap frame. Biasanya 1–3 menit.'];
      if (/app[\\/]cli[\\/]repliz\.js/.test(c)) {
        const sub = (/repliz\.js"?\s+(\w+)/.exec(c) || [])[1];
        const label = { akun: 'Melihat akun media sosial', siap: 'Melihat video yang siap diunggah', cek: 'Memeriksa jadwal di Repliz', batal: 'Membatalkan jadwal di Repliz' }[sub]
          || (sub === 'jadwal' ? (/--uji/.test(c) ? 'Memeriksa rencana jadwal' : 'Menjadwalkan video di Repliz') : 'Menghubungi Repliz');
        return [label, ''];
      }
      if (/motlab\.js"?\s+stills/.test(c)) return ['Mengambil gambar diam untuk diperiksa', 'Memastikan tulisan dan gambar tidak terpotong atau tertutup.'];
      if (/ffprobe/.test(c)) return ['Memeriksa file video', ''];
      return null;
    }
    default: return null;
  }
}

/**
 * Run the team with a slash command (e.g. "/produksi pesanan=data/pesanan/x.json"). ctx is a job context.
 * Resolves with the team's final report text.
 */
export function runTeam(prompt, ctx, { model } = {}) {
  const t0 = Date.now();   // wall-clock time: Claude's own duration_ms only counts the last turn
  return new Promise((resolve, reject) => {
    const exe = claudeExe();
    if (!exe) return reject(Object.assign(new Error('Claude Code belum terpasang.'), { saran: 'Lihat menu Pengaturan.' }));
    let env;
    try { env = claudeEnv({ CLAUDE_CODE_PRINT_BG_WAIT_CEILING_MS: '0', PYTHONUTF8: '1' }); } catch (e) { return reject(e); }
    const args = ['-p', prompt, '--permission-mode', 'acceptEdits', '--permission-prompts', 'none',
      '--output-format', 'stream-json', '--verbose', '--allowedTools', ALLOWED_TOOLS,
      '--disallowedTools', 'Bash(*rahasia*),Read(**/rahasia.json)',   // the API keys file is never for the team
      ...(model ? ['--model', model] : []), ...NO_MCP];
    const child = spawn(exe, args, {
      cwd: ROOT, windowsHide: true, env,
    });
    const onAbort = () => killTree(child.pid);
    ctx.signal.addEventListener('abort', onAbort, { once: true });

    let buf = '', last = '', final = null, errTail = '';
    const say = (t, d = '') => { if (!t || t === last) return; last = t; ctx.step(t, d); };
    const handle = line => {
      if (!line.trim()) return;
      let ev;
      try { ev = JSON.parse(line); } catch { ctx.line(short(line, 300)); return; }
      if (ev.type === 'system' && ev.subtype === 'init') { say('Tim mulai bekerja', 'Manajer produksi membaca pesanan, brand, dan aturan studio.'); return; }
      if (ev.type === 'assistant') {
        for (const c of ev.message?.content || []) {
          if (c.type === 'tool_use') {
            // only work ON a video marks it as "being worked on"; reading other videos' status while scanning does not
            const ep = ['Write', 'Edit', 'Agent', 'Task', 'Bash'].includes(c.name) ? epOf(JSON.stringify(c.input)) : null;
            if (ep && ctx.setEpisode) ctx.setEpisode(ep);
            ctx.line(`[${ev.parent_tool_use_id ? 'anggota' : 'manajer'}] ${c.name} ${short(JSON.stringify(c.input), 260)}`);
            const d = describe(c.name, c.input);
            if (d) say(d[0], d[1]);
          } else if (c.type === 'text' && c.text?.trim()) {
            ctx.line(`[${ev.parent_tool_use_id ? 'anggota' : 'manajer'}] ${short(c.text, 400)}`);
          }
        }
        return;
      }
      if (ev.type === 'user') {
        for (const c of ev.message?.content || []) {
          if (c.type === 'tool_result' && c.is_error) ctx.line(`[hasil] GAGAL ${short(typeof c.content === 'string' ? c.content : JSON.stringify(c.content), 300)}`);
        }
        return;
      }
      if (ev.type === 'result') final = ev;
    };
    child.stdout.setEncoding('utf8').on('data', c => { buf += c; const ls = buf.split(/\r?\n/); buf = ls.pop(); ls.forEach(handle); });
    child.stderr.setEncoding('utf8').on('data', c => { errTail = (errTail + c).slice(-1500); });
    child.on('error', e => reject(new Error(`Claude tidak bisa dijalankan: ${e.message}`)));
    child.on('close', code => {
      ctx.signal.removeEventListener('abort', onAbort);
      if (buf) handle(buf);
      if (ctx.signal.aborted) return reject(new Error('Dibatalkan'));
      if (final && !final.is_error) return resolve({ laporan: String(final.result || '').trim(), biaya: final.total_cost_usd, menit: (Date.now() - t0) / 60000 });
      const why = final?.result || errTail.trim().split('\n').slice(-2).join(' ') || `Claude berhenti dengan kode ${code}`;
      reject(Object.assign(new Error(short(why, 300)), { saran: /login|auth|401/i.test(why) ? 'Periksa login Claude di Pengaturan.' : 'Buka "Rincian teknis" di Pantau untuk melihat apa yang terjadi.' }));
    });
  });
}

/** One tiny question with the app's own connection: ok, or a plain reason. */
export async function tesAsisten(c = aiConfig()) {
  if (c.mode === 'muse' && c.key) {
    // pick the models this key may use before asking anything; kept only when the test answers
    const k = await cocokkanMuse(c.key);
    if (k.status === 401 || k.status === 403) return { ok: false, pesan: 'Kunci Muse AI ditolak. Salin lagi dari dev.meta.ai dengan lengkap, atau buat yang baru.' };
    if (k.ids && !k.model) return { ok: false, pesan: `Kunci ini belum punya akses ke model obrolan Muse (Wonder, Spark, atau Ember). Model yang terbuka untuk kunci ini: ${k.ids.join(', ') || 'tidak ada'}. Aktifkan modelnya di dev.meta.ai.` };
    if (k.model) c = { ...c, museModel: k.model };
  }
  const t = await tesJalan(c);
  if (t.ok && c.museModel) simpanMuseModel(c.museModel);
  // the reason Claude Code gave goes to data/log/server.log (key masked), so a technician can see what the server said
  if (!t.ok && t.teknis) console.error(`[${new Date().toISOString()}] tes asisten (${c.mode}) gagal: ${c.key ? t.teknis.split(c.key).join('[kunci]') : t.teknis}`);
  return t;
}
function tesJalan(c) {
  return new Promise(resolve => {
    const exe = claudeExe();
    if (!exe) return resolve({ ok: false, pesan: 'Claude Code belum terpasang di komputer ini. Minta bantuan teknisi.' });
    if (!c.mode) return resolve({ ok: false, pesan: 'Asisten belum disambungkan.' });
    const env = envFor(c);
    const server = c.mode === '9router' || c.mode === 'server' || c.mode === 'muse';
    // Claude itself and Muse: the cheapest tier (haiku → Muse Ember); a router or other server answers with its own default model
    const murah = c.mode !== '9router' && c.mode !== 'server';
    const args = ['-p', 'Balas hanya dengan satu kata: siap', '--output-format', 'json', ...(murah ? ['--model', 'haiku'] : []), ...NO_MCP];
    const child = spawn(exe, args, { cwd: ROOT, windowsHide: true, env });
    let out = '', err = '';
    const timer = setTimeout(() => { killTree(child.pid); resolve({ ok: false, pesan: 'Asisten tidak menjawab dalam 2 menit. Periksa internet, lalu coba lagi.' }); }, 120000);
    child.stdout.setEncoding('utf8').on('data', c => { out += c; });
    child.stderr.setEncoding('utf8').on('data', c => { err = (err + c).slice(-2000); });
    child.on('error', () => { clearTimeout(timer); resolve({ ok: false, pesan: 'Claude Code tidak bisa dijalankan. Minta bantuan teknisi.' }); });
    child.on('close', () => {
      clearTimeout(timer);
      let j = null; try { j = JSON.parse(out.trim().split('\n').pop()); } catch {}
      if (j && !j.is_error) return resolve({ ok: true, pesan: 'Asisten MotionLab menjawab. Sambungan berhasil.' });
      const why = `${j?.result || ''} ${err}`.toLowerCase();
      const muse = c.mode === 'muse';
      if (server && /econnrefused|enotfound|fetch failed|unable to connect|connection error|connect/.test(why)) return resolve({ ok: false, pesan: c.mode === '9router' ? '9router tidak bisa dihubungi. Pastikan 9router sudah berjalan, dan alamat servernya benar.' : muse ? 'Muse AI (api.meta.ai) tidak bisa dihubungi. Periksa internet Anda.' : 'Server tidak bisa dihubungi. Periksa alamat servernya.' });
      if (/401|403|invalid|unauthori|authentication|expired|revoked|not logged in|login/.test(why)) return resolve({ ok: false, pesan: c.mode === 'login' ? 'Akun Claude belum masuk atau sudah keluar. Tekan "Masuk dengan akun Claude".' : muse ? 'Kunci Muse AI ditolak. Salin lagi dari dev.meta.ai dengan lengkap, atau buat yang baru.' : 'Secret key ditolak. Salin lagi dengan lengkap, atau buat yang baru.' });
      if (server && /model/.test(why)) return resolve({ ok: false, pesan: muse ? `Muse AI menjawab, tetapi menolak model yang diminta (${[...new Set(Object.values(c.museModel || museModel()))].join(', ')}). Pastikan model itu aktif untuk kunci Anda di dev.meta.ai.` : 'Server menjawab, tetapi tidak mengenal model Claude yang diminta. Atur model bawaan di server itu.', teknis: (j?.result || err).slice(0, 300) });
      if (/credit|balance|billing|quota|usage limit|rate limit|429/.test(why)) return resolve({ ok: false, pesan: muse ? 'Kuota atau saldo Muse AI untuk kunci ini habis. Isi saldo di dev.meta.ai, atau coba lagi nanti.' : 'Kuota atau saldo Claude untuk kunci ini habis. Coba lagi nanti, atau isi saldo.' });
      if (/enotfound|network|econn|timed out/.test(why)) return resolve({ ok: false, pesan: 'Tidak bisa tersambung ke internet. Periksa koneksi, lalu coba lagi.' });
      resolve({ ok: false, pesan: 'Asisten belum bisa menjawab. Coba lagi sebentar lagi.', teknis: (j?.result || err).slice(0, 300) });
    });
  });
}
