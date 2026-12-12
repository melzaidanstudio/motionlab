import React, { useMemo } from "react";
import { clamp01, rnd } from "./motion";
import { OrnamentSet, useTheme } from "./theme";

/**
 * ORNAMEN BUNGA YANG MENGGAMBAR DIRI.
 * Tiap ranting (Sprig) dihitung dari seed: batang kurva, daun berselang, bunga di ujung.
 * Urutan gambar: garis tinta tumbuh dari pangkal ke ujung, lalu cat air lembut mengisi
 * (sedikit meleset dari garis, tepi basah bergelombang lewat filter).
 */
export type SprigSpec = {
  readonly x: number;
  readonly y: number;
  /** Arah tumbuh, derajat (0 = kanan, 90 = bawah). */
  readonly angle: number;
  readonly length: number;
  /** Lengkung batang, -1..1 (tanda = sisi lengkung). */
  readonly bend: number;
  readonly seed: string;
  /** Frame mulai menggambar dan lamanya. */
  readonly at: number;
  readonly dur?: number;
  /** 0 tanpa bunga, 1 bunga di ujung, 2 tambah bunga di cabang. */
  readonly flowers?: number;
  readonly leaves?: number;
  readonly flowerScale?: number;
};

type Pt = { x: number; y: number };
type El = { kind: "leaf" | "flower" | "berry" | "bud"; x: number; y: number; a: number; s: number; start: number; tone: number; seed: string };
type Geom = { stem: string; twigs: { d: string; start: number }[]; els: El[] };

const cubic = (p0: number, p1: number, p2: number, p3: number, t: number): number =>
  (1 - t) ** 3 * p0 + 3 * (1 - t) ** 2 * t * p1 + 3 * (1 - t) * t * t * p2 + t ** 3 * p3;
const dcubic = (p0: number, p1: number, p2: number, p3: number, t: number): number =>
  3 * (1 - t) ** 2 * (p1 - p0) + 6 * (1 - t) * t * (p2 - p1) + 3 * t * t * (p3 - p2);

const geom = (sp: SprigSpec, o: OrnamentSet): Geom => {
  const a = (sp.angle * Math.PI) / 180;
  const u = { x: Math.cos(a), y: Math.sin(a) };
  const n = { x: -Math.sin(a), y: Math.cos(a) };
  const L = sp.length;
  const b = sp.bend;
  const loc = (al: number, pe: number): Pt => ({ x: sp.x + u.x * al + n.x * pe, y: sp.y + u.y * al + n.y * pe });
  const P = [loc(0, 0), loc(0.33 * L, 0.22 * b * L), loc(0.67 * L, 0.3 * b * L), loc(L, 0.18 * b * L)];
  const at = (t: number): Pt => ({ x: cubic(P[0].x, P[1].x, P[2].x, P[3].x, t), y: cubic(P[0].y, P[1].y, P[2].y, P[3].y, t) });
  const tan = (t: number): number =>
    (Math.atan2(dcubic(P[0].y, P[1].y, P[2].y, P[3].y, t), dcubic(P[0].x, P[1].x, P[2].x, P[3].x, t)) * 180) / Math.PI;
  const stem = `M${P[0].x} ${P[0].y} C${P[1].x} ${P[1].y} ${P[2].x} ${P[2].y} ${P[3].x} ${P[3].y}`;
  const els: El[] = [];
  const twigs: Geom["twigs"] = [];
  const r = (k: string): number => rnd(`${sp.seed}-${k}`);

  const nLeaves = Math.max(2, Math.round((sp.leaves ?? 6) * o.density));
  const leafBase = L * (o.leaf === "oval" ? 0.15 : 0.22);
  for (let i = 0; i < nLeaves; i++) {
    const t = 0.1 + ((i + 0.5) / nLeaves) * 0.8;
    const side = i % 2 === 0 ? 1 : -1;
    const p = at(t);
    const ang = tan(t) + side * (38 + r(`la${i}`) * 26);
    const s = leafBase * (1.08 - t * 0.42) * (0.8 + r(`ls${i}`) * 0.4);
    els.push({ kind: "leaf", x: p.x, y: p.y, a: ang, s, start: t * 0.62, tone: r(`lt${i}`), seed: `${sp.seed}l${i}` });
    if (o.leaf === "oval") {
      // eukaliptus: daun berpasangan
      const ang2 = tan(t) - side * (40 + r(`lb${i}`) * 20);
      els.push({ kind: "leaf", x: p.x, y: p.y, a: ang2, s: s * 0.85, start: t * 0.62 + 0.03, tone: r(`lu${i}`), seed: `${sp.seed}m${i}` });
    }
  }

  const fl = sp.flowers ?? 1;
  const fs = L * 0.17 * (sp.flowerScale ?? 1);
  const flowerKind: El["kind"] = o.flower === "kuncup" ? "bud" : "flower";
  if (fl >= 1) {
    const tip = at(1);
    els.push({ kind: flowerKind, x: tip.x, y: tip.y, a: tan(1), s: fs, start: 0.6, tone: r("ft"), seed: `${sp.seed}f0` });
  }
  if (fl >= 2) {
    const t = 0.52;
    const p = at(t);
    const side = b >= 0 ? -1 : 1;
    const ta = ((tan(t) + side * 36) * Math.PI) / 180;
    const tl = L * 0.3;
    const end = { x: p.x + Math.cos(ta) * tl, y: p.y + Math.sin(ta) * tl };
    const mid = { x: (p.x + end.x) / 2 - Math.sin(ta) * tl * 0.12 * side, y: (p.y + end.y) / 2 + Math.cos(ta) * tl * 0.12 * side };
    twigs.push({ d: `M${p.x} ${p.y} Q${mid.x} ${mid.y} ${end.x} ${end.y}`, start: t * 0.62 });
    els.push({ kind: flowerKind, x: end.x, y: end.y, a: (ta * 180) / Math.PI, s: fs * 0.72, start: t * 0.62 + 0.2, tone: r("ft2"), seed: `${sp.seed}f1` });
  }
  if (o.berries) {
    for (let k = 0; k < 4; k++) {
      const t = 0.3 + k * 0.17;
      const p = at(t);
      const side = k % 2 === 0 ? -1 : 1;
      const ba = ((tan(t) + side * 70) * Math.PI) / 180;
      const bl = L * 0.07;
      const end = { x: p.x + Math.cos(ba) * bl, y: p.y + Math.sin(ba) * bl };
      twigs.push({ d: `M${p.x} ${p.y} L${end.x} ${end.y}`, start: t * 0.62 });
      els.push({ kind: "berry", x: end.x, y: end.y, a: 0, s: L * 0.022, start: t * 0.62 + 0.1, tone: r(`bt${k}`), seed: `${sp.seed}b${k}` });
    }
  }
  return { stem, twigs, els };
};

