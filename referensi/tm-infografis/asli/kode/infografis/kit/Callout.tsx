import React from "react";
import { C, DISPLAY, MONO } from "./tokens";
import { EASE_LAND, clamp01 } from "./motion";

/**
 * Callout: catatan yang ditarik dari satu titik data. Garis penunjuk tergambar dulu,
 * lalu kotak catatan bergeser masuk. Batang kiri kotak berwarna aksen.
 * (ax, ay) = titik data; (bx, by) = pojok kiri-atas kotak. Koordinat relatif ke induk (position: relative).
 */
export const Callout: React.FC<{
  ax: number;
  ay: number;
  bx: number;
  by: number;
  t: number;
  tag: string;
  text: React.ReactNode;
  width?: number;
}> = ({ ax, ay, bx, by, t, tag, text, width = 420 }) => {
  if (t <= 0) return null;
  const line = EASE_LAND(clamp01(t / 0.45));
  const box = EASE_LAND(clamp01((t - 0.3) / 0.7));
  const ex = ax < bx ? bx : bx + width;
  const ey = by + 34;
  const lx = ax + (ex - ax) * line;
  const ly = ay + (ey - ay) * line;
  return (
    <>
      <svg style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }} width={1} height={1}>
        <circle cx={ax} cy={ay} r={10 * line} fill={C.ink} />
        <line x1={ax} y1={ay} x2={lx} y2={ly} stroke={C.ink} strokeWidth={3} />
      </svg>
      <div
        style={{
          position: "absolute",
          left: bx,
          top: by,
          width,
          opacity: box,
          transform: `translateX(${(1 - box) * (ax < bx ? 30 : -30)}px)`,
          background: C.paper,
          borderLeft: `12px solid ${C.accent}`,
          boxShadow: `0 0 0 3px ${C.ink}`,
          padding: "14px 22px 18px",
          boxSizing: "border-box",
        }}
      >
        <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 26, letterSpacing: 2, color: C.ink2 }}>{tag}</div>
        <div style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: 44, lineHeight: 1.08, color: C.ink, marginTop: 6 }}>{text}</div>
      </div>
    </>
  );
};
