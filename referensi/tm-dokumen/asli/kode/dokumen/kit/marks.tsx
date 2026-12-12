/**
 * Tanda penyidik di atas dokumen. Semua punya `p` 0..1 = seberapa jauh sudah digambar (pakai draw(f, a, b)).
 *
 * <Highlight x y w h p />           sapuan stabilo kuning (multiply) kiri ke kanan
 * <Circle cx cy rx ry p seed />     lingkaran spidol merah, tidak menutup rapi
 * <Arrow a b bend p />              panah spidol melengkung + kepala
 * <Underline x y w p /> / <Strike>  garis bawah ganda / coret
 * <Stamp x y text at f />           stempel dibanting (skala besar -> 1, getar), tinta bolong
 * <Sticky x y w rot lines f at />   kertas tempel kuning, ditempel dengan hentakan
 * <Pin x y />                       paku payung merah (taruh paling atas)
 * <Tape x y w rot />                selotip krem
 * <RedString a b p sag />           benang merah antar paku, terulur dari a ke b
 */
import React from "react";
import { Easing } from "remotion";
import { D, MARKER, INK, HAND } from "./palette";
import { Pt, bentAt, clamp01, hs, paperRect, scribbleEllipse, scribbleLine, slam } from "./util";

export const Highlight: React.FC<{ x: number; y: number; w: number; h: number; p: number; color?: string; seed?: number }> = ({ x, y, w, h, p, color = D.hl, seed = 1 }) => {
  if (p <= 0) return null;
  const ww = w * clamp01(p);
  const j = (i: number) => hs(seed * 17 + i) * h * 0.08;
  // ujung kanan sedikit miring + tepi atas/bawah tidak lurus = goresan stabilo asli
  const d = `M${x - 6} ${y + j(1)} L${x + ww} ${y + j(2) - 2} L${x + ww + 8} ${y + h * 0.5} L${x + ww - 2} ${y + h + j(3)} L${x - 8} ${y + h + j(4) + 2} Z`;
  return <path d={d} fill={color} opacity={0.72} style={{ mixBlendMode: "multiply" }} />;
};

export const Circle: React.FC<{ cx: number; cy: number; rx: number; ry: number; p: number; seed?: number; color?: string; width?: number }> = ({
  cx,
  cy,
  rx,
  ry,
  p,
  seed = 1,
  color = D.red,
  width = 9,
}) =>
  p <= 0 ? null : (
    <path
      d={scribbleEllipse(cx, cy, rx, ry, seed)}
      pathLength={1}
      strokeDasharray="1 1"
      strokeDashoffset={1 - clamp01(p)}
      fill="none"
      stroke={color}
      strokeWidth={width}
      strokeLinecap="round"
      filter="url(#marker)"
      opacity={0.92}
    />
  );

export const Arrow: React.FC<{ a: Pt; b: Pt; p: number; bend?: number; seed?: number; color?: string; width?: number; head?: number }> = ({
  a,
  b,
  p,
  bend = 60,
  seed = 2,
  color = D.red,
  width = 9,
  head = 34,
}) => {
  if (p <= 0) return null;
  const body = clamp01(p / 0.82);
  const hp = clamp01((p - 0.8) / 0.2);
  const { p: tip, ang } = bentAt(a, b, bend, 1);
  const l = { x: tip.x - Math.cos(ang - 0.5) * head * hp, y: tip.y - Math.sin(ang - 0.5) * head * hp };
  const r = { x: tip.x - Math.cos(ang + 0.5) * head * hp, y: tip.y - Math.sin(ang + 0.5) * head * hp };
  return (
    <g filter="url(#marker)" opacity={0.92}>
      <path d={scribbleLine(a, b, bend, seed, 2)} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - body} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" />
      {hp > 0 ? <path d={`M${l.x} ${l.y} L${tip.x} ${tip.y} L${r.x} ${r.y}`} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" /> : null}
    </g>
  );
};

