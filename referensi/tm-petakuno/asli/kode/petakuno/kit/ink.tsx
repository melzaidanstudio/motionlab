/**
 * Tinta yang menggambar sendiri: tulisan tangan (Write/Label), rute (InkRoute), lingkaran sorot (InkRing), denyut (Pulse).
 * Semua dari nomor frame; tanpa Math.random.
 */
import React from "react";
import { Easing } from "remotion";
import { ramp } from "../../../core/ease";
import { atLen, partialPath } from "./geo";
import type { Line, P } from "./geo";
import { FONT, HALO, INK, RED } from "./palette";

/** Props SVG supaya garis tergambar 0..1 (pakai pada path/circle/ellipse/rect). */
export const draw = (p: number) => ({ pathLength: 1, strokeDasharray: "1 1", strokeDashoffset: 1 - Math.max(0, Math.min(1, p)) });

/**
 * Tulisan tangan yang menulis sendiri (topeng gradien bergeser dari kiri ke kanan).
 * size = ukuran huruf di koordinat tempat ia digambar. w = perkiraan lebar teks (dipakai topeng).
 * id harus unik per svg.
 */
export const Write: React.FC<{
  id: string;
  frame: number;
  start: number;
  dur: number;
  at: P;
  text: string;
  size: number;
  font: string;
  color?: string;
  rot?: number;
  spacing?: number;
  w: number;
  anchor?: "middle" | "start";
  opacity?: number;
  halo?: boolean;
}> = ({ id, frame, start, dur, at, text, size, font, color = INK, rot = 0, spacing = 0, w, anchor = "middle", opacity = 0.96, halo = true }) => {
  const p = ramp(frame, start, start + dur, Easing.inOut(Easing.sin));
  if (p <= 0 || opacity <= 0) return null;
  const x0 = anchor === "middle" ? -w / 2 - 10 : -10;
  const span = w + 20;
  const edge = x0 + span * p * 1.12;
  return (
    <g transform={`translate(${at.x} ${at.y}) rotate(${rot})`} opacity={opacity}>
      <defs>
        <linearGradient id={`g-${id}`} gradientUnits="userSpaceOnUse" x1={edge - span * 0.12} y1={0} x2={edge} y2={0}>
          <stop offset={0} stopColor="#fff" />
          <stop offset={1} stopColor="#000" />
        </linearGradient>
        <mask id={`m-${id}`} maskUnits="userSpaceOnUse" x={x0 - 40} y={-size * 2} width={span + 80} height={size * 4}>
          <rect x={x0 - 40} y={-size * 2} width={span + 80} height={size * 4} fill={`url(#g-${id})`} />
        </mask>
      </defs>
      <text
        mask={`url(#m-${id})`}
        x={0}
        y={0}
        textAnchor={anchor}
        dominantBaseline="middle"
        fontFamily={font}
        fontSize={size}
        letterSpacing={spacing}
        fill={color}
        stroke={halo ? HALO : "none"}
        strokeWidth={size * 0.17}
        strokeLinejoin="round"
        paintOrder="stroke"
      >
        {text}
      </text>
    </g>
  );
};

/**
 * Label peta yang ukurannya TETAP di layar (px) apa pun zoom kamera s. Minimal px 40 supaya terbaca di HP.
 * wf = lebar rata-rata huruf / ukuran (0.5 italic, 0.6 kapital SC). until = frame mulai pudar.
 */
export const Label: React.FC<{
  id: string;
  frame: number;
  s: number;
  start: number;
  dur?: number;
  at: P;
  text: string;
  px: number;
  font?: string;
  color?: string;
  rot?: number;
  spacing?: number;
  anchor?: "middle" | "start";
  wf?: number;
  until?: number;
}> = ({ id, frame, s, start, dur = 20, at, text, px, font = FONT.fell, color = INK, rot = 0, spacing = 0, anchor = "middle", wf = 0.5, until = 99999 }) => {
  const size = px / s;
  const w = text.length * size * wf + spacing * text.length;
  const op = 0.96 * (1 - ramp(frame, until, until + 12));
  return <Write id={id} frame={frame} start={start} dur={dur} at={at} text={text} size={size} font={font} color={color} rot={rot} spacing={spacing / s} w={w} anchor={anchor} opacity={op} />;
};

/**
 * Efek tinta goyang. Bungkus SEMUA rute satu beat dalam satu <Wobble> (bukan tiap garis: wilayah filter
 * mengikuti kotak isi, garis lurus tipis sendirian akan terpotong).
 */
export const Wobble: React.FC<{ children: React.ReactNode; opacity?: number }> = ({ children, opacity }) => (
  <g filter="url(#pk-wobble)" opacity={opacity}>
    {children}
  </g>
);

