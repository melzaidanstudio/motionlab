import { random } from "remotion";

export type Pt = [number, number];
export type Bead = { x: number; y: number; r: number };

export const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
export const dist = (a: Pt, b: Pt) => Math.hypot(b[0] - a[0], b[1] - a[1]);
export const r2 = (v: number) => Math.round(v * 10) / 10;

/** Titik-titik dengan jarak sama di sepanjang garis patah. */
export const resample = (pts: Pt[], step: number): Pt[] => {
  if (pts.length < 2) return pts.slice();
  const out: Pt[] = [pts[0]];
  let carry = 0;
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1];
    const b = pts[i];
    const d = dist(a, b);
    let t = step - carry;
    while (t <= d) {
      out.push([a[0] + ((b[0] - a[0]) * t) / d, a[1] + ((b[1] - a[1]) * t) / d]);
      t += step;
    }
    carry = d - (t - step);
  }
  const last = pts[pts.length - 1];
  if (dist(out[out.length - 1], last) > step * 0.3) out.push(last);
  return out;
};

/** Kurva Bezier kubik berantai: [p0, c1, c2, p1, c1, c2, p2, ...]. */
export const bez = (ctrl: Pt[], n = 16): Pt[] => {
  const out: Pt[] = [ctrl[0]];
  for (let s = 0; s + 3 < ctrl.length; s += 3) {
    const [p0, c1, c2, p1] = [ctrl[s], ctrl[s + 1], ctrl[s + 2], ctrl[s + 3]];
    for (let i = 1; i <= n; i++) {
      const t = i / n;
      const u = 1 - t;
      out.push([
        u * u * u * p0[0] + 3 * u * u * t * c1[0] + 3 * u * t * t * c2[0] + t * t * t * p1[0],
        u * u * u * p0[1] + 3 * u * u * t * c1[1] + 3 * u * t * t * c2[1] + t * t * t * p1[1],
      ]);
    }
  }
  return out;
};

/** Elips tertutup (titik pertama diulang di akhir). */
export const ellipse = (cx: number, cy: number, rx: number, ry: number, rot = 0, n = 48, start = 0): Pt[] => {
  const out: Pt[] = [];
  const c = Math.cos(rot);
  const s = Math.sin(rot);
  for (let i = 0; i <= n; i++) {
    const a = start + (i / n) * Math.PI * 2;
    const x = Math.cos(a) * rx;
    const y = Math.sin(a) * ry;
    out.push([cx + x * c - y * s, cy + x * s + y * c]);
  }
  return out;
};

/** Potong garis jadi beberapa ruas yang ada di dalam persegi. */
export const clipRect = (pts: Pt[], x0: number, y0: number, x1: number, y1: number): Pt[][] => {
  const out: Pt[][] = [];
  let cur: Pt[] = [];
  for (const p of pts) {
    if (p[0] >= x0 && p[0] <= x1 && p[1] >= y0 && p[1] <= y1) cur.push(p);
    else {
      if (cur.length > 2) out.push(cur);
      cur = [];
    }
  }
  if (cur.length > 2) out.push(cur);
  return out;
};

export const inRect = (p: Pt, x0: number, y0: number, x1: number, y1: number) =>
  p[0] >= x0 && p[0] <= x1 && p[1] >= y0 && p[1] <= y1;

/**
 * Garis canting: malam keluar dari cucuk tidak rata. Jari-jari manik naik turun halus,
 * sesekali menggumpal (canting berhenti sejenak), dan sedikit bergeser ke samping.
 */
export const beads = (pts: Pt[], r: number, seed: string, step = 3.2): Bead[] => {
  const rs = resample(pts, step);
  const ph = random(seed + "ph") * 6.28;
  return rs.map((p, i) => {
    const wob = 1 + 0.16 * Math.sin(i * 0.31 + ph) + 0.1 * Math.sin(i * 0.071 + ph * 2) + 0.14 * (random(seed + i) - 0.5);
    const blob = random(seed + "b" + Math.floor(i / 9)) > 0.965 ? 1.35 : 1;
    const j = (random(seed + "j" + i) - 0.5) * 0.9;
    return { x: p[0] + j, y: p[1] - j, r: r * wob * blob };
  });
};

export const beadD = (bs: Bead[], from = 0, to = bs.length): string => {
  let d = "";
  for (let i = from; i < to; i++) {
    const b = bs[i];
    const r = r2(b.r);
    d += `M${r2(b.x - r)} ${r2(b.y)}a${r} ${r} 0 1 0 ${r2(2 * r)} 0a${r} ${r} 0 1 0 ${r2(-2 * r)} 0`;
  }
  return d;
};

export const polyD = (pts: Pt[], close = true): string =>
  pts.map((p, i) => `${i ? "L" : "M"}${r2(p[0])} ${r2(p[1])}`).join("") + (close ? "Z" : "");

/** Garis yang sedikit bergetar seperti tangan (untuk pensil). */
export const jitter = (pts: Pt[], amp: number, seed: string): Pt[] =>
  pts.map((p, i) => [p[0] + (random(seed + "x" + i) - 0.5) * amp, p[1] + (random(seed + "y" + i) - 0.5) * amp]);
