/**
 * Properti siluet: derek pelabuhan, perahu, penggaris (bukti skala), tiang ukur air.
 * Siluet = isi gelap + garis tepi cahaya tipis. Ukuran lewat s (skala) supaya tetap tajam.
 */
import React from "react";
import { SANS } from "./palette";

/** Derek kontainer berdiri di garis y (cakrawala). */
export const Crane: React.FC<{ x: number; y?: number; s: number; f: number; seed: number }> = ({ x, y = 1150, s, f, seed }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} fill="#2B1638">
    <rect x={-40} y={-150} width={8} height={150} />
    <rect x={32} y={-150} width={8} height={150} />
    <rect x={-44} y={-160} width={88} height={14} />
    <polygon points="-36,-60 -32,-60 34,-146 30,-146" />
    <polygon points="36,-60 32,-60 -34,-146 -30,-146" />
    <rect x={-120} y={-176} width={260} height={10} />
    <polygon points="-6,-176 6,-176 0,-226" />
    <line x1={0} y1={-224} x2={-118} y2={-176} stroke="#2B1638" strokeWidth={2} />
    <line x1={0} y1={-224} x2={138} y2={-176} stroke="#2B1638" strokeWidth={2} />
    <rect x={40 + 30 * Math.sin(f * 0.01 + seed)} y={-166} width={18} height={12} />
    <circle cx={0} cy={-228} r={4} fill="#FF6A6A" opacity={0.5 + 0.5 * Math.sin(f * 0.15 + seed)} />
  </g>
);

/** Perahu bergoyang di (x, y). */
export const Boat: React.FC<{ x: number; y: number; s: number; f: number; seed: number }> = ({ x, y, s, f, seed }) => {
  const bob = Math.sin(f * 0.07 + seed) * 4;
  const tilt = Math.sin(f * 0.05 + seed * 2) * 2;
  return (
    <g transform={`translate(${x} ${y + bob}) rotate(${tilt}) scale(${s})`}>
      <polygon points="-90,0 90,0 70,26 -76,26" fill="#1E0F28" />
      <rect x={-90} y={-3} width={180} height={4} fill="#FFC9B8" opacity={0.5} />
      <rect x={-30} y={-34} width={52} height={32} fill="#2A1636" />
      <rect x={-22} y={-26} width={12} height={10} fill="#FFE1B0" opacity={0.85} />
      <rect x={-4} y={-26} width={12} height={10} fill="#FFE1B0" opacity={0.6} />
      <rect x={30} y={-96} width={4} height={96} fill="#2A1636" />
      <line x1={32} y1={-94} x2={-86} y2={-2} stroke="#2A1636" strokeWidth={2} />
      <circle cx={32} cy={-98} r={4} fill="#FFF3D6" />
      <ellipse cx={0} cy={30} rx={110} ry={6} fill="#FFD7E6" opacity={0.25} filter="url(#b2)" />
    </g>
  );
};

/**
 * Penggaris sentimeter (bukti angka). x0 = posisi angka 0, cm = px per cm, y = tepi atas.
 * mark = panjang garis emas yang disorot (cm), sweep 0..1 = animasi garis berjalan.
 */
export const Ruler: React.FC<{ y: number; x0?: number; cm?: number; mark: number; sweep: number; labels?: number }> = ({ y: ry, x0: R0 = 110, cm: CM = 230, mark, sweep, labels = 5 }) => (
  <g>
    <rect x={40} y={ry} width={1040} height={170} rx={10} fill="url(#rulerG)" />
    <rect x={40} y={ry + 160} width={1040} height={14} rx={6} fill="#8E6A86" opacity={0.6} />
    {Array.from({ length: labels * 10 - 6 }, (_, i) => {
      const x = R0 + i * (CM / 10);
      if (x > 1070) return null;
      const big = i % 10 === 0;
      const mid = i % 5 === 0;
      return <rect key={i} x={x - 1.5} y={ry} width={big ? 4 : 3} height={big ? 70 : mid ? 48 : 30} fill="#3A2048" />;
    })}
    {Array.from({ length: labels }, (_, n) => (
      <text key={n} x={R0 + n * CM} y={ry + 122} textAnchor="middle" fontFamily={SANS} fontWeight={700} fontSize={44} fill="#3A2048">
        {n}
      </text>
    ))}
    <rect x={R0} y={ry - 26} width={mark * CM * sweep} height={18} rx={9} fill="#F8D98E" />
    <rect x={R0} y={ry - 26} width={mark * CM * sweep} height={18} rx={9} fill="#FFE9A8" opacity={0.6} filter="url(#b6)" />
    <rect x={R0 + mark * CM * sweep - 3} y={ry - 50} width={6} height={60} fill="#F8D98E" opacity={sweep > 0.02 ? 1 : 0} />
    <rect x={R0 - 3} y={ry - 50} width={6} height={60} fill="#F8D98E" opacity={sweep > 0.02 ? 1 : 0} />
  </g>
);

/** Gradien penggaris (pasang di <defs> lokal poster yang memakai Ruler). */
export const RulerDefs: React.FC = () => (
  <linearGradient id="rulerG" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stopColor="#FFF4E2" />
    <stop offset="1" stopColor="#E6CDB8" />
  </linearGradient>
);