// ---- bentuk dasar, sumbu +x = arah tumbuh -------------------------------------
const leafPath = (s: number, oval: boolean): string => {
  if (oval) {
    const p = s * 0.18;
    const w = s * 0.42;
    return `M${p} 0 C${p} ${-w * 1.25} ${s} ${-w * 1.25} ${s} 0 C${s} ${w * 1.25} ${p} ${w * 1.25} ${p} 0 Z`;
  }
  const w = s * 0.3;
  return `M0 0 C${s * 0.28} ${-w} ${s * 0.72} ${-w * 0.85} ${s} 0 C${s * 0.72} ${w * 0.85} ${s * 0.28} ${w} 0 0 Z`;
};
const midrib = (s: number, oval: boolean): string => (oval ? `M0 0 L${s * 0.75} 0` : `M0 0 Q${s * 0.5} ${s * 0.04} ${s * 0.86} 0`);

const roseLines = (R: number, seed: string): string[] => {
  // mawar gaya ilustrasi: kuncup tengah melingkar kecil, 3 kelopak dalam berbentuk C, 5 kelopak luar bertepi bergelombang
  const rot = rnd(`${seed}rot`) * Math.PI * 2;
  const p = (ang: number, rr: number): string => `${(Math.cos(ang) * rr).toFixed(1)} ${(Math.sin(ang) * rr).toFixed(1)}`;
  let d = "";
  const N = 14;
  for (let k = 0; k <= N; k++) {
    const ang = rot + k * 0.62;
    const rad = R * (0.06 + 0.24 * (k / N));
    d += `${k === 0 ? "M" : "L"}${p(ang, rad)} `;
  }
  const out = [d];
  for (let j = 0; j < 3; j++) {
    const c0 = rot + 0.6 + (j * Math.PI * 2) / 3;
    out.push(`M${p(c0 - 1.25, R * 0.36)} C${p(c0 - 0.9, R * 0.66)} ${p(c0 + 0.9, R * 0.66)} ${p(c0 + 1.3, R * 0.4)}`);
  }
  for (let j = 0; j < 5; j++) {
    const c0 = rot + 0.3 + (j * Math.PI * 2) / 5;
    out.push(`M${p(c0 - 0.78, R * 0.7)} C${p(c0 - 0.6, R * 1.08)} ${p(c0 - 0.05, R * 1.02)} ${p(c0, R * 0.96)} S${p(c0 + 0.62, R * 1.06)} ${p(c0 + 0.8, R * 0.72)}`);
  }
  return out;
};
const melatiPetal = (R: number): string =>
  `M0 0 C${R * 0.3} ${-R * 0.34} ${R * 0.82} ${-R * 0.26} ${R} 0 C${R * 0.82} ${R * 0.26} ${R * 0.3} ${R * 0.34} 0 0 Z`;
