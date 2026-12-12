/* Kit tokoh "Jadi Berita" (seri Trik Psikologi) untuk motlab, kanvas 2D.
 *
 * Dua tokoh tetap, digambar sebagai kode (tanpa gambar):
 *   TokohJB.wanita(g, x, y, s, o)  perempuan Jadi Berita: rambut cokelat disanggul + bunga kecil, gaun kuning.
 *   TokohJB.pria(g, x, y, s, o)    pria berkacamata hitam tebal, kemeja kotak-kotak merah, celana gelap.
 * (x, y) = titik tengah di bawah kaki (piksel kanvas), s = skala (1 => tinggi tokoh ±1000 px; 0.78 cocok untuk 1080x1920).
 *
 * Opsi o (semua boleh kosong):
 *   t        detik (napas, kedip, bicara)          id      angka beda per tokoh supaya kedipnya tidak serempak
 *   mood     'senyum' | 'senang' | 'kesal' | 'marah' | 'tenang' | 'ngantuk' | 'kaget' | 'sedih' | 'datar'
 *   face     objek wajah langsung (lihat TokohJB.MOOD), atau hasil TokohJB.mixFace(a, b, k) untuk berubah pelan
 *   talk     0..1 mulut bergerak bicara             look    [-1..1, -1..1] arah bola mata
 *   turn     -1..1 wajah sedikit menoleh kiri/kanan  lean    radian, badan miring dari kaki
 *   armL, armR   radian lengan kiri-layar / kanan-layar (0 = turun, PI/2 = mendatar ke luar, PI = ke atas,
 *                negatif = menyilang ke depan badan)
 *   bendL, bendR radian tekukan siku (positif menekuk ke arah dalam/atas)
 *   handL, handR fungsi (g) yang menggambar benda di tangan; g sudah digeser ke tengah telapak, tanpa rotasi
 *   walk     fase langkah (radian) atau null         hop     0..1 loncat kecil
 *   bow      radian membungkuk dari pinggang          blush   0..1 tambahan pipi merah
 *   red      0..1 wajah memerah marah                 sweat   0..1 tetes keringat
 *   bags     0..1 kantong mata (ngantuk)              back    fungsi (g) digambar di belakang badan (mis. tas)
 * Garis tepi gelap tebal, warna lembut, kepala besar: sama dengan reel @jadi.berita yang sudah tayang.
 */