/**
 * Rute tinta putus-putus yang memanjang sampai `len` (px dunia). Taruh di dalam <Wobble>.
 * flow = laju aliran putus-putus (0 = diam). main = merah tebal, lane = jalur hitam tipis.
 */
export const InkRoute: React.FC<{
  line: Line;
  len: number;
  kind?: "main" | "branch" | "lane";
  flow?: number;
  frame?: number;
  opacity?: number;
  color?: string;
  width?: number;
  /** "none" = garis utuh (jejak kapal) */
  dash?: string;
}> = ({ line, len, kind = "main", flow = 0, frame = 0, opacity, color, width, dash }) => {
  if (len <= 0) return null;
  const st =
    kind === "main"
      ? { stroke: RED, w: 3, dash: "9 6", op: 0.95, dir: 1 }
      : kind === "branch"
        ? { stroke: RED, w: 2.6, dash: "7 6", op: 0.95, dir: 1 }
        : { stroke: INK, w: 2.4, dash: "4 7", op: 0.85, dir: -1 };
  return (
    <path
      d={partialPath(line.pts, line.c, len)}
      fill="none"
      strokeLinecap="round"
      stroke={color ?? st.stroke}
      strokeWidth={width ?? st.w}
      strokeDasharray={dash ?? st.dash}
      opacity={opacity ?? st.op}
      strokeDashoffset={flow ? st.dir * frame * flow : 0}
    />
  );
};

/** Ujung pena merah di kepala rute. */
export const RouteHead: React.FC<{ at: P; r?: number }> = ({ at, r = 4.4 }) => (
  <g>
    <circle cx={at.x} cy={at.y} r={r * 2.5} fill={RED} opacity={0.2} />
    <circle cx={at.x} cy={at.y} r={r} fill={RED} />
  </g>
);

/** Kepala panah terbuka di ujung rute (arah dari titik sebelumnya). */
export const ArrowHead: React.FC<{ line: Line; len?: number; size?: number; color?: string; width?: number }> = ({ line, len, size = 10, color = RED, width = 3 }) => {
  const L = len ?? line.len;
  const e = atLen(line.pts, line.c, L).p;
  const b = atLen(line.pts, line.c, Math.max(0, L - 8)).p;
  const a = Math.atan2(e.y - b.y, e.x - b.x);
  const pt = (da: number) => ({ x: e.x - Math.cos(a + da) * size * 1.4, y: e.y - Math.sin(a + da) * size * 1.4 });
  const l = pt(0.55);
  const r = pt(-0.55);
  return <path d={`M${l.x} ${l.y} L${e.x} ${e.y} L${r.x} ${r.y}`} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" />;
};

/** Lingkaran tinta merah ganda yang digambar tangan di sekitar tempat penting. p = 0..1. */
export const InkRing: React.FC<{ at: P; rx: number; ry: number; p: number; rot?: number; width?: number; opacity?: number; color?: string }> = ({
  at,
  rx,
  ry,
  p,
  rot = -10,
  width = 3,
  opacity = 1,
  color = RED,
}) => {
  if (p <= 0 || opacity <= 0) return null;
  return (
    <g opacity={opacity} filter="url(#pk-wobble)">
      <ellipse cx={at.x} cy={at.y} rx={rx} ry={ry} transform={`rotate(${rot} ${at.x} ${at.y})`} fill="none" stroke={color} strokeWidth={width} {...draw(p)} />
      <ellipse
        cx={at.x - 1}
        cy={at.y + 1}
        rx={rx * 1.07}
        ry={ry * 1.04}
        transform={`rotate(${rot + 3} ${at.x} ${at.y})`}
        fill="none"
        stroke={color}
        strokeWidth={width * 0.4}
        opacity={0.7}
        {...draw(p)}
      />
    </g>
  );
};

/** Denyut merah berulang (tempat penting) atau sekali (t = frame sejak mulai, durasi 24). */
export const Pulse: React.FC<{ at: P; frame: number; seed?: number; opacity?: number }> = ({ at, frame, seed = 0, opacity = 1 }) => {
  const pulse = (frame * 0.035 + seed * 0.5) % 1;
  return (
    <g opacity={opacity}>
      <circle cx={at.x} cy={at.y} r={8 + pulse * 22} fill="none" stroke={RED} strokeWidth={1.4} opacity={(1 - pulse) * 0.8} />
      <circle cx={at.x} cy={at.y} r={9} fill="none" stroke={RED} strokeWidth={1.2} strokeDasharray="2 2.5" />
    </g>
  );
};
