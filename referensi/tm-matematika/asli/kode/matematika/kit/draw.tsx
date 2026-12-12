/**
 * Garis yang menggambar dirinya, bentuk yang berubah, titik bercahaya, panah, label kecil.
 * Semua menerima DAFTAR TITIK dari geom.ts (circlePts, polygonPts, rectPts, fnPts, ...).
 *
 *   <Stroke pts={circlePts(540, 900, 200)} closed p={ramp(f, 0, 40)} color="saffron" pen />
 *   <Shape pts={lerpPts(resample(A,120,true), resample(B,120,true), t)} fill="violet" fillOp={0.2} />
 */
import React from "react";
import { clamp01, P, partial, pointAt, ptsPath } from "./geom";
import { C, hue, SANS, MATH } from "./palette";

/**
 * Garis tergambar sampai pecahan p (0..1). pen = titik cahaya di ujung pena saat masih menggambar.
 * glow = cahaya lembut sepanjang garis (pakai untuk garis yang sedang dibicarakan saja).
 */
export const Stroke: React.FC<{
  pts: P[];
  p?: number;
  closed?: boolean;
  color?: string;
  width?: number;
  glow?: boolean;
  pen?: boolean;
  opacity?: number;
  dash?: string;
}> = ({ pts, p = 1, closed = false, color = C.chalk, width = 5, glow = false, pen = false, opacity = 1, dash }) => {
  if (p <= 0 || pts.length < 2) return null;
  const part = partial(pts, p, closed);
  const col = hue(color);
  const tip = pointAt(pts, p, closed);
  return (
    <g opacity={opacity}>
      <path
        d={ptsPath(part, closed && p >= 1)}
        fill="none"
        stroke={col}
        strokeWidth={width}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray={dash}
        filter={glow ? "url(#glow)" : undefined}
      />
      {pen && p < 0.999 ? <PenTip x={tip.x} y={tip.y} color={col} /> : null}
    </g>
  );
};

/** Ujung pena: inti putih + halo warna. */
export const PenTip: React.FC<{ x: number; y: number; color?: string; r?: number }> = ({ x, y, color = C.chalk, r = 9 }) => (
  <g>
    <circle cx={x} cy={y} r={r * 2.2} fill={hue(color)} opacity={0.35} filter="url(#glowBig)" />
    <circle cx={x} cy={y} r={r * 0.6} fill="#FFFFFF" />
  </g>
);

/** Bentuk tertutup berisi warna (untuk bidang luas, persegi, segitiga). fillOp 0.12-0.35 supaya tetap elegan. */
export const Shape: React.FC<{
  pts: P[];
  fill?: string;
  fillOp?: number;
  stroke?: string;
  width?: number;
  p?: number;
  glow?: boolean;
  opacity?: number;
}> = ({ pts, fill = C.violet, fillOp = 0.22, stroke, width = 4, p = 1, glow = false, opacity = 1 }) => (
  <g opacity={opacity}>
    <path d={ptsPath(pts, true)} fill={hue(fill)} opacity={fillOp * clamp01(p * 1.6 - 0.6)} />
    {stroke ? <Stroke pts={pts} closed p={p} color={stroke} width={width} glow={glow} /> : null}
  </g>
);

/** Titik bercahaya (bilangan di garis bilangan, titik di grafik). pop 0..1 = muncul membesar. */
export const Dot: React.FC<{ x: number; y: number; color?: string; r?: number; pop?: number; halo?: boolean }> = ({ x, y, color = C.saffron, r = 11, pop = 1, halo = true }) => {
  if (pop <= 0) return null;
  const col = hue(color);
  const s = clamp01(pop) * (1 + 0.35 * Math.sin(Math.PI * clamp01(pop)));
  return (
    <g transform={`translate(${x} ${y}) scale(${s.toFixed(3)})`}>
      {halo ? <circle r={r * 2.6} fill={col} opacity={0.28} filter="url(#glowBig)" /> : null}
      <circle r={r} fill={col} />
      <circle r={r * 0.42} fill="#FFFFFF" opacity={0.85} />
    </g>
  );
};

/** Panah lurus tergambar (p 0..1) dengan kepala di ujung. */
export const Arrow: React.FC<{ a: P; b: P; p?: number; color?: string; width?: number; head?: number; glow?: boolean }> = ({
  a,
  b,
  p = 1,
  color = C.chalk,
  width = 4,
  head = 18,
  glow = false,
}) => {
  if (p <= 0) return null;
  const e = { x: a.x + (b.x - a.x) * clamp01(p), y: a.y + (b.y - a.y) * clamp01(p) };
  const ang = Math.atan2(b.y - a.y, b.x - a.x);
  const col = hue(color);
  const h1 = { x: e.x - head * Math.cos(ang - 0.45), y: e.y - head * Math.sin(ang - 0.45) };
  const h2 = { x: e.x - head * Math.cos(ang + 0.45), y: e.y - head * Math.sin(ang + 0.45) };
  return (
    <g filter={glow ? "url(#glow)" : undefined} stroke={col} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" fill="none">
      <path d={`M${a.x} ${a.y}L${e.x} ${e.y}`} />
      <path d={`M${h1.x} ${h1.y}L${e.x} ${e.y}L${h2.x} ${h2.y}`} />
    </g>
  );
};

/** Kurung kurawal mendatar di bawah (atau atas, flip) rentang x0..x1, tergambar p 0..1. */
export const Brace: React.FC<{ x0: number; x1: number; y: number; p?: number; color?: string; flip?: boolean; depth?: number }> = ({
  x0,
  x1,
  y,
  p = 1,
  color = C.chalk,
  flip = false,
  depth = 26,
}) => {
  const s = flip ? -1 : 1;
  const m = (x0 + x1) / 2;
  const d = depth * s;
  const pts: P[] = [];
  const seg = (ax: number, ay: number, bx: number, by: number, cx2: number, cy2: number) => {
    for (let i = 0; i <= 12; i++) {
      const u = i / 12;
      pts.push({ x: (1 - u) * (1 - u) * ax + 2 * u * (1 - u) * cx2 + u * u * bx, y: (1 - u) * (1 - u) * ay + 2 * u * (1 - u) * cy2 + u * u * by });
    }
  };
  seg(x0, y, (x0 + m) / 2, y + d * 0.5, x0, y + d * 0.5);
  seg((x0 + m) / 2, y + d * 0.5, m, y + d, m, y + d * 0.5);
  seg(m, y + d, (m + x1) / 2, y + d * 0.5, m, y + d * 0.5);
  seg((m + x1) / 2, y + d * 0.5, x1, y, x1, y + d * 0.5);
  return <Stroke pts={pts} p={p} color={color} width={4} />;
};

/** Label kecil (huruf matematika, untuk angka di garis bilangan, nama sisi a/b/c). */
export const Label: React.FC<{ x: number; y: number; text: string; size?: number; color?: string; op?: number; italic?: boolean; anchor?: "start" | "middle" | "end"; sans?: boolean }> = ({
  x,
  y,
  text,
  size = 40,
  color = C.chalkSoft,
  op = 1,
  italic = false,
  anchor = "middle",
  sans = false,
}) =>
  op > 0 ? (
    <text x={x} y={y} opacity={op} textAnchor={anchor} fontFamily={sans ? SANS : MATH} fontStyle={italic ? "italic" : "normal"} fontSize={size} fill={hue(color)}>
      {text}
    </text>
  ) : null;
