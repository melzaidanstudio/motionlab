/**
 * Bubble: balon kata host (ekor menunjuk ke kiri, ke arah host). Muncul dengan pop, teks pendek 1-2 baris.
 * `thought` = balon pikiran (pinggir bergelombang + bulatan kecil) untuk pose berpikir.
 */
import React from "react";
import { Easing, interpolate } from "remotion";
import { C, FONT, LAYOUT } from "./tokens";

type Props = {
  frame: number;
  /** frame sejak balon muncul; negatif = belum. */
  since: number;
  /** frame sejak balon mulai hilang; negatif = belum. */
  out?: number;
  text: string;
  thought?: boolean;
  x?: number;
  y?: number;
  w?: number;
};

export const Bubble: React.FC<Props> = ({ frame, since, out = -1, text, thought = false, x = LAYOUT.bubble.x, y = LAYOUT.bubble.y, w = 280 }) => {
  if (since < 0) return null;
  const k = interpolate(since, [0, 8], [0, 1], { extrapolateRight: "clamp", easing: Easing.out(Easing.back(2.2)) });
  const g = out >= 0 ? interpolate(out, [0, 6], [1, 0], { extrapolateRight: "clamp" }) : 1;
  if (g <= 0) return null;
  const h = 130;
  const wob = Math.sin(frame * 0.18) * 2;
  return (
    <div style={{ position: "absolute", left: x, top: y + wob, width: w, height: h + 40, transform: `scale(${k * g})`, transformOrigin: "0% 90%" }}>
      <svg width={w} height={h + 40} viewBox={`0 0 ${w} ${h + 40}`} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        {thought ? (
          <g>
            <circle cx={6} cy={h + 30} r={9} fill={C.card} stroke={C.outline} strokeWidth={5} />
            <circle cx={26} cy={h + 8} r={14} fill={C.card} stroke={C.outline} strokeWidth={5} />
            <rect x={30} y={6} width={w - 36} height={h - 12} rx={(h - 12) / 2} fill={C.card} stroke={C.outline} strokeWidth={6} strokeDasharray="22 6" />
          </g>
        ) : (
          <path
            d={`M 46 6 H ${w - 24} Q ${w - 4} 6 ${w - 4} 26 V ${h - 20} Q ${w - 4} ${h} ${w - 24} ${h} H 70 L 4 ${h + 34} L 40 ${h - 8} Q 26 ${h - 22} 26 ${h - 40} V 26 Q 26 6 46 6 Z`}
            fill={C.card}
            stroke={C.outline}
            strokeWidth={6}
            strokeLinejoin="round"
          />
        )}
      </svg>
      <div
        style={{
          position: "absolute",
          left: thought ? 36 : 30,
          right: 6,
          top: 6,
          height: h - 12,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          textAlign: "center",
          fontFamily: FONT.display,
          fontSize: text.length > 12 ? 40 : 50,
          lineHeight: 1.0,
          color: C.ink,
        }}
      >
        {text}
      </div>
    </div>
  );
};
