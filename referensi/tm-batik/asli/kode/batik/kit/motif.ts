import { random } from "remotion";
import { Bead, beadD, beads, bez, clipRect, ellipse, inRect, Pt, r2, resample } from "./geom";

/**
 * Motif kain contoh, dibangkitkan dengan kode (bukan salinan motif daerah tertentu):
 * - pita miring berisi rantai lengkung S (terinspirasi parang),
 * - baris bunga empat kelopak (terinspirasi kawung), selang-seling: kelopak ditembok penuh / kelopak berisi cecek,
 * - isen-isen cecek (titik) di sepanjang pita.
 * Semua koordinat lokal kain (0..w, 0..h).
 */
export type Stroke =
  | { kind: "line"; pts: Pt[]; beads: Bead[]; d: string; cost: number }
  | { kind: "fill"; pts: Pt[]; beads: Bead[]; d: string; poly: string; cost: number }
  | { kind: "dot"; pts: Pt[]; beads: Bead[]; d: string; cost: number };

export type Motif = {
  w: number;
  h: number;
  strokes: Stroke[];
  starts: number[]; // biaya kumulatif sebelum tiap goresan
  total: number;
  crackle: string; // jalur retakan (remukan)
};

export type MotifOpts = { w: number; h: number; seed?: string; period?: number; line?: number };

const polyStr = (pts: Pt[]) => pts.map((p, i) => `${i ? "L" : "M"}${r2(p[0])} ${r2(p[1])}`).join("") + "Z";

