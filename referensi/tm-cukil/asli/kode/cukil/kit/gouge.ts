import { random } from "remotion";

/**
 * Guratan pahat. Semua fungsi mengembalikan string `d` satu path berisi banyak sub-path
 * (satu <path> per lapisan guratan, cepat dirender). Isi path dengan warna kertas = kayu yang
 * dibuang (garis putih), atau dengan tinta = garis yang dibiarkan berdiri.
 */
export type Pt = [number, number];

const r1 = (n: number) => Math.round(n * 10) / 10;

/** Satu guratan: poligon runcing di dua ujung sepanjang `pts`, lebar maksimum `w`. */
export const taper = (pts: Pt[], w: number, shape = 0.55, blunt = 0): string => {
  if (pts.length < 2 || w < 0.4) return "";
  const n = pts.length;
  const left: Pt[] = [];
  const right: Pt[] = [];
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)];
    const b = pts[Math.min(n - 1, i + 1)];
    let dx = b[0] - a[0];
    let dy = b[1] - a[1];
    const L = Math.hypot(dx, dy) || 1;
    dx /= L;
    dy /= L;
    const t = i / (n - 1);
    // blunt > 0: pangkal guratan tumpul (pahat masuk), ujung tetap runcing (pahat keluar)
    const tt = blunt > 0 ? 0.5 * blunt + t * (1 - 0.5 * blunt) : t;
    const prof = Math.pow(Math.sin(Math.PI * tt), shape);
    const hw = (w / 2) * Math.max(0.04, prof);
    left.push([pts[i][0] - dy * hw, pts[i][1] + dx * hw]);
    right.push([pts[i][0] + dy * hw, pts[i][1] - dx * hw]);
  }
  const all = [...left, ...right.reverse()];
  return "M" + all.map((p) => `${r1(p[0])} ${r1(p[1])}`).join("L") + "Z";
};

type WFn = (x: number, y: number) => number;

/**
 * Arsir pahat lurus: garis sejajar bersudut `angle` mengisi kotak, terputus-putus
 * (panjang ruas acak), lebar dari `w(x,y)`. Lebar besar = lebih terang (lebih banyak kertas).
 */
export const hatch = (o: {
  box: [number, number, number, number];
  angle?: number;
  gap: number;
  w: WFn;
  seg?: [number, number];
  skip?: [number, number];
  wob?: number;
  seed: string;
}): string => {
  const [x0, y0, x1, y1] = o.box;
  const ang = o.angle ?? 0;
  const seg = o.seg ?? [60, 220];
  const skip = o.skip ?? [8, 40];
  const wob = o.wob ?? 1.5;
  const ux = Math.cos(ang);
  const uy = Math.sin(ang);
  const nx = -uy;
  const ny = ux;
  const cx = (x0 + x1) / 2;
  const cy = (y0 + y1) / 2;
  const R = Math.hypot(x1 - x0, y1 - y0) / 2 + 10;
  let d = "";
  let li = 0;
  for (let off = -R; off <= R; off += o.gap, li++) {
    let s = -R + random(`${o.seed}-s${li}`) * seg[0];
    let k = 0;
    while (s < R) {
      const len = seg[0] + random(`${o.seed}-l${li}-${k}`) * (seg[1] - seg[0]);
      const pts: Pt[] = [];
      const steps = Math.max(3, Math.round(len / 18));
      for (let j = 0; j <= steps; j++) {
        const ss = s + (len * j) / steps;
        const jit = (random(`${o.seed}-j${li}-${k}-${j}`) - 0.5) * wob * 2;
        pts.push([cx + ux * ss + nx * (off + jit), cy + uy * ss + ny * (off + jit)]);
      }
      const mid = pts[Math.floor(pts.length / 2)];
      if (mid[0] > x0 - 30 && mid[0] < x1 + 30 && mid[1] > y0 - 30 && mid[1] < y1 + 30) {
        const ww = o.w(mid[0], mid[1]) * (0.75 + random(`${o.seed}-w${li}-${k}`) * 0.5);
        d += taper(pts, ww);
      }
      s += len + skip[0] + random(`${o.seed}-g${li}-${k}`) * (skip[1] - skip[0]);
      k++;
    }
  }
  return d;
};

/**
 * Guratan yang mengikuti bentuk: `curve(u, v)` memberi titik untuk u (sepanjang garis, 0..1)
 * dan v (garis ke berapa, 0..1). Lebar dari `w(u, v)`.
 */
