import React from "react";
import { DISPLAY } from "./tokens";

const OUT = "#2A1E1A";

/**
 * Stiker digambar sendiri: tokoh gumpal "Mochi" yang selalu bergerak.
 * ngakak = berguling tertawa, kabur = lari panik. `t` = frame sejak stiker muncul.
 */
export const Sticker: React.FC<{ name: "ngakak" | "kabur"; t: number; size?: number }> = ({ name, t, size = 300 }) => {
  if (name === "kabur") {
    const run = Math.sin(t * 0.9);
    return (
      <svg viewBox="0 0 300 300" width={size} height={size} style={{ display: "block", overflow: "visible" }}>
        <g transform={`translate(${Math.sin(t * 0.45) * 6} ${Math.abs(run) * -10})`}>
          <ellipse cx={150} cy={262} rx={80} ry={12} fill="rgba(0,0,0,0.12)" />
          <path d={`M110 210 L${92 + run * 20} 254 M190 210 L${208 - run * 20} 254`} stroke={OUT} strokeWidth={12} strokeLinecap="round" />
          <path d="M60 160 Q60 70 150 66 Q240 70 240 160 Q240 226 150 228 Q60 226 60 160Z" fill="#9AD6FF" stroke={OUT} strokeWidth={8} />
          <circle cx={120} cy={140} r={18} fill="#fff" stroke={OUT} strokeWidth={6} />
          <circle cx={180} cy={140} r={18} fill="#fff" stroke={OUT} strokeWidth={6} />
          <circle cx={122} cy={140} r={6} fill={OUT} />
          <circle cx={182} cy={140} r={6} fill={OUT} />
          <ellipse cx={150} cy={188} rx={16} ry={20} fill={OUT} />
          <path d="M40 120 l-26 -6 M40 150 l-30 2 M44 180 l-26 10" stroke={OUT} strokeWidth={6} strokeLinecap="round" />
        </g>
        <text x={150} y={52} textAnchor="middle" fontFamily={DISPLAY} fontWeight={800} fontSize={46} fill="#fff" stroke={OUT} strokeWidth={10} paintOrder="stroke">
          KABUR!!
        </text>
      </svg>
    );
  }
  // ngakak: berguling ke kanan-kiri sambil memukul lantai
  const roll = Math.sin(t * 0.32) * 16;
  const hop = Math.abs(Math.sin(t * 0.64)) * -8;
  const slap = Math.sin(t * 1.1);
  const text = "WKWKWK";
  return (
    <svg viewBox="0 0 300 300" width={size} height={size} style={{ display: "block", overflow: "visible" }}>
      <ellipse cx={150} cy={266} rx={96} ry={13} fill="rgba(0,0,0,0.12)" />
      <g transform={`translate(0 ${hop}) rotate(${roll} 150 180)`}>
        <path d="M54 176 Q50 84 150 80 Q250 84 246 176 Q246 250 150 252 Q54 250 54 176Z" fill="#B6E35A" stroke={OUT} strokeWidth={8} />
        <ellipse cx={112} cy={118} rx={26} ry={14} fill="#fff" opacity={0.35} transform="rotate(-20 112 118)" />
        {/* mata ^^ */}
        <path d="M100 150 L124 140 L100 128 M200 150 L176 140 L200 128" fill="none" stroke={OUT} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
        {/* mulut tertawa */}
        <path d="M96 172 Q150 180 204 172 Q198 232 150 232 Q102 232 96 172Z" fill={OUT} />
        <path d="M118 210 Q150 196 182 210 Q170 226 150 226 Q130 226 118 210Z" fill="#FF7C8C" />
        {/* air mata memancar */}
        <path d={`M86 140 q-${18 + slap * 4} 10 -${30 + slap * 6} 4`} stroke="#5BB8F5" strokeWidth={9} fill="none" strokeLinecap="round" />
        <path d={`M214 140 q${18 - slap * 4} 10 ${30 - slap * 6} 4`} stroke="#5BB8F5" strokeWidth={9} fill="none" strokeLinecap="round" />
        {/* tangan memukul lantai */}
        <ellipse cx={58} cy={226 - Math.max(0, slap) * 20} rx={20} ry={16} fill="#B6E35A" stroke={OUT} strokeWidth={7} />
        <ellipse cx={242} cy={226 - Math.max(0, -slap) * 20} rx={20} ry={16} fill="#B6E35A" stroke={OUT} strokeWidth={7} />
      </g>
      {text.split("").map((ch, i) => (
        <text
          key={i}
          x={46 + i * 42}
          y={58 + Math.sin(t * 0.5 + i * 0.9) * 8}
          textAnchor="middle"
          fontFamily={DISPLAY}
          fontWeight={800}
          fontSize={52}
          fill="#FFC93C"
          stroke={OUT}
          strokeWidth={10}
          paintOrder="stroke"
          transform={`rotate(${(i % 2 ? 1 : -1) * 8} ${46 + i * 42} 50)`}
        >
          {ch}
        </text>
      ))}
    </svg>
  );
};
