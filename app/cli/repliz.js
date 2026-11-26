#!/usr/bin/env node
// For Asisten MotionLab: send finished videos to social media through Repliz, via the running app
// (the app holds the Repliz keys; this script never reads them).
//
//   node app/cli/repliz.js akun                          accounts that can receive video (id | platform | name)
//   node app/cli/repliz.js siap                          videos in "Siap diunggah" + what is already scheduled
//   node app/cli/repliz.js jadwal <video-id> --akun <a>[,<b>] --waktu "YYYY-MM-DD HH:MM" [--tanpa-label-ai]
//                                                        --waktu also takes "sekarang" or "jadwal-tim"; times are WIB
//                                                        --uji checks everything and prints the plan without sending
//   node app/cli/repliz.js cek [<video-id>]              schedules and sending progress
//   node app/cli/repliz.js batal <video-id> [<jadwal-id>|semua]
//
// --akun takes an id from "akun", or a name/username, optionally with the platform: "youtube:jadikayaaa".
// Lines start with OK / LEWATI / GAGAL so the caller can read the outcome.
import { PORT } from '../config.js';

const BASE = `http://127.0.0.1:${PORT}`;
const [cmd, ...rest] = process.argv.slice(2);

function opts(list) {
  const o = { _: [] };
  for (let i = 0; i < list.length; i++) {
    const a = list[i];
    if (a.startsWith('--')) {
      const k = a.slice(2);
      if (i + 1 < list.length && !list[i + 1].startsWith('--')) o[k] = list[++i]; else o[k] = true;
    } else o._.push(a);
  }
  return o;
}

async function api(method, p, body) {
  let res;
  try {
    res = await fetch(BASE + p, {
      method, headers: body ? { 'content-type': 'application/json' } : {},
      body: body ? JSON.stringify(body) : undefined, signal: AbortSignal.timeout(60000),
    });
  } catch { throw new Error('Aplikasi MotionLab tidak menjawab. Pastikan aplikasinya sedang terbuka.'); }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || data.pesan || `kode ${res.status}`);
  return data;
}

const WIB = iso => new Date(iso).toLocaleString('id-ID', {
  weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Jakarta',
}) + ' WIB';

/** "2026-11-27 05:00" or "2026-11-27T05:00" (WIB unless WITA/WIT is written) → ISO with offset. */
function waktuIso(s) {
  const m = /^(\d{4}-\d{2}-\d{2})[ T](\d{1,2})[:.](\d{2})\s*(WIB|WITA|WIT)?$/i.exec(String(s || '').trim());
  if (!m) return null;
  const off = { WIB: '+07:00', WITA: '+08:00', WIT: '+09:00' }[(m[4] || 'WIB').toUpperCase()];
  const iso = `${m[1]}T${m[2].padStart(2, '0')}:${m[3]}:00${off}`;
  return Number.isFinite(Date.parse(iso)) ? iso : null;
}

const norm = s => String(s || '').normalize('NFKC').toLowerCase().replace(/[^a-z0-9]/g, '');

function cariAkun(semua, teks) {
  const t = String(teks).trim();
  const byId = semua.find(a => a.id === t);
  if (byId) return byId;
  let plat = '', nama = t;
  const m = /^([a-z]+)\s*:\s*(.+)$/i.exec(t);
  if (m) { plat = norm(m[1]); nama = m[2]; }
  const n = norm(nama);
  if (!n) throw new Error(`Akun "${teks}" tidak jelas.`);
  let cocok = semua.filter(a => (!plat || norm(a.platform) === plat || norm(a.jenis) === plat));
  const persis = cocok.filter(a => norm(a.username) === n || norm(a.nama) === n);
  cocok = persis.length ? persis : cocok.filter(a => {
    const u = norm(a.username), na = norm(a.nama);
    return (u && (u.includes(n) || n.includes(u))) || (na && (na.includes(n) || n.includes(na)));
  });
  if (cocok.length === 1) return cocok[0];
  if (!cocok.length) throw new Error(`Akun "${teks}" tidak ditemukan. Jalankan "akun" untuk melihat daftarnya.`);
  throw new Error(`Akun "${teks}" cocok dengan beberapa akun: ${cocok.map(a => `${a.platform} ${a.username || a.nama} (id ${a.id})`).join('; ')}. Pakai id atau tulis "platform:nama".`);
}

