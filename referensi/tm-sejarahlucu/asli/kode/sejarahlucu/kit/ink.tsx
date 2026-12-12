/**
 * Inti tampilan: garis "mendidih" (boil) seperti kartun gambar tangan — garis bergetar halus tiap 4 frame —
 * di atas kertas krem bertekstur. Semua gambar (bukan teks besar) dibungkus <Boil>.
 */
import React from "react";
import { AbsoluteFill } from "remotion";
import { C, H, W } from "./palette";

export const InkDefs: React.FC = () => (
  <defs>
    {[0, 1, 2].map((i) => (
      <filter key={i} id={`boil${i}`} x="-5%" y="-5%" width="110%" height="110%">
        <feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves={2} seed={i * 11 + 4} result="n" />
        <feDisplacementMap in="SourceGraphic" in2="n" scale={4} xChannelSelector="R" yChannelSelector="G" />
      </filter>
    ))}
    <filter id="grain" x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={9} />
      <feColorMatrix values="0 0 0 0 0.25  0 0 0 0 0.18  0 0 0 0 0.12  0 0 0 0.55 0" />
    </filter>
    <filter id="fiber" x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency="0.012 0.05" numOctaves={3} seed={2} />
      <feColorMatrix values="0 0 0 0 0.45  0 0 0 0 0.35  0 0 0 0 0.2  0 0 0 0.35 0" />
    </filter>
    <radialGradient id="vig" cx="0.5" cy="0.5" r="0.75">
      <stop offset="0.6" stopColor={C.ink} stopOpacity={0} />
      <stop offset="1" stopColor={C.ink} stopOpacity={0.28} />
    </radialGradient>
    <pattern id="hatch" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
      <line x1="0" y1="0" x2="0" y2="14" stroke={C.ink} strokeWidth={2.4} strokeOpacity={0.22} />
    </pattern>
  </defs>
);

/** Id filter boil untuk frame f (berganti tiap 4 frame, 3 variasi). */
export const boil = (f: number) => `url(#boil${Math.floor(f / 4) % 3})`;

/** Bungkus gambar supaya garisnya "hidup". Jangan bungkus teks besar (biar tajam). */
export const Boil: React.FC<{ f: number; children: React.ReactNode; off?: boolean }> = ({ f, children, off }) =>
  off ? <g>{children}</g> : <g filter={boil(f)}>{children}</g>;

/**
 * Panggung 1080x1920: kertas + isi + serat/butiran + vinyet. `bg` = warna latar adegan.
 * Anak-anaknya digambar dalam koordinat layar (0..1080, 0..1920).
 */
export const Stage: React.FC<{ bg?: string; children: React.ReactNode; vignette?: number; h?: number }> = ({ bg = C.paper, children, vignette = 1, h = H }) => (
  <AbsoluteFill style={{ backgroundColor: bg }}>
    <svg viewBox={`0 0 ${W} ${h}`} width="100%" height="100%" style={{ position: "absolute", inset: 0 }}>
      <InkDefs />
      <rect width={W} height={h} fill={bg} />
      {children}
      <rect width={W} height={h} filter="url(#fiber)" opacity={0.5} style={{ mixBlendMode: "multiply" }} />
      <rect width={W} height={h} filter="url(#grain)" opacity={0.35} style={{ mixBlendMode: "multiply" }} />
      <rect width={W} height={h} fill="url(#vig)" opacity={vignette} />
    </svg>
  </AbsoluteFill>
);
