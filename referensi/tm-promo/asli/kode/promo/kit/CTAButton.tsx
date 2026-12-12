import React from "react";
import { C, FONT, STROKE } from "./tokens";
import { clamp01, pop } from "./motion";

/**
 * CTAButton: tombol blok tebal dengan bayangan cetak. Muncul dengan pop, berdenyut menunggu,
 * lalu ditekan di `pressAt` (tenggelam ke bayangannya) dan memancarkan cincin.
 * Pusat tombol di (x, y) induk. `t` = frame sejak muncul.
 */
export const CTAButton: React.FC<{
  t: number;
  x: number;
  y: number;
  label: string;
  w?: number;
  h?: number;
  pressAt?: number;
  fill?: string;
}> = ({ t, x, y, label, w = 820, h = 170, pressAt, fill = C.acid }) => {
  if (t < 0) return null;
  const s = pop(t, 8, 200);
  const dt = pressAt === undefined ? -99 : t - pressAt;
  const press = dt >= 0 ? clamp01(1 - Math.abs(dt - 2) / 5) : 0;
  const idle = dt < 0 ? 1 + Math.sin(t * 0.32) * 0.025 : 1;
  const d = 16 - press * 14;
  const ring = dt >= 0 ? clamp01(dt / 18) : 0;
  return (
    <div style={{ position: "absolute", left: x - w / 2, top: y - h / 2, width: w, height: h, transform: `scale(${s * idle})` }}>
      {ring > 0 && ring < 1 && (
        <div
          style={{
            position: "absolute",
            left: -40 * ring * 3,
            top: -40 * ring * 3,
            right: -40 * ring * 3,
            bottom: -40 * ring * 3,
            border: `${10 * (1 - ring)}px solid ${C.acid}`,
            borderRadius: 30,
            opacity: 1 - ring,
          }}
        />
      )}
      <div style={{ position: "absolute", left: d, top: d, width: w, height: h, background: C.ink, borderRadius: 18 }} />
      <div
        style={{
          position: "absolute",
          left: 16 - d,
          top: 16 - d,
          width: w,
          height: h,
          background: fill,
          border: `${STROKE}px solid ${C.ink}`,
          borderRadius: 18,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 26,
          fontFamily: FONT.display,
          fontSize: 64,
          color: C.ink,
          transform: `translate(${press * 0}px, 0)`,
        }}
      >
        <span style={{ whiteSpace: "nowrap" }}>{label}</span>
        <svg width={70} height={52} viewBox="0 0 70 52">
          <path d="M4 26 L60 26 M38 6 L62 26 L38 46" fill="none" stroke={C.ink} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
    </div>
  );
};

/**
 * HandCursor: tangan menunjuk (gambar sendiri) yang bergerak ke titik target lalu mengetuk.
 * Ujung telunjuk ada di (x, y). `tap` 0..1 menekan tangan sedikit ke bawah.
 */
export const HandCursor: React.FC<{ x: number; y: number; tap?: number; scale?: number }> = ({ x, y, tap = 0, scale = 1 }) => (
  <svg
    width={150}
    height={190}
    viewBox="0 0 150 190"
    style={{ position: "absolute", left: x - 52 * scale, top: y - 8 * scale + tap * 10, transform: `scale(${scale * (1 - tap * 0.08)})`, transformOrigin: "52px 8px", overflow: "visible" }}
  >
    <path
      d="M40 20 Q40 4 52 4 Q64 4 64 20 L64 80 Q66 66 78 66 Q90 66 90 80 L90 88 Q92 76 104 76 Q116 76 116 90 L116 98 Q118 88 128 88 Q140 88 140 102 L140 140 Q140 184 96 184 L74 184 Q50 184 36 160 L10 118 Q2 104 14 98 Q26 92 36 106 L40 112 Z"
      fill={C.paper}
      stroke={C.ink}
      strokeWidth={7}
      strokeLinejoin="round"
    />
    <path d="M64 80 L64 104 M90 88 L90 106 M116 98 L116 110" stroke={C.ink} strokeWidth={5} strokeLinecap="round" />
    <path d="M48 160 L112 160" stroke={C.ink} strokeWidth={4} opacity={0.3} />
  </svg>
);