export const buildMotif = ({ w, h, seed = "m", period = 300, line = 4.6 }: MotifOpts): Motif => {
  const A: Pt = [Math.SQRT1_2, -Math.SQRT1_2]; // sepanjang pita (kiri-bawah ke kanan-atas)
  const B: Pt = [Math.SQRT1_2, Math.SQRT1_2]; // melintang pita
  const C: Pt = [w / 2, h / 2];
  const P = (u: number, v: number): Pt => [C[0] + u * A[0] + v * B[0], C[1] + u * A[1] + v * B[1]];
  const m = 40; // tepi dalam
  const X0 = m, Y0 = m, X1 = w - m, Y1 = h - m;
  const inside = (p: Pt) => inRect(p, X0, Y0, X1, Y1);

  type Raw = { kind: "line" | "fill" | "dot"; pts: Pt[]; row: number; u: number };
  const raw: Raw[] = [];
  const addLine = (pts: Pt[], row: number, u: number) => {
    for (const seg of clipRect(resample(pts, 3), X0, Y0, X1, Y1)) raw.push({ kind: "line", pts: seg, row, u });
  };

  const span = Math.hypot(w, h) / 2 + 60;
  const bandHalf = period * 0.2;
  const kMax = Math.ceil(span / period) + 1;
  for (let k = -kMax; k <= kMax; k++) {
    const v = k * period;
    // pita miring (parang-like)
    const rowB = k * 2;
    for (const e of [-bandHalf, bandHalf]) addLine([P(-span, v + e), P(span, v + e)], rowB, e < 0 ? -span : -span + 1);
    const step = period * 0.4;
    for (let u = -span; u <= span; u += step) {
      const s = period * 0.155;
      const q = period * 0.135;
      addLine(bez([P(u - s, v - q), P(u + s * 0.9, v - q * 1.35), P(u - s * 0.9, v + q * 1.35), P(u + s, v + q)], 20), rowB, u);
      const dp = P(u + step / 2, v);
      if (inside(dp)) raw.push({ kind: "dot", pts: [dp], row: rowB, u: u + step / 2 });
      for (const sv of [-1, 1]) {
        const dq = P(u + step / 2 + sv * 9, v + sv * q * 0.95);
        if (inside(dq)) raw.push({ kind: "dot", pts: [dq], row: rowB, u: u + step / 2 });
      }
    }
    // cecek di sisi dalam tepi pita
    for (let u = -span; u <= span; u += 26) {
      for (const e of [-bandHalf + 11, bandHalf - 11]) {
        const dp = P(u + (e < 0 ? 0 : 13), v + e);
        if (inside(dp)) raw.push({ kind: "dot", pts: [dp], row: rowB, u });
      }
    }
    // baris bunga empat kelopak (kawung-like)
    const vr = v + period / 2;
    const rowK = k * 2 + 1;
    const ustep = period * 0.56;
    let idx = 0;
    for (let u = -span + ((k & 1) * ustep) / 2; u <= span; u += ustep, idx++) {
      const c = P(u, vr);
      const off = period * 0.135;
      const rx = period * 0.122;
      const ry = period * 0.078;
      const tembok = (idx + k) % 2 === 0;
      const dirs: Pt[] = [A, [-A[0], -A[1]], B, [-B[0], -B[1]]];
      for (const d of dirs) {
        const pc: Pt = [c[0] + d[0] * off, c[1] + d[1] * off];
        const rot = Math.atan2(d[1], d[0]);
        const el = ellipse(pc[0], pc[1], rx, ry, rot, 44);
        if (el.every(inside) && tembok) raw.push({ kind: "fill", pts: el, row: rowK, u });
        else addLine(el, rowK, u);
        if (!tembok) {
          for (const f of [-0.42, 0, 0.42]) {
            const dp: Pt = [pc[0] + d[0] * rx * f, pc[1] + d[1] * rx * f];
            if (inside(dp)) raw.push({ kind: "dot", pts: [dp], row: rowK, u });
          }
        }
      }
      if (inside(c)) raw.push({ kind: "dot", pts: [c], row: rowK, u });
      // empat cecek di antara bunga
      const mid = P(u + ustep / 2, vr);
      for (const d of [A, B, [-A[0], -A[1]] as Pt, [-B[0], -B[1]] as Pt]) {
        const dp: Pt = [mid[0] + d[0] * 10, mid[1] + d[1] * 10];
        if (inside(dp)) raw.push({ kind: "dot", pts: [dp], row: rowK, u: u + ustep / 2 });
      }
    }
  }

  // urutan kerja: tepi kain dulu, lalu baris demi baris (zig-zag supaya tangan tidak melompat jauh)
  raw.sort((a, b) => (a.row !== b.row ? a.row - b.row : (a.row & 1 ? -1 : 1) * (a.u - b.u)));
  const frame: Raw[] = [];
  for (const ins of [20, 31]) {
    frame.push({ kind: "line", row: -999, u: 0, pts: resample([[ins, h - ins], [ins, ins], [w - ins, ins], [w - ins, h - ins], [ins, h - ins]], 3) });
  }
  const all = [...frame, ...raw];

  const strokes: Stroke[] = all.map((r, i) => {
    const sd = seed + i;
    if (r.kind === "dot") {
      const bs: Bead[] = [{ x: r.pts[0][0], y: r.pts[0][1], r: line * (0.8 + random(sd) * 0.35) }];
      return { kind: "dot", pts: r.pts, beads: bs, d: beadD(bs), cost: 5 };
    }
    const bs = beads(r.pts, line, sd);
    const d = beadD(bs);
    if (r.kind === "fill") return { kind: "fill", pts: r.pts, beads: bs, d, poly: polyStr(r.pts), cost: bs.length + 12 };
    return { kind: "line", pts: r.pts, beads: bs, d, cost: bs.length };
  });
  const starts: number[] = [];
  let acc = 0;
  for (const s of strokes) {
    starts.push(acc);
    acc += s.cost;
  }

  // remukan: retak bercabang, terutama di bidang tembokan
  let crackle = "";
  const crack = (p0: Pt, ang: number, len: number, sd: string, depth: number) => {
    let p = p0;
    let a = ang;
    let d = `M${r2(p[0])} ${r2(p[1])}`;
    const n = Math.floor(len / 5);
    for (let i = 0; i < n; i++) {
      a += (random(sd + "a" + i) - 0.5) * 0.9;
      p = [p[0] + Math.cos(a) * 5, p[1] + Math.sin(a) * 5];
      d += `L${r2(p[0])} ${r2(p[1])}`;
      if (depth < 2 && random(sd + "br" + i) > 0.93) crack(p, a + (random(sd + "bd" + i) > 0.5 ? 0.9 : -0.9), len * 0.45, sd + "c" + i, depth + 1);
    }
    crackle += d;
  };
  strokes.forEach((s, i) => {
    if (s.kind !== "fill") return;
    const xs = s.pts.map((p) => p[0]);
    const ys = s.pts.map((p) => p[1]);
    const cx = (Math.min(...xs) + Math.max(...xs)) / 2;
    const cy = (Math.min(...ys) + Math.max(...ys)) / 2;
    for (let j = 0; j < 3; j++) {
      const a = random(seed + "ca" + i + j) * Math.PI;
      crack([cx - Math.cos(a) * 50, cy - Math.sin(a) * 50], a, 100, seed + "cr" + i + "_" + j, 0);
    }
  });
  for (let j = 0; j < 26; j++) {
    const p: Pt = [random(seed + "gx" + j) * w, random(seed + "gy" + j) * h];
    crack(p, random(seed + "ga" + j) * 6.28, 160 + random(seed + "gl" + j) * 200, seed + "g" + j, 0);
  }

  return { w, h, strokes, starts, total: acc, crackle };
};

