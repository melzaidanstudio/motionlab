/** Benda: teko enamel, gelas kopi, aliran kopi, uap. */
import React from "react";
import { Ink, Part, Wash, type Pt } from "./paint";
import { lerp } from "../../core/ease";

export const KETTLE_TIP: Pt = { x: 128, y: -14 };

/** Teko enamel biru. Titik (0,0) = tempat genggaman di gagang. */
export const Kettle: React.FC<{ at: Pt; tilt: number }> = ({ at, tilt }) => (
  <g transform={`translate(${at.x} ${at.y}) rotate(${tilt})`}>
    {/* gagang */}
    <Part k="wb" thin>
      <path d="M 26 -20 C -10 -30 -12 32 24 36 L 24 28 C -2 24 -2 -18 26 -12 Z" fill="#2F5878" />
    </Part>
    {/* cerat */}
    <Part k="wb">
      <path d="M 90 0 C 108 -2 118 -8 126 -18 L 133 -11 C 122 4 114 22 98 30 Z" fill="#4F86AE" />
    </Part>
    {/* badan */}
    <Part k="wb">
      <path d="M 20 30 C 14 0 30 -22 58 -24 C 86 -22 102 0 96 30 C 94 46 84 50 58 50 C 32 50 22 46 20 30 Z" fill="#4F86AE" />
    </Part>
    <Wash k="ws" o={0.85}>
      <path d="M 34 2 C 36 -10 44 -16 52 -18 C 44 -8 40 4 40 18 Z" fill="#FFFFFF" />
    </Wash>
    <Part k="wb" thin>
      <ellipse cx={58} cy={-24} rx={26} ry={7} fill="#E9EEF0" />
      <circle cx={58} cy={-34} r={6} fill="#2F5878" />
    </Part>
    <Ink w={1.4} o={0.8} d={["M 70 32 q 3 2 6 0", "M 46 40 q 2 2 4 0"]} />
    <Ink w={2.6} o={0.7} d="M 22 40 C 40 48 78 48 94 40" />
  </g>
);

/** Titik ujung cerat di koordinat dunia. */
export const tipWorld = (at: Pt, tilt: number): Pt => {
  const r = (tilt * Math.PI) / 180;
  return {
    x: at.x + KETTLE_TIP.x * Math.cos(r) - KETTLE_TIP.y * Math.sin(r),
    y: at.y + KETTLE_TIP.x * Math.sin(r) + KETTLE_TIP.y * Math.cos(r),
  };
};

/** Gelas belimbing di atas meja; level 0..1 isi kopi. bottom = titik tengah dasar gelas. */
export const Glass: React.FC<{ bottom: Pt; level: number }> = ({ bottom, level }) => {
  const { x, y } = bottom;
  const h = 70;
  const top = y - h;
  const lv = y - 4 - (h - 12) * level;
  return (
    <g>
      {level > 0.01 ? (
        <Wash k="wb">
          <path d={`M ${x - 17} ${y - 3} L ${x - 17 - 3 * ((y - lv) / h)} ${lv} L ${x + 17 + 3 * ((y - lv) / h)} ${lv} L ${x + 17} ${y - 3} Z`} fill="#4A2818" />
        </Wash>
      ) : null}
      {level > 0.01 ? (
        <Wash k="wb" o={0.9}>
          <ellipse cx={x} cy={lv} rx={18 + 3 * ((y - lv) / h)} ry={3.5} fill="#B9784A" />
        </Wash>
      ) : null}
      <Part k="wa" thin>
        <path d={`M ${x - 18} ${y} L ${x - 22} ${top} L ${x + 22} ${top} L ${x + 18} ${y} Z`} fill="#D6E6EA" opacity={0.45} />
      </Part>
      <Ink w={1.3} o={0.55} d={[`M ${x - 9} ${y - 2} L ${x - 11} ${top + 2}`, `M ${x + 9} ${y - 2} L ${x + 11} ${top + 2}`]} />
      <Wash k="ws" o={0.9}>
        <path d={`M ${x - 15} ${y - 10} L ${x - 18} ${top + 8}`} stroke="#FFFFFF" strokeWidth={4} strokeLinecap="round" />
      </Wash>
    </g>
  );
};

/** Aliran kopi dari ujung cerat ke mulut gelas. amount 0..1. */
export const Stream: React.FC<{ from: Pt; to: Pt; amount: number; frame: number }> = ({ from, to, amount, frame }) => {
  if (amount <= 0.02) return null;
  const end = { x: lerp(from.x, to.x, Math.min(1, amount * 1.6)), y: lerp(from.y, to.y, Math.min(1, amount * 1.6)) };
  const c = { x: from.x + (end.x - from.x) * 0.75, y: from.y - 4 };
  const wob = Math.sin(frame * 1.3) * 1.2;
  const d = `M ${from.x} ${from.y} Q ${c.x + wob} ${c.y} ${end.x} ${end.y}`;
  return (
    <g>
      <Wash k="wb">
        <path d={d} fill="none" stroke="#5A3220" strokeWidth={6.5 * amount + 1} strokeLinecap="round" />
      </Wash>
      <Ink w={1.4} o={0.7} d={d} />
      {amount > 0.6 ? (
        <Ink
          w={1.6}
          o={0.8}
          d={[`M ${to.x - 12} ${to.y + 2} q -4 -8 -9 -6`, `M ${to.x + 10} ${to.y + 1} q 5 -9 10 -5`]}
        />
      ) : null}
    </g>
  );
};

/** Uap: tiga ikal lembut yang naik dan memudar. */
export const Steam: React.FC<{ at: Pt; amount: number; frame: number }> = ({ at, amount, frame }) => {
  if (amount <= 0.02) return null;
  const curls = [-9, 4, 14].map((dx, i) => {
    const ph = frame * 0.09 + i * 2.1;
    const y0 = at.y - 6;
    const pts: string[] = [];
    for (let k = 0; k <= 10; k++) {
      const t = k / 10;
      const yy = y0 - t * 95 * amount;
      const xx = at.x + dx + Math.sin(ph + t * 5.5) * (6 + 16 * t);
      pts.push(`${k === 0 ? "M" : "L"} ${xx.toFixed(1)} ${yy.toFixed(1)}`);
    }
    return pts.join(" ");
  });
  return (
    <g>
      <defs>
        <linearGradient id="steamfade" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#FFFFFF" stopOpacity="0.95" />
          <stop offset="1" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
      </defs>
      <Wash k="ws" o={0.9 * amount}>
        {curls.map((d, i) => (
          <path key={i} d={d} fill="none" stroke="url(#steamfade)" strokeWidth={9 - i * 1.5} strokeLinecap="round" />
        ))}
      </Wash>
      <Ink
        w={1.1}
        o={0.35 * amount}
        d={curls.slice(0, 2)}
        dash="18 10 6 30"
      />
    </g>
  );
};
