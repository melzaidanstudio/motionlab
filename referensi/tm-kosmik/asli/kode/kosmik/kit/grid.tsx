/**
 * Kisi ruang-waktu (bidang miring pseudo-3D) yang bisa melengkung: untuk gravitasi, medan, gelombang.
 * Bidang memakai koordinat (u, v) di -1..1. Proyeksi ke layar: x = cx + u*hw, y = cy + v*hw*tilt + dip(u,v).
 * - well(A, r0): lekukan sumur di pusat (A px ke bawah, lebar r0).
 * - <WarpGrid>: menggambar garis kisi dengan fungsi dip apa pun.
 * - gridPt(...): titik layar untuk (u,v) (pakai untuk menaruh planet di atas kisi).
 * - <FrontRing>: cincin muka gelombang di radius R (satuan u) mengikuti lekukan.
 */
import React from "react";

export type Plane = { cx: number; cy: number; hw: number; tilt: number; dip: (u: number, v: number) => number };

export const well = (A: number, r0: number) => (u: number, v: number) => {
  const r = Math.hypot(u, v);
  return A / (1 + (r / r0) * (r / r0));
};

export const gridPt = (p: Plane, u: number, v: number): [number, number] => [p.cx + u * p.hw, p.cy + v * p.hw * p.tilt + p.dip(u, v)];

export const WarpGrid: React.FC<{ p: Plane; n?: number; color?: string; o?: number; ext?: number }> = ({ p, n = 22, color = "#8FB8FF", o = 0.7, ext = 2.2 }) => {
  const lines: string[] = [];
  const S = 64;
  for (let i = 0; i <= n; i++) {
    const a = -ext + (2 * ext * i) / n;
    const h: string[] = [];
    const v: string[] = [];
    for (let k = 0; k <= S; k++) {
      const b = -ext + (2 * ext * k) / S;
      const [x1, y1] = gridPt(p, b, a);
      const [x2, y2] = gridPt(p, a, b);
      h.push(`${x1.toFixed(1)},${y1.toFixed(1)}`);
      v.push(`${x2.toFixed(1)},${y2.toFixed(1)}`);
    }
    lines.push(h.join(" "), v.join(" "));
  }
  const mid = `k-gm-${Math.round(p.cx)}-${Math.round(p.cy)}`;
  return (
    <g opacity={o}>
      <defs>
        <radialGradient id={`${mid}-g`} cx={p.cx} cy={p.cy} r={p.hw * 1.9} gradientUnits="userSpaceOnUse" gradientTransform={`translate(${p.cx} ${p.cy}) scale(1 ${p.tilt * 1.5}) translate(${-p.cx} ${-p.cy})`}>
          <stop offset="0.45" stopColor="#FFFFFF" />
          <stop offset="1" stopColor="#000000" />
        </radialGradient>
        <mask id={mid} maskUnits="userSpaceOnUse" x={-2000} y={-2000} width={6000} height={6000}>
          <rect x={-2000} y={-2000} width={6000} height={6000} fill={`url(#${mid}-g)`} />
        </mask>
      </defs>
      <g mask={`url(#${mid})`}>
      {lines.map((pts, i) => (
        <polyline key={i} points={pts} fill="none" stroke={color} strokeWidth={i % 2 ? 2.5 : 3} strokeLinejoin="round" opacity={0.85} />
      ))}
      </g>
    </g>
  );
};

export const FrontRing: React.FC<{ p: Plane; R: number; color?: string; o?: number; w?: number }> = ({ p, R, color = "#FFE38A", o = 1, w = 10 }) => {
  if (R <= 0) return null;
  const pts: string[] = [];
  for (let k = 0; k <= 72; k++) {
    const a = (k / 72) * Math.PI * 2;
    const [x, y] = gridPt(p, Math.cos(a) * R, Math.sin(a) * R);
    pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
  }
  return (
    <g opacity={o}>
      <polyline points={pts.join(" ")} fill="none" stroke={color} strokeWidth={w * 3} opacity={0.25} strokeLinejoin="round" />
      <polyline points={pts.join(" ")} fill="none" stroke={color} strokeWidth={w} strokeLinejoin="round" />
      <polyline points={pts.join(" ")} fill="none" stroke="#FFFFFF" strokeWidth={w * 0.3} strokeLinejoin="round" />
    </g>
  );
};
