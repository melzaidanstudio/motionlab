import React from "react";
import { MorphProps } from "../scene";
import { blobPts, mix, smoothClosed, useUid } from "../draw";
import { C } from "../tokens";
import { clamp01, rnd, wobble } from "../motion";

/** Siluet bagian atas sepatu low-top (ujung kiri, tumit kanan). */
const UPPER =
  "M-244 -50 Q-254 -100 -186 -114 L-90 -130 Q-30 -146 20 -172 Q52 -188 88 -186 Q150 -168 204 -182 Q248 -192 260 -150 L256 -50 Z";

/**
 * Satu sepatu kets tampak samping, ujung ke kiri. Titik 0,0 = tengah bawah sol.
 * dirt 0..1: lumpur, noda kusam, tali cokelat. id unik untuk gradien/clip.
 */
export const Sneaker: React.FC<{ dirt: number; id: string; frame: number }> = ({ dirt, id, frame }) => {
  const lace = mix("#FFFFFF", "#A58C68", dirt);
  const laceBack = mix("#E6E2DA", "#86704F", dirt);
  const eyelets: Array<[number, number]> = [
    [-118, -124],
    [-80, -136],
    [-42, -150],
    [-4, -164],
    [32, -178],
  ];
  const splats = [
    { x: -206, y: -38, r: 30, s: 0.7 },
    { x: -116, y: -30, r: 24, s: 0.6 },
    { x: 34, y: -28, r: 34, s: 0.5 },
    { x: 196, y: -34, r: 26, s: 0.7 },
    { x: -186, y: -88, r: 22, s: 0.8 },
    { x: 96, y: -110, r: 26, s: 0.9 },
    { x: -30, y: -96, r: 18, s: 1 },
    { x: 180, y: -120, r: 16, s: 1 },
  ];
  return (
    <g>
      <defs>
        <linearGradient id={`${id}-up`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFFFFF" />
          <stop offset="0.75" stopColor="#F5F3EF" />
          <stop offset="1" stopColor="#E2DED6" />
        </linearGradient>
        <clipPath id={`${id}-clip`}>
          <path d={UPPER} />
          <rect x={-262} y={-56} width={526} height={56} rx={22} />
        </clipPath>
      </defs>
      {/* bayangan */}
      <ellipse cx={0} cy={6} rx={270} ry={14} fill="#000" opacity={0.22} />
      {/* lidah (di belakang bagian atas) */}
      <path d="M8 -168 Q16 -224 70 -222 Q92 -214 90 -186 Z" fill="#FBFBF8" stroke="#B8B2A8" strokeWidth={4} strokeLinejoin="round" />
      <rect x={40} y={-214} width={30} height={12} rx={5} fill={C.coral} transform="rotate(-8 55 -208)" />
      {/* bagian atas */}
      <path d={UPPER} fill={`url(#${id}-up)`} stroke="#B8B2A8" strokeWidth={4} strokeLinejoin="round" />
      {/* bukaan kaki + bantalan kerah */}
      <path d="M86 -186 Q150 -170 206 -182 Q170 -160 96 -170 Z" fill="#3A3A48" />
      <path d="M90 -184 Q150 -166 204 -180" stroke="#D9D4CB" strokeWidth={6} fill="none" strokeLinecap="round" />
      {/* tutup ujung */}
      <path d="M-244 -50 Q-254 -100 -186 -114 L-150 -118 Q-170 -86 -162 -50 Z" fill="#EEEBE6" stroke="#B8B2A8" strokeWidth={3} />
      <path d="M-170 -56 Q-176 -90 -156 -112" stroke="#B8B2A8" strokeWidth={3} strokeDasharray="6 6" fill="none" />
      {/* panel tumit koral */}
      <path d="M176 -50 Q182 -120 214 -178 Q248 -188 258 -150 L256 -50 Z" fill={C.coral} stroke="#C4553C" strokeWidth={3} strokeLinejoin="round" />
      <path d="M198 -60 Q204 -120 226 -166" stroke="#FFFFFF" strokeWidth={3} strokeDasharray="6 6" fill="none" opacity={0.75} />
      {/* panel tengah mint (gelombang lebar, bukan logo merek) */}
      <path d="M-120 -50 Q-60 -96 40 -92 Q110 -90 150 -50 Z" fill={C.freshLight} stroke="#9ED9C6" strokeWidth={3} />
      {/* lencana fiktif */}
      <circle cx={112} cy={-112} r={22} fill={C.fresh} />
      <path d="M112 -126 Q114 -114 126 -112 Q114 -110 112 -98 Q110 -110 98 -112 Q110 -114 112 -126Z" fill="#FFFFFF" />
      {/* tali: lubang, silang, simpul */}
      {eyelets.slice(0, -1).map(([x, y], i) => (
        <line key={`b${i}`} x1={x} y1={y} x2={eyelets[i + 1][0] - 14} y2={eyelets[i + 1][1] - 16} stroke={laceBack} strokeWidth={8} strokeLinecap="round" />
      ))}
      {eyelets.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={6.5} fill="#FFFFFF" stroke="#8D877E" strokeWidth={3} />
      ))}
      {eyelets.slice(0, -1).map(([x, y], i) => (
        <line key={`f${i}`} x1={x - 14} y1={y - 14} x2={eyelets[i + 1][0]} y2={eyelets[i + 1][1]} stroke={lace} strokeWidth={8} strokeLinecap="round" />
      ))}
      <ellipse cx={18} cy={-196} rx={20} ry={11} fill="none" stroke={lace} strokeWidth={7} transform="rotate(-30 18 -196)" />
      <ellipse cx={54} cy={-198} rx={20} ry={11} fill="none" stroke={lace} strokeWidth={7} transform="rotate(25 54 -198)" />
      <path d={`M34 -182 q-14 ${22 + wobble(frame, 0.12, 4)} -34 30 M34 -182 q10 22 2 36`} fill="none" stroke={lace} strokeWidth={6} strokeLinecap="round" />
      <circle cx={34} cy={-184} r={7} fill={lace} />
      {/* sol */}
      <path d="M-256 -10 Q-262 -44 -236 -54 L244 -54 Q264 -52 262 -28 L258 -8 Q256 0 244 0 L-238 0 Q-254 0 -256 -10Z" fill="#FFFFFF" stroke="#B8B2A8" strokeWidth={4} />
      <path d="M-252 -16 L258 -16 L256 -6 Q254 0 244 0 L-238 0 Q-252 0 -252 -16Z" fill="#E3B98A" />
      <path d="M-236 -36 L244 -36" stroke="#C9C3B8" strokeWidth={3} strokeDasharray="10 8" />
      {/* kilap bersih */}
      <path d="M-210 -96 Q-150 -118 -96 -124" stroke="#FFFFFF" strokeWidth={9} strokeLinecap="round" opacity={0.95 * (1 - dirt)} fill="none" />
      <path d="M-200 -30 L120 -30" stroke="#FFFFFF" strokeWidth={6} strokeLinecap="round" opacity={0.9 * (1 - dirt)} />
      {/* kotoran */}
      {dirt > 0 && (
        <g clipPath={`url(#${id}-clip)`} opacity={dirt}>
          <rect x={-270} y={-270} width={540} height={280} fill="#8A7458" opacity={0.42} />
          {splats.map((s, i) => (
            <g key={i}>
              <path d={smoothClosed(blobPts(s.x, s.y, s.r, 9, (k) => rnd(`${id}m${i}-${k}`), s.s))} fill={C.mud} />
              <circle cx={s.x + s.r * 0.9} cy={s.y - s.r * 0.5} r={s.r * 0.22} fill={C.mud} />
              <circle cx={s.x - s.r * 0.3} cy={s.y - s.r * 0.15} r={s.r * 0.25} fill={C.mudDeep} opacity={0.6} />
            </g>
          ))}
          {new Array(6).fill(0).map((_, i) => (
            <path key={i} d={`M${-180 + i * 70} ${-80 - (i % 3) * 30} q20 -6 34 4`} stroke="#5E4A34" strokeWidth={4} fill="none" opacity={0.6} />
          ))}
        </g>
      )}
      {/* lumpur menetes di sol (di luar siluet) */}
      {dirt > 0 && (
        <g opacity={dirt}>
          <path d="M-210 0 q6 18 12 0 M-90 0 q5 14 10 0 M120 0 q7 22 14 0" fill={C.mud} stroke={C.mud} strokeWidth={6} />
        </g>
      )}
    </g>
  );
};

