import React from "react";
import { C } from "./tokens";
import { spriteScale, useMap } from "./camera";
import { P } from "./geom";
import { backOut, mix } from "./color";
import { CupGlyph } from "./Icons";

export type Pose = "wave" | "cheer" | "hold" | "idle";

/**
 * Orang kecil tampak depan berdiri di titik peta (kaki di tanah, tidak tembus).
 * Dua lengan, dua kaki, selalu bergerak: melambai, bersorak, atau memegang cangkir.
 */
export const Person: React.FC<{
  at: P;
  pose: Pose;
  appear?: number;
  shirt?: string;
  apron?: boolean;
  skin?: string;
  hair?: string;
  /** geser di layar (px pada skala 1) supaya tidak menutupi pin */
  dx?: number;
  size?: number;
}> = ({ at, pose, appear = 0, shirt = C.house, apron = false, skin = "#D79C74", hair = "#3A2A22", dx = 0, size = 1 }) => {
  const { project, cam, frame } = useMap();
  const f = frame - appear;
  if (f < 0) return null;
  const g = project(at.x, at.y);
  const s = spriteScale(cam, g.k) * size * backOut(f / 10, 2);
  const bounce = pose === "cheer" ? Math.abs(Math.sin(frame * 0.28)) * 7 : Math.sin(frame * 0.2) * 1.2;
  const wave = Math.sin(frame * 0.45) * 22;
  // lengan: bahu di (±11, -62); sudut dari arah bawah (0 = lurus ke bawah)
  const arm = (side: 1 | -1, angDeg: number, len = 26) => {
    const a = (angDeg * Math.PI) / 180;
    const sx = side * 11;
    const ex = sx + side * Math.sin(a) * len * 0.55;
    const ey = -62 + Math.cos(a) * len * 0.55;
    const hx = sx + side * Math.sin(a) * len;
    const hy = -62 + Math.cos(a) * len;
    return { d: `M${sx} -62 Q${ex} ${ey} ${hx} ${hy}`, hx, hy };
  };
  let R = arm(1, 18);
  let L = arm(-1, 18);
  let cup: { x: number; y: number } | null = null;
  if (pose === "wave") R = arm(1, 150 + wave);
  if (pose === "cheer") {
    R = arm(1, 150 + wave * 0.5);
    L = arm(-1, 150 - wave * 0.5);
  }
  if (pose === "hold") {
    R = arm(1, 110 + Math.sin(frame * 0.2) * 6, 24);
    cup = { x: R.hx, y: R.hy - 8 };
  }
  return (
    <g transform={`translate(${g.x + dx * s} ${g.y}) scale(${s})`}>
      <ellipse cx={0} cy={0} rx={18} ry={6} fill={C.shadow} />
      <g transform={`translate(0 ${-bounce})`}>
        {/* kaki */}
        <path d="M-6 -34 L-7 -2" stroke="#3B3F63" strokeWidth={8} strokeLinecap="round" />
        <path d="M6 -34 L7 -2" stroke="#3B3F63" strokeWidth={8} strokeLinecap="round" />
        <ellipse cx={-8} cy={-1} rx={6} ry={3.5} fill={C.ink} />
        <ellipse cx={8} cy={-1} rx={6} ry={3.5} fill={C.ink} />
        {/* lengan di belakang badan */}
        <path d={L.d} stroke={shirt} strokeWidth={8} strokeLinecap="round" fill="none" />
        <path d={R.d} stroke={shirt} strokeWidth={8} strokeLinecap="round" fill="none" />
        <circle cx={-11 + (L.hx + 11)} cy={L.hy} r={4.5} fill={skin} />
        <circle cx={R.hx} cy={R.hy} r={4.5} fill={skin} />
        {/* badan */}
        <path d="M-13 -66 Q-15 -48 -12 -32 L12 -32 Q15 -48 13 -66 Q0 -71 -13 -66 Z" fill={shirt} />
        {apron ? <path d="M-9 -58 L9 -58 L10 -32 L-10 -32 Z" fill={C.cream} stroke={mix(C.cream, C.ink, 0.2)} strokeWidth={1.5} /> : null}
        {/* kepala */}
        <circle cx={0} cy={-82} r={13} fill={skin} />
        <path d="M-13 -84 Q-12 -98 0 -97 Q13 -97 13 -84 Q6 -90 -13 -84 Z" fill={hair} />
        <circle cx={-4.5} cy={-81} r={1.8} fill={C.ink} />
        <circle cx={4.5} cy={-81} r={1.8} fill={C.ink} />
        {pose === "idle" ? (
          <path d="M-3 -75 Q0 -73 3 -75" stroke={C.ink} strokeWidth={1.8} fill="none" strokeLinecap="round" />
        ) : (
          <path d="M-4.5 -76 Q0 -70 4.5 -76 Z" fill="#8A3B2E" />
        )}
        <circle cx={-8} cy={-77} r={2.4} fill="#F2988A" opacity={0.6} />
        <circle cx={8} cy={-77} r={2.4} fill="#F2988A" opacity={0.6} />
        {cup ? (
          <g transform={`translate(${cup.x + 2} ${cup.y}) scale(0.5)`}>
            <CupGlyph color={C.brand} steam={frame} />
          </g>
        ) : null}
      </g>
    </g>
  );
};