const budPath = (s: number): string => `M0 0 C${s * 0.15} ${-s * 0.42} ${s * 0.75} ${-s * 0.38} ${s} 0 C${s * 0.75} ${s * 0.38} ${s * 0.15} ${s * 0.42} 0 0 Z`;

/** Satu kanvas SVG berisi banyak ranting, satu filter cat air bersama. */
export const Botanical: React.FC<{
  frame: number;
  specs: readonly SprigSpec[];
  width: number;
  height: number;
  style?: React.CSSProperties;
  id: string;
  /** Tebal garis tinta. */
  stroke?: number;
}> = ({ frame, specs, width, height, style, id, stroke = 2.2 }) => {
  const { c, o } = useTheme();
  const geoms = useMemo(() => specs.map((s) => geom(s, o)), [specs, o]);
  const oval = o.leaf === "oval";
  const fid = `wc-${id}`;

  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} style={{ position: "absolute", overflow: "visible", ...style }}>
      <defs>
        <filter id={fid} x="-20%" y="-20%" width="140%" height="140%">
          <feTurbulence type="fractalNoise" baseFrequency="0.045" numOctaves="2" seed="3" result="t" />
          <feDisplacementMap in="SourceGraphic" in2="t" scale="9" xChannelSelector="R" yChannelSelector="G" result="d" />
          <feGaussianBlur in="d" stdDeviation="1.1" result="soft" />
          {/* tepi basah: pinggir bidang sedikit lebih pekat */}
          <feMorphology in="d" operator="erode" radius="2.5" result="inner" />
          <feComposite in="soft" in2="inner" operator="out" result="edge" />
          <feMerge>
            <feMergeNode in="soft" />
            <feMergeNode in="edge" />
          </feMerge>
        </filter>
      </defs>
      {specs.map((sp, si) => {
        const g = geoms[si];
        const dur = sp.dur ?? 45;
        const p = ((frame - sp.at) / dur) * 1.15;
        if (p <= 0) return null;
        const draw = (start: number, len = 0.28): number => clamp01((p - start) / len);
        const wash = (start: number): number => clamp01((p - start - 0.22) / 0.4);
        const sway = (seed: string): number => Math.sin(frame * 0.045 + rnd(seed) * 6.28) * 2.2;
        const stemP = clamp01(p / 0.7);
        const line = (d: string, pr: number, w = stroke, key?: string) =>
          pr > 0 ? (
            <path key={key} d={d} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - pr} fill="none" stroke={c.line} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />
          ) : null;

        // cat air: digambar di bawah garis, meleset 3 px
        const fills = g.els.map((e, k) => {
          const w = wash(e.start);
          if (w <= 0) return null;
          const tf = `translate(${e.x + 3} ${e.y + 2.5}) rotate(${e.a + sway(e.seed)})`;
          if (e.kind === "leaf") {
            return <path key={k} d={leafPath(e.s, oval)} transform={tf} fill={e.tone > 0.5 ? c.leaf : c.leafDeep} opacity={w * (0.55 + e.tone * 0.25)} />;
          }
          if (e.kind === "flower") {
            if (o.flower === "melati") {
              return (
                <g key={k} transform={tf} opacity={w}>
                  {[0, 1, 2, 3, 4].map((j) => (
                    <path key={j} d={melatiPetal(e.s)} transform={`rotate(${j * 72})`} fill={c.flower} />
                  ))}
                  <circle r={e.s * 0.2} fill={c.flowerDeep} />
                </g>
              );
            }
            return (
              <g key={k} transform={tf} opacity={w}>
                <circle r={e.s * 1.0} fill={c.flower} opacity={0.95} />
                <circle r={e.s * 0.62} cx={e.s * 0.08} cy={e.s * 0.05} fill={c.flowerDeep} opacity={0.5} />
                <circle r={e.s * 0.3} cx={e.s * 0.04} fill={c.flowerDeep} opacity={0.7} />
              </g>
            );
          }
          if (e.kind === "bud") return <path key={k} d={budPath(e.s)} transform={tf} fill={c.flowerDeep} opacity={w * 0.8} />;
          return <circle key={k} cx={e.x + 2} cy={e.y + 2} r={e.s} fill={c.leafDeep} opacity={w * 0.85} />;
        });

        const lines = g.els.map((e, k) => {
          const pr = draw(e.start);
          if (pr <= 0) return null;
          const tf = `translate(${e.x} ${e.y}) rotate(${e.a + sway(e.seed)})`;
          const sw = stroke * 0.8;
          if (e.kind === "leaf") {
            return (
              <g key={k} transform={tf}>
                {line(leafPath(e.s, oval), pr, sw)}
                {line(midrib(e.s, oval), clamp01(pr * 1.3 - 0.3), sw * 0.7)}
              </g>
            );
          }
          if (e.kind === "flower") {
            if (o.flower === "melati") {
              return (
                <g key={k} transform={tf}>
                  {[0, 1, 2, 3, 4].map((j) => (
                    <g key={j} transform={`rotate(${j * 72})`}>{line(melatiPetal(e.s), clamp01(pr * 1.6 - j * 0.12), sw)}</g>
                  ))}
                </g>
              );
            }
            return <g key={k} transform={tf}>{roseLines(e.s, e.seed).map((d, j) => line(d, clamp01(pr * 1.5 - j * 0.1), sw * 0.9, `r${j}`))}</g>;
          }
          if (e.kind === "bud") return <g key={k} transform={tf}>{line(budPath(e.s), pr, sw)}</g>;
          return pr > 0.5 ? <circle key={k} cx={e.x} cy={e.y} r={e.s} fill="none" stroke={c.line} strokeWidth={sw * 0.8} /> : null;
        });

        return (
          <g key={si}>
            <g filter={`url(#${fid})`}>{fills}</g>
            {line(g.stem, stemP, stroke * 1.1)}
            {g.twigs.map((tw, k) => line(tw.d, draw(tw.start, 0.25), stroke * 0.9, `tw${k}`))}
            {lines}
          </g>
        );
      })}
    </svg>
  );
};

