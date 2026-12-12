/**
 * Sprite kucing oranye, menghadap ke KIRI. Satuan s piksel. Pose:
 *  sit    duduk tegak (ekor bergoyang)
 *  crouch ancang-ancang (badan rendah, siap lompat)
 *  leap   melayang, badan memanjang, kaki depan menjulur (diputar mengikuti arah lompat)
 *  land   mendarat: gepeng melebar (squash)
 */
import { C } from "./palette";
import { part, rot, type Pix, type Pt } from "../kit/pix";

export type CatPose = "sit" | "crouch" | "leap" | "land";
export type CatEyes = "open" | "happy" | "wide" | "focus";

export type Cat = {
  x: number;
  y: number;
  s: number;
  pose: CatPose;
  ang?: number;
  eyes: CatEyes;
  tail?: number; // fase goyang ekor
  pat?: number; // 0..1 kepala tertekan tangan
  ears?: number; // 0..1 telinga turun
};

type Geo = {
  body: [number, number, number, number];
  haunch: [number, number, number, number];
  head: [number, number, number, number];
  legsF: Pt[][];
  legsB: Pt[][];
  tail: Pt[];
};

const geo = (pose: CatPose, sw: number): Geo => {
  switch (pose) {
    case "sit":
      return {
        body: [1.2, -4.4, 5.3, 4.3],
        haunch: [3.4, -2.8, 3.2, 2.8],
        head: [-3.0, -9.8, 3.9, 3.4],
        legsF: [
          [[-3.4, -4], [-3.4, -0.8]],
          [[-1.2, -4], [-1.2, -0.8]],
        ],
        legsB: [],
        tail: [[5.5, -1.4], [8.4, -2.0], [9.8, -4.8 + sw * 0.5], [9.2 + sw, -8.4]],
      };
    case "crouch":
      return {
        body: [1.6, -3.2, 5.8, 3.2],
        haunch: [4.0, -2.6, 3.0, 2.6],
        head: [-4.0, -6.6, 3.9, 3.3],
        legsF: [
          [[-3.8, -2.6], [-4.6, -0.7]],
          [[-1.8, -2.6], [-2.4, -0.7]],
        ],
        legsB: [],
        tail: [[6.2, -2.6], [9.0, -3.2], [11.0, -3.0 + sw * 0.6]],
      };
    case "land":
      return {
        body: [1.2, -2.8, 6.4, 2.8],
        haunch: [4.2, -2.2, 3.2, 2.2],
        head: [-4.6, -5.4, 4.2, 3.0],
        legsF: [
          [[-4.2, -2], [-6.2, -0.6]],
          [[-2.4, -2], [-3.4, -0.6]],
        ],
        legsB: [[[5.6, -1.6], [7.8, -0.6]]],
        tail: [[6.8, -3.4], [9.6, -5.6], [11.6, -6.4]],
      };
    default:
      return {
        body: [0, -4.2, 6.6, 2.9],
        haunch: [3.6, -3.8, 3.0, 2.4],
        head: [-6.6, -6.0, 3.8, 3.3],
        legsF: [
          [[-4.2, -3.2], [-9.0, -1.6]],
          [[-3.0, -2.6], [-8.0, -0.4]],
        ],
        legsB: [
          [[4.6, -2.8], [9.2, -0.6]],
          [[3.6, -2.4], [8.0, 0.4]],
        ],
        tail: [[6.0, -5.0], [9.6, -6.8], [12.6, -6.2]],
      };
  }
};

export const catHeadPos = (c: Cat): Pt => {
  const g = geo(c.pose, 0);
  return toW(c, [g.head[0], g.head[1]]);
};

const toW = (c: Cat, p: Pt): Pt => {
  const a = c.ang ?? 0;
  const piv: Pt = [0, -4];
  const r = rot([p[0] - piv[0], p[1] - piv[1]], a);
  return [c.x + (r[0] + piv[0]) * c.s, c.y + (r[1] + piv[1]) * c.s];
};

