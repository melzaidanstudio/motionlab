/** Atmosfer: bintang, garis cahaya diagonal, pita awan, debu cahaya. Semua dari frame f. */
import React from "react";
import { H, W, hash } from "./palette";

export const Stars: React.FC<{ f: number; o: number }> = ({ f, o }) => (
  <g opacity={o}>
    {Array.from({ length: 70 }, (_, i) => {
      const x = hash(i * 9.1) * W;
      const y = 60 + hash(i * 4.7) * 700;
      const tw = 0.5 + 0.5 * Math.sin(f * 0.12 + i * 1.7);
      return <circle key={i} cx={x} cy={y} r={0.8 + hash(i * 2.3) * 1.6} fill="#FFF3F6" opacity={0.25 + 0.55 * tw * (1 - y / 900)} />;
    })}
  </g>
);

/** Planetary-ring-like sweep of thin light streaks crossing the sky diagonally. */
export const Streaks: React.FC<{ f: number; o: number }> = ({ f, o }) => (
  <g transform="translate(640 400) rotate(-34)" opacity={o} style={{ mixBlendMode: "screen" }}>
    <rect x={-1300} y={-170} width={2600} height={340} fill="#FFE6F2" opacity={0.22} filter="url(#b40)" />
    <rect x={-1300} y={-60} width={2600} height={110} fill="#FFFFFF" opacity={0.16} filter="url(#b18)" />
    {Array.from({ length: 90 }, (_, i) => {
      const off = (hash(i * 3.3) - 0.5) * 360 * (0.4 + 0.6 * hash(i * 9.4));
      const len = 700 + hash(i * 5.1) * 900;
      const speed = 2.2 + hash(i * 8.8) * 3.5;
      const x0 = -1300 + ((hash(i * 1.9) * 2600 + f * speed * 3) % 2600);
      const th = 1 + Math.pow(hash(i * 6.6), 3) * 9;
      return (
        <g key={i}>
          <rect x={x0 - len / 2} y={off} width={len} height={th} fill="url(#streak)" opacity={0.35 + hash(i * 7.2) * 0.65} />
          <rect x={x0 - len / 2 - 2600} y={off} width={len} height={th} fill="url(#streak)" opacity={0.35 + hash(i * 7.2) * 0.65} />
        </g>
      );
    })}
  </g>
);
export const Dust: React.FC<{ f: number }> = ({ f }) => (
  <g style={{ mixBlendMode: "screen" }}>
    {Array.from({ length: 80 }, (_, i) => {
      const sp = 0.4 + hash(i * 3.9) * 1.2;
      const x = (hash(i * 1.3) * W + Math.sin(f * 0.02 + i) * 30 + f * 0.25) % W;
      const y = (((hash(i * 7.9) * (H + 100) - f * sp) % (H + 100)) + H + 100) % (H + 100) - 50;
      const r = 1.2 + Math.pow(hash(i * 5.2), 2) * 4.5;
      const tw = 0.5 + 0.5 * Math.sin(f * 0.09 + i * 2.1);
      return <circle key={i} cx={x} cy={y} r={r} fill="#FFE9C8" opacity={0.15 + 0.55 * tw} filter={r > 3.5 ? "url(#b2)" : undefined} />;
    })}
  </g>
);
export const CloudBands: React.FC<{ f: number; y0: number; o?: number }> = ({ f, y0, o = 0.32 }) => (
  <g filter="url(#b18)">
    {[0, 1, 2, 3].map((i) => (
      <ellipse
        key={i}
        cx={((hash(i * 4.2) * 1400 + f * (0.6 + i * 0.25)) % 1700) - 300}
        cy={y0 + i * 85}
        rx={300 + hash(i) * 200}
        ry={8 + i * 3}
        fill={i % 2 ? "#FFC2CF" : "#F09BB8"}
        opacity={o}
      />
    ))}
  </g>
);
