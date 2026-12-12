/**
 * Properti dan elemen dunia yang dipakai ulang: langit ber-dither, bintang, matahari, teko blirik,
 * gelas belimbing, uap, renceng sachet, gelembung "!".
 */
import { random } from "remotion";
import { C } from "./palette";
import { bay, part, rot, type Pix, type Pt } from "../kit/pix";

/** Gradasi langit 4 pita, sambungan antarpita di-dither Bayer. */
export const sky = (dst: Pix, x0: number, y0: number, x1: number, y1: number, top: number, bottom: number): void => {
  const bands = [C.SKY0, C.SKY1, C.SKY2, C.SKY3];
  for (let y = Math.max(0, y0); y < Math.min(dst.h, y1); y++) {
    const t = Math.max(0, Math.min(0.999, (y - top) / (bottom - top))) * (bands.length - 1);
    const i = Math.floor(t);
    const f = t - i;
    for (let x = Math.max(0, x0); x < Math.min(dst.w, x1); x++) {
      dst.b[y * dst.w + x] = bay(x, y) < f ? bands[Math.min(bands.length - 1, i + 1)] : bands[i];
    }
  }
};

/** Bintang yang memudar saat fajar (fade = 0..1, 1 = hilang). */
export const stars = (dst: Pix, frame: number, fade: number, ox: number, x0: number, y0: number, x1: number, y1: number): void => {
  for (let i = 0; i < 46; i++) {
    const x = Math.round(x0 + random(`st-x${i}`) * (x1 - x0) + ox);
    const y = Math.round(y0 + Math.pow(random(`st-y${i}`), 1.4) * (y1 - y0));
    if (random(`st-f${i}`) < fade * 1.15) continue;
    const tw = Math.floor(frame / 6 + i * 3) % 7 === 0;
    dst.set(x, y, tw ? C.SKY2 : C.STAR);
    if (random(`st-b${i}`) > 0.8 && !tw) {
      dst.set(x - 1, y, C.SKY2);
      dst.set(x + 1, y, C.SKY2);
      dst.set(x, y - 1, C.SKY2);
      dst.set(x, y + 1, C.SKY2);
    }
  }
};

export const sun = (dst: Pix, x: number, y: number, r: number): void => {
  // halo: dua cincin dither
  for (let yy = Math.floor(y - r * 2.6); yy <= y + r * 2.6; yy++)
    for (let xx = Math.floor(x - r * 2.6); xx <= x + r * 2.6; xx++) {
      const d = Math.hypot(xx + 0.5 - x, yy + 0.5 - y) / r;
      if (d < 1) dst.set(xx, yy, C.SUN);
      else if (d < 1.6 && bay(xx, yy) < 1.6 - d + 0.15) dst.set(xx, yy, C.SKY3);
      else if (d < 2.6 && bay(xx, yy) < (2.6 - d) * 0.35) dst.set(xx, yy, C.SKY3);
    }
};

/** Awan pipih piksel, bawahnya terkena cahaya. */
export const cloud = (dst: Pix, x: number, y: number, w: number): void => {
  const puffs = Math.max(2, Math.round(w / 10));
  for (let i = 0; i < puffs; i++) {
    const cx = x + (i + 0.5) * (w / puffs);
    const r = 3 + (i % 2) * 2 + (i === Math.floor(puffs / 2) ? 2 : 0);
    dst.ell(cx, y - r * 0.4, r * 1.3, r * 0.8, C.SKY2);
  }
  dst.rect(x, y - 1, w, 3, C.SKY2);
  for (let xx = Math.round(x); xx < x + w; xx++) if (bay(xx, y + 1) < 0.6) dst.set(xx, y + 1, C.SKY3);
};

// ---------------------------------------------------------------------------------------------
// Teko blirik (enamel hijau berbintik krem). Koordinat lokal: dasar badan di (0,0), cerat ke +x.

const GRIP: Pt = [-12.8, -6.5];
const TIP: Pt = [13.8, -11.8];

/** Ujung cerat relatif dari pegangan, untuk mencari posisi tangan dari posisi cerat yang diinginkan. */
export const kettleTipFromGrip = (ang: number, k: number): Pt => rot([(TIP[0] - GRIP[0]) * k, (TIP[1] - GRIP[1]) * k], ang);

