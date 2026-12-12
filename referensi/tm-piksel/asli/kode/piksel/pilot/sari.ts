/**
 * Sprite Bu Sari. Tubuh dibangun dari BAGIAN (part) yang dirasterisasi langsung ke grid piksel
 * pada ukuran aslinya (s = piksel per satuan), jadi tidak pernah ada sprite yang diperbesar buram.
 * Tinggi berdiri 46 satuan: s=1.15 untuk shot lebar (53 px), 2.6 sedang, 3.3 dekat.
 *
 * Urutan gambar di adegan meja:
 *   sariTorso -> meja -> sariArms -> sariHead -> properti (teko/gelas) -> kucing -> sariHands
 * Dua lengan SELALU digambar tepat sekali masing-masing (IK bahu-siku-tangan), jadi tidak ada lengan dobel.
 */
import { C } from "./palette";
import { elbow, part, type Pix, type Pt } from "../kit/pix";

export type Eyes = "open" | "down" | "happy" | "wide";
export type Mouth = "line" | "smile" | "o" | "laugh" | "grin";
export type HandKind = "rest" | "grip" | "flat" | "open";

export type SariFront = {
  x: number;
  y: number; // tanah (telapak kaki)
  s: number;
  dy?: number; // angkat badan (satuan, negatif = naik)
  shrug?: number; // 0..1 bahu naik
  tilt?: number; // geser kepala (satuan)
  eyes: Eyes;
  mouth: Mouth;
  brows?: number; // 0..1 alis naik
  look?: number; // geser bola mata (piksel)
  handL: Pt; // tangan di sisi KIRI layar (tangan kanan Bu Sari)
  handR: Pt; // tangan di sisi KANAN layar
  kindL?: HandKind;
  kindR?: HandKind;
};

/** Panjang lengan atas = lengan bawah (satuan). Jangkauan tangan maksimal 2*ARM dari bahu. */
export const ARM = 7.3;

const U = (p: SariFront, ux: number, uy: number): Pt => [p.x + ux * p.s, p.y + (uy + (p.dy ?? 0)) * p.s];

export const shoulderL = (p: SariFront): Pt => U(p, -6.0, -29.6 - (p.shrug ?? 0) * 1.6);
export const shoulderR = (p: SariFront): Pt => U(p, 6.0, -29.6 - (p.shrug ?? 0) * 1.6);
export const faceCenter = (p: SariFront): Pt => U(p, p.tilt ?? 0, -38 - (p.shrug ?? 0) * 0.6);

/** Badan bawah: gamis, badan, celemek. */
export const sariTorso = (dst: Pix, p: SariFront): void => {
  const sh = (p.shrug ?? 0) * 1.6;
  const dd = Math.max(1, Math.round(p.s * 0.8));
  part(
    dst,
    (m) => {
      m.poly([U(p, -5.6, -20.5), U(p, 5.6, -20.5), U(p, 7.4, -1.5), U(p, -7.4, -1.5)], 1);
    },
    C.BL1,
    C.BL0,
    { dx: dd, dy: 0 },
  );
  // kaki (sandal) di bawah kelim
  for (const sx of [-2.8, 2.8]) part(dst, (m) => m.ell(...U(p, sx, -0.9), 2.1 * p.s, 1.1 * p.s, 1), C.WD2, C.WD0);
  part(
    dst,
    (m) => {
      m.poly([U(p, -7.0, -31.2 - sh), U(p, 7.0, -31.2 - sh), U(p, 5.8, -20), U(p, -5.8, -20)], 1);
      m.ell(...U(p, -6, -29.8 - sh), 1.8 * p.s, 1.8 * p.s, 1);
      m.ell(...U(p, 6, -29.8 - sh), 1.8 * p.s, 1.8 * p.s, 1);
    },
    C.BL1,
    C.BL0,
    { dx: dd, dy: 0 },
  );
  // celemek
  part(
    dst,
    (m) => m.poly([U(p, -4.4, -27.2 - sh * 0.5), U(p, 4.4, -27.2 - sh * 0.5), U(p, 5.2, -20), U(p, 6.2, -6.5), U(p, -6.2, -6.5), U(p, -5.2, -20)], 1),
    C.AP1,
    C.AP0,
    { dx: dd, dy: 1 },
  );
  // tali pinggang dan saku
  dst.seg(...U(p, -5.2, -20.2), ...U(p, 5.2, -20.2), p.s > 1.8 ? 2 : 1, C.AP0);
  if (p.s > 1.8) {
    const a = U(p, -2.6, -16);
    const b = U(p, 2.6, -11.5);
    dst.rect(a[0], a[1], b[0] - a[0], 1, C.AP0);
    dst.rect(a[0], a[1], 1, b[1] - a[1], C.AP0);
    dst.rect(b[0], a[1], 1, b[1] - a[1], C.AP0);
    dst.rect(a[0], b[1], b[0] - a[0] + 1, 1, C.AP0);
  }
};

