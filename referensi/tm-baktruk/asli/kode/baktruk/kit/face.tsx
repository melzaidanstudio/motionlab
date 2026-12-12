import React from "react";
import { C, OUT } from "./palette";

/**
 * Bagian wajah tukang lukis: mata putih besar berpupil + titik kilau, alis tebal miring, mulut lebar.
 * Ukuran dasar untuk kepala selebar ±430. Untuk kepala lebih kecil pakai prop s atau bungkus dengan <g scale>.
 */

/** Mata. look = geser pupil [x,y] (-14..14). s = skala (>1.15 = melotot, pupil mengecil). closed = garis lengkung (kedip/ketawa). */
export const Eye: React.FC<{ x: number; y: number; s?: number; look?: [number, number]; closed?: boolean }> = ({ x, y, s = 1, look = [0, 0], closed = false }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {closed ? (
      <path d="M-38 6 Q0 -22 38 6" fill="none" stroke={C.ink} strokeWidth={12} strokeLinecap="round" />
    ) : (
      <>
        <ellipse rx={40} ry={44} fill="#fff" stroke={C.ink} strokeWidth={OUT} />
        <circle cx={look[0]} cy={6 + look[1]} r={s > 1.15 ? 13 : 19} fill={C.ink} />
        <circle cx={look[0] - 6} cy={-6 + look[1]} r={6} fill="#fff" />
      </>
    )}
  </g>
);

/**
 * Alis. side -1/1. brow: 1 = marah (ujung dalam turun), 0 = datar, -1 = sedih/memelas (ujung dalam naik).
 * Garis dari (side*inner, y) ke (side*outer, y).
 */
export const Brow: React.FC<{ side: number; brow: number; y?: number; inner?: number; outer?: number; w?: number }> = ({ side, brow, y = -105, inner = 38, outer = 122, w = 17 }) => (
  <path d={`M${side * inner} ${y + 7 + brow * 14} L${side * outer} ${y - 7 - brow * 14}`} stroke={C.ink} strokeWidth={w} strokeLinecap="round" />
);

/**
 * Mulut; (x,y) = tengah garis atas mulut. open 0..1 = membuka bicara/teriak (isi dari talk()).
 * smile 0..1 = senyum (>0.3 kelihatan gigi). tongue = melet (jijik/ngejek). Saat open > 0.05, smile diabaikan.
 */
export const Mouth: React.FC<{ x?: number; y?: number; s?: number; open: number; smile: number; tongue?: boolean; inside?: string }> = ({ x = 0, y = 92, s = 1, open, smile, tongue, inside = C.red2 }) => (
  <g transform={`translate(${x} ${y}) scale(${s}) translate(0 -92)`}>
    {open > 0.05 ? (
      <g>
        <path d={`M-64 92 Q0 102 64 92 Q56 ${130 + 70 * open} 0 ${140 + 72 * open} Q-56 ${130 + 70 * open} -64 92 Z`} fill={inside} stroke={C.ink} strokeWidth={OUT} strokeLinejoin="round" />
        <path d="M-44 99 L44 99 L36 114 L-36 114 Z" fill="#fff" />
        <ellipse cx={0} cy={124 + 64 * open} rx={30} ry={12 + 6 * open} fill={C.pink} />
      </g>
    ) : (
      <>
        <path d={`M-${70 + 20 * smile} 92 Q0 ${130 + 40 * smile} ${70 + 20 * smile} 92`} fill={smile > 0.3 ? inside : "none"} stroke={C.ink} strokeWidth={OUT} strokeLinecap="round" strokeLinejoin="round" />
        {smile > 0.3 ? <path d={`M-${40 + 10 * smile} 104 L${40 + 10 * smile} 104 L${30 + 8 * smile} 118 L-${30 + 8 * smile} 118 Z`} fill="#fff" /> : null}
        {tongue ? <path d="M-24 112 Q0 190 24 112 Z" fill={C.pink} stroke={C.ink} strokeWidth={6} /> : null}
      </>
    )}
  </g>
);

/** Kacamata hitam berkilau. lift 0 = di mata (y), 1 = didorong ke dahi (naik 112). */
export const Shades: React.FC<{ y?: number; lift: number }> = ({ y = -40, lift }) => (
  <g transform={`translate(0 ${y - 112 * lift}) rotate(${-6 * lift})`}>
    <path d="M-150 -6 L150 -6" stroke={C.ink} strokeWidth={14} />
    {[-1, 1].map((s) => (
      <g key={s} transform={`translate(${s * 82} 0)`}>
        <rect x={-62} y={-38} width={124} height={78} rx={30} fill="#141A2E" stroke={C.ink} strokeWidth={OUT} />
        <path d="M-42 -22 L-10 -22" stroke="#9FD8FF" strokeWidth={9} strokeLinecap="round" opacity={0.9} />
      </g>
    ))}
  </g>
);

/** Sapuan highlight terang ala tukang lukis (garis lengkung tebal warna terang di sisi kena cahaya). */
export const Highlight: React.FC<{ d: string; w?: number; color?: string }> = ({ d, w = 12, color = C.orangeHi }) => (
  <path d={d} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" />
);
