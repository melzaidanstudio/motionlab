/**
 * Tempat kit: gua. Dinding batu bertekstur, langit-langit dengan stalaktit, lantai pasir, batu
 * besar latar depan, mulut gua berlangit, lukisan gua, pintu batu bersimbol bercahaya, lorong sempit.
 * Koordinat dunia: ox/oy = geser kamera (bilangan bulat). Semua detail penting >= 2 piksel.
 */
import { random } from "remotion";
import { C } from "./warna";
import { bay, OUT, part, type Pix, type Pt } from "./pix";

// ---------------------------------------------------------------------------------------------
// Tekstur batu: noise nilai dari tabel (dihitung sekali), dibagi jadi 3 warna dengan dither.

const NG = 64;
const CELL = 9;
const NOISE = new Float32Array(NG * NG);
for (let i = 0; i < NG * NG; i++) NOISE[i] = random(`gua-n${i}`);
const nAt = (x: number, y: number): number => {
  const gx = x / CELL;
  const gy = y / CELL;
  const ix = Math.floor(gx);
  const iy = Math.floor(gy);
  const fx = gx - ix;
  const fy = gy - iy;
  const g = (a: number, b: number) => NOISE[(((b % NG) + NG) % NG) * NG + (((a % NG) + NG) % NG)];
  const sx = fx * fx * (3 - 2 * fx);
  const sy = fy * fy * (3 - 2 * fy);
  return (g(ix, iy) * (1 - sx) + g(ix + 1, iy) * sx) * (1 - sy) + (g(ix, iy + 1) * (1 - sx) + g(ix + 1, iy + 1) * sx) * sy;
};
/** Noise 2 oktaf 0..1 pada koordinat dunia. */
export const rockNoise = (x: number, y: number): number => nAt(x, y) * 0.65 + nAt(x * 2.3 + 17, y * 2.3 + 5) * 0.35;

/** Isi area dengan batu gua bertekstur. tone menggeser terang (-1..1). test = bentuk (opsional). */
export const rock = (d: Pix, x0: number, y0: number, x1: number, y1: number, ox: number, oy: number, tone = 0, test?: (x: number, y: number) => boolean): void => {
  for (let y = Math.max(0, y0); y < Math.min(d.h, y1); y++)
    for (let x = Math.max(0, x0); x < Math.min(d.w, x1); x++) {
      if (test && !test(x, y)) continue;
      const wx = x + ox;
      const wy = y + oy;
      const n = rockNoise(wx, wy) + tone * 0.2;
      const strata = Math.sin(wy * 0.35 + Math.sin(wx * 0.05) * 2.4);
      let c = C.RK2;
      if (n < 0.36 + (bay(x, y) - 0.5) * 0.12) c = C.RK1;
      else if (n > 0.64 + (bay(x, y) - 0.5) * 0.12) c = C.RK3;
      if (strata > 0.93 && n > 0.3) c = C.RK1;
      // retakan gelap
      if (Math.abs(rockNoise(wx * 0.7 + 40, wy * 0.7) - 0.5) < 0.012) c = OUT;
      d.b[y * d.w + x] = c;
    }
};

/** Stalaktit dari langit-langit (y) ke bawah. Tetes air jatuh berkala dari ujungnya. */
export const stalactite = (d: Pix, x: number, y: number, len: number, w: number, frame = -1, seed = 0): void => {
  part(d, (m) => m.poly([[x - w, y - 2], [x + w, y - 2], [x + w * 0.35, y + len * 0.7], [x + 1, y + len], [x - 0.5, y + len]], 1), C.RK3, C.RK1, { hi: C.RK4 });
  if (frame < 0) return;
  const period = 70 + seed * 13;
  const t = (frame + seed * 31) % period;
  if (t < 40) {
    const g = Math.min(1, t / 40);
    d.rect(Math.round(x), Math.round(y + len), 2, 1 + Math.round(g * 2), C.SKY1);
  } else {
    const fy = y + len + 0.12 * (t - 40) * (t - 40);
    if (fy < d.h) {
      d.rect(Math.round(x) - 1, Math.round(fy) - 1, 4, 5, OUT);
      d.rect(Math.round(x), Math.round(fy), 2, 3, C.SKY1);
    }
  }
};

