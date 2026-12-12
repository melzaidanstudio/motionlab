import React from "react";
import { C } from "./tokens";
import { spriteScale, useMap } from "./camera";
import { P } from "./geom";
import { bounceOut, clamp01, mix } from "./color";
import { CupGlyph, HouseGlyph } from "./Icons";

export type PinGlyph = "cup" | "house" | "dot";

/** Bentuk pin tetes: ujung di (0,0), kepala bulat di atas. */
const PIN_PATH = "M0 0 C -12 -20 -34 -38 -34 -64 A34 34 0 1 1 34 -64 C 34 -38 12 -20 0 0 Z";

/**
 * Pin yang jatuh dari atas, memantul dua kali, lalu tanahnya bergelombang.
 * `dropAt` = frame mulai jatuh. Pin berdiri tegak menghadap kamera (billboard).
 */
export const Pin: React.FC<{
  at: P;
  dropAt: number;
  color?: string;
  glyph?: PinGlyph;
  size?: number;
  /** gelombang tanah berulang tiap n frame setelah mendarat (0 = sekali saja) */
  pulseEvery?: number;
}> = ({ at, dropAt, color = C.brand, glyph = "cup", size = 1, pulseEvery = 0 }) => {
  const { project, cam, frame } = useMap();
  const f = frame - dropAt;
  if (f < 0) return null;
  const g = project(at.x, at.y);
  const s = spriteScale(cam, g.k) * size;
  const t = clamp01(f / 22);
  const fall = bounceOut(t);
  const lift = (1 - fall) * 380;
  // gepeng sesaat di tiap pendaratan
  const hit = (c: number, w: number, amp: number) => amp * Math.exp(-Math.pow((t - c) / w, 2));
  const squash = hit(0.364, 0.05, 0.22) + hit(0.727, 0.04, 0.1) + hit(0.91, 0.03, 0.05);
  const sx = 1 + squash * 0.8;
  const sy = 1 - squash;
  const flatten = Math.cos((cam.tilt * Math.PI) / 180);
  const shadowR = 30 * s * (0.4 + 0.6 * fall);
  const landed = f >= 8;
  const rings: React.ReactNode[] = [];
  if (landed) {
    const starts = [8];
    if (pulseEvery > 0) for (let k = 8 + pulseEvery; k <= f; k += pulseEvery) starts.push(k);
    starts.forEach((st) => {
      const u = (f - st) / 34;
      if (u < 0 || u > 1) return;
      const R = (24 + u * 120) * s;
      rings.push(
        <ellipse
          key={st}
          cx={g.x}
          cy={g.y}
          rx={R}
          ry={R * flatten}
          fill="none"
          stroke={color}
          strokeWidth={5 * (1 - u) + 1}
          opacity={(1 - u) * 0.8}
        />,
      );
    });
  }
  return (
    <g>
      {rings}
      <ellipse cx={g.x} cy={g.y} rx={shadowR} ry={shadowR * flatten * 0.8} fill={C.shadow} opacity={0.4 + 0.6 * fall} />
      <g transform={`translate(${g.x} ${g.y - lift * s}) scale(${s * sx} ${s * sy})`}>
        <path d={PIN_PATH} fill={mix(color, C.ink, 0.25)} transform="translate(3 4)" opacity={0.35} />
        <path d={PIN_PATH} fill={color} stroke={C.white} strokeWidth={5} />
        <circle cx={0} cy={-64} r={25} fill={C.white} />
        <g transform="translate(0 -64) scale(1.05)">
          {glyph === "cup" ? <CupGlyph color={color} steam={frame} /> : glyph === "house" ? <HouseGlyph color={color} /> : <circle r={9} fill={color} />}
        </g>
        <path d="M-18 -86 A26 26 0 0 1 -4 -96" fill="none" stroke={C.white} strokeWidth={4} strokeLinecap="round" opacity={0.6} />
      </g>
    </g>
  );
};

/** Tinggi kepala pin di layar (untuk menaruh label tepat di atasnya). */
export const pinTop = (s: number) => 112 * s;