const handDir = (sh: Pt, h: Pt, s: number, bend: number): { el: Pt; dir: Pt } => {
  const el = elbow(sh, h, ARM * s, ARM * s, bend);
  const d = Math.hypot(h[0] - el[0], h[1] - el[1]) || 1;
  return { el, dir: [(h[0] - el[0]) / d, (h[1] - el[1]) / d] };
};

/** Lengan baju (atas + bawah). Tangan digambar terpisah oleh sariHands. */
export const sariArms = (dst: Pix, p: SariFront): void => {
  const t = 3.3 * p.s;
  const dd = Math.max(1, Math.round(p.s * 0.8));
  for (const side of [-1, 1] as const) {
    const sh = side < 0 ? shoulderL(p) : shoulderR(p);
    const h = side < 0 ? p.handL : p.handR;
    const { el, dir } = handDir(sh, h, p.s, side < 0 ? 1 : -1);
    const wrist: Pt = [h[0] - dir[0] * 1.2 * p.s, h[1] - dir[1] * 1.2 * p.s];
    part(
      dst,
      (m) => {
        m.seg(sh[0], sh[1], el[0], el[1], t, 1);
        m.seg(el[0], el[1], wrist[0], wrist[1], t * 0.92, 1);
      },
      C.BL1,
      C.BL0,
      { dx: dd, dy: 1 },
    );
  }
};