// ---- susunan siap pakai ---------------------------------------------------------

/** Rangkaian melingkar (wreath) di sekitar monogram: ranting tumbuh mengikuti lingkaran dari bawah ke atas, dua sisi. */
export const wreath = (cx: number, cy: number, r: number, at: number, seed: string, perSide = 3, spanDeg = 130): SprigSpec[] => {
  const out: SprigSpec[] = [];
  for (const side of [-1, 1]) {
    for (let i = 0; i < perSide; i++) {
      // sudut posisi: mulai di bawah (90deg), naik ke samping
      const pos = 90 + side * (14 + (i * spanDeg) / perSide);
      const pr = (pos * Math.PI) / 180;
      const x = cx + Math.cos(pr) * r;
      const y = cy + Math.sin(pr) * r;
      const tangent = pos + side * 90; // arah tumbuh searah lingkaran, menjauh dari bawah
      out.push({
        x,
        y,
        angle: tangent,
        length: (2 * Math.PI * r * (spanDeg / 360)) / perSide + 40,
        bend: side * -0.55,
        seed: `${seed}${side}${i}`,
        at: at + i * 9,
        dur: 40,
        flowers: i === perSide - 1 ? 1 : i === 0 ? 1 : 0,
        leaves: 5,
        flowerScale: 1.05,
      });
    }
  }
  return out;
};

/** Ikat bunga di sudut: n ranting mengipas dari satu titik. */
export const corner = (x: number, y: number, dirDeg: number, spreadDeg: number, n: number, length: number, at: number, seed: string): SprigSpec[] =>
  Array.from({ length: n }, (_, i) => {
    const t = n === 1 ? 0.5 : i / (n - 1);
    return {
      x,
      y,
      angle: dirDeg - spreadDeg / 2 + spreadDeg * t,
      length: length * (0.75 + rnd(`${seed}len${i}`) * 0.4) * (i === Math.floor(n / 2) ? 1.12 : 1),
      bend: (t - 0.5) * 1.1 + (rnd(`${seed}b${i}`) - 0.5) * 0.3,
      seed: `${seed}${i}`,
      at: at + i * 7,
      dur: 48,
      flowers: i === Math.floor(n / 2) ? 2 : i % 2 === 0 ? 1 : 0,
      leaves: 6,
    };
  });

/** Pemisah: dua ranting kecil yang tumbuh dari tengah ke kiri dan kanan. */
export const divider = (cx: number, cy: number, half: number, at: number, seed: string): SprigSpec[] => [
  { x: cx - 16, y: cy, angle: 180, length: half, bend: 0.25, seed: `${seed}L`, at, dur: 40, flowers: 1, leaves: 5, flowerScale: 0.8 },
  { x: cx + 16, y: cy, angle: 0, length: half, bend: -0.25, seed: `${seed}R`, at, dur: 40, flowers: 1, leaves: 5, flowerScale: 0.8 },
];
