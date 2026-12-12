/* Latar ruangan seri "Jadi Berita" untuk kanvas 1080x1920 (koordinat piksel pada scale 1).
 *   RuangJB.tamu(g)   ruang tamu: dinding krem bergaris, jendela + gorden merah, bingkai foto, sofa biru, karpet bulat biru
 *   RuangJB.makan(g)  ruang makan/dapur: lemari dapur, jendela, meja makan bulat di tengah bawah
 *   RuangJB.kamar(g)  kamar malam: dinding biru tua, jendela bulan, kasur, lampu
 *   RuangJB.daun(g, x, y, s, rot)  daun hijau buram di depan (kedalaman), pakai di lapisan paling depan
 *   RuangJB.cache(fn, W, H, scale) menggambar latar sekali ke kanvas lain (cepat untuk setiap frame)
 * Lantai/karpet: kaki tokoh paling pas di y ±1290 (ruang tamu, ruang makan, kamar).
 * Garis latar lebih tipis dan lebih lembut daripada garis tokoh, supaya tokoh tetap menonjol.
 */
(function () {
  const TAU = Math.PI * 2;
  const EDGE = 'rgba(70, 50, 60, 0.55)';
  function st(g, w = 4, c = EDGE) { g.lineWidth = w; g.strokeStyle = c; g.lineJoin = 'round'; g.lineCap = 'round'; }
  function fs(g, fill, w = 4, c = EDGE) { g.fillStyle = fill; g.fill(); st(g, w, c); g.stroke(); }

  function stripes(g, x, y, w, h, a, b, step = 84) {
    g.fillStyle = a; g.fillRect(x, y, w, h);
    g.fillStyle = b; for (let i = x; i < x + w; i += step) g.fillRect(i, y, step / 2, h);
  }
  function frame(g, x, y, w, h, kind) {
    g.beginPath(); g.rect(x, y, w, h); fs(g, '#7b5236', 5);
    g.beginPath(); g.rect(x + 16, y + 16, w - 32, h - 32); fs(g, '#f8f4ea', 3);
    g.save(); g.beginPath(); g.rect(x + 16, y + 16, w - 32, h - 32); g.clip();
    if (kind === 'gunung') {
      g.beginPath(); g.arc(x + w * 0.72, y + h * 0.32, Math.min(w, h) * 0.1, 0, TAU); g.fillStyle = '#f2a93b'; g.fill();
      g.beginPath(); g.moveTo(x + w * 0.2, y + h - 16); g.lineTo(x + w * 0.5, y + h * 0.42); g.lineTo(x + w * 0.85, y + h - 16); g.fillStyle = '#3fc06a'; g.fill();
    } else {
      g.beginPath(); g.arc(x + w * 0.35, y + h * 0.35, Math.min(w, h) * 0.12, 0, TAU); g.fillStyle = '#f2a93b'; g.fill();
      g.beginPath(); g.moveTo(x + 16, y + h - 16); g.lineTo(x + w * 0.35, y + h * 0.5); g.lineTo(x + w * 0.6, y + h - 16); g.fillStyle = '#4aa3e8'; g.fill();
    }
    g.restore();
  }
  function windowDay(g, x, y, w, h, night) {
    g.beginPath(); g.rect(x - 14, y - 14, w + 28, h + 28); fs(g, '#fbfbf7', 4);
    const sky = g.createLinearGradient(0, y, 0, y + h);
    if (night) { sky.addColorStop(0, '#1d2350'); sky.addColorStop(1, '#3d4a86'); }
    else { sky.addColorStop(0, '#bfe3f6'); sky.addColorStop(1, '#e8f6fb'); }
    g.fillStyle = sky; g.fillRect(x, y, w, h);
    g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
    if (night) {
      g.beginPath(); g.arc(x + w * 0.65, y + h * 0.3, 52, 0, TAU); g.fillStyle = '#fff4c2'; g.fill();
      g.beginPath(); g.arc(x + w * 0.65 + 24, y + h * 0.3 - 14, 46, 0, TAU); g.fillStyle = '#2a3266'; g.fill();
      g.fillStyle = '#fff7d6';
      for (const [sx, sy] of [[0.15, 0.2], [0.3, 0.55], [0.85, 0.7], [0.5, 0.15], [0.2, 0.8], [0.9, 0.18]]) {
        g.beginPath(); g.arc(x + w * sx, y + h * sy, 5, 0, TAU); g.fill();
      }
    } else {
      g.filter = 'blur(6px)';
      g.fillStyle = '#ffffff';
      g.beginPath(); g.ellipse(x + w * 0.3, y + h * 0.22, 110, 34, 0, 0, TAU); g.fill();
      g.beginPath(); g.ellipse(x + w * 0.42, y + h * 0.18, 70, 40, 0, 0, TAU); g.fill();
      g.fillStyle = '#8fd07a'; g.fillRect(x, y + h * 0.78, w, h * 0.3);
      g.fillStyle = '#efe0c0'; g.fillRect(x + w * 0.32, y + h * 0.48, w * 0.36, h * 0.34);
      g.beginPath(); g.moveTo(x + w * 0.26, y + h * 0.5); g.lineTo(x + w * 0.5, y + h * 0.3); g.lineTo(x + w * 0.74, y + h * 0.5);
      g.fillStyle = '#d4644e'; g.fill();
      g.filter = 'none';
    }
    g.restore();
    g.fillStyle = '#fbfbf7'; g.fillRect(x + w / 2 - 8, y, 16, h); g.fillRect(x, y + h * 0.55, w, 14);
  }
  function curtain(g, x, y, w, h) {
    g.beginPath(); g.rect(x, y, w, h); fs(g, '#d9674f', 4);
    g.fillStyle = 'rgba(140, 40, 30, 0.35)';
    for (let i = x + 14; i < x + w - 6; i += 30) g.fillRect(i, y, 8, h);
  }
  function sunRays(g, W, H) {
    g.save(); g.globalAlpha = 0.09; g.fillStyle = '#ffffff';
    for (const [a, b] of [[640, 760], [820, 900], [980, 1040]]) {
      g.beginPath(); g.moveTo(a, 0); g.lineTo(b, 0); g.lineTo(b - 620, H * 0.8); g.lineTo(a - 720, H * 0.8); g.closePath(); g.fill();
    }
    g.restore();
  }
  function rug(g, cx, cy, rx, ry, col = '#6e9bcb') {
    g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, TAU); fs(g, col, 5);
    g.beginPath(); g.ellipse(cx, cy, rx - 40, ry - 26, 0, 0, TAU); st(g, 6, 'rgba(255,255,255,0.55)'); g.stroke();
  }
  function floorWood(g, y, W, H, a = '#c98d5c', b = '#bb7f50') {
    g.fillStyle = a; g.fillRect(0, y, W, H - y);
    g.strokeStyle = b; g.lineWidth = 4;
    for (let yy = y + 40; yy < H; yy += 70) { g.beginPath(); g.moveTo(0, yy); g.lineTo(W, yy); g.stroke(); }
  }
  function plantPot(g, x, y, s = 1) {
    g.save(); g.translate(x, y); g.scale(s, s);
    g.fillStyle = '#4fae5b';
    for (let i = -3; i <= 3; i++) {
      g.save(); g.rotate(i * 0.3); g.beginPath(); g.ellipse(0, -95, 22, 90, 0, 0, TAU); fs(g, i % 2 ? '#48a457' : '#5cbf68', 3); g.restore();
    }
    g.beginPath(); g.moveTo(-60, -20); g.lineTo(60, -20); g.lineTo(46, 70); g.lineTo(-46, 70); g.closePath(); fs(g, '#d2734d', 4);
    g.restore();
  }

  function tamu(g, W = 1080, H = 1920) {
    stripes(g, 0, 0, W, 1140, '#f5e6c8', '#efdcb8');
    sunRays(g, W, H);
    windowDay(g, 520, 0, 460, 560);
    curtain(g, 440, 0, 90, 640); curtain(g, 980, 0, 100, 640);
    frame(g, -30, 30, 270, 250, 'gunung');
    frame(g, 0, 330, 180, 240, 'biru');
    // sofa
    g.beginPath(); g.roundRect(-40, 790, 1160, 260, 46); fs(g, '#7092cc', 5);
    g.beginPath(); g.roundRect(-40, 960, 1160, 190, 30); fs(g, '#6385c0', 5);
    g.beginPath(); g.roundRect(10, 830, 500, 150, 30); fs(g, '#87a5da', 4);
    g.beginPath(); g.roundRect(570, 830, 500, 150, 30); fs(g, '#87a5da', 4);
    g.save(); g.translate(40, 900); g.rotate(-0.15); g.beginPath(); g.roundRect(-60, -70, 150, 140, 26); fs(g, '#f4cd4c', 4); g.restore();
    g.save(); g.translate(1040, 900); g.rotate(0.15); g.beginPath(); g.roundRect(-90, -70, 150, 140, 26); fs(g, '#ee8686', 4); g.restore();
    floorWood(g, 1140, W, H);
    rug(g, W / 2, 1420, 640, 280);
  }

  function makan(g, W = 1080, H = 1920) {
    // dinding dapur hijau-krem dengan ubin
    stripes(g, 0, 0, W, 1150, '#f4ead2', '#eee0c2', 96);
    sunRays(g, W, H);
    // lemari atas
    g.beginPath(); g.rect(-10, 40, 420, 230); fs(g, '#d9a06c', 5);
    g.beginPath(); g.rect(10, 60, 180, 190); fs(g, '#e4b07d', 3); g.beginPath(); g.rect(220, 60, 170, 190); fs(g, '#e4b07d', 3);
    for (const hx of [170, 240]) { g.beginPath(); g.arc(hx, 230, 8, 0, TAU); g.fillStyle = '#7b5236'; g.fill(); }
    // rak + toples
    g.beginPath(); g.rect(-10, 470, 400, 22); fs(g, '#b97f4f', 4);
    const jars = [['#f2a93b', 60], ['#e2584b', 150], ['#5cbf68', 240], ['#4aa3e8', 320]];
    for (const [c, x] of jars) { g.beginPath(); g.roundRect(x - 34, 380, 68, 90, 12); fs(g, c, 4); g.beginPath(); g.rect(x - 38, 372, 76, 18); fs(g, '#fbfbf7', 3); }
    // ubin dapur
    g.save(); g.globalAlpha = 0.35; st(g, 3, '#cdb994');
    for (let y = 560; y < 1150; y += 70) { g.beginPath(); g.moveTo(0, y); g.lineTo(430, y); g.stroke(); }
    for (let x = 0; x < 430; x += 70) { g.beginPath(); g.moveTo(x, 560); g.lineTo(x, 1150); g.stroke(); }
    g.restore();
    // kompor dan meja dapur
    g.beginPath(); g.rect(-10, 860, 440, 290); fs(g, '#e9e4dc', 5);
    g.beginPath(); g.rect(-10, 840, 450, 40); fs(g, '#b9b3aa', 4);
    g.beginPath(); g.roundRect(140, 770, 150, 80, 14); fs(g, '#5c5f6e', 4);
    windowDay(g, 560, 60, 400, 460);
    curtain(g, 490, 40, 80, 560); curtain(g, 960, 40, 120, 560);
    frame(g, 610, 650, 200, 170, 'gunung');
    floorWood(g, 1150, W, H, '#d9b38a', '#c99f74');
    rug(g, W / 2, 1430, 620, 260, '#86bfa0');
  }

  function kamar(g, W = 1080, H = 1920) {
    stripes(g, 0, 0, W, 1140, '#3a4577', '#35406f', 90);
    windowDay(g, 90, 80, 420, 480, true);
    curtain(g, 20, 60, 80, 580); curtain(g, 500, 60, 80, 580);
    // lampu meja (cahaya hangat)
    const glow = g.createRadialGradient(900, 760, 10, 900, 760, 380);
    glow.addColorStop(0, 'rgba(255, 214, 140, 0.45)'); glow.addColorStop(1, 'rgba(255, 214, 140, 0)');
    g.fillStyle = glow; g.fillRect(400, 300, 680, 900);
    g.beginPath(); g.rect(800, 900, 220, 240); fs(g, '#8a5d3c', 4);
    g.beginPath(); g.moveTo(860, 900); g.lineTo(940, 900); g.lineTo(920, 820); g.lineTo(880, 820); g.closePath(); fs(g, '#6b4a30', 4);
    g.beginPath(); g.moveTo(830, 820); g.lineTo(970, 820); g.lineTo(940, 700); g.lineTo(860, 700); g.closePath(); fs(g, '#ffe1a0', 4);
    // kasur
    g.beginPath(); g.roundRect(-40, 860, 760, 120, 30); fs(g, '#6b4a30', 5);
    g.beginPath(); g.roundRect(-40, 960, 800, 180, 20); fs(g, '#9fb4e0', 5);
    g.beginPath(); g.roundRect(30, 900, 260, 90, 40); fs(g, '#eef2fb', 4);
    g.beginPath(); g.roundRect(320, 900, 260, 90, 40); fs(g, '#eef2fb', 4);
    floorWood(g, 1140, W, H, '#7a5a48', '#6b4e3e');
    rug(g, W / 2, 1420, 620, 270, '#4f6aa8');
  }

  function daun(g, x, y, s = 1, rot = 0, col = '#2f8a4a') {
    g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s);
    g.filter = 'blur(14px)';
    g.fillStyle = col;
    for (let i = -2; i <= 2; i++) {
      g.save(); g.rotate(i * 0.38); g.beginPath(); g.ellipse(0, -150, 46, 160, 0, 0, TAU); g.fill(); g.restore();
    }
    g.filter = 'none'; g.restore();
  }

  function cache(fn, W, H, scale) {
    const c = document.createElement('canvas'); c.width = Math.round(W * scale); c.height = Math.round(H * scale);
    const g = c.getContext('2d'); g.scale(scale, scale); fn(g, W, H); return c;
  }

  window.RuangJB = { tamu, makan, kamar, daun, cache, plantPot, frame, windowDay, curtain, rug };
})();
