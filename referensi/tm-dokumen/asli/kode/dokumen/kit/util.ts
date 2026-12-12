/**
 * Alat hitung deterministik (tanpa Math.random) + bentuk "digambar tangan".
 * Semua goresan tangan (lingkaran, panah, garis bawah) dibuat dari titik yang digoyang hash(seed),
 * jadi goresan yang sama selalu identik di tiap frame (tidak berkedip).
 */
import { Easing, interpolate } from "remotion";

export const hash = (n: number): number => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
/** -1..1 */
export const hs = (n: number) => hash(n) * 2 - 1;

export type Pt = { x: number; y: number };

export const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
export const pulse = (f: number, at: number, w: number) => Math.max(0, 1 - Math.abs(f - at) / w);

/** Ubah titik jadi path halus (Catmull-Rom -> kubik). */
export const smooth = (pts: Pt[], closed = false): string => {
  if (pts.length < 2) return "";
  const P = closed ? [pts[pts.length - 1], ...pts, pts[0], pts[1]] : [pts[0], ...pts, pts[pts.length - 1]];
  let d = `M${P[1].x.toFixed(1)} ${P[1].y.toFixed(1)}`;
  for (let i = 1; i < P.length - 2; i++) {
    const p0 = P[i - 1];
    const p1 = P[i];
    const p2 = P[i + 1];
    const p3 = P[i + 2];
    const c1 = { x: p1.x + (p2.x - p0.x) / 6, y: p1.y + (p2.y - p0.y) / 6 };
    const c2 = { x: p2.x - (p3.x - p1.x) / 6, y: p2.y - (p3.y - p1.y) / 6 };
    d += ` C${c1.x.toFixed(1)} ${c1.y.toFixed(1)} ${c2.x.toFixed(1)} ${c2.y.toFixed(1)} ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
  }
  return d;
};

/**
 * Lingkaran spidol: elips sedikit miring, ujung tidak bertemu (berputar ~1,12 kali), radius bergoyang.
 * cx, cy, rx, ry di koordinat lokal. seed beda = goresan beda.
 */
export const scribbleEllipse = (cx: number, cy: number, rx: number, ry: number, seed = 1, turns = 1.12): string => {
  const n = 28;
  const pts: Pt[] = [];
  const a0 = -2.4 + hs(seed) * 0.4;
  const tilt = hs(seed + 1) * 0.08;
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const a = a0 + t * Math.PI * 2 * turns;
    const k = 1 + hs(seed * 7 + i) * 0.035 + (t > 0.85 ? (t - 0.85) * 0.25 : 0);
    const x = Math.cos(a) * rx * k;
    const y = Math.sin(a) * ry * k;
    pts.push({ x: cx + x * Math.cos(tilt) - y * Math.sin(tilt), y: cy + x * Math.sin(tilt) + y * Math.cos(tilt) });
  }
  return smooth(pts);
};

/** Garis tangan dari a ke b, melengkung `bend` (px, tegak lurus), bergoyang halus. */
export const scribbleLine = (a: Pt, b: Pt, bend = 0, seed = 1, wob = 3): string => {
  const n = 10;
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const L = Math.hypot(dx, dy) || 1;
  const nx = -dy / L;
  const ny = dx / L;
  const pts: Pt[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const off = Math.sin(t * Math.PI) * bend + (i > 0 && i < n ? hs(seed * 13 + i) * wob : 0);
    pts.push({ x: a.x + dx * t + nx * off, y: a.y + dy * t + ny * off });
  }
  return smooth(pts);
};

/** Titik di garis lengkung scribbleLine (tanpa goyang) pada t, + arah (rad). Untuk kepala panah. */
export const bentAt = (a: Pt, b: Pt, bend: number, t: number): { p: Pt; ang: number } => {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const L = Math.hypot(dx, dy) || 1;
  const nx = -dy / L;
  const ny = dx / L;
  const at = (u: number) => {
    const off = Math.sin(u * Math.PI) * bend;
    return { x: a.x + dx * u + nx * off, y: a.y + dy * u + ny * off };
  };
  const p = at(t);
  const q = at(Math.max(0, t - 0.02));
  return { p, ang: Math.atan2(p.y - q.y, p.x - q.x) };
};

/** Tali menggantung antara dua paku (sag = lendut px di tengah). */
export const sagPath = (a: Pt, b: Pt, sag: number): string => {
  const mx = (a.x + b.x) / 2;
  const my = (a.y + b.y) / 2 + sag;
  return `M${a.x} ${a.y} Q${mx} ${my + sag * 0.0} ${b.x} ${b.y}`;
};

/** Tepi sobek: polyline zigzag acak dari a ke b. */
export const tornEdge = (x0: number, x1: number, y: number, amp = 6, step = 14, seed = 1): string => {
  let d = "";
  for (let x = x0, i = 0; x <= x1 + 0.1; x += step, i++) d += `${i ? "L" : "M"}${x.toFixed(1)} ${(y + hs(seed * 31 + i) * amp).toFixed(1)} `;
  return d;
};

/** Persegi kertas dengan tepi sedikit tak rata (bukan vektor sempurna). */
export const paperRect = (w: number, h: number, seed = 1, wob = 1.6): string => {
  const pts: Pt[] = [];
  const n = 6;
  for (let i = 0; i < n; i++) pts.push({ x: -w / 2 + (w * i) / n, y: -h / 2 + hs(seed + i) * wob });
  for (let i = 0; i < n; i++) pts.push({ x: w / 2 + hs(seed + 20 + i) * wob, y: -h / 2 + (h * i) / n });
  for (let i = 0; i < n; i++) pts.push({ x: w / 2 - (w * i) / n, y: h / 2 + hs(seed + 40 + i) * wob });
  for (let i = 0; i < n; i++) pts.push({ x: -w / 2 + hs(seed + 60 + i) * wob, y: h / 2 - (h * i) / n });
  return "M" + pts.map((p) => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" L") + " Z";
};

/** 0..1 dari a ke b dengan easing out-cubic (default goresan spidol: cepat lalu melambat). */
export const draw = (f: number, a: number, b: number, ease = Easing.out(Easing.cubic)) =>
  interpolate(f, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease });

/** Hentak "dibanting": skala dari `from` ke 1 dengan overshoot kecil. */
export const slam = (f: number, at: number, len = 8, from = 1.6) => {
  if (f < at) return from;
  const t = clamp01((f - at) / len);
  return 1 + (from - 1) * (1 - Easing.out(Easing.back(2.2))(t));
};
