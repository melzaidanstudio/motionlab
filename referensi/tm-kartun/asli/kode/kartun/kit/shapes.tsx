import React from "react";
import { C, LINE_W } from "./palette";
import { Shaded } from "./rig";

/** Kapsul (tulang bulat) dari (x1,y1) ke (x2,y2) dengan jari-jari r1 di pangkal dan r2 di ujung. */
export const capsule = (x1: number, y1: number, x2: number, y2: number, r1: number, r2 = r1): string => {
  const a = Math.atan2(y2 - y1, x2 - x1);
  const nx = -Math.sin(a), ny = Math.cos(a);
  const p1 = [x1 + nx * r1, y1 + ny * r1], p2 = [x2 + nx * r2, y2 + ny * r2];
  const p3 = [x2 - nx * r2, y2 - ny * r2], p4 = [x1 - nx * r1, y1 - ny * r1];
  return `M${p1[0]} ${p1[1]} L${p2[0]} ${p2[1]} A${r2} ${r2} 0 0 0 ${p3[0]} ${p3[1]} L${p4[0]} ${p4[1]} A${r1} ${r1} 0 0 0 ${p1[0]} ${p1[1]}Z`;
};

export const ellipse = (cx: number, cy: number, rx: number, ry: number): string =>
  `M${cx - rx} ${cy} A${rx} ${ry} 0 1 0 ${cx + rx} ${cy} A${rx} ${ry} 0 1 0 ${cx - rx} ${cy}Z`;

export const rrect = (x: number, y: number, w: number, h: number, r: number): string =>
  `M${x + r} ${y} H${x + w - r} Q${x + w} ${y} ${x + w} ${y + r} V${y + h - r} Q${x + w} ${y + h} ${x + w - r} ${y + h} H${x + r} Q${x} ${y + h} ${x} ${y + h - r} V${y + r} Q${x} ${y} ${x + r} ${y}Z`;

export type Piece = { d: string; fill: string; shade?: string; rim?: string; shadeW?: number };

/**
 * Gumpalan: beberapa bentuk digambar sebagai SATU siluet.
 * Pass 1 garis tepi tebal semua bagian, pass 2 isi semua bagian di atasnya
 * -> garis di dalam (tempat bagian bertemu) hilang, hanya garis luar tersisa.
 */
export const Blob: React.FC<{ pieces: Piece[]; lw?: number; line?: string; children?: React.ReactNode }> = ({ pieces, lw = LINE_W, line = C.line, children }) => (
  <g>
    {pieces.map((p, i) => (
      <path key={`o${i}`} d={p.d} fill={line} stroke={line} strokeWidth={lw * 2} strokeLinejoin="round" />
    ))}
    {pieces.map((p, i) => (
      <Shaded key={`f${i}`} d={p.d} fill={p.fill} shade={p.shade} rim={p.rim} shadeW={p.shadeW} line={null} />
    ))}
    {children}
  </g>
);
