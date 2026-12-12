import React from "react";
import { C } from "./palette";
import { Bone, RigRoot, Shaded, Stroke } from "./rig";
import { capsule, ellipse, rrect } from "./shapes";

/**
 * Motor matik tampak samping, warna rata + satu bayangan. Ruang lokal: (0,0) = tanah di tengah,
 * menghadap +x. `dive` = badan mengangguk ke depan saat mengerem (derajat, berputar di poros roda belakang).
 * Roda berputar menurut jarak tempuh: wheelRot = jarak / jari-jari (radian) -> derajat.
 */
export type BikeProps = {
  x: number;
  y: number;
  scale?: number;
  facing?: 1 | -1;
  wheelRot?: number; // derajat
  dive?: number;
  bounce?: number; // getar mesin / jalan (satuan lokal)
  layer?: "all" | "wheels" | "body";
};

export const WHEEL_R = 44;
const REAR: readonly [number, number] = [-118, -WHEEL_R];
const FRONT: readonly [number, number] = [122, -WHEEL_R];

/** Titik tumpu untuk tokoh (ruang lokal motor). */
export const BIKE_ANCHOR = {
  riderHip: [-14, -172],
  riderFootN: [30, -86],
  riderFootF: [22, -88],
  gripN: [70, -226],
  gripF: [62, -230],
  passengerHip: [-96, -176],
  passengerFoot: [-62, -84],
  rail: [-150, -160],
  hookHelmet: [44, -150],
} as const;

const rot = (x: number, y: number, deg: number, cx: number, cy: number): [number, number] => {
  const a = (deg * Math.PI) / 180;
  const dx = x - cx, dy = y - cy;
  return [cx + dx * Math.cos(a) - dy * Math.sin(a), cy + dx * Math.sin(a) + dy * Math.cos(a)];
};

/** Titik lokal motor -> dunia (ikut dive, bounce, skala, arah). */
export const bikePoint = (b: BikeProps, local: readonly [number, number]): [number, number] => {
  const s = b.scale ?? 1;
  const f = b.facing ?? 1;
  const [lx, ly] = rot(local[0], local[1] - (b.bounce ?? 0), b.dive ?? 0, REAR[0], REAR[1]);
  return [b.x + f * s * lx, b.y + s * ly];
};

const Wheel: React.FC<{ cx: number; cy: number; r: number; spin: number }> = ({ cx, cy, r, spin }) => (
  <g transform={`translate(${cx} ${cy})`}>
    <circle r={r} fill={C.tyre} stroke={C.line} strokeWidth={5} />
    <circle r={r * 0.64} fill={C.rimSteel} stroke={C.line} strokeWidth={4} />
    <g transform={`rotate(${spin})`}>
      {[0, 72, 144, 216, 288].map((a) => (
        <path key={a} d={`M0 0 L0 ${-r * 0.6}`} transform={`rotate(${a})`} stroke={C.line} strokeWidth={5} strokeLinecap="round" />
      ))}
      <circle cx={0} cy={-r * 0.82} r={3.5} fill={C.rimSteel} />
    </g>
    <circle r={9} fill={C.chrome} stroke={C.line} strokeWidth={4} />
    <path d={`M${-r * 0.5} ${-r * 0.82} A${r} ${r} 0 0 1 ${r * 0.5} ${-r * 0.82}`} fill="none" stroke="#4A4458" strokeWidth={4} strokeLinecap="round" />
  </g>
);