/** Stalakmit / batu runcing dari lantai. dark = siluet latar depan. */
export const stalagmite = (d: Pix, x: number, y: number, h: number, w: number, dark = false): void => {
  part(d, (m) => m.poly([[x - w, y], [x - w * 0.4, y - h * 0.6], [x, y - h], [x + w * 0.5, y - h * 0.5], [x + w, y]], 1), dark ? C.RK1 : C.RK3, dark ? C.RK0 : C.RK1, {
    hi: dark ? C.RK2 : C.RK4,
  });
};

/**
 * Batu besar latar depan (sering dipotong bingkai). dark = siluet dekat kamera (di luar cahaya obor):
 * tekstur gelap dengan tepi atas tersorot 2 piksel, supaya membingkai tanpa merebut perhatian.
 */
export const boulder = (d: Pix, cx: number, cy: number, rx: number, ry: number, seed: string, dark = false): void => {
  const pts: Pt[] = [];
  const n = 11;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const r = 0.82 + random(`${seed}${i}`) * 0.22;
    pts.push([cx + Math.cos(a) * rx * r, cy + Math.sin(a) * ry * r]);
  }
  part(d, (m) => m.poly(pts, 1), C.RK2, C.RK1, { dx: 2, dy: 2, hi: C.RK4 });
  for (let y = Math.max(0, Math.floor(cy - ry - 1)); y < Math.min(d.h, cy + ry + 1); y++)
    for (let x = Math.max(0, Math.floor(cx - rx - 1)); x < Math.min(d.w, cx + rx + 1); x++) {
      const i = y * d.w + x;
      const v = d.b[i];
      if (v !== C.RK2 && v !== C.RK1) continue;
      const up = (cy - y) / ry;
      const n2 = rockNoise(x * 1.6 + cx, y * 1.6);
      if (dark) d.b[i] = n2 < 0.45 ? C.RK0 : up > 0.55 && bay(x, y) < up - 0.4 ? C.RK2 : C.RK1;
      else d.b[i] = n2 < 0.4 ? C.RK1 : bay(x, y) < up - 0.2 ? C.RK3 : C.RK2;
    }
};

/** Langkan batu dari y ke bawah layar (untuk shot dekat: menutup badan bawah tokoh). */
export const ledge = (d: Pix, top: number, ox: number): void => {
  const edge = (x: number) => top + Math.round(Math.sin((x + ox) * 0.11) * 3 + (rockNoise(x + ox, 7) - 0.5) * 8);
  rock(d, 0, top - 8, d.w, d.h, ox, 300, 0.4, (x, y) => y >= edge(x));
  for (let x = 0; x < d.w; x++) {
    const e = edge(x);
    d.set(x, e - 1, OUT);
    d.rect(x, e, 1, 2, C.RK4);
    if (rockNoise(x * 2 + ox, 3) > 0.62) d.rect(x, e, 1, 3 + ((x * 7) % 3), C.MS1);
  }
  // makin bawah makin gelap
  d.shade((x, y) => (y - top - 30) / 60);
  d.shade((x, y) => (y - top - 70) / 50);
};

/** Gugus kristal (3 bilah) bercahaya sendiri: cyan (RN) atau ungu (GH). Kilau berkala. */
export const crystals = (d: Pix, x: number, y: number, h: number, kind: "biru" | "ungu", frame: number, seed = 0): void => {
  const [hi, lo, top] = kind === "biru" ? [C.RN1, C.RN0, C.RN2] : [C.GH1, C.GH0, C.EYEW];
  const blades: [number, number, number, number][] = [
    [-h * 0.32, h * 0.7, -0.35, h * 0.16],
    [h * 0.3, h * 0.6, 0.3, h * 0.15],
    [0, h, 0.02, h * 0.2],
  ];
  for (const [bx, bh, lean, bw] of blades) {
    const bx0 = x + bx;
    const tip: Pt = [bx0 + lean * bh, y - bh];
    part(d, (m) => m.poly([[bx0 - bw, y], [bx0 - bw + lean * bh * 0.8, y - bh * 0.8], tip, [bx0 + bw + lean * bh * 0.8, y - bh * 0.8], [bx0 + bw, y]], 1), hi, lo, { hi: top });
    // garis tengah bilah
    d.seg(bx0, y - 1, bx0 + lean * bh * 0.8, y - bh * 0.8, 1, top);
  }
  const t = (frame + seed * 23) % 50;
  if (t < 8) {
    const L = t < 4 ? t + 2 : 10 - t;
    const sx = Math.round(x + (seed % 2 ? 2 : -3));
    const sy = Math.round(y - h * 0.85);
    d.rect(sx - L, sy, L * 2 + 2, 2, C.EYEW);
    d.rect(sx, sy - L, 2, L * 2 + 2, C.EYEW);
  }
};

