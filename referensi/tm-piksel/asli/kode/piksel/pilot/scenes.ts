/**
 * Tiga adegan uji. Setiap adegan menggambar ke buffer piksel 180x320 dari nomor frame global.
 * Kamera = geseran bilangan bulat per lapisan (parallax), tidak pernah zoom (zoom = sprite buram).
 * "Mendekat" dibuat dengan menggambar ulang tokoh pada s yang lebih besar.
 */
import { Easing, interpolate, random } from "remotion";
import { lerp, ramp } from "../../../core/ease";
import { cloud, glass, kettle, kettleGripAtRest, kettleTipFromGrip, sachets, shock, sky, stars, steam, sun, bang } from "./props";
import { C, SHADE } from "./palette";
import { bay, part, type Pix, type Pt } from "../kit/pix";
import { sariArms, sariHands, sariHead, sariSide, sariTorso, faceCenter, type SariFront } from "./sari";
import { catHeadPos, drawCat, heart, type Cat } from "./cat";
import { text, measure } from "../kit/font";

/** Tingkat cahaya global: 0 malam -> 0.5 fajar -> 1 pagi. */
export const lightAt = (f: number): number =>
  interpolate(f, [0, 60, 118, 224, 330], [0.0, 0.18, 0.42, 0.7, 0.92], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

/** Animasi sprite 8-12 fps: frame dibulatkan. */
const anim = (f: number, every = 3) => Math.floor(f / every) * every;
const R = Math.round;

// =============================================================================================
// BEAT 1 — BUKA (lebar). Bu Sari datang, mendorong pintu lipat warung sampai terbuka.

const STALL = { x0: 28, x1: 152, open0: 33, open1: 147, top: 124, floor: 197 };
const GROUND = 207;

export const drawBuka = (d: Pix, frame: number): void => {
  const f = frame;
  const L = lightAt(f);
  const cam = R(lerp(-5, 7, ramp(f, 0, 112)));
  const at = (k: number) => -R(cam * k);

  // --- langit
  sky(d, 0, 0, d.w, 215, 0, 168);
  stars(d, f, Math.max(0, (L - 0.05) / 0.3), at(0.05), 0, 0, 180, 120);
  const sy = lerp(158, 92, ramp(f, 0, 118, Easing.inOut(Easing.sin)));
  sun(d, 22 + at(0.15), R(sy), 8);
  cloud(d, 104 + at(0.12) + R(f / 30), 58, 46);
  cloud(d, -6 + at(0.12) + R(f / 40), 86, 34);
  cloud(d, 128 + at(0.12) + R(f / 36), 104, 28);

  // --- bukit jauh + kubah masjid
  const fx = at(0.25);
  for (let x = 0; x < d.w; x++) {
    const wx = x - fx;
    const h2 = 146 + Math.sin(wx * 0.045) * 6 + Math.sin(wx * 0.11 + 1) * 3;
    for (let y = R(h2); y < 215; y++) d.set(x, y, C.HILL2);
  }
  // masjid kecil di kejauhan (subuh)
  const mx = 150 + fx;
  part(d, (m) => {
    m.ell(mx, 146, 9, 8, 1);
    m.rect(mx - 11, 146, 22, 20, 1);
    m.rect(mx + 14, 118, 4, 48, 1);
    m.poly([[mx + 13, 119], [mx + 19, 119], [mx + 16, 112]], 1);
  }, C.HILL, C.HILL, { out: null });
  d.set(mx, 137, C.LAMP);
  d.set(mx + 16, 110, C.LAMP);
  for (const wx of [-6, -1, 4]) d.rect(mx + wx, 154, 2, 4, L < 0.6 ? C.WIN : C.HILL2);
  for (let x = 0; x < d.w; x++) {
    const wx = x - fx;
    const h = 160 + Math.sin(wx * 0.06 + 2) * 5 + Math.sin(wx * 0.17) * 2;
    for (let y = R(h); y < 215; y++) d.set(x, y, C.HILL);
  }

  // --- lapisan tengah: pohon kelapa, rumah tetangga, tiang listrik
  const mxo = at(0.55);
  coconut(d, 14 + mxo, 196, 58, -0.25, f);
  coconut(d, 168 + mxo, 194, 70, 0.3, f);
  house(d, -24 + mxo, 162, 48, 44, L);
  house(d, 158 + mxo, 158, 44, 48, L);
  const px = 6 + mxo;
  d.rect(px, 82, 3, 120, C.WD0);
  d.rect(px - 7, 88, 17, 2, C.WD0);
  for (const [wy, sag] of [[88, 12], [92, 14]] as const) {
    let prev: Pt = [px - 6, wy];
    for (let i = 1; i <= 12; i++) {
      const t = i / 12;
      const p: Pt = [px - 6 + t * 200, wy + Math.sin(t * Math.PI) * sag];
      d.seg(prev[0], prev[1], p[0], p[1], 1, C.OUT);
      prev = p;
    }
  }

  // --- jalan
  for (let y = 198; y < d.h; y++)
    for (let x = 0; x < d.w; x++) {
      let c = C.GR1;
      if (y < 201) c = C.GR0;
      else if (y > 285 && bay(x, y) < (y - 285) / 50) c = C.GR0;
      d.b[y * d.w + x] = c;
    }
  for (let i = 0; i < 70; i++) {
    const x = R(random(`kr${i}`) * 220 - 20) - cam;
    const y = R(204 + random(`ky${i}`) * 112);
    d.set(x, y, random(`kc${i}`) > 0.5 ? C.GR2 : C.GR0);
  }

  // --- genangan air memantulkan langit fajar
  const pcx = 112 - cam;
  for (let y = 262; y <= 286; y++)
    for (let x = pcx - 40; x <= pcx + 40; x++) {
      const u = (x + 0.5 - pcx) / 36 + Math.sin(y * 1.7) * 0.04;
      const v = (y + 0.5 - 274) / 7;
      if (u * u + v * v > 1) continue;
      const edge = u * u + v * v > 0.78;
      const t = (y - 262) / 24;
      let c = bay(x, y) < t ? C.SKY3 : C.SKY2;
      if (edge) c = C.GR0;
      d.set(x, y, c);
    }
  const rip = anim(f, 5) % 30;
  d.seg(pcx - 10 - rip * 0.3, 272 + (rip % 3), pcx - 2 - rip * 0.2, 272 + (rip % 3), 1, C.STAR);
  d.seg(pcx + 8, 279, pcx + 18, 279, 1, C.SKY3);

  // --- warung
  const sx = -cam;
  stall(d, sx, f, L);

  // --- Bu Sari
  sariWide(d, f, sx);

  // --- latar depan: rumput
  const fg = at(1.35);
  tuft(d, 4 + fg, 318, f);
  tuft(d, 22 + fg, 316, f + 7);
  tuft(d, 168 + fg, 317, f + 3);
  tuft(d, 150 + fg, 319, f + 11);
  bicycle(d, 18 + fg, 304);

  // cahaya matahari pertama di jalan (dither hangat dari kiri)
  const sunUp = ramp(f, 30, 118);
  d.light((x, y) => (y > 201 && y < 250 ? sunUp * 0.5 * Math.max(0, 1 - (x + (y - 200) * 0.6) / 150) : 0));
};

/** Posisi tepi depan pintu lipat (yang didorong). */
const shutterEdge = (f: number): number => {
  const p = ramp(f, 48, 96, Easing.inOut(Easing.sin));
  return lerp(STALL.open0, STALL.open1 - 24, p);
};

const stall = (d: Pix, ox: number, f: number, L: number): void => {
  const S = STALL;
  const edge = R(shutterEdge(f) + ox);
  const openK = ramp(f, 48, 96);
  // ruang dalam (gelap), terlihat di belakang pintu
  d.rect(S.open0 + ox, S.top, S.open1 - S.open0, S.floor - S.top, C.WD0);
  for (let x = S.open0 + 5; x < S.open1; x += 9) d.rect(x + ox, S.top, 1, S.floor - S.top, C.OUT);
  // rak + toples di dalam
  d.rect(S.open0 + 4 + ox, 150, 60, 2, C.WD2);
  for (let i = 0; i < 5; i++) {
    const jx = S.open0 + 7 + i * 11 + ox;
    d.rect(jx, 142, 7, 8, C.OUT);
    d.rect(jx + 1, 143, 5, 6, i % 2 ? C.LAMP : C.AP0);
    d.set(jx + 1, 143, C.GLS);
  }
  sachets(d, S.open0 + 74 + ox, 136, 3, f, 1);
  sachets(d, S.open0 + 84 + ox, 136, 4, f, 2);
  sachets(d, S.open0 + 94 + ox, 136, 3, f, 0);
  // meja dalam
  d.rect(S.open0 + ox, 176, S.open1 - S.open0, 3, C.WD3);
  d.rect(S.open0 + ox, 179, S.open1 - S.open0, 18, C.WD1);
  for (let x = S.open0 + 2; x < S.open1; x += 14) d.rect(x + ox, 180, 1, 17, C.WD0);
  kettle(d, kettleGripAtRest(S.open0 + 20 + ox, 175, 0.55), 0, 0.55);
  for (let i = 0; i < 4; i++) glass(d, S.open0 + 36 + i * 7 + ox, 175, 4, 6, 0);
  // lampu gantung
  const lx = 92 + ox;
  d.seg(lx, S.top, lx, 139, 1, C.OUT);
  d.ell(lx, 141, 2.2, 2.2, C.LAMP);
  d.set(lx - 1, 140, C.EYEW);
  const lampK = Math.max(0, 0.75 - L);
  d.light((x, y) => {
    if (x < S.open0 + ox || x >= S.open1 + ox || y < S.top || y >= S.floor) return 0;
    const r = Math.hypot(x - lx, (y - 143) * 1.2);
    return r < 34 ? lampK * (1 - r / 34) * 1.6 : 0;
  });
  // cahaya pagi pertama masuk lewat pintu yang terbuka: balok miring dari kiri
  const beam = openK * (0.35 + L * 0.7);
  const beamTest = (k: number) => (x: number, y: number) => {
    if (x < S.open0 + ox || x >= edge || y < S.top || y >= S.floor) return 0;
    const u = x - ox - S.open0 - (y - S.top) * 0.55;
    return u > -10 && u < 50 ? k * (u < 0 ? 1 + u / 10 : u > 40 ? (50 - u) / 10 : 1) : 0;
  };
  d.light(beamTest(beam));
  d.light(beamTest(beam * 0.55));

  // pintu lipat: 4 daun, melipat ke kanan seperti akordeon
  const right = S.open1 + ox;
  const n = 4;
  const pw = (right - edge) / n;
  const fold = openK;
  for (let i = 0; i < n; i++) {
    const a = edge + i * pw;
    const b = edge + (i + 1) * pw;
    const facing = i % 2 === 0;
    const lift = fold * 3;
    const ta = S.top + (facing ? 0 : lift);
    const tb = S.top + (facing ? lift : 0);
    const ba = S.floor - (facing ? 0 : lift);
    const bb = S.floor - (facing ? lift : 0);
    part(
      d,
      (m) => m.poly([[a, ta], [b, tb], [b, bb], [a, ba]], 1),
      facing ? C.WD2 : C.WD1,
      facing ? C.WD1 : C.WD0,
      { dx: 2, dy: 0 },
    );
    // papan
    const planks = Math.max(1, R((b - a) / 6));
    for (let k = 1; k < planks; k++) {
      const x = a + (k * (b - a)) / planks;
      d.seg(x, lerp(ta, tb, k / planks) + 1, x, lerp(ba, bb, k / planks) - 1, 1, facing ? C.WD1 : C.WD0);
    }
    // palang tengah
    d.seg(a + 1, lerp(ta, tb, 0) + 32, b - 1, lerp(tb, ta, 0) + 32 + (facing ? lift * 0.4 : -lift * 0.4), 1, C.WD0);
  }
  // pegangan besi di daun pertama
  d.rect(edge + 2, 158, 2, 6, C.RF1);
  d.set(edge + 2, 158, C.EYEW);

  // tiang, atap seng, papan nama, lantai
  for (const px of [S.x0, S.x1 - 5]) part(d, (m) => m.rect(px + ox, S.top - 2, 5, S.floor - S.top + 4, 1), C.WD2, C.WD1, { dx: 2, dy: 0 });
  part(
    d,
    (m) => m.poly([[S.x0 - 2 + ox, 106], [S.x1 + 2 + ox, 106], [S.x1 + 9 + ox, 121], [S.x0 - 9 + ox, 121]], 1),
    C.RF1,
    C.RF0,
    { dx: 0, dy: 2 },
  );
  for (let x = S.x0 - 8; x < S.x1 + 9; x += 4) {
    const t = (x - (S.x0 - 8)) / (S.x1 - S.x0 + 17);
    d.seg(x + ox + 2, 121, lerp(S.x0 - 2, S.x1 + 2, t) + ox + 1, 107, 1, C.RF0);
  }
  d.rect(S.x0 - 9 + ox, 121, S.x1 - S.x0 + 18, 3, C.WD1);
  d.rect(S.x0 - 9 + ox, 124, S.x1 - S.x0 + 18, 1, C.OUT);
  // papan nama
  const sign = "WARUNG KOPI";
  const sw = measure(sign) + 10;
  const sL = R(90 - sw / 2) + ox;
  d.rect(sL + 6, 103, 2, 4, C.WD0);
  d.rect(sL + sw - 8, 103, 2, 4, C.WD0);
  part(d, (m) => m.rect(sL, 90, sw, 13, 1), C.AP1, C.AP0, { dx: 0, dy: 1 });
  text(d, sign, sL + 5, 93, C.RED);
  // lantai panggung
  part(d, (m) => m.rect(S.x0 - 4 + ox, S.floor, S.x1 - S.x0 + 8, 6, 1), C.WD2, C.WD0, { dx: 0, dy: 2 });
  for (let x = S.x0; x < S.x1; x += 16) d.set(x + ox, S.floor + 2, C.WD0);
};

const sariWide = (d: Pix, f: number, ox: number): void => {
  const s = 1.45;
  const edge = shutterEdge(f) + ox;
  // bayangan kaki
  const shadow = (x: number) =>
    d.shade((xx, yy) => (Math.hypot((xx + 0.5 - x) / 9, (yy + 0.5 - GROUND) / 2.2) < 1 ? 0.7 : 0));
  if (f < 100) {
    const af = anim(f, 4);
    let x: number;
    let step: number;
    let lean = 0;
    let hands: { handF?: Pt; handB?: Pt } = {};
    if (af < 40) {
      // berjalan masuk dari kiri
      x = lerp(-2, 20, af / 40) + ox;
      step = Math.floor(af / 4) % 4;
    } else {
      // tangan ke daun pintu, condong, mendorong sambil melangkah
      const reach = ramp(f, 38, 48);
      lean = reach * 0.85 * (1 - ramp(f, 94, 100));
      x = Math.max(20 + ox, edge - 11);
      const moving = f > 48 && f < 96;
      step = moving ? Math.floor(af / 5) % 4 : 0;
      const hy = GROUND - 25 * s;
      if (f < 96) {
        hands = {
          handF: [lerp(x + 3, edge + 0.5, reach), lerp(GROUND - 19 * s, hy, reach)],
          handB: [lerp(x + 1, edge - 0.5, reach), lerp(GROUND - 19.5 * s, hy - 7, reach)],
        };
      }
    }
    shadow(x + 1);
    sariSide(d, { x: R(x), y: GROUND, s, step, lean, ...hands });
    return;
  }
  // berbalik menghadap kamera, puas, tangan bertaut di celemek; cahaya pagi mengenai wajahnya
  const x = R(shutterEdge(96) + ox - 10);
  shadow(x);
  const breath = Math.floor(f / 8) % 2 === 0 ? 0 : -0.3;
  const p: SariFront = {
    x,
    y: GROUND,
    s,
    dy: breath,
    eyes: f > 106 ? "happy" : "open",
    mouth: "smile",
    handL: [x - 2, GROUND - 17 * s],
    handR: [x + 2, GROUND - 17 * s],
  };
  sariTorso(d, p);
  sariArms(d, p);
  sariHead(d, p);
  sariHands(d, p);
};

const coconut = (d: Pix, x: number, base: number, h: number, bend: number, f: number): void => {
  const pts: Pt[] = [];
  for (let i = 0; i <= 8; i++) {
    const t = i / 8;
    pts.push([x + Math.sin(t * 1.4) * bend * h * 0.5, base - t * h]);
  }
  d.line(pts, 3, C.LEAF);
  const top = pts[pts.length - 1];
  const sway = Math.sin(Math.floor(f / 5) * 0.4) * 1.2;
  for (const a of [-2.8, -2.2, -1.6, -1.0, -0.4, 0.2]) {
    const len = 16;
    const mid: Pt = [top[0] + Math.cos(a) * len * 0.55, top[1] + Math.sin(a) * len * 0.45 - 3];
    const end: Pt = [top[0] + Math.cos(a) * len + sway, top[1] + Math.sin(a) * len * 0.3 + 7];
    d.line([top, mid, end], 2, C.LEAF);
    for (let k = 0; k < 4; k++) {
      const t = 0.35 + k * 0.18;
      const q: Pt = [lerp(mid[0], end[0], t), lerp(mid[1], end[1], t)];
      d.seg(q[0], q[1], q[0] + Math.cos(a) * 1.5, q[1] + 3, 1, C.LEAF);
    }
  }
};

const house = (d: Pix, x: number, y: number, w: number, h: number, L: number): void => {
  d.poly([[x - 4, y], [x + w / 2, y - 16], [x + w + 4, y]], C.HOUSE);
  d.rect(x, y, w, h, C.HOUSE);
  d.rect(x + w / 2, y, w / 2, h, C.HOUSEL);
  for (let i = 0; i < 2; i++) {
    const wx = R(x + 7 + i * (w / 2));
    d.rect(wx, y + 12, 9, 9, C.OUT);
    d.rect(wx + 1, y + 13, 7, 7, L < 0.62 ? C.WIN : C.HOUSE);
    d.rect(wx + 4, y + 13, 1, 7, C.OUT);
  }
};

/** Sepeda ontel Bu Sari terparkir di latar depan (sengaja terpotong bingkai). */
const bicycle = (d: Pix, x: number, y: number): void => {
  const wheel = (cx: number) => {
    for (let a = 0; a < 6; a++) d.seg(cx, y, cx + Math.cos(a * 0.52) * 11, y + Math.sin(a * 0.52) * 11, 1, C.RF0);
    for (let a = 0; a < 6; a++) d.seg(cx, y, cx - Math.cos(a * 0.52) * 11, y - Math.sin(a * 0.52) * 11, 1, C.RF0);
    for (let yy = -14; yy <= 14; yy++)
      for (let xx = -14; xx <= 14; xx++) {
        const r = Math.hypot(xx + 0.5, yy + 0.5);
        if (r > 10.5 && r < 13.5) d.set(cx + xx, y + yy, r > 12.4 ? C.OUT : C.HILL);
      }
    d.ell(cx + 0.5, y + 0.5, 1.6, 1.6, C.RF1);
  };
  wheel(x);
  wheel(x + 40);
  const seat: Pt = [x + 14, y - 16];
  const head: Pt = [x + 34, y - 18];
  const crank: Pt = [x + 18, y];
  for (const [a, b] of [[[x, y], seat], [seat, crank], [crank, [x + 40, y]], [crank, head], [seat, head], [head, [x + 40, y]]] as [Pt, Pt][]) {
    d.seg(a[0], a[1], b[0], b[1], 2.6, C.OUT);
    d.seg(a[0], a[1], b[0], b[1], 1, C.RED);
  }
  d.rect(seat[0] - 4, seat[1] - 3, 8, 3, C.OUT);
  d.rect(seat[0] - 3, seat[1] - 2, 6, 1, C.WD2);
  d.seg(head[0], head[1], head[0] + 4, head[1] - 5, 2, C.OUT);
  d.seg(head[0] + 1, head[1] - 6, head[0] + 8, head[1] - 6, 2, C.OUT);
  // keranjang rotan di depan
  part(d, (m) => m.poly([[head[0] + 3, head[1] - 4], [head[0] + 15, head[1] - 4], [head[0] + 13, head[1] + 4], [head[0] + 5, head[1] + 4]], 1), C.WD3, C.WD2, { dx: 0, dy: 1 });
  for (let k = 0; k < 4; k++) d.seg(head[0] + 5 + k * 3, head[1] - 3, head[0] + 5 + k * 2.5, head[1] + 3, 1, C.WD1);
};

const tuft = (d: Pix, x: number, y: number, f: number): void => {
  const sway = Math.floor(f / 6) % 2;
  for (const [dx, h] of [[0, 9], [3, 13], [6, 8], [-3, 7]] as const) {
    d.seg(x + dx, y, x + dx + (dx > 0 ? 2 : -2) + sway, y - h, 2, C.LEAF);
    d.set(x + dx + (dx > 0 ? 2 : -2) + sway, y - h, C.LEAF2);
  }
};

// =============================================================================================
// Ruang dalam warung, dipakai beat 2 dan 3. ox/oy = geser kamera, k = skala dekor.

const interior = (d: Pix, f: number, ox: number, oy: number, L: number, counterY: number): void => {
  // dinding papan
  for (let y = 0; y < counterY; y++)
    for (let x = 0; x < d.w; x++) {
      const wx = x - ox;
      const seam = ((wx % 13) + 13) % 13 === 0;
      d.b[y * d.w + x] = seam ? C.WD0 : C.WD1;
    }
  for (let i = 0; i < 30; i++) {
    const gx = R(random(`gr${i}`) * 260 - 40) + ox;
    const gy = R(random(`gy${i}`) * counterY);
    d.seg(gx, gy, gx, gy + 3 + R(random(`gl${i}`) * 5), 1, C.WD2);
  }
  // balok atap
  d.rect(0, 24 + oy, d.w, 9, C.WD0);
  d.rect(0, 24 + oy, d.w, 2, C.WD2);
  // jendela dengan langit fajar
  const wx0 = 10 + ox;
  const wy0 = 50 + oy;
  sky(d, wx0, wy0, wx0 + 48, wy0 + 56, wy0 - 30, wy0 + 60);
  sun(d, wx0 + 14, R(wy0 + 52 - L * 30), 6);
  for (let x = wx0; x < wx0 + 48; x++) {
    const h = wy0 + 46 + Math.sin(x * 0.2) * 2;
    for (let y = R(h); y < wy0 + 56; y++) d.set(x, y, C.HILL);
  }
  coconut(d, wx0 + 36, wy0 + 60, 44, -0.2, f);
  d.rect(wx0 - 4, wy0 - 4, 56, 4, C.WD2);
  d.rect(wx0 - 4, wy0 + 56, 56, 5, C.WD2);
  d.rect(wx0 - 4, wy0, 4, 56, C.WD2);
  d.rect(wx0 + 48, wy0, 4, 56, C.WD1);
  d.rect(wx0 + 22, wy0, 3, 56, C.WD2);
  d.rect(wx0, wy0 + 26, 48, 3, C.WD2);
  d.rect(wx0 - 4, wy0 + 60, 56, 1, C.OUT);
  // renceng sachet
  sachets(d, 66 + ox, 38 + oy, 7, f, 0);
  sachets(d, 74 + ox, 38 + oy, 6, f, 2);
  sachets(d, 158 + ox, 38 + oy, 7, f, 1);
  // kalender
  const kx = 118 + ox;
  const ky = 48 + oy;
  part(d, (m) => m.rect(kx, ky, 26, 32, 1), C.AP1, C.AP0, { dx: 0, dy: 1 });
  d.rect(kx, ky, 26, 7, C.RED);
  for (let r = 0; r < 4; r++) for (let c = 0; c < 5; c++) d.set(kx + 3 + c * 5, ky + 11 + r * 5, c === 0 ? C.RED : C.OUT);
  // rak + toples kerupuk
  const shy = 122 + oy;
  for (const x of [118, 166]) d.rect(x + ox, shy + 2, 2, 6, C.WD0);
  part(d, (m) => m.rect(110 + ox, shy - 2, 74, 4, 1), C.WD3, C.WD1, { dx: 0, dy: 1 });
  for (let i = 0; i < 4; i++) {
    const jx = 116 + i * 16 + ox;
    const jh = 14 + (i % 2) * 3;
    part(d, (m) => m.rect(jx, shy - 2 - jh, 12, jh, 1), C.GLS, C.GLS, { out: C.OUT });
    d.rect(jx + 1, shy - jh + 2, 10, jh - 5, i === 1 ? C.RED : C.AP1);
    for (let k = 0; k < 6; k++) d.set(jx + 2 + ((k * 3 + i) % 9), shy - jh + 3 + ((k * 5) % (jh - 6)), i === 1 ? C.LAMP : C.LAMP);
    d.rect(jx - 1, shy - 4 - jh, 14, 3, i === 1 ? C.TK1 : C.RED);
    d.set(jx + 1, shy - jh, C.EYEW);
  }
  // bohlam
  const bx = 96 + ox;
  d.seg(bx, 33 + oy, bx, 46 + oy, 1, C.OUT);
  d.rect(bx - 2, 46 + oy, 5, 2, C.RF1);
  d.ell(bx + 0.5, 51 + oy, 3.2, 3.6, C.LAMP);
  d.set(bx - 1, 49 + oy, C.EYEW);
  const lampK = Math.max(0, 0.95 - L);
  d.light((x, y) => {
    if (y >= counterY) return 0;
    const r = Math.hypot(x - bx, (y - 52 - oy) * 1.1);
    return r < 52 ? lampK * (1 - r / 52) * 1.4 : 0;
  });
};

/** Meja depan (konter): permukaan atas lalu muka papan sampai bawah layar. */
const counter = (d: Pix, ox: number, top: number): void => {
  const T = top;
  for (let y = T; y < d.h; y++)
    for (let x = 0; x < d.w; x++) {
      let c: number;
      if (y < T + 2) c = C.WD3;
      else if (y < T + 8) c = bay(x, y) < 0.35 ? C.WD3 : C.WD2;
      else if (y === T + 8) c = C.OUT;
      else {
        // papan atas, lalu anyaman bambu (gedek) di bawahnya
        const yy = y - T - 9;
        if (yy < 14) c = yy === 13 ? C.WD0 : C.WD1;
        else if (yy === 14 || yy === 15) c = C.WD2;
        else {
          const wx = x - ox;
          const a = (((wx + yy) >> 2) & 1) ^ (((wx - yy + 400) >> 2) & 1);
          const edge = ((wx + yy) & 3) === 0 || ((wx - yy + 400) & 3) === 0;
          c = edge ? C.WD0 : a ? C.WD2 : C.WD1;
        }
        if (bay(x, y) < (y - T - 40) / 140) c = SHADE[c];
      }
      d.b[y * d.w + x] = c;
    }
  for (let i = 0; i < 16; i++) {
    const x = R(random(`ct${i}`) * 220) - 20 + ox;
    const y = T + 11 + R(random(`cy${i}`) * 90);
    d.seg(x, y, x + 6 + R(random(`cl${i}`) * 8), y, 1, C.WD2);
  }
  d.rect(0, T - 1, d.w, 1, C.OUT);
};

/** Berkas cahaya pagi dari jendela kiri, miring ke kanan bawah. */
const windowBeam = (d: Pix, ox: number, oy: number, k: number, maxY: number): void => {
  d.light((x, y) => {
    if (y > maxY || y < 54 + oy) return 0;
    const u = x - ox - 12 - (y - 54 - oy) * 0.75;
    return u > 0 && u < 44 ? k * (u < 6 ? u / 6 : u > 38 ? (44 - u) / 6 : 1) : 0;
  });
};

// =============================================================================================
// BEAT 2 — TUANG (sedang)

const B2 = { x: 98, ground: 262, s: 3.0, top: 204, glassX: 80, glassH: 17, glassW: 12, kk: 1.3, pour: 0.66 };

export const drawTuang = (d: Pix, frame: number): void => {
  const f = frame;
  const L = lightAt(f);
  const cy = R(lerp(2, -2, ramp(f, 106, 224)));
  const back = R(cy * 0.6);
  interior(d, f, -2, back, L, B2.top + cy);
  windowBeam(d, -2, back, 0.25 + L * 0.35, B2.top + cy);

  // koreografi tuang: angkat -> miringkan -> tuang -> tegakkan -> turunkan
  const lift = ramp(f, 110, 128);
  const tilt = ramp(f, 128, 140, Easing.out(Easing.quad)) * (1 - ramp(f, 192, 204));
  const lower = ramp(f, 204, 220);
  const ang = B2.pour * tilt;
  const gb = B2.top + 3;
  const tipTarget: Pt = [B2.glassX - 4, gb - B2.glassH - 13];
  const rel = kettleTipFromGrip(B2.pour, B2.kk);
  const pourGrip: Pt = [tipTarget[0] - rel[0], tipTarget[1] - rel[1]];
  const restGrip = kettleGripAtRest(62, gb, B2.kk);
  const liftGrip: Pt = [lerp(restGrip[0], pourGrip[0] - 3, lift), lerp(restGrip[1], pourGrip[1] + 3, lift)];
  const tiltGrip: Pt = [lerp(liftGrip[0], pourGrip[0], tilt), lerp(liftGrip[1], pourGrip[1], tilt)];
  const grip: Pt = [lerp(tiltGrip[0], restGrip[0], lower), lerp(tiltGrip[1], restGrip[1], lower)];
  const level = ramp(f, 142, 196);

  const breathe = Math.floor(f / 10) % 2 === 0 ? 0 : -0.25;
  const done = f > 204;
  const p: SariFront = {
    x: B2.x,
    y: B2.ground + cy,
    s: B2.s,
    dy: breathe,
    tilt: done ? 0 : -0.5 * Math.max(lift, tilt),
    eyes: done ? "happy" : lift > 0.3 ? "down" : "open",
    mouth: done ? "grin" : "smile",
    look: done ? 0 : -1,
    handL: [R(grip[0]), R(grip[1]) + cy],
    handR: [B2.glassX + B2.glassW / 2 + 3, gb - 7 + cy],
    kindL: "grip",
    kindR: "grip",
  };
  sariTorso(d, p);
  counter(d, 0, B2.top + cy);
  sariArms(d, p);
  sariHead(d, p);
  glass(d, B2.glassX, gb + cy, B2.glassW, B2.glassH, level);
  const tip = kettle(d, [p.handL[0], p.handL[1]], ang, B2.kk);
  // aliran kopi
  if (f >= 139 && f < 198) {
    const surf = gb + cy - 2 - (B2.glassH - 4) * level;
    const wob = anim(f, 3) % 6 === 0 ? 1 : 0;
    const sx = tip[0];
    const sy = tip[1];
    const ex = B2.glassX - 1 + wob;
    for (let y = R(sy); y <= surf; y++) {
      const t = (y - sy) / Math.max(1, surf - sy);
      const x = lerp(sx, ex, Math.sqrt(t));
      // aliran 2 piksel + kilau, bergelombang 10 fps
      const w = Math.floor((y + anim(f, 3)) / 3) % 3 === 0 ? 1 : 0;
      d.set(x - 1 + w, y, C.OUT);
      d.set(x + w, y, (y + anim(f, 2)) % 4 === 0 ? C.WD3 : C.COFH);
      d.set(x + 1 + w, y, C.COF);
      d.set(x + 2 + w, y, C.OUT);
    }
    // percikan
    for (let i = 0; i < 4; i++) {
      const a = (anim(f, 2) / 2 + i * 3) % 6;
      d.set(ex - 3 + i * 2 + (i > 1 ? 1 : 0), surf - 1 - (a < 3 ? a : 6 - a), i % 2 ? C.COFH : C.AP0);
    }
  }
  steam(d, B2.glassX, gb + cy - B2.glassH - 2, f, level * 1.2, "s2", 6);
  // ekor kucing mengintip dari ujung meja (petunjuk tamu kecil)
  if (f > 184) {
    const up = ramp(f, 184, 200);
    const sw = Math.sin(anim(f, 3) * 0.18) * 3;
    const base: Pt = [176, B2.top + cy + 4];
    part(d, (m) => m.line([base, [174 + sw * 0.2, base[1] - 9 * up], [170 + sw * 0.6, base[1] - 16 * up], [171 + sw, base[1] - 22 * up], [175 + sw, base[1] - 24 * up]], 4.5, 1), C.CT1, C.CT0, { dx: 2, dy: 1 });
    d.ell(175 + sw, base[1] - 24 * up, 2, 2, C.CT0);
    for (const k of [0.35, 0.6]) d.seg(171 + sw * k - 2, base[1] - (k * 26) * up, 171 + sw * k + 2, base[1] - (k * 26) * up - 1, 1, C.CT0);
  }
  sariHands(d, p);
};

// =============================================================================================
// BEAT 3 — DATANG (dekat)

const B3 = { x: 64, ground: 290, s: 3.8, top: 208, glassX: 40, catX: 138, cs: 3.25 };

export const drawDatang = (d: Pix, frame: number): void => {
  const f = frame;
  const L = lightAt(f);
  const cx = R(lerp(0, 3, ramp(f, 212, 330)));
  const cy = R(lerp(-1, 2, ramp(f, 212, 330)));
  interior(d, f, -14 - R(cx * 0.6), -6 + R(cy * 0.6), L, B3.top + cy);
  windowBeam(d, -14 - R(cx * 0.6), -6 + R(cy * 0.6), 0.3 + L * 0.35, B3.top + cy);
  const top = B3.top + cy;
  const ox = -cx;

  // --- kucing
  const peekY = lerp(top + 46, top + 25, ramp(f, 214, 228, Easing.out(Easing.back(1.4))));
  let cat: Cat;
  const tail = anim(f, 3) / 3;
  if (f < 240) {
    const tw = (f > 222 && f < 226) || (f > 232 && f < 235) ? 1 : 0;
    cat = { x: 154 + ox, y: R(peekY), s: B3.cs, pose: "sit", eyes: "open", tail, ears: tw * 0.6 };
  } else if (f < 248) {
    cat = { x: 154 + ox, y: R(top + 30), s: B3.cs, pose: "crouch", eyes: "focus", tail };
  } else if (f < 258) {
    const t = (anim(f, 2) - 248) / 10;
    const x = lerp(154, B3.catX, t) + ox;
    const y = lerp(top + 26, top, t) - Math.sin(t * Math.PI) * 34;
    cat = { x: R(x), y: R(y), s: B3.cs, pose: "leap", ang: lerp(-0.45, 0.35, t), eyes: "open", tail };
  } else if (f < 264) {
    cat = { x: B3.catX + ox, y: top, s: B3.cs, pose: f < 261 ? "land" : "crouch", eyes: "open", tail };
  } else {
    const patting = f >= 290;
    const pat = patting ? (Math.floor(f / 4) % 2 === 0 ? 1 : 0.2) : 0;
    cat = { x: B3.catX + ox, y: top, s: B3.cs, pose: "sit", eyes: f >= 288 ? "happy" : "open", tail, pat };
  }
  const catBehind = cat.y > top + 4;

  // --- Bu Sari
  const jump = f >= 258 && f < 272 ? Math.sin(ramp(f, 258, 272) * Math.PI) : 0;
  const startle = f >= 258 && f < 274;
  const laugh = f >= 272;
  const bounce = laugh ? (Math.floor(f / 4) % 2 === 0 ? 0 : -0.35) : 0;
  const shrug = startle ? 1 - ramp(f, 266, 274) * 0.6 : laugh ? 0.35 : 0;
  const head = catHeadPos(cat);
  const pr = { x: B3.x + ox, y: B3.ground + cy };
  const glassHand: Pt = [B3.glassX + 9 + ox, top - 7];
  const S = B3.s;
  const fyc = pr.y + (-38 - jump * 1.4 - shrug * 0.6) * S;
  let handL: Pt = glassHand;
  let handR: Pt = [pr.x + 9 * S, top - 3];
  let kindL: SariFront["kindL"] = "grip";
  let kindR: SariFront["kindR"] = "rest";
  if (startle) {
    handL = [pr.x - 5.8 * S, fyc + 3.4 * S];
    handR = [pr.x + 5.8 * S, fyc + 3.4 * S];
    kindL = "open";
    kindR = "open";
  } else if (laugh) {
    handL = [pr.x - 2.6 * S, pr.y - 26 * S + bounce * 3];
    kindL = "rest";
    const reach = ramp(f, 276, 290, Easing.inOut(Easing.cubic));
    const patY = f >= 290 ? (Math.floor(f / 4) % 2 === 0 ? 1.5 : -1.5) : 0;
    const target: Pt = [head[0] + 2, head[1] - 7.5 + patY];
    handR = [lerp(pr.x + 7 * S, target[0], reach), lerp(pr.y - 30 * S, target[1], reach)];
    kindR = reach > 0.6 ? "flat" : "rest";
  }
  const p: SariFront = {
    x: pr.x,
    y: pr.y,
    s: B3.s,
    dy: -jump * 1.4 + bounce,
    shrug,
    tilt: laugh ? (Math.floor(f / 8) % 2 === 0 ? 0.5 : 0.8) : startle ? -0.3 : 0,
    eyes: startle ? "wide" : laugh ? "happy" : f > 228 ? "down" : "open",
    mouth: startle ? "o" : laugh ? (f < 292 ? "laugh" : "grin") : "smile",
    brows: startle ? 1 : 0,
    look: startle ? 1 : 0,
    handL,
    handR,
    kindL,
    kindR,
  };
  sariTorso(d, p);
  if (catBehind) drawCat(d, cat);
  counter(d, ox, top);
  sariArms(d, p);
  sariHead(d, p);
  glass(d, B3.glassX + ox, top + 1, 14, 19, 0.86);
  steam(d, B3.glassX + ox, top - 20, f, 0.75, "s3", 5);
  if (!catBehind) {
    // bayangan kucing di meja
    d.shade((x, y) => (Math.hypot((x + 0.5 - cat.x - 2) / 16, (y + 0.5 - top - 1) / 2.4) < 1 ? 0.8 : 0));
    drawCat(d, cat);
  }
  sariHands(d, p);

  // kaget: "!" dan garis kejut
  const [hx, hy] = faceCenter(p);
  if (startle) {
    bang(d, hx + 31, hy - 30, f < 261 ? 1 : 0);
    shock(d, hx, hy - 4, 25);
  }
  // hati saat dielus
  if (f >= 292) {
    for (let i = 0; i < 3; i++) {
      const age = (anim(f, 3) - 292 + i * 12) % 36;
      if (age < 0) continue;
      const k = age / 36;
      if (bay(i * 3, age) > (1 - k) * 1.4) continue;
      heart(d, head[0] - 2 + i * 7 + Math.sin(age * 0.3 + i) * 2, head[1] - 26 - age * 0.8);
    }
  }
};
