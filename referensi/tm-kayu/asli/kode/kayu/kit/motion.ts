/**
 * Gerak mainan: semua dihitung dari nomor frame.
 * Mainan kayu tidak bergerak seperti makhluk hidup: ia meloncat kecil, bergoyang di rodanya,
 * dan roda berputar tepat sesuai jarak tempuh (tidak tergelincir).
 */
import { Easing } from "remotion";
import { ramp } from "../../../core/ease";

export type V3 = [number, number, number];

export const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const mul = (a: V3, s: number): V3 => [a[0] * s, a[1] * s, a[2] * s];
export const mix = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
export const len = (a: V3) => Math.hypot(a[0], a[1], a[2]);
export const norm = (a: V3): V3 => mul(a, 1 / (len(a) || 1));

/** Arah hadap (yaw) untuk vektor arah di bidang meja. Sumbu depan lokal mainan = +z. */
export const yawOf = (d: V3) => Math.atan2(d[0], d[2]);
/** Kanan dari arah d (dilihat dari atas). */
export const rightOf = (d: V3): V3 => [-d[2], 0, d[0]];

export { ramp };
export const easeOut = Easing.out(Easing.cubic);
export const easeBack = Easing.out(Easing.back(1.8));

/** Loncatan parabola antara frame a dan a+dur. */
export const hop = (f: number, a: number, dur: number, h: number) => {
  const t = (f - a) / dur;
  return t <= 0 || t >= 1 ? 0 : h * 4 * t * (1 - t);
};

/** Loncatan beruntun: n kali loncat mulai frame a. */
export const hops = (f: number, a: number, dur: number, h: number, n: number) => {
  let y = 0;
  for (let i = 0; i < n; i++) y += hop(f, a + i * dur, dur, h * (1 - i * 0.18));
  return y;
};

/** Pantulan penyok-pulih (squash) sesudah mendarat: 1 = normal. */
export const squash = (f: number, a: number, amt = 0.14) => {
  const t = f - a;
  if (t < 0 || t > 16) return 1;
  return 1 - amt * Math.exp(-t * 0.28) * Math.cos(t * 0.75);
};

/** Bezier kuadrat dan turunannya. */
export const bez = (a: V3, c: V3, b: V3, t: number): V3 => {
  const u = 1 - t;
  return add(add(mul(a, u * u), mul(c, 2 * u * t)), mul(b, t * t));
};
export const bezD = (a: V3, c: V3, b: V3, t: number): V3 => add(mul(sub(c, a), 2 * (1 - t)), mul(sub(b, c), 2 * t));
export const bezLen = (a: V3, c: V3, b: V3) => {
  let L = 0;
  let p = a;
  for (let i = 1; i <= 24; i++) {
    const q = bez(a, c, b, i / 24);
    L += len(sub(q, p));
    p = q;
  }
  return L;
};

/** Kedip mata: 0 = terbuka, 1 = tertutup. Deterministik dari frame dan seed angka. */
export const blink = (f: number, seed: number) => {
  const period = 70 + (seed * 23) % 40;
  const t = (f + seed * 31) % period;
  return t < 5 ? Math.sin((t / 5) * Math.PI) : 0;
};

/** Paruh terbuka saat "kwek": 0..1, beberapa kali buka-tutup mulai frame a. */
export const quack = (f: number, a: number, n = 2, every = 7) => {
  const t = f - a;
  if (t < 0 || t > n * every) return 0;
  return Math.sin(((t % every) / every) * Math.PI);
};