/** Kerudung, wajah, ekspresi. */
export const sariHead = (dst: Pix, p: SariFront): void => {
  const s = p.s;
  const sh = (p.shrug ?? 0) * 1.6;
  const [fx, fy] = faceCenter(p);
  const tl = p.tilt ?? 0;
  const dd = Math.max(1, Math.round(s * 0.8));
  // kerudung: tudung kepala + kain jatuh menutup bahu
  part(
    dst,
    (m) => {
      m.ell(fx - 0.1 * s, fy - 0.8 * s, 6.5 * s, 6.7 * s, 1);
      m.poly([U(p, tl * 0.6 - 5.9, -35.6 - sh * 0.4), U(p, tl * 0.6 + 5.9, -35.6 - sh * 0.4), U(p, 7.6, -30.0 - sh), U(p, -7.6, -30.0 - sh)], 1);
      m.ell(...U(p, 0, -30.2 - sh), 7.6 * s, 1.5 * s, 1);
    },
    C.KR1,
    C.KR0,
    { dx: dd, dy: 1, hi: s > 2 ? C.PINK : undefined },
  );
  // lipatan kain
  if (s > 1.8) {
    dst.seg(...U(p, -4.4, -32.2 - sh), ...U(p, -5.6, -29.6 - sh), 1, C.KR0);
    dst.seg(...U(p, 4.0, -32.4 - sh), ...U(p, 5.0, -29.6 - sh), 1, C.KR0);
  }
  // wajah
  part(dst, (m) => m.ell(fx, fy + 0.5 * s, 5.0 * s, 5.2 * s, 1), C.SK1, C.SK0, { dx: dd, dy: 0 });
  // peniti kerudung di bawah dagu
  dst.set(fx, fy + 6.0 * s, C.LAMP);
  if (s > 1.8) dst.set(fx + 1, fy + 6.0 * s, C.LAMP);

  const big = s > 1.8;
  const look = p.look ?? 0;
  const ey = Math.round(fy + 0.6 * s);
  for (const side of [-1, 1]) {
    const ex = Math.round(fx + side * 1.9 * s);
    // alis
    if (big) {
      const by = Math.round(fy - 1.3 * s - (p.brows ?? 0) * 0.9 * s);
      const bw = Math.round(1.1 * s);
      dst.seg(ex - bw / 2, by + (side < 0 ? 0 : 0), ex + bw / 2, by - ((p.brows ?? 0) > 0.5 ? 1 : 0) * 0, 1, C.SK0);
    }
    if (!big) {
      if (p.eyes === "happy") {
        dst.set(ex - 1, ey, C.OUT);
        dst.set(ex, ey - 1, C.OUT);
        dst.set(ex + 1, ey, C.OUT);
      } else if (p.eyes === "down") dst.set(ex, ey + 1, C.OUT);
      else {
        dst.set(ex, ey, C.OUT);
        dst.set(ex, ey + 1, C.OUT);
      }
      continue;
    }
    const k = Math.round(0.65 * s);
    if (p.eyes === "open") {
      dst.rect(ex - k / 2 + look, ey - k, Math.max(2, k), Math.round(1.3 * s), C.OUT);
      dst.set(ex - k / 2 + look, ey - k, C.EYEW);
    } else if (p.eyes === "down") {
      dst.seg(ex - k, ey, ex + k, ey, 1, C.OUT);
      dst.rect(ex - k / 2 + look, ey + 1, Math.max(2, k), Math.max(1, Math.round(0.5 * s)), C.OUT);
    } else if (p.eyes === "happy") {
      dst.seg(ex - k, ey + 1, ex, ey - k + 1, 1, C.OUT);
      dst.seg(ex, ey - k + 1, ex + k, ey + 1, 1, C.OUT);
    } else {
      part(dst, (m) => m.ell(ex + 0.5, ey, 1.05 * s, 1.3 * s, 1), C.EYEW, C.EYEW);
      dst.rect(ex + look, ey - 1, Math.max(1, Math.round(0.45 * s)), Math.max(2, Math.round(0.8 * s)), C.OUT);
    }
  }
  // pipi merona
  if (big && p.eyes !== "wide") {
    for (const side of [-1, 1]) dst.rect(Math.round(fx + side * 3.1 * s) - 1, Math.round(fy + 2.2 * s), 3, 1, C.PINK);
  }
  // hidung
  if (big) dst.set(fx + 0.4 * s, fy + 1.8 * s, C.SK0);
  // mulut
  const mx = fx;
  const my = Math.round(fy + 3.3 * s);
  if (!big) {
    if (p.mouth === "laugh" || p.mouth === "o") dst.set(mx, my, C.OUT);
    else {
      dst.set(mx - 1, my - 1, C.SK0);
      dst.set(mx, my, C.SK0);
      dst.set(mx + 1, my - 1, C.SK0);
    }
    return;
  }
  const mw = 1.4 * s;
  if (p.mouth === "line") dst.seg(mx - mw * 0.5, my, mx + mw * 0.5, my, 1, C.OUT);
  else if (p.mouth === "smile") {
    dst.seg(mx - mw * 0.75, my - 1, mx - mw * 0.25, my, 1, C.OUT);
    dst.seg(mx - mw * 0.25, my, mx + mw * 0.25, my, 1, C.OUT);
    dst.seg(mx + mw * 0.25, my, mx + mw * 0.75, my - 1, 1, C.OUT);
  } else if (p.mouth === "o") {
    part(dst, (m) => m.ell(mx + 0.5, my + 0.5, 0.7 * s, 0.9 * s, 1), C.COF, C.COF);
  } else {
    // tawa: mulut terbuka bentuk D, lidah merah muda
    const rx = (p.mouth === "laugh" ? 1.5 : 1.2) * s;
    const ry = (p.mouth === "laugh" ? 1.4 : 0.9) * s;
    part(
      dst,
      (m) => {
        m.ell(mx + 0.5, my - 0.5, rx, ry, 1);
        m.rect(mx + 0.5 - rx, my - 0.5 - ry, rx * 2, ry, 0);
      },
      C.COF,
      C.COF,
    );
    dst.ell(mx + 0.5, my + ry * 0.45, rx * 0.55, ry * 0.35, C.RED);
    dst.seg(mx - rx + 1.5, my - 0.5, mx + rx - 0.5, my - 0.5, 1, C.EYEW);
  }
};

