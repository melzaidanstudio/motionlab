import React from "react";
import { C, MONO } from "./tokens";
import { clamp01 } from "./motion";

/**
 * DayRuler: penggaris waktu 0..total hari di bawah layar, selalu ada sepanjang video.
 * Batang aksen mengisi sampai `day`; penanda segitiga membawa label "HARI n".
 * Garis pendek tiap minggu, garis panjang tiap bulan.
 */
export const DayRuler: React.FC<{ day: number; width: number; total?: number; unit?: string; opacity?: number }> = ({
  day,
  width,
  total = 365,
  unit = "HARI",
  opacity = 1,
}) => {
  const X = (d: number) => (clamp01(d / total) * width);
  const mx = X(day);
  const labelW = 210;
  const lx = Math.max(0, Math.min(width - labelW, mx - labelW / 2));
  const shown = Math.max(0, Math.round(day));
  return (
    <div style={{ position: "relative", width, height: 120, opacity }}>
      <svg width={width} height={120} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
        <rect x={0} y={60} width={width} height={10} fill={C.paperDeep} />
        <rect x={0} y={60} width={mx} height={10} fill={C.accent} />
        {Array.from({ length: Math.floor(total / 7) + 1 }, (_, i) => (
          <line key={`w${i}`} x1={X(i * 7)} x2={X(i * 7)} y1={74} y2={84} stroke={C.ink3} strokeWidth={2} />
        ))}
        {Array.from({ length: 13 }, (_, i) => (
          <line key={`m${i}`} x1={X((i * total) / 12)} x2={X((i * total) / 12)} y1={74} y2={98} stroke={C.ink} strokeWidth={3} />
        ))}
        <path d={`M${mx - 13} 36 L${mx + 13} 36 L${mx} 56 Z`} fill={C.ink} />
        <text x={0} y={118} fontFamily={MONO} fontWeight={500} fontSize={24} fill={C.ink2}>
          0
        </text>
        <text x={width} y={118} textAnchor="end" fontFamily={MONO} fontWeight={500} fontSize={24} fill={C.ink2}>
          {total}
        </text>
      </svg>
      <div
        style={{
          position: "absolute",
          left: lx,
          top: -10,
          width: labelW,
          textAlign: "center",
          fontFamily: MONO,
          fontWeight: 700,
          fontSize: 30,
          color: C.ink,
          letterSpacing: 1,
        }}
      >
        {`${unit} ${shown}`}
      </div>
    </div>
  );
};
