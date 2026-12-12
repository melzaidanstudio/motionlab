/**
 * Peta sederhana: laut toska dengan tanda ombak "~", daratan oker bergaris tinta + garis pantai putus-putus
 * di dalam, pin lokasi yang memantul, panah rute yang tergambar pelan, dan orang mini yang berbaris.
 *
 * Koordinat: buat proyeksi dengan `proj(box)` lalu ubah bujur/lintang ke layar: `pr.p(lon, lat)`.
 * Garis pantai = daftar [bujur, lintang] (sederhanakan! 12-30 titik cukup), digambar halus dengan `smooth()`.
 */
import React from "react";
import { C, HAND } from "./palette";
import { Folk } from "./person";
import { hash, P, pop, qAngle, qPoint, smooth } from "./util";

export type Box = { lon0: number; lon1: number; lat0: number; lat1: number; x: number; y: number; w: number };
/** Proyeksi datar sederhana (equirectangular). lat0 = lintang atas (paling utara), lat1 = bawah. */
export const proj = (b: Box) => {
  const k = b.w / (b.lon1 - b.lon0);
  return {
    k,
    p: (lon: number, lat: number): P => ({ x: b.x + (lon - b.lon0) * k, y: b.y + (b.lat0 - lat) * k }),
  };
};
export type Proj = ReturnType<typeof proj>;

/** Garis pantai Jawa bagian barat (disederhanakan, cukup untuk kartun; bukan peta resmi). */
export const JAWA_BARAT: [number, number][] = [
  [105.82, -5.88], [106.05, -5.98], [106.2, -6.0], [106.45, -6.02], [106.68, -6.08], [106.83, -6.1], [106.98, -6.05],
  [107.05, -5.92], [107.22, -5.98], [107.4, -6.1], [107.62, -6.2], [107.88, -6.22], [108.15, -6.28], [108.32, -6.24],
  [108.45, -6.4], [108.6, -6.7], [108.85, -6.82], [109.2, -6.86], [109.4, -6.9], [109.4, -7.75], [108.9, -7.7],
  [108.6, -7.72], [108.2, -7.8], [107.75, -7.6], [107.3, -7.45], [106.75, -7.3], [106.45, -7.0], [106.05, -6.85],
  [105.55, -6.85], [105.25, -6.78], [105.45, -6.6], [105.75, -6.45], [105.85, -6.1],
];
/** Ujung tenggara Sumatra (Lampung), untuk konteks di kiri atas. */
export const SUMATRA_SE: [number, number][] = [
  [104.8, -5.2], [105.3, -5.5], [105.6, -5.7], [105.85, -5.75], [105.7, -5.95], [105.3, -5.95], [104.9, -5.8], [104.5, -5.55], [104.4, -5.2],
];

/** Lembar peta: laut + tanda ombak + bingkai kertas. Isi lewat children. */
export const MapSheet: React.FC<{ f: number; x?: number; y?: number; w?: number; h?: number; children?: React.ReactNode }> = ({
  f,
  x = 40,
  y = 640,
  w = 1000,
  h = 900,
  children,
}) => (
  <g>
    <rect x={x + 12} y={y + 14} width={w} height={h} rx={18} fill={C.ink} opacity={0.9} />
    <rect x={x} y={y} width={w} height={h} rx={18} fill={C.sea} stroke={C.ink} strokeWidth={7} />
    <clipPath id={`mapclip${x}${y}`}>
      <rect x={x} y={y} width={w} height={h} rx={18} />
    </clipPath>
    <g clipPath={`url(#mapclip${x}${y})`}>
      {Array.from({ length: 34 }, (_, i) => {
        const wx = x + 30 + hash(i * 3.1) * (w - 60);
        const wy = y + 30 + hash(i * 7.7) * (h - 60);
        const d = Math.sin(f * 0.08 + i) * 4;
        return <path key={i} d={`M${wx + d},${wy} q8,-8 16,0 q8,8 16,0`} fill="none" stroke={C.seaLine} strokeWidth={4} strokeLinecap="round" />;
      })}
      {children}
    </g>
    <rect x={x + 10} y={y + 10} width={w - 20} height={h - 20} rx={12} fill="none" stroke={C.ink} strokeWidth={2.5} strokeDasharray="14 8" opacity={0.6} />
  </g>
);

