import React from "react";
import { C, DISPLAY, LIGHT, vf } from "./tokens";

/**
 * StepCounter: penghitung kecil di layar (bukan di dunia), tidak ikut kamera.
 * value boleh pecahan: digit menggulung naik seperti odometer.
 * label = kata pelan di depannya ("langkah ke-"). Dipakai sebagai rehook: tiap hentakan, angka naik.
 */
export const StepCounter: React.FC<{ value: number; label: string; x: number; y: number; opacity?: number; digits?: number }> = ({
  value,
  label,
  x,
  y,
  opacity = 1,
  digits = 3,
}) => {
  const size = 76;
  const cells: React.ReactNode[] = [];
  for (let d = digits - 1; d >= 0; d--) {
    const place = Math.pow(10, d);
    // posisi gulung digit ini: bagian bulat + pecahan hanya saat digit di bawahnya lewat 9
    const raw = value / place;
    const lower = (value % place) / place;
    const base = Math.floor(raw);
    const frac = d === 0 ? raw - base : lower > (place - 1) / place ? (lower - (place - 1) / place) * place : 0;
    const pos = base + frac;
    const lead = value < place && d > 0;
    cells.push(
      <div key={d} style={{ height: size * 0.82, overflow: "hidden", width: size * 0.5, position: "relative" }}>
        <div style={{ transform: `translateY(${-(pos % 10) * size * 0.82}px)` }}>
          {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map((n, i) => (
            <div key={i} style={{ height: size * 0.82, lineHeight: `${size * 0.82}px`, textAlign: "center", color: lead ? C.ghost : C.volt }}>
              {n}
            </div>
          ))}
        </div>
      </div>,
    );
  }
  return (
    <div style={{ position: "absolute", left: x, top: y, display: "flex", alignItems: "center", gap: 18, opacity }}>
      <div style={{ width: 56, height: 7, background: C.volt }} />
      <div style={{ fontFamily: LIGHT, fontStyle: "italic", fontWeight: 300, fontSize: 58, color: C.paper }}>{label}</div>
      <div style={{ display: "flex", fontFamily: DISPLAY, fontSize: size, fontVariationSettings: vf(800, 75) }}>{cells}</div>
    </div>
  );
};
