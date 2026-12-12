import React from "react";
import { C, DISPLAY, vf } from "./tokens";

/** Satu anak tangga: tepi kiri x0, tepi kanan x1, permukaan y (koordinat dunia). */
export type Tread = { x0: number; x1: number; y: number };

/**
 * StairLine: garis tangga di dunia (tapak datar + tegak) yang tergambar sendiri.
 * progress 0..1 = panjang garis yang sudah tergambar (pathLength dinormalkan).
 * Kata-kata duduk di atas tapak; garis inilah yang mengubah kalimat menjadi tangga.
 */
export const StairLine: React.FC<{ treads: Tread[]; progress: number; color?: string; width?: number }> = ({ treads, progress, color = C.volt, width = 8 }) => {
  if (treads.length === 0 || progress <= 0.001) return null;
  let d = `M ${treads[0].x0} ${treads[0].y} L ${treads[0].x1} ${treads[0].y}`;
  for (let i = 1; i < treads.length; i++) {
    const a = treads[i - 1];
    const b = treads[i];
    // tegak dari ujung tapak sebelumnya naik ke tapak berikutnya, lalu tapak berikutnya
    d += ` L ${a.x1} ${b.y} L ${b.x1} ${b.y}`;
  }
  return (
    <svg style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }} width={1} height={1}>
      <path
        d={d}
        fill="none"
        stroke={color}
        strokeWidth={width}
        strokeLinecap="butt"
        strokeLinejoin="miter"
        pathLength={1}
        strokeDasharray={`${Math.max(0, progress)} 2`}
      />
    </svg>
  );
};

/**
 * StairWord: satu kata yang hurufnya naik seperti anak tangga. Tiap huruf duduk di tapaknya sendiri
 * (garis tipis di bawah huruf). shown = jumlah huruf yang sudah jatuh (boleh pecahan: huruf terakhir
 * sedang jatuh). rise = tinggi naik per huruf (px).
 */
export const StairWord: React.FC<{
  text: string;
  size: number;
  shown: number;
  rise: number;
  advance: number;
  color?: string;
  treadColor?: string;
  wght?: number;
  wdth?: number;
}> = ({ text, size, shown, rise, advance, color = C.paper, treadColor = C.volt, wght = 900, wdth = 80 }) => {
  const chars = [...text];
  return (
    <div style={{ position: "relative", width: advance * chars.length, height: size }}>
      {chars.map((ch, i) => {
        const k = Math.max(0, Math.min(1, shown - i));
        if (k <= 0) return null;
        // jatuh dari atas lalu memantul sedikit (setara Easing.out(back))
        const c1 = 1.7;
        const c3 = c1 + 1;
        const e = 1 + c3 * Math.pow(k - 1, 3) + c1 * Math.pow(k - 1, 2);
        const drop = (1 - e) * -260;
        const x = i * advance;
        const y = -i * rise;
        return (
          <React.Fragment key={i}>
            <div
              style={{
                position: "absolute",
                left: x - 6,
                top: size * 0.86 + y,
                width: advance * k + 6,
                height: 7,
                background: treadColor,
              }}
            />
            <div
              style={{
                position: "absolute",
                left: x,
                top: y + drop,
                width: advance,
                textAlign: "center",
                fontFamily: DISPLAY,
                fontSize: size,
                lineHeight: 0.8,
                fontVariationSettings: vf(wght, wdth),
                color,
                opacity: Math.min(1, k * 3),
              }}
            >
              {ch}
            </div>
          </React.Fragment>
        );
      })}
    </div>
  );
};