/** Gambar teko dengan pegangan di titik grip (posisi tangan). Mengembalikan posisi ujung cerat. */
export const kettle = (dst: Pix, grip: Pt, ang: number, k: number): Pt => {
  const W = (p: Pt): Pt => {
    const r = rot([(p[0] - GRIP[0]) * k, (p[1] - GRIP[1]) * k], ang);
    return [grip[0] + r[0], grip[1] + r[1]];
  };
  const body: Pt[] = [
    [-8, 0],
    [8, 0],
    [9, -3],
    [7.5, -10.5],
    [4.5, -12.5],
    [-4.5, -12.5],
    [-7.5, -10.5],
    [-9, -3],
  ];
  // pegangan + cerat (di belakang badan)
  part(dst, (m) => m.line(([[-7, -10.8], [-11.6, -10.2], [-12.9, -6.5], [-11.6, -2.8], [-8.2, -2.4]] as Pt[]).map(W), 1.9 * k, 1), C.TK1, C.TK0);
  part(dst, (m) => m.line([W([6.5, -4]), W([10.5, -8.2]), W([13.6, -11.6])], 2.7 * k, 1), C.TK1, C.TK0);
  part(
    dst,
    (m) => {
      m.poly(body.map(W), 1);
      const l = W([0, -12.9]);
      m.ellRot(l[0], l[1], 4.9 * k, 1.5 * k, ang, 1);
      const kn = W([0, -14.6]);
      m.ell(kn[0], kn[1], 1.3 * k, 1.2 * k, 1);
    },
    C.TK1,
    C.TK0,
    { dx: 2, dy: 1, hi: C.EYEW },
  );
  // pinggiran krem khas blirik + bintik
  const band = (y: number) => {
    const a = W([-8.6, y]);
    const b = W([8.6, y]);
    dst.seg(a[0], a[1], b[0], b[1], 1, C.AP1);
  };
  band(-1.0);
  const r0 = W([-4.4, -12.3]);
  const r1 = W([4.4, -12.3]);
  dst.seg(r0[0], r0[1], r1[0], r1[1], 1, C.AP1);
  for (const sp of [[-4, -5], [2, -7.5], [5, -4], [-1, -9.5], [-6, -8], [3, -2.6], [-2.5, -3]] as Pt[]) {
    const q = W(sp);
    dst.set(q[0], q[1], C.AP1);
  }
  const lip = W([14.2, -12.2]);
  dst.set(lip[0], lip[1], C.AP1);
  return W(TIP);
};

/** Titik pegangan teko kalau teko berdiri di meja dengan dasar di (x,y). */
export const kettleGripAtRest = (x: number, y: number, k: number): Pt => [x + GRIP[0] * k, y + GRIP[1] * k];

// ---------------------------------------------------------------------------------------------

/** Gelas belimbing berisi kopi. level 0..1. */
export const glass = (dst: Pix, x: number, yb: number, w: number, h: number, level: number): void => {
  const L = Math.round(x - w / 2);
  const R = L + w - 1;
  const T = yb - h;
  // isi kopi
  const top = Math.round(yb - 2 - (h - 4) * level);
  if (level > 0.02) {
    for (let y = top; y <= yb - 2; y++) for (let xx = L + 1; xx <= R - 1; xx++) dst.set(xx, y, (xx - L) % 3 === 1 && y > top + 1 ? C.COFH : C.COF);
    dst.seg(L + 1, top, R - 1, top, 1, C.COFH);
  }
  // kaca kosong di atas kopi: sedikit lebih terang (dither)
  for (let y = T + 1; y < top; y++) for (let xx = L + 1; xx <= R - 1; xx++) if (bay(xx, y) < 0.35) dst.set(xx, y, C.GLS);
  // garis tepi luar
  for (let y = T; y <= yb; y++) {
    dst.set(L - 1, y, C.OUT);
    dst.set(R + 1, y, C.OUT);
  }
  dst.seg(L - 1, T - 1, R + 1, T - 1, 1, C.OUT);
  dst.seg(L - 1, yb + 1, R + 1, yb + 1, 1, C.OUT);
  // dinding kaca + rusuk belimbing
  for (let y = T; y <= yb; y++) {
    dst.set(L, y, C.GLS);
    dst.set(R, y, C.GLS);
    for (let xx = L + 3; xx < R - 1; xx += 3) if (y > T + 1 && (y + xx) % 2 === 0) dst.set(xx, y, C.GLS);
  }
  dst.seg(L, T, R, T, 1, C.GLS);
  dst.rect(L, yb - 1, w, 2, C.GLS);
  dst.seg(L + 1, T + 2, L + 1, yb - 3, 1, C.EYEW);
};

