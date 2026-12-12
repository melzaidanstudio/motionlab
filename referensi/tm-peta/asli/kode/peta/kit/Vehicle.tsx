import React from "react";
import { C } from "./tokens";
import { spriteScale, useMap } from "./camera";
import { P, pointAtLen } from "./geom";
import { routeLength, routeProgress } from "./Route";
import { mix } from "./color";
import { CupGlyph } from "./Icons";

const Wheel: React.FC<{ x: number; spin: number }> = ({ x, spin }) => (
  <g transform={`translate(${x} -15)`}>
    <circle r={15} fill={C.ink} />
    <circle r={8} fill="#D9D4E4" />
    <g transform={`rotate(${spin})`} stroke={C.ink} strokeWidth={2.5}>
      <line x1={-7} y1={0} x2={7} y2={0} />
      <line x1={0} y1={-7} x2={0} y2={7} />
    </g>
  </g>
);

/**
 * Motor antar (skuter) dengan pengendara, menghadap kanan di koordinat lokal, roda di y=0.
 * Satu lengan memegang setang, satu kaki di pijakan (tampak samping: sisi jauh tertutup badan).
 */
export const ScooterSprite: React.FC<{ frame: number; moving: boolean; color?: string }> = ({ frame, moving, color = C.brand }) => {
  const spin = moving ? frame * 38 : 0;
  const bob = moving ? Math.sin(frame * 1.3) * 1.4 : Math.sin(frame * 0.15) * 0.6;
  const lean = moving ? -4 : 0;
  return (
    <g>
      <ellipse cx={0} cy={0} rx={62} ry={9} fill={C.shadow} />
      {moving
        ? [0, 1, 2].map((i) => (
            <line
              key={i}
              x1={-80 - i * 6 - ((frame * 9 + i * 13) % 30)}
              x2={-58 - i * 6 - ((frame * 9 + i * 13) % 30)}
              y1={-30 - i * 16}
              y2={-30 - i * 16}
              stroke={C.ink3}
              strokeWidth={4}
              strokeLinecap="round"
              opacity={0.7}
            />
          ))
        : null}
      <Wheel x={-38} spin={spin} />
      <Wheel x={40} spin={spin} />
      <g transform={`translate(0 ${bob}) rotate(${lean} 0 -30)`}>
        {/* bodi skuter */}
        <path d="M-58 -24 Q-60 -48 -36 -50 L-6 -50 Q2 -50 4 -40 L8 -28 L30 -28 L36 -70 L44 -70 L40 -26 Q46 -18 56 -20 L56 -14 L-50 -14 Q-58 -14 -58 -24 Z" fill={color} />
        <path d="M-52 -26 L-10 -26" stroke={mix(color, C.white, 0.35)} strokeWidth={4} strokeLinecap="round" />
        {/* setang dan lampu */}
        <path d="M36 -72 L30 -82" stroke={C.ink} strokeWidth={5} strokeLinecap="round" />
        <circle cx={46} cy={-62} r={5} fill="#FFE59A" />
        {/* kotak antar */}
        <g transform="translate(-64 -96)">
          <rect width={42} height={42} rx={7} fill={C.cream} stroke={mix(C.cream, C.ink, 0.25)} strokeWidth={3} />
          <g transform="translate(21 22) scale(0.75)">
            <CupGlyph color={color} />
          </g>
        </g>
        {/* pengendara: kaki (paha -> lutut -> kaki di pijakan) */}
        <path d="M-16 -56 L8 -54 L12 -32" fill="none" stroke="#3B3F63" strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" />
        <path d="M8 -30 L20 -30" stroke={C.ink} strokeWidth={8} strokeLinecap="round" />
        {/* badan berjaket */}
        <path d="M-22 -54 Q-26 -84 -10 -96 L2 -98 Q10 -80 4 -56 Z" fill={C.route} />
        <path d="M-6 -96 L-2 -58" stroke={mix(C.route, C.white, 0.4)} strokeWidth={3} />
        {/* lengan ke setang: bahu -> siku -> tangan menggenggam */}
        <path d="M-4 -90 L14 -76 L30 -80" fill="none" stroke={C.route} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />
        <circle cx={31} cy={-80} r={5.5} fill="#C98B62" />
        {/* kepala + helm */}
        <circle cx={-2} cy={-112} r={14} fill="#C98B62" />
        <path d="M-17 -112 A16 16 0 0 1 15 -116 L15 -110 L-17 -108 Z" fill={color} />
        <path d="M2 -116 L16 -114" stroke={mix(color, C.ink, 0.3)} strokeWidth={3} strokeLinecap="round" />
        <circle cx={7} cy={-106} r={2} fill={C.ink} />
        <path d="M5 -100 Q9 -98 12 -101" stroke={C.ink} strokeWidth={2} fill="none" strokeLinecap="round" />
      </g>
    </g>
  );
};

/** Motor yang mengikuti rute (sinkron dengan <Route> yang memakai start/dur sama). */
export const Vehicle: React.FC<{ pts: P[]; start: number; dur: number; size?: number; hideBefore?: number }> = ({
  pts,
  start,
  dur,
  size = 1,
  hideBefore,
}) => {
  const { project, cam, frame } = useMap();
  if (hideBefore !== undefined && frame < hideBefore) return null;
  const p = routeProgress(frame, start, dur);
  const total = routeLength(pts);
  const here = pointAtLen(pts, total * p);
  const a = project(here.x, here.y);
  const b = project(here.x + here.dx * 30, here.y + here.dy * 30);
  const facing = b.x - a.x >= -0.5 ? 1 : -1;
  const s = spriteScale(cam, a.k) * size * 0.9;
  const moving = frame > start && frame < start + dur;
  return (
    <g transform={`translate(${a.x} ${a.y}) scale(${s * facing} ${s})`}>
      <ScooterSprite frame={frame} moving={moving} />
    </g>
  );
};
