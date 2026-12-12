import React from "react";
import { AbsoluteFill } from "remotion";
import { C, COLS, COL_W, H, M, MONO, W, Z } from "./tokens";

/** Tanda registrasi "+" di sudut zona: ciri lembar desain. */
const Cross: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g stroke={C.ink3} strokeWidth={2}>
    <line x1={x - 14} x2={x + 14} y1={y} y2={y} />
    <line x1={x} x2={x} y1={y - 14} y2={y + 14} />
  </g>
);

/**
 * Stage: lembar kertas krem dengan grid 12 kolom tipis, tanda registrasi, butir kertas halus,
 * dan baris kepala (judul seri kiri, nomor bab + pip kemajuan kanan). Semua adegan di atasnya.
 */
export const Stage: React.FC<{ title: string; step: number; steps: number; stepT?: number; children: React.ReactNode }> = ({
  title,
  step,
  steps,
  stepT = 1,
  children,
}) => (
  <AbsoluteFill style={{ backgroundColor: C.paper, overflow: "hidden" }}>
    <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
      <defs>
        <filter id="ig-grain" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={7} />
          <feColorMatrix values="0 0 0 0 0.09  0 0 0 0 0.07  0 0 0 0 0.05  0 0 0 0.55 0" />
        </filter>
      </defs>
      <rect width={W} height={H} filter="url(#ig-grain)" opacity={0.16} />
      {Array.from({ length: COLS + 1 }, (_, i) => (
        <line key={i} x1={M + i * COL_W} x2={M + i * COL_W} y1={0} y2={H} stroke={C.rule} strokeWidth={2} />
      ))}
      <line x1={M} x2={W - M} y1={Z.headerRule} y2={Z.headerRule} stroke={C.ink} strokeWidth={3} />
      <line x1={M} x2={W - M} y1={Z.visualTop - 26} y2={Z.visualTop - 26} stroke={C.ruleStrong} strokeWidth={2} />
      <line x1={M} x2={W - M} y1={Z.rulerY - 40} y2={Z.rulerY - 40} stroke={C.ruleStrong} strokeWidth={2} />
      {[Z.headerRule, Z.visualTop - 26, Z.rulerY - 40].map((y) => (
        <React.Fragment key={y}>
          <Cross x={M - 30} y={y} />
          <Cross x={W - M + 30} y={y} />
        </React.Fragment>
      ))}
    </svg>
    <div
      style={{
        position: "absolute",
        left: M,
        right: M,
        top: Z.header - 26,
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        fontFamily: MONO,
        fontWeight: 700,
        fontSize: 30,
        letterSpacing: 2,
        color: C.ink,
      }}
    >
      <div>{title}</div>
      <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
        <div style={{ display: "flex", gap: 6 }}>
          {Array.from({ length: steps }, (_, i) => (
            <div
              key={i}
              style={{
                width: 26,
                height: 10,
                background: i < step ? C.ink : i === step ? C.accent : C.paperDeep,
                transform: i === step ? `scaleY(${1 + (1 - stepT) * 0.8})` : undefined,
              }}
            />
          ))}
        </div>
        <div>{`${String(step + 1).padStart(2, "0")}/${String(steps).padStart(2, "0")}`}</div>
      </div>
    </div>
    {children}
  </AbsoluteFill>
);
