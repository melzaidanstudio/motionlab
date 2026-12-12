/** Alat hitung deterministik: acak dari seed, IK dua tulang, bezier, path halus. Tanpa Math.random. */
import { Easing, interpolate } from "remotion";

export type P = { x: number; y: number };

/** Acak 0..1 yang selalu sama untuk n yang sama. */
export const hash = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerpP = (a: P, b: P, t: number): P => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
/** Puncak segitiga 0..1 di frame a, lebar w. */
export const pulse = (f: number, a: number, w: number) => Math.max(0, 1 - Math.abs(f - a) / w);
/** 0..1 dengan easing "pop" (lewat sedikit lalu balik) — gerak khas kartun. */
export const pop = (f: number, a: number, d = 8) =>
  interpolate(f, [a, a + d], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.back(2.2)) });
/** Anim "on twos": nomor frame dibulatkan supaya terasa digambar tangan. */
export const twos = (f: number, n = 2) => Math.floor(f / n) * n;

/** IK dua tulang: bahu s, tangan h, panjang l1/l2, bend +1/-1 = arah tekuk siku/lutut. */
export const ik = (s: P, h: P, l1: number, l2: number, bend: number): { e: P; h: P } => {
  const dx = h.x - s.x;
  const dy = h.y - s.y;
  let d = Math.hypot(dx, dy);
  const a = Math.atan2(dy, dx);
  d = Math.min(Math.max(d, 1), l1 + l2 - 0.5);
  const c = clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1);
  const ang = a + bend * Math.acos(c);
  return { e: { x: s.x + l1 * Math.cos(ang), y: s.y + l1 * Math.sin(ang) }, h: { x: s.x + d * Math.cos(a), y: s.y + d * Math.sin(a) } };
};

/** Titik dan arah pada bezier kuadrat p0 -> (c) -> p1. */
export const qPoint = (p0: P, c: P, p1: P, t: number): P => ({
  x: (1 - t) * (1 - t) * p0.x + 2 * (1 - t) * t * c.x + t * t * p1.x,
  y: (1 - t) * (1 - t) * p0.y + 2 * (1 - t) * t * c.y + t * t * p1.y,
});
export const qAngle = (p0: P, c: P, p1: P, t: number) => {
  const dx = 2 * (1 - t) * (c.x - p0.x) + 2 * t * (p1.x - c.x);
  const dy = 2 * (1 - t) * (c.y - p0.y) + 2 * t * (p1.y - c.y);
  return (Math.atan2(dy, dx) * 180) / Math.PI;
};

/** Path halus (Catmull-Rom -> bezier) melewati semua titik. Dipakai untuk garis pantai, awan, pulau. */
export const smooth = (pts: P[], closed = true): string => {
  const n = pts.length;
  const at = (i: number) => (closed ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))]);
  let d = `M${pts[0].x.toFixed(1)},${pts[0].y.toFixed(1)}`;
  const last = closed ? n : n - 1;
  for (let i = 0; i < last; i++) {
    const p0 = at(i - 1);
    const p1 = at(i);
    const p2 = at(i + 1);
    const p3 = at(i + 2);
    const c1 = { x: p1.x + (p2.x - p0.x) / 6, y: p1.y + (p2.y - p0.y) / 6 };
    const c2 = { x: p2.x - (p3.x - p1.x) / 6, y: p2.y - (p3.y - p1.y) / 6 };
    d += ` C${c1.x.toFixed(1)},${c1.y.toFixed(1)} ${c2.x.toFixed(1)},${c2.y.toFixed(1)} ${p2.x.toFixed(1)},${p2.y.toFixed(1)}`;
  }
  return closed ? d + "Z" : d;
};

/** Gumpalan/pulau acak tapi tetap (dari seed): n titik di sekitar elips rx, ry. */
export const blob = (cx: number, cy: number, rx: number, ry: number, seed: number, n = 9, rough = 0.22): string =>
  smooth(
    Array.from({ length: n }, (_, i) => {
      const a = (i / n) * Math.PI * 2;
      const k = 1 - rough / 2 + rough * hash(seed * 31 + i);
      return { x: cx + Math.cos(a) * rx * k, y: cy + Math.sin(a) * ry * k };
    }),
  );