async function akunList() {
  const r = await api('GET', '/api/repliz');
  if (!r.terhubung) throw new Error('Repliz belum dihubungkan di aplikasi (Pengaturan → Media sosial).');
  if (r.galat) throw new Error(r.galat);
  if (r.bisaJadwal === false) throw new Error(`Paket Repliz "${r.paket}" belum bisa menjadwalkan lewat aplikasi (perlu Premium atau Gold).`);
  return r.akun.filter(a => a.terhubung && a.bisaVideo);
}

async function tugasRepliz(id) {
  const t = await api('GET', '/api/tugas');
  return (t.tugas || []).filter(j => j.jenis === 'repliz' && (!id || j.episode === id) && (j.status === 'antri' || j.status === 'jalan'));
}

const ringkasKiriman = k => `${k.platform} ${k.nama}: ${({ pending: 'terjadwal', success: 'sudah tayang', dihapus: 'dibatalkan', error: 'gagal' })[k.status] || k.status}${k.waktu ? `, ${WIB(k.waktu)}` : ''}${k.pesan ? ` (${k.pesan})` : ''} [jadwal-id ${k.jadwalId || '-'}]`;

async function main() {
  const o = opts(rest);
  if (process.env.MOTIONLAB_REPLIZ_UJI === '1') o.uji = true;   // test runs: never send or cancel anything
  if (cmd === 'batal' && o.uji) return console.log('UJI: pembatalan tidak dijalankan (mode uji).');
  if (cmd === 'akun') {
    const akun = await akunList();
    if (!akun.length) return console.log('Belum ada akun yang bisa menerima video.');
    for (const a of akun) console.log(`${a.id} | ${a.platform} | ${a.nama}${a.username && a.username !== a.nama ? ` (${a.username})` : ''}`);
    return;
  }
  if (cmd === 'siap') {
    const { episode } = await api('GET', '/api/episode');
    const siap = episode.filter(e => e.status === 'siap-upload');
    if (!siap.length) return console.log('Tidak ada video di "Siap diunggah".');
    const jalan = await tugasRepliz();
    console.log(`${siap.length} video siap diunggah (urut dari yang paling lama):`);
    for (const e of siap.sort((a, b) => String(a.dibuat).localeCompare(String(b.dibuat)))) {
      const r = e.repliz;
      const info = jalan.some(j => j.episode === e.id) ? 'sedang dikirim ke Repliz'
        : r && r.menunggu ? `sudah terjadwal di ${r.platform.join(', ')}${r.waktu ? `, ${WIB(r.waktu)}` : ''}`
        : 'belum dijadwalkan';
      console.log(`- ${e.id} | ${e.judul} | ${info}${e.posting?.jadwal ? ` | usulan tim: ${e.posting.jadwal}` : ''}`);
    }
    return;
  }
  if (cmd === 'jadwal') {
    const id = o._[0];
    if (!id) throw new Error('Tulis id videonya. Lihat "siap".');
    if (!o.akun || o.akun === true) throw new Error('Tulis --akun. Lihat "akun".');
    if (!o.waktu || o.waktu === true) throw new Error('Tulis --waktu "YYYY-MM-DD HH:MM" (WIB), "sekarang", atau "jadwal-tim".');
    const semua = await akunList();
    const tujuan = String(o.akun).split(',').map(s => s.trim()).filter(Boolean).map(s => cariAkun(semua, s));
    let waktu = o.waktu;
    if (waktu !== 'sekarang' && waktu !== 'jadwal-tim') {
      waktu = waktuIso(o.waktu);
      if (!waktu) throw new Error(`Waktu "${o.waktu}" tidak dikenali. Contoh: "2026-11-27 05:00".`);
      if (Date.parse(waktu) < Date.now() + 5 * 60000) throw new Error(`Waktu ${WIB(waktu)} sudah lewat atau kurang dari 5 menit lagi. Pilih waktu yang lebih nanti, atau "sekarang".`);
    }
    if ((await tugasRepliz(id)).length) return console.log(`LEWATI ${id}: video ini sedang dikirim ke Repliz. Tunggu sampai selesai, lalu "cek".`);
    const ada = await api('GET', `/api/episode/${encodeURIComponent(id)}/repliz`);
    const sudah = tujuan.filter(a => (ada.kiriman || []).some(k => k.akunId === a.id && (k.status === 'pending' || k.status === 'success')));
    const baru = o.ulang ? tujuan : tujuan.filter(a => !sudah.includes(a));
    if (!baru.length) return console.log(`LEWATI ${id}: sudah terjadwal atau sudah tayang di ${sudah.map(a => `${a.platform} ${a.nama}`).join(', ')}. Batalkan dulu kalau mau mengganti waktunya.`);
    if (waktu === 'jadwal-tim' && !ada.jadwalTim) throw new Error('Video ini tidak punya usulan jadwal dari tim. Tulis waktunya sendiri.');
    if (waktu === 'jadwal-tim' && Date.parse(ada.jadwalTim) < Date.now() + 5 * 60000) throw new Error(`Usulan jadwal tim (${WIB(ada.jadwalTim)}) sudah lewat. Tulis waktu baru.`);
    if (o.uji) {
      const kapan = waktu === 'sekarang' ? 'sekitar 2 menit lagi' : WIB(waktu === 'jadwal-tim' ? ada.jadwalTim : waktu);
      return console.log(`UJI ${id}: akan dikirim ke ${baru.map(a => `${a.platform} ${a.nama}`).join(', ')}, tayang ${kapan}. (Belum dikirim: ini hanya uji.)`);
    }
    const r = await api('POST', `/api/episode/${encodeURIComponent(id)}/repliz`, { akun: baru.map(a => a.id), waktu, ai: !o['tanpa-label-ai'] });
    const kapan = waktu === 'sekarang' ? 'sekitar 2 menit lagi' : WIB(waktu === 'jadwal-tim' ? ada.jadwalTim : waktu);
    console.log(`OK ${id}: masuk antrean kirim ke ${baru.map(a => `${a.platform} ${a.nama}`).join(', ')}, tayang ${kapan}. (tugas ${r.tugas?.id || '-'})`);
    if (sudah.length && !o.ulang) console.log(`  dilewati karena sudah terjadwal: ${sudah.map(a => `${a.platform} ${a.nama}`).join(', ')}`);
    return;
  }
  if (cmd === 'cek') {
    const ids = o._[0] ? [o._[0]] : (await api('GET', '/api/episode')).episode.filter(e => e.repliz || e.status === 'siap-upload' || e.status === 'diunggah').map(e => e.id);
    const jalan = await tugasRepliz(o._[0]);
    for (const j of jalan) console.log(`SEDANG ${j.episode}: ${j.status === 'antri' ? 'menunggu giliran dikirim' : j.langkah || 'dikirim'}${j.progress ? ` (${Math.round(j.progress * 100)}%)` : ''}`);
    const t = await api('GET', '/api/tugas');
    const gagal = (t.tugas || []).filter(j => j.jenis === 'repliz' && j.status === 'gagal' && (!o._[0] || j.episode === o._[0])).slice(-5);
    for (const j of gagal) console.log(`GAGAL ${j.episode}: ${j.langkah || j.pesan || 'pengiriman gagal'}`);
    let ada = 0;
    for (const id of ids) {
      const r = await api('GET', `/api/episode/${encodeURIComponent(id)}/repliz${o._[0] ? '?cek=1' : ''}`);
      if (!r.kiriman?.length) continue;
      ada++;
      console.log(`${id}:`);
      for (const k of r.kiriman) console.log(`  - ${ringkasKiriman(k)}`);
    }
    if (!ada && !jalan.length) console.log('Belum ada video yang dijadwalkan lewat Repliz.');
    return;
  }
  if (cmd === 'batal') {
    const id = o._[0], target = o._[1] || 'semua';
    if (!id) throw new Error('Tulis id videonya.');
    const r = await api('GET', `/api/episode/${encodeURIComponent(id)}/repliz`);
    const pilih = (r.kiriman || []).filter(k => k.status === 'pending' && k.jadwalId && (target === 'semua' || k.jadwalId === target));
    if (!pilih.length) return console.log(`LEWATI ${id}: tidak ada jadwal yang masih menunggu.`);
    for (const k of pilih) {
      try { await api('DELETE', `/api/episode/${encodeURIComponent(id)}/repliz/${encodeURIComponent(k.jadwalId)}`); console.log(`OK dibatalkan: ${ringkasKiriman(k)}`); }
      catch (e) { console.log(`GAGAL ${k.platform} ${k.nama}: ${e.message}`); }
    }
    return;
  }
  console.log('Perintah: akun | siap | jadwal <id> --akun <akun> --waktu "YYYY-MM-DD HH:MM" | cek [id] | batal <id> [jadwal-id|semua]');
  process.exitCode = 2;
}

main().catch(e => { console.log(`GAGAL ${e.message}`); process.exitCode = 1; });