(function () {
  const INK = '#24223a';
  const LW = 9;
  const TAU = Math.PI * 2;
  const lerp = (a, b, k) => a + (b - a) * k;
  const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));

  // brow: -1 sedih .. 0 biasa .. 1 marah | lid: 0 melek .. 1 merem | happy: 0..1 mata ^^ | wide: 0..1 melotot
  // curve: -1 cemberut .. 1 senyum | open: 0..1 mulut terbuka | blush 0..1 | red 0..1 | bags 0..1
  const MOOD = {
    datar:   { brow: 0,    lid: 0.1, happy: 0, wide: 0,   curve: 0.1,  open: 0,    blush: 0.35, red: 0, bags: 0 },
    senyum:  { brow: 0,    lid: 0,   happy: 0, wide: 0,   curve: 0.8,  open: 0,    blush: 0.5,  red: 0, bags: 0 },
    senang:  { brow: -0.1, lid: 0,   happy: 1, wide: 0,   curve: 1,    open: 0.45, blush: 0.8,  red: 0, bags: 0 },
    tenang:  { brow: -0.1, lid: 0,   happy: 1, wide: 0,   curve: 0.8,  open: 0,    blush: 0.7,  red: 0, bags: 0 },
    kesal:   { brow: 1,    lid: 0.3, happy: 0, wide: 0,   curve: -0.7, open: 0,    blush: 0,    red: 0.35, bags: 0 },
    marah:   { brow: 1,    lid: 0.15, happy: 0, wide: 0.2, curve: -0.6, open: 0.6, blush: 0,    red: 0.6, bags: 0 },
    ngantuk: { brow: -0.3, lid: 0.6, happy: 0, wide: 0,   curve: -0.2, open: 0,    blush: 0.1,  red: 0, bags: 1 },
    kaget:   { brow: -0.6, lid: 0,   happy: 0, wide: 1,   curve: 0,    open: 0.5,  blush: 0.3,  red: 0, bags: 0 },
    sedih:   { brow: -1,   lid: 0.2, happy: 0, wide: 0,   curve: -0.6, open: 0,    blush: 0.3,  red: 0, bags: 0 },
  };
  function mixFace(a, b, k) {
    a = typeof a === 'string' ? MOOD[a] : a; b = typeof b === 'string' ? MOOD[b] : b;
    const o = {};
    for (const key of Object.keys(MOOD.datar)) o[key] = lerp(a[key] ?? 0, b[key] ?? 0, clamp(k));
    return o;
  }

  function hash(n) { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); }
  function blinkAt(t, id) {   // kedip ±0.13 dtk setiap 2.6-4 dtk
    const period = 2.6 + hash(id + 3) * 1.4, off = hash(id + 7) * period;
    const p = ((t + off) % period + period) % period;
    return p < 0.13 ? Math.sin((p / 0.13) * Math.PI) : 0;
  }

  function line(g, w = LW, c = INK) { g.lineWidth = w; g.strokeStyle = c; g.lineJoin = 'round'; g.lineCap = 'round'; }
  function fillStroke(g, fill, w = LW) { g.fillStyle = fill; g.fill(); line(g, w); g.stroke(); }

  // ---------- wajah ----------
  function eyes(g, f, o, kind) {
    const look = o.look || [0, 0];
    const lid = clamp(Math.max(f.lid, o._blink || 0));
    const ex = kind === 'pria' ? 78 : 72, ey = kind === 'pria' ? -800 : -790;
    for (const sd of [-1, 1]) {
      const cx = sd * ex + o._fx, cy = ey;
      if (f.happy > 0.5 && !(kind === 'pria')) {
        // ^ ^ mata senang
        g.beginPath(); g.moveTo(cx - 30, cy + 8); g.quadraticCurveTo(cx, cy - 30, cx + 30, cy + 8); line(g, 9); g.stroke();
        continue;
      }
      if (f.happy > 0.5) {
        g.beginPath(); g.moveTo(cx - 26, cy + 6); g.quadraticCurveTo(cx, cy - 24, cx + 26, cy + 6); line(g, 8); g.stroke();
        continue;
      }
      const rx = kind === 'pria' ? 33 : 31, ry = (kind === 'pria' ? 33 : 37) * (1 + f.wide * 0.15);
      if (lid > 0.92) {
        g.beginPath(); g.moveTo(cx - rx, cy + 4); g.quadraticCurveTo(cx, cy + 14, cx + rx, cy + 4); line(g, 8); g.stroke();
        continue;
      }
      g.save();
      g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, TAU); g.fillStyle = '#fff'; g.fill();
      g.clip();
      const px = cx + look[0] * rx * 0.35, py = cy + look[1] * ry * 0.3 + 3;
      if (kind === 'pria') {
        g.beginPath(); g.arc(px, py, 17 * (1 - f.wide * 0.25), 0, TAU); g.fillStyle = '#2a2433'; g.fill();
        g.beginPath(); g.arc(px + 6, py - 7, 6, 0, TAU); g.fillStyle = '#fff'; g.fill();
      } else {
        g.beginPath(); g.arc(px, py, 25 * (1 - f.wide * 0.2), 0, TAU); g.fillStyle = '#8b5a2f'; g.fill();
        g.beginPath(); g.arc(px, py, 13, 0, TAU); g.fillStyle = '#3b2418'; g.fill();
        g.beginPath(); g.arc(px + 8, py - 9, 8, 0, TAU); g.fillStyle = '#fff'; g.fill();
        g.beginPath(); g.arc(px - 8, py + 9, 3.5, 0, TAU); g.fillStyle = '#fff'; g.fill();
      }
      // kelopak atas turun (kesal / ngantuk / kedip)
      if (lid > 0.02) {
        g.beginPath(); g.rect(cx - rx - 4, cy - ry - 4, rx * 2 + 8, (ry * 2 + 8) * lid);
        g.fillStyle = o._skin; g.fill();
      }
      g.restore();
      g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, TAU); line(g, 6); g.stroke();
      if (lid > 0.02) {
        const ly = cy - ry + (ry * 2) * lid;
        g.beginPath(); g.moveTo(cx - rx + 2, ly); g.lineTo(cx + rx - 2, ly); line(g, 7); g.stroke();
      }
      if (kind !== 'pria') {   // bulu mata
        const ly = cy - ry + (ry * 2) * lid;
        g.beginPath(); g.moveTo(cx + sd * (rx - 4), ly + 6); g.lineTo(cx + sd * (rx + 12), ly - 6); line(g, 7); g.stroke();
      }
      if (f.bags > 0.05) {
        g.globalAlpha = f.bags * 0.8;
        g.beginPath(); g.moveTo(cx - rx + 4, cy + ry + 8); g.quadraticCurveTo(cx, cy + ry + 22, cx + rx - 4, cy + ry + 8);
        line(g, 5, '#7a5a8a'); g.stroke(); g.globalAlpha = 1;
      }
    }
  }

  function brows(g, f, o, kind) {
    const y0 = kind === 'pria' ? -880 : -858, ex = kind === 'pria' ? 78 : 72;
    for (const sd of [-1, 1]) {
      const cx = sd * ex + o._fx;
      const tilt = f.brow * 20;        // + marah: ujung dalam turun
      const inner = [cx - sd * 30, y0 + tilt - (f.wide * 14)];
      const outer = [cx + sd * 30, y0 - tilt * 0.6 - (f.wide * 14)];
      g.beginPath(); g.moveTo(inner[0], inner[1]);
      g.quadraticCurveTo(cx, Math.min(inner[1], outer[1]) - 10 + f.brow * 6, outer[0], outer[1]);
      line(g, kind === 'pria' ? 14 : 8, kind === 'pria' ? '#3e2418' : '#5a3520'); g.stroke();
    }
  }

  function mouth(g, f, o) {
    const cx = o._fx, cy = o._kind === 'pria' ? -700 : -715;
    const open = clamp(f.open + (o.talk || 0) * (0.25 + 0.45 * Math.abs(Math.sin((o.t || 0) * 15.3))));
    const w = 30 + open * 6;
    if (open > 0.08) {
      const top = -f.curve * 6, depth = 12 + open * 42;
      g.beginPath();
      g.moveTo(cx - w, cy + top);
      g.quadraticCurveTo(cx, cy + top + f.curve * 8, cx + w, cy + top);
      if (f.curve >= -0.2) g.quadraticCurveTo(cx + w * 0.9, cy + depth, cx, cy + depth);
      else g.quadraticCurveTo(cx + w * 0.9, cy + top - depth * 0.1, cx, cy + top + depth * 0.6);
      if (f.curve >= -0.2) g.quadraticCurveTo(cx - w * 0.9, cy + depth, cx - w, cy + top);
      else g.quadraticCurveTo(cx - w * 0.9, cy + top - depth * 0.1, cx - w, cy + top);
      g.closePath();
      g.fillStyle = '#8a3036'; g.fill();
      g.save(); g.clip();
      g.beginPath(); g.ellipse(cx, cy + depth, w * 0.6, depth * 0.45, 0, 0, TAU); g.fillStyle = '#ec8a8f'; g.fill();
      g.restore();
      g.beginPath();
      g.moveTo(cx - w, cy + top);
      g.quadraticCurveTo(cx, cy + top + f.curve * 8, cx + w, cy + top);
      if (f.curve >= -0.2) { g.quadraticCurveTo(cx + w * 0.9, cy + depth, cx, cy + depth); g.quadraticCurveTo(cx - w * 0.9, cy + depth, cx - w, cy + top); }
      else { g.quadraticCurveTo(cx + w * 0.9, cy + top - depth * 0.1, cx, cy + top + depth * 0.6); g.quadraticCurveTo(cx - w * 0.9, cy + top - depth * 0.1, cx - w, cy + top); }
      line(g, 6); g.stroke();
    } else {
      g.beginPath(); g.moveTo(cx - 24, cy - f.curve * 4);
      g.quadraticCurveTo(cx, cy + f.curve * 22, cx + 24, cy - f.curve * 4);
      line(g, 7); g.stroke();
    }
  }

  function cheeks(g, f, o) {
    const b = clamp(f.blush + (o.blush || 0));
    if (b <= 0.02) return;
    g.save(); g.globalAlpha = b * 0.55; g.fillStyle = '#f08a8a';
    for (const sd of [-1, 1]) { g.beginPath(); g.ellipse(sd * 118 + o._fx, -735, 34, 20, 0, 0, TAU); g.fill(); }
    g.restore();
  }

  function sweatDrop(g, a, x, y) {
    if (a <= 0.02) return;
    g.save(); g.globalAlpha = clamp(a);
    g.beginPath(); g.moveTo(x, y - 34); g.quadraticCurveTo(x + 22, y, x, y + 10); g.quadraticCurveTo(x - 22, y, x, y - 34);
    g.fillStyle = '#9fd4f5'; g.fill(); line(g, 5); g.stroke(); g.restore();
  }

  // ---------- lengan ----------
  function arm(g, sx, sy, sd, ang, bend, len1, len2, drawUpper, drawLower, skin, hand) {
    const dir = a => [sd * Math.sin(a), Math.cos(a)];
    const [ux, uy] = dir(ang);
    const ex = sx + ux * len1, ey = sy + uy * len1;
    const a2 = ang - bend;   // tekuk siku ke arah dalam/atas
    const [fx, fy] = dir(a2);
    const hx = ex + fx * len2, hy = ey + fy * len2;
    drawLower(g, ex, ey, hx, hy);
    drawUpper(g, sx, sy, ex, ey);
    g.beginPath(); g.arc(hx, hy, 31, 0, TAU); fillStroke(g, skin, 7);
    if (hand) { g.save(); g.translate(hx, hy); hand(g); g.restore(); }
  }
  function limb(g, x1, y1, x2, y2, w, fill) {
    g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2);
    g.lineCap = 'round'; g.lineWidth = w + LW * 1.6; g.strokeStyle = INK; g.stroke();
    g.lineWidth = w; g.strokeStyle = fill; g.stroke();
  }

  // ---------- kotak-kotak ----------
  let plaidCache = null;
  function plaidPattern(g) {
    if (plaidCache) return plaidCache;
    const c = document.createElement('canvas'); c.width = c.height = 64;
    const p = c.getContext('2d');
    p.fillStyle = '#cf3a40'; p.fillRect(0, 0, 64, 64);
    p.fillStyle = 'rgba(120, 18, 30, 0.55)'; p.fillRect(0, 22, 64, 18); p.fillRect(22, 0, 18, 64);
    p.fillStyle = 'rgba(40, 10, 20, 0.35)'; p.fillRect(22, 22, 18, 18);
    p.fillStyle = 'rgba(30, 20, 30, 0.6)'; p.fillRect(0, 30, 64, 3); p.fillRect(30, 0, 3, 64);
    p.fillStyle = 'rgba(255, 230, 230, 0.25)'; p.fillRect(0, 6, 64, 2); p.fillRect(6, 0, 2, 64);
    plaidCache = g.createPattern(c, 'repeat');
    return plaidCache;
  }

  // ---------- dasar tubuh ----------
  function begin(g, x, y, s, o, kind) {
    const t = o.t || 0, id = o.id ?? (kind === 'pria' ? 2 : 1);
    o._kind = kind;
    o._blink = blinkAt(t, id);
    o._fx = (o.turn || 0) * 28;
    const breathe = Math.sin(t * 2.4 + id) * 0.012;
    g.save();
    g.translate(x, y - (o.hop || 0) * 60 * s);
    g.scale(s, s);
    if (o.lean) g.rotate(o.lean);
    return { t, id, breathe };
  }

  function legs(g, o, cfg) {
    const ph = o.walk;
    for (const sd of [-1, 1]) {
      const swing = ph == null ? 0 : Math.sin(ph + (sd < 0 ? 0 : Math.PI)) * 26;
      const lift = ph == null ? 0 : Math.max(0, Math.sin(ph + (sd < 0 ? 0 : Math.PI))) * 18;
      const lx = sd * cfg.legX + swing, top = cfg.legTop;
      // kaki
      g.beginPath(); g.roundRect(lx - cfg.legW / 2, top, cfg.legW, -top - 46 - lift, 14);
      fillStroke(g, cfg.legFill);
      // sepatu
      g.beginPath(); g.roundRect(lx - cfg.shoeW / 2 + sd * 8, -60 - lift, cfg.shoeW, 60, [26, 26, 14, 14]);
      fillStroke(g, cfg.shoe);
      if (cfg.sole) { g.beginPath(); g.moveTo(lx - cfg.shoeW / 2 + sd * 8 + 10, -12 - lift); g.lineTo(lx + cfg.shoeW / 2 + sd * 8 - 10, -12 - lift); line(g, 8, cfg.sole); g.stroke(); }
    }
  }

  // ---------- WANITA ----------
  const W_SKIN = '#fae3d4', W_HAIR = '#7d4a2b', W_HAIR2 = '#99603b', W_DRESS = '#f7d25c', W_DRESS2 = '#e8b93c', W_CREAM = '#fbf2d6';

  function wanita(g, x, y, s, o = {}) {
    const { t, breathe } = begin(g, x, y, s, o, 'wanita');
    o._skin = W_SKIN;
    const f = o.face || MOOD[o.mood || 'senyum'];
    if (o.back) o.back(g);
    legs(g, o, { legX: 42, legTop: -300, legW: 50, legFill: '#f4ecdd', shoeW: 96, shoe: '#93592f', sole: null });
    g.save();
    g.translate(0, -300); g.rotate(o.bow || 0); g.scale(1, 1 + breathe); g.translate(0, 300);
    // lengan belakang tidak ada (tampak depan); rok
    g.beginPath();
    g.moveTo(-112, -440); g.lineTo(112, -440);
    g.quadraticCurveTo(170, -330, 200, -250);
    g.quadraticCurveTo(0, -222, -200, -250);
    g.quadraticCurveTo(-170, -330, -112, -440); g.closePath();
    fillStroke(g, W_DRESS);
    // renda rok
    g.save(); g.beginPath();
    g.moveTo(-200, -250); g.quadraticCurveTo(0, -222, 200, -250); g.lineTo(206, -214);
    for (let i = 0; i <= 10; i++) { const px = 206 - i * 41.2; g.quadraticCurveTo(px - 20, -190, px - 41.2, -214); }
    g.closePath(); fillStroke(g, W_CREAM, 6); g.restore();
    // bunga kecil di rok
    g.fillStyle = '#fff6da';
    for (const [bx, by] of [[-120, -300], [-40, -280], [60, -310], [140, -280], [-10, -360], [100, -370], [-110, -380]]) {
      g.beginPath(); g.arc(bx, by, 7, 0, TAU); g.fill();
    }
    // badan atas
    g.beginPath(); g.roundRect(-112, -612, 224, 190, [70, 70, 18, 18]); fillStroke(g, W_DRESS);
    g.beginPath(); g.moveTo(-60, -610); g.lineTo(-60, -440); line(g, 4, W_DRESS2); g.stroke();
    // kancing
    for (const by of [-560, -515, -470]) { g.beginPath(); g.arc(0, by, 9, 0, TAU); g.fillStyle = '#b07a3e'; g.fill(); }
    // pita pinggang
    g.beginPath(); g.roundRect(-116, -452, 232, 30, 10); fillStroke(g, W_DRESS2, 6);
    g.beginPath(); g.moveTo(0, -437);
    g.quadraticCurveTo(-70, -500, -78, -430); g.quadraticCurveTo(-60, -400, 0, -437);
    g.quadraticCurveTo(70, -500, 78, -430); g.quadraticCurveTo(60, -400, 0, -437);
    fillStroke(g, W_DRESS, 6);
    g.beginPath(); g.moveTo(-8, -430); g.lineTo(-40, -350); g.lineTo(-14, -360); g.closePath(); fillStroke(g, W_DRESS, 6);
    g.beginPath(); g.moveTo(8, -430); g.lineTo(40, -350); g.lineTo(14, -360); g.closePath(); fillStroke(g, W_DRESS, 6);
    g.beginPath(); g.arc(0, -437, 13, 0, TAU); fillStroke(g, W_DRESS2, 6);
    // leher + kerah renda
    g.beginPath(); g.roundRect(-30, -650, 60, 50, 12); fillStroke(g, W_SKIN, 7);
    g.beginPath(); g.moveTo(-100, -612);
    for (let i = 0; i < 6; i++) { const a0 = -100 + i * 33.3; g.quadraticCurveTo(a0 + 16, -545, a0 + 33.3, -612); }
    g.closePath(); fillStroke(g, W_CREAM, 6);
    // lengan
    const upper = (gg, x1, y1, x2, y2) => {
      const mx = lerp(x1, x2, 0.45), my = lerp(y1, y2, 0.45);
      limb(gg, x1, y1, mx, my, 50, W_SKIN);
      gg.beginPath(); gg.ellipse(x1 + (x1 < 0 ? -6 : 6), y1 + 18, 46, 52, 0, 0, TAU); fillStroke(gg, W_DRESS);
      gg.beginPath(); gg.roundRect(x1 + (x1 < 0 ? -40 : -40) + (x1 < 0 ? -6 : 6), y1 + 54, 80, 20, 8); fillStroke(gg, W_DRESS2, 6);
    };
    const lower = (gg, x1, y1, x2, y2) => limb(gg, x1, y1, x2, y2, 44, W_SKIN);
    arm(g, -118, -585, -1, o.armL ?? 0.14, o.bendL ?? 0, 120, 118, upper, lower, W_SKIN, o.handL);
    arm(g, 118, -585, 1, o.armR ?? 0.14, o.bendR ?? 0, 120, 118, upper, lower, W_SKIN, o.handR);
    // kepala
    head(g, o, f, 'wanita', t);
    g.restore();
    g.restore();
  }

  function head(g, o, f, kind, t) {
    const nod = Math.sin(t * 1.7 + (kind === 'pria' ? 1 : 0)) * 0.012 + (o.nod || 0);
    g.save(); g.translate(0, -640); g.rotate(nod + (o.tilt || 0)); g.translate(0, 640);
    if (kind === 'wanita') {
      // rambut belakang + sanggul
      g.beginPath(); g.arc(0, -1012, 86, 0, TAU); fillStroke(g, W_HAIR);
      g.beginPath(); g.arc(-10, -1018, 46, Math.PI * 0.9, Math.PI * 2.1); line(g, 5, W_HAIR2); g.stroke();
      g.beginPath(); g.arc(4, -1010, 66, Math.PI * 1.0, Math.PI * 1.7); line(g, 5, W_HAIR2); g.stroke();
      g.beginPath(); g.ellipse(0, -810, 222, 212, 0, Math.PI * 0.92, Math.PI * 2.08); g.lineTo(212, -660);
      g.quadraticCurveTo(190, -640, 176, -680); g.lineTo(-176, -680); g.quadraticCurveTo(-190, -640, -212, -660); g.closePath();
      fillStroke(g, W_HAIR);
    } else {
      g.beginPath(); g.ellipse(0, -820, 212, 206, 0, Math.PI, TAU); g.closePath(); fillStroke(g, P_HAIR);
    }
    // wajah
    const skin = kind === 'pria' ? P_SKIN : W_SKIN;
    g.beginPath();
    if (kind === 'wanita') g.ellipse(0, -790, 192, 178, 0, 0, TAU); else g.ellipse(0, -800, 200, 196, 0, 0, TAU);
    fillStroke(g, skin);
    if (f.red > 0.02) {
      g.save(); g.clip(); g.globalAlpha = f.red * 0.45;
      const gr = g.createLinearGradient(0, -980, 0, -600); gr.addColorStop(0, '#e2473f'); gr.addColorStop(1, 'rgba(226,71,63,0)');
      g.fillStyle = gr; g.fillRect(-220, -1000, 440, 420); g.restore();
    }
    // telinga pria
    if (kind === 'pria') {
      for (const sd of [-1, 1]) { g.beginPath(); g.ellipse(sd * 200, -790, 26, 38, 0, 0, TAU); fillStroke(g, skin, 7); }
      g.beginPath(); g.ellipse(0, -800, 200, 196, 0, 0, TAU); fillStroke(g, skin);
      if (f.red > 0.02) {
        g.save(); g.clip(); g.globalAlpha = f.red * 0.45;
        const gr = g.createLinearGradient(0, -980, 0, -600); gr.addColorStop(0, '#e2473f'); gr.addColorStop(1, 'rgba(226,71,63,0)');
        g.fillStyle = gr; g.fillRect(-220, -1000, 440, 420); g.restore();
      }
    }
    // kilau pipi
    g.save(); g.globalAlpha = 0.5; g.fillStyle = '#ffffff';
    g.beginPath(); g.ellipse(-120, -890, 16, 10, -0.5, 0, TAU); g.fill(); g.restore();
    cheeks(g, f, o);
    if (kind === 'wanita') {
      eyes(g, f, o, 'wanita'); brows(g, f, o, 'wanita'); mouth(g, f, o);
      // poni: belah samping, menutup dahi
      g.beginPath();
      g.moveTo(-196, -760);
      g.quadraticCurveTo(-210, -930, -60, -985);
      g.quadraticCurveTo(110, -1020, 196, -880);
      g.quadraticCurveTo(206, -800, 196, -740);
      g.quadraticCurveTo(170, -840, 120, -880);
      g.quadraticCurveTo(30, -900, -20, -935);
      g.quadraticCurveTo(-110, -880, -150, -800);
      g.quadraticCurveTo(-170, -760, -196, -760);
      g.closePath(); fillStroke(g, W_HAIR);
      g.beginPath(); g.moveTo(-60, -965); g.quadraticCurveTo(40, -985, 120, -940); line(g, 6, W_HAIR2); g.stroke();
      // helai samping turun
      for (const sd of [-1, 1]) {
        g.beginPath(); g.moveTo(sd * 196, -800); g.quadraticCurveTo(sd * 214, -700, sd * 196, -640);
        g.quadraticCurveTo(sd * 182, -690, sd * 180, -760); g.closePath(); fillStroke(g, W_HAIR, 6);
      }
      // bunga
      g.save(); g.translate(-58, -952);
      for (let i = 0; i < 5; i++) { g.save(); g.rotate(i * TAU / 5); g.beginPath(); g.ellipse(0, -17, 12, 16, 0, 0, TAU); fillStroke(g, '#fffdf4', 4); g.restore(); }
      g.beginPath(); g.arc(0, 0, 9, 0, TAU); fillStroke(g, '#f4b63a', 4);
      g.restore();
      sweatDrop(g, o.sweat || 0, 160, -880);
    } else {
      eyes(g, f, o, 'pria');
      // kacamata hitam tebal
      for (const sd of [-1, 1]) {
        g.beginPath(); g.roundRect(sd * 82 - 64 + o._fx, -852, 128, 100, 18);
        g.fillStyle = 'rgba(200, 230, 255, 0.12)'; g.fill(); line(g, 17, '#17151f'); g.stroke();
        g.beginPath(); g.moveTo(sd * 146 + o._fx, -820); g.lineTo(sd * 200, -824); line(g, 12, '#17151f'); g.stroke();
        g.save(); g.globalAlpha = 0.6; g.beginPath(); g.moveTo(sd * 82 - 40 + o._fx, -836); g.lineTo(sd * 82 - 22 + o._fx, -836);
        line(g, 6, '#ffffff'); g.stroke(); g.restore();
      }
      g.beginPath(); g.moveTo(-18 + o._fx, -812); g.quadraticCurveTo(o._fx, -824, 18 + o._fx, -812); line(g, 12, '#17151f'); g.stroke();
      brows(g, f, o, 'pria'); mouth(g, f, o);
      // rambut depan: sapuan samping
      g.beginPath();
      g.moveTo(-204, -790);
      g.quadraticCurveTo(-214, -980, -40, -1012);
      g.quadraticCurveTo(150, -1030, 206, -880);
      g.quadraticCurveTo(212, -830, 204, -790);
      g.quadraticCurveTo(196, -850, 170, -880);
      g.quadraticCurveTo(80, -960, -60, -930);
      g.quadraticCurveTo(-150, -915, -180, -840);
      g.quadraticCurveTo(-190, -810, -204, -790);
      g.closePath(); fillStroke(g, P_HAIR);
      g.beginPath(); g.moveTo(-120, -965); g.quadraticCurveTo(0, -1000, 110, -975); line(g, 6, P_HAIR2); g.stroke();
      sweatDrop(g, o.sweat || 0, 170, -900);
    }
    g.restore();
  }

  // ---------- PRIA ----------
  const P_SKIN = '#ecb98c', P_HAIR = '#5c3526', P_HAIR2 = '#7a4a35', P_PANTS = '#2e3456';

  function pria(g, x, y, s, o = {}) {
    const { t, breathe } = begin(g, x, y, s, o, 'pria');
    o._skin = P_SKIN;
    const f = o.face || MOOD[o.mood || 'senyum'];
    if (o.back) o.back(g);
    legs(g, o, { legX: 50, legTop: -340, legW: 74, legFill: P_PANTS, shoeW: 104, shoe: '#363546', sole: '#f2f2f2' });
    g.save();
    g.translate(0, -320); g.rotate(o.bow || 0); g.scale(1, 1 + breathe); g.translate(0, 320);
    // pinggang celana
    g.beginPath(); g.roundRect(-118, -360, 236, 50, 10); fillStroke(g, P_PANTS);
    // kemeja
    g.beginPath(); g.roundRect(-126, -620, 252, 290, [80, 80, 20, 20]);
    g.fillStyle = plaidPattern(g); g.fill(); line(g); g.stroke();
    // kancing
    g.beginPath(); g.moveTo(0, -600); g.lineTo(0, -335); line(g, 4, 'rgba(60, 10, 20, 0.5)'); g.stroke();
    for (const by of [-560, -500, -440, -380]) { g.beginPath(); g.arc(8, by, 8, 0, TAU); g.fillStyle = '#fbf3f0'; g.fill(); }
    // leher + kerah
    g.beginPath(); g.roundRect(-34, -660, 68, 52, 12); fillStroke(g, P_SKIN, 7);
    for (const sd of [-1, 1]) {
      g.beginPath(); g.moveTo(0, -604); g.lineTo(sd * 70, -628); g.lineTo(sd * 62, -568); g.closePath();
      g.fillStyle = '#b52e36'; g.fill(); line(g, 7); g.stroke();
    }
    const upper = (gg, x1, y1, x2, y2) => { limb(gg, x1, y1, x2, y2, 58, '#c4343b'); };
    const lower = (gg, x1, y1, x2, y2) => {
      limb(gg, x1, y1, x2, y2, 54, '#c4343b');
      // garis kotak di lengan
      gg.save(); gg.globalAlpha = 0.5; gg.beginPath(); gg.moveTo(lerp(x1, x2, 0.3) - 22, lerp(y1, y2, 0.3)); gg.lineTo(lerp(x1, x2, 0.3) + 22, lerp(y1, y2, 0.3));
      gg.moveTo(lerp(x1, x2, 0.75) - 22, lerp(y1, y2, 0.75)); gg.lineTo(lerp(x1, x2, 0.75) + 22, lerp(y1, y2, 0.75));
      line(gg, 10, '#7a1c28'); gg.stroke(); gg.restore();
    };
    const upper2 = (gg, x1, y1, x2, y2) => {
      upper(gg, x1, y1, x2, y2);
      gg.save(); gg.globalAlpha = 0.5; gg.beginPath(); gg.moveTo(lerp(x1, x2, 0.55) - 24, lerp(y1, y2, 0.55)); gg.lineTo(lerp(x1, x2, 0.55) + 24, lerp(y1, y2, 0.55));
      line(gg, 10, '#7a1c28'); gg.stroke(); gg.restore();
    };
    arm(g, -132, -590, -1, o.armL ?? 0.12, o.bendL ?? 0, 125, 120, upper2, lower, P_SKIN, o.handL);
    arm(g, 132, -590, 1, o.armR ?? 0.12, o.bendR ?? 0, 125, 120, upper2, lower, P_SKIN, o.handR);
    head(g, o, f, 'pria', t);
    g.restore();
    g.restore();
  }

  window.TokohJB = { wanita, pria, MOOD, mixFace, INK, warna: { W_SKIN, W_HAIR, W_DRESS, W_CREAM, P_SKIN, P_HAIR, P_PANTS } };
})();
