import React from "react";
import { C, STROKE } from "./tokens";

/**
 * Ilustrasi pakaian bersih bergaris luar tinta. Semua viewBox 400x500, pivot gantungan di (200, 14).
 * Warna kain lewat props supaya satu bentuk bisa jadi banyak varian produk.
 * Untuk produk baru: salin salah satu fungsi, ganti path badan, tambah detail (kancing, saku, motif).
 */

const Hook: React.FC = () => (
  <path d="M200 84 L200 40 Q200 14 224 14 Q246 14 246 34" fill="none" stroke="#B9B3BE" strokeWidth={9} strokeLinecap="round" />
);

const Hanger: React.FC = () => (
  <g>
    <Hook />
    <path d="M200 44 L70 96 Q60 102 72 104 L328 104 Q340 102 330 96 Z" fill="#C98A52" stroke={C.ink} strokeWidth={STROKE - 1} strokeLinejoin="round" />
  </g>
);

export const Shirt: React.FC<{ cloth?: string; stripe?: string; size?: number; sway?: number }> = ({
  cloth = C.paper,
  stripe = C.pop,
  size = 400,
  sway = 0,
}) => {
  const body = "M170 78 L70 108 L18 200 L66 228 L96 192 L96 462 Q200 484 304 462 L304 192 L334 228 L382 200 L330 108 L230 78 Q200 100 170 78 Z";
  return (
    <svg width={size} height={size * 1.25} viewBox="0 0 400 500" style={{ overflow: "visible" }}>
      <defs>
        <clipPath id="shirt-body">
          <path d={body} />
        </clipPath>
      </defs>
      <g transform={`rotate(${sway} 200 14)`}>
        <Hanger />
        <path d={body} fill={cloth} />
        <g clipPath="url(#shirt-body)">
          {Array.from({ length: 19 }).map((_, i) => (
            <rect key={i} x={i * 22 - 4} y={60} width={7} height={440} fill={stripe} opacity={0.85} />
          ))}
          {/* bayangan lipatan bawah ketiak */}
          <path d="M96 192 Q130 300 112 462 L96 462 Z" fill={C.ink} opacity={0.1} />
          <path d="M304 192 Q276 300 292 462 L304 462 Z" fill={C.ink} opacity={0.1} />
        </g>
        <path d={body} fill="none" stroke={C.ink} strokeWidth={STROKE} strokeLinejoin="round" />
        {/* ujung lengan dilipat */}
        <path d="M24 188 L72 214" stroke={C.ink} strokeWidth={STROKE - 2} strokeLinecap="round" />
        <path d="M376 188 L328 214" stroke={C.ink} strokeWidth={STROKE - 2} strokeLinecap="round" />
        {/* plaket dan kancing */}
        <rect x={190} y={112} width={20} height={360} fill={cloth} stroke={C.ink} strokeWidth={STROKE - 2} />
        {[150, 210, 270, 330, 390].map((y) => (
          <circle key={y} cx={200} cy={y} r={7} fill={C.paper} stroke={C.ink} strokeWidth={3} />
        ))}
        {/* saku dada */}
        <path d="M118 208 L170 208 L170 256 Q144 266 118 256 Z" fill={cloth} stroke={C.ink} strokeWidth={STROKE - 2} strokeLinejoin="round" />
        {Array.from({ length: 3 }).map((_, i) => (
          <rect key={i} x={124 + i * 16} y={210} width={6} height={50} fill={stripe} opacity={0.85} />
        ))}
        {/* kerah */}
        <path d="M168 74 L200 114 L170 138 L148 88 Z" fill={C.paper} stroke={C.ink} strokeWidth={STROKE - 1} strokeLinejoin="round" />
        <path d="M232 74 L200 114 L230 138 L252 88 Z" fill={C.paper} stroke={C.ink} strokeWidth={STROKE - 1} strokeLinejoin="round" />
      </g>
    </svg>
  );
};

