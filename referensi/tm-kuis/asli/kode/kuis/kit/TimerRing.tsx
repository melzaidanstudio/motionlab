/**
 * TimerRing: stopwatch bundar. Cincin tebal terkuras searah jarum jam, 30 garis tik di luar ikut padam satu per satu,
 * warna cincin hijau -> kuning -> merah, angka detik besar di tengah berdenyut tiap ganti detik, tombol di atas ikut ditekan.
 */
import React from "react";
import { Easing, interpolate } from "remotion";
import { C, FONT, LAYOUT } from "./tokens";

type Props = {
  frame: number;
  /** 0..1 waktu sudah berjalan. */
  progress: number;
  secondsLeft: number;
  /** 0..1 muncul (pop). */
  appear: number;
  /** 0..1 menghilang. */
  gone: number;
  /** frame sejak timer mulai (untuk denyut tiap detik). */
  sinceStart: number;
  cx?: number;
  cy?: number;
  r?: number;
};

const TICKS = 30;

const ringColor = (p: number) => (p < 0.5 ? C.ok : p < 0.8 ? C.warn : C.wrong);

export const TimerRing: React.FC<Props> = ({ frame, progress, secondsLeft, appear, gone, sinceStart, cx = LAYOUT.timer.cx, cy = LAYOUT.timer.cy, r = LAYOUT.timer.r }) => {
  const s = interpolate(appear, [0, 1], [0.2, 1], { easing: Easing.out(Easing.back(2)) }) * (1 - gone * 0.6);
  const beat = Math.max(0, sinceStart) % 30;
  const pulse = sinceStart >= 0 && progress < 1 ? interpolate(beat, [0, 4, 14], [1.18, 1.05, 1], { extrapolateRight: "clamp" }) : 1;
  const press = sinceStart >= 0 && progress < 1 ? interpolate(beat, [0, 3, 8], [8, 8, 0], { extrapolateRight: "clamp" }) : 0;
  const col = ringColor(progress);
  const circ = 2 * Math.PI * (r - 26);
  const shake = progress > 0.67 && progress < 1 ? Math.sin(frame * 2.1) * 3 : 0;
  const size = (r + 70) * 2;
  const o = r + 70;
  const ticksLit = Math.ceil((1 - progress) * TICKS - 1e-6);

  return (
    <div
      style={{
        position: "absolute",
        left: cx - o,
        top: cy - o,
        width: size,
        height: size,
        transform: `translateX(${shake}px) scale(${s})`,
        opacity: Math.min(1, appear * 3) * (1 - gone),
      }}
    >
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        {/* tombol stopwatch */}
        <g transform={`translate(0 ${press})`}>
          <rect x={o - 26} y={o - r - 46} width={52} height={30} rx={8} fill={C.badge} stroke={C.outline} strokeWidth={6} />
          <rect x={o - 12} y={o - r - 22} width={24} height={20} fill={C.badge} stroke={C.outline} strokeWidth={6} />
        </g>
        <rect x={o + r * 0.62} y={o - r * 0.92} width={34} height={22} rx={6} fill={C.badge} stroke={C.outline} strokeWidth={6} transform={`rotate(42 ${o + r * 0.7} ${o - r * 0.85})`} />
        {/* badan */}
        <circle cx={o} cy={o + 10} r={r + 4} fill={C.outline} />
        <circle cx={o} cy={o} r={r + 4} fill={C.card} stroke={C.outline} strokeWidth={7} />
        <circle cx={o} cy={o} r={r - 10} fill={C.tile} />
        {/* tik */}
        {Array.from({ length: TICKS }, (_, i) => {
          const a = (i / TICKS) * Math.PI * 2 - Math.PI / 2;
          const lit = i < ticksLit;
          const big = i % 5 === 0;
          const r0 = r + 14;
          const r1 = r + (big ? 40 : 30);
          return (
            <line
              key={i}
              x1={o + Math.cos(a) * r0}
              y1={o + Math.sin(a) * r0}
              x2={o + Math.cos(a) * r1}
              y2={o + Math.sin(a) * r1}
              stroke={lit ? (progress > 0.8 ? C.wrong : C.goldLight) : "#2C2E6E"}
              strokeWidth={big ? 9 : 6}
              strokeLinecap="round"
            />
          );
        })}
        {/* cincin terkuras */}
        <circle cx={o} cy={o} r={r - 26} fill="none" stroke="#14135A" strokeWidth={26} />
        <circle
          cx={o}
          cy={o}
          r={r - 26}
          fill="none"
          stroke={col}
          strokeWidth={26}
          strokeLinecap={progress < 0.98 ? "round" : "butt"}
          strokeDasharray={`${circ * (1 - progress)} ${circ}`}
          transform={`rotate(-90 ${o} ${o})`}
          opacity={progress >= 1 ? 0 : 1}
        />
        {/* ujung cincin bercahaya */}
        {progress < 1 &&
          (() => {
            const a = -Math.PI / 2 + (1 - progress) * Math.PI * 2;
            return <circle cx={o + Math.cos(a) * (r - 26)} cy={o + Math.sin(a) * (r - 26)} r={10} fill="#FFFFFF" opacity={0.85} />;
          })()}
        <text
          x={o}
          y={o + 34}
          textAnchor="middle"
          fontFamily={FONT.display}
          fontSize={110}
          fill="#FFFFFF"
          stroke={C.outline}
          strokeWidth={8}
          paintOrder="stroke"
          transform={`translate(${o} ${o}) scale(${pulse}) translate(${-o} ${-o})`}
        >
          {secondsLeft}
        </text>
      </svg>
    </div>
  );
};
