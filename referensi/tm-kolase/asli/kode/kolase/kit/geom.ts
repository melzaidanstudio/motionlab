import { rnd } from "./motion";

export type Pt = [number, number];

export const poly = (pts: readonly Pt[], close = true) =>
  pts.map((p, i) => `${i ? "L" : "M"}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(" ") + (close ? " Z" : "");

/** Kurva halus melewati titik-titik (Catmull-Rom -> Bezier). */
export const smoothPath = (pts: readonly Pt[], close = false) => {
  if (pts.length < 2) return "";
  const P = close ? [pts[pts.length - 1], ...pts, pts[0], pts[1]] : [pts[0], ...pts, pts[pts.length - 1]];
  let d = `M${P[1][0].toFixed(1)} ${P[1][1].toFixed(1)}`;
  const n = close ? pts.length : pts.length - 1;
  for (let i = 1; i <= n; i++) {
    const p0 = P[i - 1], p1 = P[i], p2 = P[i + 1], p3 = P[i + 2];
    const c1: Pt = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2: Pt = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${c1[0].toFixed(1)} ${c1[1].toFixed(1)} ${c2[0].toFixed(1)} ${c2[1].toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
  }
  return d + (close ? " Z" : "");
};

/** Garis sobekan: titik-titik dari a ke b dengan serat bergerigi (frekuensi rendah + tinggi). */
export const tearLine = (a: Pt, b: Pt, seed: string, amp = 7, stepLen = 9): Pt[] => {
  const dx = b[0] - a[0], dy = b[1] - a[1];
  const len = Math.hypot(dx, dy);
  const n = Math.max(2, Math.round(len / stepLen));
  const nx = -dy / len, ny = dx / len;
  const ph1 = rnd(seed, 1) * 6.28, ph2 = rnd(seed, 2) * 6.28;
  const out: Pt[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const env = Math.sin(Math.PI * t); // ujung tetap di sudut
    const low = (Math.sin(t * 7.1 + ph1) * 0.6 + Math.sin(t * 15.3 + ph2) * 0.4) * amp;
    const hi = (rnd(seed, 10 + i) - 0.5) * amp * 0.9;
    const o = (low + hi) * (0.35 + 0.65 * env);
    out.push([a[0] + dx * t + nx * o, a[1] + dy * t + ny * o]);
  }
  return out;
};

/** Garis guntingan: lurus, tapi tiap beberapa ratus px arahnya sedikit melenceng. */
export const cutLine = (a: Pt, b: Pt, seed: string, amp = 3): Pt[] => {
  const n = 3;
  const dx = b[0] - a[0], dy = b[1] - a[1];
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len, ny = dx / len;
  const out: Pt[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const o = i === 0 || i === n ? 0 : (rnd(seed, i) - 0.5) * 2 * amp;
    out.push([a[0] + dx * t + nx * o, a[1] + dy * t + ny * o]);
  }
  return out;
};

export type Edge = "torn" | "cut";

/**
 * Persegi kertas dengan tiap sisi sobek atau digunting. edges = [atas, kanan, bawah, kiri].
 * Sudut digeser acak sedikit supaya tidak siku sempurna.
 */
export const paperRect = (w: number, h: number, seed: string, edges: readonly Edge[] = ["torn", "torn", "torn", "torn"], amp = 7): Pt[] => {
  const k = (i: number) => (rnd(seed, 200 + i) - 0.5) * 2 * Math.min(10, w * 0.02, h * 0.02);
  const c: Pt[] = [
    [k(0), k(1)],
    [w + k(2), k(3)],
    [w + k(4), h + k(5)],
    [k(6), h + k(7)],
  ];
  const out: Pt[] = [];
  for (let s = 0; s < 4; s++) {
    const a = c[s], b = c[(s + 1) % 4];
    const seg = edges[s] === "torn" ? tearLine(a, b, `${seed}e${s}`, amp) : cutLine(a, b, `${seed}e${s}`, 2.5);
    out.push(...seg.slice(0, -1));
  }
  return out;
};

/** Bentuk bulat yang digunting tangan: elips bersegi sedikit. */
export const cutBlob = (cx: number, cy: number, rx: number, ry: number, seed: string, n = 22, amp = 0.035): Pt[] => {
  const out: Pt[] = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const k = 1 + (rnd(seed, i) - 0.5) * 2 * amp;
    out.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]);
  }
  return out;
};

/** Bentuk bulat yang disobek tangan: banyak titik, gerigi serat. */
export const tornBlob = (cx: number, cy: number, rx: number, ry: number, seed: string, amp = 0.06): Pt[] => {
  const n = Math.round((Math.PI * (rx + ry)) / 8);
  const ph = rnd(seed, 1) * 6.28;
  const out: Pt[] = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const k = 1 + (Math.sin(a * 5 + ph) * 0.5 + (rnd(seed, i + 7) - 0.5)) * amp;
    out.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]);
  }
  return out;
};

/** Bounding box lebar/tinggi dari titik-titik. */
export const bbox = (pts: readonly Pt[]) => {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const [x, y] of pts) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
  return { x0, y0, x1, y1, w: x1 - x0, h: y1 - y0 };
};

/** Titik garis bergetar on twos (garis spidol yang "mendidih"). */
export const boil = (pts: readonly Pt[], frame: number, seed: string, amp = 1.6): Pt[] => {
  const s = Math.floor(frame / 2);
  return pts.map((p, i) => [p[0] + (rnd(seed, s * 97 + i * 2) - 0.5) * 2 * amp, p[1] + (rnd(seed, s * 97 + i * 2 + 1) - 0.5) * 2 * amp]);
};

/** IK dua ruas (radian, sumbu layar: x kanan, y bawah). bend 1/-1 memilih arah siku. */
export const ik2 = (sh: Pt, target: Pt, L1: number, L2: number, bend: 1 | -1) => {
  const dx = target[0] - sh[0], dy = target[1] - sh[1];
  const d = Math.max(Math.abs(L1 - L2) + 1, Math.min(L1 + L2 - 0.5, Math.hypot(dx, dy)));
  const base = Math.atan2(dy, dx);
  const alpha = Math.acos((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d));
  const a1 = base - bend * alpha;
  const el: Pt = [sh[0] + Math.cos(a1) * L1, sh[1] + Math.sin(a1) * L1];
  const a2 = Math.atan2(target[1] - el[1], target[0] - el[0]);
  const wr: Pt = [el[0] + Math.cos(a2) * L2, el[1] + Math.sin(a2) * L2];
  return { el, wr, a1, a2 };
};

export const mix = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
