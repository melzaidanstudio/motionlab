// "Tanya Claude": one conversation per video (or a general one), kept across messages with Claude Code sessions.
// Replies and plain-language steps go live to the window as SSE "chat" events.
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { ROOT, DIRS } from './config.js';
import { claudeExe } from './engines/status.js';
import { killTree } from './engines/motlab.js';
import { ALLOWED_TOOLS, describe, claudeEnv } from './engines/claude.js';
import { NO_MCP } from './asisten.js';
import { broadcast } from './jobs.js';
import { log } from './log.js';

const CHAT_DIR = path.join(DIRS.data, 'chat');
fs.mkdirSync(CHAT_DIR, { recursive: true });
const KEY_RE = /^(umum|[\w.-]{1,80})$/;
const running = new Map();   // key -> child process

const file = key => path.join(CHAT_DIR, `${key}.json`);
export function readChat(key) {
  if (!KEY_RE.test(key)) return null;
  try { return JSON.parse(fs.readFileSync(file(key), 'utf8')); } catch { return { sesi: null, pesan: [] }; }
}
const writeChat = (key, c) => fs.writeFileSync(file(key), JSON.stringify(c, null, 1));
export const isBusy = key => running.has(key);

export function resetChat(key) {
  if (!KEY_RE.test(key)) return null;
  stopChat(key);
  writeChat(key, { sesi: null, pesan: [] });
  return readChat(key);
}

export function stopChat(key) {
  const child = running.get(key);
  if (!child) return false;
  child.__stopped = true;
  killTree(child.pid);
  return true;
}

const REPLIZ = `node "${ROOT.replace(/\\/g, '/')}/app/cli/repliz.js"`;
const REPLIZ_PROMPT = [
  'MENGIRIM KE MEDIA SOSIAL (Repliz) adalah salah satu tugasmu. Pemilik memang memintamu melakukannya; jangan menyuruh pemilik mengerjakannya sendiri.',
  `Pakai HANYA perintah ini (lewat aplikasi; kunci Repliz dipegang aplikasi). Jangan pakai curl, WebFetch, atau menghubungi Repliz langsung:`,
  `- ${REPLIZ} akun : daftar akun tujuan (id | platform | nama).`,
  `- ${REPLIZ} siap : video di "Siap diunggah" dan yang sudah terjadwal.`,
  `- ${REPLIZ} jadwal <id-video> --akun <id-akun> --waktu "YYYY-MM-DD HH:MM" : satu video per perintah, waktu dalam WIB. Boleh beberapa akun dipisah koma. --waktu juga bisa "jadwal-tim" (usulan tim di video itu) atau "sekarang". Tambah --uji untuk memeriksa tanpa mengirim.`,
  `- ${REPLIZ} cek [id-video] : status jadwal dan pengiriman. ${REPLIZ} batal <id-video> [jadwal-id|semua] : membatalkan jadwal yang belum tayang.`,
  'Cara kerja: ambil tanggal hari ini dengan `date`, lihat `akun` dan `siap`, lalu pakai id akun (bukan nama, karena ada nama yang mirip di platform lain).',
  'Kalau permintaan pemilik sudah jelas (video mana, akun mana, jam berapa), langsung jadwalkan. Kalau ada yang harus kamu tebak (tanggal mulai, satu video per hari atau tidak, akun yang namanya mirip), tunjukkan dulu rencananya sebagai tabel singkat (tanggal & jam | judul | akun) lalu minta pemilik membalas "ya"; jadwalkan setelah dijawab ya.',
  'Jangan memakai "sekarang" kecuali pemilik jelas minta tayang sekarang. Video yang sudah terjadwal di akun yang sama otomatis dilewati. Baris hasil diawali OK, LEWATI, UJI, atau GAGAL: laporkan apa adanya.',
  'Pengiriman berjalan di latar belakang aplikasi, satu per satu (tiap video ±1–3 menit untuk diunggah). Setelah selesai menjadwalkan, sampaikan berapa video yang masuk antrean, jadwal tayangnya, dan bahwa kemajuannya terlihat di kartu video.',
];

function systemPrompt(epDir, judul) {
  const base = [
    'Kamu adalah "Asisten MotionLab", AI milik aplikasi MotionLab (studio video). Perkenalkan dirimu dengan nama itu. Pengguna berumur 50 tahun ke atas dan bukan programmer.',
    'Kamu hanya bekerja untuk aplikasi ini dan folder studionya. Jangan membahas atau membuka hal lain di komputer pengguna.',
    'Jawab dalam bahasa Indonesia sehari-hari yang sopan, singkat, dan jelas. Jangan memakai istilah teknis tanpa penjelasan. Jangan menampilkan kode kecuali diminta.',
    'Aturan studio ada di CLAUDE.md dan docs/KONTRAK.md. Jangan pernah membaca, menyalin, atau menyebut isi data/rahasia.json.',
    'Jangan memasang program apa pun. Jangan menjalankan perintah di latar belakang. Satu perintah Bash per panggilan, path lengkap.',
    ...REPLIZ_PROMPT,
  ];
  if (epDir) base.push(
    `Pengguna sedang membuka video "${judul}" di folder ${epDir.replace(/\\/g, '/')}. Ini project motlab (kanvas 1080x1920, lihat skill motlab).`,
    'Kalau diminta mengubah video: ubah file di folder itu (scenes/*.html, project.json, script.json), lalu periksa hasilnya dengan gambar diam:',
    'node "C:/Users/Zai/MotionLab/tools/motlab-cli/bin/motlab.js" stills <page.html> <folder-episode>/out/chat <detik...> lalu lihat gambarnya dengan Read.',
    'Editor video di aplikasi otomatis memuat ulang setelah file berubah, jadi pengguna langsung melihat hasilnya. Jangan membuat MP4 kecuali diminta; kalau diminta, pakai',
    `node "${ROOT.replace(/\\/g, '/')}/app/cli/render.js" "<folder-episode>" (timeout 600000).`,
    'Kalau naskah/narasi diubah, suara harus dibuat ulang dengan app/cli/suara.js (memakai sedikit saldo Speko): tanyakan dulu sebelum melakukannya.',
    'Setelah selesai, jelaskan singkat apa yang diubah dan sarankan pengguna melihatnya di Editor Video.',
  );
  else base.push('Pengguna belum memilih video. Bantu dengan pertanyaan umum tentang aplikasi, ide konten, atau cara memakai motionlab.');
  return base.join('\n');
}