const FLOWERS: [number, number, number][] = [
  [150, 110, 1], [250, 150, 0.9], [175, 190, 0.8], [95, 300, 1], [205, 290, 1.1], [300, 320, 0.9], [150, 380, 0.9],
  [250, 400, 1.1], [80, 440, 0.9], [330, 450, 1], [200, 460, 0.8], [120, 160, 0.7], [280, 220, 0.8],
];

const Flower: React.FC<{ x: number; y: number; s: number; petal: string }> = ({ x, y, s, petal }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {[0, 72, 144, 216, 288].map((a) => (
      <ellipse key={a} cx={0} cy={-11} rx={8} ry={11} fill={petal} transform={`rotate(${a})`} />
    ))}
    <circle r={6} fill={C.acid} stroke={C.ink} strokeWidth={2} />
  </g>
);

export const Dress: React.FC<{ cloth?: string; petal?: string; size?: number; sway?: number; skirtSwing?: number }> = ({
  cloth = C.sun,
  petal = C.paper,
  size = 400,
  sway = 0,
  skirtSwing = 0,
}) => {
  const k = skirtSwing; // -1..1: rok ikut berayun sedikit
  const bodice = "M140 64 L162 64 L200 128 L238 64 L260 64 L272 140 Q262 200 268 236 L132 236 Q138 200 128 140 Z";
  const skirt = `M132 246 L268 246 Q${306 + k * 14} 360 ${354 + k * 26} 478 Q${200 + k * 20} 506 ${46 + k * 26} 478 Q${94 + k * 14} 360 132 246 Z`;
  return (
    <svg width={size} height={size * 1.25} viewBox="0 0 400 500" style={{ overflow: "visible" }}>
      <defs>
        <clipPath id="dress-all">
          <path d={bodice} />
          <path d={skirt} />
        </clipPath>
      </defs>
      <g transform={`rotate(${sway} 200 14)`}>
        <Hanger />
        <path d={skirt} fill={cloth} />
        <path d={bodice} fill={cloth} />
        <g clipPath="url(#dress-all)">
          {FLOWERS.map(([x, y, s], i) => (
            <Flower key={i} x={x + (y > 250 ? k * (y - 250) * 0.08 : 0)} y={y} s={s} petal={petal} />
          ))}
          <path d={`M200 250 Q${190 + k * 10} 380 ${160 + k * 24} 500 L${120 + k * 24} 500 Z`} fill={C.ink} opacity={0.1} />
          <path d={`M240 250 Q${280 + k * 10} 380 ${300 + k * 26} 500 L${330 + k * 26} 500 Z`} fill={C.ink} opacity={0.12} />
        </g>
        <path d={skirt} fill="none" stroke={C.ink} strokeWidth={STROKE} strokeLinejoin="round" />
        {/* lipit rok */}
        <path d={`M170 250 Q${150 + k * 10} 380 ${120 + k * 22} 488`} fill="none" stroke={C.ink} strokeWidth={3} opacity={0.55} />
        <path d={`M232 250 Q${250 + k * 10} 380 ${280 + k * 22} 490`} fill="none" stroke={C.ink} strokeWidth={3} opacity={0.55} />
        <path d={bodice} fill="none" stroke={C.ink} strokeWidth={STROKE} strokeLinejoin="round" />
        {/* lengan kerut */}
        <path d="M140 64 Q96 78 88 132 Q116 136 130 122 Z" fill={cloth} stroke={C.ink} strokeWidth={STROKE - 1} strokeLinejoin="round" />
        <path d="M260 64 Q304 78 312 132 Q284 136 270 122 Z" fill={cloth} stroke={C.ink} strokeWidth={STROKE - 1} strokeLinejoin="round" />
        {/* sabuk dan pita */}
        <rect x={128} y={232} width={144} height={18} fill={C.ink} />
        <path d="M262 240 Q300 214 298 250 Q296 268 262 244 Z" fill={C.ink} />
        <path d={`M266 246 Q${280 + k * 8} 290 ${270 + k * 14} 330`} fill="none" stroke={C.ink} strokeWidth={7} strokeLinecap="round" />
        <path d={`M266 246 Q${300 + k * 8} 280 ${304 + k * 14} 318`} fill="none" stroke={C.ink} strokeWidth={7} strokeLinecap="round" />
      </g>
    </svg>
  );
};

