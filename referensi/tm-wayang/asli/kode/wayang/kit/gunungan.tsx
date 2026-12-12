/**
 * Gunungan (kayon): pembuka, penyapu ganti adegan, dan penutup (ditancapkan di tengah = tamat).
 */
import React from "react";
import { Easing, interpolate } from "remotion";
import { Gapit, Part, Pfx } from "./core";
import { circ } from "./carve";

const GUN =
  "M-360,0 L-326,-60 C-350,-200 -330,-380 -262,-560 C-190,-740 -84,-920 0,-1100 C84,-920 190,-740 262,-560 C330,-380 350,-200 326,-60 L360,0 Z";

export const Gunungan: React.FC<{ x: number; y: number; rot: number; s?: number }> = ({ x, y, rot, s = 1 }) => {
  const branches: string[] = [];
  for (let i = 0; i < 6; i++) {
    const yy = -330 - i * 105;
    const span = 200 - i * 26;
    branches.push(`M0,${yy} C${span * 0.3},${yy - 40} ${span * 0.8},${yy - 20} ${span * 0.85},${yy - 70} C${span * 0.88},${yy - 100} ${span * 0.6},${yy - 110} ${span * 0.55},${yy - 80}`);
    branches.push(`M0,${yy} C${-span * 0.3},${yy - 40} ${-span * 0.8},${yy - 20} ${-span * 0.85},${yy - 70} C${-span * 0.88},${yy - 100} ${-span * 0.6},${yy - 110} ${-span * 0.55},${yy - 80}`);
  }
  return (
    <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`}>
      <Gapit top={{ x: 0, y: -700 }} bottom={{ x: 6, y: 900 }} w={14} />
      <Part
        name="gun"
        d={GUN}
        fill="url(#wy-gun)"
        bands={["#fff0b0", "#e9a83c", "#5fb0a8", "#1f5a64", "#5c1408"]}
        bandW={3.2}
        scallop={16}
        lace={{ d: GUN, tf: "translate(0,-150) scale(0.74)" }}
        perfs={[
          { d: GUN, tf: "translate(0,-40) scale(0.92)", k: "dot", w: 7, gap: 17 },
          { d: GUN, tf: "translate(0,-90) scale(0.82)", k: "slit", w: 4, len: 12, gap: 9 },
          ...branches.map((b) => ({ d: b, k: "slit" as const, w: 5, len: 10, gap: 7 })),
          { d: "M0,-250 L0,-1000", k: "dot", w: 6, gap: 15 },
        ]}
        holes={
          circ(0, -1010, 16) +
          [-1, 1].map((sd) => circ(sd * 130, -300, 18) + circ(sd * 90, -620, 14) + circ(sd * 60, -840, 11)).join("")
        }
        over={
          <g>
            {/* pohon hayat */}
            <path d="M0,-230 C-14,-420 14,-640 0,-1000" fill="none" stroke="url(#wy-gold)" strokeWidth={22} strokeLinecap="round" />
            {branches.map((b, i) => (
              <path key={i} d={b} fill="none" stroke="url(#wy-gold)" strokeWidth={9} strokeLinecap="round" opacity={0.95} />
            ))}
            {Array.from({ length: 6 }).map((_, i) => {
              const yy = -330 - i * 105;
              const span = 200 - i * 26;
              return [-1, 1].map((sd) => (
                <g key={i + "-" + sd} transform={`translate(${sd * span * 0.86},${yy - 72}) rotate(${sd * 30})`}>
                  <path d="M0,0 C-12,-14 -10,-34 0,-46 C10,-34 12,-14 0,0 Z" fill="#2f7a6a" stroke="url(#wy-gold)" strokeWidth={3} />
                  <path d="M0,-6 L0,-38" stroke="#f2cf6a" strokeWidth={2} />
                </g>
              ));
            })}
            <path d="M0,-1010 m-40,0 a40,40 0 1,0 80,0 a40,40 0 1,0 -80,0" fill="none" stroke="url(#wy-gold)" strokeWidth={6} />
            {/* gerbang di kaki */}
            <path d="M-170,-10 L-170,-200 L-120,-250 L120,-250 L170,-200 L170,-10 Z" fill="#3a0e06" stroke="url(#wy-gold)" strokeWidth={8} />
            <path d="M-130,-260 L-80,-300 L80,-300 L130,-260 Z" fill="#7a2410" stroke="url(#wy-gold)" strokeWidth={6} />
            <rect x={-58} y={-200} width={52} height={186} fill="#1f3f5c" stroke="url(#wy-gold)" strokeWidth={5} />
            <rect x={6} y={-200} width={52} height={186} fill="#1f3f5c" stroke="url(#wy-gold)" strokeWidth={5} />
            <circle cx={0} cy={-150} r={10} fill="url(#wy-brass)" />
            <path d="M-150,-40 h300" stroke="url(#wy-gold)" strokeWidth={6} />
          </g>
        }
      />
    </g>
  );
};

const cl = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };

export type GunPose = { x: number; y: number; rot: number; s: number; on: boolean };

/** pembuka: gunungan di tengah dicabut turun */
export const gunPull = (f: number, a: number, b: number): GunPose => {
  const t = interpolate(f, [a, b], [0, 1], { ...cl, easing: Easing.in(Easing.cubic) });
  return { x: 540, y: 1400 + t * 900, rot: t * 8, s: 0.95, on: f < b };
};

/** penyapu: dari kiri ke kanan sambil berayun (ganti adegan di bawahnya) */
export const gunSweep = (f: number, a: number, b: number): GunPose => {
  const t = interpolate(f, [a, b], [0, 1], { ...cl, easing: Easing.inOut(Easing.sin) });
  return { x: -480 + t * 2040, y: 1420, rot: Math.sin(t * Math.PI * 2) * 7 + (t - 0.5) * 14, s: 1.02, on: f >= a && f <= b };
};

/** penutup: gunungan naik dari bawah, bergetar, lalu tegak di tengah (tancep kayon) */
export const gunPlant = (f: number, a: number, b: number): GunPose => {
  const t = interpolate(f, [a, b], [0, 1], { ...cl, easing: Easing.out(Easing.back(1.3)) });
  const wob = Math.sin((f - a) * 0.5) * 6 * (1 - interpolate(f, [a, b + 20], [0, 1], cl));
  return { x: 540, y: 2300 - t * 900, rot: wob, s: 0.95, on: f >= a };
};

/** gunungan lengkap dengan bayangannya, dalam koordinat layar (di dalam clip panggung) */
export const GununganLayer: React.FC<{ id: string; g: GunPose; opacity?: number }> = ({ id, g, opacity = 1 }) =>
  g.on ? (
    <g opacity={opacity}>
      <g filter="url(#wy-shadow)" transform="translate(18,14)">
        <Pfx.Provider value={`${id}s`}>
          <Gunungan x={g.x} y={g.y} rot={g.rot} s={g.s} />
        </Pfx.Provider>
      </g>
      <Pfx.Provider value={`${id}c`}>
        <Gunungan x={g.x} y={g.y} rot={g.rot} s={g.s} />
      </Pfx.Provider>
    </g>
  ) : null;