/** Lantai pasir dari y0 ke bawah: makin dekat kamera makin terang, kerikil 2 piksel. */
export const floor = (d: Pix, y0: number, ox: number, y1 = d.h): void => {
  for (let y = Math.max(0, y0); y < y1; y++) {
    const k = (y - y0) / Math.max(1, d.h - y0);
    for (let x = 0; x < d.w; x++) {
      const n = rockNoise(x + ox * (0.6 + k), y * 2);
      let c = C.SN1;
      if (n < 0.42 - k * 0.2 + (bay(x, y) - 0.5) * 0.2) c = C.SN0;
      else if (n > 0.7 - k * 0.15) c = C.SN2;
      d.b[y * d.w + x] = c;
    }
  }
  d.rect(0, y0, d.w, 1, C.RK1);
  for (let i = 0; i < 26; i++) {
    const y = Math.round(y0 + 4 + Math.pow(random(`fl-y${i}`), 0.8) * (y1 - y0 - 6));
    const k = (y - y0) / Math.max(1, d.h - y0);
    const x = Math.round(((random(`fl-x${i}`) * 260 - ox * (0.6 + k)) % 260 + 260) % 260) - 40;
    const w = 2 + Math.round(k * 3);
    d.rect(x - 1, y - 1, w + 2, 3 + Math.round(k), OUT);
    d.rect(x, y - 1, w, 2 + Math.round(k), C.RK3);
    d.rect(x, y - 1, w, 1, C.RK4);
  }
};

/** Mulut gua: lubang berisi langit siang, daun, dan sulur bergoyang. */
export const entrance = (d: Pix, cx: number, cy: number, rx: number, ry: number, frame: number): void => {
  const inside = (x: number, y: number) => {
    const u = (x + 0.5 - cx) / rx;
    const v = (y + 0.5 - cy) / ry;
    return u * u + v * v < 1 + Math.sin(x * 0.7 + y * 0.3) * 0.08;
  };
  for (let y = Math.floor(cy - ry - 2); y < cy + ry + 2; y++)
    for (let x = Math.floor(cx - rx - 2); x < cx + rx + 2; x++) {
      if (x < 0 || y < 0 || x >= d.w || y >= d.h || !inside(x, y)) continue;
      const k = (y - (cy - ry)) / (2 * ry);
      let c = bay(x, y) < k * 1.4 ? C.SKY1 : C.SKY0;
      if (k > 0.62) c = bay(x, y) < (k - 0.62) * 4 ? C.DAY : C.SKY1;
      // pepohonan di luar
      const tree = cy + ry * 0.35 + Math.sin(x * 0.4) * 3 + Math.sin(x * 1.3) * 1.5;
      if (y > tree) c = y > tree + 6 ? C.LF0 : bay(x, y) < 0.5 ? C.LF1 : C.LF0;
      if (y > cy + ry * 0.7) c = C.SN2;
      d.set(x, y, c);
    }
  // sulur menjuntai dari bibir gua, 2 piksel tebal
  for (let i = 0; i < 6; i++) {
    const vx = cx - rx * 0.8 + i * (rx * 0.32);
    const len = 10 + random(`vn${i}`) * 22;
    const sw = Math.sin(Math.floor(frame / 5) * 0.4 + i) * 1.5;
    const top = cy - ry * Math.sqrt(Math.max(0, 1 - ((vx - cx) / rx) ** 2)) - 1;
    for (let k = 0; k < len; k += 1) {
      const xx = vx + sw * (k / len);
      d.rect(Math.round(xx), Math.round(top + k), 2, 1, k % 5 === 0 ? C.LF1 : C.LF0);
      if (k % 6 === 3) d.rect(Math.round(xx) + (i % 2 ? 2 : -2), Math.round(top + k), 2, 2, C.LF1);
    }
  }
};

