import React from "react";
import { EASE_MOVE, clamp01 } from "./motion";
import { Easing } from "remotion";

/**
 * MaskLine: satu baris teks yang naik dari bawah garis potong, lalu keluar ke atas.
 * inT dan outT 0..1 (hitung dengan ramp di cerita).
 */
export const MaskLine: React.FC<{ inT: number; outT?: number; height: number; children: React.ReactNode; style?: React.CSSProperties }> = ({
  inT,
  outT = 0,
  height,
  children,
  style,
}) => {
  const a = Easing.out(Easing.cubic)(clamp01(inT));
  const b = Easing.in(Easing.cubic)(clamp01(outT));
  const y = (1 - a) * 105 - b * 105;
  return (
    <div style={{ height, overflow: "hidden", position: "relative", ...style }}>
      <div style={{ transform: `translateY(${y}%)`, whiteSpace: "nowrap", lineHeight: `${height}px` }}>{children}</div>
    </div>
  );
};

/**
 * GridWipe: transisi khas gaya ini. Panel muncul lewat N jalur vertikal yang mengikuti grid,
 * tiap jalur terbuka dari atas ke bawah bergiliran; keluar dengan jalur menutup ke bawah.
 */
export const GridWipe: React.FC<{
  inT: number;
  outT?: number;
  width: number;
  height: number;
  strips?: number;
  children: React.ReactNode;
}> = ({ inT, outT = 0, width, height, strips = 6, children }) => {
  if (inT <= 0 || outT >= 1) return null;
  if (inT >= 1 && outT <= 0) return <div style={{ position: "absolute", inset: 0 }}>{children}</div>;
  const sw = width / strips;
  const stagger = 0.45;
  const span = 1 - stagger;
  let d = "";
  for (let i = 0; i < strips; i++) {
    const k = (i / (strips - 1)) * stagger;
    const pi = EASE_MOVE(clamp01((inT - k) / span));
    const po = EASE_MOVE(clamp01((outT - k) / span));
    const top = po * height;
    const bottom = pi * height;
    if (bottom - top <= 0.5) continue;
    const x0 = i * sw - 0.5;
    const x1 = (i + 1) * sw + 0.5;
    d += `M${x0} ${top} L${x1} ${top} L${x1} ${bottom} L${x0} ${bottom} Z `;
  }
  if (!d) return null;
  return <div style={{ position: "absolute", inset: 0, clipPath: `path('${d}')` }}>{children}</div>;
};
