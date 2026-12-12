/**
 * Generator pola tatahan (ukiran berlubang). Semua menghasilkan string path SVG untuk
 * `holes` (lubang bidang) atau `perfs` (deret lubang di sepanjang garis) pada <Part>.
 */
import { Perf, Pt, rot } from "./core";

export const circ = (x: number, y: number, r: number) =>
  `M${x - r},${y} a${r},${r} 0 1,0 ${2 * r},0 a${r},${r} 0 1,0 ${-2 * r},0 `;

export const rect = (x: number, y: number, w: number, h: number) => `M${x},${y} h${w} v${h} h${-w} Z `;

/** bunga lima kelopak berlubang (motif ceplok) */
export const petals = (x: number, y: number, r: number, n = 5) =>
  Array.from({ length: n })
    .map((_, i) => {
      const p = rot({ x: r, y: 0 }, (360 / n) * i);
      return circ(x + p.x, y + p.y, r * 0.42);
    })
    .join("") + circ(x, y, r * 0.3);

/** belah ketupat (inten-intenan) */
export const diamond = (x: number, y: number, rx: number, ry = rx) =>
  `M${x},${y - ry} L${x + rx},${y} L${x},${y + ry} L${x - rx},${y} Z `;

/** daun/kelopak runcing (sayatan bulu atau sisik) dengan arah `ang` */
export const leaf = (x: number, y: number, len: number, wid: number, ang: number) => {
  const a = rot({ x: len, y: 0 }, ang);
  const n = rot({ x: 0, y: wid }, ang);
  const m = { x: x + a.x * 0.5, y: y + a.y * 0.5 };
  return `M${x},${y} Q${m.x + n.x},${m.y + n.y} ${x + a.x},${y + a.y} Q${m.x - n.x},${m.y - n.y} ${x},${y} Z `;
};

/** polyline halus dari titik-titik (untuk perfs yang mengikuti lengkung) */
export const polyPath = (pts: Pt[]) => `M${pts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" L")}`;

/** kurva kuadrat sebagai deret titik */
export const quadPts = (a: Pt, c: Pt, b: Pt, n = 16): Pt[] =>
  Array.from({ length: n + 1 }).map((_, i) => {
    const t = i / n;
    return {
      x: (1 - t) * (1 - t) * a.x + 2 * (1 - t) * t * c.x + t * t * b.x,
      y: (1 - t) * (1 - t) * a.y + 2 * (1 - t) * t * c.y + t * t * b.y,
    };
  });

/** gerigi (sisik punggung buaya, rumput, gunung) di atas sebuah garis titik */
export const sawtooth = (pts: Pt[], h: number, every = 1): string => {
  let d = `M${pts[0].x},${pts[0].y}`;
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1];
    const b = pts[i];
    const m = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
    const tall = i % every === 0 ? h : h * 0.55;
    d += ` L${m.x},${m.y - tall} L${b.x},${b.y}`;
  }
  return d;
};

/** kisi sayatan (sisik, anyaman): baris-baris slit sejajar di dalam kotak */
export const slitGrid = (x0: number, y0: number, x1: number, y1: number, rows: number, w = 2.4, len = 7, gap = 6, stagger = true): Perf[] =>
  Array.from({ length: rows }).map((_, i) => {
    const y = y0 + ((y1 - y0) * (i + 0.5)) / rows;
    const off = stagger && i % 2 ? len * 0.8 : 0;
    return { d: `M${x0 + off},${y} L${x1},${y}`, k: "slit" as const, w, len, gap };
  });

/** baris lubang titik mengikuti titik-titik */
export const dotRow = (pts: Pt[], w = 4, gap = 10): Perf => ({ d: polyPath(pts), k: "dot", w, gap });
export const slitRow = (pts: Pt[], w = 2.6, len = 7, gap = 6): Perf => ({ d: polyPath(pts), k: "slit", w, len, gap });