export const drawCat = (dst: Pix, c: Cat): void => {
  const s = c.s;
  const sw = Math.sin((c.tail ?? 0) * 0.5) * 1.4;
  const g = geo(c.pose, sw);
  const a = c.ang ?? 0;
  const pat = c.pat ?? 0;
  const W = (p: Pt) => toW(c, p);
  const dd = Math.max(1, Math.round(s * 0.6));

  // ekor
  part(dst, (m) => m.line(g.tail.map(W), 1.9 * s, 1), C.CT1, C.CT0, { dx: dd, dy: 1 });
  const tip = W(g.tail[g.tail.length - 1]);
  dst.ell(tip[0], tip[1], 0.8 * s, 0.8 * s, C.CT0);
  // kaki belakang
  for (const l of g.legsB) part(dst, (m) => m.line(l.map(W), 1.8 * s, 1), C.CT1, C.CT0);
  // badan + paha
  part(
    dst,
    (m) => {
      const b = W([g.body[0], g.body[1]]);
      m.ellRot(b[0], b[1], g.body[2] * s, g.body[3] * s, a, 1);
      const h = W([g.haunch[0], g.haunch[1]]);
      m.ellRot(h[0], h[1], g.haunch[2] * s, g.haunch[3] * s, a, 1);
    },
    C.CT1,
    C.CT0,
    { dx: dd, dy: 1, hi: s > 2 ? C.CT2 : undefined },
  );
  // belang punggung
  for (const k of [-1.5, 1, 3.5]) {
    const p0 = W([g.body[0] + k, g.body[1] - g.body[3] + 0.2]);
    const p1 = W([g.body[0] + k + 0.6, g.body[1] - g.body[3] + 1.8]);
    dst.seg(p0[0], p0[1], p1[0], p1[1], s > 2.5 ? 2 : 1, C.CT0);
  }
  // kaki depan + telapak krem
  for (const l of g.legsF) {
    part(dst, (m) => m.line(l.map(W), 1.8 * s, 1), C.CT1, C.CT0);
    const pw = W(l[l.length - 1]);
    part(dst, (m) => m.ell(pw[0] - 0.3 * s, pw[1], 1.15 * s, 0.85 * s, 1), C.CT2, C.AP0);
  }
  // dada krem
  if (c.pose === "sit") part(dst, (m) => m.ell(...W([-2.4, -5.0]), 2.2 * s, 2.8 * s, 1), C.CT2, C.AP0, { out: null });

  // kepala
  const hc = W([g.head[0], g.head[1] + pat * 0.6]);
  const hrx = g.head[2] * s * (1 + pat * 0.08);
  const hry = g.head[3] * s * (1 - pat * 0.14);
  const earDrop = (c.ears ?? 0) * 1.6 + pat * 1.2;
  const ear = (pts: Pt[]) => pts.map(([x, y]) => [hc[0] + x * s, hc[1] + (y + (y < -3 ? earDrop : 0)) * s] as Pt);
  const earL = ear([[-3.6, -1.2], [-3.2, -5.4], [-0.9, -2.8]]);
  const earR = ear([[0.6, -3.0], [2.6, -5.0], [3.4, -1.0]]);
  part(
    dst,
    (m) => {
      m.poly(earL, 1);
      m.poly(earR, 1);
      m.ell(hc[0], hc[1], hrx, hry, 1);
    },
    C.CT1,
    C.CT0,
    { dx: dd, dy: 1, hi: s > 2 ? C.CT2 : undefined },
  );
  // dalam telinga
  if (s > 1.6) {
    const inL = earL.map(([x, y], i) => [x + (i === 1 ? 0 : (hc[0] - x) * 0.25), y + (i === 1 ? s * 1.2 : 0)] as Pt);
    dst.poly([inL[0], inL[1], inL[2]].map(([x, y]) => [x + 0.4 * s, y + 0.3 * s] as Pt), C.PINK);
    const inR = earR.map(([x, y], i) => [x + (i === 1 ? 0 : (hc[0] - x) * 0.25), y + (i === 1 ? s * 1.2 : 0)] as Pt);
    dst.poly([inR[0], inR[1], inR[2]].map(([x, y]) => [x - 0.2 * s, y + 0.3 * s] as Pt), C.PINK);
  }
  // belang dahi
  if (s > 1.6) for (const k of [-1, 0, 1]) dst.seg(hc[0] + k * 0.9 * s, hc[1] - hry + 1, hc[0] + k * 0.9 * s, hc[1] - hry + 0.9 * s + 1, 1, C.CT0);
  // moncong
  const mz: Pt = [hc[0] - 1.0 * s, hc[1] + 1.3 * s];
  dst.ell(mz[0], mz[1], 1.8 * s, 1.1 * s, C.CT2);
  dst.set(mz[0], mz[1] - 0.7 * s, C.PINK);
  if (s > 1.6) dst.set(mz[0] + 1, mz[1] - 0.7 * s, C.PINK);
  dst.set(mz[0] - 0.6 * s, mz[1] + 0.3 * s, C.OUT);
  dst.set(mz[0] + 0.6 * s, mz[1] + 0.3 * s, C.OUT);
  // kumis
  if (s > 2) {
    dst.seg(mz[0] - 1.8 * s, mz[1] - 0.2 * s, mz[0] - 3.6 * s, mz[1] - 0.8 * s, 1, C.EYEW);
    dst.seg(mz[0] - 1.8 * s, mz[1] + 0.4 * s, mz[0] - 3.6 * s, mz[1] + 0.8 * s, 1, C.EYEW);
  }
  // mata
  for (const ex of [-2.4, 0.7]) {
    const x = Math.round(hc[0] + ex * s);
    const y = Math.round(hc[1] - 0.4 * s);
    const k = Math.max(1, Math.round(0.55 * s));
    if (c.eyes === "happy") {
      dst.seg(x - k, y + 1, x, y + 1 - k, 1, C.OUT);
      dst.seg(x, y + 1 - k, x + k, y + 1, 1, C.OUT);
    } else if (c.eyes === "wide") {
      dst.ell(x + 0.5, y + 0.5, 0.95 * s, 1.1 * s, C.LAMP);
      dst.rect(x, y - k + 1, Math.max(1, Math.round(0.4 * s)), k * 2, C.OUT);
    } else if (c.eyes === "focus") {
      dst.rect(x - k, y, k * 2, Math.max(1, Math.round(0.6 * s)), C.LAMP);
      dst.rect(x, y, 1, Math.max(1, Math.round(0.6 * s)), C.OUT);
      dst.seg(x - k, y - 1, x + k, y - 1, 1, C.OUT);
    } else {
      dst.ell(x + 0.5, y + 0.5, 0.85 * s, 1.0 * s, C.LAMP);
      dst.rect(x, y - k + 1, Math.max(1, Math.round(0.4 * s)), k * 2 - 1, C.OUT);
      dst.set(x - 1, y - k + 1, C.EYEW);
    }
  }
};

/** Hati kecil 5x4 yang melayang (kucing senang). */
export const heart = (dst: Pix, x: number, y: number): void => {
  const rows = [".#.#.", "#####", ".###.", "..#.."];
  const xi = Math.round(x);
  const yi = Math.round(y);
  for (let r = -1; r <= rows.length; r++)
    for (let k = -1; k <= 5; k++) {
      const on = (rr: number, kk: number) => rows[rr]?.[kk] === "#";
      if (on(r, k)) dst.set(xi + k, yi + r, r === 0 && k === 1 ? C.EYEW : C.RED);
      else if (on(r - 1, k) || on(r + 1, k) || on(r, k - 1) || on(r, k + 1)) dst.set(xi + k, yi + r, C.OUT);
    }
};
