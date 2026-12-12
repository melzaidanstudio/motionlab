/** Partikel dan definisi SVG bersama (gradasi, vinyet, butiran kertas, sepia, pola jaring). */
import React from "react";
import { C, W } from "./palette";
import { hash } from "./util";

export const Particles: React.FC<{ f: number; y0: number; y1: number; n?: number; color?: string; dir?: number; speed?: number; op?: number }> = ({
  f,
  y0,
  y1,
  n = 40,
  color = C.snow,
  dir = 1,
  speed = 1,
  op = 1,
}) => {
  const span = y1 - y0;
  return (
    <g>
      {Array.from({ length: n }).map((_, i) => {
        const depth = hash(i + 100);
        const sp = (0.25 + depth * 0.8) * speed;
        const y = y0 + ((((hash(i + 200) * span - f * sp * dir) % span) + span) % span);
        const x = hash(i + 300) * W + Math.sin(f * 0.03 + i) * 10 * depth;
        const r = 1.5 + depth * 4;
        const edgeFade = Math.min(1, (y - y0) / 80, (y1 - y) / 80);
        return <circle key={i} cx={x} cy={y} r={r} fill={color} opacity={(0.25 + depth * 0.45) * edgeFade * op} />;
      })}
    </g>
  );
};

export const Defs: React.FC = () => (
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#F3E7DC" />
      <stop offset="0.55" stopColor={C.sky0} />
      <stop offset="1" stopColor={C.sky1} />
    </linearGradient>
    <linearGradient id="sea" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor={C.water0} />
      <stop offset="0.45" stopColor={C.water1} />
      <stop offset="1" stopColor={C.water2} />
    </linearGradient>
    <linearGradient id="ray" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#FFFFFF" stopOpacity={0.5} />
      <stop offset="1" stopColor="#FFFFFF" stopOpacity={0} />
    </linearGradient>
    <linearGradient id="wfront" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor={C.wave2} />
      <stop offset="1" stopColor="#93BFC3" />
    </linearGradient>
    <linearGradient id="wback" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor={C.wave1} />
      <stop offset="1" stopColor={C.water0} />
    </linearGradient>
    <linearGradient id="nsky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#152330" />
      <stop offset="1" stopColor="#36505F" />
    </linearGradient>
    <linearGradient id="nsea" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#2A4B59" />
      <stop offset="0.5" stopColor="#173341" />
      <stop offset="1" stopColor="#0C1E28" />
    </linearGradient>
    <linearGradient id="deep" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#21485A" />
      <stop offset="0.5" stopColor="#123040" />
      <stop offset="1" stopColor="#081720" />
    </linearGradient>
    <radialGradient id="vig" cx="0.5" cy="0.45" r="0.75">
      <stop offset="0.6" stopColor="#0E3442" stopOpacity={0} />
      <stop offset="1" stopColor="#0E3442" stopOpacity={0.32} />
    </radialGradient>
    <radialGradient id="vigDark" cx="0.5" cy="0.5" r="0.7">
      <stop offset="0.35" stopColor="#050E14" stopOpacity={0} />
      <stop offset="1" stopColor="#050E14" stopOpacity={0.75} />
    </radialGradient>
    <filter id="grain" x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={4} />
      <feColorMatrix type="matrix" values="0 0 0 0 0.3  0 0 0 0 0.25  0 0 0 0 0.2  0 0 0 0.07 0" />
    </filter>
    <filter id="sepia" colorInterpolationFilters="sRGB" x="-10%" y="-10%" width="120%" height="120%">
      <feColorMatrix
        type="matrix"
        values="0.70 0.29 0.05 0 0  0.13 0.80 0.05 0 0  0.10 0.20 0.59 0 0  0 0 0 1 0"
      />
    </filter>
    <pattern id="netpat" width="16" height="16" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
      <path d="M 0 0 L 16 0 M 0 0 L 0 16" stroke={C.rope} strokeWidth={2.6} />
    </pattern>
    <pattern id="netpat2" width="16" height="16" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
      <path d="M 0 0 L 16 0 M 0 0 L 0 16" stroke="#7A5A38" strokeWidth={3} />
    </pattern>
  </defs>
);
