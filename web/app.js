// motionlab window. Sections: helpers · busy pill, toast, ask · menu · appearance · dialogs · chat ·
// papan (board + drawer) · live data · Studio (videos, uploads, editor, transcript, tools, voice) ·
// Buat Video (order form, style picker) · Pengaturan (voice, brand, checks) · start.
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const store = {   // per-viewer conveniences; the app works the same without them
  get: k => { try { return localStorage.getItem('motionlab.' + k); } catch { return null; } },
  set: (k, v) => { try { localStorage.setItem('motionlab.' + k, v); } catch {} },
};
async function api(p, { method = 'GET', body } = {}) {
  let r;
  try { r = await fetch(p, { method, headers: body ? { 'Content-Type': 'application/json' } : {}, body: body ? JSON.stringify(body) : undefined }); }
  catch { const x = new Error('offline'); x.status = 0; throw x; }
  let j = {}; try { j = await r.json(); } catch {}
  if (!r.ok) { const x = new Error(j.error || ''); x.status = r.status; throw x; }
  return j;
}
// plain words for any failure; the technical reason goes to the console only
const JARGON = /server|claude code|speko|sk_|ffmpeg|whisper|motlab|node|chrome|\.json|\.wav|\.mp4|[\\/]\w|\b(?:wav|mp3|m4a|aac|ogg|flac|webm|transkrip|status|alamat|data|editor|render)\b/i;
function friendly(e) {
  console.warn('[motionlab]', e?.status, e?.message);
  const s = e?.status ?? 0;
  if (!s) return 'Aplikasi sedang tidak tersambung. Tunggu sebentar, lalu coba lagi.';
  if (s === 404) return 'Video ini tidak ditemukan lagi.';
  if (s === 409) return 'Masih ada yang sedang dikerjakan. Tunggu sampai selesai.';
  if (s === 413) return 'File ini terlalu besar.';
  if (s < 500) return e.message && !JARGON.test(e.message) ? e.message : 'Permintaan ini belum bisa dijalankan. Coba lagi, atau Tanya Asisten.';
  return 'Ada gangguan kecil. Coba lagi sebentar lagi.';
}
const fmtTime = iso => iso ? new Date(iso).toLocaleString('id-ID', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '';
const fmtSize = n => n >= 1024 ** 3 ? `${(n / 1024 ** 3).toFixed(1)} GB` : n >= 1024 ** 2 ? `${(n / 1024 ** 2).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`;   // eslint-disable-line no-unused-vars
const jam = iso => iso ? new Date(iso).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) : '';
const tgl = iso => iso ? new Date(iso).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' }) : '';
const tms = iso => Date.parse(iso || '') || 0;
const lamaText = ep => ep.lama_menit ? `Dibuat dalam ${ep.lama_menit >= 60 ? `${Math.floor(ep.lama_menit / 60)} jam ${ep.lama_menit % 60} menit` : `${ep.lama_menit} menit`}` : '';
const renderText = d => { const m = Math.floor(d / 60), s = d % 60; return `Lama render ${m ? `${m} menit${s ? ` ${s} detik` : ''}` : `${s} detik`}`; };
const jadwalDate = ep => { const m = /^(\d{4})-(\d{2})-(\d{2})[ T](\d{2})[:.](\d{2})/.exec(ep?.posting?.jadwal || ''); return m ? new Date(+m[1], m[2] - 1, +m[3], +m[4], +m[5]).getTime() : null; };
const jadwalText = ep => { const d = jadwalDate(ep); return d && d > Date.now() - 36e5 ? `Sebaiknya diunggah ${new Date(d).toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'short' })} pukul ${jam(new Date(d).toISOString())}` : ''; };
const motionOk = () => !matchMedia('(prefers-reduced-motion: reduce)').matches;
const fileName = (s, fb) => (String(s || '').replace(/[\\/:*?"<>|]/g, '').trim().slice(0, 80) || fb);
const SPIN = '<span class="spin" aria-hidden="true"></span>';

// one click = one request: a button is locked while its work runs
async function busyClick(btn, fn) {
  if (!btn || btn.disabled) return;
  btn.disabled = true; btn.setAttribute('aria-busy', 'true');
  try { return await fn(); } finally { if (btn.isConnected) { btn.disabled = false; btn.removeAttribute('aria-busy'); } }
}

// ================================================================ busy pill, toast, in-app question
let uiBusy = '';                                    // the user's own short actions (uploading, opening the editor)
const setUiBusy = s => { uiBusy = s || ''; renderBusy(); };
const AKTIF = j => j.status === 'antri' || j.status === 'jalan';
const BUSY_TEXT = j => j.jenis === 'produksi' ? 'Tim sedang membuat video Anda. Anda boleh menutup jendela ini.'
  : ['render', 'ganti-suara'].includes(j.jenis) ? 'Video sedang disiapkan…'
  : j.jenis === 'tes-suara' ? 'Contoh suara sedang dibuat…'
  : j.jenis === 'uji-gpu' ? 'Kartu grafis sewaan sedang disiapkan…'
  : j.jenis === 'repliz' ? 'Video sedang dikirim ke Repliz…' : 'Sedang dikerjakan…';
let busyJob = null;                                 // the job the busy line talks about (its "Hentikan" stops it)
function renderBusy() {
  const a = [...jobs.values()].filter(AKTIF);
  const pick = a.find(j => j.jenis === 'produksi' && j.status === 'jalan') || a.find(j => j.jenis === 'produksi')
    || a.find(j => ['render', 'ganti-suara'].includes(j.jenis)) || a[0];
  const text = uiBusy || (pick ? BUSY_TEXT(pick) : '');
  if ($('#sibukTeks').textContent !== text) $('#sibukTeks').textContent = text;   // no DOM churn on progress ticks
  busyJob = uiBusy ? null : pick || null;
  $('#sibukHenti').hidden = !busyJob;
  $('#sibuk').hidden = !text;
}
$('#sibukHenti').addEventListener('click', e => busyClick(e.currentTarget, async () => {
  const j = busyJob && jobs.get(busyJob.id); if (!j || !AKTIF(j)) return;
  const q = j.jenis === 'produksi' ? (isLanjut(j) ? 'Hentikan pekerjaan melanjutkan video? Yang sudah dikerjakan tidak hilang.' : hentiText(j))
    : j.jenis === 'ganti-suara' ? 'Batalkan penggantian suara? Video lama tetap dipakai.'
    : j.jenis === 'render' ? 'Batalkan pembuatan video ini?' : 'Hentikan pekerjaan ini?';
  if (!(await ask(q, { ya: 'Ya, hentikan', tidak: 'Jangan', bahaya: true }))) return;
  await cancelJob(j);
}).catch(err => toast('err', friendly(err))));

// the user stopped it themselves: no "Dihentikan" surprise later, and its half-made videos are not an alarm
const userCancelled = new Set();
async function cancelJob(j) {
  userCancelled.add(j.id);
  try { await api(`/api/tugas/${encodeURIComponent(j.id)}/batal`, { method: 'POST' }); }
  catch (e) { userCancelled.delete(j.id); throw e; }
  if (j.jenis === 'produksi') {
    const s = idSet('dihentikan');
    for (const id of ownEpisodes(j)) s.add(id);
    saveSet('dihentikan', s); scheduleBoard();
  }
}

// messages show on top of whatever is open: inside the open dialog, otherwise on the page
const topModal = () => ['#tanya', '#gayaDialog', '#chat', '#kartu'].map(s => $(s)).find(d => d.open) || null;
let toastTimer;
function toast(kind, text, { aksi, onAksi } = {}) {
  const t = $('#toast'); clearTimeout(toastTimer);
  const host = topModal() || document.body;
  if (t.parentElement !== host) host.appendChild(t);
  t.dataset.kind = kind; $('#toastIc').textContent = kind === 'ok' ? '✓' : '!'; $('#toastTeks').textContent = text;
  $('#toastAksi').hidden = !aksi; $('#toastAksi').textContent = aksi || '';
  $('#toastAksi').onclick = aksi ? () => { t.hidden = true; Promise.resolve(onAksi()).catch(err => toast('err', friendly(err))); } : null;
  t.hidden = false;
  if (kind === 'ok') toastTimer = setTimeout(() => { t.hidden = true; }, aksi ? 8000 : 6000);   // errors stay until ✕
}
$('#toastTutup').addEventListener('click', () => { $('#toast').hidden = true; });

function ask(teks, { ya = 'Ya', tidak = 'Tidak, kembali', bahaya = false } = {}) {
  const d = $('#tanya'); d.returnValue = '';
  $('#tanyaTeks').textContent = teks; $('#tanyaYa').textContent = ya; $('#tanyaTidak').textContent = tidak;
  $('#tanyaYa').classList.toggle('danger', bahaya); $('#tanyaYa').classList.toggle('primary', !bahaya);
  d.showModal(); $('#tanyaTidak').focus();                         // the safe choice has focus
  return new Promise(res => d.addEventListener('close', () => res(d.returnValue === 'ya'), { once: true }));
}

// ================================================================ menu
function show(t, { editor = true } = {}) {
  let bagian = null;
  if (t.includes(':')) [t, bagian] = t.split(':');                            // "atur:sosmed" opens a section of Pengaturan
  if (bagian && t === 'atur') showAtur(bagian);
  t = { pantau: 'papan', hasil: 'papan' }[t] || t;
  if (!document.getElementById(t) || !$(`main > section#${t}`)) t = 'papan';
  const induk = { produk: 'buat' }[t] || t;   // Buat Video has its kinds of video under it
  $$('nav .tab[data-t]').forEach(b => { const on = b.dataset.t === induk; b.classList.toggle('on', on); on ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'); });
  $('#subBuat').hidden = induk !== 'buat';
  $$('#subBuat .subtab').forEach(b => { const on = b.dataset.sub === t; b.classList.toggle('on', on); on ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'); });
  $$('main > section').forEach(s => s.classList.toggle('on', s.id === t));
  $('main').scrollTop = 0;                                                    // every menu opens at the top
  const h = $(`#${t} h1`); h.tabIndex = -1; h.focus({ preventScroll: true });
  document.title = `${h.textContent} · motionlab`;
  if (t === 'studio') { renderEpisodes(); renderEditorPicker(); if (selected) loadDetail(selected); if (editor && store.get('studio') === 'editor') openEditor(); }
  if (t === 'buat') { loadWarnings(); loadRepliz(); }   // Repliz may have been connected from another window
  if (t === 'buat' || t === 'produk') loadAudioPick();   // voices and backsounds may have changed elsewhere
  if (t === 'bedah') loadBedah();
}
$$('nav .tab[data-t]').forEach(b => b.addEventListener('click', () => show(b.dataset.t)));
$$('#subBuat .subtab').forEach(b => b.addEventListener('click', () => show(b.dataset.sub)));
document.addEventListener('click', e => { const g = e.target.closest('[data-goto]'); if (g) show(g.dataset.goto); });

function showSub(s) {
  if (!document.getElementById('s-' + s)) s = 'proyek';
  $$('.subtabs button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.s === s)));
  $$('#studio .pane').forEach(p => p.classList.toggle('on', p.id === 's-' + s));
  $('#studio').classList.toggle('wide', s === 'editor');
  $('#pickBar').hidden = s === 'proyek' || !episodes.length;
  store.set('studio', s);
  $('main').scrollTop = 0;
  if (s === 'editor' && $('#studio').classList.contains('on')) openEditor();
  if (s === 'transkrip' || s === 'potong') loadStudio();
  if (s === 'suara') loadVoicePane();
}
$$('.subtabs button').forEach(b => b.addEventListener('click', () => showSub(b.dataset.s)));

// Pengaturan: menu | sub-menu | one panel at a time
const ATUR = ['status', 'akun', 'suara', 'asisten', 'sosmed', 'gpu', 'teknisi'];
function showAtur(p, { focus = false } = {}) {
  if (!ATUR.includes(p)) p = 'status';
  $$('.atur-tabs [role=tab]').forEach(b => {
    const on = b.dataset.p === p;
    b.setAttribute('aria-selected', String(on)); b.tabIndex = on ? 0 : -1;
  });
  ATUR.forEach(x => { $('#ap-' + x).hidden = x !== p; });
  store.set('atur', p);
  $('main').scrollTop = 0;
  if (focus) $('#ap-' + p).focus({ preventScroll: true });
  if (p === 'sosmed') setTimeout(() => loadRepliz(true));
  if (p === 'asisten') setTimeout(() => loadAsisten());
  if (p === 'gpu') setTimeout(() => loadGpu(true));
}
$$('.atur-tabs [role=tab]').forEach(b => b.addEventListener('click', () => showAtur(b.dataset.p)));
$('.atur-tabs').addEventListener('keydown', e => {       // arrow keys move between sections, like any list of tabs
  const i = ATUR.indexOf(store.get('atur') || 'status');
  const n = { ArrowDown: i + 1, ArrowUp: i - 1, Home: 0, End: ATUR.length - 1 }[e.key];
  if (n === undefined) return;
  e.preventDefault();
  const p = ATUR[(n + ATUR.length) % ATUR.length];
  showAtur(p); $('#at-' + p).focus();
});
document.addEventListener('click', e => { const g = e.target.closest('[data-pindah]'); if (g) showAtur(g.dataset.pindah, { focus: true }); });
showAtur(store.get('atur') || 'status');
// a "!" next to a section that needs attention
const tandaAtur = (p, on) => { const d = $('#adot-' + p); if (d) d.hidden = !on; };

// ================================================================ text size and theme
function setHuruf(z) {
  if (z === 'besar' || z === 'xbesar') document.documentElement.dataset.huruf = z; else { delete document.documentElement.dataset.huruf; z = 'normal'; }
  $$('[data-huruf]').forEach(b => b.setAttribute('aria-checked', String(b.dataset.huruf === z)));
  store.set('huruf', z);
}
function setTema(t) {
  if (t === 'light' || t === 'dark') document.documentElement.dataset.theme = t; else { delete document.documentElement.dataset.theme; t = 'auto'; }
  $$('[data-tema]').forEach(b => b.setAttribute('aria-checked', String(b.dataset.tema === t)));
  store.set('tema', t);
}
$$('[data-huruf]').forEach(b => b.addEventListener('click', () => setHuruf(b.dataset.huruf)));
$$('[data-tema]').forEach(b => b.addEventListener('click', () => setTema(b.dataset.tema)));
$$('[data-huruf]').forEach(b => b.setAttribute('aria-label', { normal: 'Huruf normal', besar: 'Huruf besar', xbesar: 'Huruf sangat besar' }[b.dataset.huruf]));
$$('[data-tema]').forEach(b => b.setAttribute('aria-label', { light: 'Tampilan terang', dark: 'Tampilan gelap', auto: 'Tampilan otomatis' }[b.dataset.tema]));

// ================================================================ dialogs (shared wiring)
$$('dialog').forEach(d => {
  d.addEventListener('click', e => {
    if (e.target === d) d.close();                                // backdrop click (the panel itself is .sheet-in)
    else if (e.target.closest('[data-tutup]')) d.close();
  });
  d.addEventListener('close', () => {                             // a message shown inside it stays visible
    const t = $('#toast'); if (d.contains(t)) (topModal() || document.body).appendChild(t);
  });
});

// ================================================================ chat (Tanya Claude)
let chatKey = 'umum', chatMsgs = [], chatBusy = false, chatOpener = null;
const SARAN = {
  video: ['Jelaskan isi video ini', 'Perbesar tulisan di video', 'Buat video ini lebih pendek', 'Buat ulang videonya'],
  umum: ['Beri 5 ide video tentang kesehatan', 'Bagaimana cara mengunggah video?', 'Bagaimana cara menambah musik?'],
};

function openChat(key = 'umum', prefill = '') {
  if ($('#kartu').open) $('#kartu').close();
  chatOpener = document.activeElement;
  chatKey = key; fillChatPicker(); loadChat();
  if (!$('#chat').open) $('#chat').showModal();
  if (prefill) $('#chatTeks').value = prefill;
  $('#chatTeks').focus();
}
$('#chatBtn').addEventListener('click', e => { if (e.detail > 1) return; openChat('umum'); });   // open-only, never toggles
$('#chat').addEventListener('close', () => (chatOpener?.isConnected ? chatOpener : $('#chatBtn')).focus());

// tiny, safe markdown: escape first, then **bold**, lists, paragraphs (code shown as plain text)
function md(s) {
  const out = []; let list = false;
  for (const raw of esc(s).split('\n')) {
    const line = raw.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/`([^`]+)`/g, '$1');
    const li = /^\s*(?:[-*•]|\d+[.)])\s+(.*)$/.exec(line);
    if (li) { if (!list) { out.push('<ul>'); list = true; } out.push(`<li>${li[1]}</li>`); continue; }
    if (list) { out.push('</ul>'); list = false; }
    if (line.trim()) out.push(`<p>${line.replace(/^#+\s*/, '')}</p>`);
  }
  if (list) out.push('</ul>');
  return out.join('');
}

function fillChatPicker() {
  if (chatKey !== 'umum' && !episodes.some(ep => ep.id === chatKey)) chatKey = 'umum';
  $('#chatTentang').innerHTML = `<option value="umum">Pertanyaan umum</option>` +
    episodes.map(ep => `<option value="${esc(ep.id)}">${esc(ep.judul)}</option>`).join('');
  $('#chatTentang').value = chatKey;
}
$('#chatTentang').addEventListener('change', e => { chatKey = e.target.value; loadChat(); });

// a reply is shown only when it is finished (no half answers); raw failures become one plain sentence
const RAW_FAIL = /kode -?\d+\)|tidak bisa dijalankan:|ada masalah:/i;
function replyText(m) {
  if (RAW_FAIL.test(m.teks || '')) { console.warn('[motionlab] chat', m.teks); return 'Asisten belum bisa menjawab. Coba lagi sebentar lagi.'; }
  return m.teks || '';
}
function renderChat() {
  const body = $('#chatBody');
  const atBottom = body.scrollHeight - body.scrollTop - body.clientHeight < 40;
  body.innerHTML = chatMsgs.length ? chatMsgs.map(m => m.peran === 'saya'
    ? `<div class="msg saya">${esc(m.teks)}</div>`
    : `<div class="msg claude">${m.selesai === false ? `<p class="thinking">${SPIN}Asisten sedang mengerjakan permintaan Anda…</p>` : md(replyText(m))}</div>`).join('')
    : `<p class="chat-empty">${chatKey === 'umum' ? 'Tanyakan apa saja tentang ide video atau cara memakai aplikasi ini.' : 'Tulis perubahan yang Anda mau dengan bahasa sehari-hari, misalnya: perbesar tulisan judul.'}</p>`;
  if (atBottom) body.scrollTop = body.scrollHeight;
  $('#chatSaran').innerHTML = (chatKey === 'umum' ? SARAN.umum : SARAN.video).map(s => `<button type="button">${esc(s)}</button>`).join('');
  $('#chatSaran').hidden = chatBusy || chatMsgs.length > 2;
  $('#chatKirim').disabled = chatBusy; $('#chatStop').hidden = !chatBusy; $('#chatTeks').readOnly = chatBusy;
}

async function loadChat() {
  const key = chatKey;
  try { const r = await api(`/api/chat/${encodeURIComponent(key)}`); if (key !== chatKey) return; chatMsgs = r.pesan; chatBusy = r.sibuk; }
  catch { chatMsgs = []; chatBusy = false; toast('err', 'Percakapan belum bisa dimuat. Coba lagi sebentar lagi.'); }
  renderChat();
}

async function sendChat(teks) {
  teks = teks.trim(); if (!teks || chatBusy) return;
  chatBusy = true; chatMsgs.push({ peran: 'saya', teks }, { peran: 'claude', teks: '', selesai: false }); renderChat();
  const body = $('#chatBody'); body.scrollTop = body.scrollHeight;
  try {
    await api(`/api/chat/${encodeURIComponent(chatKey)}`, { method: 'POST', body: { teks } });
    $('#chatTeks').value = '';
  } catch {
    chatBusy = false; chatMsgs.splice(-2, 2); $('#chatTeks').value = teks; renderChat();
    toast('err', 'Pesan belum terkirim. Coba tekan Kirim sekali lagi.');
  }
}
$('#chatForm').addEventListener('submit', e => { e.preventDefault(); sendChat($('#chatTeks').value); });
// Enter sends (owner's choice); Shift+Enter makes a new line
$('#chatTeks').addEventListener('keydown', e => {
  if (e.key !== 'Enter' || e.shiftKey || e.isComposing) return;
  e.preventDefault();
  if (!chatBusy) sendChat($('#chatTeks').value);
});
$('#chatSaran').addEventListener('click', e => { const b = e.target.closest('button'); if (b) sendChat(b.textContent); });
$('#chatStop').addEventListener('click', () => api(`/api/chat/${encodeURIComponent(chatKey)}/hentikan`, { method: 'POST' }).catch(() => {}));
$('#chatBaru').addEventListener('click', async () => {
  if (chatMsgs.length && !(await ask('Mulai percakapan baru? Percakapan ini dihapus.', { ya: 'Ya, mulai baru', tidak: 'Jangan' }))) return;
  try { chatMsgs = (await api(`/api/chat/${encodeURIComponent(chatKey)}/baru`, { method: 'POST' })).pesan; renderChat(); }
  catch (e) { toast('err', friendly(e)); }
});

function onChatEvent(d) {
  if (d.key !== chatKey) return;
  const last = chatMsgs[chatMsgs.length - 1];
  if (last?.peran === 'claude' && !last.selesai) chatMsgs[chatMsgs.length - 1] = d.pesan;
  else if (d.mulai) { loadChat(); return; }
  chatBusy = !d.selesai;
  renderChat();
  if (d.selesai && d.pesan?.teks) $('#chatSr').textContent = replyText(d.pesan).slice(0, 300);
}

// ================================================================ papan: which column each video is in
const jobs = new Map();
let episodes = [], epLoaded = false;
let selected = store.get('ep');
const WORKING = ['riset', 'naskah', 'cek-fakta', 'suara', 'adegan', 'render', 'qc'];
// the server's order title: "Produksi N video: <topic, may span lines, may end in …> (Gaya 9) · mode cepat · 2 bersamaan"
const ORDER_RE = /^Produksi (\d+) video: ([\s\S]*?)(?: \(Gaya \d+\))? · mode \w+(?: · \d+ bersamaan)?$/;
const isLanjut = j => j.jenis === 'produksi' && /^Melanjutkan/.test(j.judul || '');
function parseOrder(j) {
  const m = ORDER_RE.exec(j.judul || '');
  if (!m) return { n: null, topik: '' };
  const t = m[2].replace(/\s+/g, ' ').trim();
  return { n: Number(m[1]), topik: t === 'topik bebas' ? '' : t };
}
const idSet = k => { try { return new Set(JSON.parse(store.get(k) || '[]')); } catch { return new Set(); } };
const saveSet = (k, s) => store.set(k, JSON.stringify([...s]));
const hiddenSet = () => idSet('sembunyi');
const homeOf = new Map();   // ep.id -> 'siap'|'sudah', remembered for voice changes

// which videos an order really made: the team also touches older folders, so a name in
// episodeAktifSemua only counts when that video was made by the team while this order ran
const span = j => [tms(j.mulai || j.dibuat) - 60000, j.selesai ? tms(j.selesai) + 60000 : Infinity];
function ownEpisodes(j, list = episodes) {
  const ids = new Set(j.episodeAktifSemua || []);
  if (isLanjut(j)) return list.filter(e => ids.has(e.id)).map(e => e.id);
  const [from, to] = span(j);
  const alone = ![...jobs.values()].some(x => x.id !== j.id && x.jenis === 'produksi' && !isLanjut(x) && x.mulai
    && span(x)[0] < to && span(x)[1] > from);                  // no other order ran at the same time
  return list.filter(e => e.sumber === 'produksi' && tms(e.dibuat) >= from && tms(e.dibuat) <= to && (ids.has(e.id) || alone)).map(e => e.id);
}

// The board, left to right (owner, 2026-11-28): Naskah → Audio → Antre → Sedang dibuat → Siap → Sudah.
// A video sits in the lane of its stage; with AUTO off it waits in Naskah / Audio until the owner presses "Lulus".
const TAHAP_LANE = { riset: 'naskah', naskah: 'naskah', 'cek-fakta': 'naskah', draf: 'naskah', suara: 'audio', adegan: 'dibuat', render: 'dibuat', qc: 'dibuat' };
const laneTahap = ep => ep.menunggu === 'naskah' ? 'naskah' : ep.menunggu === 'audio' ? 'audio' : TAHAP_LANE[ep.status] || 'dibuat';
function boardState() {
  const all = [...jobs.values()], hide = hiddenSet(), stopped = idSet('dihentikan'), dihapus = idSet('pesananDihapus');
  const orders = all.filter(j => j.jenis === 'produksi');
  const lanjutSemua = j => isLanjut(j) && !j.episode;          // "continue every stopped video" (no one video named)
  const lanjutJalan = orders.find(j => j.status === 'jalan' && lanjutSemua(j));
  const lanjutAntri = orders.find(j => j.status === 'antri' && lanjutSemua(j));
  const teamBusy = new Map();                       // ep.id -> running produksi job
  for (const j of orders) if (j.status === 'jalan') {
    for (const id of j.episodeAktifSemua || []) teamBusy.set(id, j);
    if (!isLanjut(j)) for (const id of ownEpisodes(j)) if (!teamBusy.has(id)) teamBusy.set(id, j);   // made, not yet touched
  }
  const epAntri = new Map();                        // ep.id -> its own "continue" job, waiting for its turn
  for (const j of orders) if (j.status === 'antri' && isLanjut(j) && j.episode) epAntri.set(j.episode, j);
  const epJob = new Map();                          // ep.id -> active render / ganti-suara job
  for (const j of all) if (AKTIF(j) && j.episode && ['render', 'ganti-suara'].includes(j.jenis)) epJob.set(j.episode, j);
  const L = { perlu: [], naskah: [], audio: [], antre: [], dibuat: [], siap: [], sudah: [], hiddenN: 0 };
  let stoppedChanged = false;

  for (const ep of episodes) {
    const ej = epJob.get(ep.id);
    if (ep.status === 'siap-upload') homeOf.set(ep.id, 'siap');
    if (ep.status === 'diunggah') homeOf.set(ep.id, 'sudah');
    if (ej?.jenis === 'ganti-suara') { L[homeOf.get(ep.id) || 'siap'].push({ kind: 'suara', ep, job: ej }); continue; }
    if (ej?.jenis === 'render') { L.dibuat.push({ kind: 'render', ep, job: ej }); continue; }
    const team = ep.sumber === 'produksi';
    if (WORKING.includes(ep.status) || (ep.status === 'draf' && (teamBusy.has(ep.id) || team))) {
      const lane = laneTahap(ep);
      // waiting for the owner's "Lulus" (the team may still be busy with the order's other videos)
      if (ep.menunggu) L[lane].push({ kind: 'tunggu', ep });
      // script and voice done, waiting for its turn to be drawn (its order may still be busy with other videos)
      else if (epAntri.has(ep.id)) L.antre.push({ kind: 'lanjutAntre', ep, job: epAntri.get(ep.id) });
      else if (teamBusy.has(ep.id)) L[lane].push({ kind: 'aktif', ep, job: teamBusy.get(ep.id) });
      else if (lanjutJalan && team) L[lane].push({ kind: 'lanjut', ep, job: lanjutJalan });
      else if (lanjutAntri && team) L.antre.push({ kind: 'lanjutAntre', ep, job: lanjutAntri });
      else if (hide.has(ep.id)) L.hiddenN++;
      else if (stopped.has(ep.id)) L[lane].push({ kind: 'dihentikan', ep });   // stopped on purpose: not an alarm
      else L.perlu.push({ kind: 'terhenti', ep });
      continue;
    }
    if (stopped.delete(ep.id)) stoppedChanged = true;
    if (ep.status === 'siap-upload') L.siap.push({ kind: 'siap', ep });
    else if (ep.status === 'diunggah') L.sudah.push({ kind: 'sudah', ep });
    else if (ep.status === 'gagal') { if (hide.has(ep.id)) L.hiddenN++; else L.perlu.push({ kind: 'gagal', ep }); }
    // idle manual 'draf' videos are not on the board; they live in Studio → Video saya
  }
  if (stoppedChanged && epLoaded) saveSet('dihentikan', stopped);
  const ada = j => Object.values(L).some(v => Array.isArray(v) && v.some(it => it.job === j));
  for (const j of orders) {
    if (isLanjut(j)) {                               // always visible, so it can always be stopped
      if (j.episode) continue;                       // one video's own continuation: shown on that video's card
      if (j.status === 'antri' && !ada(j)) L.antre.push({ kind: 'order', job: j, lanjut: true, n: null, topik: '' });
      if (j.status === 'jalan' && !ada(j)) L.dibuat.push({ kind: 'order', job: j, lanjut: true, sisa: 0, n: null, topik: '' });
      continue;
    }
    const o = parseOrder(j), made = ownEpisodes(j).length;
    if (j.status === 'antri') L.naskah.push({ kind: 'order', job: j, ...o });      // a new order starts with its script
    else if (j.status === 'jalan') {
      const sisa = o.n ? Math.max(0, o.n - made) : (made ? 0 : 1);
      if (sisa || !ada(j)) L.naskah.push({ kind: 'order', job: j, sisa, ...o });
    } else if (!made && Date.now() - tms(j.selesai || j.dibuat) < 864e5
      && (j.status === 'gagal' || (j.status === 'batal' && /aplikasi ditutup/.test(j.langkah || '')))) {
      // gone for good: deleted by the owner, the same video was sent to the team again after this, or the owner
      // deleted this order's own video (it was the failed card already; the order must not pop up as a second one)
      if (dihapus.has('job:' + j.id) || (j.episode && orders.some(x => x !== j && x.episode === j.episode && tms(x.dibuat) > tms(j.dibuat)))) continue;
      if (j.episode && epLoaded && !episodes.some(e => e.id === j.episode)) continue;
      if (hide.has('job:' + j.id)) L.hiddenN++; else L.perlu.push({ kind: 'orderGagal', job: j, ...o });
    }
  }
  // script and voice never wait (lane 'awal'); only the drawing is one video at a time: a waiting card says its place
  const giliranJobs = orders.filter(j => j.status === 'antri' && j.lane !== 'awal').sort((a, b) => tms(a.dibuat) - tms(b.dibuat)).map(j => j.id);
  for (const lane of ['naskah', 'antre']) for (const it of L[lane]) if (it.job?.status === 'antri') it.pos = giliranJobs.indexOf(it.job.id) + 1;
  // owner's rule: in every column the OLDEST card is at the top (by when the video/order was made)
  const umur = it => tms(it.ep?.dibuat || it.job?.dibuat) || 9e15;
  const lamaDulu = (a, b) => umur(a) - umur(b);
  for (const lane of ['naskah', 'audio', 'dibuat', 'siap', 'sudah', 'perlu']) L[lane].sort(lamaDulu);
  L.antre.sort((a, b) => (a.pos || 99) - (b.pos || 99));
  return L;
}

// ---- what each card says (never statusLabel, langkah, keterangan, alasan or catatan)
const keyOf = it => it.ep ? it.ep.id : 'job:' + it.job.id;
const domId = k => k.replace(/[^\w-]/g, '-');
const orderTitle = it => it.lanjut ? 'Melanjutkan video yang terhenti' : it.topik || (it.n ? 'Topik dipilih tim' : 'Pesanan video baru');
const titleOf = it => it.ep ? it.ep.judul : orderTitle(it);
const gagalSub = ep => ep.sumber !== 'produksi' ? 'manual' : ep.video ? 'video' : 'kosong';
const giliran = pos => pos === 1 ? 'giliran berikutnya' : `urutan ke-${pos}`;
function sayOf(it, lane) {
  switch (it.kind) {
    case 'order':
      if (it.job.status === 'antri') return { t: it.lanjut ? `Menunggu giliran · ${giliran(it.pos)}` : `${it.n || 1} video · menunggu giliran · ${giliran(it.pos)}` };
      return { t: it.lanjut ? 'Tim sedang melanjutkan video yang terhenti.' : it.sisa ? `Tim sedang menyiapkan ${it.sisa} video.` : 'Tim sedang menyelesaikan pesanan ini.', spin: true };
    case 'lanjutAntre': return { t: `Menunggu giliran dibuat · ${giliran(it.pos)}` };
    case 'aktif': return { t: { naskah: 'Tim sedang menulis naskah.', audio: 'Tim sedang membuat suara.' }[lane] || 'Tim sedang membuat video ini.', spin: true };
    case 'tunggu': return it.ep.auto !== false ? { t: 'AUTO menyala: tim akan melanjutkan sendiri.' }
      : { t: it.ep.menunggu === 'naskah' ? 'Naskah siap. Baca dulu, lalu tekan Lulus.' : 'Suara siap. Dengarkan dulu, lalu tekan Lulus.' };
    case 'render': return { t: 'Video sedang disiapkan.', spin: true };
    case 'lanjut': return { t: 'Tim sedang melanjutkan video ini.', spin: true };
    case 'dihentikan': return { t: 'Dihentikan oleh Anda. Bisa dilanjutkan kapan saja.' };
    case 'siap': return { t: 'Siap diunggah' };
    case 'suara': return { t: 'Suaranya sedang diganti…', spin: true };
    case 'sudah': return { t: `Sudah diunggah · ${tgl(it.ep.diperbarui)}` };
    case 'gagal': return { t: { video: 'Videonya jadi, tetapi ada sedikit masalah.', kosong: 'Video ini belum berhasil dibuat.', manual: 'Video ini gagal dijadikan.' }[gagalSub(it.ep)] };
    case 'terhenti': return { t: 'Pembuatan video ini terhenti.' };
    case 'orderGagal': return { t: 'Pesanan ini berhenti sebelum video dibuat.' };
    default: return { t: '' };
  }
}
// AUTO on = the team goes on by itself; off = it waits for "Lulus" after the script and after the voice
const autoSwitch = (on, attr, judul) => `<label class="kauto"><input type="checkbox" role="switch" ${attr}${on ? ' checked' : ''} aria-label="AUTO untuk ${esc(judul)}"><span class="sw" aria-hidden="true"></span>AUTO</label>`;
const IKON_HAPUS = '<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg>';
async function hapusVideo(id) {
  const ep = episodes.find(x => x.id === id); if (!ep) return;
  const jadwal = ep.repliz?.menunggu ? ' Jadwal unggah di Repliz untuk video ini tetap berjalan; batalkan dulu di kartunya kalau tidak ingin tayang.' : '';
  if (!(await ask(`Hapus video "${ep.judul}"? Video dipindah ke tempat sampah dan masih bisa dikembalikan.${jadwal}`, { ya: 'Ya, hapus', tidak: 'Jangan', bahaya: true }))) return false;
  await api(`/api/episode/${encodeURIComponent(id)}`, { method: 'DELETE' });
  episodes = episodes.filter(x => x.id !== id); scheduleBoard();
  if ($('#kartu').open && kartuKey === id) $('#kartu').close();
  toast('ok', `"${ep.judul}" dihapus.`, { aksi: 'Batalkan', onAksi: async () => { await api(`/api/episode/${encodeURIComponent(id)}/pulihkan`, { method: 'POST' }); toast('ok', 'Video dikembalikan.'); loadEpisodes(); } });
  loadEpisodes();
  return true;
}
function cardModel(it, lane) {
  const key = keyOf(it), id = domId(key), ep = it.ep, s = sayOf(it, lane);
  const img = ep && (ep.gambar || ep.cover);
  // no picture yet: an hourglass for orders, a plain tinted box for videos (never a ▶ that plays nothing)
  const thumb = img ? `<img class="kthumb" src="${esc(img)}" alt="">`
    : `<span class="kthumb ph" aria-hidden="true">${it.kind === 'order' || it.kind === 'lanjutAntre' ? '⏳' : ''}</span>`;
  let meta = '';
  if (it.kind === 'order') meta = `Dipesan pukul ${jam(it.job.dibuat)}`;
  else if (it.kind === 'siap') meta = ep.repliz?.menunggu ? `Terjadwal di ${ep.repliz.platform.join(', ')} · ${tgl(ep.repliz.waktu)} ${jam(ep.repliz.waktu)}`
    : ep.repliz?.gagal ? `! Gagal tayang di Repliz — buka untuk melihat` : lamaText(ep) || jadwalText(ep);
  let btn = '';
  if (it.kind === 'siap') btn = `<button class="btn forward" data-aksi="maju" data-id="${esc(ep.id)}">Tandai sudah diunggah →</button>`;
  if (it.kind === 'terhenti' || it.kind === 'dihentikan') btn = ep.sumber === 'produksi'
    ? `<button class="btn forward" data-aksi="lanjut" data-id="${esc(ep.id)}">Lanjutkan membuat</button>`
    : `<button class="btn forward" data-aksi="render" data-id="${esc(ep.id)}">Coba buat lagi</button>`;
  // AUTO switch and "Lulus" on videos still before the picture stage, and on orders that have not made one yet
  const gerbangLane = ['naskah', 'audio', 'antre'].includes(lane);
  let gate = '';
  if (gerbangLane && ep && ep.sumber === 'produksi') {
    const tahap = lane === 'antre' ? '' : lane;
    const bisaLulus = tahap && ep.auto === false && ep.menunggu === tahap;
    const hint = !tahap ? '' : ep.auto !== false ? 'AUTO menyala: tim lanjut sendiri.' : ep.menunggu === tahap ? '' : tahap === 'naskah' ? 'Lulus bisa ditekan setelah naskah selesai ditulis.' : 'Lulus bisa ditekan setelah suara selesai dibuat.';
    gate = `<div class="kgate">${autoSwitch(ep.auto !== false, `data-auto-ep="${esc(ep.id)}"`, titleOf(it))}`
      + (tahap ? `<button type="button" class="btn${bisaLulus ? ' primary' : ''}" data-aksi="lulus" data-id="${esc(ep.id)}" data-tahap="${tahap}"${bisaLulus ? '' : ' disabled'}>Lulus</button>` : '')
      + `</div>${hint ? `<p class="kgate-hint">${esc(hint)}</p>` : ''}`;
  } else if (lane === 'naskah' && it.kind === 'order' && it.job?.pesanan && !it.lanjut) {
    gate = `<div class="kgate">${autoSwitch(it.job.auto !== false, `data-auto-job="${esc(it.job.id)}"`, titleOf(it))}</div>`;
  }
  const perlu = lane === 'perlu';
  // delete: a finished or stopped video goes to the bin; a waiting order is cancelled; work in progress is stopped first
  const BISA_HAPUS = ['siap', 'sudah', 'gagal', 'terhenti', 'dihentikan', 'orderGagal', 'draf'];
  const hapus = ep && BISA_HAPUS.includes(it.kind)
    ? `<button type="button" class="kdel" data-aksi="hapus" data-id="${esc(ep.id)}" aria-label="Hapus video: ${esc(titleOf(it))}" title="Hapus video">${IKON_HAPUS}</button>`
    : it.kind === 'order' && it.job?.status === 'antri' && !it.lanjut && it.job
      ? `<button type="button" class="kdel" data-aksi="batal-pesanan" data-job="${esc(it.job.id)}" aria-label="Batalkan pesanan: ${esc(titleOf(it))}" title="Batalkan pesanan">${IKON_HAPUS}</button>`
      : it.kind === 'orderGagal' && it.job   // a failed order has no video of its own: delete = take it off the board
        ? `<button type="button" class="kdel" data-aksi="hapus-pesanan" data-job="${esc(it.job.id)}" aria-label="Hapus: ${esc(titleOf(it))}" title="Hapus">${IKON_HAPUS}</button>` : '';
  const html = `<li class="kcard k-${it.kind} k-${lane}" data-key="${esc(key)}">
    ${hapus}
    ${thumb}
    <div class="kbody">
      ${perlu ? '<span class="badge inline err"><span aria-hidden="true">!</span> Perlu dicek</span>' : ''}
      <h3><button type="button" class="card-open" data-open="${esc(key)}" aria-describedby="say-${id}">${esc(titleOf(it))}</button></h3>
      <p class="say" id="say-${id}">${s.spin ? SPIN : ''}${esc(s.t)}</p>
      ${meta ? `<p class="meta">${esc(meta)}</p>` : ''}
      ${ep?.render_detik ? `<p class="meta">${esc(renderText(ep.render_detik))}</p>` : ''}
    </div>
    ${btn}${gate}</li>`;
  return { key, html };
}

// ---- keyed render: cards are reused, so nothing jumps and focus stays put
const cardEls = new Map();      // key -> <li>
const cardSig = new Map();      // key -> last html
const laneOf = new Map();       // key -> lane name, used to detect moves
let sorot = null, boardQueued = false, showAllSudah = false;
const scheduleBoard = () => { if (!boardQueued) { boardQueued = true; requestAnimationFrame(() => { boardQueued = false; renderBoard(); }); } };
const LANE_NAME = { naskah: 'di Naskah', audio: 'di Audio', antre: 'di Antre', dibuat: 'Sedang dibuat', siap: 'Siap diunggah', sudah: 'Sudah diunggah', perlu: 'Perlu dicek' };
function announceMove(it, lane) {
  if (LANE_NAME[lane]) $('#papanSr').textContent = `Video "${titleOf(it)}" sekarang ${LANE_NAME[lane]}.`;
}

function renderBoard() {
  const L = boardState(); const seen = new Set();
  for (const lane of ['perlu', 'naskah', 'audio', 'antre', 'dibuat', 'siap', 'sudah']) {
    const ul = $('#lane-' + lane);
    let items = L[lane];
    if (lane === 'sudah' && !showAllSudah) items = items.slice(0, 6);
    items.forEach((it, i) => {
      const { key, html } = cardModel(it, lane);
      seen.add(key);
      let el = cardEls.get(key);
      if (!el || cardSig.get(key) !== html) {
        const act = document.activeElement;
        const hadFocus = el?.contains(act) ? (act.dataset.aksi || 'open') : null;
        const tpl = document.createElement('template'); tpl.innerHTML = html.trim();
        const fresh = tpl.content.firstElementChild;
        if (el) el.replaceWith(fresh);
        el = fresh; cardEls.set(key, el); cardSig.set(key, html);
        if (hadFocus) (el.querySelector(`[data-aksi="${hadFocus}"]`) || el.querySelector('.card-open'))?.focus({ preventScroll: true });
      }
      const prev = laneOf.get(key);
      if (prev && prev !== lane) { el.classList.remove('arrive'); void el.offsetWidth; el.classList.add('arrive'); announceMove(it, lane); }
      if (key === sorot) { el.classList.add('arrive'); if ($('#papan').classList.contains('on')) el.scrollIntoView({ block: 'nearest', behavior: motionOk() ? 'smooth' : 'auto' }); sorot = null; }
      laneOf.set(key, lane);
      if (ul.children[i] !== el) ul.insertBefore(el, ul.children[i] || null);
    });
    while (ul.children.length > items.length) ul.lastElementChild.remove();   // stale ones sit at the end after the loop
    $('#n-' + lane).textContent = L[lane].length;
    if ($('#e-' + lane)) $('#e-' + lane).hidden = L[lane].length > 0;
  }
  for (const k of [...cardEls.keys()]) if (!seen.has(k)) { cardEls.delete(k); cardSig.delete(k); laneOf.delete(k); }
  $('#perlu').hidden = !L.perlu.length;
  $('#perluChip').hidden = !L.perlu.length; $('#perluChipTeks').textContent = `${L.perlu.length} perlu dicek`;
  $('#sudahSemua').hidden = L.sudah.length <= 6;
  $('#sudahSemua').textContent = showAllSudah ? 'Tampilkan lebih sedikit' : `Lihat semua (${L.sudah.length})`;
  const any = ['perlu', 'naskah', 'audio', 'antre', 'dibuat', 'siap', 'sudah'].some(k => L[k].length);
  $('#papanKosong').hidden = !epLoaded || any;
  $('#board').hidden = epLoaded && !any;
  $('#tampilSembunyi').hidden = !L.hiddenN;
  $('#tampilSembunyi').textContent = `Tampilkan lagi yang disembunyikan (${L.hiddenN})`;
  renderNavBadges(L); refreshDrawer(L);
}
$('#sudahSemua').addEventListener('click', () => { showAllSudah = !showAllSudah; renderBoard(); });
$('#perluChip').addEventListener('click', goPerlu);
function goPerlu() {
  if (!$('#papan').classList.contains('on')) show('papan');
  if ($('#perlu').hidden) return;
  $('#perlu').scrollIntoView({ block: 'start', behavior: motionOk() ? 'smooth' : 'auto' }); $('#lane-perlu .card-open')?.focus({ preventScroll: true });
}
$('#tampilSembunyi').addEventListener('click', () => { saveSet('sembunyi', new Set()); scheduleBoard(); toast('ok', 'Semua video ditampilkan lagi di papan.'); });

// badges in the menu; the button's aria-label hides inner text, so they are linked by aria-describedby
const describe = (btn, ids) => { const v = ids.filter(Boolean).join(' '); if (v) btn.setAttribute('aria-describedby', v); else btn.removeAttribute('aria-describedby'); };
function renderNavBadges(L) {
  const n = L.siap.length, d = $('#dotPapan');
  d.hidden = !n;
  d.innerHTML = n ? `<span aria-hidden="true">${n} siap diunggah</span><span class="sr">${n} video siap diunggah</span>` : '';
  $('#dotPerlu').hidden = !L.perlu.length;
  describe($('nav .tab[data-t="papan"]'), [n && 'dotPapan', L.perlu.length && 'dotPerlu']);
}

// ---- drawer for one card
let kartuOpener = null, kartuKey = null;
function findItem(L, key) {
  for (const lane of ['perlu', 'naskah', 'audio', 'antre', 'dibuat', 'siap', 'sudah']) {
    const it = L[lane].find(x => keyOf(x) === key);
    if (it) return { it, lane };
  }
  const ep = episodes.find(e => e.id === key);
  return ep ? { it: { kind: 'draf', ep }, lane: null } : null;
}
function openCard(key) {
  const f = findItem(boardState(), key); if (!f) return;
  kartuOpener = document.activeElement; kartuKey = key;
  $('#kMedia').dataset.src = '__'; $('#kMedia').innerHTML = '';
  fillDrawer(f.it, f.lane);
  if (!$('#kartu').open) $('#kartu').showModal();
  renderReplizDrawer(f.it.ep, f.it.kind);
  $('#kartu .tutup').focus();
}
$('#kartu').addEventListener('close', () => {
  $('#kMedia video')?.pause();
  const back = kartuOpener?.isConnected ? kartuOpener : $(`#papan [data-open="${CSS.escape(kartuKey || '')}"]`);
  back?.focus({ preventScroll: true });
});

const setHtml = (el, html) => { if (el.dataset.html !== html) { el.innerHTML = html; el.dataset.html = html; } };
const b = (aksi, label, it, cls = 'btn', extra = '') => `<button class="${cls}" data-aksi="${aksi}"${it.ep ? ` data-id="${esc(it.ep.id)}"` : ''}${it.job ? ` data-job="${esc(it.job.id)}"` : ''} data-key="${esc(keyOf(it))}"${extra}>${label}</button>`;
const unduhLink = (ep, primary) => `<a class="btn${primary ? ' primary block' : ''}" href="${esc(ep.video.url)}" download="${esc(fileName(ep.judul, 'video'))}.mp4">Simpan video ke komputer</a>`;
const sampulLink = ep => ep.cover ? `<a class="btn" href="${esc(ep.cover)}" download="${esc(fileName(ep.judul, 'sampul'))}-sampul.jpg">Simpan sampul</a>` : '';
function hentiText(job, sisa = 0) {
  const n = (job ? ownEpisodes(job) : []).filter(id => WORKING.includes(episodes.find(e => e.id === id)?.status)).length + (sisa || 0);
  return `Ini menghentikan ${Math.max(1, n)} video dari pesanan yang sama. Yang setengah jadi bisa dilanjutkan nanti.`;
}

function fillDrawer(it, lane) {
  const ep = it.ep, s = it.kind === 'draf' ? { t: 'Belum dijadikan video.' } : sayOf(it, lane);
  $('#kJudul').textContent = titleOf(it);
  $('#kBadge').hidden = lane !== 'perlu';

  // media: rebuilt only when the file changes, so a playing video never restarts
  const suaraTunggu = it.kind === 'tunggu' && ep.menunggu === 'audio' && ep.tinjau?.suara;
  const src = suaraTunggu ? `suara:${ep.tinjau.suara}` : ep ? (ep.video ? `${ep.video.url}|${ep.video.waktu}` : (ep.gambar || ep.cover || '')) : `order:${lane}:${it.pos || ''}`;
  if ($('#kMedia').dataset.src !== src) {
    $('#kMedia').dataset.src = src;
    const showVideo = ep?.video && ['siap', 'sudah', 'suara', 'gagal', 'draf', 'terhenti', 'dihentikan'].includes(it.kind);
    $('#kMedia').innerHTML = suaraTunggu
      ? `${ep.gambar ? `<img src="${esc(ep.gambar)}" alt="">` : ''}<audio controls preload="metadata" src="${esc(ep.tinjau.suara)}" aria-label="Suara narasi: ${esc(ep.judul)}" style="width:100%"></audio>`
      : showVideo
      ? `<video controls preload="metadata"${ep.gambar ? ` poster="${esc(ep.gambar)}"` : ''} src="${esc(ep.video.url)}" aria-label="Pratinjau video: ${esc(ep.judul)}"></video>`
      : ep && (ep.gambar || ep.cover) ? `<img src="${esc(ep.gambar || ep.cover)}" alt="">`
      : ep ? '<div class="ph kosong">Belum ada gambar</div>'
      : '<div class="ph" aria-hidden="true">⏳</div>';
  }

  let say = s.t, meta = '', aksi = '';
  const sub = it.kind === 'gagal' ? gagalSub(ep) : '';
  const tanyaFix = '<div class="row">' + b('perbaiki', 'Tanya Asisten cara memperbaikinya', it) + '</div>';
  switch (it.kind) {
    case 'order':
      if (it.lanjut) {
        const antri = it.job.status === 'antri';
        meta = antri ? 'Tim melanjutkan video yang terhenti setelah pesanan sebelumnya selesai.' : 'Anda boleh menutup jendela ini.';
        aksi = b('henti', antri ? 'Batalkan' : 'Hentikan', it, antri ? 'link' : 'btn');
      } else if (it.job.status === 'antri') { say = `${it.n || 1} video · menunggu giliran · ${giliran(it.pos)}`; meta = `Dipesan pukul ${jam(it.job.dibuat)}.`; aksi = b('batal-pesanan', 'Batalkan pesanan', it, 'link'); }
      else { meta = `Dipesan pukul ${jam(it.job.dibuat)}. Anda boleh menutup jendela ini.`; aksi = b('henti', 'Hentikan pesanan', it, 'btn', ` data-sisa="${it.sisa || 0}"`); }
      break;
    case 'tunggu': {
      const tahap = ep.menunggu;
      meta = ep.auto !== false ? 'AUTO menyala, jadi tim melanjutkan sendiri.' : tahap === 'naskah'
        ? 'Kalau sudah cocok, tekan Lulus. Tim lalu membuat suaranya.' : 'Kalau sudah cocok, tekan Lulus. Tim lalu membuat gambar dan videonya.';
      aksi = b('lulus', 'Lulus', it, 'btn primary block', ` data-tahap="${tahap}"${ep.auto !== false ? ' disabled' : ''}`)
        + `<div class="row">${autoSwitch(ep.auto !== false, `data-auto-ep="${esc(ep.id)}"`, ep.judul)}</div>`;
      break;
    }
    case 'lanjutAntre':
      meta = 'Yang sudah dikerjakan tidak hilang.';
      aksi = b('henti', 'Batalkan', it, 'link');
      break;
    case 'aktif': case 'lanjut': case 'render':
      meta = `Mulai pukul ${jam(ep.dibuat)}. Anda boleh menutup jendela ini.`;
      if (it.kind === 'aktif') aksi = b('henti', 'Hentikan pesanan', it);
      if (it.kind === 'lanjut') aksi = b('henti', 'Hentikan', it);
      if (it.kind === 'render') aksi = b('batal-render', 'Batalkan', it);
      break;
    case 'siap':
      meta = [lamaText(ep), jadwalText(ep)].filter(Boolean).join(' · ');
      aksi = (ep.video ? unduhLink(ep, true) : '') + b('maju', 'Tandai sudah diunggah →', it, 'btn forward block')
        + (ep.cover ? `<div class="row">${sampulLink(ep)}</div>` : '');
      break;
    case 'sudah':
      aksi = (ep.video || ep.cover ? `<div class="row">${ep.video ? unduhLink(ep, false) : ''}${sampulLink(ep)}</div>` : '') + b('kembali', 'Kembalikan ke Siap diunggah', it, 'link');
      break;
    case 'gagal':
      if (sub === 'video') { meta = 'Tonton dulu. Kalau sudah cukup baik, Anda bisa tetap memakainya.'; aksi = b('pakai', 'Tetap pakai video ini', it, 'btn primary block') + tanyaFix; }
      else if (sub === 'kosong') aksi = b('pesan-lagi', 'Pesan lagi topik ini', it, 'btn primary block', ` data-topik="${esc(ep.judul)}" data-n="1"`) + tanyaFix;
      else aksi = b('render', 'Coba buat lagi', it, 'btn primary block') + tanyaFix;
      aksi += b('sembunyi', 'Sembunyikan dari papan', it, 'link');
      break;
    case 'dihentikan':
    case 'terhenti': {
      meta = 'Yang sudah dikerjakan tidak hilang.';
      const busyLanjut = [...jobs.values()].some(j => AKTIF(j) && isLanjut(j));
      aksi = ep.sumber === 'produksi'
        ? (busyLanjut ? '<button class="btn primary block" disabled>Sedang dilanjutkan…</button>' : b('lanjut', 'Lanjutkan membuat', it, 'btn primary block'))
        : b('render', 'Coba buat lagi', it, 'btn primary block');
      aksi += b('sembunyi', 'Sembunyikan dari papan', it, 'link');
      break;
    }
    case 'orderGagal':
      aksi = b('pesan-lagi', 'Pesan lagi', it, 'btn primary block', ` data-topik="${esc(it.topik)}" data-n="${it.n || 1}"`) + b('sembunyi', 'Sembunyikan', it, 'link')
        + b('hapus-pesanan', 'Hapus', it, 'btn danger-quiet');
      break;
    case 'suara':
      say = 'Suaranya sedang diganti. Video lama tetap bisa dipakai.';
      aksi = (ep.video ? unduhLink(ep, true) : '') + b('batal-suara', 'Batalkan ganti suara', it, 'link');
      break;
    case 'draf':
      aksi = b('render', 'Jadikan video', it, 'btn primary block');
      break;
  }
  setHtml($('#kSay'), `${s.spin ? SPIN : ''}${esc(say)}`);
  setHtml($('#kMeta'), esc(meta));
  setHtml($('#kAksi'), aksi);

  // caption to copy
  const naskahTunggu = it.kind === 'tunggu' && ep.menunggu === 'naskah' && ep.tinjau?.naskah?.length
    ? `<div class="k-cap"><h3>Naskah</h3><div class="naskah-baca">${ep.tinjau.naskah.map(t => `<p>${esc(t)}</p>`).join('')}</div></div>` : '';
  const cap = naskahTunggu || (ep?.posting && ['siap', 'sudah'].includes(it.kind)
    ? `<div class="k-cap"><h3>Caption untuk diunggah</h3>${b('salin', 'Salin caption', it)}<div class="caption-box">${esc(ep.posting.caption)}${ep.posting.hashtag?.length ? `\n\n${esc(ep.posting.hashtag.join(' '))}` : ''}</div></div>` : '');
  setHtml($('#kCaption'), cap);

  // more actions
  const more = ep && !['aktif', 'lanjut', 'render', 'lanjutAntre'].includes(it.kind)
    ? (it.kind === 'gagal' ? '' : b('tanya', 'Tanya Asisten tentang video ini', it))
      + (['siap', 'sudah'].includes(it.kind) ? b('ganti-suara', 'Ganti suara', it) : '')
      + b('studio', 'Buka di Studio', it)
      + b('hapus', 'Hapus video', it, 'btn danger-quiet') : '';
  setHtml($('#kMore'), more);

  // technical details, closed
  const notes = it.kind === 'orderGagal' ? [it.job.langkah] : ep ? [ep.alasan, ep.catatan, ep.posting?.catatan] : [];
  const tek = notes.filter(Boolean).map(n => `<p>${esc(n)}</p>`).join('') + (ep ? b('folder', 'Buka folder', it) : '');
  setHtml($('#kTeknisIsi'), tek);
  $('#kTeknis').hidden = !tek;
}

function refreshDrawer(L) {
  if (!$('#kartu').open || !kartuKey) return;
  const f = findItem(L, kartuKey);
  if (f) { fillDrawer(f.it, f.lane); return; }
  let msg = 'Video ini tidak ditemukan lagi.';
  if (kartuKey.startsWith('job:')) {
    const j = jobs.get(kartuKey.slice(4));
    msg = j?.status === 'batal' ? 'Pesanan ini sudah dibatalkan.' : 'Pesanan ini sudah mulai dibuat. Videonya ada di kolom "Sedang dibuat".';
  }
  setHtml($('#kSay'), esc(msg));
  ['#kMeta', '#kAksi', '#kCaption', '#kMore', '#kTeknisIsi'].forEach(s => setHtml($(s), ''));
  $('#kTeknis').hidden = true; $('#kBadge').hidden = true;
}

// ---- board and drawer actions (one listener)
async function setEpStatus(id, status) {          // move right away, then confirm
  const ep = episodes.find(x => x.id === id); const old = ep?.status, oldT = ep?.diperbarui;
  if (ep) { ep.status = status; ep.diperbarui = new Date().toISOString(); scheduleBoard(); }
  try { await api(`/api/episode/${encodeURIComponent(id)}/status`, { method: 'POST', body: { status } }); }
  catch (e) { if (ep) { ep.status = old; ep.diperbarui = oldT; scheduleBoard(); } throw e; }
  loadEpisodes();
}
async function copyCaption(ep, btn) {
  const text = `${ep.posting.caption}${ep.posting.hashtag?.length ? `\n\n${ep.posting.hashtag.join(' ')}` : ''}`;
  try { await navigator.clipboard.writeText(text); }
  catch {
    const ta = document.createElement('textarea'); ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
    (btn.closest('dialog') || document.body).appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove(); btn.focus();
  }
  const old = btn.textContent; btn.textContent = '✓ Sudah disalin';
  setTimeout(() => { if (btn.isConnected) btn.textContent = old; }, 3000);
  toast('ok', 'Sudah disalin. Tempel dengan Ctrl+V.');
}
const setJumlah = n => { n = Math.max(1, Math.min(10, Math.round(Number(n)) || 1)); $('#jumlah').value = n; temaChanged(); };

async function onAksi(e) {
  const open = e.target.closest('[data-open]'); if (open) { openCard(open.dataset.open); return; }
  const btn = e.target.closest('[data-aksi]'); if (!btn) return;
  const id = btn.dataset.id, ep = episodes.find(x => x.id === id), job = jobs.get(btn.dataset.job);
  busyClick(btn, async () => {
    switch (btn.dataset.aksi) {
      case 'maju': await setEpStatus(id, 'diunggah');
        toast('ok', 'Dipindah ke "Sudah diunggah".', { aksi: 'Batalkan', onAksi: () => setEpStatus(id, 'siap-upload') }); break;
      case 'kembali': await setEpStatus(id, 'siap-upload'); toast('ok', 'Dikembalikan ke "Siap diunggah".'); break;
      case 'pakai': await setEpStatus(id, 'siap-upload'); toast('ok', 'Video dipindah ke "Siap diunggah".'); break;
      case 'lanjut': {
        // the server resumes every stopped team video at once: say so when there is more than one
        const L = boardState();
        const n = ['perlu', 'naskah', 'audio', 'dibuat'].flatMap(k => L[k]).filter(x => ['terhenti', 'dihentikan'].includes(x.kind) && x.ep.sumber === 'produksi').length;
        if (n > 1 && !(await ask(`Ini melanjutkan ${n} video yang terhenti sekaligus.`, { ya: 'Ya, lanjutkan semua', tidak: 'Jangan' }))) break;
        await api('/api/produksi/lanjutkan', { method: 'POST' });
        saveSet('dihentikan', new Set()); scheduleBoard();
        toast('ok', 'Tim akan melanjutkan video yang terhenti.'); break;
      }
      case 'render': await api(`/api/episode/${encodeURIComponent(id)}/render`, { method: 'POST' }); toast('ok', 'Video sedang disiapkan. Butuh beberapa menit.'); break;
      case 'batal-pesanan': if (job && await ask('Batalkan pesanan ini?', { ya: 'Ya, batalkan', tidak: 'Jangan', bahaya: true })) { await cancelJob(job); toast('ok', 'Pesanan dibatalkan.'); } break;
      case 'henti': {
        if (!job) break;
        const q = isLanjut(job) ? 'Hentikan pekerjaan melanjutkan video? Yang sudah dikerjakan tidak hilang.' : hentiText(job, Number(btn.dataset.sisa) || 0);
        if (await ask(q, { ya: 'Ya, hentikan', tidak: 'Jangan', bahaya: true })) { await cancelJob(job); toast('ok', 'Sudah dihentikan.'); }
        break;
      }
      case 'batal-render': if (job && await ask('Batalkan pembuatan video ini?', { ya: 'Ya, batalkan', tidak: 'Jangan', bahaya: true })) { await cancelJob(job); toast('ok', 'Dibatalkan.'); } break;
      case 'batal-suara': if (job && await ask('Batalkan penggantian suara? Video lama tetap dipakai.', { ya: 'Ya, batalkan', tidak: 'Jangan', bahaya: true })) { await cancelJob(job); toast('ok', 'Dibatalkan. Video lama tetap dipakai.'); } break;
      case 'salin': if (ep?.posting) await copyCaption(ep, btn); break;
      case 'tanya': openChat(id); break;
      case 'perbaiki': openChat(id, 'Tolong periksa dan perbaiki video ini.'); break;   // prefilled; the label says it opens a question
      case 'studio': case 'ganti-suara': $('#kartu').close(); selected = id; store.set('ep', id); showSub(btn.dataset.aksi === 'studio' ? 'proyek' : 'suara'); show('studio', { editor: false }); break;
      case 'pesan-lagi': $('#kartu').close(); show('buat'); $('#tema').value = btn.dataset.topik || ''; setJumlah(Number(btn.dataset.n) || 1); temaChanged(); $('#tema').focus(); break;
      case 'sembunyi': { const s = hiddenSet(); s.add(btn.dataset.key); saveSet('sembunyi', s); $('#kartu').close(); scheduleBoard(); toast('ok', 'Disembunyikan. Bisa ditampilkan lagi lewat tautan di bawah papan.'); break; }
      case 'folder': await api(`/api/episode/${encodeURIComponent(id)}/buka-folder`, { method: 'POST' }); toast('ok', 'Folder dibuka. Lihat jendelanya di bagian bawah layar.'); break;
      case 'hapus': await hapusVideo(id); break;
      case 'lulus': {
        if (!ep) break;   // busyClick has already disabled the button; a disabled "Lulus" never gets here
        await api(`/api/episode/${encodeURIComponent(id)}/lulus`, { method: 'POST', body: { tahap: btn.dataset.tahap } });
        toast('ok', btn.dataset.tahap === 'naskah' ? `Naskah "${ep.judul}" lulus. Tim lanjut membuat suaranya.` : `Suara "${ep.judul}" lulus. Tim lanjut membuat videonya.`);
        loadEpisodes();
        break;
      }
      case 'hapus-pesanan': {   // a failed order: its half-made video (if any) goes to the bin, the card leaves the board
        if (!job) break;
        const epPesanan = job.episode && episodes.find(x => x.id === job.episode);
        const sibuk = epPesanan && [...jobs.values()].some(x => AKTIF(x) && x.episode === epPesanan.id);
        const bisaBuang = epPesanan && !sibuk && ['gagal', 'draf'].includes(epPesanan.status);
        if (!(await ask(bisaBuang ? `Hapus pesanan yang gagal ini? Video setengah jadinya ("${epPesanan.judul}") dipindah ke tempat sampah dan masih bisa dikembalikan.` : 'Hapus pesanan yang gagal ini dari papan?', { ya: 'Ya, hapus', tidak: 'Jangan', bahaya: true }))) break;
        if (bisaBuang) await api(`/api/episode/${encodeURIComponent(epPesanan.id)}`, { method: 'DELETE' });
        const s = idSet('pesananDihapus'); s.add('job:' + job.id); saveSet('pesananDihapus', s);
        if ($('#kartu').open) $('#kartu').close();
        scheduleBoard(); loadEpisodes();
        toast('ok', 'Pesanan yang gagal sudah dihapus dari papan.');
        break;
      }
    }
  }).catch(err => toast('err', friendly(err)));
}
$('#papan').addEventListener('click', onAksi);
$('#kartu').addEventListener('click', onAksi);
// the AUTO switch on a card or in its drawer
async function onAuto(e) {
  const inp = e.target.closest('input[data-auto-ep], input[data-auto-job]'); if (!inp) return;
  const auto = inp.checked;
  inp.disabled = true;
  try {
    if (inp.dataset.autoEp) {
      const id = inp.dataset.autoEp, ep = episodes.find(x => x.id === id);
      const r = await api(`/api/episode/${encodeURIComponent(id)}/auto`, { method: 'POST', body: { auto } });
      if (ep) ep.auto = auto;
      toast('ok', !auto ? 'AUTO mati. Tim berhenti setelah naskah dan setelah suara, lalu menunggu Anda menekan Lulus.'
        : r.tugas ? 'AUTO menyala. Tim langsung melanjutkan video ini.' : 'AUTO menyala. Tim lanjut sendiri tanpa menunggu Lulus.');
      loadEpisodes();
    } else {
      const j = jobs.get(inp.dataset.autoJob);
      await api(`/api/tugas/${encodeURIComponent(inp.dataset.autoJob)}/auto`, { method: 'POST', body: { auto } });
      if (j) j.auto = auto;
      toast('ok', auto ? 'AUTO menyala untuk pesanan ini.' : 'AUTO mati untuk pesanan ini. Tim akan menunggu Lulus dari Anda setelah naskah dan setelah suara.');
    }
  } catch (err) { inp.checked = !auto; toast('err', err.status === 409 || err.status === 404 ? err.message : friendly(err)); }
  finally { inp.disabled = false; scheduleBoard(); }
}
$('#papan').addEventListener('change', onAuto);
$('#kartu').addEventListener('change', onAuto);

// ================================================================ live data (jobs over SSE, videos by fetch)
function connectEvents() {
  const es = new EventSource('/api/peristiwa');
  let lost = null;
  es.onopen = () => { clearTimeout(lost); lost = null; $('#putus').hidden = true; };
  es.onerror = () => { if (!lost) lost = setTimeout(() => { $('#putus').hidden = false; }, 5000); };
  es.addEventListener('semua', e => {
    clearTimeout(lost); lost = null; $('#putus').hidden = true;
    jobs.clear(); for (const j of JSON.parse(e.data)) jobs.set(j.id, j);
    onJobs(); loadEpisodes(); if ($('#chat').open) loadChat();       // also covers reconnects
  });
  es.addEventListener('tugas', e => {
    const j = JSON.parse(e.data), before = jobs.get(j.id); jobs.set(j.id, j);
    const changed = before?.status !== j.status;
    const grew = (j.episodeAktifSemua?.length || 0) !== (before?.episodeAktifSemua?.length || 0);
    if (changed && before && AKTIF(before) && !AKTIF(j)) jobEnded(j);
    if (changed || grew) loadEpisodes();
    if (j.jenis === 'tes-suara' && j.status === 'selesai' && changed) playSample();
    if (changed && j.status === 'selesai' && j.episode === selected && ['transkrip', 'potong', 'jeda', 'gabung', 'musik'].includes(j.jenis)) loadStudio();
    if (changed && j.jenis === 'ganti-suara' && j.episode === selected) loadVoicePane();
    if (changed && j.jenis === 'repliz' && !AKTIF(j) && $('#kartu').open && $('#kRepliz').dataset.ep === j.episode) {
      const ep = episodes.find(x => x.id === j.episode); if (ep) renderReplizDrawer(ep, ep.status === 'diunggah' ? 'sudah' : 'siap');
    }
    if (changed && j.episode === selected && j.jenis === 'render' && $('#studio').classList.contains('on')) loadDetail(selected);
    if (changed && j.jenis === 'bedah') { if (j.status === 'selesai') loadGaya(); if ($('#bedah').classList.contains('on')) loadBedah(); }
    onJobs();
  });
  es.addEventListener('chat', e => onChatEvent(JSON.parse(e.data)));
}
const onJobs = () => { scheduleBoard(); renderBusy(); syncPolling(); };

async function jobEnded(j) {
  if (j.status === 'batal') {
    // the user pressed stop themselves and already got a message; only an unexpected stop is told
    if (!userCancelled.delete(j.id) && !['tes-suara', 'gambar'].includes(j.jenis)) toast('ok', 'Dihentikan.');
    return;
  }
  const ok = j.status === 'selesai';
  if (j.jenis === 'produksi' && ok) return orderEnded(j);
  const T = {
    produksi: [null, 'Pesanan berhenti. Lihat bagian "Perlu dicek".'],
    render: ['Video sudah jadi.', 'Video belum berhasil dijadikan. Lihat bagian "Perlu dicek".'],
    'ganti-suara': ['Suara sudah diganti.', 'Suara tidak bisa diganti. Video lama tetap dipakai.'],
    'tes-suara': [null, 'Contoh suara belum bisa dibuat. Coba lagi, atau Tanya Asisten.'],   // success = the sample plays
    bedah: ['Bedah video selesai. Gaya barunya sudah ada di Pilihan gaya.', 'Video belum berhasil dibedah. Lihat di menu Bedah Video.'],
    repliz: [j.langkah || 'Video sudah dijadwalkan di Repliz.', j.langkah && !/^(Error|TypeError)/.test(j.langkah) ? j.langkah : 'Video belum terjadwal di Repliz. Coba lagi.'],
  }[j.jenis] || (['transkrip', 'potong', 'jeda', 'gabung', 'musik'].includes(j.jenis) ? ['Selesai. Hasilnya ada di bahan video.', 'Belum berhasil. Coba lagi, atau Tanya Asisten.'] : null);
  const text = T?.[ok ? 0 : 1];
  if (text) toast(ok ? 'ok' : 'err', text, !ok && ['produksi', 'render'].includes(j.jenis) ? { aksi: 'Lihat', onAksi: goPerlu } : {});
}
// An order (and a video's own "Melanjutkan" job) ends after ITS half of the work: script and voice, or the drawing.
// A video that then waits for "Lulus" or for its turn to be drawn is on its way, not a problem; only a failed or
// stalled video goes to "Perlu dicek".
async function orderEnded(j) {
  let list;
  try { list = (await api('/api/episode')).episode; } catch { return; }
  const mine = ownEpisodes(j, list).map(id => list.find(e => e.id === id)).filter(Boolean);
  if (!mine.length) {
    if (isLanjut(j)) toast('ok', 'Selesai. Tidak ada lagi video yang terhenti.');
    else toast('err', 'Pesanan selesai, tetapi tim tidak membuat video. Coba pesan lagi, atau Tanya Asisten.');
    return;
  }
  const kerja = [...jobs.values()].filter(x => x.id !== j.id && AKTIF(x));
  const ditangani = id => kerja.some(x => x.episode === id || (x.status === 'jalan' && (x.episodeAktifSemua || []).includes(id)));
  const jadi = mine.filter(e => ['siap-upload', 'diunggah'].includes(e.status)).length;
  const proses = e => WORKING.includes(e.status) || e.status === 'draf';
  const tunggu = mine.filter(e => proses(e) && e.menunggu).length;
  const jalan = mine.filter(e => proses(e) && !e.menunggu && ditangani(e.id)).length;
  const masalah = mine.length - jadi - tunggu - jalan;      // failed, or stopped with nobody working on it
  const bagian = [jadi && `${jadi} video sudah jadi.`, jalan && `${jalan} video sedang dibuat atau menunggu giliran.`,
    tunggu && `${tunggu} video menunggu Lulus dari Anda.`].filter(Boolean);
  if (masalah) toast('err', [...bagian, `${masalah} video perlu dicek.`].join(' '), { aksi: 'Lihat', onAksi: goPerlu });
  else if (!jalan && !tunggu) toast('ok', `${jadi} video sudah jadi. Ada di kolom "Siap diunggah".`);
  else toast('ok', isLanjut(j) || tunggu ? bagian.join(' ') : `Naskah dan suara sudah jadi. ${bagian.join(' ')}`);
}

// while the team works it writes its progress into files; look again every few seconds
let pollTimer = null;
function syncPolling() {
  const on = [...jobs.values()].some(j => AKTIF(j) && ['produksi', 'render', 'ganti-suara'].includes(j.jenis));
  if (on && !pollTimer) pollTimer = setInterval(() => loadEpisodes({ poll: true }), 8000);
  if (!on && pollTimer) { clearInterval(pollTimer); pollTimer = null; }
}

let epSeq = 0, epErrShown = false;
async function loadEpisodes({ poll = false } = {}) {
  const n = ++epSeq;
  let list;
  try { list = (await api('/api/episode')).episode; }
  catch { if (n === epSeq && !epErrShown) { epErrShown = true; toast('err', 'Daftar video belum bisa dimuat. Coba lagi sebentar lagi.'); } return; }
  if (n !== epSeq) return;
  epErrShown = false; epLoaded = true;
  episodes = list.sort((a, b) => tms(b.dibuat) - tms(a.dibuat));
  if (selected && !episodes.some(e => e.id === selected)) selected = null;
  if (!selected && episodes[0]) selected = episodes[0].id;
  scheduleBoard();
  if ($('#studio').classList.contains('on')) {
    renderEpisodes(); renderEditorPicker();
    if (!poll && selected) loadDetail(selected);
  }
}

// ================================================================ Studio → Video saya
const PLAIN = { draf: ['wait', 'Draf'], 'siap-upload': ['ok', 'Siap diunggah'], diunggah: ['teal', 'Sudah diunggah'], gagal: ['err', 'Perlu dicek'] };
const plainInfo = ep => PLAIN[ep.status] || (WORKING.includes(ep.status) ? ['run', 'Sedang dibuat'] : ['wait', 'Draf']);
const plainBadge = ep => { const [c, l] = plainInfo(ep); return `<span class="badge inline ${c}">${l}</span>`; };
const thumb = (ep, cls = 'thumb') => ep.gambar ? `<img class="${cls}" src="${esc(ep.gambar)}" alt="">` : `<span class="${cls}" aria-hidden="true"></span>`;

let epListSig = null;
function renderEpisodes() {
  // rebuilt only when what it shows changes (the list is polled while the team works)
  const sig = selected + '\u0002' + episodes.map(ep => [ep.id, ep.judul, ep.status, ep.gambar, ep.dibuat].join('\u0001')).join('\u0002');
  if (sig === epListSig) return;
  epListSig = sig;
  $('#epList').innerHTML = episodes.length ? episodes.map(ep => `
    <button class="ep${ep.id === selected ? ' on' : ''}" data-ep="${esc(ep.id)}" aria-pressed="${ep.id === selected}">
      ${thumb(ep)}
      <span><b>${esc(ep.judul)}</b>${plainBadge(ep)}<small>Dibuat ${esc(tgl(ep.dibuat))}</small></span>
    </button>`).join('') : '<p class="empty">Belum ada video.</p>';
}
$('#epList').addEventListener('click', e => {
  const id = e.target.closest('[data-ep]')?.dataset.ep;
  if (!id) return;
  selected = id; store.set('ep', id);
  renderEpisodes(); loadDetail(id);
  $(`#epList [data-ep="${CSS.escape(id)}"]`)?.focus({ preventScroll: true });
  $('#epDetail').scrollIntoView({ behavior: motionOk() ? 'smooth' : 'auto', block: 'nearest' });
});

async function loadDetail(id) {
  let d;
  try { d = await api(`/api/episode/${encodeURIComponent(id)}`); } catch { $('#epDetail').hidden = true; return; }
  if (id !== selected) return;
  const ep = d.episode;
  $('#epDetail').hidden = false;
  $('#dJudul').textContent = ep.judul;
  const [c, l] = plainInfo(ep);
  $('#dStatus').className = `badge inline ${c}`; $('#dStatus').textContent = l;
  $('#dInfo').textContent = `Dibuat ${tgl(ep.dibuat)} · ${ep.video ? 'video terakhir dibuat ' + tgl(ep.video.waktu) : 'belum dijadikan video'}`;
  const img = $('#dGambar');
  if (ep.gambar) { img.src = ep.gambar; img.hidden = false; } else img.hidden = true;
  const rendering = [...jobs.values()].some(j => j.episode === id && j.jenis === 'render' && AKTIF(j));
  $('#dRender').disabled = rendering; $('#dRender').textContent = rendering ? 'Sedang dibuat…' : (ep.video ? 'Buat ulang video' : 'Jadikan video');
  // plain names; sound plays right here instead of opening a raw file in a new window
  $('#bahanList').innerHTML = d.bahan.map(g => `<h4>${esc(g.label)} (${g.files.length})</h4>${g.files.length
    ? `<ul>${g.files.map(f => `<li><span>${esc(plainFile(f))}</span>${g.jenis === 'audio' ? `<audio controls preload="none" src="${esc(f.url)}" aria-label="Putar ${esc(plainFile(f))}"></audio>` : ''}</li>`).join('')}</ul>`
    : '<p class="empty" style="padding:.2rem 0">Belum ada.</p>'}`).join('');
}

$('#formBaru').addEventListener('submit', async e => {
  e.preventDefault();
  const judul = $('#judulBaru').value.trim();
  if (!judul) { $('#judulBaru').focus(); toast('err', 'Judul video belum diisi.'); return; }
  const btn = e.submitter || $('#formBaru button[type=submit]');
  busyClick(btn, async () => {
    setUiBusy('Membuat video baru…');
    try {
      const { episode } = await api('/api/episode', { method: 'POST', body: { judul } });
      $('#judulBaru').value = '';
      selected = episode.id; store.set('ep', episode.id);
      toast('ok', `Video "${episode.judul}" dibuat.`);
      await loadEpisodes();
    } catch (err) { toast('err', friendly(err)); }
    finally { setUiBusy(''); }
  });
});

$('#dEditor').addEventListener('click', () => { show('studio'); showSub('editor'); });
$('#dRender').addEventListener('click', e => busyClick(e.currentTarget, () => queueRender(selected)));
$('#dFolder').addEventListener('click', () => api(`/api/episode/${encodeURIComponent(selected)}/buka-folder`, { method: 'POST' })
  .then(() => toast('ok', 'Folder dibuka. Lihat jendelanya di bagian bawah layar.'))
  .catch(e => toast('err', friendly(e))));

async function queueRender(id) {
  if (!id) return;
  try {
    await api(`/api/episode/${encodeURIComponent(id)}/render`, { method: 'POST' });
    toast('ok', 'Video sedang disiapkan. Butuh beberapa menit.');
    if (selected === id) setTimeout(() => { $('#dRender').disabled = true; $('#dRender').textContent = 'Sedang dibuat…'; });
  } catch (e) { toast('err', e.status === 409 ? friendly(e) : 'Video belum bisa dibuat. Coba lagi sebentar lagi.'); }
}

// ---- uploads
const drop = $('#drop');
['dragenter', 'dragover'].forEach(ev => drop.addEventListener(ev, e => { e.preventDefault(); drop.classList.add('over'); }));
['dragleave', 'drop'].forEach(ev => drop.addEventListener(ev, e => { e.preventDefault(); drop.classList.remove('over'); }));
drop.addEventListener('drop', e => upload([...e.dataTransfer.files]));
$('#fileInput').addEventListener('change', e => { upload([...e.target.files]); e.target.value = ''; });

function putFile(id, file, onProgress) {
  return new Promise((resolve, reject) => {
    const x = new XMLHttpRequest();
    x.open('PUT', `/api/episode/${encodeURIComponent(id)}/bahan?nama=${encodeURIComponent(file.name)}`);
    x.upload.onprogress = e => e.lengthComputable && onProgress && onProgress(e.loaded / e.total);
    x.onload = () => { let j = {}; try { j = JSON.parse(x.responseText); } catch {} if (x.status < 300) resolve(j); else { const er = new Error(j.error || ''); er.status = x.status; reject(er); } };
    x.onerror = () => { const er = new Error('offline'); er.status = 0; reject(er); };
    x.send(file);
  });
}

async function upload(files) {
  if (!files.length || !selected) return;
  const id = selected;
  setUiBusy('Menyimpan bahan…');
  let gagal = 0, first = null;
  for (const f of files) { try { await putFile(id, f); } catch (e) { gagal++; first ??= e; } }
  setUiBusy('');
  // say why (e.g. "this kind of file is not supported"): retrying the same file would never help
  if (gagal) toast('err', `${gagal === files.length ? 'Bahan belum tersimpan' : `${gagal} dari ${files.length} bahan belum tersimpan`}. ${friendly(first)}`);
  else toast('ok', 'Bahan tersimpan.');
  loadDetail(id);
}

// ---- shared "video being changed" picker
let pickerSig = '';
function renderEditorPicker() {
  const sel = $('#stPilih');
  const sig = episodes.map(ep => ep.id + '\u0001' + ep.judul).join('\u0002');
  if (sig !== pickerSig) { pickerSig = sig; sel.innerHTML = episodes.map(ep => `<option value="${esc(ep.id)}">${esc(ep.judul)}</option>`).join(''); }
  if (selected) sel.value = selected;
  $('#pickBar').hidden = store.get('studio') === 'proyek' || !episodes.length;
  $('#edRender').disabled = !episodes.length; $('#edJendela').disabled = !episodes.length;
}
$('#stPilih').addEventListener('change', async e => {
  if (trDirty && !(await ask('Perubahan tulisan belum disimpan. Pindah video dan buang perubahan itu?', { ya: 'Ya, buang', tidak: 'Jangan' }))) { e.target.value = selected; return; }
  if (trDirty) setDirty(false);
  selected = e.target.value; store.set('ep', selected);
  renderEpisodes(); loadDetail(selected);
  const sub = store.get('studio');
  if (sub === 'editor') openEditor();
  if (sub === 'transkrip' || sub === 'potong') loadStudio();
  if (sub === 'suara') loadVoicePane();
});

// ---- editor (shown inside the app)
let editorFor = null;
$('#edRender').addEventListener('click', e => busyClick(e.currentTarget, () => queueRender(selected)));
$('#edJendela').addEventListener('click', () => { if ($('#edFrame').src) window.open($('#edFrame').src, '_blank', 'noopener'); });

async function openEditor() {
  if (!selected) { $('#edFrame').hidden = true; $('#edKosong').hidden = false; return; }
  if (editorFor === selected && $('#edFrame').src) return;
  setUiBusy('Membuka layar ubah tampilan…');
  try {
    const { url } = await api(`/api/episode/${encodeURIComponent(selected)}/editor`, { method: 'POST' });
    editorFor = selected;
    $('#edFrame').src = url; $('#edFrame').hidden = false; $('#edKosong').hidden = true;
  } catch (e) { console.warn('[motionlab] editor', e?.status, e?.message); toast('err', 'Layar ubah tampilan belum bisa dibuka. Coba lagi sebentar lagi.'); }
  finally { setUiBusy(''); }
}

// ---- Studio data: materials + spoken text for the selected video
let bahan = [];   // [{ jenis, label, files: [{ nama, rel, ukuran, url }] }]
const filesOf = jenis => bahan.filter(g => jenis === 'semua' ? ['footage', 'audio'].includes(g.jenis) : g.jenis === jenis).flatMap(g => g.files);
const urlOf = rel => filesOf('semua').find(f => f.rel === rel)?.url || '';
const PLAIN_FILE = [[/^narasi/i, 'Suara pembaca'], [/^sfx/i, 'Efek suara'], [/^(?:musik|music|bgm)/i, 'Musik'], [/^(?:final|out|hasil)\b/i, 'Video jadi']];
function plainFile(f) {
  const base = f.nama.replace(/\.[^.]+$/, '');
  const hit = PLAIN_FILE.find(([re]) => re.test(base));
  return hit ? hit[1] + (/\d+$/.test(base) && !/^final|^out/i.test(base) ? ` ${base.match(/\d+$/)[0]}` : '') : base.replace(/[_-]+/g, ' ');
}

function fillSelect(sel) {
  const files = filesOf(sel.dataset.jenis || 'semua'), keep = sel.value;
  sel.innerHTML = files.length
    ? files.map(f => `<option value="${esc(f.rel)}">${esc(plainFile(f))}</option>`).join('')
    : '<option value="">Belum ada rekaman. Tambahkan di Video saya.</option>';
  if (files.some(f => f.rel === keep)) sel.value = keep;
  sel.disabled = !files.length;
}

async function loadStudio() {
  if (!selected) return;
  const id = selected;
  try {
    const [d, t] = await Promise.all([api(`/api/episode/${encodeURIComponent(id)}`), api(`/api/episode/${encodeURIComponent(id)}/transkrip`)]);
    if (id !== selected) return;
    bahan = d.bahan;
    $('#trSumber').dataset.jenis = 'semua';
    [$('#trSumber'), $('#ptSumber'), $('#jdSumber'), $('#msVideo'), $('#msMusik')].forEach(fillSelect);
    $('#trMulai').disabled = !filesOf('semua').length;
    ['#ptJalan', '#jdJalan'].forEach(s => { $(s).disabled = !filesOf('semua').length; });
    $('#msJalan').disabled = !filesOf('footage').length || !filesOf('audio').length;
    previewTrim();
    renderJoinList();
    if (!trDirty) renderTranscript(t.transkrip);
  } catch (e) { toast('err', friendly(e)); }
}

// ---- spoken text (transcript)
let trData = null, trEdits = [], trShift = 0, trDirty = false;
const tfmt = s => { s = Math.max(0, s); const m = Math.floor(s / 60); return `${m}:${(s - m * 60).toFixed(1).padStart(4, '0').replace('.', ',')}`; };
const setDirty = v => { trDirty = v; $('#trSimpan').disabled = !v; $('#trBelum').hidden = !v; };

function renderTranscript(t) {
  trData = t; trShift = 0; setDirty(false);
  $('#trGeser').textContent = '0,0 detik';
  if (!t) {
    $('#trHasil').hidden = true;
    $('#trCatatan').textContent = 'Video ini belum punya tulisan.';
    return;
  }
  trEdits = t.segments.map(s => s.text);
  if ([...$('#trSumber').options].some(o => o.value === t.sumber)) $('#trSumber').value = t.sumber;
  $('#trCatatan').textContent = 'Tulisan sudah pernah dibuat. Membuat lagi akan menggantinya.';
  $('#trInfo').textContent = `${t.segments.length} baris · diperbarui ${tgl(t.diperbarui || t.dibuat)}`;
  $('#trSrt').href = `/api/episode/${encodeURIComponent(selected)}/transkrip.srt`;
  const src = urlOf(t.sumber);
  if ($('#trVideo').dataset.src !== src) { $('#trVideo').src = src; $('#trVideo').dataset.src = src; }
  $('#trHasil').hidden = false;
  drawLines();
}

function drawLines() {
  $('#trBaris').innerHTML = trData.segments.map((s, i) => `<li data-i="${i}">
    <button class="t" data-i="${i}" aria-label="Putar dari ${tfmt(s.start + trShift)}">${tfmt(s.start + trShift)}</button>
    <input type="text" value="${esc(trEdits[i])}" data-i="${i}" aria-label="Baris ${i + 1}, mulai ${tfmt(s.start + trShift)}"${trEdits[i] !== s.text ? ' class="edited"' : ''}>
  </li>`).join('');
}

$('#trBaris').addEventListener('click', e => {
  const bt = e.target.closest('button.t'); if (!bt) return;
  const v = $('#trVideo'); v.currentTime = trData.segments[bt.dataset.i].start; v.play().catch(() => {});
});
$('#trBaris').addEventListener('input', e => {
  const i = e.target.dataset.i; if (i === undefined) return;
  trEdits[i] = e.target.value; e.target.classList.toggle('edited', e.target.value !== trData.segments[i].text); setDirty(true);
});
$$('[data-geser]').forEach(bt => bt.addEventListener('click', () => {
  trShift = Math.round((trShift + Number(bt.dataset.geser)) * 10) / 10;
  trShift = Math.max(-5, Math.min(5, trShift));
  $('#trGeser').textContent = `${trShift > 0 ? '+' : ''}${trShift.toFixed(1).replace('.', ',')} detik`;
  drawLines(); setDirty(true);
}));
$('#trVideo').addEventListener('timeupdate', () => {
  if (!trData) return;
  const t = $('#trVideo').currentTime;
  const i = trData.segments.findIndex(s => t >= s.start && t < s.end + 0.15);
  $$('#trBaris li').forEach(li => li.classList.toggle('now', Number(li.dataset.i) === i));
  if (i >= 0 && !$('#trVideo').paused) $(`#trBaris li[data-i="${i}"]`)?.scrollIntoView({ block: 'nearest' });
});

$('#trSimpan').addEventListener('click', e => busyClick(e.currentTarget, async () => {
  try {
    const { transkrip } = await api(`/api/episode/${encodeURIComponent(selected)}/transkrip/simpan`, { method: 'POST', body: { baris: trEdits.map(text => ({ text })), geser: trShift } });
    renderTranscript(transkrip);
    toast('ok', 'Tulisan tersimpan.');
  } catch (err) { toast('err', friendly(err)); }
}));

$('#trMulai').addEventListener('click', e => busyClick(e.currentTarget, async () => {
  const sumber = $('#trSumber').value;
  if (!sumber) return;
  if (trData && !(await ask('Video ini sudah punya tulisan. Buat lagi dan ganti yang lama?', { ya: 'Ya, buat lagi', tidak: 'Jangan' }))) return;
  try { await api(`/api/episode/${encodeURIComponent(selected)}/transkrip`, { method: 'POST', body: { sumber, bahasa: $('#trBahasa').value } }); setDirty(false); }
  catch (err) { toast('err', friendly(err)); }
}));
window.addEventListener('beforeunload', e => { if (trDirty) { e.preventDefault(); e.returnValue = ''; } });

// ---- recording tools (Potong & gabung)
async function runTool(body) {
  try { await api(`/api/episode/${encodeURIComponent(selected)}/alat`, { method: 'POST', body }); }
  catch (e) { toast('err', friendly(e)); }
}

function previewTrim() {
  const rel = $('#ptSumber').value, v = $('#ptVideo'), src = urlOf(rel);
  if (v.dataset.src === src) return;
  v.dataset.src = src; v.src = src; v.hidden = !src;
  $('#ptMulai').value = 0; $('#ptSelesai').value = ''; $('#ptInfo').textContent = '';
}
$('#ptSumber').addEventListener('change', previewTrim);
$('#ptVideo').addEventListener('loadedmetadata', () => {
  const d = $('#ptVideo').duration;
  if (Number.isFinite(d)) { $('#ptSelesai').value = d.toFixed(1); $('#ptSelesai').max = d.toFixed(1); $('#ptInfo').textContent = `Panjang rekaman: ${d < 60 ? Math.round(d) + ' detik' : 'sekitar ' + Math.round(d / 60) + ' menit'}`; }
});
$$('[data-posisi]').forEach(bt => bt.addEventListener('click', () => { $('#' + bt.dataset.posisi).value = $('#ptVideo').currentTime.toFixed(1); }));
$('#ptJalan').addEventListener('click', e => {
  const mulai = Number($('#ptMulai').value), selesai = Number($('#ptSelesai').value);
  if (!(selesai > mulai)) { toast('err', 'Waktu selesai harus sesudah waktu mulai.'); return; }
  busyClick(e.currentTarget, () => runTool({ alat: 'potong', sumber: $('#ptSumber').value, mulai, selesai }));
});
$('#jdJalan').addEventListener('click', e => busyClick(e.currentTarget, () => runTool({ alat: 'jeda', sumber: $('#jdSumber').value, minimal: Number($('#jdMinimal').value), batas: Number($('#jdBatas').value) })));

let gbOrder = [];
function renderJoinList() {
  const vids = filesOf('footage');
  gbOrder = gbOrder.filter(r => vids.some(f => f.rel === r));
  $('#gbDaftar').innerHTML = vids.length ? vids.map(f => {
    const n = gbOrder.indexOf(f.rel) + 1;
    return `<li><label><input type="checkbox" value="${esc(f.rel)}"${n ? ' checked' : ''}><span class="no">${n || ''}</span>${esc(plainFile(f))}</label></li>`;
  }).join('') : '<li class="empty">Belum ada rekaman video. Tambahkan di Video saya.</li>';
  $('#gbJalan').disabled = gbOrder.length < 2;
  $('#gbJalan').textContent = gbOrder.length >= 2 ? `Gabung ${gbOrder.length} rekaman` : 'Gabung';
}
$('#gbDaftar').addEventListener('change', e => {
  const rel = e.target.value;
  gbOrder = e.target.checked ? [...gbOrder.filter(r => r !== rel), rel] : gbOrder.filter(r => r !== rel);
  // update the order numbers in place, so focus stays on the checkbox (keyboard users)
  $$('#gbDaftar input').forEach(x => { x.closest('label').querySelector('.no').textContent = (gbOrder.indexOf(x.value) + 1) || ''; });
  $('#gbJalan').disabled = gbOrder.length < 2;
  $('#gbJalan').textContent = gbOrder.length >= 2 ? `Gabung ${gbOrder.length} rekaman` : 'Gabung';
});
$('#gbUlang').addEventListener('click', () => { gbOrder = []; renderJoinList(); });
$('#gbJalan').addEventListener('click', e => busyClick(e.currentTarget, () => runTool({ alat: 'gabung', sumber: gbOrder })));

$('#msVol').addEventListener('input', e => { $('#msVolOut').textContent = `${e.target.value}%`; });
$('#msJalan').addEventListener('click', e => busyClick(e.currentTarget, () => runTool({ alat: 'musik', video: $('#msVideo').value, musik: $('#msMusik').value, volume: Number($('#msVol').value), fade: $('#msFade').checked })));

// ---- Studio → Ganti suara
const voiceLabel = v => `${v.nama} — ${v.jenis}, ${String(v.ket || '').replace(/dipilih untuk motionlab/i, 'disarankan').replace(/,?\s*suara Studio Konten/i, '')}`;
const kira = d => d < 60 ? `sekitar ${Math.round(d)} detik` : `sekitar ${Math.round(d / 60)} menit`;
let voicesCache = null;
async function loadVoicePane() {
  if (!selected) { $('#svInfo').textContent = 'Pilih video dulu di atas.'; return; }
  try {
    const [v, s] = await Promise.all([api(`/api/episode/${encodeURIComponent(selected)}/suara`), voicesCache ? Promise.resolve(voicesCache) : api('/api/suara')]);
    voicesCache = s;
    $('#svInfo').textContent = v.ada ? (v.durasi ? `Panjang suara ${kira(v.durasi)}.` : 'Video ini sudah punya suara.') : 'Video ini belum punya suara.';
    const a = $('#svAudio'); if (v.url) { if (a.dataset.src !== v.url) { a.src = v.url; a.dataset.src = v.url; } a.hidden = false; } else a.hidden = true;
    $('#svVoice').innerHTML = s.voices.map(x => `<option value="${esc(x.id)}">${esc(voiceLabel(x))}</option>`).join('');
    $('#svVoice').value = s.pilihan.voice; $('#svGaya').value = s.pilihan.gaya || 'ceria';
    const can = v.naskah && s.adaKunci;
    $('#svGanti').disabled = !can;
    $('#svCatatan').textContent = !v.naskah ? 'Video ini belum punya teks untuk dibacakan.' : !s.adaKunci ? 'Suara pembaca belum tersambung. Minta bantuan teknisi.' : '';
    $('#svNaskah').textContent = v.teks || 'Belum ada teks.';
  } catch { $('#svInfo').textContent = 'Belum bisa dimuat.'; }
}
$('#svGanti').addEventListener('click', e => busyClick(e.currentTarget, async () => {
  if (!(await ask('Ganti suara video ini? Video akan dibuat ulang. Butuh beberapa menit.', { ya: 'Ya, ganti suara', tidak: 'Jangan' }))) return;
  try { await api(`/api/episode/${encodeURIComponent(selected)}/suara`, { method: 'POST', body: { voice: $('#svVoice').value, gaya: $('#svGaya').value, kecepatan: Number($('#svCepat').value) } }); toast('ok', 'Suara sedang diganti. Butuh beberapa menit.'); }
  catch (err) { toast('err', friendly(err)); }
}));
function uploadOwnVoice(file) {
  if (!file || !selected) return;
  setUiBusy('Mengirim rekaman suara…');
  const x = new XMLHttpRequest();
  x.open('PUT', `/api/episode/${encodeURIComponent(selected)}/suara-sendiri?nama=${encodeURIComponent(file.name)}`);
  x.onload = () => {
    setUiBusy('');
    let j = {}; try { j = JSON.parse(x.responseText); } catch {}
    if (x.status === 400 && /file suara/i.test(j.error || '')) toast('err', 'File ini bukan rekaman suara. Pilih rekaman suara dari HP atau komputer Anda.');
    else if (x.status >= 300) { const er = new Error(j.error || ''); er.status = x.status; toast('err', friendly(er)); }
    else toast('ok', 'Rekaman diterima. Video dibuat ulang, butuh beberapa menit.');
  };
  x.onerror = () => { setUiBusy(''); const er = new Error('offline'); er.status = 0; toast('err', friendly(er)); };
  x.send(file);
}
const svDrop = $('#svDrop');
['dragenter', 'dragover'].forEach(ev => svDrop.addEventListener(ev, e => { e.preventDefault(); svDrop.classList.add('over'); }));
['dragleave', 'drop'].forEach(ev => svDrop.addEventListener(ev, e => { e.preventDefault(); svDrop.classList.remove('over'); }));
svDrop.addEventListener('drop', e => uploadOwnVoice(e.dataTransfer.files[0]));
$('#svFile').addEventListener('change', e => { uploadOwnVoice(e.target.files[0]); e.target.value = ''; });


// ================================================================ Buat Video → Suara pembaca & Backsound
// Every order form has one .audio-pick block: the reader voice (Video Cerita from a topic or a script) and the
// backsound (all forms): "biar tim pilih", none, a built-in track, or the owner's own upload (kept for next time).
const GAYA_PILIH = [['ceria', 'Ceria'], ['tenang', 'Tenang'], ['semangat', 'Sangat bersemangat'], ['serius', 'Serius']];
const CEPAT_PILIH = [['0.8', '0.8 (pelan)'], ['0.9', '0.9'], ['1', '1 (biasa)'], ['1.1', '1.1'], ['1.15', '1.15'], ['1.2', '1.2'], ['1.3', '1.3 (cepat)']];
const opsi = list => list.map(([v, t]) => `<option value="${v}">${t}</option>`).join('');
let bsList = [], bsDefault = { voice: '', gaya: 'ceria' };
const bsAudio = new Audio(); let bsMain = null;
$$('.audio-pick').forEach((el, i) => {
  const pembaca = el.dataset.pembaca === '1';
  el.innerHTML = (pembaca ? `
    <div class="ap-box">
      <span class="lbl">Suara pembaca</span>
      <label class="fld"><span class="sr">Suara</span><select class="pb-voice" aria-describedby="apH${i}"></select></label>
      <div class="form-row">
        <label class="fld">Gaya bicara<select class="pb-gaya">${opsi(GAYA_PILIH)}</select></label>
        <label class="fld">Kecepatan<select class="pb-cepat">${opsi(CEPAT_PILIH)}</select></label>
      </div>
      <p class="hint pb-info" id="apH${i}" aria-live="polite"></p>
    </div>` : '') + `
    <div class="ap-box">
      <span class="lbl">Backsound <span class="opt">(musik latar)</span></span>
      <label class="fld"><span class="sr">Pilih backsound</span><select class="bs-pilih"></select></label>
      <p class="hint bs-ket"></p>
      <div class="bs-aksi">
        <button type="button" class="btn bs-putar" disabled>▶ Dengarkan</button>
        <label class="btn bs-upload"><input type="file" accept="audio/*,.mp3,.wav,.m4a,.aac,.ogg,.opus,.flac" hidden>Upload backsound…</label>
        <button type="button" class="btn quiet bs-hapus" hidden>Hapus dari daftar</button>
      </div>
      <label class="fld bs-vol" hidden><span>Volume backsound: <output>15%</output></span><input type="range" min="5" max="40" step="5" value="15"></label>
      <p class="hint bs-info" aria-live="polite">${pembaca ? 'Diputar pelan di bawah suara pembaca, sepanjang video.' : 'Diputar pelan di bawah suara asli, sepanjang video.'}</p>
    </div>`;
  const q = c => el.querySelector(c);
  const sel = q('.bs-pilih'), vol = q('.bs-vol input');
  const sync = () => {
    const b = bsList.find(x => x.id === sel.value);
    q('.bs-vol').hidden = !b; q('.bs-putar').disabled = !b;
    q('.bs-ket').textContent = b ? (b.ket || (b.sumber === 'milik' ? 'Backsound yang Anda upload.' : '')) : sel.value === 'tanpa' ? 'Video hanya berisi suara dan efek suara.' : 'Tim memilih sendiri musik atau efek suara yang cocok.'; q('.bs-hapus').hidden = b?.sumber !== 'milik';
    if (bsMain === el && (!b || bsAudio.dataset.id !== b.id)) stopBacksound();
    store.set('backsound', sel.value);
  };
  sel.addEventListener('change', sync);
  vol.addEventListener('input', () => { q('.bs-vol output').textContent = `${vol.value}%`; bsAudio.volume = Math.min(1, vol.value / 40); store.set('backsoundVol', vol.value); });
  q('.bs-putar').addEventListener('click', () => {
    const b = bsList.find(x => x.id === sel.value);
    if (!b) return;
    if (bsMain === el && !bsAudio.paused) return stopBacksound();
    stopBacksound();
    bsAudio.src = b.url; bsAudio.dataset.id = b.id; bsAudio.loop = true; bsAudio.volume = Math.min(1, vol.value / 40);
    bsMain = el; bsAudio.play().catch(() => toast('err', 'Musik ini belum bisa diputar.'));
    q('.bs-putar').textContent = '■ Berhenti';
  });
  q('.bs-upload input').addEventListener('change', e => { const f = e.target.files[0]; e.target.value = ''; if (f) uploadBacksound(f, el); });
  q('.bs-hapus').addEventListener('click', async () => {
    const b = bsList.find(x => x.id === sel.value);
    if (!b || b.sumber !== 'milik') return;
    if (!(await ask(`Hapus "${b.nama}" dari daftar backsound? Video yang sudah jadi tidak berubah.`, { ya: 'Ya, hapus', tidak: 'Jangan' }))) return;
    try { await api(`/api/backsound?id=${encodeURIComponent(b.id)}`, { method: 'DELETE' }); sel.value = 'otomatis'; await loadAudioPick(); toast('ok', 'Backsound dihapus dari daftar.'); }
    catch (err) { toast('err', friendly(err)); }
  });
  if (pembaca) {
    const v = q('.pb-voice');
    v.addEventListener('change', () => { store.set('pembacaVoice', v.value); pembacaInfo(el); });
    q('.pb-gaya').addEventListener('change', e => store.set('pembacaGaya', e.target.value));
    q('.pb-cepat').addEventListener('change', e => store.set('pembacaCepat', e.target.value));
  }
  // after a sent order the form is reset: put the remembered choices back (the fields clear after this event)
  el.closest('form')?.addEventListener('reset', () => setTimeout(() => isiAudioPick(el)));
});
function stopBacksound() {
  bsAudio.pause();
  if (bsMain) bsMain.querySelector('.bs-putar').textContent = '▶ Dengarkan';
  bsMain = null;
}
function pembacaInfo(el) {
  const v = voicesCache?.voices.find(x => x.id === el.querySelector('.pb-voice').value);
  el.querySelector('.pb-gaya').disabled = v && !v.gaya;
  el.querySelector('.pb-info').textContent = !voicesCache?.adaKunci ? 'Suara pembaca belum tersambung di komputer ini. Pilihan ini tetap disimpan dan dipakai setelah kunci Speko diisi di Pengaturan.'
    : v && !v.gaya ? 'Suara ini tidak memakai gaya bicara.' : '';
}
/** put the options and the remembered (or brand.json) choice into one block */
function isiAudioPick(el) {
  const sel = el.querySelector('.bs-pilih'), now = sel.value || store.get('backsound') || 'otomatis';
  const grup = (label, items) => items.length ? `<optgroup label="${label}">${items.map(b => `<option value="${esc(b.id)}">${esc(b.nama)}</option>`).join('')}</optgroup>` : '';
  sel.innerHTML = `<option value="otomatis">Biar tim yang pilih</option><option value="tanpa">Tanpa backsound</option>`
    + grup('Backsound bawaan', bsList.filter(b => b.sumber === 'bawaan')) + grup('Backsound saya', bsList.filter(b => b.sumber === 'milik'));
  sel.value = [...sel.options].some(o => o.value === now) ? now : 'otomatis';
  const vol = el.querySelector('.bs-vol input'); vol.value = store.get('backsoundVol') || 15; el.querySelector('.bs-vol output').textContent = `${vol.value}%`;
  sel.dispatchEvent(new Event('change'));
  const v = el.querySelector('.pb-voice');
  if (v && voicesCache) {
    v.innerHTML = voicesCache.voices.map(x => `<option value="${esc(x.id)}">${esc(voiceLabel(x))}</option>`).join('');
    const ingat = store.get('pembacaVoice');
    v.value = voicesCache.voices.some(x => x.id === ingat) ? ingat : (bsDefault.voice || voicesCache.voices[0]?.id);
    el.querySelector('.pb-gaya').value = store.get('pembacaGaya') || bsDefault.gaya || 'ceria';
    el.querySelector('.pb-cepat').value = CEPAT_PILIH.some(([c]) => c === store.get('pembacaCepat')) ? store.get('pembacaCepat') : '1';
    pembacaInfo(el);
  }
}
async function loadAudioPick() {
  try {
    const [s, b] = await Promise.all([voicesCache ? Promise.resolve(voicesCache) : api('/api/suara'), api('/api/backsound')]);
    voicesCache = s; bsList = b.backsound || [];
    bsDefault = { voice: s.pilihan?.voice || '', gaya: s.pilihan?.gaya || 'ceria' };
    $$('.audio-pick').forEach(isiAudioPick);
  } catch (err) { console.warn('[motionlab] pilihan suara/backsound', err); }
}
function uploadBacksound(file, el) {
  if (!isAudio(file)) { toast('err', 'Pilih file musik (mp3, m4a, wav, ogg).'); return; }
  const info = el.querySelector('.bs-info'), awal = info.textContent;
  const x = new XMLHttpRequest();
  x.open('PUT', `/api/backsound?nama=${encodeURIComponent(file.name)}`);
  x.upload.onprogress = e => { if (e.lengthComputable) info.textContent = `Mengirim backsound… ${Math.floor(e.loaded / e.total * 100)}%`; };
  x.onload = async () => {
    info.textContent = awal;
    let j = {}; try { j = JSON.parse(x.responseText); } catch {}
    if (x.status >= 300) { toast('err', x.status === 400 ? (j.error || 'File ini bukan musik.') : friendly(Object.assign(new Error(j.error || ''), { status: x.status }))); return; }
    store.set('backsound', j.backsound.id);
    el.querySelector('.bs-pilih').value = '';
    await loadAudioPick();
    el.querySelector('.bs-pilih').value = j.backsound.id; el.querySelector('.bs-pilih').dispatchEvent(new Event('change'));
    toast('ok', `"${j.backsound.nama}" ditambahkan ke daftar backsound dan dipilih.`);
  };
  x.onerror = () => { info.textContent = awal; toast('err', friendly(Object.assign(new Error('offline'), { status: 0 }))); };
  info.textContent = 'Mengirim backsound…';
  x.send(file);
}
/** what one order form sends: { pembaca?, backsound } */
function pilihanAudio(form) {
  const el = form.querySelector('.audio-pick');
  if (!el) return {};
  const out = {}, sel = el.querySelector('.bs-pilih').value;
  out.backsound = sel === 'tanpa' ? 'tanpa' : bsList.some(b => b.id === sel) ? { id: sel, volume: Number(el.querySelector('.bs-vol input').value) } : 'otomatis';
  const v = el.querySelector('.pb-voice');
  if (v?.value) out.pembaca = { voice: v.value, gaya: el.querySelector('.pb-gaya').value, kecepatan: Number(el.querySelector('.pb-cepat').value) };
  return out;
}
loadAudioPick();

// ================================================================ Buat Video: the order form
const form = $('#formProduksi');
let chosenMode = store.get('mode') === 'teliti' ? 'teliti' : 'cepat';
form.querySelector(`input[name=mode][value="${chosenMode}"]`).checked = true;
form.addEventListener('change', e => { if (e.target.name === 'mode') { chosenMode = form.mode.value; store.set('mode', chosenMode); } });
$('#jmlMin').addEventListener('click', () => setJumlah(Number($('#jumlah').value) - 1));
$('#jmlPlus').addEventListener('click', () => setJumlah(Number($('#jumlah').value) + 1));
$('#jumlah').addEventListener('input', () => { const n = Number($('#jumlah').value); if (n >= 1 && n <= 10) $('#jumlahTeks').textContent = `${n} video akan dibuat.`; });
$('#jumlah').addEventListener('change', () => setJumlah($('#jumlah').value));
// topics separated by ";" each become one video (the server ignores the count then): say so
function temaChanged() {
  const t = $('#tema').value;
  const k = t.includes(';') ? t.split(';').map(s => s.trim()).filter(Boolean).length : 0;
  ['#jmlMin', '#jmlPlus', '#jumlah'].forEach(s => { $(s).disabled = k > 0; });
  $('#jumlahTeks').textContent = k ? `${k} topik, jadi ${k} video akan dibuat.` : `${$('#jumlah').value} video akan dibuat.`;
}
$('#tema').addEventListener('input', temaChanged);

form.addEventListener('submit', e => { e.preventDefault(); busyClick($('#btnMulai'), async () => {
  $('#btnMulai').textContent = 'Memesan…';
  try {
    chosenMode = form.mode.value || chosenMode;
    const { tugas } = await api('/api/produksi', { method: 'POST', body: { jumlah: Number($('#jumlah').value) || 1, tema: $('#tema').value, catatan: $('#catatan').value, gaya: chosenGaya, mode: chosenMode, auto: $('#formProduksi [name=auto]').checked, ...pilihanAudio(form) } });
    $('#tema').value = ''; $('#catatan').value = ''; setJumlah(1); $('#mulaiInfo').textContent = 'Biasanya selesai dalam 20–60 menit. Anda boleh menutup jendela ini.';
    if (tugas?.id) { jobs.set(tugas.id, tugas); sorot = 'job:' + tugas.id; }
    show('papan'); onJobs();
    toast('ok', 'Pesanan diterima. Videonya muncul di papan.');
  } catch (err) {
    $('#mulaiInfo').textContent = err.status === 400 && /Claude Code|Asisten MotionLab/.test(err.message) ? 'Tim belum bisa bekerja: Asisten MotionLab belum disambungkan. Buka Pengaturan → Asisten AI.' : friendly(err);
  } finally { $('#btnMulai').textContent = 'Mulai buat video'; }
}); });

// ================================================================ Buat Video → Video Produk
// The owner's own recordings: make the video's folder, upload each recording (with a % per file), hand it to the team.
// If the upload breaks, the half-made video is removed again so nothing half-done is left behind.
// each drop zone is a "slot": utama = the main video(s), aset = extra videos and pictures (Video Produk only)
const VIDEO_RE = /\.(mp4|mov|m4v|webm|mkv|avi)$/i, GAMBAR_RE = /\.(png|jpe?g|webp|gif)$/i, AUDIO_RE = /\.(mp3|wav|m4a|aac|ogg|opus|flac)$/i;
const isVideo = f => /^video\//.test(f.type) || VIDEO_RE.test(f.name);
const isGambar = f => /^image\//.test(f.type) || GAMBAR_RE.test(f.name);
const isAudio = f => /^audio\//.test(f.type) || AUDIO_RE.test(f.name);
// what a drop zone takes (data-terima) and what it says when given something else
const TERIMA = {
  video: [isVideo, 'Yang bisa dikirim di sini hanya file video.'],
  media: [f => isVideo(f) || isGambar(f), 'Yang bisa dikirim di sini hanya video dan gambar (foto).'],
  audio: [isAudio, 'Yang bisa dikirim di sini hanya file suara (mis. mp3, m4a, wav).'],
};
const KOSONG = { produk: 'Pilih video utamanya dulu.', audio: 'Pilih rekaman suaranya dulu.', naskah: 'Tulis atau tempel naskahnya dulu.' };
function setupRekaman(form) {
  const jenis = form.dataset.jenis;
  const info = form.querySelector('.rek-info'), btn = form.querySelector('button[type=submit]');
  const infoAwal = info.textContent, btnAwal = btn.textContent;
  const slots = [...form.querySelectorAll('.rek-drop')].map(drop => ({
    nama: drop.dataset.slot, maks: Number(drop.dataset.maks) || 5, terima: TERIMA[drop.dataset.terima] || TERIMA.video,
    drop, list: form.querySelector(`.rek-list[data-slot="${drop.dataset.slot}"]`), files: [], prog: {},
  }));
  const draw = s => {
    s.list.innerHTML = s.files.map((f, i) => `<li><span class="nm">${esc(f.name)}</span><span class="uk">${fmtSize(f.size)}</span>${
      s.prog[i] !== undefined ? `<span class="pr">${s.prog[i] >= 1 ? '✓ terkirim' : `${Math.floor(s.prog[i] * 100)}%`}</span>`
        : `<button type="button" class="btn quiet" data-hapus="${i}" aria-label="Hapus ${esc(f.name)}">Hapus</button>`}</li>`).join('');
  };
  const add = (s, picked) => {
    const ok = picked.filter(s.terima[0]);
    if (ok.length < picked.length) toast('err', s.terima[1]);
    if (s.maks === 1 && ok.length) s.files.length = 0;            // only one file here: a new pick replaces the old one
    const muat = ok.slice(0, s.maks - s.files.length);
    if (muat.length < ok.length) toast('err', s.maks === 1 ? 'Cukup satu file di sini.' : `Paling banyak ${s.maks} file di sini.`);
    s.files.push(...muat); draw(s);
    if (muat.length) info.textContent = infoAwal;                 // an old "choose a video first" no longer applies
    if (muat.length && s.nama === 'utama' && linkBox) linkBox.value = '';   // a file or a link for the main video, not both
  };
  const linkBox = form.querySelector('input[name=link]');
  for (const s of slots) {
    const input = s.drop.querySelector('input');
    s.list.addEventListener('click', e => { const b = e.target.closest('[data-hapus]'); if (b && !btn.disabled) { s.files.splice(Number(b.dataset.hapus), 1); draw(s); } });
    ['dragenter', 'dragover'].forEach(ev => s.drop.addEventListener(ev, e => { e.preventDefault(); s.drop.classList.add('over'); }));
    ['dragleave', 'drop'].forEach(ev => s.drop.addEventListener(ev, e => { e.preventDefault(); s.drop.classList.remove('over'); }));
    s.drop.addEventListener('drop', e => add(s, [...e.dataTransfer.files]));
    input.addEventListener('change', e => { add(s, [...e.target.files]); e.target.value = ''; });
  }
  const utama = slots.find(s => s.nama === 'utama');
  linkBox?.addEventListener('input', () => {
    if (linkBox.value.trim() && utama?.files.length) { utama.files.length = 0; draw(utama); }
    if (linkBox.value.trim()) info.textContent = infoAwal;
  });

  form.addEventListener('submit', e => { e.preventDefault(); busyClick(btn, async () => {
    const isi = Object.fromEntries(new FormData(form));
    isi.link = String(isi.link || '').trim();
    if (isi.link && !/^https?:\/\/\S+$/i.test(isi.link)) { info.textContent = 'Link videonya belum benar. Salin link lengkap dari YouTube, TikTok, Instagram, Facebook, atau Shopee Video.'; linkBox.focus(); return; }
    const adaUtama = utama ? (utama.files.length || isi.link) : String(isi.naskah || '').trim();
    if (!adaUtama) { info.textContent = jenis === 'produk' ? 'Pilih video utamanya atau tempel link-nya dulu.' : (KOSONG[jenis] || 'Pilih filenya dulu.'); return; }
    isi.gaya = jenis === 'produk' ? chosenGayaProduk : chosenGaya;
    isi.auto = form.querySelector('[name=auto]')?.checked !== false;
    Object.assign(isi, pilihanAudio(form));
    btn.textContent = 'Mengirim…';
    let id = null;
    const semua = slots.flatMap(s => s.files.map((f, i) => ({ s, f, i })));
    try {
      ({ episode: id } = await api('/api/rekaman', { method: 'POST', body: { jenis, ...isi } }));
      const hasil = { utama: [], aset: [] };
      for (const [n, { s, f, i }] of semua.entries()) {
        info.textContent = `Mengirim file ${n + 1} dari ${semua.length}… Jangan tutup jendela ini dulu.`;
        s.prog[i] = 0; draw(s);
        const r = await putFile(id, f, p => { s.prog[i] = p; draw(s); });
        s.prog[i] = 1; draw(s);
        hasil[s.nama].push(`${r.jenis}/${r.nama}`);
      }
      const { tugas } = await api(`/api/rekaman/${encodeURIComponent(id)}/mulai`, { method: 'POST', body: { berkas: hasil.utama, aset: hasil.aset, link: hasil.utama.length ? '' : isi.link } });
      id = null;                                                  // the team has it now: never remove it
      for (const s of slots) { s.files.length = 0; s.prog = {}; draw(s); }
      form.reset(); info.textContent = infoAwal; form.dispatchEvent(new Event('input'));
      if (jenis === 'produk') { chosenGayaProduk = 'otomatis'; markGaya(); }
      if (tugas?.id) { jobs.set(tugas.id, tugas); sorot = 'job:' + tugas.id; }
      show('papan'); onJobs();
      toast('ok', 'Video terkirim ke tim. Videonya muncul di papan.');
    } catch (err) {
      if (id) api(`/api/episode/${encodeURIComponent(id)}`, { method: 'DELETE' }).catch(() => {});
      for (const s of slots) { s.prog = {}; draw(s); }
      info.textContent = err.status === 400 && /Claude Code|Asisten MotionLab/.test(err.message)
        ? 'Tim belum bisa bekerja: Asisten MotionLab belum disambungkan. Buka Pengaturan → Asisten AI.'
        : `Belum terkirim. ${friendly(err)}`;
    } finally { btn.textContent = btnAwal; }
  }); });
}
setupRekaman($('#formProduk'));
setupRekaman($('#formNaskah'));
setupRekaman($('#formAudio'));

// ---- Video Cerita: from a topic, from the owner's script, or from the owner's audio
function pilihCaraCerita(cara) {
  if (!['topik', 'naskah', 'audio'].includes(cara)) cara = 'topik';
  $$('.cara-tabs button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.cara === cara)));
  $('#formProduksi').hidden = cara !== 'topik'; $('#formNaskah').hidden = cara !== 'naskah'; $('#formAudio').hidden = cara !== 'audio';
  store.set('caraCerita', cara);
}
$$('.cara-tabs button').forEach(b => b.addEventListener('click', () => pilihCaraCerita(b.dataset.cara)));
pilihCaraCerita(store.get('caraCerita'));
$$('[data-buka-gaya]').forEach(b => b.addEventListener('click', () => bukaGaya(b.dataset.bukaGaya)));

// the script: a word count (≈ 2 words per second), and .txt / .md files read straight into the box
const hitungNaskah = () => { const n = ($('#nsNaskah').value.match(/\S+/g) || []).length; $('#nsHitung').textContent = `${n} kata, sekitar ${Math.max(0, Math.round(n / 2))} detik`; };
$('#formNaskah').addEventListener('input', hitungNaskah);
$('#formNaskah').addEventListener('reset', () => setTimeout(hitungNaskah));   // the fields clear after this event
/** Markdown → the plain words to be read aloud: no #, **, list marks, links or code marks. */
const mdKeTeks = s => s.replace(/\r\n?/g, '\n')
  .replace(/^---\n[\s\S]*?\n---\n/, '')                       // front matter
  .replace(/```[\s\S]*?```/g, '').replace(/`([^`]*)`/g, '$1')
  .replace(/!\[[^\]]*\]\([^)]*\)/g, '').replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
  .replace(/^\s{0,3}#{1,6}\s*/gm, '').replace(/^\s{0,3}>\s?/gm, '').replace(/^\s*([-*+]|\d+[.)])\s+/gm, '')
  .replace(/^\s*([-*_]\s*){3,}$/gm, '').replace(/(\*\*|__)(.*?)\1/g, '$2').replace(/(\*|_)(\S.*?)\1/g, '$2')
  .replace(/<[^>]+>/g, '').replace(/\n{3,}/g, '\n\n').trim();
$('#nsFile').addEventListener('change', async e => {
  const f = e.target.files[0]; e.target.value = '';
  if (!f) return;
  if (!/\.(txt|md|markdown)$/i.test(f.name)) { toast('err', 'Yang bisa diambil hanya file .txt atau .md.'); return; }
  if (f.size > 200 * 1024) { toast('err', 'File naskah ini terlalu besar.'); return; }
  let teks = await f.text(), judul = '';
  if (/\.(md|markdown)$/i.test(f.name)) {
    // a "# Title" line is the video's title, not something to read aloud
    const j = /^\s{0,3}#\s+(.+)$/m.exec(teks);
    if (j) { judul = mdKeTeks(j[1]).slice(0, 120); teks = teks.replace(j[0], ''); }
    teks = mdKeTeks(teks);
  }
  if ($('#nsNaskah').value.trim() && !(await ask('Ganti naskah yang sudah ada di kotak dengan isi file ini?', { ya: 'Ya, ganti', tidak: 'Jangan' }))) return;
  $('#nsNaskah').value = teks.slice(0, 6000); hitungNaskah();
  if (judul && !$('#nsJudul').value.trim()) $('#nsJudul').value = judul;
  toast('ok', `Naskah dari "${f.name}" sudah dimasukkan. Periksa dulu sebelum dikirim.`);
});

// ================================================================ Bedah Video (own menu, from motionrev)
// A link or a file + "for Video Cerita or Video Produk" → the team turns it into a new style in the style picker.
let bdFile = null, bdTimer = null, bdSiapSebelum = -1;
const BD_STATUS = { antri: ['Menunggu giliran', ''], jalan: ['Sedang dibedah…', ''], siap: ['✓ Gaya siap dipakai', 'ok'], gagal: ['Belum berhasil', 'err'], batal: ['Dibatalkan', 'err'] };
function drawBdFile() {
  $('#bdFileList').innerHTML = bdFile ? `<li><span class="nm">${esc(bdFile.name)}</span><span class="uk">${fmtSize(bdFile.size)}</span><button type="button" class="btn quiet" id="bdHapus">Hapus</button></li>` : '';
}
function pilihBdFile(files) {
  const f = files.find(isVideo);
  if (files.length && !f) { toast('err', 'Yang bisa dibedah hanya file video.'); return; }
  if (f) { bdFile = f; $('#bdLink').value = ''; drawBdFile(); $('#bdInfo').textContent = 'Biasanya selesai dalam 5–15 menit. Gaya barunya muncul di Pilihan gaya.'; }
}
['dragenter', 'dragover'].forEach(ev => $('#bdDrop').addEventListener(ev, e => { e.preventDefault(); $('#bdDrop').classList.add('over'); }));
['dragleave', 'drop'].forEach(ev => $('#bdDrop').addEventListener(ev, e => { e.preventDefault(); $('#bdDrop').classList.remove('over'); }));
$('#bdDrop').addEventListener('drop', e => pilihBdFile([...e.dataTransfer.files]));
$('#bdFile').addEventListener('change', e => { pilihBdFile([...e.target.files]); e.target.value = ''; });
$('#bdFileList').addEventListener('click', e => { if (e.target.id === 'bdHapus') { bdFile = null; drawBdFile(); } });
$('#bdLink').addEventListener('input', () => { if ($('#bdLink').value.trim() && bdFile) { bdFile = null; drawBdFile(); } });

function kirimBdFile(file, untuk, nama, onProgress) {
  return new Promise((resolve, reject) => {
    const x = new XMLHttpRequest();
    x.open('PUT', `/api/bedah?untuk=${encodeURIComponent(untuk)}&nama=${encodeURIComponent(nama)}&file=${encodeURIComponent(file.name)}`);
    x.upload.onprogress = e => e.lengthComputable && onProgress(e.loaded / e.total);
    x.onload = () => { let j = {}; try { j = JSON.parse(x.responseText); } catch {} if (x.status < 300) resolve(j); else { const er = new Error(j.error || ''); er.status = x.status; reject(er); } };
    x.onerror = () => { const er = new Error('offline'); er.status = 0; reject(er); };
    x.send(file);
  });
}
$('#formBedah').addEventListener('submit', e => { e.preventDefault(); busyClick($('#bdKirim'), async () => {
  const f = $('#formBedah'), info = $('#bdInfo');
  const url = $('#bdLink').value.trim(), untuk = f.untuk.value, nama = $('#bdNama').value.trim();
  if (!url && !bdFile) { info.textContent = 'Tempel link videonya, atau pilih file videonya dulu.'; $('#bdLink').focus(); return; }
  if (!untuk) { info.textContent = 'Pilih dulu: gaya ini untuk Video Cerita atau Video Produk.'; f.querySelector('input[name=untuk]').focus(); return; }
  $('#bdKirim').textContent = 'Mengirim…';
  try {
    const r = url ? await api('/api/bedah', { method: 'POST', body: { url, untuk, nama } })
      : await kirimBdFile(bdFile, untuk, nama, p => { info.textContent = `Mengirim video… ${Math.floor(p * 100)}%. Jangan tutup jendela ini dulu.`; });
    if (r.tugas?.id) jobs.set(r.tugas.id, r.tugas);
    f.reset(); bdFile = null; drawBdFile();
    info.textContent = 'Biasanya selesai dalam 5–15 menit. Gaya barunya muncul di Pilihan gaya.';
    toast('ok', 'Video diterima. Tim sedang membedahnya; hasilnya muncul di bawah.');
    loadBedah();
  } catch (err) {
    info.textContent = err.status === 400 && /Claude Code|Asisten MotionLab/.test(err.message)
      ? 'Tim belum bisa bekerja: Asisten MotionLab belum disambungkan. Buka Pengaturan → Asisten AI.' : `Belum terkirim. ${friendly(err)}`;
  } finally { $('#bdKirim').textContent = 'Bedah video ini'; }
}); });

async function loadBedah() {
  clearTimeout(bdTimer);
  let list;
  try { list = (await api('/api/bedah')).bedah || []; } catch { return; }
  $('#bdDaftar').innerHTML = list.length ? list.map(k => {
    const [label, cls] = BD_STATUS[k.status] || [k.status, ''];
    const judul = k.gaya?.judul || k.nama || (k.sumber === 'link' ? 'Video dari link' : 'Video dari file');
    return `<div class="bd-item">${k.gaya?.thumb ? `<img class="th" src="${esc(k.gaya.thumb)}" alt="">` : '<span class="th" aria-hidden="true">▣</span>'}
      <div class="tx"><b>${esc(judul)}</b><small>Untuk ${esc(k.untukLabel)} · ${esc(fmtTime(k.dibuat))}</small>
      ${k.gaya?.ringkas ? `<small>${esc(k.gaya.ringkas)}</small>` : ''}${k.status === 'gagal' && k.alasan ? `<small>${esc(friendlyBd(k.alasan))}</small>` : ''}
      <span class="st ${cls}">${label}</span></div></div>`;
  }).join('') : '<p class="empty">Belum ada video yang dibedah.</p>';
  const siap = list.filter(k => k.status === 'siap').length;
  if (bdSiapSebelum >= 0 && siap > bdSiapSebelum) loadGaya();          // a new style: refresh the style picker
  bdSiapSebelum = siap;
  if (list.some(k => ['antri', 'jalan'].includes(k.status)) && $('#bedah').classList.contains('on')) bdTimer = setTimeout(loadBedah, 5000);
}
const friendlyBd = s => JARGON.test(s) ? 'Ada gangguan saat membedah. Coba kirim lagi.' : s;

async function loadWarnings() {
  try {
    const [{ brand }, s] = await Promise.all([api('/api/brand'), api('/api/suara')]);
    const notes = [];
    const pakaiDaftar = replizAkunList().length > 0;   // Repliz connected: a dropdown instead of a warning
    $('#bkAkun').hidden = !pakaiDaftar;
    if (pakaiDaftar && document.activeElement !== $('#bkAkunPilih')) isiSelectAkun($('#bkAkunPilih'), brand.akun);
    if (!pakaiDaftar && !brand.niche && !brand.akun) notes.push('<p><b>Nama akun belum diisi.</b> Tim akan memakai topik umum.</p><button class="btn" type="button" data-goto="atur:akun">Isi sekarang</button>');
    if (!s.adaKunci) notes.push('<p><b>Suara pembaca belum tersambung.</b> Video tetap dibuat, tetapi tanpa suara. Minta bantuan teknisi, atau Tanya Asisten.</p>');
    $('#bkPeringatan').innerHTML = notes.join(''); $('#bkPeringatan').hidden = !notes.length;
    const brandKosong = !brand.niche && !brand.akun;
    tandaAtur('akun', brandKosong); tandaAtur('suara', !s.adaKunci);
    $('#pintasAkun').textContent = brandKosong ? '! Belum diisi' : `✓ ${brand.akun || brand.nama_brand || 'Sudah diisi'}`;
    $('#pintasSuara').textContent = s.adaKunci ? `✓ ${s.voices.find(v => v.id === s.pilihan?.voice)?.nama || 'Tersambung'}` : '! Belum tersambung';
  } catch {}
}

// ---- style picker (a small popup)
let chosenGaya = 'otomatis';
const gayaName = g => String(g.judul || g.nama).replace(/^Gaya\s*\d+\s*:\s*/i, '').replace(/^\d{3}\s*·\s*/, '').replace(/["“”]/g, '').replace(/\s*\bIsometrik\b/gi, '').replace(/\s{2,}/g, ' ').trim();
async function loadGaya() {
  let list;
  try { list = (await api('/api/referensi')).gaya || []; }
  catch { $('#gayaNowNama').textContent = 'Biar tim yang pilih'; $('#gayaBuka').hidden = true; $('#pdGayaBuka').hidden = true; return; }
  const siap = list.filter(g => g.siap).sort((x, y) => isHot(y) - isHot(x));   // 🔥 hot styles first
  // each style: the card (choose it) + an optional "use this sample idea" link that also fills the topic.
  // Three collections, one tab each: MotionLab's own styles, "Visual Opus" (Lemo-Opuscar, referensi/op-*) and
  // "Editor Brain" (jadi-momot, referensi/jm-*: its own engine, numbered 001-111, each fits one form only).
  $('#gayaGrid').innerHTML = `<div class="gaya-item" data-kat="*" data-kol="*" data-cari="biar tim yang pilih otomatis"><button type="button" class="gaya" data-gaya="otomatis" data-nama="Biar tim yang pilih" aria-pressed="false"><span class="ph" aria-hidden="true">✦</span><span><b>Biar tim yang pilih</b><small>Tim memilih gaya yang paling cocok dengan topik</small></span></button></div>` +
    siap.map(g => `<div class="gaya-item" data-kol="${kolGaya(g)}" data-untuk="${esc(g.untuk || '')}" data-kat="${esc(katDari(g).join('|'))}" data-cari="${esc([g.kode, gayaName(g), g.ringkas, g.cocok_untuk, katDari(g).join(' ')].join(' ').toLowerCase())}">
      <button type="button" class="gaya${isHot(g) ? ' hot' : ''}" data-gaya="${esc(g.nama)}" data-nama="${esc(gayaName(g))}" data-thumb="${esc(g.thumb || '')}" data-bahan="${esc(g.bahan || '')}" aria-pressed="false"${g.ringkas ? ` title="${esc(g.ringkas)}"` : ''}>
      ${isHot(g) ? '<i class="api">🔥 Hot</i>' : ''}${g.kode && !/\.svg$/.test(g.thumb || '') ? `<i class="no" aria-hidden="true">${esc(g.kode)}</i>` : ''}${g.thumb ? `<img src="${esc(g.thumb)}" alt="" loading="lazy">` : '<span class="ph" aria-hidden="true">▣</span>'}
      <span><b>${esc(gayaName(g))}</b>${g.cocok_untuk ? `<small>Cocok untuk: ${esc(g.cocok_untuk)}</small>` : ''}${g.bahan ? `<small class="bahan">Bahan: ${esc(g.bahan)}</small>` : ''}</span></button>
      ${g.contoh_ide ? `<button type="button" class="ide" data-gaya="${esc(g.nama)}" data-ide="${esc(g.contoh_ide)}" title="${esc(g.contoh_ide)}">Pakai contoh ide</button>` : ''}</div>`).join('');
  // category chips per collection, only the ones that have styles (Opus, Editor Brain: in the order the styles are numbered)
  for (const kol of Object.keys(gayaKol)) {
    const dariKol = siap.filter(g => kolGaya(g) === kol);
    const ada = [...new Set(dariKol.flatMap(katDari))];
    gayaKol[kol] = { jumlah: dariKol.length, kats: ['Semua', ...(kol === 'ml' ? KAT_URUT.filter(k => ada.includes(k)) : ada)] };
  }
  $('#gayaTab button[data-kol="opus"]').hidden = !gayaKol.opus.jumlah;
  $('#gayaTab button[data-kol="eb"]').hidden = !gayaKol.eb.jumlah;
  $('#gayaTab').hidden = !gayaKol.opus.jumlah && !gayaKol.eb.jumlah;
  isiKat(kolAktif);
  $('#gayaBuka').hidden = false; $('#pdGayaBuka').hidden = false;
  markGaya();
}
const KAT_AWAL = 'Koleksi awal';
const KAT_TH = 'Talking Head';   // needs the owner's own recording: Video Produk only
const KAT_HOT = 'Hot';          // owner's favourite styles: fire badge on the card + their own chip, listed first
const isHot = g => (g.kategori || []).includes(KAT_HOT);
const katDari = g => (g.kategori || []).length ? g.kategori : [KAT_AWAL];
const KAT_URUT = [KAT_HOT, KAT_TH, 'Edukasi & Explainer', 'Cerita & Hiburan', 'Bisnis & Jualan', 'Nuansa Nusantara', KAT_AWAL];
const kolGaya = g => g.sumber === 'Opuscar' ? 'opus' : g.sumber === 'Editor Brain' ? 'eb' : 'ml';
const gayaKol = { ml: { jumlah: 0, kats: ['Semua'] }, opus: { jumlah: 0, kats: ['Semua'] }, eb: { jumlah: 0, kats: ['Semua'] } };
let kolAktif = 'ml', katAktif = 'Semua';
/** Does this card fit the form the popup was opened for? (Talking Head and Editor Brain footage styles: Video Produk only.) */
const cocokForm = it => it.dataset.kol === '*' || (gayaUntuk === 'cerita' ? it.dataset.kat !== KAT_TH && it.dataset.untuk !== 'produk' : it.dataset.untuk !== 'cerita');
const gayaItems = () => $$('#gayaGrid .gaya-item');
function isiKat(kol) {
  // a chip only when it has at least one style for this form (Editor Brain splits its 10 kinds between the two forms)
  const items = gayaItems().filter(it => it.dataset.kol === kol && cocokForm(it));
  const kats = gayaKol[kol].kats.filter(k => k === 'Semua' || items.some(it => it.dataset.kat.split('|').includes(k)));
  if (!kats.includes(katAktif)) katAktif = 'Semua';
  $('#gayaKat').innerHTML = kats.map(k => `<button type="button" data-kat="${esc(k)}" aria-pressed="${k === katAktif}">${k === KAT_HOT ? '🔥 ' : ''}${esc(k)}${k === 'Semua' ? ` (${items.length})` : ''}</button>`).join('');
  // the tab labels show how many styles each collection has for this form
  for (const t of $$('#gayaTab [role="tab"]')) {
    const n = gayaItems().filter(it => it.dataset.kol === t.dataset.kol && cocokForm(it)).length;
    t.textContent = `${{ ml: 'Gaya MotionLab', opus: 'Visual Opus', eb: 'Editor Brain' }[t.dataset.kol]} (${n})`;
  }
}
/** Show or hide every card for the tab, chip and search words now chosen. */
function saringGaya() {
  const kata = $('#gayaCari').value.trim().toLowerCase().split(/\s+/).filter(Boolean);
  let n = 0;
  for (const it of gayaItems()) {
    const diKol = it.dataset.kol === '*' ? !kata.length : it.dataset.kol === kolAktif;
    const diKat = katAktif === 'Semua' || it.dataset.kat === '*' || it.dataset.kat.split('|').includes(katAktif);
    const diCari = !kata.length || kata.every(w => it.dataset.cari.includes(w));
    it.hidden = !diKol || !diKat || !diCari || !cocokForm(it);
    if (!it.hidden && it.dataset.kol !== '*') n++;
  }
  $('#gayaInfo').textContent = kata.length ? (n ? `${n} gaya cocok dengan "${$('#gayaCari').value.trim()}".` : `Tidak ada gaya yang cocok dengan "${$('#gayaCari').value.trim()}" di tab ini.`) : '';
  $('#gayaGrid').scrollTop = 0; $('#gayaDialog .sheet-in')?.scrollTo?.(0, 0);
}
/** Show one collection's tab (MotionLab / Visual Opus / Editor Brain) and select a category chip in it (default: Semua). */
function pilihKol(kol, kat = null) {
  kolAktif = kol; katAktif = kat || 'Semua';
  $$('#gayaTab [role="tab"]').forEach(t => { const on = t.dataset.kol === kol; t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1; });
  isiKat(kol);
  saringGaya();
}
$('#gayaTab').addEventListener('click', e => {
  const t = e.target.closest('[role="tab"]'); if (!t || t.dataset.kol === kolAktif) return;
  pilihKol(t.dataset.kol);
});
$('#gayaTab').addEventListener('keydown', e => {   // arrow keys move between the tabs
  if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return;
  e.preventDefault();
  const tabs = $$('#gayaTab [role="tab"]').filter(t => !t.hidden), i = tabs.findIndex(t => t.dataset.kol === kolAktif);
  const j = e.key === 'Home' ? 0 : e.key === 'End' ? tabs.length - 1 : (i + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
  pilihKol(tabs[j].dataset.kol); tabs[j].focus();
});
$('#gayaKat').addEventListener('click', e => {
  const b = e.target.closest('button[data-kat]'); if (!b) return;
  katAktif = b.dataset.kat;
  $$('#gayaKat button').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
  saringGaya();
});
$('#gayaCari').addEventListener('input', saringGaya);
$('#gayaCari').addEventListener('keydown', e => {   // Enter picks the only match; Escape clears the words first
  if (e.key === 'Escape' && e.target.value) { e.preventDefault(); e.stopPropagation(); e.target.value = ''; saringGaya(); }
  if (e.key === 'Enter') { e.preventDefault(); const vis = gayaItems().filter(it => !it.hidden && it.dataset.kol !== '*'); if (vis.length === 1) vis[0].querySelector('.gaya').click(); }
});
// one popup serves two forms: Video Cerita (chosenGaya) and Video Produk (chosenGayaProduk)
let gayaUntuk = 'cerita', chosenGayaProduk = 'otomatis';
function tampilGaya(nilai, namaSel, imgId) {
  const bt = $$('#gayaGrid .gaya').find(x => x.dataset.gaya === nilai) || $('#gayaGrid .gaya');
  // Editor Brain styles say what material they need (a recording of the owner, a screen recording, a song, ...)
  const bahan = bt?.dataset.bahan;
  $(namaSel).innerHTML = esc(bt?.dataset.nama || 'Biar tim yang pilih') + (bahan ? `<small class="gbahan">Perlu: ${esc(bahan)}</small>` : '');
  const th = bt?.dataset.thumb;
  $('#' + imgId).outerHTML = th ? `<img class="gthumb" id="${imgId}" src="${esc(th)}" alt="">` : `<span class="gthumb" id="${imgId}" aria-hidden="true">✦</span>`;
}
function markGaya() {
  const ada = v => $$('#gayaGrid .gaya').some(x => x.dataset.gaya === v);
  if (!ada(chosenGaya)) chosenGaya = 'otomatis';
  if (!ada(chosenGayaProduk)) chosenGayaProduk = 'otomatis';
  const v = gayaUntuk === 'produk' ? chosenGayaProduk : chosenGaya;
  $$('#gayaGrid .gaya').forEach(bt => bt.setAttribute('aria-pressed', String(bt.dataset.gaya === v)));
  tampilGaya(chosenGaya, '#gayaNowNama', 'gayaNowImg');           // the three Video Cerita forms share one choice
  tampilGaya(chosenGaya, '#nsGayaNama', 'nsGayaImg');
  tampilGaya(chosenGaya, '#auGayaNama', 'auGayaImg');
  tampilGaya(chosenGayaProduk, '#pdGayaNama', 'pdGayaImg');
}
function bukaGaya(untuk) {
  gayaUntuk = untuk; markGaya();
  $('#gayaDialog').classList.toggle('untuk-produk', untuk === 'produk');   // sample topic ideas belong to Video Cerita only
  // open on the tab that holds the current choice; Video Produk starts on Talking Head (or Bisnis & Jualan)
  const pilihan = untuk === 'produk' ? chosenGayaProduk : chosenGaya;
  const item = $$('#gayaGrid .gaya').find(x => x.dataset.gaya === pilihan)?.closest('.gaya-item');
  const kol = item && item.dataset.kol !== '*' ? item.dataset.kol : 'ml';
  const adaTH = gayaKol.ml.kats.includes(KAT_TH);
  $('#gayaCari').value = '';
  pilihKol(kol, untuk === 'produk' && kol === 'ml' && (!item || item.dataset.kol === '*') ? (adaTH ? KAT_TH : 'Bisnis & Jualan') : null);
  $('#gayaDialog').showModal(); ($('#gayaGrid .gaya[aria-pressed="true"]') || $('#gayaGrid .gaya'))?.focus();
}
$('#gayaBuka').addEventListener('click', () => bukaGaya('cerita'));
$('#pdGayaBuka').addEventListener('click', () => bukaGaya('produk'));
$('#gayaGrid').addEventListener('click', async e => {
  const ide = e.target.closest('.ide');
  if (ide && gayaUntuk === 'cerita') {   // choose the style AND put its sample idea in the topic box
    const sekarang = $('#tema').value.trim();
    if (sekarang && sekarang !== ide.dataset.ide && !(await ask('Ganti topik yang sudah Anda tulis dengan contoh ide ini?', { ya: 'Ya, ganti', tidak: 'Jangan' }))) return;
    chosenGaya = ide.dataset.gaya; markGaya(); $('#gayaDialog').close();
    $('#tema').value = ide.dataset.ide; temaChanged(); $('#tema').focus();
    toast('ok', 'Gaya dipilih dan contoh ide sudah diisi. Boleh diubah sesuka Anda.');
    return;
  }
  const bt = e.target.closest('.gaya'); if (!bt) return;
  if (gayaUntuk === 'produk') chosenGayaProduk = bt.dataset.gaya; else chosenGaya = bt.dataset.gaya;
  markGaya(); $('#gayaDialog').close(); $(gayaUntuk === 'produk' ? '#pdGayaBuka' : '#gayaBuka').focus();
});

// ================================================================ Pengaturan: voice + brand
async function loadSuara() {
  try {
    const s = await api('/api/suara');
    $('#kunciStatus').textContent = s.adaKunci ? '✓ Suara pembaca sudah tersambung.' : '! Suara pembaca belum tersambung.';
    $('#kunciStatus').className = `status-line ${s.adaKunci ? 'ok' : 'warn'}`;
    $('#tesSuara').disabled = !s.adaKunci;
    $('#suaraCatatan').hidden = s.adaKunci;          // the reason sits next to the button, not inside the technician box
    $('#pilihSuara').innerHTML = s.voices.map(v => `<option value="${esc(v.id)}">${esc(voiceLabel(v))}</option>`).join('');
    $('#pilihSuara').value = s.pilihan.voice; $('#pilihGaya').value = s.pilihan.gaya || 'ceria'; $('#arahanSuara').value = s.pilihan.arahan || '';
  } catch { $('#kunciStatus').textContent = 'Belum bisa dimuat.'; }
}
$('#formKunci').addEventListener('submit', async e => {
  e.preventDefault();
  const kunci = $('#kunciSpeko').value.trim();
  if (!kunci) { $('#kunciSpeko').focus(); return; }
  try { await api('/api/suara/kunci', { method: 'POST', body: { kunci } }); $('#kunciSpeko').value = ''; toast('ok', 'Sambungan suara disimpan.'); voicesCache = null; loadSuara(); loadWarnings(); runChecks(); }
  catch (err) { toast('err', err.status === 400 && err.message ? err.message : friendly(err)); }   // technician area: the real reason helps
});
$('#hapusKunci').addEventListener('click', async () => {
  if (!(await ask('Putuskan sambungan suara dari komputer ini?', { ya: 'Ya, putuskan', tidak: 'Jangan', bahaya: true }))) return;
  try { await api('/api/suara/kunci', { method: 'POST', body: { kunci: '' } }); toast('ok', 'Sambungan suara dihapus.'); voicesCache = null; loadSuara(); loadWarnings(); runChecks(); }
  catch (err) { toast('err', friendly(err)); }
});
const suaraPilihan = () => ({ voice: $('#pilihSuara').value, gaya: $('#pilihGaya').value, arahan: $('#arahanSuara').value.trim() });
$('#simpanSuara').addEventListener('click', e => busyClick(e.currentTarget, async () => {
  try { await api('/api/brand', { method: 'POST', body: { suara: suaraPilihan() } }); voicesCache = null; toast('ok', 'Pilihan suara disimpan. Video berikutnya memakai suara ini.'); }
  catch (err) { toast('err', friendly(err)); }
}));
$('#tesSuara').addEventListener('click', e => busyClick(e.currentTarget, async () => {
  const p = suaraPilihan();
  try { await api('/api/suara/tes', { method: 'POST', body: { voice: p.voice, gaya: p.gaya } }); }
  catch (err) { toast('err', friendly(err)); }
}));
function playSample() { const a = $('#audioTes'); a.src = `/api/suara/tes.wav?t=${Date.now()}`; a.hidden = false; a.play().catch(() => {}); }

// ================================================================ Asisten MotionLab: the app's own AI connection
// Five ways: login (Claude account), 9router, another server, a Claude key, Muse AI (Meta). Server and router show only "Server" + "Secret key"; Muse only its key.
let asistenInfo = null, caraDipilih = null, loginPoll = null;
const CARA_TEKS = { login: 'akun Claude', kunci: 'kunci Claude', '9router': '9router', server: 'server lain', muse: 'Muse AI (Meta)' };
async function loadAsisten() {
  let r = { mode: '', siap: false };
  try { r = await api('/api/asisten'); } catch {}
  asistenInfo = r;
  const st = $('#asistenStatus');
  const lewat = r.mode === 'login' && r.login?.email ? `akun Claude (${r.login.email})` : r.mode === '9router' || r.mode === 'server' ? `${CARA_TEKS[r.mode]} ${r.base}${r.model ? `, model ${r.model}` : ''}` : CARA_TEKS[r.mode] || '';
  st.textContent = r.siap ? `✓ Tersambung lewat ${lewat}.` : '! Belum disambungkan. Tanya Asisten dan tim pembuat video belum bisa bekerja.';
  st.className = `status-line ${r.siap ? 'ok' : 'warn'}`;
  $('#asistenAksi').hidden = !r.siap;
  $('#asistenPutus').hidden = !r.mode;
  $('#pintasAsisten').textContent = r.siap ? `✓ ${CARA_TEKS[r.mode] || 'Tersambung'}` : '! Belum disambungkan';
  tandaAtur('asisten', !r.siap);
  pilihCara(caraDipilih || r.mode || 'login', { dariServer: true });
  return r;
}
function pilihCara(cara, { dariServer = false } = {}) {
  caraDipilih = cara;
  const radio = $(`#asistenCara input[value="${cara}"]`); if (radio) radio.checked = true;
  $('#caraLogin').hidden = cara !== 'login';
  $('#caraServer').hidden = !['9router', 'server'].includes(cara);
  $('#caraKunci').hidden = cara !== 'kunci';
  $('#caraMuse').hidden = cara !== 'muse';
  const r = asistenInfo || {};
  if (cara === 'login') isiLogin(r.mode === 'login' ? r.login : null);
  if (cara === '9router' || cara === 'server') {
    const sama = r.mode === cara;
    if (!dariServer || !$('#aiServer').value || $('#aiServer').dataset.cara !== cara) $('#aiServer').value = sama ? r.base : cara === '9router' ? (r.bawaan9router || 'http://localhost:20128') : '';
    $('#aiServer').dataset.cara = cara;
    $('#aiServer').placeholder = cara === '9router' ? 'http://localhost:20128' : 'https://…';
    $('#aiKey').value = '';
    $('#aiKey').placeholder = sama && r.adaKunci ? 'Tersimpan. Kosongkan kalau tidak diganti.' : '';
    $('#aiKeyOpsi').textContent = cara === '9router' ? '(boleh kosong)' : '';
    // another server: which model the team uses there (9router picks its own)
    $('#aiModelBaris').hidden = $('#aiModelHint').hidden = cara !== 'server';
    if (cara === 'server' && (!dariServer || !$('#aiModel').dataset.isi)) { $('#aiModel').value = sama ? (r.model || '') : ''; $('#aiModel').dataset.isi = '1'; }
    if (cara === 'server') muatModel();
  }
  if (cara === 'kunci') $('#asistenKunci').placeholder = r.mode === 'kunci' && r.adaKunci ? 'Tersimpan. Isi untuk mengganti.' : 'sk-ant-…';
  if (cara === 'muse') {
    $('#museKunci').placeholder = r.mode === 'muse' && r.adaKunci ? 'Tersimpan. Isi untuk mengganti.' : '';
    const m = r.mode === 'muse' && r.museModel;
    $('#museModel').hidden = !m;
    if (m) $('#museModel').textContent = `Model yang dipakai: ${m.utama} (utama), ${m.sonnet} (anggota tim), ${m.haiku} (tugas kecil).`;
  }
}
$('#asistenCara').addEventListener('change', e => { if (e.target.name === 'caraAI') pilihCara(e.target.value); });
// the "Model agent" list: asked from the server once its address (and key) are there
let modelDari = '';
async function muatModel() {
  const base = $('#aiServer').value.trim(), key = $('#aiKey').value.trim();
  if (!/^https?:\/\/./i.test(base) || modelDari === base + '|' + key) return;
  modelDari = base + '|' + key;
  let r = { model: [] };
  try { r = await api('/api/asisten/model', { method: 'POST', body: { base, key } }); } catch {}
  if (modelDari !== base + '|' + key) return;
  const dl = $('#aiModelDaftar'); dl.replaceChildren(...r.model.map(m => Object.assign(document.createElement('option'), { value: m })));
  $('#aiModel').placeholder = r.model.length ? `Pilih dari ${r.model.length} model server, atau ketik namanya` : 'Nama model dari server itu';
}
['change', 'blur'].forEach(ev => { $('#aiServer').addEventListener(ev, () => { if (caraDipilih === 'server') muatModel(); }); $('#aiKey').addEventListener(ev, () => { if (caraDipilih === 'server') muatModel(); }); });

function isiLogin(l) {
  const st = $('#loginStatus');
  if (l?.masuk) { st.textContent = `✓ Sudah masuk${l.email ? ` sebagai ${l.email}` : ''}${l.paket ? ` (Claude ${l.paket})` : ''}.`; st.className = 'status-line ok'; }
  else if (l?.sedangMasuk) { st.textContent = 'Menunggu Anda masuk di browser…'; st.className = 'status-line'; }
  else { st.textContent = 'Belum masuk.'; st.className = 'status-line warn'; }
  $('#loginMasuk').hidden = Boolean(l?.masuk);
  $('#loginKeluar').hidden = !l?.masuk;
  $('#loginBantu').hidden = !l?.sedangMasuk;
  if (l?.url) $('#loginLink').href = l.url;
}
const stopLoginPoll = () => { clearInterval(loginPoll); loginPoll = null; };
$('#loginMasuk').addEventListener('click', e => busyClick(e.currentTarget, async () => {
  try {
    const r = await api('/api/asisten/login', { method: 'POST' });
    if (r.masuk) { toast('ok', 'Sudah masuk dengan akun Claude.'); await loadAsisten(); runChecks(); return; }
    isiLogin({ sedangMasuk: true, url: r.url });
    stopLoginPoll();
    loginPoll = setInterval(async () => {   // the browser finishes the login; look every few seconds
      let a; try { a = await api('/api/asisten'); } catch { return; }
      if (a.login?.masuk) { stopLoginPoll(); toast('ok', 'Berhasil masuk. Asisten MotionLab siap.'); await loadAsisten(); runChecks(); }
      else if (a.login && !a.login.sedangMasuk) { stopLoginPoll(); isiLogin(a.login); toast('err', 'Belum berhasil masuk. Coba tekan "Masuk dengan akun Claude" lagi.'); }
      else if (a.login?.url) $('#loginLink').href = a.login.url;
    }, 4000);
  } catch (err) { toast('err', err.status === 400 && err.message ? err.message : friendly(err)); }
}));
$('#formKodeLogin').addEventListener('submit', e => {
  e.preventDefault();
  const kode = $('#loginKode').value.trim(); if (!kode) { $('#loginKode').focus(); return; }
  busyClick(e.submitter, async () => {
    try { await api('/api/asisten/login/kode', { method: 'POST', body: { kode } }); $('#loginKode').value = ''; toast('ok', 'Kode dikirim. Tunggu sebentar…'); }
    catch (err) { toast('err', err.status === 400 && err.message ? err.message : friendly(err)); }
  });
});
$('#loginKeluar').addEventListener('click', async () => {
  if (!(await ask('Keluar dari akun Claude di MotionLab? Asisten tidak bisa bekerja sampai masuk lagi.', { ya: 'Ya, keluar', tidak: 'Jangan', bahaya: true }))) return;
  try { await api('/api/asisten/keluar', { method: 'POST' }); toast('ok', 'Sudah keluar dari akun Claude.'); await loadAsisten(); runChecks(); }
  catch (err) { toast('err', friendly(err)); }
});

async function simpanCara(btn, body, kosongkan) {
  await busyClick(btn, async () => {
    const old = btn.textContent; btn.textContent = 'Menguji…';
    try {
      await api('/api/asisten/simpan', { method: 'POST', body });
      kosongkan();
      toast('ok', 'Asisten MotionLab tersambung dan sudah menjawab.');
      await loadAsisten(); runChecks();
    } catch (err) { toast('err', err.status === 400 && err.message ? err.message : friendly(err)); }
    finally { btn.textContent = old; }
  });
}
$('#caraServer').addEventListener('submit', e => {
  e.preventDefault();
  const base = $('#aiServer').value.trim();
  if (!base) { $('#aiServer').focus(); return; }
  const model = caraDipilih === 'server' ? $('#aiModel').value.trim() : undefined;
  if (model && !/^[\w.:\/@+-]{1,120}$/.test(model)) { toast('err', 'Nama model agent belum benar. Salin persis dari server itu, tanpa spasi.'); $('#aiModel').focus(); return; }
  simpanCara(e.submitter || $('#aiSimpan'), { mode: caraDipilih, base, key: $('#aiKey').value.trim(), model }, () => { $('#aiKey').value = ''; delete $('#aiModel').dataset.isi; });
});
$('#caraKunci').addEventListener('submit', e => {
  e.preventDefault();
  const key = $('#asistenKunci').value.trim();
  if (!key && !(asistenInfo?.mode === 'kunci' && asistenInfo.adaKunci)) { $('#asistenKunci').focus(); return; }
  simpanCara(e.submitter, { mode: 'kunci', key }, () => { $('#asistenKunci').value = ''; });
});
$('#caraMuse').addEventListener('submit', e => {
  e.preventDefault();
  const key = $('#museKunci').value.trim();
  if (!key && !(asistenInfo?.mode === 'muse' && asistenInfo.adaKunci)) { $('#museKunci').focus(); return; }
  simpanCara(e.submitter, { mode: 'muse', key }, () => { $('#museKunci').value = ''; });
});
$('#asistenTes').addEventListener('click', e => busyClick(e.currentTarget, async () => {
  const b = e.currentTarget, old = b.textContent; b.textContent = 'Menguji…';
  try { const t = await api('/api/asisten/tes', { method: 'POST' }); toast(t.ok ? 'ok' : 'err', t.pesan); }
  catch (err) { toast('err', friendly(err)); }
  finally { b.textContent = old; }
}));
$('#asistenPutus').addEventListener('click', async () => {
  if (!(await ask('Putuskan sambungan Asisten? Kunci yang tersimpan dihapus, dan Tanya Asisten serta tim pembuat video tidak bisa bekerja sampai disambungkan lagi.', { ya: 'Ya, putuskan', tidak: 'Jangan', bahaya: true }))) return;
  try { await api('/api/asisten/putus', { method: 'POST' }); caraDipilih = null; toast('ok', 'Sambungan Asisten diputus.'); await loadAsisten(); runChecks(); }
  catch (err) { toast('err', friendly(err)); }
});

// ================================================================ Repliz: send finished videos to social media
let replizInfo = null;                                   // { terhubung, akun[], pilihan, paket, bisaJadwal, galat }
const hariJam = iso => new Date(iso).toLocaleString('id-ID', { weekday: 'long', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
let replizWaktu = 0;
async function loadRepliz(fresh = false) {
  // reuse for a minute only, and never keep a "not connected" answer: the connection may be made from another window
  if (replizInfo && !fresh && replizInfo.terhubung && !replizInfo.galat && Date.now() - replizWaktu < 60000) return replizInfo;
  try { replizInfo = await api('/api/repliz'); replizWaktu = Date.now(); } catch { replizInfo = { terhubung: false, akun: [], pilihan: { akun: [], ai: true }, galat: 'Belum bisa diperiksa.' }; }
  renderReplizSettings();
  return replizInfo;
}
function renderReplizSettings() {
  const r = replizInfo; if (!r) return;
  const st = $('#replizStatus');
  if (!r.terhubung) { st.textContent = '! Belum tersambung ke Repliz.'; st.className = 'status-line warn'; }
  else if (r.galat) { st.textContent = `! ${r.galat}`; st.className = 'status-line warn'; }
  else if (!r.bisaJadwal) { st.textContent = `! Tersambung, tetapi paket Repliz Anda (${r.paket || 'gratis'}) belum bisa menjadwalkan. Butuh paket Premium atau Gold.`; st.className = 'status-line warn'; }
  else { st.textContent = `✓ Tersambung ke Repliz. ${r.akun.filter(a => a.terhubung && a.bisaVideo).length} akun siap menerima video.`; st.className = 'status-line ok'; }
  $('#replizAkun').innerHTML = (r.akun || []).map(a => `<li><b>${esc(a.platform)}</b> ${esc(a.nama)}${a.username && a.username !== a.nama ? ` <span class="muted">@${esc(a.username.replace(/^@/, ""))}</span>` : ''}${!a.terhubung ? ' <span class="badge inline err">perlu disambung ulang di Repliz</span>' : !a.bisaVideo ? ' <span class="muted">(tidak untuk video)</span>' : ''}</li>`).join('');
  $('#pintasSosmed').textContent = !r.terhubung ? 'Belum tersambung' : r.galat || !r.bisaJadwal ? '! Perlu dicek' : `✓ ${r.akun.filter(a => a.terhubung && a.bisaVideo).length} akun tersambung`;
  tandaAtur('sosmed', r.terhubung && (r.galat || !r.bisaJadwal));
  $('#replizKunciJudul').textContent = r.terhubung ? 'Ganti atau putuskan sambungan Repliz' : 'Hubungkan Repliz';
  if (brandLoaded) isiPilihanAkun();
  loadWarnings();
  $('#replizPutus').hidden = !r.terhubung;
  $('#replizKunciBox').open = !r.terhubung;
}
$('#formRepliz').addEventListener('submit', e => {
  e.preventDefault();
  const access = $('#replizAccess').value.trim(), secret = $('#replizSecret').value.trim();
  if (!access) { $('#replizAccess').focus(); return; }
  if (!secret) { $('#replizSecret').focus(); return; }
  busyClick(e.submitter || $('#formRepliz button[type=submit]'), async () => {
    try {
      const r = await api('/api/repliz/kunci', { method: 'POST', body: { access, secret } });
      $('#replizAccess').value = ''; $('#replizSecret').value = '';
      toast('ok', `Repliz tersambung${r.nama ? ` sebagai ${r.nama}` : ''}.`);
      await loadRepliz(true);
    } catch (err) { toast('err', err.status === 400 && err.message ? err.message : friendly(err)); }
  });
});
$('#replizPutus').addEventListener('click', async () => {
  if (!(await ask('Putuskan sambungan Repliz dari komputer ini? Jadwal yang sudah dibuat di Repliz tetap berjalan.', { ya: 'Ya, putuskan', tidak: 'Jangan', bahaya: true }))) return;
  try { await api('/api/repliz/kunci', { method: 'POST', body: { access: '', secret: '' } }); toast('ok', 'Sambungan Repliz diputus.'); await loadRepliz(true); }
  catch (err) { toast('err', friendly(err)); }
});

// ---------------------------------------------------------------- kartu grafis sewaan (Vast.ai)
const usd = x => `${Number(x || 0).toFixed(2)} USD`;
async function loadGpu(saldo = false) {
  let g;
  try { g = await api('/api/gpu' + (saldo ? '?saldo=1' : '')); } catch { $('#gpuStatus').textContent = 'Belum bisa diperiksa.'; return; }
  const st = $('#gpuStatus'), set = g.setelan;
  if (!g.adaKunci) { st.textContent = 'Belum tersambung ke Vast.ai. Semua pekerjaan dikerjakan di komputer ini.'; st.className = 'status-line'; }
  else if (!g.adaSsh) { st.textContent = '! Program ssh tidak ditemukan di komputer ini, jadi kartu grafis sewaan belum bisa dipakai.'; st.className = 'status-line warn'; }
  else if (g.galat) { st.textContent = `! ${g.galat}`; st.className = 'status-line warn'; }
  else if (g.sewa) { st.textContent = `● Sedang menyewa ${String(g.sewa.gpu || 'GPU').replace(/_/g, ' ')} (${usd(g.sewa.harga)} per jam, status ${g.sewa.status}). Dihancurkan otomatis setelah menganggur ${set.diamMenit} menit.`; st.className = 'status-line warn'; }
  else { st.textContent = `✓ Tersambung ke Vast.ai${g.saldo != null ? `, saldo ${usd(g.saldo)}` : ''}. ${set.pakai ? 'Whisper memakai kartu grafis sewaan.' : 'Belum dipakai (whisper masih di komputer ini).'} Tidak ada mesin yang sedang disewa.`; st.className = 'status-line ok'; }
  $('#gpuSewaBaris').hidden = !g.sewa;
  $('#gpuPakai').checked = set.pakai; $('#gpuPakai').disabled = !g.adaKunci;
  $('#gpuHarga').value = set.maksHarga; $('#gpuDiam').value = set.diamMenit; $('#gpuMaks').value = set.maksJam;
  $('#gpuUji').disabled = !g.adaKunci || !g.adaSsh;
  $('#gpuPutus').hidden = !g.adaKunci;
  $('#gpuKunciJudul').textContent = g.adaKunci ? 'Ganti atau hapus kunci Vast.ai' : 'Hubungkan Vast.ai';
  $('#gpuKunciBox').open = !g.adaKunci;
  tandaAtur('gpu', Boolean(g.sewa));
}
$('#formGpu').addEventListener('submit', e => {
  e.preventDefault();
  busyClick(e.submitter || $('#formGpu button[type=submit]'), async () => {
    try {
      await api('/api/gpu/setelan', { method: 'POST', body: { pakai: $('#gpuPakai').checked, maksHarga: $('#gpuHarga').value, diamMenit: $('#gpuDiam').value, maksJam: $('#gpuMaks').value } });
      toast('ok', $('#gpuPakai').checked ? 'Disimpan. Whisper berikutnya memakai kartu grafis sewaan.' : 'Disimpan. Semua dikerjakan di komputer ini.');
      loadGpu();
    } catch (err) { toast('err', err.status === 400 && err.message ? err.message : friendly(err)); }
  });
});
$('#formGpuKunci').addEventListener('submit', e => {
  e.preventDefault();
  const kunci = $('#gpuKunci').value.trim();
  if (!kunci) { $('#gpuKunci').focus(); return; }
  busyClick(e.submitter || $('#formGpuKunci button[type=submit]'), async () => {
    try { const r = await api('/api/gpu/kunci', { method: 'POST', body: { kunci } }); $('#gpuKunci').value = ''; toast('ok', `Vast.ai tersambung${r.saldo != null ? `, saldo ${usd(r.saldo)}` : ''}.`); loadGpu(); }
    catch (err) { toast('err', err.status === 400 && err.message ? err.message : friendly(err)); }
  });
});
$('#gpuPutus').addEventListener('click', async () => {
  if (!(await ask('Hapus kunci Vast.ai dari komputer ini? Mesin sewaan yang masih menyala dihancurkan dulu.', { ya: 'Ya, hapus', tidak: 'Jangan', bahaya: true }))) return;
  try { await api('/api/gpu/kunci', { method: 'POST', body: { kunci: '' } }); toast('ok', 'Kunci Vast.ai dihapus.'); loadGpu(); }
  catch (err) { toast('err', friendly(err)); }
});
$('#gpuMatikan').addEventListener('click', e => busyClick(e.currentTarget, async () => {
  try { const r = await api('/api/gpu/matikan', { method: 'POST' }); toast('ok', r.dimatikan ? 'Mesin sewaan dihancurkan. Tagihan berhenti.' : 'Tidak ada mesin sewaan yang menyala.'); loadGpu(); }
  catch (err) { toast('err', err.status === 400 && err.message ? err.message : friendly(err)); }
}));
$('#gpuUji').addEventListener('click', async e => {
  if (!(await ask('Sewa satu kartu grafis sekarang untuk diuji? Biayanya beberapa sen USD, dan mesin dihancurkan otomatis setelah menganggur.', { ya: 'Ya, uji', tidak: 'Jangan' }))) return;
  busyClick(e.target, async () => {
    try { await api('/api/gpu/uji', { method: 'POST' }); toast('ok', 'Uji sewa dimulai. Perkembangannya terlihat di daftar pekerjaan.'); setTimeout(() => loadGpu(), 15000); }
    catch (err) { toast('err', friendly(err)); }
  });
});

const KIRIM_STATUS = { pending: 'terjadwal', success: '✓ sudah tayang', error: '! gagal tayang', dihapus: 'dibatalkan' };
async function renderReplizDrawer(ep, kind) {
  const box = $('#kRepliz');
  if (!ep || !['siap', 'sudah'].includes(kind)) { box.hidden = true; box.innerHTML = ''; return; }
  box.hidden = false; box.dataset.ep = ep.id;
  box.innerHTML = `<h3 id="kReplizJudul">Kirim ke media sosial</h3><p class="hint">${SPIN}Memeriksa…</p>`;
  const [r, k] = await Promise.all([loadRepliz(), api(`/api/episode/${encodeURIComponent(ep.id)}/repliz?cek=1`).catch(() => ({ kiriman: [] }))]);
  if (box.dataset.ep !== ep.id || !$('#kartu').open) return;          // another card was opened meanwhile
  const sudah = (k.kiriman || []).filter(x => x.status !== 'dihapus');
  const daftar = sudah.length ? `<ul class="kirim-list">${sudah.map(x => `<li><b>${esc(x.platform)}</b> ${esc(x.nama)} · ${esc(KIRIM_STATUS[x.status] || x.status)}${x.status === 'pending' ? ` ${esc(hariJam(x.waktu))}` : ''}${x.status === 'error' && x.pesan ? `<br><span class="muted">${esc(x.pesan)}</span>` : ''}${x.status === 'pending' && x.jadwalId ? ` <button class="link" data-rbatal="${esc(x.jadwalId)}">Batalkan</button>` : ''}</li>`).join('')}</ul>` : '';
  if (!r.terhubung || r.galat || !r.bisaJadwal) {
    box.innerHTML = `<h3 id="kReplizJudul">Kirim ke media sosial</h3>${daftar}<p class="hint">${esc(!r.terhubung ? 'Hubungkan Repliz di Pengaturan, supaya video ini bisa dijadwalkan langsung ke TikTok, Instagram, atau YouTube.' : r.galat || 'Paket Repliz Anda belum bisa menjadwalkan. Butuh paket Premium atau Gold.')}</p><button class="btn" data-goto="atur:sosmed" data-rtutup>Buka Pengaturan</button>`;
    return;
  }
  const akun = r.akun.filter(a => a.terhubung && a.bisaVideo);
  if (!akun.length) { box.innerHTML = `<h3 id="kReplizJudul">Kirim ke media sosial</h3>${daftar}<p class="hint">Belum ada akun video yang tersambung di Repliz. Sambungkan TikTok, Instagram, atau YouTube di repliz.com dulu.</p>`; return; }
  const pilih = new Set(r.pilihan?.akun || []);     // never pre-tick every account: the owner picks on the first send
  const tim = k.jadwalTim && Date.parse(k.jadwalTim) > Date.now() + 120000 ? k.jadwalTim : null;
  const besok = new Date(Date.now() + 864e5); besok.setHours(19, 0, 0, 0);
  const lokal = d => new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 16);
  box.innerHTML = `<h3 id="kReplizJudul">Kirim ke media sosial</h3>${daftar}
    <form class="repliz-form" id="kReplizForm">
      <fieldset><legend>Ke akun mana?</legend>
        ${akun.map(a => `<label class="cek"><input type="checkbox" name="akun" value="${esc(a.id)}"${pilih.has(a.id) ? ' checked' : ''}> <b>${esc(a.platform)}</b> ${esc(a.nama)}</label>`).join('')}
      </fieldset>
      <fieldset><legend>Kapan tayang?</legend>
        ${tim ? `<label class="cek"><input type="radio" name="waktu" value="jadwal-tim" checked> Sesuai saran tim: ${esc(hariJam(tim))}</label>` : ''}
        <label class="cek"><input type="radio" name="waktu" value="sekarang"${tim ? '' : ' checked'}> Sekarang (beberapa menit lagi)</label>
        <label class="cek"><input type="radio" name="waktu" value="pilih"> Pilih waktu sendiri</label>
        <input type="datetime-local" id="kReplizWaktu" value="${lokal(besok)}" min="${lokal(new Date())}" hidden aria-label="Waktu tayang">
      </fieldset>
      <label class="cek"><input type="checkbox" id="kReplizAi"${r.pilihan?.ai !== false ? ' checked' : ''}> Beri tanda "dibuat dengan AI" (dianjurkan TikTok dan YouTube)</label>
      <button class="btn primary block" type="submit">Jadwalkan di Repliz</button>
    </form>`;
  const f = $('#kReplizForm');
  f.addEventListener('change', () => { $('#kReplizWaktu').hidden = f.waktu.value !== 'pilih'; });
  f.addEventListener('submit', e => {
    e.preventDefault();
    const ids = [...f.querySelectorAll('input[name=akun]:checked')].map(x => x.value);
    if (!ids.length) { toast('err', 'Pilih minimal satu akun.'); return; }
    let waktu = f.waktu.value;
    if (waktu === 'pilih') {
      const v = $('#kReplizWaktu').value; const d = new Date(v);
      if (!v || !(d.getTime() > Date.now())) { toast('err', 'Pilih waktu yang belum lewat.'); $('#kReplizWaktu').focus(); return; }
      waktu = d.toISOString();
    }
    const nama = akun.filter(a => ids.includes(a.id)).map(a => a.platform).join(', ');
    busyClick(e.submitter, async () => {
      if (!(await ask(`Jadwalkan video ini ke ${nama}? Video akan tayang untuk umum pada waktunya.`, { ya: 'Ya, jadwalkan', tidak: 'Jangan dulu' }))) return;
      try { await api(`/api/episode/${encodeURIComponent(ep.id)}/repliz`, { method: 'POST', body: { akun: ids, waktu, ai: $('#kReplizAi').checked } }); toast('ok', 'Video sedang dikirim ke Repliz. Biasanya 1–3 menit.'); }
      catch (err) { toast('err', err.status === 400 && err.message ? err.message : friendly(err)); }
    });
  });
}
$('#kRepliz').addEventListener('click', async e => {
  if (e.target.closest('[data-rtutup]')) { $('#kartu').close(); return; }
  const btn = e.target.closest('[data-rbatal]'); if (!btn) return;
  const id = $('#kRepliz').dataset.ep;
  busyClick(btn, async () => {
    if (!(await ask('Batalkan jadwal unggah ini? Video tidak akan tayang di akun itu.', { ya: 'Ya, batalkan', tidak: 'Jangan', bahaya: true }))) return;
    await api(`/api/episode/${encodeURIComponent(id)}/repliz/${encodeURIComponent(btn.dataset.rbatal)}`, { method: 'DELETE' });
    toast('ok', 'Jadwal dibatalkan.');
    const ep = episodes.find(x => x.id === id); if (ep) renderReplizDrawer(ep, ep.status === 'diunggah' ? 'sudah' : 'siap');
  }).catch(err => toast('err', err.status === 400 && err.message ? err.message : friendly(err)));
});

const lines = s => String(s || '').split('\n').map(x => x.trim()).filter(Boolean);
let brandLoaded = false;

// "Nama akun": a dropdown of the Repliz accounts once Repliz is connected (plus "Kosong"); a text box otherwise
const akunTag = u => '@' + String(u || '').replace(/^@/, '').trim();
const replizAkunList = () => (replizInfo?.terhubung && !replizInfo.galat ? replizInfo.akun : []).filter(a => a.username || a.nama);
/** Fill a <select> with [KOSONG] + one choice per Repliz username, and select `now`. */
function isiSelectAkun(sel, now) {
  const per = new Map();   // the same handle on Instagram and Threads is one account name
  for (const a of replizAkunList()) {
    const tag = a.username ? akunTag(a.username) : a.nama;
    const x = per.get(tag) || { tag, nama: a.nama, platform: [] };
    if (!x.platform.includes(a.platform)) x.platform.push(a.platform);
    per.set(tag, x);
  }
  now = String(now || '').trim();
  const opsi = [{ v: '', t: '[KOSONG]' }, ...[...per.values()].map(x => ({ v: x.tag, t: `${x.tag} · ${x.platform.join(', ')}${x.nama && akunTag(x.nama) !== x.tag ? ` — ${x.nama}` : ''}` }))];
  if (now && !per.has(akunTag(now)) && !per.has(now)) opsi.push({ v: now, t: `${now} (tersimpan sebelumnya)` });   // never lose what was saved
  const html = opsi.map(o => `<option value="${esc(o.v)}">${esc(o.t)}</option>`).join('');
  if (sel.dataset.html !== html) { sel.innerHTML = html; sel.dataset.html = html; }
  sel.value = per.has(akunTag(now)) ? akunTag(now) : now;
}
function isiPilihanAkun() {
  const pakai = replizAkunList().length > 0;
  $('#bAkunTulis').hidden = pakai; $('#bAkunDaftar').hidden = !pakai;
  if (pakai) isiSelectAkun($('#bAkunPilih'), $('#bAkun').value);
}
$('#bAkunPilih').addEventListener('change', () => { $('#bAkun').value = $('#bAkunPilih').value; });
// Buat Video: pick the account right above the form; saved at once as the account name in Pengaturan
$('#bkAkunPilih').addEventListener('change', e => {
  const sel = e.currentTarget, akun = sel.value;
  sel.disabled = true;
  api('/api/brand', { method: 'POST', body: { akun } })
    .then(() => {
      $('#bkAkunInfo').textContent = akun ? '✓ Tersimpan' : '✓ Tanpa nama akun';
      $('#bAkun').value = akun; isiPilihanAkun(); loadWarnings();
    })
    .catch(err => toast('err', friendly(err)))
    .finally(() => { sel.disabled = false; sel.focus(); });
});
async function loadBrand() {
  try {
    const { brand: br } = await api('/api/brand');
    $('#bAkun').value = br.akun || ''; $('#bNama').value = br.nama_brand || ''; $('#bNiche').value = br.niche || ''; $('#bTarget').value = br.target_penonton || '';
    $('#bPilar').value = (br.pilar_konten || []).join('\n'); $('#bPerHari').value = br.produksi?.video_per_hari ?? '';
    $('#bDurMin').value = br.produksi?.durasi_target_detik?.[0] ?? ''; $('#bDurMax').value = br.produksi?.durasi_target_detik?.[1] ?? '';
    $('#bPembuka').value = br.produksi?.kalimat_pembuka || ''; $('#bPenutup').value = br.produksi?.kalimat_penutup || '';
    $('#bHashtag').value = (br.sosmed?.hashtag_tetap || []).join(' ');
    brandLoaded = true; $('#simpanBrand').disabled = false; $('#brandGagal').innerHTML = '';
    isiPilihanAkun();
  } catch {
    // never let an empty form overwrite the saved brand
    $('#simpanBrand').disabled = true;
    $('#brandGagal').innerHTML = '<p class="hint">Data akun belum bisa dibaca. Buka lagi halaman ini sebentar lagi.</p>';
  }
}
$('#formBrand').addEventListener('submit', e => {
  e.preventDefault();
  if (!brandLoaded) return;
  busyClick($('#simpanBrand'), async () => {
    const min = Number($('#bDurMin').value) || 35, max = Number($('#bDurMax').value) || 75;
    const body = {
      akun: $('#bAkun').value.trim(), nama_brand: $('#bNama').value.trim(), niche: $('#bNiche').value.trim(), target_penonton: $('#bTarget').value.trim(),
      pilar_konten: lines($('#bPilar').value),
      produksi: { video_per_hari: Math.max(1, Number($('#bPerHari').value) || 1), durasi_target_detik: [Math.min(min, max), Math.max(min, max)], kalimat_pembuka: $('#bPembuka').value.trim(), kalimat_penutup: $('#bPenutup').value.trim() },
      sosmed: { hashtag_tetap: $('#bHashtag').value.split(/[\s,]+/).filter(Boolean).map(h => (h.startsWith('#') ? h : `#${h}`)) },
    };
    try { await api('/api/brand', { method: 'POST', body }); toast('ok', 'Tersimpan. Dipakai mulai pesanan berikutnya.'); loadWarnings(); }
    catch (err) { toast('err', friendly(err)); }
  });
});

// ================================================================ app check (silent; details for a technician)
const LABEL = { ok: 'Siap', warn: 'Perlu dicek', err: 'Bermasalah', wait: 'Belum diperiksa', run: 'Sedang diperiksa' };
const ICON = { ok: '✓', warn: '!', err: '✕', wait: '', run: '' };
const rowHtml = (c, r) => {
  const st = r?.status || c.state || 'wait';
  return `<div class="it" id="cek-${esc(c.id)}">
    <div class="nm">${esc(c.nama)}</div>
    <span class="badge ${st}">${ICON[st] ? `<span aria-hidden="true">${ICON[st]}</span>` : ''}${LABEL[st]}</span>
    <div class="guna">${esc(c.guna)}</div>
    ${r ? `<div class="d">${esc(r.detail)}${r.saran ? `<br>Cara memperbaiki: <code>${esc(r.saran)}</code>` : ''}</div>` : ''}
  </div>`;
};
function setHero(state, judul, teks, aksi) {
  $('#statusHero').dataset.state = state;
  $('#statusIc').textContent = state === 'ok' ? '✓' : state === 'err' ? '!' : '';
  $('#statusJudul').textContent = judul; $('#statusTeks').textContent = teks || '';
  $('#statusAksi').hidden = !aksi;
  tandaAtur('status', state === 'err' || state === 'warn');
}
$('#statusAksi').addEventListener('click', () => openChat('umum', 'Tolong periksa aplikasi. Di Pengaturan ada yang bermasalah.'));

// one plain sentence per broken part; 'warn' only matters for Claude (not logged in = no team) and disk space
const MASALAH = {
  claude: 'Tim belum bisa bekerja karena Asisten MotionLab belum disambungkan. Buka Pengaturan → Asisten AI.',
  disk: 'Ruang penyimpanan komputer hampir penuh. Minta bantuan teknisi untuk mengosongkan sebagian.',
  whisper: 'Tulisan otomatis dari suara belum bisa dibuat. Minta bantuan teknisi.',
  gpu: 'Sebagian alat belum siap, tetapi video tetap bisa dibuat. Minta bantuan teknisi bila sempat.',
  python: 'Sebagian alat belum siap, tetapi video tetap bisa dibuat. Minta bantuan teknisi bila sempat.',
  studio: 'Sebagian alat belum siap, tetapi video tetap bisa dibuat. Minta bantuan teknisi bila sempat.',
};
const MASALAH_LAIN = 'Video belum bisa dibuat karena ada bagian aplikasi yang belum siap. Minta bantuan teknisi.';
const isProblem = (id, st) => st === 'err' || (st === 'warn' && (id === 'claude' || id === 'disk'));

let checking = false;
async function runChecks() {
  if (checking) return;
  checking = true;
  $('#cekMesin').disabled = true;
  setHero('wait', 'Sedang memeriksa aplikasi…', '');
  try {
    const { cek } = await api('/api/status/daftar');
    $('#mesin').innerHTML = cek.map(c => rowHtml(c)).join('');
    const hasil = [];
    for (const c of cek) {
      $(`#cek-${CSS.escape(c.id)}`).outerHTML = rowHtml({ ...c, state: 'run' });
      let r;
      try { r = await api(`/api/status/cek?id=${encodeURIComponent(c.id)}`); }
      catch (e) { r = { status: 'err', detail: `Tidak bisa diperiksa (${e.status || 'offline'}).` }; }
      hasil.push({ ...r, id: c.id });
      $(`#cek-${CSS.escape(c.id)}`).outerHTML = rowHtml(c, r);
    }
    const bad = hasil.filter(r => r.status === 'err').length, warn = hasil.filter(r => r.status === 'warn').length;
    const ok = hasil.length - bad - warn;
    $('#ringkas').textContent = `${ok} dari ${hasil.length} siap${warn ? `, ${warn} perlu dicek` : ''}${bad ? `, ${bad} bermasalah` : ''}. Diperiksa pukul ${jam(new Date().toISOString())}.`;
    const masalah = hasil.filter(r => isProblem(r.id, r.status));
    const claudeOk = hasil.find(r => r.id === 'claude')?.status === 'ok';
    $('#dotAtur').hidden = !masalah.length;
    describe($('nav .tab[data-t="atur"]'), [masalah.length && 'dotAtur']);
    if (masalah.length) {
      const first = masalah.find(r => r.id === 'claude') || masalah[0];
      const lain = masalah.length > 1 ? ` Ada ${masalah.length - 1} hal lain juga; teknisi bisa melihatnya di "Detail untuk teknisi".` : '';
      setHero('err', 'Ada yang perlu dibetulkan.', (MASALAH[first.id] || MASALAH_LAIN) + lain, claudeOk);   // asking Claude only helps when Claude works
    } else setHero('ok', 'Semua siap ✓', 'Aplikasi siap dipakai.');
  } catch {
    setHero('err', 'Ada yang perlu dibetulkan.', 'Aplikasi sedang tidak tersambung. Tutup jendela ini lalu buka lagi ikon motionlab.', false);
    $('#dotAtur').hidden = false;
    describe($('nav .tab[data-t="atur"]'), ['dotAtur']);
  } finally { checking = false; $('#cekMesin').disabled = false; }
}
$('#cekMesin').addEventListener('click', runChecks);

async function loadInfo() {
  try {
    const i = await api('/api/info');
    $('#info').innerHTML = `<dt>Versi</dt><dd>${esc(i.versi)}</dd><dt>Alamat</dt><dd>http://127.0.0.1:${esc(i.port)}</dd><dt>Folder</dt><dd>${esc(i.folder)}</dd>`;
  } catch {}
}

// ================================================================ start
setHuruf(store.get('huruf') || 'normal'); setTema(store.get('tema') || 'light');
setJumlah(1);
showSub(store.get('studio') === 'editor' ? 'proyek' : (store.get('studio') || 'proyek'));   // never boot the editor
show('papan');
loadInfo(); loadSuara(); loadBrand(); loadWarnings(); loadGaya(); loadRepliz(); loadAsisten();
connectEvents(); loadEpisodes(); runChecks();   // runChecks is silent now
