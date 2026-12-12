import React from "react";
import { C } from "./tokens";
import { clamp01 } from "./motion";

/**
 * ProgressRing: cincin kemajuan. Jalur tipis tergambar dulu (track 0..1), lalu busur aksen
 * sebesar `value` (0..1). Titik ujung membuat nilai sekecil 1/365 tetap terlihat.
 * `ticks` membagi cincin (mis. 12 bulan).
 */
export const ProgressRing: React.FC<{
  size: number;
  stroke: number;
  track: number;
  value: number;
  ticks?: number;
  children?: React.ReactNode;
}> = ({ size, stroke, track, value, ticks = 12, children }) => {
  const r = size / 2 - stroke - 20;
  const circ = 2 * Math.PI * r;
  const tr = clamp01(track);
  const v = clamp01(value);
  const endA = -Math.PI / 2 + v * Math.PI * 2;
  return (
    <div style={{ position: "relative", width: size, height: size }}>
      <svg width={size} height={size} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <g transform={`translate(${size / 2} ${size / 2}) rotate(-90)`}>
          <circle r={r} fill="none" stroke={C.paperDeep} strokeWidth={stroke} strokeDasharray={`${circ * tr} ${circ}`} />
          {Array.from({ length: ticks }, (_, i) => {
            const a = (i / ticks) * Math.PI * 2;
            const on = clamp01((tr - i / ticks) * ticks);
            const r0 = r + stroke * 0.5 + 6;
            return (
              <line
                key={i}
                x1={Math.cos(a) * r0}
                y1={Math.sin(a) * r0}
                x2={Math.cos(a) * (r0 + 16)}
                y2={Math.sin(a) * (r0 + 16)}
                stroke={C.ink}
                strokeWidth={4}
                opacity={on}
              />
            );
          })}
          {v > 0 ? (
            <circle r={r} fill="none" stroke={C.accent} strokeWidth={stroke} strokeLinecap="round" strokeDasharray={`${Math.max(0.001, circ * v)} ${circ}`} />
          ) : null}
        </g>
        {v > 0 ? (
          <circle cx={size / 2 + Math.cos(endA) * r} cy={size / 2 + Math.sin(endA) * r} r={stroke * 0.9} fill={C.accent} stroke={C.paper} strokeWidth={5} />
        ) : null}
      </svg>
      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>{children}</div>
    </div>
  );
};