export const Underline: React.FC<{ x: number; y: number; w: number; p: number; double?: boolean; color?: string; seed?: number; width?: number }> = ({
  x,
  y,
  w,
  p,
  double = true,
  color = D.red,
  seed = 4,
  width = 7,
}) => (
  <g filter="url(#marker)" opacity={0.9}>
    <path d={scribbleLine({ x, y }, { x: x + w, y: y - 4 }, 4, seed, 2)} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - clamp01(p * (double ? 1.8 : 1))} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" />
    {double ? (
      <path d={scribbleLine({ x: x + 20, y: y + 14 }, { x: x + w - 10, y: y + 12 }, -3, seed + 1, 2)} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - clamp01(p * 1.8 - 0.8)} fill="none" stroke={color} strokeWidth={width * 0.8} strokeLinecap="round" />
    ) : null}
  </g>
);

/** Coretan: garis lurus tangan melintasi teks (atau zigzag kalau zig=true). */
export const Strike: React.FC<{ x: number; y: number; w: number; p: number; color?: string; seed?: number; width?: number; zig?: boolean }> = ({ x, y, w, p, color = D.red, seed = 6, width = 7, zig }) => {
  const d = zig
    ? Array.from({ length: 9 }, (_, i) => `${i ? "L" : "M"}${x + (w * i) / 8} ${y + (i % 2 ? -14 : 14) + hs(seed + i) * 3}`).join(" ")
    : scribbleLine({ x, y }, { x: x + w, y: y - 3 }, 3, seed, 2);
  return <path d={d} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - clamp01(p)} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" filter="url(#marker)" opacity={0.9} />;
};

/** Stempel dibanting di frame `at`. Teks 1-2 baris, bingkai ganda. */
export const Stamp: React.FC<{ f: number; at: number; x: number; y: number; text: string; sub?: string; rot?: number; size?: number; color?: string }> = ({
  f,
  at,
  x,
  y,
  text,
  sub,
  rot = -12,
  size = 64,
  color = D.red,
}) => {
  if (f < at - 4) return null;
  const s = slam(f, at, 7, 1.9);
  const o = clamp01((f - at + 4) / 4);
  const w = text.length * size * 0.62 + 70;
  const h = size * (sub ? 1.9 : 1.35) + 30;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} opacity={o * 0.9}>
      <g filter="url(#stamp)">
        <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={10} fill="none" stroke={color} strokeWidth={8} />
        <rect x={-w / 2 + 12} y={-h / 2 + 12} width={w - 24} height={h - 24} rx={6} fill="none" stroke={color} strokeWidth={3} />
        <text x={0} y={sub ? -h / 2 + size + 14 : size * 0.36} textAnchor="middle" fontFamily={INK} fontSize={size} fill={color} letterSpacing={3}>
          {text}
        </text>
        {sub ? (
          <text x={0} y={h / 2 - 26} textAnchor="middle" fontFamily={INK} fontSize={size * 0.45} fill={color} letterSpacing={2}>
            {sub}
          </text>
        ) : null}
      </g>
    </g>
  );
};