/** Daratan dari titik bujur/lintang. `fill` oker, garis tinta, garis pantai putus-putus di dalam. */
export const Land: React.FC<{ pr: Proj; pts: [number, number][]; fill?: string }> = ({ pr, pts, fill = C.land }) => {
  const d = smooth(pts.map(([lo, la]) => pr.p(lo, la)));
  return (
    <g>
      <path d={d} fill="none" stroke={C.white} strokeWidth={22} strokeLinejoin="round" opacity={0.55} />
      <path d={d} fill={fill} stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
    </g>
  );
};

/** Pulau gumpal sederhana di koordinat layar (tanpa data peta). */
export const Island: React.FC<{ x: number; y: number; rx: number; ry: number; seed: number; fill?: string; trees?: number }> = ({
  x,
  y,
  rx,
  ry,
  seed,
  fill = C.land,
  trees = 0,
}) => {
  const d = smooth(
    Array.from({ length: 10 }, (_, i) => {
      const a = (i / 10) * Math.PI * 2;
      const k = 0.82 + 0.3 * hash(seed * 13 + i);
      return { x: x + Math.cos(a) * rx * k, y: y + Math.sin(a) * ry * k };
    }),
  );
  return (
    <g>
      <path d={d} fill="none" stroke={C.white} strokeWidth={18} opacity={0.55} />
      <path d={d} fill={fill} stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
      {Array.from({ length: trees }, (_, i) => {
        const tx = x + (hash(seed + i * 5) - 0.5) * rx * 1.1;
        const ty = y + (hash(seed + i * 9) - 0.5) * ry * 0.9;
        return (
          <g key={i}>
            <path d={`M${tx},${ty + 14} L${tx},${ty}`} stroke={C.woodDark} strokeWidth={5} />
            <circle cx={tx} cy={ty - 6} r={14} fill={C.hill} stroke={C.ink} strokeWidth={4} />
          </g>
        );
      })}
    </g>
  );
};

/** Bukit/gunung kecil di peta (segitiga bulat). */
export const Hill: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <path
    transform={`translate(${x} ${y}) scale(${s})`}
    d="M-40,0 Q-14,-56 0,-58 Q14,-56 40,0 Z"
    fill={C.hill}
    stroke={C.ink}
    strokeWidth={5}
    strokeLinejoin="round"
  />
);

/** Pin lokasi: jatuh dan memantul di frame `from`. Label di samping (side = "r" | "l" | "b"). */
export const Pin: React.FC<{ f: number; from: number; x: number; y: number; label?: string; color?: string; side?: "r" | "l" | "b"; size?: number }> = ({
  f,
  from,
  x,
  y,
  label,
  color = C.red,
  side = "r",
  size = 40,
}) => {
  const t = pop(f, from, 10);
  if (f < from) return null;
  const drop = (1 - t) * -80;
  const lw = label ? label.length * size * 0.42 + 30 : 0;
  const lx = side === "r" ? 34 : side === "l" ? -34 - lw : -lw / 2;
  const ly = side === "b" ? 24 : -size * 1.4;
  return (
    <g transform={`translate(${x} ${y + drop})`}>
      <ellipse cx={0} cy={4} rx={14} ry={5} fill={C.ink} opacity={0.3} />
      <path d="M0,0 C-8,-20 -26,-30 -26,-50 A26,26 0 1 1 26,-50 C26,-30 8,-20 0,0 Z" fill={color} stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
      <circle cx={0} cy={-50} r={9} fill={C.white} stroke={C.ink} strokeWidth={3} />
      {label ? (
        <g opacity={t} transform={`translate(${lx} ${ly})`}>
          <rect x={0} y={-size * 0.5} width={lw} height={size * 1.15} rx={size * 0.3} fill={C.white} stroke={C.ink} strokeWidth={4} />
          <text x={lw / 2} y={size * 0.38} textAnchor="middle" fontFamily={HAND} fontSize={size} fill={C.ink}>
            {label}
          </text>
        </g>
      ) : null}
    </g>
  );
};