/** Lukisan gua (oker merah): telapak tangan dan rusa, garis 2 piksel. */
export const caveArt = (d: Pix, x: number, y: number): void => {
  const ink = C.FR0;
  const hp = (hx: number, hy: number) => {
    d.ell(hx, hy, 3, 3.5, ink);
    for (const [fx, fy, l] of [[-3, -4, 4], [-1, -6, 5], [1, -6, 5], [3, -5, 4]] as const) d.rect(hx + fx - 1, hy + fy - l / 2, 2, l, ink);
    d.rect(hx + 3, hy - 1, 3, 2, ink);
    d.ell(hx, hy, 1.4, 1.6, C.RK2);
  };
  hp(x, y);
  hp(x + 13, y + 5);
  // rusa
  const rx = x + 28;
  const ry = y + 2;
  d.rect(rx, ry, 12, 3, ink);
  d.rect(rx + 11, ry - 4, 2, 5, ink);
  d.rect(rx + 11, ry - 5, 4, 2, ink);
  d.rect(rx + 12, ry - 9, 2, 4, ink);
  d.rect(rx + 9, ry - 9, 2, 3, ink);
  for (const lx of [0, 3, 8, 10]) d.rect(rx + lx, ry + 3, 2, 5, ink);
  // manusia lidi berburu
  const mx = x + 50;
  d.rect(mx, ry - 6, 3, 3, ink);
  d.rect(mx + 1, ry - 3, 2, 6, ink);
  d.rect(mx - 2, ry - 2, 7, 2, ink);
  d.rect(mx, ry + 3, 2, 5, ink);
  d.rect(mx + 2, ry + 3, 2, 5, ink);
  d.seg(mx - 6, ry - 6, mx + 8, ry + 1, 2, ink);
};

// ---------------------------------------------------------------------------------------------
// Pintu batu bersimbol

/** Simbol aneh 7x7 sel; tiap sel digambar 2x2 piksel. */
const RUNES: readonly (readonly string[])[] = [
  ["..###..", ".#...#.", "#..#..#", "#.###.#", "#..#..#", ".#...#.", "..###.."],
  ["...#...", "..#.#..", ".#...#.", "#..#..#", "#######", "...#...", "..###.."],
  ["#######", "#......", "#.####.", "#.#..#.", "#.##.#.", "#....#.", "######."],
  ["#.....#", ".#...#.", "..#.#..", "...#...", "..#.#..", ".##.##.", "##...##"],
  ["..#.#..", ".#####.", "#.....#", "#.###.#", "#.....#", ".#####.", "..#.#.."],
  ["#..#..#", "#..#..#", ".#.#.#.", "..###..", "...#...", "...#...", ".#####."],
];

export const rune = (d: Pix, i: number, x: number, y: number, c: number, sc = 2): void => {
  RUNES[i % RUNES.length].forEach((row, r) => {
    for (let k = 0; k < row.length; k++) if (row[k] === "#") d.rect(x + k * sc, y + r * sc, sc, sc, c);
  });
};

/**
 * Pintu batu melengkung dengan simbol bercahaya. by = lantai. glow 0..1 (denyut).
 * Mengembalikan pusat pintu (untuk pantulan / cahaya). Panggil runeGlow() sesudah cahaya obor.
 */