/** Kertas tempel. Ditempel di frame `at` (jatuh dari sedikit lebih besar + miring). */
export const Sticky: React.FC<{
  f: number;
  at: number;
  x: number;
  y: number;
  w?: number;
  rot?: number;
  lines: string[];
  size?: number;
  color?: string;
  ink?: string;
  font?: "marker" | "hand";
  seed?: number;
  children?: React.ReactNode;
}> = ({ f, at, x, y, w = 300, rot = 4, lines, size = 54, color = D.sticky, ink = D.ink, font = "marker", seed = 3, children }) => {
  if (f < at - 6) return null;
  const t = clamp01((f - at + 6) / 8);
  const e = Easing.out(Easing.back(1.8))(t);
  const s = 1.25 - 0.25 * e;
  const r = rot + (1 - e) * 10;
  const lh = size * 1.12;
  return (
    <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`} opacity={clamp01(t * 2)}>
      <path d={paperRect(w, w, seed, 1)} fill={color} filter={t < 1 ? "url(#shL)" : "url(#shM)"} />
      <rect x={-w / 2} y={-w / 2} width={w} height={w * 0.16} fill="#000" opacity={0.05} />
      <path d={`M${w / 2 - 70} ${w / 2} Q${w / 2 - 10} ${w / 2 - 6} ${w / 2} ${w / 2 - 60} L${w / 2} ${w / 2} Z`} fill="#000" opacity={0.08} />
      <path d={paperRect(w, w, seed, 1)} fill="url(#grain)" opacity={0.4} />
      {lines.map((l, i) => (
        <text key={i} x={0} y={-((lines.length - 1) * lh) / 2 + i * lh + size * 0.35} textAnchor="middle" fontFamily={font === "marker" ? MARKER : HAND} fontWeight={700} fontSize={size} fill={ink}>
          {l}
        </text>
      ))}
      {children}
    </g>
  );
};

/** Paku payung (dilihat dari atas, sedikit miring). `at` = ditancapkan (turun + bayangan mengecil). */
export const Pin: React.FC<{ x: number; y: number; f?: number; at?: number; r?: number; color?: string }> = ({ x, y, f = 999, at = -99, r = 17, color }) => {
  if (f < at - 5) return null;
  const t = clamp01((f - at + 5) / 6);
  const lift = (1 - Easing.in(Easing.quad)(t)) * 40;
  return (
    <g transform={`translate(${x} ${y - lift})`}>
      <ellipse cx={9 + lift * 0.4} cy={12 + lift} rx={r * 0.9} ry={r * 0.55} fill="#000" opacity={0.35 - lift * 0.004} />
      <circle r={r} fill={color ?? "url(#pinBall)"} />
      <circle r={r * 0.55} cx={-2} cy={-2} fill={color ?? "url(#pinBall)"} stroke="#5A060B" strokeWidth={1.5} opacity={0.9} />
      <ellipse cx={-r * 0.35} cy={-r * 0.4} rx={r * 0.28} ry={r * 0.18} fill="#FFFFFF" opacity={0.7} />
    </g>
  );
};

export const Tape: React.FC<{ x: number; y: number; w?: number; h?: number; rot?: number; seed?: number }> = ({ x, y, w = 160, h = 50, rot = -8, seed = 5 }) => {
  const R = Array.from({ length: 7 }, (_, i) => `L${(w / 2 + hs(seed + i) * 4).toFixed(1)} ${(-h / 2 + (h * i) / 6).toFixed(1)}`).join(" ");
  const Lf = Array.from({ length: 7 }, (_, i) => `L${(-w / 2 + hs(seed + 9 + i) * 4).toFixed(1)} ${(h / 2 - (h * i) / 6).toFixed(1)}`).join(" ");
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      <path d={`M${-w / 2} ${-h / 2} ${R} ${Lf} Z`} fill={D.tape} />
      <rect x={-w / 2} y={-h / 2} width={w} height={h * 0.3} fill="#FFFFFF" opacity={0.2} />
    </g>
  );
};

/** Benang merah dari a ke b; p 0..1 memanjang; sag = lendut di tengah (px). Pasang Pin di kedua ujung. */
export const RedString: React.FC<{ a: Pt; b: Pt; p: number; sag?: number; color?: string; width?: number }> = ({ a, b, p, sag = 40, color = D.string, width = 5 }) => {
  if (p <= 0) return null;
  const mx = (a.x + b.x) / 2;
  const my = (a.y + b.y) / 2 + sag * 2;
  const d = `M${a.x} ${a.y} Q${mx} ${my} ${b.x} ${b.y}`;
  return (
    <g>
      <path d={d} transform="translate(6 10)" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - clamp01(p)} fill="none" stroke="#000" strokeWidth={width} opacity={0.3} />
      <path d={d} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - clamp01(p)} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" />
    </g>
  );
};

/** Catatan pinggir tulisan tangan merah (mis. "?!" atau "= 1945") muncul langsung (pakai Hand untuk ditulis). */
export const Scrawl: React.FC<{ x: number; y: number; text: string; size?: number; rot?: number; color?: string; o?: number }> = ({ x, y, text, size = 46, rot = -6, color = D.red, o = 1 }) => (
  <text x={x} y={y} transform={`rotate(${rot} ${x} ${y})`} fontFamily={HAND} fontWeight={700} fontSize={size} fill={color} opacity={o} filter="url(#marker)">
    {text}
  </text>
);