function fallbackStep(name, input = {}) {
  if (name === 'Read') return `Membaca ${path.basename(String(input.file_path || ''))}`;
  if (name === 'Glob' || name === 'Grep') return 'Mencari file';
  if (name === 'Bash') return 'Menjalankan perintah';
  if (name === 'Write' || name === 'Edit') return `Mengubah ${path.basename(String(input.file_path || ''))}`;
  return null;
}

/** Send one message. Returns immediately; progress arrives as SSE "chat" events. */
export function sendMessage(key, teks, { epDir = null, judul = '' } = {}) {
  if (!KEY_RE.test(key)) throw new Error('Percakapan tidak dikenal.');
  if (running.has(key)) throw new Error('Claude masih mengerjakan pesan sebelumnya. Tunggu, atau tekan Hentikan.');
  const exe = claudeExe();
  if (!exe) throw new Error('Claude Code belum terpasang. Lihat menu Pengaturan.');
  let env;
  try { env = claudeEnv({ PYTHONUTF8: '1' }); } catch { throw new Error('Asisten MotionLab belum disambungkan. Buka Pengaturan → Asisten AI.'); }

  const chat = readChat(key);
  // conversations started with this laptop's own Claude cannot continue in the app's Claude: start a fresh one
  if (chat.sesi && chat.mesin !== 'app') chat.sesi = null;
  const first = !chat.sesi;
  if (first) { chat.sesi = randomUUID(); chat.mesin = 'app'; }
  const now = () => new Date().toISOString();
  chat.pesan.push({ peran: 'saya', teks, waktu: now() });
  const reply = { peran: 'claude', teks: '', langkah: [], waktu: now(), selesai: false };
  chat.pesan.push(reply);
  writeChat(key, chat);
  const emit = (extra = {}) => broadcast('chat', { key, pesan: reply, ...extra });

  const args = ['-p', teks, first ? '--session-id' : '--resume', chat.sesi,
    '--permission-mode', 'acceptEdits', '--permission-prompts', 'none', '--output-format', 'stream-json', '--verbose',
    '--allowedTools', ALLOWED_TOOLS, '--disallowedTools', 'Bash(*rahasia*),Read(**/rahasia.json)',
    '--append-system-prompt', systemPrompt(epDir, judul), ...NO_MCP];
  const child = spawn(exe, args, { cwd: ROOT, windowsHide: true, env });
  running.set(key, child);
  emit({ mulai: true });

  let buf = '', errTail = '';
  const handle = line => {
    if (!line.trim()) return;
    let ev; try { ev = JSON.parse(line); } catch { return; }
    if (ev.type === 'assistant' && !ev.parent_tool_use_id) {
      for (const c of ev.message?.content || []) {
        if (c.type === 'text' && c.text?.trim()) { reply.teks += (reply.teks ? '\n\n' : '') + c.text.trim(); emit(); }
        if (c.type === 'tool_use') {
          const d = describe(c.name, c.input);
          const step = d ? d[0] : fallbackStep(c.name, c.input);
          if (step && reply.langkah[reply.langkah.length - 1] !== step) { reply.langkah.push(step); emit(); }
        }
      }
    } else if (ev.type === 'result') {
      if (ev.is_error && !reply.teks) reply.teks = `Maaf, ada masalah: ${String(ev.result || 'tidak diketahui').slice(0, 300)}`;
      else if (!reply.teks && ev.result) reply.teks = String(ev.result).trim();
    }
  };
  child.stdout.setEncoding('utf8').on('data', c => { buf += c; const ls = buf.split(/\r?\n/); buf = ls.pop(); ls.forEach(handle); });
  child.stderr.setEncoding('utf8').on('data', c => { errTail = (errTail + c).slice(-1000); });
  let ended = false;
  const finish = code => {
    if (ended) return;   // 'error' and 'close' can both fire
    ended = true;
    running.delete(key);
    if (buf) handle(buf);
    if (child.__stopped) reply.teks += `${reply.teks ? '\n\n' : ''}(Dihentikan.)`;
    else if (!reply.teks) {
      reply.teks = /session|resume|not found/i.test(errTail) ? 'Percakapan lama tidak bisa dilanjutkan. Tekan "Percakapan baru" lalu kirim lagi.' : `Maaf, Claude berhenti tanpa jawaban (kode ${code}).`;
      if (errTail) log('Chat gagal', key, errTail);
    }
    reply.selesai = true;
    const c = readChat(key);
    c.sesi = chat.sesi;
    c.pesan[c.pesan.length - 1] = reply;
    writeChat(key, c);
    emit({ selesai: true });
  };
  child.on('error', e => { reply.teks = `Claude tidak bisa dijalankan: ${e.message}`; finish(-1); });
  child.on('close', finish);
}
