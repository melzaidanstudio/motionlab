import React from "react";
import { C } from "./palette";

/**
 * Tekstur cat. Taruh <Defs/> SEKALI di awal tiap <svg>. Isinya:
 * - filter "grain": bintik cat/debu (pakai lewat <Grain/> di atas bidang besar, multiply 0.45-0.5)
 * - filter "brush": tepi sedikit bergelombang seperti sapuan kuas (pasang di grup tokoh/benda: filter="url(#brush)")
 * - gradien "sky" (senja), "chrome" (bemper/baut), "tail" (lampu rem), "hood" (kap merah)
 */
export const Defs: React.FC<{ children?: React.ReactNode }> = ({ children }) => (
  <defs>
    <filter id="grain" x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="7" result="n" />
      <feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.55 -0.12" />
    </filter>
    <filter id="brush" x="-5%" y="-5%" width="110%" height="110%">
      <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="3" result="w" />
      <feDisplacementMap in="SourceGraphic" in2="w" scale="5" />
    </filter>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#2B2A63" />
      <stop offset="0.55" stopColor="#E0654A" />
      <stop offset="1" stopColor="#FFB45E" />
    </linearGradient>
    <linearGradient id="chrome" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#FFFFFF" />
      <stop offset="0.45" stopColor={C.chrome} />
      <stop offset="0.5" stopColor="#8E96A3" />
      <stop offset="1" stopColor="#E9EDF2" />
    </linearGradient>
    <radialGradient id="tail" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stopColor="#FFE0D0" />
      <stop offset="0.35" stopColor="#FF3B2F" />
      <stop offset="1" stopColor="#7A0D10" />
    </radialGradient>
    <linearGradient id="hood" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#E23A3A" />
      <stop offset="1" stopColor="#8E1420" />
    </linearGradient>
    {children}
  </defs>
);

/** Lapisan bintik cat di atas sebuah bidang (gambar PALING AKHIR di grup bidang itu). */
export const Grain: React.FC<{ x: number; y: number; w: number; h: number; opacity?: number }> = ({ x, y, w, h, opacity = 0.5 }) => (
  <rect x={x} y={y} width={w} height={h} filter="url(#grain)" opacity={opacity} style={{ mixBlendMode: "multiply" }} />
);

/** Bintang kilau 4 sudut (kedip, tamparan, jentik jari). */
export const Sparkle: React.FC<{ x: number; y: number; s: number; fill?: string }> = ({ x, y, s, fill = C.yellow }) => (
  <path transform={`translate(${x} ${y}) scale(${s})`} d="M0 -40 L10 -10 L40 0 L10 10 L0 40 L-10 10 L-40 0 L-10 -10 Z" fill={fill} stroke={C.ink} strokeWidth={6} />
);

export const Heart: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => (
  <path transform={`translate(${x} ${y}) scale(${s})`} d="M0 30 C-60 -10 -40 -60 0 -30 C40 -60 60 -10 0 30 Z" fill={C.pink} stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
);

/** Bintang 5 sudut ala spakbor (hiasan). */
export const Star5: React.FC<{ x: number; y: number; s?: number; fill?: string }> = ({ x, y, s = 1, fill = C.yellow }) => (
  <path transform={`translate(${x} ${y}) scale(${s})`} d="M0 -48 L14 -13 L50 -10 L22 12 L32 48 L0 27 L-32 48 L-22 12 L-50 -10 L-14 -13 Z" fill={fill} stroke={C.ink} strokeWidth={5} />
);

/**
 * Transisi "cipratan cat": lingkaran warna enamel membesar menutup layar lalu mengecil.
 * amount 0..1 (naik lalu turun). Ganti isi adegan saat amount mendekati 1. Pengganti potong keras.
 */
export const PaintSplat: React.FC<{ x: number; y: number; amount: number; size?: number }> = ({ x, y, amount, size = 1 }) =>
  amount > 0.01 ? (
    <g transform={`translate(${x} ${y}) scale(${amount * size})`}>
      {(
        [
          [0, 0, 420, C.yellow], [-220, -180, 200, C.red], [240, -140, 190, C.green], [-200, 220, 180, C.blue], [230, 230, 200, C.red], [0, -300, 150, C.orange],
        ] as const
      ).map(([cx, cy, r, c], i) => (
        <circle key={i} cx={cx} cy={cy} r={r} fill={c} stroke={C.ink} strokeWidth={10} />
      ))}
    </g>
  ) : null;