/** Tangan: digambar paling akhir supaya selalu di depan benda yang dipegang. */
export const sariHands = (dst: Pix, p: SariFront): void => {
  const s = p.s;
  for (const side of [-1, 1] as const) {
    const sh = side < 0 ? shoulderL(p) : shoulderR(p);
    const h = side < 0 ? p.handL : p.handR;
    const kind = (side < 0 ? p.kindL : p.kindR) ?? "rest";
    const { dir } = handDir(sh, h, s, side < 0 ? 1 : -1);
    drawHand(dst, h, dir, kind, s, side);
  }
};

export const drawHand = (dst: Pix, h: Pt, dir: Pt, kind: HandKind, s: number, side: number): void => {
  const [hx, hy] = h;
  const nx = -dir[1];
  const ny = dir[0];
  part(
    dst,
    (m) => {
      if (kind === "flat") {
        // telapak menelungkup + empat jari menjuntai ke arah ujung tangan
        m.ell(hx, hy, 2.0 * s, 1.5 * s, 1);
        for (const k of [-1.2, -0.4, 0.4, 1.2]) m.ell(hx + dir[0] * 1.7 * s + nx * k * s, hy + dir[1] * 1.7 * s + ny * k * s + 0.5 * s, 0.55 * s, 0.9 * s, 1);
      }
      else if (kind === "grip") m.ell(hx, hy, 1.7 * s, 1.9 * s, 1);
      else m.ell(hx, hy, 1.9 * s, 1.7 * s, 1);
      if (kind === "open") {
        // telapak terbuka: tiga jari ke atas
        for (const k of [-1, 0, 1]) m.ell(hx + k * 0.95 * s, hy - 1.8 * s, 0.5 * s, 0.9 * s, 1);
        m.ell(hx - side * 1.9 * s, hy - 0.4 * s, 0.55 * s, 0.8 * s, 1);
      }
    },
    C.SK1,
    C.SK0,
    { dx: Math.max(1, Math.round(s * 0.6)), dy: 1 },
  );
  if (s < 1.8) return;
  if (kind === "grip") {
    // jari melingkar: garis melintang
    for (const k of [-0.6, 0.4]) dst.seg(hx - 1.2 * s, hy + k * s, hx + 1.1 * s, hy + k * s, 1, C.SK0);
  } else if (kind === "flat") {
    for (const k of [-0.8, 0, 0.8]) {
      const ax = hx + dir[0] * 1.9 * s + nx * k * s;
      const ay = hy + dir[1] * 1.9 * s + ny * k * s + 0.6 * s;
      dst.seg(ax, ay, ax - dir[0] * 1.0 * s, ay - dir[1] * 1.0 * s, 1, C.SK0);
    }
  } else if (kind === "rest") {
    for (const k of [-0.5, 0.5]) {
      const ax = hx + dir[0] * 1.6 * s + nx * k * s;
      const ay = hy + dir[1] * 1.6 * s + ny * k * s;
      dst.seg(ax, ay, ax - dir[0] * 0.9 * s, ay - dir[1] * 0.9 * s, 1, C.SK0);
    }
  }
};

// ---------------------------------------------------------------------------------------------
// Bu Sari dari samping (shot lebar): jalan dan mendorong. Menghadap ke kanan.

export type SariSide = {
  x: number;
  y: number;
  s: number;
  step: number; // 0..3 fase langkah
  lean: number; // 0..1 condong mendorong
  handF?: Pt; // target tangan depan (kalau mendorong)
  handB?: Pt;
};

const FEET: readonly (readonly [number, number, number, number])[] = [
  // [xDepan, angkatDepan, xBelakang, angkatBelakang]
  [3.6, 0, -2.6, 0],
  [1.0, 0.0, 0.2, 1.2],
  [-2.4, 0, 3.4, 0],
  [0.4, 1.2, 1.2, 0],
];

