import React from "react";
import { AbsoluteFill } from "remotion";
import { prog } from "./acting";
import { C } from "./palette";

/**
 * Swish: transisi kartun (pengganti potong keras). Pita-pita warna rata menyapu layar dari kanan ke kiri
 * seperti kamera dikibas cepat; layar tertutup penuh sekitar frame at+6 .. at+9 — ganti adegan di situ.
 * Lama total 16 frame.
 */
export const Swish: React.FC<{ frame: number; at: number; colors?: readonly string[] }> = ({ frame, at, colors = [C.stripe, C.jacket, C.white, C.shirt, C.wallB, C.stripe] }) => {
  const k = frame - at;
  if (k < 0 || k > 16) return null;
  const n = colors.length;
  const bandH = 1920 / n;
  return (
    <AbsoluteFill>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        {colors.map((c, i) => {
          const d = i * 0.6;
          const inn = prog(k, d, d + 7, "out");
          const out = prog(k, d + 8, d + 15, "in");
          const left = 1080 * (1 - inn) - 1180 * out; // masuk dari kanan, keluar ke kiri
          const x0 = Math.max(-100, left);
          const x1 = Math.min(1180, left + 1280);
          if (x1 <= x0) return null;
          return (
            <g key={i}>
              <path d={`M${x0 + 40} ${i * bandH - 2} H${x1} V${(i + 1) * bandH + 2} H${x0} Z`} fill={c} />
              <path d={`M${x0 + 40} ${i * bandH} L${x0} ${(i + 1) * bandH}`} stroke={C.line} strokeWidth={8} />
              <path d={`M${x0 + 140} ${i * bandH + bandH * 0.5} H${x0 + 420}`} stroke={C.white} strokeWidth={10} strokeLinecap="round" opacity={0.6} />
            </g>
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};