/** Label peta tanpa pin (nama laut, pulau). Miring sedikit, tulisan tangan. */
export const MapLabel: React.FC<{ x: number; y: number; text: string; size?: number; r?: number; color?: string; o?: number }> = ({
  x,
  y,
  text,
  size = 34,
  r = -4,
  color = C.inkSoft,
  o = 1,
}) => (
  <text x={x} y={y} transform={`rotate(${r} ${x} ${y})`} textAnchor="middle" fontFamily={HAND} fontSize={size} fill={color} opacity={o} letterSpacing={2}>
    {text}
  </text>
);

export type Curve = { a: P; c: P; b: P };
/** Bezier kuadrat sebagian (0..t) — untuk panah yang "tergambar". */
const partial = (r: Curve, t: number) => {
  const c1 = { x: r.a.x + (r.c.x - r.a.x) * t, y: r.a.y + (r.c.y - r.a.y) * t };
  const e = qPoint(r.a, r.c, r.b, t);
  return `M${r.a.x},${r.a.y} Q${c1.x},${c1.y} ${e.x},${e.y}`;
};

/** Panah rute tergambar dari t=0 ke t. Garis putus-putus tebal + kepala panah di ujung. */
export const Route: React.FC<{ r: Curve; t: number; color?: string; dashed?: boolean; w?: number }> = ({ r, t, color = C.red, dashed = true, w = 12 }) => {
  if (t <= 0.001) return null;
  const e = qPoint(r.a, r.c, r.b, t);
  const ang = qAngle(r.a, r.c, r.b, Math.max(0.01, t));
  return (
    <g>
      <path d={partial(r, t)} fill="none" stroke={C.ink} strokeWidth={w + 8} strokeLinecap="round" strokeDasharray={dashed ? `${w * 2.2} ${w * 1.3}` : undefined} />
      <path d={partial(r, t)} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dashed ? `${w * 2.2} ${w * 1.3}` : undefined} />
      <g transform={`translate(${e.x} ${e.y}) rotate(${ang})`}>
        <path d={`M${w * 2.6},0 L${-w * 1.2},${-w * 2} L${-w * 0.4},0 L${-w * 1.2},${w * 2} Z`} fill={color} stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
      </g>
    </g>
  );
};

/** Titik pada rute (untuk menaruh mobil/kapal/pasukan). */
export const along = (r: Curve, t: number) => ({ p: qPoint(r.a, r.c, r.b, t), ang: qAngle(r.a, r.c, r.b, Math.min(0.999, Math.max(0.001, t))) });

/** Barisan orang mini mengikuti rute di belakang posisi t (pasukan, rombongan). */
export const Marchers: React.FC<{ r: Curve; t: number; n: number; gap?: number; s?: number; body?: string; hat?: string; f: number; flagEvery?: number }> = ({
  r,
  t,
  n,
  gap = 0.035,
  s = 1,
  body,
  hat,
  f,
  flagEvery = 0,
}) => (
  <g>
    {Array.from({ length: n }, (_, i) => {
      const ti = t - (i + 1) * gap;
      if (ti < 0) return null;
      const p = qPoint(r.a, r.c, r.b, ti);
      const side = (i % 2 ? 1 : -1) * 14 * s;
      return <Folk key={i} x={p.x + side * 0.3} y={p.y + side} s={s} body={body} hat={hat} step={f * 0.25 + i * 0.5} flag={flagEvery && i % flagEvery === 0 ? C.red : undefined} />;
    })}
  </g>
);

/** Mawar arah mata angin kecil (dekorasi peta). */
export const Compass: React.FC<{ x: number; y: number; s?: number; f?: number }> = ({ x, y, s = 1, f = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s}) rotate(${Math.sin(f * 0.05) * 4})`}>
    <circle r={44} fill={C.white} stroke={C.ink} strokeWidth={4} />
    <path d="M0,-40 L10,0 L0,40 L-10,0 Z" fill={C.red} stroke={C.ink} strokeWidth={3} />
    <path d="M-40,0 L0,-8 L40,0 L0,8 Z" fill={C.cream} stroke={C.ink} strokeWidth={3} />
    <text x={0} y={-50} textAnchor="middle" fontFamily={HAND} fontSize={28} fill={C.ink}>
      U
    </text>
  </g>
);
