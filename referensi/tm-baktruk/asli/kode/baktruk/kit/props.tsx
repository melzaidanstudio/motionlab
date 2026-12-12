import React from "react";
import { C, OUT } from "./palette";

/**
 * Properti lukisan. Titik (0,0) tiap properti = titik pegang (taruh di koordinat tangan, lalu gambar Arm sesudahnya).
 */

/** TOA dilihat dari samping; gagang di (0,0..40), corong ke kanan. */
export const ToaSide: React.FC = () => (
  <g>
    <rect x={-12} y={-10} width={24} height={52} rx={6} fill={C.red} stroke={C.ink} strokeWidth={6} />
    <path d="M-40 -40 L70 -84 L70 40 L-40 -4 Z" fill={C.cream} stroke={C.ink} strokeWidth={8} strokeLinejoin="round" />
    <ellipse cx={70} cy={-22} rx={18} ry={62} fill={C.red} stroke={C.ink} strokeWidth={8} />
    <rect x={-62} y={-36} width={28} height={28} rx={6} fill={C.blue} stroke={C.ink} strokeWidth={6} />
  </g>
);

/** TOA dari depan menutupi mulut (taruh di koordinat kepala; menggetar saat teriak). */
export const ToaFront: React.FC<{ f: number }> = ({ f }) => (
  <g transform={`translate(0 112) scale(${1 + 0.03 * Math.sin(f * 1.3)})`}>
    <rect x={-20} y={96} width={40} height={60} rx={8} fill={C.red} stroke={C.ink} strokeWidth={7} />
    <circle r={112} fill={C.cream} stroke={C.ink} strokeWidth={OUT} />
    <circle r={86} fill={C.red} stroke={C.ink} strokeWidth={6} />
    <circle r={58} fill={C.yellow} stroke={C.ink} strokeWidth={6} />
    <circle r={28} fill={C.ink} />
    <path d="M-70 -60 Q-40 -86 0 -90" fill="none" stroke="#fff" strokeWidth={10} strokeLinecap="round" opacity={0.8} />
  </g>
);

/** Kuas cat: gagang kayu, ferrule krom, bulu kuas berwarna `paint`. (0,0) = genggaman; bulu ke arah atas (-y). */
export const Brush: React.FC<{ paint?: string; wet?: number }> = ({ paint = C.red, wet = 1 }) => (
  <g>
    <rect x={-11} y={-20} width={22} height={120} rx={10} fill={C.wood} stroke={C.ink} strokeWidth={6} />
    <rect x={-16} y={-62} width={32} height={46} rx={4} fill="url(#chrome)" stroke={C.ink} strokeWidth={6} />
    <path d="M-16 -62 Q-20 -110 0 -132 Q20 -110 16 -62 Z" fill={paint} stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
    {wet > 0.5 ? <circle cx={4} cy={-142} r={7} fill={paint} stroke={C.ink} strokeWidth={4} /> : null}
  </g>
);

/** Kaleng cat terbuka dengan tetesan di pinggir. (0,0) = tengah dasar kaleng. */
export const PaintCan: React.FC<{ paint?: string }> = ({ paint = C.red }) => (
  <g>
    <rect x={-70} y={-120} width={140} height={120} rx={10} fill="url(#chrome)" stroke={C.ink} strokeWidth={OUT} />
    <rect x={-70} y={-86} width={140} height={44} fill={C.yellow} stroke={C.ink} strokeWidth={5} />
    <ellipse cx={0} cy={-120} rx={70} ry={20} fill={paint} stroke={C.ink} strokeWidth={OUT} />
    <path d="M-40 -112 Q-38 -80 -30 -76 Q-24 -80 -26 -112 Z" fill={paint} stroke={C.ink} strokeWidth={5} />
  </g>
);

/** Bohlam warung tergantung di kabel; glow 0..1. (0,0) = titik gantung. */
export const Bulb: React.FC<{ glow: number; len?: number }> = ({ glow, len = 80 }) => (
  <g>
    <line x1={0} y1={0} x2={0} y2={len} stroke={C.ink} strokeWidth={6} />
    <circle cx={0} cy={len + 48} r={130} fill="#FFE07A" opacity={0.18 * glow} />
    <rect x={-18} y={len} width={36} height={26} rx={4} fill="url(#chrome)" stroke={C.ink} strokeWidth={5} />
    <circle cx={0} cy={len + 52} r={32} fill={glow > 0.5 ? "#FFF3B0" : "#E8E0C8"} stroke={C.ink} strokeWidth={6} />
    <path d={`M-12 ${len + 40} Q-4 ${len + 30} 6 ${len + 36}`} fill="none" stroke="#fff" strokeWidth={6} strokeLinecap="round" />
  </g>
);
