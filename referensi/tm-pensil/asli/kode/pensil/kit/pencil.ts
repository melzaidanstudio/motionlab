/**
 * Geometri pensil: titik, goyangan tangan, garis halus, dan "boil" (garis yang digambar ulang tiap 2 frame).
 * Semua acak berasal dari random(seed) Remotion, tidak pernah Math.random().
 */
import { random } from "remotion";

export type P = readonly [number, number];

/** Warna grafit dan kertas. */
export const GRAPHITE = "#2a2a30";
export const GRAPHITE_SOFT = "#4a4a52";
export const PAPER = "#ece7dc";
export const PAPER_LIGHT = "#f4f0e8";

/**
 * Kunci boil: garis digambar ulang "on twos" (tiap 2 frame) dan berputar di 3 gambar,
 * seperti animator yang menjiplak ulang gambarnya. `hold` 2 = on twos.
 */
export const boilKey = (frame: number, hold = 2, cycle = 3): number => Math.floor(frame / hold) % cycle;

export const rand = (seed: string): number => random(seed);
export const sr = (seed: string, amp: number): number => (random(seed) - 0.5) * 2 * amp;

/** Pecah polyline jadi titik-titik berjarak ~step supaya goyangan tangan merata. */
export const resample = (pts: readonly P[], step: number, closed = false): P[] => {
  const src = closed ? [...pts, pts[0]] : [...pts];
  const out: P[] = [];
  for (let i = 0; i < src.length - 1; i++) {
    const [ax, ay] = src[i];
    const [bx, by] = src[i + 1];
    const len = Math.hypot(bx - ax, by - ay);
    const n = Math.max(1, Math.round(len / step));
    for (let k = 0; k < n; k++) out.push([ax + ((bx - ax) * k) / n, ay + ((by - ay) * k) / n]);
  }
  if (!closed) out.push(src[src.length - 1]);
  return out;
};

/** Goyang tiap titik sedikit. Ujung garis digoyang lebih kecil supaya sambungan tetap rapi. */
export const wobble = (pts: readonly P[], seed: string, amp: number): P[] =>
  pts.map((p, i) => {
    const edge = i === 0 || i === pts.length - 1 ? 0.4 : 1;
    return [p[0] + sr(`${seed}x${i}`, amp * edge), p[1] + sr(`${seed}y${i}`, amp * edge)] as P;
  });

/** Catmull-Rom ke kurva Bezier: garis tangan yang luwes. */
export const smooth = (pts: readonly P[], closed = false): string => {
  if (pts.length < 2) return "";
  const n = pts.length;
  const get = (i: number): P => (closed ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))]);
  let d = `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
  const last = closed ? n : n - 1;
  for (let i = 0; i < last; i++) {
    const p0 = get(i - 1);
    const p1 = get(i);
    const p2 = get(i + 1);
    const p3 = get(i + 2);
    const c1x = p1[0] + (p2[0] - p0[0]) / 6;
    const c1y = p1[1] + (p2[1] - p0[1]) / 6;
    const c2x = p2[0] - (p3[0] - p1[0]) / 6;
    const c2y = p2[1] - (p3[1] - p1[1]) / 6;
    d += ` C${c1x.toFixed(1)} ${c1y.toFixed(1)} ${c2x.toFixed(1)} ${c2y.toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
  }
  return closed ? d + " Z" : d;
};

/** Garis lurus sederhana (dipakai untuk bentuk tertutup di clipPath). */
export const poly = (pts: readonly P[], closed = true): string =>
  pts.map((p, i) => `${i ? "L" : "M"}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(" ") + (closed ? " Z" : "");

/** Titik-titik elips (atau busur), bisa diputar. */
export const ellipse = (cx: number, cy: number, rx: number, ry: number, n = 28, start = 0, sweep = Math.PI * 2, rot = 0): P[] => {
  const out: P[] = [];
  const cr = Math.cos(rot);
  const sn = Math.sin(rot);
  const closedFull = Math.abs(sweep) >= Math.PI * 2 - 1e-6;
  const count = closedFull ? n : n + 1;
  for (let i = 0; i < count; i++) {
    const a = start + (sweep * i) / n;
    const x = Math.cos(a) * rx;
    const y = Math.sin(a) * ry;
    out.push([cx + x * cr - y * sn, cy + x * sn + y * cr]);
  }
  return out;
};

export const rect = (x: number, y: number, w: number, h: number): P[] => [
  [x, y],
  [x + w, y],
  [x + w, y + h],
  [x, y + h],
];

export const lerpP = (a: P, b: P, t: number): P => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

export const bbox = (pts: readonly P[]): { x: number; y: number; w: number; h: number } => {
  let x0 = Infinity;
  let y0 = Infinity;
  let x1 = -Infinity;
  let y1 = -Infinity;
  for (const [x, y] of pts) {
    x0 = Math.min(x0, x);
    y0 = Math.min(y0, y);
    x1 = Math.max(x1, x);
    y1 = Math.max(y1, y);
  }
  return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
};

/** Geser dan skala sekumpulan titik (untuk menaruh bagian tubuh). */
export const place = (pts: readonly P[], dx: number, dy: number, s = 1, rot = 0): P[] => {
  const c = Math.cos(rot);
  const n = Math.sin(rot);
  return pts.map(([x, y]) => [dx + (x * c - y * n) * s, dy + (x * n + y * c) * s] as P);
};

/** id aman untuk clipPath / filter dari seed bebas. */
export const safeId = (s: string): string => "p" + s.replace(/[^a-zA-Z0-9_-]/g, "_");


/** Contoh titik dari kurva Catmull-Rom yang melewati `pts` (untuk fitur organik: kelopak, alis, bibir). */
export const spline = (pts: readonly P[], perSeg = 8): P[] => {
  const n = pts.length;
  if (n < 3) return [...pts];
  const get = (i: number): P => pts[Math.max(0, Math.min(n - 1, i))];
  const out: P[] = [];
  for (let i = 0; i < n - 1; i++) {
    const p0 = get(i - 1);
    const p1 = get(i);
    const p2 = get(i + 1);
    const p3 = get(i + 2);
    for (let k = 0; k < perSeg; k++) {
      const t = k / perSeg;
      const t2 = t * t;
      const t3 = t2 * t;
      const f = (a: number, b: number, c: number, d: number) =>
        0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3);
      out.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])]);
    }
  }
  out.push(pts[n - 1]);
  return out;
};