/** Bagian malam yang sudah tergores pada progres p (0..1). */
export const waxSoFar = (m: Motif, p: number): { d: string; fills: { poly: string; a: number }[]; tip: Pt; tool: boolean } => {
  const K = p * m.total;
  let d = "";
  const fills: { poly: string; a: number }[] = [];
  let tip: Pt = [m.w * 0.5, m.h * 0.5];
  for (let i = 0; i < m.strokes.length; i++) {
    const s = m.strokes[i];
    const st = m.starts[i];
    if (st >= K) break;
    const done = K - st;
    if (done >= s.cost) {
      d += s.d;
      if (s.kind === "fill") fills.push({ poly: s.poly, a: 1 });
      const b = s.beads[s.beads.length - 1];
      tip = [b.x, b.y];
    } else {
      const n = Math.max(1, Math.min(s.beads.length, Math.ceil(done)));
      d += beadD(s.beads, 0, n);
      const b = s.beads[n - 1];
      tip = [b.x, b.y];
      if (s.kind === "fill" && done > s.beads.length) fills.push({ poly: s.poly, a: (done - s.beads.length) / 12 });
    }
  }
  return { d, fills, tip, tool: K < m.total };
};

/** Titik ujung alat pada progres p, untuk tangan. */
export const tipAt = (m: Motif, p: number): Pt => {
  const K = Math.max(0, Math.min(m.total - 0.001, p * m.total));
  let lo = 0;
  let hi = m.strokes.length - 1;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (m.starts[mid] <= K) lo = mid;
    else hi = mid - 1;
  }
  const s = m.strokes[lo];
  const n = Math.max(0, Math.min(s.beads.length - 1, Math.floor(K - m.starts[lo])));
  return [s.beads[n].x, s.beads[n].y];
};

/** Garis pensil (hanya garis, tanpa titik dan tembokan) sampai progres p. */
export const pencilSoFar = (m: Motif, p: number): string => {
  const lines = m.strokes.filter((s) => s.kind !== "dot");
  const total = lines.reduce((a, s) => a + s.pts.length, 0);
  let left = p * total;
  let d = "";
  for (const s of lines) {
    if (left <= 0) break;
    const n = Math.min(s.pts.length, Math.ceil(left));
    left -= s.pts.length;
    if (n < 2) continue;
    d += s.pts.slice(0, n).map((q, i) => `${i ? "L" : "M"}${r2(q[0])} ${r2(q[1])}`).join("");
  }
  return d;
};

export const pencilTip = (m: Motif, p: number): Pt => {
  const lines = m.strokes.filter((s) => s.kind !== "dot");
  const total = lines.reduce((a, s) => a + s.pts.length, 0);
  let left = Math.max(0, Math.min(total - 1, p * total));
  for (const s of lines) {
    if (left < s.pts.length) return s.pts[Math.floor(left)];
    left -= s.pts.length;
  }
  const l = lines[lines.length - 1];
  return l.pts[l.pts.length - 1];
};