/** Satu sepatu tampak samping, koordinat lokal 300x170. */
const Shoe: React.FC<{ canvas: string; sole: string; accent: string; id: string }> = ({ canvas, sole, accent, id }) => {
  const upper = "M14 132 Q8 74 62 64 L118 42 Q138 32 158 46 L204 84 Q262 92 288 116 Q298 128 290 132 Z";
  return (
    <g>
      <defs>
        <clipPath id={`up-${id}`}>
          <path d={upper} />
        </clipPath>
      </defs>
      {/* lidah sepatu */}
      <path d="M128 46 Q132 18 160 14 Q176 14 172 30 L168 60 Z" fill={canvas} stroke={C.ink} strokeWidth={STROKE - 1} strokeLinejoin="round" />
      <path d={upper} fill={canvas} />
      <g clipPath={`url(#up-${id})`}>
        <path d="M14 132 Q8 74 62 64 L70 132 Z" fill={accent} />
        <path d="M120 100 Q170 110 200 132 L120 132 Z" fill={C.ink} opacity={0.06} />
      </g>
      <path d={upper} fill="none" stroke={C.ink} strokeWidth={STROKE} strokeLinejoin="round" />
      {/* tutup ujung karet */}
      <path d="M226 88 Q284 98 296 130 L232 132 Q222 110 226 88 Z" fill={C.paper} stroke={C.ink} strokeWidth={STROKE - 2} strokeLinejoin="round" />
      {/* jahitan */}
      <path d="M70 70 Q84 104 72 130" fill="none" stroke={C.ink} strokeWidth={3} strokeDasharray="6 6" />
      {/* lubang tali dan tali silang */}
      {[0, 1, 2, 3].map((i) => {
        const x = 132 + i * 20;
        const y = 54 + i * 9;
        return (
          <g key={i}>
            <circle cx={x} cy={y} r={5} fill={C.paper} stroke={C.ink} strokeWidth={3} />
            {i < 3 && <path d={`M${x} ${y} L${x + 20} ${y + 9 - 12}`} stroke={C.ink} strokeWidth={4} strokeLinecap="round" />}
          </g>
        );
      })}
      <path d="M134 50 Q120 30 106 40 Q100 50 122 52" fill="none" stroke={C.ink} strokeWidth={4} strokeLinecap="round" />
      {/* sol */}
      <path d="M8 130 L292 130 Q304 132 300 150 Q296 168 280 168 L22 168 Q4 168 6 150 Q6 132 8 130 Z" fill={sole} stroke={C.ink} strokeWidth={STROKE} strokeLinejoin="round" />
      <path d="M12 148 L296 148" stroke={C.ink} strokeWidth={3} opacity={0.6} />
    </g>
  );
};

export const Sneakers: React.FC<{ canvas?: string; sole?: string; accent?: string; size?: number; hop?: number }> = ({
  canvas = "#FFFFFF",
  sole = "#E7B36F",
  accent = C.pop,
  size = 400,
  hop = 0,
}) => (
  <svg width={size} height={size * 1.25} viewBox="0 0 400 500" style={{ overflow: "visible" }}>
    <ellipse cx={200} cy={444} rx={170 - hop * 0.6} ry={18} fill={C.ink} opacity={0.16} />
    <g transform={`translate(${86} ${232 - hop * 0.7}) rotate(${-4 - hop * 0.05} 150 168)`}>
      <Shoe canvas="#EDE6F5" sole={sole} accent={accent} id="b" />
    </g>
    <g transform={`translate(${30} ${276 - hop}) rotate(${hop * 0.08} 150 168)`}>
      <Shoe canvas={canvas} sole={sole} accent={accent} id="f" />
    </g>
  </svg>
);
