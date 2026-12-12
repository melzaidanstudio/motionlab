/**
 * Kanvas 1080x1920: latar biru malam dengan sorot lembut, butir halus, dan vinyet. Semua isi cerita di dalamnya.
 *   <RaceStage f={f} tint={alarm * 0.5}> ... </RaceStage>
 * tint 0..1 = latar memerah (krisis).
 */
import React from "react";
import { C, H, W } from "./palette";

export const RaceStage: React.FC<{ f: number; tint?: number; children: React.ReactNode; width?: number; height?: number }> = ({ f, tint = 0, children, width = W, height = H }) => {
  const gx = 540 + Math.sin(f * 0.01) * 60;
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} style={{ backgroundColor: C.bg0 }}>
      <defs>
        <radialGradient id="stage-glow" cx={gx / width} cy={0.45} r={0.75}>
          <stop offset="0" stopColor={C.bg1} />
          <stop offset="1" stopColor={C.bg0} />
        </radialGradient>
        <radialGradient id="stage-red" cx={0.5} cy={0.4} r={0.7}>
          <stop offset="0" stopColor="#5A0F1E" />
          <stop offset="1" stopColor="#1A040A" />
        </radialGradient>
        <radialGradient id="stage-vig" cx={0.5} cy={0.5} r={0.75}>
          <stop offset="0.6" stopColor="#000" stopOpacity={0} />
          <stop offset="1" stopColor="#000" stopOpacity={0.55} />
        </radialGradient>
        <pattern id="stage-dots" width={36} height={36} patternUnits="userSpaceOnUse">
          <circle cx={18} cy={18} r={1.6} fill="rgba(170,185,255,0.08)" />
        </pattern>
        <filter id="stage-grain" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={(Math.abs(Math.floor(f)) % 6) + 1} />
          <feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.05 0" />
        </filter>
      </defs>
      <rect width={width} height={height} fill="url(#stage-glow)" />
      {tint > 0.002 && <rect width={width} height={height} fill="url(#stage-red)" opacity={tint} />}
      <rect width={width} height={height} fill="url(#stage-dots)" />
      {children}
      <rect width={width} height={height} fill="url(#stage-vig)" />
      <rect width={width} height={height} filter="url(#stage-grain)" />
    </svg>
  );
};