export const Motorbike: React.FC<BikeProps> = (b) => {
  const s = b.scale ?? 1;
  const f = b.facing ?? 1;
  const layer = b.layer ?? "all";
  const spin = b.wheelRot ?? 0;
  const bounce = b.bounce ?? 0;
  const wheels = (
    <g>
      <Wheel cx={REAR[0]} cy={REAR[1]} r={WHEEL_R} spin={spin} />
      <Wheel cx={FRONT[0]} cy={FRONT[1]} r={WHEEL_R} spin={spin} />
    </g>
  );
  const body = (
    <g transform={`rotate(${b.dive ?? 0} ${REAR[0]} ${REAR[1]}) translate(0 ${-bounce})`}>
      {/* garpu depan */}
      <path d={`M92 -196 L${FRONT[0]} ${FRONT[1]}`} stroke={C.line} strokeWidth={16} strokeLinecap="round" />
      <path d={`M92 -196 L${FRONT[0]} ${FRONT[1]}`} stroke={C.chrome} strokeWidth={8} strokeLinecap="round" />
      {/* knalpot */}
      <Shaded d={capsule(-168, -62, -74, -58, 11, 9)} fill={C.chrome} shade={C.rimSteel} shadeW={6} />
      {/* bodi belakang */}
      <Shaded d="M-182 -116 Q-186 -152 -146 -160 L14 -160 Q34 -152 34 -112 L42 -78 L-30 -78 Q-60 -62 -104 -68 Q-156 -72 -182 -116Z" fill={C.bike} shade={C.bikeShade} rim={C.bikeRim} shadeW={16} />
      <Stroke d="M-150 -118 Q-90 -100 -34 -110" w={3.5} />
      {/* pegangan belakang */}
      <path d="M-170 -158 Q-176 -176 -150 -176 L-120 -174" fill="none" stroke={C.line} strokeWidth={13} strokeLinecap="round" />
      <path d="M-170 -158 Q-176 -176 -150 -176 L-120 -174" fill="none" stroke={C.chrome} strokeWidth={6} strokeLinecap="round" />
      {/* lampu belakang + pelat fiktif */}
      <Shaded d={ellipse(-182, -126, 9, 12)} fill="#FF5A5A" line={C.line} lw={3.5} />
      {/* jok */}
      <Shaded d="M-146 -158 Q-156 -182 -116 -186 L4 -182 Q26 -182 22 -158 Z" fill={C.seat} shade="#251E30" rim="#6A5E7E" shadeW={8} />
      {/* pijakan kaki */}
      <Shaded d="M-34 -80 L70 -80 L74 -64 L-40 -64Z" fill="#4A4458" line={C.line} lw={4} />
      {/* pijakan penumpang */}
      <path d="M-74 -82 L-50 -82" stroke={C.line} strokeWidth={10} strokeLinecap="round" />
      {/* tameng depan */}
      <Shaded d="M38 -78 Q26 -134 58 -204 L98 -210 Q108 -150 96 -92 Q84 -66 60 -64Z" fill={C.bike} shade={C.bikeShade} rim={C.bikeRim} shadeW={14} />
      <Stroke d="M54 -180 Q46 -130 56 -90" w={3.5} />
      {/* spakbor depan */}
      <Shaded d="M80 -86 Q122 -118 166 -84 L160 -72 Q122 -100 88 -72Z" fill={C.bike} shade={C.bikeShade} shadeW={6} />
      {/* kepala setang + lampu */}
      <Shaded d="M60 -238 L106 -232 Q118 -212 102 -198 L58 -206Z" fill={C.bike} shade={C.bikeShade} rim={C.bikeRim} shadeW={8} />
      <Shaded d={ellipse(110, -214, 13, 15)} fill="#FFF3B8" shade="#F4CF5E" shadeW={5} />
      {/* setang dan spion */}
      <path d="M52 -232 L84 -236" stroke={C.line} strokeWidth={12} strokeLinecap="round" />
      <path d="M78 -238 L70 -280" stroke={C.line} strokeWidth={5} strokeLinecap="round" />
      <Shaded d={ellipse(68, -288, 13, 9)} fill={C.chrome} line={C.line} lw={4} />
      {/* pelat nomor fiktif */}
      <Shaded d={rrect(-168, -96, 40, 18, 4)} fill={C.white} line={C.line} lw={3} />
      <path d="M-162 -87 H-134" stroke={C.line} strokeWidth={3} strokeDasharray="5 3" />
    </g>
  );
  return (
    <g transform={`translate(${b.x} ${b.y}) scale(${f * s} ${s})`}>
      <RigRoot flip={f}>
        <Bone>
          {layer !== "body" ? wheels : null}
          {layer !== "wheels" ? body : null}
        </Bone>
      </RigRoot>
    </g>
  );
};