export const flow = (o: {
  curve: (u: number, v: number) => Pt;
  lines: number;
  w: (u: number, v: number) => number;
  seg?: [number, number];
  skip?: [number, number];
  samples?: number;
  seed: string;
}): string => {
  const seg = o.seg ?? [0.25, 0.6];
  const skip = o.skip ?? [0.02, 0.08];
  const samples = o.samples ?? 8;
  let d = "";
  for (let i = 0; i < o.lines; i++) {
    const v = (i + 0.5) / o.lines;
    let u = -random(`${o.seed}-o${i}`) * seg[0] * 0.6;
    let k = 0;
    while (u < 1) {
      const len = seg[0] + random(`${o.seed}-l${i}-${k}`) * (seg[1] - seg[0]);
      const a = Math.max(0, u);
      const b = Math.min(1, u + len);
      if (b - a > 0.03) {
        const pts: Pt[] = [];
        for (let j = 0; j <= samples; j++) pts.push(o.curve(a + ((b - a) * j) / samples, v));
        const ww = o.w((a + b) / 2, v) * (0.8 + random(`${o.seed}-w${i}-${k}`) * 0.4);
        d += taper(pts, ww);
      }
      u += len + skip[0] + random(`${o.seed}-g${i}-${k}`) * (skip[1] - skip[0]);
      k++;
    }
  }
  return d;
};

/** Cincin pahat konsentris (cahaya lentera, matahari): busur terputus. */
export const rings = (cx: number, cy: number, r0: number, r1: number, gap: number, w: (r: number) => number, seed: string, ry = 1): string => {
  let d = "";
  let i = 0;
  for (let r = r0; r <= r1; r += gap, i++) {
    let a = random(`${seed}-a${i}`) * Math.PI * 2;
    const end = a + Math.PI * 2;
    let k = 0;
    while (a < end - 0.15) {
      const len = 0.5 + random(`${seed}-l${i}-${k}`) * 1.3;
      const b = Math.min(end - 0.1, a + len);
      const pts: Pt[] = [];
      const st = Math.max(4, Math.round(((b - a) * r) / 16));
      for (let j = 0; j <= st; j++) {
        const t = a + ((b - a) * j) / st;
        pts.push([cx + Math.cos(t) * r, cy + Math.sin(t) * r * ry]);
      }
      d += taper(pts, w(r));
      a = b + 0.08 + random(`${seed}-g${i}-${k}`) * 0.25;
      k++;
    }
  }
  return d;
};

/** Guratan memancar (sinar): dari jari-jari r0 ke r1, n buah, dalam rentang sudut. */
export const rays = (cx: number, cy: number, r0: number, r1: number, n: number, a0: number, a1: number, w: number, seed: string): string => {
  let d = "";
  for (let i = 0; i < n; i++) {
    const a = a0 + ((a1 - a0) * (i + 0.5)) / n + (random(`${seed}-a${i}`) - 0.5) * 0.04;
    const rr = r1 * (0.75 + random(`${seed}-r${i}`) * 0.25);
    const pts: Pt[] = [];
    for (let j = 0; j <= 6; j++) {
      const r = r0 + ((rr - r0) * j) / 6;
      pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
    }
    d += taper(pts, w * (0.7 + random(`${seed}-w${i}`) * 0.6), 0.4);
  }
  return d;
};

/** Serpihan kecil (bekas cungkil): segitiga kecil acak di dalam kotak. */
export const chips = (box: [number, number, number, number], n: number, size: number, seed: string): string => {
  let d = "";
  for (let i = 0; i < n; i++) {
    const x = box[0] + random(`${seed}-x${i}`) * (box[2] - box[0]);
    const y = box[1] + random(`${seed}-y${i}`) * (box[3] - box[1]);
    const a = random(`${seed}-a${i}`) * Math.PI;
    const s = size * (0.5 + random(`${seed}-s${i}`));
    d += taper(
      [
        [x - Math.cos(a) * s, y - Math.sin(a) * s],
        [x, y],
        [x + Math.cos(a) * s, y + Math.sin(a) * s],
      ],
      s * 0.7,
    );
  }
  return d;
};

/** Poligon sedikit goyah (tepi papan/blok yang dipotong tangan). */
export const roughPoly = (pts: Pt[], amp: number, seed: string, sub = 4): string => {
  const out: Pt[] = [];
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i];
    const b = pts[(i + 1) % pts.length];
    for (let j = 0; j < sub; j++) {
      const t = j / sub;
      const jx = j === 0 ? 0 : (random(`${seed}-x${i}-${j}`) - 0.5) * amp * 2;
      const jy = j === 0 ? 0 : (random(`${seed}-y${i}-${j}`) - 0.5) * amp * 2;
      out.push([a[0] + (b[0] - a[0]) * t + jx, a[1] + (b[1] - a[1]) * t + jy]);
    }
  }
  return "M" + out.map((p) => `${r1(p[0])} ${r1(p[1])}`).join("L") + "Z";
};

export const polyD = (pts: Pt[]): string => "M" + pts.map((p) => `${r1(p[0])} ${r1(p[1])}`).join("L") + "Z";
