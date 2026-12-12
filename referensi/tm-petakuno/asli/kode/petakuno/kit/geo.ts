/**
 * Geometri peta: proyeksi bujur/lintang -> koordinat dunia (px), daratan bergerigi dari data, garis rute.
 *
 * WILAYAH BARU = DATA SAJA. Lihat regions/nusantara.ts (seluruh Nusantara) dan regions/selat-sunda.ts (zoom ke satu selat):
 *   1. makeProjection({ lon0, lat0, x0, y0, k }): k = px per derajat. Titik (lon0, lat0) jatuh di (x0, y0).
 *   2. Daftar LandDef: { id, g: "utama" | "sorot" | "tetangga", ll: [[bujur, lintang], ...] } searah jarum jam atau sebaliknya,
 *      8-30 titik kasar cukup; roughen() menambah gerigi pantai. Untuk peta khayalan pakai xy: [{x, y}, ...] (px dunia).
 *   3. makeRegion({ proj, k, lands, dots, hills, focus }): focus = titik asal tinta menyebar (reveal).
 *   4. Rute: region.line([[lon, lat], ...]) -> { pts, c, len } untuk InkRoute / MovingShip.
 */

export type P = { x: number; y: number };
export type LL = [number, number];

/** Hash deterministik 0..1 (pengganti Math.random). */
export const hash = (n: number): number => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};

export const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

/** Pecah tiap sisi dan geser titik tengah supaya garis pantai bergerigi alami. amp 0.12 (halus) .. 0.25 (kasar). */
export const roughen = (pts: P[], seed: number, levels: number, amp: number, closed = true): P[] => {
  let cur = pts;
  for (let l = 0; l < levels; l++) {
    const out: P[] = [];
    const n = closed ? cur.length : cur.length - 1;
    for (let i = 0; i < n; i++) {
      const a = cur[i];
      const b = cur[(i + 1) % cur.length];
      out.push(a);
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const len = Math.hypot(dx, dy);
      const r = (hash(seed * 31.7 + l * 7.3 + i * 1.913) - 0.5) * len * amp;
      out.push({ x: (a.x + b.x) / 2 + (-dy / (len || 1)) * r, y: (a.y + b.y) / 2 + (dx / (len || 1)) * r });
    }
    if (!closed) out.push(cur[cur.length - 1]);
    cur = out;
  }
  return cur;
};

const f1 = (v: number) => v.toFixed(1);

/** Catmull-Rom tertutup -> path kubik. */
export const smoothClosed = (pts: P[]): string => {
  const n = pts.length;
  let d = `M${f1(pts[0].x)} ${f1(pts[0].y)}`;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n];
    const p1 = pts[i];
    const p2 = pts[(i + 1) % n];
    const p3 = pts[(i + 2) % n];
    d += `C${f1(p1.x + (p2.x - p0.x) / 6)} ${f1(p1.y + (p2.y - p0.y) / 6)} ${f1(p2.x - (p3.x - p1.x) / 6)} ${f1(p2.y - (p3.y - p1.y) / 6)} ${f1(p2.x)} ${f1(p2.y)}`;
  }
  return d + "Z";
};

/** Catmull-Rom terbuka -> titik rapat (polyline). */
export const sampleOpen = (pts: P[], steps = 16): P[] => {
  const out: P[] = [];
  const n = pts.length;
  for (let i = 0; i < n - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(n - 1, i + 2)];
    for (let s = 0; s < steps; s++) {
      const t = s / steps;
      const t2 = t * t;
      const t3 = t2 * t;
      const q = (a: number, b: number, c: number, e: number) =>
        0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - e) * t2 + (-a + 3 * b - 3 * c + e) * t3);
      out.push({ x: q(p0.x, p1.x, p2.x, p3.x), y: q(p0.y, p1.y, p2.y, p3.y) });
    }
  }
  out.push(pts[n - 1]);
  return out;
};

/** Panjang kumulatif polyline. */
export const cum = (pts: P[]): number[] => {
  const c = [0];
  for (let i = 1; i < pts.length; i++) c.push(c[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y));
  return c;
};