export const runeDoor = (d: Pix, cx: number, by: number, w: number, h: number, glow: number, frame: number): Pt => {
  const L = cx - w / 2;
  const T = by - h;
  // bingkai blok batu
  part(d, (m) => {
    m.rect(L - 6, T + w / 2, w + 12, h - w / 2, 1);
    m.ell(cx, T + w / 2, w / 2 + 6, w / 2 + 6, 1);
  }, C.DR1, C.DR0, { dx: 2, dy: 1, hi: C.DR2 });
  // garis blok
  for (let k = 0; k < 6; k++) {
    const yy = Math.round(T + w / 2 + k * ((h - w / 2) / 6));
    d.rect(L - 6, yy, 6, 1, C.DR0);
    d.rect(L + w, yy + 3, 6, 1, C.DR0);
  }
  // daun pintu
  part(d, (m) => {
    m.rect(L, T + w / 2, w, h - w / 2, 1);
    m.ell(cx, T + w / 2, w / 2, w / 2, 1);
  }, C.DR0, C.RK1);
  d.rect(Math.round(cx), T + 2, 1, h - 2, OUT);
  // simbol
  const pulse = Math.floor(frame / 6) % 4;
  const rc = (i: number) => (glow > 0.5 && (i + pulse) % 4 === 0 ? C.RN2 : glow > 0.15 ? C.RN1 : C.RN0);
  const cols = [Math.round(L + w * 0.25 - 7), Math.round(L + w * 0.75 - 7)];
  for (let r = 0; r < 3; r++) for (let c = 0; c < 2; c++) rune(d, r * 2 + c, cols[c], Math.round(T + w / 2 + 6 + r * 19), rc(r * 2 + c));
  // lambang lingkaran di lengkung atas
  const ec: Pt = [cx, T + w / 2 - 2];
  d.ell(ec[0], ec[1], 9, 9, rc(9) === C.RN2 ? C.RN1 : C.RN0);
  d.ell(ec[0], ec[1], 7, 7, C.DR0);
  d.ell(ec[0], ec[1], 3.5, 3.5, glow > 0.3 ? C.RN2 : C.RN1);
  d.rect(ec[0] - 1, ec[1] - 1, 2, 2, C.EYEW);
  // celah cahaya di bawah daun pintu
  d.rect(L + 2, by - 2, w - 4, 2, glow > 0.3 ? C.RN2 : C.RN1);
  return [cx, T + h / 2];
};

/** Pendar pintu: batu dan lantai di sekitar pintu ditimpa warna simbol (ber-dither). */
export const runeGlow = (d: Pix, cx: number, cy: number, r: number, glow: number): void => {
  const rockish = new Set([C.RK0, C.RK1, C.RK2, C.RK3, C.SN0, C.SN1, C.SN2, C.OUT]);
  d.tint((x, y) => (1 - Math.hypot(x + 0.5 - cx, (y + 0.5 - cy) * 0.8) / r) * glow * 0.75, C.RN0, (o) => rockish.has(o));
  d.tint((x, y) => (1 - Math.hypot(x + 0.5 - cx, (y + 0.5 - cy) * 0.8) / (r * 0.55)) * glow * 0.5, C.RN1, (o) => o === C.RN0);
};

/** Lorong sempit gelap dengan tepi bergerigi. Mengembalikan titik terdalam (sumber suara). */
export const tunnel = (d: Pix, cx: number, by: number, w: number, h: number, frame: number): Pt => {
  const pts: Pt[] = [];
  const n = 14;
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const yy = by - t * h;
    const half = (w / 2) * Math.sqrt(Math.max(0.05, 1 - Math.pow(t, 3))) * (0.85 + random(`tn${i}`) * 0.3);
    pts.push([cx - half, yy]);
  }
  for (let i = n; i >= 0; i--) {
    const t = i / n;
    const yy = by - t * h;
    const half = (w / 2) * Math.sqrt(Math.max(0.05, 1 - Math.pow(t, 3))) * (0.85 + random(`tm${i}`) * 0.3);
    pts.push([cx + half, yy]);
  }
  part(d, (m) => m.poly(pts, 1), C.RK0, C.RK0, { out: C.RK4 });
  // kedalaman: makin ke tengah makin hitam
  const deep: Pt = [cx + 1, by - h * 0.45];
  for (let y = Math.floor(by - h); y < by; y++)
    for (let x = Math.floor(cx - w / 2); x < cx + w / 2; x++) {
      if (d.get(x, y) !== C.RK0) continue;
      const k = Math.hypot((x - deep[0]) / (w * 0.4), (y - deep[1]) / (h * 0.45));
      if (bay(x, y) > k - 0.15) d.set(x, y, OUT);
    }
  // debu ungu melayang keluar
  for (let i = 0; i < 6; i++) {
    const age = (Math.floor(frame / 2) * 2 + i * 13) % 60;
    const px = deep[0] + Math.sin(age * 0.15 + i) * w * 0.3;
    const py = deep[1] + (age - 30) * 0.5;
    if (age < 50) d.rect(Math.round(px), Math.round(py), 2, 2, i % 2 ? C.GH0 : C.GH1);
  }
  return deep;
};
