/**
 * Layar terbelah miring "SEKARANG vs KALAU": dua poster utuh dipotong garis emas diagonal.
 * topPct/botPct = posisi garis (% lebar) di atas dan bawah. Kiri = keadaan biasa, kanan = keadaan "kalau".
 * Label taruh di tanah gelap bawah (y >= 1700), jauh dari benda langit dan monumen.
 */
import React from "react";
import { AbsoluteFill } from "remotion";
import { H, W } from "./palette";

export const SplitScreen: React.FC<{ left: React.ReactNode; right: React.ReactNode; topPct?: number; botPct?: number; children?: React.ReactNode }> = ({
  left,
  right,
  topPct = 36,
  botPct = 28,
  children,
}) => {
  const x1 = (topPct / 100) * W;
  const x2 = (botPct / 100) * W;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ clipPath: `polygon(${topPct}% 0, 100% 0, 100% 100%, ${botPct}% 100%)` }}>{right}</AbsoluteFill>
      <AbsoluteFill style={{ clipPath: `polygon(0 0, ${topPct}% 0, ${botPct}% 100%, 0 100%)` }}>{left}</AbsoluteFill>
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        <line x1={x1} y1={0} x2={x2} y2={H} stroke="#F8D98E" strokeWidth={14} opacity={0.35} style={{ filter: "blur(6px)" }} />
        <line x1={x1} y1={0} x2={x2} y2={H} stroke="#FFF3CF" strokeWidth={4} />
      </svg>
      {children}
    </AbsoluteFill>
  );
};