/** Titik pada jarak tempuh L. */
export const atLen = (pts: P[], c: number[], L: number): { p: P; i: number } => {
  if (L <= 0) return { p: pts[0], i: 0 };
  for (let i = 1; i < pts.length; i++) {
    if (c[i] >= L) {
      const t = (L - c[i - 1]) / (c[i] - c[i - 1] || 1);
      return { p: { x: pts[i - 1].x + (pts[i].x - pts[i - 1].x) * t, y: pts[i - 1].y + (pts[i].y - pts[i - 1].y) * t }, i };
    }
  }
  return { p: pts[pts.length - 1], i: pts.length - 1 };
};

/** Path polyline dari awal sampai jarak tempuh L (rute yang menggambar sendiri). */
export const partialPath = (pts: P[], c: number[], L: number): string => {
  const { p, i } = atLen(pts, c, L);
  let d = `M${f1(pts[0].x)} ${f1(pts[0].y)}`;
  for (let k = 1; k < i; k++) d += `L${f1(pts[k].x)} ${f1(pts[k].y)}`;
  return d + `L${f1(p.x)} ${f1(p.y)}`;
};

// ---------------------------------------------------------------------------
export type Projection = (lon: number, lat: number) => P;

/** Proyeksi sederhana (equirectangular): cukup untuk peta kuno bergaya. */
export const makeProjection = (o: { lon0: number; lat0: number; x0: number; y0: number; k: number }): Projection => (lon, lat) => ({
  x: o.x0 + (lon - o.lon0) * o.k,
  y: o.y0 + (o.lat0 - lat) * o.k,
});

export type Group = "utama" | "sorot" | "tetangga";
export type LandDef = { id: string; g: Group; ll?: LL[]; xy?: P[]; rough?: number; seed?: number };
export type DotDef = { id: string; ll: LL; r: number; red?: boolean };
export type HillDef = [number, number, number]; // bujur, lintang, ukuran (0.5-1.2)

export type Land = { id: string; g: Group; d: string; dist: number; pts: P[] };
export type Dot = { id: string; p: P; r: number; red: boolean; dist: number };
export type Line = { pts: P[]; c: number[]; len: number };

export type Region = {
  proj: Projection;
  /** px per derajat (dipakai untuk kotak skala di bingkai). */
  k: number;
  lands: Land[];
  dots: Dot[];
  hills: { p: P; s: number }[];
  /** titik asal tinta menyebar. */
  focus: P;
  /** Rute halus dari daftar [bujur, lintang]. */
  line: (ll: LL[], steps?: number) => Line;
};

export const lineOf = (pts: P[], steps = 14): Line => {
  const s = sampleOpen(pts, steps);
  const c = cum(s);
  return { pts: s, c, len: c[c.length - 1] };
};

export const makeRegion = (def: { proj: Projection; k: number; lands: LandDef[]; dots?: DotDef[]; hills?: HillDef[]; focus: LL }): Region => {
  const { proj } = def;
  const focus = proj(def.focus[0], def.focus[1]);
  const lands = def.lands.map((r, idx) => {
    const base = r.xy ?? (r.ll ?? []).map(([lo, la]) => proj(lo, la));
    const pts = roughen(base, r.seed ?? idx + 1, 3, r.rough ?? 0.2);
    let dist = 1e9;
    for (const p of pts) dist = Math.min(dist, Math.hypot(p.x - focus.x, p.y - focus.y));
    return { id: r.id, g: r.g, d: smoothClosed(pts), dist, pts };
  });
  const dots = (def.dots ?? []).map((d) => {
    const p = proj(d.ll[0], d.ll[1]);
    return { id: d.id, p, r: d.r, red: !!d.red, dist: Math.hypot(p.x - focus.x, p.y - focus.y) };
  });
  const hills = (def.hills ?? []).map(([lo, la, s]) => ({ p: proj(lo, la), s }));
  return { proj, k: def.k, lands, dots, hills, focus, line: (ll, steps = 14) => lineOf(ll.map(([a, b]) => proj(a, b)), steps) };
};