export const sariSide = (dst: Pix, p: SariSide): void => {
  const s = p.s;
  const st = FEET[p.step % 4];
  const bob = p.step % 2 === 1 ? -0.8 : 0;
  const lean = p.lean;
  const V = (ux: number, uy: number): Pt => {
    // condong: makin ke atas makin maju
    const k = Math.max(0, (-uy - 18) / 20);
    return [p.x + (ux + lean * 6 * k) * s, p.y + (uy + bob * (uy < -18 ? 1 : 0)) * s];
  };
  const sw = (st[0] + st[2]) * 0.15;
  const shoulder = V(0.2, -28.8);
  const handF = p.handF ?? V(0.6 + (st[2] - 0.4) * 0.9, -19.5);
  const handB = p.handB ?? V(0.6 + (st[0] - 0.4) * 0.9, -19.8);
  const L = 6.4 * s;

  // lengan belakang (di balik badan), lebih gelap
  const elB = elbow(shoulder, handB, L, L, -1);
  part(
    dst,
    (m) => {
      m.seg(shoulder[0], shoulder[1], elB[0], elB[1], 2.6 * s, 1);
      m.seg(elB[0], elB[1], handB[0], handB[1], 2.4 * s, 1);
    },
    C.BL0,
    C.BL0,
  );
  // kaki
  const fb = V(st[2], -0.9 - st[3]);
  const ff = V(st[0], -0.9 - st[1]);
  part(dst, (m) => m.ell(fb[0] + 0.6 * s, fb[1], 2.2 * s, 1.1 * s, 1), C.WD1, C.WD0);
  part(dst, (m) => m.ell(ff[0] + 0.6 * s, ff[1], 2.2 * s, 1.1 * s, 1), C.WD2, C.WD0);
  // gamis
  part(
    dst,
    (m) => m.poly([V(-3.6, -20.5), V(3.8, -20.5), V(5.0 + sw, -1.8), V(-4.8 + sw, -1.8)], 1),
    C.BL1,
    C.BL0,
    { dx: 1, dy: 0 },
  );
  // badan
  part(dst, (m) => m.poly([V(-3.4, -31), V(3.8, -31), V(3.8, -20), V(-3.4, -20)], 1), C.BL1, C.BL0, { dx: 1, dy: 0 });
  // celemek (sisi depan)
  part(dst, (m) => m.poly([V(1.6, -27.5), V(4.4, -27.5), V(5.4 + sw, -6.5), V(1.8 + sw, -6.5)], 1), C.AP1, C.AP0, { dx: 1, dy: 0 });
  dst.seg(...V(-3.4, -20.3), ...V(4.4, -20.3), 1, C.AP0);
  // kerudung
  const hc = V(1.2 + lean * 0.6, -38);
  part(
    dst,
    (m) => {
      m.ell(hc[0] - 0.8 * s, hc[1] - 0.6 * s, 5.6 * s, 6.0 * s, 1);
      m.poly([[hc[0] - 6 * s, hc[1]], [hc[0] + 3 * s, hc[1] + 3 * s], V(4.6, -27.4), V(-4.8, -27.0)], 1);
    },
    C.KR1,
    C.KR0,
  );
  // wajah samping
  part(dst, (m) => m.ell(hc[0] + 1.5 * s, hc[1] + 0.5 * s, 3.4 * s, 4.3 * s, 1), C.SK1, C.SK0, { dx: 1, dy: 1 });
  dst.set(hc[0] + 4.9 * s, hc[1] + 0.6 * s, C.SK1); // hidung
  dst.set(hc[0] + 2.8 * s, hc[1] - 0.4 * s, C.OUT); // mata
  dst.set(hc[0] + 2.8 * s, hc[1] + 0.6 * s, C.OUT);
  dst.set(hc[0] + 3.6 * s, hc[1] + 2.7 * s, C.SK0); // mulut
  // tangan belakang: menempel di pintu, jadi digambar di depan kerudung
  part(dst, (m) => m.ell(handB[0], handB[1], 1.6 * s, 1.5 * s, 1), C.SK0, C.SK0);
  // lengan depan
  const elF = elbow(shoulder, handF, L, L, -1);
  part(
    dst,
    (m) => {
      m.seg(shoulder[0], shoulder[1], elF[0], elF[1], 2.6 * s, 1);
      m.seg(elF[0], elF[1], handF[0], handF[1], 2.4 * s, 1);
    },
    C.BL1,
    C.BL0,
  );
  part(dst, (m) => m.ell(handF[0], handF[1], 1.7 * s, 1.6 * s, 1), C.SK1, C.SK0);
};
