/** Alat hitung deterministik (tanpa Math.random): acak dari seed, putar titik, IK dua tulang, campur warna. */
import { lerp } from "../../../core/ease";

/** Acak 0..1 yang selalu sama untuk n yang sama. Pakai ini, jangan Math.random(). */
export const hash = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
export type P = { x: number; y: number };
export const rot = (p: P, c: P, deg: number): P => {
  const r = (deg * Math.PI) / 180;
  const dx = p.x - c.x;
  const dy = p.y - c.y;
  return { x: c.x + dx * Math.cos(r) - dy * Math.sin(r), y: c.y + dx * Math.sin(r) + dy * Math.cos(r) };
};
export const ik = (s: P, h: P, l1: number, l2: number, bend: number): { e: P; h: P } => {
  const dx = h.x - s.x;
  const dy = h.y - s.y;
  let d = Math.hypot(dx, dy);
  const a = Math.atan2(dy, dx);
  d = Math.min(Math.max(d, 1), l1 + l2 - 0.5);
  const c = Math.min(1, Math.max(-1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d)));
  const ang = a + bend * Math.acos(c);
  return {
    e: { x: s.x + l1 * Math.cos(ang), y: s.y + l1 * Math.sin(ang) },
    h: { x: s.x + d * Math.cos(a), y: s.y + d * Math.sin(a) },
  };
};
export const hex = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
export const mixC = (a: string, b: string, t: number) => {
  const A = hex(a);
  const B = hex(b);
  return "#" + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, "0")).join("");
};
export const mixP = (a: P, b: P, t: number): P => ({ x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t) });
export const pulse = (f: number, a: number, w: number) => Math.max(0, 1 - Math.abs(f - a) / w);
