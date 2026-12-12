import { noise2D } from "@remotion/noise";
import { random } from "remotion";

/** Titik [x, y] dalam piksel kanvas 1080x1920. */
export type Pt = [number, number];

const dist = (a: Pt, b: Pt) => Math.hypot(b[0] - a[0], b[1] - a[1]);

export const lengthOf = (pts: Pt[]): number => {
  let s = 0;
  for (let i = 1; i < pts.length; i++) s += dist(pts[i - 1], pts[i]);
  return s;
};

/** Titik rapat tiap `step` px supaya goyangan tangan bisa ditambahkan. */
export const resample = (pts: Pt[], step = 9): Pt[] => {
  const out: Pt[] = [pts[0]];
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1];
    const b = pts[i];
    const n = Math.max(1, Math.ceil(dist(a, b) / step));
    for (let k = 1; k <= n; k++) out.push([a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n]);
  }
  return out;
};

/** Goyangan tangan: geser tiap titik tegak lurus garis memakai noise halus. */
export const wobble = (pts: Pt[], seed: string, amp = 2.6, freq = 0.011): Pt[] => {
  let s = 0;
  return pts.map((p, i) => {
    if (i > 0) s += dist(pts[i - 1], p);
    const a = pts[Math.max(0, i - 1)];
    const b = pts[Math.min(pts.length - 1, i + 1)];
    const len = dist(a, b) || 1;
    const nx = -(b[1] - a[1]) / len;
    const ny = (b[0] - a[0]) / len;
    const o = noise2D(seed, s * freq, 0.5) * amp;
    return [p[0] + nx * o, p[1] + ny * o];
  });
};

/** Garis lurus buatan tangan. */
export const line = (a: Pt, b: Pt, seed: string, amp = 2.4): Pt[] => wobble(resample([a, b]), seed, amp);

/** Garis patah buatan tangan lewat beberapa titik. */
export const poly = (pts: Pt[], seed: string, amp = 2.4): Pt[] => wobble(resample(pts), seed, amp);

/** Busur (sudut dalam radian, 0 = kanan, searah jarum jam karena y ke bawah). */
export const arc = (cx: number, cy: number, r: number, a0: number, a1: number, seed: string, amp = 0.03): Pt[] => {
  const n = Math.max(8, Math.ceil((Math.abs(a1 - a0) * r) / 9));
  const out: Pt[] = [];
  for (let i = 0; i <= n; i++) {
    const u = i / n;
    const a = a0 + (a1 - a0) * u;
    const rr = r * (1 + noise2D(seed, u * 2.2, 3.1) * amp);
    out.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]);
  }
  return out;
};

/** Lingkaran tangan: mulai di sudut acak, sedikit kelewatan, jari-jari ujung beda sedikit. */
export const circle = (cx: number, cy: number, r: number, seed: string, over = 0.35): Pt[] => {
  const a0 = random(seed + "a") * Math.PI * 2;
  const pts = arc(cx, cy, r, a0, a0 + Math.PI * 2 + over, seed, 0.035);
  const n = pts.length - 1;
  return pts.map((p, i) => {
    const k = 1 + 0.05 * (i / n - 0.5);
    return [cx + (p[0] - cx) * k, cy + (p[1] - cy) * k];
  });
};

/** Gelombang cahaya dari a ke b: amplitudo dan panjang gelombang dalam px. */
export const wave = (a: Pt, b: Pt, amp: number, period: number, seed: string, phase = 0): Pt[] => {
  const L = dist(a, b);
  const ux = (b[0] - a[0]) / L;
  const uy = (b[1] - a[1]) / L;
  const n = Math.ceil(L / 5);
  const out: Pt[] = [];
  for (let i = 0; i <= n; i++) {
    const s = (L * i) / n;
    const o = Math.sin((s / period) * Math.PI * 2 + phase) * amp;
    out.push([a[0] + ux * s - uy * o, a[1] + uy * s + ux * o]);
  }
  return wobble(out, seed, 1.2, 0.02);
};

/** Dua sayap mata panah di ujung `pts`. */
export const arrowWings = (pts: Pt[], size = 26, spread = 0.5): [Pt[], Pt[]] => {
  const e = pts[pts.length - 1];
  const p = pts[Math.max(0, pts.length - 4)];
  const ang = Math.atan2(e[1] - p[1], e[0] - p[0]);
  const w1: Pt = [e[0] - Math.cos(ang - spread) * size, e[1] - Math.sin(ang - spread) * size];
  const w2: Pt = [e[0] - Math.cos(ang + spread) * size, e[1] - Math.sin(ang + spread) * size];
  return [
    [w1, e],
    [w2, e],
  ];
};

