import React from "react";
import { random } from "remotion";
import { C, DISPLAY, MONO } from "./tokens";
import { clamp01, lerp } from "./motion";

/** Satu koin dilihat dari atas-samping (rebah). */
const FlatCoin: React.FC<{ x: number; y: number; tilt?: number }> = ({ x, y, tilt = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${tilt})`}>
    <ellipse cx={0} cy={7} rx={52} ry={15} fill={C.ink} />
    <rect x={-52} y={-6} width={104} height={13} fill={C.accent} />
    <ellipse cx={0} cy={7} rx={52} ry={15} fill="none" stroke={C.ink} strokeWidth={4} />
    <ellipse cx={0} cy={-6} rx={52} ry={15} fill={C.accent} stroke={C.ink} strokeWidth={4} />
    <ellipse cx={0} cy={-6} rx={32} ry={8} fill="none" stroke={C.ink} strokeWidth={3} opacity={0.5} />
  </g>
);

/** Koin dilihat dari depan, dengan nilai. squash 1 = bulat, 0.3 = hampir rebah. */
const FaceCoin: React.FC<{ x: number; y: number; squash: number; spin: number }> = ({ x, y, squash, spin }) => (
  <g transform={`translate(${x} ${y}) rotate(${spin}) scale(1 ${squash})`}>
    <circle r={56} fill={C.accent} stroke={C.ink} strokeWidth={5} />
    <circle r={42} fill="none" stroke={C.ink} strokeWidth={3} opacity={0.55} />
    <text y={13} textAnchor="middle" fontFamily={DISPLAY} fontWeight={800} fontSize={36} fill={C.ink}>
      10rb
    </text>
  </g>
);

/** Posisi tumpukan koin ke-i di dasar toples (koordinat lokal toples). */
const slot = (i: number) => {
  const row = Math.floor(i / 3);
  const col = i % 3;
  const xs = [0, -70, 70];
  const shift = row % 2 === 0 ? 0 : 18;
  return {
    x: xs[col] + shift + (random(`cj-x-${i}`) - 0.5) * 10,
    y: 382 - row * 24 - (col === 0 ? 4 : 0),
    tilt: (random(`cj-t-${i}`) - 0.5) * 8,
  };
};

const FALL = 18;

/**
 * CoinJar: toples kaca yang terisi koin. `drops` = frame saat tiap koin mulai jatuh
 * (koin jatuh dari atas, berputar, rebah saat masuk mulut toples, lalu menumpuk).
 * `base` = jumlah koin yang sudah ada sejak awal. Label toples menghitung koin.
 * Koordinat lokal: lebar 360, tinggi 420, (0,0) di tengah mulut toples.
 */
export const CoinJar: React.FC<{ frame: number; drops: number[]; base?: number; scale?: number; label?: string }> = ({
  frame,
  drops,
  base = 0,
  scale = 1,
  label = "KOIN",
}) => {
  const landed = base + drops.filter((d) => frame >= d + FALL).length;
  const falling = drops
    .map((d, k) => ({ d, k: base + k }))
    .filter(({ d }) => frame >= d - 10 && frame < d + FALL);
  const lastLand = Math.max(-999, ...drops.filter((d) => frame >= d + FALL).map((d) => d + FALL));
  const since = frame - lastLand;
  const thump = since >= 0 && since < 8 ? Math.sin((since / 8) * Math.PI) : 0;

  const body = "M-112 40 C-112 70 -170 80 -170 140 L-170 372 Q-170 420 -122 420 L122 420 Q170 420 170 372 L170 140 C170 80 112 70 112 40 Z";

  return (
    <svg width={400 * scale} height={670 * scale} viewBox="-200 -240 400 670" style={{ overflow: "visible" }}>
      <g transform={`translate(0 ${thump * 3}) scale(${1 + thump * 0.012} ${1 - thump * 0.012})`}>
        <path d={body} fill={C.paperDeep} opacity={0.7} />
        {Array.from({ length: landed }, (_, i) => {
          const s = slot(i);
          const age = frame - (drops[i - base] ?? -999) - FALL;
          const bounce = i >= base && age >= 0 && age < 8 ? -Math.sin((age / 8) * Math.PI) * 10 : 0;
          return <FlatCoin key={i} x={s.x} y={s.y + bounce} tilt={s.tilt} />;
        })}
        {/* label toples */}
        <rect x={-118} y={190} width={236} height={92} fill={C.paper} stroke={C.ink} strokeWidth={4} />
        <text x={0} y={228} textAnchor="middle" fontFamily={MONO} fontWeight={700} fontSize={24} letterSpacing={3} fill={C.ink2}>
          {label}
        </text>
        <text x={0} y={268} textAnchor="middle" fontFamily={DISPLAY} fontWeight={800} fontSize={40} fill={C.ink}>
          {`${landed} × 10rb`}
        </text>
        <path d={body} fill="none" stroke={C.ink} strokeWidth={7} strokeLinejoin="round" />
        <path d="M-140 150 L-140 330" stroke={C.paper} strokeWidth={12} strokeLinecap="round" opacity={0.9} />
        <rect x={-126} y={18} width={252} height={26} rx={6} fill={C.ink} />
      </g>
      {falling.map(({ d, k }) => {
        const s = slot(k);
        const p = clamp01((frame - d) / FALL);
        const g = p * p; // jatuh makin cepat
        const x = lerp(s.x * 0.2, s.x, p);
        const y = lerp(-215, s.y, g);
        const squash = lerp(1, 0.3, clamp01((p - 0.45) / 0.35));
        const spin = (1 - p) * 40 * (k % 2 === 0 ? 1 : -1);
        const pre = clamp01((frame - (d - 10)) / 10);
        return (
          <g key={d} opacity={pre}>
            {/* garis gerak */}
            <line x1={x} y1={y - 80} x2={x} y2={y - 150 - 60 * p} stroke={C.ink} strokeWidth={4} opacity={0.25 * p} strokeLinecap="round" />
            <FaceCoin x={x} y={y} squash={squash} spin={spin} />
          </g>
        );
      })}
      {thump > 0 ? (
        <g opacity={thump} stroke={C.ink} strokeWidth={5} strokeLinecap="round">
          <line x1={-200} y1={330} x2={-232} y2={312} />
          <line x1={-200} y1={360} x2={-240} y2={360} />
          <line x1={200} y1={330} x2={232} y2={312} />
          <line x1={200} y1={360} x2={240} y2={360} />
        </g>
      ) : null}
    </svg>
  );
};