/** Dua sepatu di bangku kayu, dinding keramik. t 0 = dekil, 1 = kinclong. Ukuran 960x1000. */
export const Sneakers: React.FC<MorphProps> = ({ frame, w, h, t }) => {
  const u = useUid("snk");
  const clean = clamp01(t);
  const dirt = 1 - clean;
  const tile = mix("#A7B2AE", "#BFF0E2", clean);
  const grout = mix("#8E9894", "#FFFFFF", clean);
  const bench = mix("#9C7556", "#D29462", clean);
  const benchDark = mix("#7A5A42", "#B37548", clean);
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ position: "absolute", left: 0, top: 0 }}>
      <defs>
        <radialGradient id={`${u}Glow`} cx="0.5" cy="0.45" r="0.6">
          <stop offset="0" stopColor="#FFFFFF" stopOpacity={0.75 * clean} />
          <stop offset="1" stopColor="#FFFFFF" stopOpacity={0} />
        </radialGradient>
        <filter id={`${u}Soft`} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation={12} />
        </filter>
      </defs>
      {/* dinding keramik */}
      <rect width={w} height={h} fill={tile} />
      {new Array(9).fill(0).map((_, r) =>
        new Array(8).fill(0).map((__, c) => (
          <rect key={`${r}-${c}`} x={c * 124 - (r % 2) * 62 + 4} y={r * 96 + 4} width={116} height={88} rx={10} fill="none" stroke={grout} strokeWidth={6} />
        )),
      )}
      {/* noda di dinding (kotor) */}
      <g opacity={dirt * 0.5}>
        <path d={smoothClosed(blobPts(150, 300, 50, 10, (k) => rnd(`wl${k}`), 0.7))} fill="#7F8A84" />
        <path d={smoothClosed(blobPts(820, 200, 40, 10, (k) => rnd(`wr${k}`), 0.8))} fill="#7F8A84" />
      </g>
      <rect width={w} height={h} fill={`url(#${u}Glow)`} />

      {/* rak gantung kecil dengan handuk (hidup: handuk berayun) */}
      <rect x={640} y={150} width={220} height={14} rx={7} fill="#B07A4E" />
      <g transform={`translate(700 164) rotate(${wobble(frame, 0.06, 2)})`}>
        <path d="M-40 0 L40 0 L36 150 Q0 160 -36 150 Z" fill={mix("#B49A92", "#F7A9A0", clean)} />
        <rect x={-40} y={110} width={80} height={12} fill="#FFFFFF" opacity={0.7} />
      </g>
      <g transform={`translate(800 164) rotate(${wobble(frame, 0.07, 2, 1)})`}>
        <path d="M-30 0 L30 0 L28 110 Q0 118 -28 110 Z" fill={mix("#9BA9B8", "#9FD3F5", clean)} />
      </g>

      {/* bangku kayu */}
      <ellipse cx={480} cy={985} rx={420} ry={20} fill="#000" opacity={0.2} filter={`url(#${u}Soft)`} />
      <path d="M40 690 L920 690 L960 800 L0 800 Z" fill={bench} />
      {[0, 1, 2, 3].map((i) => (
        <line key={i} x1={30 - i * 10} y1={716 + i * 26} x2={930 + i * 10} y2={716 + i * 26} stroke={benchDark} strokeWidth={3} opacity={0.6} />
      ))}
      <rect x={0} y={800} width={w} height={44} fill={benchDark} />
      <rect x={60} y={844} width={40} height={150} fill={benchDark} />
      <rect x={860} y={844} width={40} height={150} fill={benchDark} />
      <rect x={60} y={844} width={840} height={14} fill="#000" opacity={0.15} />

      {/* sepasang sepatu */}
      <g transform="translate(600 742) scale(0.98)">
        <Sneaker dirt={dirt} id={`${u}B`} frame={frame} />
      </g>
      <g transform="translate(430 818) scale(1.16)">
        <Sneaker dirt={dirt} id={`${u}A`} frame={frame + 7} />
      </g>

      {/* cipratan lumpur di bangku (kotor) */}
      <g opacity={dirt}>
        <path d={smoothClosed(blobPts(150, 760, 30, 9, (k) => rnd(`bm${k}`), 0.4))} fill={C.mud} />
        <path d={smoothClosed(blobPts(780, 770, 22, 9, (k) => rnd(`bn${k}`), 0.4))} fill={C.mud} />
      </g>
      <rect width={w} height={h} fill="#3E4A5C" opacity={0.2 * dirt} style={{ mixBlendMode: "multiply" }} />
    </svg>
  );
};