/** Titik pada fraksi f (0..1) sepanjang garis. */
export const pointAt = (pts: Pt[], f: number): Pt => {
  if (f <= 0) return pts[0];
  const total = lengthOf(pts);
  let target = total * Math.min(1, f);
  for (let i = 1; i < pts.length; i++) {
    const d = dist(pts[i - 1], pts[i]);
    if (d >= target) {
      const u = d === 0 ? 0 : target / d;
      return [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * u, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * u];
    }
    target -= d;
  }
  return pts[pts.length - 1];
};

/** Potongan awal garis sampai fraksi f (dipakai untuk garis putus-putus). */
export const slice = (pts: Pt[], f: number): Pt[] => {
  if (f >= 1) return pts;
  const total = lengthOf(pts);
  let target = total * Math.max(0, f);
  const out: Pt[] = [pts[0]];
  for (let i = 1; i < pts.length; i++) {
    const d = dist(pts[i - 1], pts[i]);
    if (d >= target) {
      out.push(pointAt([pts[i - 1], pts[i]], d === 0 ? 0 : target / d));
      return out;
    }
    out.push(pts[i]);
    target -= d;
  }
  return out;
};

/** "Line boil": tiap `every` frame garis bergetar sedikit, seperti digambar ulang. */
export const boil = (pts: Pt[], frame: number, seed: string, amp = 1.1, every = 4): Pt[] => {
  if (amp <= 0) return pts;
  const k = Math.floor(frame / every);
  const dx = (random(`${seed}-bx-${k}`) - 0.5) * amp * 2;
  const dy = (random(`${seed}-by-${k}`) - 0.5) * amp * 2;
  return pts.map((p, i) => [p[0] + dx + noise2D(`${seed}-${k}`, i * 0.07, 0) * amp, p[1] + dy + noise2D(`${seed}-${k}`, 0, i * 0.07) * amp]);
};

/**
 * Arsiran zig-zag di dalam poligon cembung: garis sejajar bersudut `deg`, jarak `gap` px,
 * disambung bolak-balik menjadi satu goresan (begitulah guru mengarsir dengan kapur).
 */
export const hatch = (shape: Pt[], deg: number, gap: number, seed: string): Pt[] => {
  const a = (deg * Math.PI) / 180;
  const d: Pt = [Math.cos(a), Math.sin(a)];
  const n: Pt = [-d[1], d[0]];
  const proj = shape.map((p) => p[0] * n[0] + p[1] * n[1]);
  const lo = Math.min(...proj);
  const hi = Math.max(...proj);
  const out: Pt[] = [];
  let flip = false;
  for (let off = lo + gap * 0.5; off < hi; off += gap) {
    const hits: Pt[] = [];
    for (let i = 0; i < shape.length; i++) {
      const p = shape[i];
      const q = shape[(i + 1) % shape.length];
      const dp = p[0] * n[0] + p[1] * n[1] - off;
      const dq = q[0] * n[0] + q[1] * n[1] - off;
      if (dp === dq || dp * dq > 0) continue;
      const u = dp / (dp - dq);
      hits.push([p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u]);
    }
    if (hits.length < 2) continue;
    hits.sort((h1, h2) => h1[0] * d[0] + h1[1] * d[1] - (h2[0] * d[0] + h2[1] * d[1]));
    const s = hits[0];
    const e = hits[hits.length - 1];
    if (flip) out.push(e, s);
    else out.push(s, e);
    flip = !flip;
  }
  if (out.length < 2) return shape.slice(0, 2);
  return wobble(resample(out, 12), seed, 1.6, 0.03);
};

/** Poligon lingkaran (untuk arsiran di dalam bulatan). */
export const ring = (cx: number, cy: number, r: number, n = 18): Pt[] =>
  Array.from({ length: n }, (_, i) => [cx + Math.cos((i / n) * Math.PI * 2) * r, cy + Math.sin((i / n) * Math.PI * 2) * r] as Pt);

export const pathD =(pts: Pt[]): string =>
  pts.map((p, i) => `${i === 0 ? "M" : "L"}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join("");

export const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
