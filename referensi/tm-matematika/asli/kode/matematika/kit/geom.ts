/**
 * Geometri titik: semua bentuk di gaya ini adalah DAFTAR TITIK, bukan path bebas. Dengan begitu tiap bentuk bisa
 * digambar bertahap (pena berjalan) dan diubah mulus menjadi bentuk lain (lingkaran -> persegi -> segitiga).
 * Aturan morph: samakan jumlah titik dengan resample(pts, n) lalu lerpPts(a, b, t).
 */
import { lerp } from "../../../core/ease";

export type P = { x: number; y: number };

/** Acak 0..1 yang selalu sama untuk n yang sama (pengganti Math.random). */
export const hash = (n: number): number => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

export const clamp01 = (t: number) => Math.max(0, Math.min(1, t));

/** Titik -> atribut d. closed = tutup dengan Z. */
export const ptsPath = (pts: P[], closed = false): string => {
  if (!pts.length) return "";
  let d = `M${pts[0].x.toFixed(2)} ${pts[0].y.toFixed(2)}`;
  for (let i = 1; i < pts.length; i++) d += `L${pts[i].x.toFixed(2)} ${pts[i].y.toFixed(2)}`;
  return closed ? d + "Z" : d;
};

/** Panjang kumulatif tiap titik (untuk pena dan resample). */
export const cumLen = (pts: P[], closed = false): number[] => {
  const out = [0];
  const n = pts.length;
  const m = closed ? n : n - 1;
  for (let i = 0; i < m; i++) {
    const a = pts[i];
    const b = pts[(i + 1) % n];
    out.push(out[out.length - 1] + Math.hypot(b.x - a.x, b.y - a.y));
  }
  return out;
};

/** Titik pada pecahan panjang t (0..1) sepanjang garis. */
export const pointAt = (pts: P[], t: number, closed = false): P => {
  const L = cumLen(pts, closed);
  const total = L[L.length - 1];
  const target = clamp01(t) * total;
  const n = pts.length;
  for (let i = 1; i < L.length; i++) {
    if (L[i] >= target) {
      const a = pts[i - 1];
      const b = pts[i % n];
      const seg = L[i] - L[i - 1] || 1;
      const u = (target - L[i - 1]) / seg;
      return { x: lerp(a.x, b.x, u), y: lerp(a.y, b.y, u) };
    }
  }
  return closed ? pts[0] : pts[n - 1];
};

/** Ambil n titik berjarak sama sepanjang garis/bentuk (wajib sebelum morph dua bentuk berbeda). */
export const resample = (pts: P[], n: number, closed = false): P[] => {
  const out: P[] = [];
  for (let i = 0; i < n; i++) out.push(pointAt(pts, closed ? i / n : i / (n - 1), closed));
  return out;
};

/** Bagian awal garis sampai pecahan t (pena menggambar). */
export const partial = (pts: P[], t: number, closed = false): P[] => {
  if (t >= 1) return closed ? [...pts, pts[0]] : pts;
  const L = cumLen(pts, closed);
  const target = clamp01(t) * L[L.length - 1];
  const out: P[] = [pts[0]];
  for (let i = 1; i < L.length; i++) {
    if (L[i] <= target) out.push(pts[i % pts.length]);
    else {
      out.push(pointAt(pts, t, closed));
      break;
    }
  }
  return out;
};

export const lerpP = (a: P, b: P, t: number): P => ({ x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t) });
export const lerpPts = (a: P[], b: P[], t: number): P[] => a.map((p, i) => lerpP(p, b[i] ?? b[b.length - 1], t));

/** Lingkaran n titik, mulai dari atas, searah jarum jam. */
export const circlePts = (cx: number, cy: number, r: number, n = 120): P[] =>
  Array.from({ length: n }, (_, i) => {
    const a = -Math.PI / 2 + (i / n) * Math.PI * 2;
    return { x: cx + r * Math.cos(a), y: cy + r * Math.sin(a) };
  });

/** Segi banyak beraturan (sides sisi) dengan jari-jari sudut r, di-resample ke n titik supaya bisa di-morph. */
export const polygonPts = (cx: number, cy: number, r: number, sides: number, n = 120, rotDeg = 0): P[] => {
  const corners = Array.from({ length: sides }, (_, i) => {
    const a = ((rotDeg - 90) * Math.PI) / 180 + (i / sides) * Math.PI * 2;
    return { x: cx + r * Math.cos(a), y: cy + r * Math.sin(a) };
  });
  return resample(corners, n, true);
};

/** Persegi panjang sumbu-sejajar (x,y kiri atas), n titik, mulai kiri atas. */
export const rectPts = (x: number, y: number, w: number, h: number, n = 120): P[] =>
  resample(
    [
      { x, y },
      { x: x + w, y },
      { x: x + w, y: y + h },
      { x, y: y + h },
    ],
    n,
    true,
  );

/** Grafik fungsi: fn di dunia (x -> y) lalu map ke layar. */
export const fnPts = (fn: (x: number) => number, x0: number, x1: number, n: number, map: (x: number, y: number) => P): P[] =>
  Array.from({ length: n }, (_, i) => {
    const x = lerp(x0, x1, i / (n - 1));
    return map(x, fn(x));
  });

/** Putar titik p di sekitar c sebesar deg derajat. */
export const rot = (p: P, c: P, deg: number): P => {
  const r = (deg * Math.PI) / 180;
  const dx = p.x - c.x;
  const dy = p.y - c.y;
  return { x: c.x + dx * Math.cos(r) - dy * Math.sin(r), y: c.y + dx * Math.sin(r) + dy * Math.cos(r) };
};

export const hex = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
/** Campur dua warna hex. */
export const mixC = (a: string, b: string, t: number): string => {
  const A = hex(a);
  const B = hex(b);
  return "#" + A.map((v, i) => Math.round(v + (B[i] - v) * clamp01(t)).toString(16).padStart(2, "0")).join("");
};

/** Angka gaya Indonesia: koma desimal. fmtID(0.999, 3) -> "0,999". */
export const fmtID = (v: number, decimals: number): string => v.toFixed(Math.max(0, decimals)).replace(".", ",");

/** Juring (potongan pie) dari sudut a0 ke a1 (derajat, 0 = atas, searah jarum jam), tertutup lewat pusat. */
export const sectorPts = (cx: number, cy: number, r: number, a0: number, a1: number, n = 60): P[] => {
  const out: P[] = [{ x: cx, y: cy }];
  for (let i = 0; i <= n; i++) {
    const a = ((lerp(a0, a1, i / n) - 90) * Math.PI) / 180;
    out.push({ x: cx + r * Math.cos(a), y: cy + r * Math.sin(a) });
  }
  return out;
};