/** Uap naik: partikel 1-2 piksel, digerakkan 15 fps, memudar dengan dither. */
export const steam = (dst: Pix, x: number, y: number, frame: number, amount: number, seed: string, spread = 4): void => {
  if (amount <= 0) return;
  const f = Math.floor(frame / 2) * 2;
  const N = 14;
  const period = 48;
  for (let i = 0; i < N; i++) {
    const age = (f + i * (period / N) + random(`${seed}${i}`) * 8) % period;
    const k = age / period;
    const px = Math.round(x + (random(`${seed}x${i}`) - 0.5) * spread + Math.sin(age * 0.16 + i) * (1 + k * 4));
    const py = Math.round(y - age * 0.8);
    if (random(`${seed}a${i}`) > amount * 1.2) continue;
    // gulungan uap: 3 piksel zig-zag, arah lengkung bergantian
    const flip = Math.floor(age / 8 + i) % 2 === 0 ? 1 : -1;
    const pts = k < 0.5 ? [[0, 0], [flip, -1], [flip, -2], [0, -3]] : [[0, 0], [flip, -1]];
    for (const [xx, yy] of pts) if (bay(px + xx, py + yy) < (1 - k) * 1.35) dst.set(px + xx, py + yy, C.STM);
  }
};

/** Renceng sachet kopi tergantung. */
export const sachets = (dst: Pix, x: number, y: number, n: number, frame: number, seed: number): void => {
  const sway = Math.round(Math.sin(Math.floor(frame / 4) * 0.5 + seed) * 0.8);
  dst.seg(x + 2, y - 4, x + 2, y, 1, C.OUT);
  for (let i = 0; i < n; i++) {
    const sx = x + Math.round(sway * (i / n));
    const sy = y + i * 7;
    const col = (i + seed) % 3 === 0 ? C.LAMP : (i + seed) % 3 === 1 ? C.RED : C.COFH;
    dst.rect(sx - 1, sy - 1, 7, 8, C.OUT);
    dst.rect(sx, sy, 5, 6, col);
    dst.rect(sx + 1, sy + 2, 3, 2, col === C.LAMP ? C.COFH : C.LAMP);
    dst.set(sx, sy, C.EYEW);
  }
};

/** Gelembung "!" ala game. */
export const bang = (dst: Pix, x: number, y: number, pop: number): void => {
  const w = pop > 0.5 ? 13 : 11;
  const h = pop > 0.5 ? 17 : 15;
  const L = Math.round(x - w / 2);
  const T = Math.round(y - h);
  dst.rect(L - 1, T, w + 2, h, C.OUT);
  dst.rect(L, T - 1, w, h + 2, C.OUT);
  dst.rect(L, T, w, h, C.EYEW);
  // ekor gelembung
  dst.poly([[x - 2, T + h], [x + 3, T + h], [x - 1, T + h + 4]], C.OUT);
  dst.poly([[x - 1, T + h - 1], [x + 2, T + h - 1], [x - 0.5, T + h + 2]], C.EYEW);
  // tanda seru tebal
  const cx = Math.round(x - 1);
  dst.rect(cx, T + 3, 3, h - 9, C.RED);
  dst.rect(cx, T + h - 4, 3, 2, C.RED);
};

/** Garis kaget di sekitar kepala. */
export const shock = (dst: Pix, x: number, y: number, r: number): void => {
  for (const a of [-2.75, -2.35, -0.79, -0.39]) {
    const p0: Pt = [x + Math.cos(a) * (r + 3), y + Math.sin(a) * (r + 3)];
    const p1: Pt = [x + Math.cos(a) * (r + 8), y + Math.sin(a) * (r + 8)];
    dst.seg(p0[0], p0[1], p1[0], p1[1], 2.2, C.OUT);
    dst.seg(p0[0], p0[1], p1[0], p1[1], 1, C.EYEW);
  }
};
