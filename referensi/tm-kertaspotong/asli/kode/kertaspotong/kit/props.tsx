/** Properti: lambung perahu kayu dan caping. */
import React from "react";
import { C } from "./palette";

/** Lambung perahu, asal (0,0) di tengah bibir perahu. Tokoh duduk: gambar part="legs" -> Hull -> part="body". */
export const Hull: React.FC = () => (
  <g>
    <path d="M -210 -92 C -196 -62 -178 -50 -150 -46 L 150 -46 C 178 -50 196 -62 210 -92 C 202 -30 164 22 92 36 L -92 36 C -164 22 -202 -30 -210 -92 Z" fill={C.wood} />
    <path d="M -196 -62 C -170 -48 -140 -44 -100 -44 L 100 -44 C 140 -44 170 -48 196 -62 L 190 -48 C 160 -34 130 -32 100 -32 L -100 -32 C -130 -32 -160 -34 -190 -48 Z" fill={C.wood2} />
    <path d="M -170 -6 C -120 6 120 6 170 -6" stroke={C.woodDark} strokeWidth={4} fill="none" />
    <path d="M -150 14 C -100 24 100 24 150 14" stroke={C.woodDark} strokeWidth={3} fill="none" opacity={0.7} />
    <circle cx={180} cy={-60} r={7} fill="#F2E2C4" />
    <circle cx={180} cy={-60} r={3} fill={C.ink} />
  </g>
);

export const Caping: React.FC = () => (
  <g>
    <path d="M -48 -8 L 2 -46 L 52 -8 Q 2 -16 -48 -8 Z" fill={C.hat} />
    <path d="M -30 -20 L 2 -46 L 34 -20" stroke={C.hatDark} strokeWidth={3} fill="none" />
    <path d="M -48 -8 Q 2 -16 52 -8" stroke={C.hatDark} strokeWidth={3} fill="none" />
  </g>
);

/**
 * Layang-layang belah ketupat. Asal (0,0) = titik ikat tali (tengah). Tinggi ~150, lebar ~100.
 * tail = arah ekor (derajat, 90 = ke bawah), sway = goyang ekor (pakai f). Warna default merah-kuning (LAND).
 */
export const Kite: React.FC<{ f: number; tail?: number; sway?: number; color?: string; color2?: string; spar?: string }> = ({
  f,
  tail = 110,
  sway = 1,
  color = "#E25B44",
  color2 = "#F2C04E",
  spar = "#6B4A33",
}) => {
  const bows: React.ReactNode[] = [];
  const r = (tail * Math.PI) / 180;
  const u = { x: Math.cos(r), y: Math.sin(r) };
  const n = { x: -u.y, y: u.x };
  let prev = { x: 0, y: 80 };
  const pts: string[] = [`${prev.x},${prev.y}`];
  for (let i = 1; i <= 6; i++) {
    const d = i * 30;
    const w = Math.sin(f * 0.25 - i * 0.9) * 10 * sway * (i / 6 + 0.3);
    const p = { x: u.x * d + n.x * w, y: 80 + u.y * d + n.y * w };
    pts.push(`${p.x.toFixed(1)},${p.y.toFixed(1)}`);
    if (i % 2 === 0)
      bows.push(
        <path
          key={i}
          transform={`translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) rotate(${(tail + w * 2).toFixed(1)})`}
          d="M 0 0 L -6 -13 L 6 -13 Z M 0 0 L -6 13 L 6 13 Z"
          fill={i % 4 === 0 ? color2 : color}
        />,
      );
    prev = p;
  }
  return (
    <g>
      <path d={`M ${pts.join(" L ")}`} stroke={spar} strokeWidth={2.5} fill="none" />
      {bows}
      <path d="M 0 -72 L 50 -12 L 0 0 Z" fill={color} />
      <path d="M 0 -72 L -50 -12 L 0 0 Z" fill={color2} />
      <path d="M 0 0 L 50 -12 L 0 82 Z" fill={color2} />
      <path d="M 0 0 L -50 -12 L 0 82 Z" fill={color} />
      <path d="M 0 -72 L 0 82 M -50 -12 Q 0 -26 50 -12" stroke={spar} strokeWidth={3} fill="none" />
    </g>
  );
};
