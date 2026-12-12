/**
 * Geometri garis tangan. Semua gambar papan adalah daftar titik [x, y] di koordinat PAPAN (dunia), bukan layar.
 * Goyangan tangan memakai noise deterministik (tanpa Math.random), jadi tiap render sama persis.
 */
import { noise2D } from "@remotion/noise";
import { random } from "remotion";

export type Pt = [number, number];

export const dist = (a: Pt, b: Pt) => Math.hypot(b[0] - a[0], b[1] - a[1]);
export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
/** Acak 0..1 deterministik dari seed. */
export const hash = (seed: string | number) => random(String(seed));

export const lengthOf = (pts: Pt[]): number => {
  let s = 0;
  for (let i = 1; i < pts.length; i++) s += dist(pts[i - 1], pts[i]);
  return s;
};

/** Titik pada fraksi p (0..1) sepanjang garis. */
export const pointAt = (pts: Pt[], p: number): Pt => {
  if (pts.length === 1) return pts[0];
  const L = lengthOf(pts) * clamp01(p);
  let acc = 0;
  for (let i = 1; i < pts.length; i++) {
    const d = dist(pts[i - 1], pts[i]);
    if (acc + d >= L) {
      const u = d ? (L - acc) / d : 0;
      return [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * u, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * u];
    }
    acc += d;
  }
  return pts[pts.length - 1];
};

/** Potong garis sampai fraksi p. */
export const slice = (pts: Pt[], p: number): Pt[] => {
  if (p >= 1) return pts;
  const L = lengthOf(pts) * clamp01(p);
  const out: Pt[] = [pts[0]];
  let acc = 0;
  for (let i = 1; i < pts.length; i++) {
    const d = dist(pts[i - 1], pts[i]);
    if (acc + d >= L) {
      out.push(pointAt([pts[i - 1], pts[i]], d ? (L - acc) / d : 0));
      return out;
    }
    out.push(pts[i]);
    acc += d;
  }
  return out;
};

export const pathD = (pts: Pt[]): string => (pts.length ? "M" + pts.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(" L") : "");

/** Titik rapat tiap `step` px supaya goyangan tangan bisa ditambahkan. */
export const resample = (pts: Pt[], step = 8): Pt[] => {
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
export const wobble = (pts: Pt[], seed: string, amp = 2.2, freq = 0.012): Pt[] => {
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

/** Kurva halus (Catmull-Rom) lewat titik kontrol, lalu goyangan tangan. Paling sering dipakai. */
export const curve = (ctrl: Pt[], seed: string, amp = 2): Pt[] => {
  if (ctrl.length < 3) return wobble(resample(ctrl), seed, amp);
  const out: Pt[] = [];
  for (let i = 0; i < ctrl.length - 1; i++) {
    const p0 = ctrl[Math.max(0, i - 1)];
    const p1 = ctrl[i];
    const p2 = ctrl[i + 1];
    const p3 = ctrl[Math.min(ctrl.length - 1, i + 2)];
    const n = Math.max(4, Math.ceil(dist(p1, p2) / 8));
    for (let k = 0; k < n; k++) {
      const t = k / n;
      const t2 = t * t;
      const t3 = t2 * t;
      const f = (a: number, b: number, c: number, d: number) =>
        0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3);
      out.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])]);
    }
  }
  out.push(ctrl[ctrl.length - 1]);
  return wobble(out, seed, amp);
};

/** Garis lurus buatan tangan. */
export const line = (a: Pt, b: Pt, seed: string, amp = 1.8): Pt[] => wobble(resample([a, b]), seed, amp);
/** Garis patah lewat beberapa titik (sudut tajam). */
export const poly = (pts: Pt[], seed: string, amp = 1.8): Pt[] => wobble(resample(pts), seed, amp);

/** Busur. Sudut radian, 0 = kanan, searah jarum jam (y ke bawah). rx/ry boleh beda (elips). */
export const arc = (cx: number, cy: number, rx: number, a0: number, a1: number, seed: string, ry = rx, amp = 0.025): Pt[] => {
  const n = Math.max(10, Math.ceil((Math.abs(a1 - a0) * Math.max(rx, ry)) / 7));
  const out: Pt[] = [];
  for (let i = 0; i <= n; i++) {
    const u = i / n;
    const a = a0 + (a1 - a0) * u;
    const k = 1 + noise2D(seed, u * 2.2, 3.1) * amp;
    out.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]);
  }
  return out;
};

/** Lingkaran/elips tangan: mulai di sudut acak, sedikit kelewatan seperti digambar sekali sapu. */
export const circle = (cx: number, cy: number, r: number, seed: string, ry = r, over = 0.3): Pt[] => {
  const a0 = -Math.PI / 2 - 0.6 + hash(seed + "a") * 1.2;
  return arc(cx, cy, r, a0, a0 + Math.PI * 2 + over, seed, ry, 0.03);
};

/** Persegi panjang tangan (satu sapuan, sudut sedikit membulat). */
export const box = (x: number, y: number, w: number, h: number, seed: string): Pt[] =>
  poly([[x, y], [x + w, y + 1], [x + w - 1, y + h], [x + 1, y + h - 1], [x, y + 3]], seed);

/** Geser semua titik. */
export const shift = (pts: Pt[], dx: number, dy: number): Pt[] => pts.map((p) => [p[0] + dx, p[1] + dy]);
/** Skala terhadap titik pusat. */
export const scaleAt = (pts: Pt[], cx: number, cy: number, s: number): Pt[] => pts.map((p) => [cx + (p[0] - cx) * s, cy + (p[1] - cy) * s]);
