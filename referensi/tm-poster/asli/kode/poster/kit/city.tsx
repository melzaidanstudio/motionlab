/** Kota malam berlapis (jauh/dekat), semak siluet, monumen obelisk, plaza lampu. Dasar gedung di GROUND. */
import React from "react";
import { lerp } from "../../../core/ease";
import { W, hash } from "./palette";

export type Bld = { x: number; w: number; top: number; cap: number; seed: number };

export const makeCity = (seed: number, minTop: number, maxTop: number, minW: number, maxW: number): Bld[] => {
  const out: Bld[] = [];
  let x = -60;
  let i = 0;
  while (x < W + 60) {
    const w = lerp(minW, maxW, hash(seed + i * 3.1));
    // taller towers flank the centre, lower ones near the monument and edges
    const d = Math.abs(x + w / 2 - W / 2) / (W / 2);
    const tall = Math.sin(Math.min(1, d * 1.25) * Math.PI * 0.95);
    const top = lerp(maxTop, minTop, 0.25 + 0.75 * tall * (0.55 + 0.45 * hash(seed + i * 7.7)));
    out.push({ x, w, top, cap: Math.floor(hash(seed + i * 5.3) * 4), seed: seed + i * 13 });
    x += w + lerp(-6, 10, hash(seed + i * 2.2));
    i++;
  }
  return out;
};

export const FAR = makeCity(11, 860, 1100, 46, 96);
export const NEAR = makeCity(57, 930, 1170, 60, 128);
export const GROUND = 1268;
export const windowColor = (h: number): string => (h < 0.4 ? "#FFE1B0" : h < 0.7 ? "#FFF2E6" : h < 0.9 ? "#FFBCD4" : "#FFD27A");

export const City: React.FC<{ f: number; data: Bld[]; near: boolean; lit: number }> = ({ f, data, near, lit }) => (
  <g>
    {data.map((b) => {
      const h = GROUND + 10 - b.top;
      const cw = near ? 10 : 7;
      const ch = near ? 13 : 9;
      const ww = near ? 4 : 3;
      const wh = near ? 6 : 4;
      const cols = Math.max(1, Math.floor((b.w - 10) / cw));
      const rows = Math.floor((h - 20) / ch);
      const padX = (b.w - cols * cw) / 2 + (cw - ww) / 2;
      const wins: React.ReactNode[] = [];
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const k = b.seed * 31 + r * 7.13 + c * 3.71;
          const hv = hash(k);
          const flick = Math.floor((f + hash(k * 1.7) * 400) / 55);
          const on = hv < 0.52 * lit + (hash(k + flick) < 0.06 ? 0.15 : 0);
          if (!on) continue;
          wins.push(
            <rect
              key={`${r}-${c}`}
              x={b.x + padX + c * cw}
              y={b.top + 14 + r * ch}
              width={ww}
              height={wh}
              fill={windowColor(hash(k * 2.9))}
              opacity={near ? 0.75 + 0.25 * hash(k * 5.5) : 0.45 + 0.3 * hash(k * 5.5)}
            />,
          );
        }
      }
      return (
        <g key={b.seed}>
          <rect x={b.x} y={b.top} width={b.w} height={h} fill={near ? "url(#nearBld)" : "url(#farBld)"} />
          {b.cap === 1 && <rect x={b.x + b.w * 0.2} y={b.top - 18} width={b.w * 0.6} height={20} fill={near ? "#3F2550" : "#8C5A92"} />}
          {b.cap === 2 && (
            <g>
              <rect x={b.x + b.w / 2 - 1.5} y={b.top - 60} width={3} height={62} fill={near ? "#3F2550" : "#8C5A92"} />
              <circle cx={b.x + b.w / 2} cy={b.top - 60} r={3.5} fill="#FF6A6A" opacity={0.5 + 0.5 * Math.sin(f * 0.15 + b.seed)} />
            </g>
          )}
          {b.cap === 3 && <polygon points={`${b.x},${b.top} ${b.x + b.w},${b.top} ${b.x + b.w / 2},${b.top - b.w * 0.45}`} fill={near ? "#3F2550" : "#8C5A92"} />}
          {/* moon-side rim light on the roof edge */}
          <rect x={b.x} y={b.top} width={b.w} height={near ? 3 : 2} fill="#FFC9B8" opacity={near ? 0.55 : 0.35} />
          {near && <rect x={b.x + b.w * 0.62} y={b.top} width={b.w * 0.38} height={h} fill="#12061A" opacity={0.28} />}
          {near && <rect x={b.x} y={b.top} width={2} height={h} fill="#FFB9C6" opacity={0.25} />}
          <g filter={near ? "url(#b6)" : "url(#b2)"} opacity={near ? 0.7 : 0.5} style={{ mixBlendMode: "screen" }}>
            {wins}
          </g>
          {wins}
        </g>
      );
    })}
  </g>
);

export const Bushes: React.FC<{ y: number; seed: number; fill: string; rim: string }> = ({ y, seed, fill, rim }) => {
  const lobes = Array.from({ length: 22 }, (_, i) => {
    const x = (i / 21) * (W + 120) - 60 + (hash(seed + i) - 0.5) * 40;
    const big = 0.7 + hash(seed + i * 2.7) * 0.7;
    const base = y - hash(seed + i * 4.1) * 20;
    // a tree crown = cluster of lobes
    return Array.from({ length: 9 }, (_, j) => {
      const a = hash(seed * 3 + i * 17 + j) * Math.PI * 2;
      const d = hash(seed * 5 + i * 11 + j) * 34 * big;
      return { x: x + Math.cos(a) * d * 1.3, y: base - 40 * big + Math.sin(a) * d * 0.8 - j * 2.5 * big, r: (16 + hash(seed + i * 7 + j) * 18) * big };
    });
  }).flat();
  return (
    <g>
      {lobes.map((l, j) => (
        <circle key={`r${j}`} cx={l.x} cy={l.y - 3} r={l.r} fill={rim} />
      ))}
      {lobes.map((l, j) => (
        <circle key={`f${j}`} cx={l.x} cy={l.y} r={l.r} fill={fill} />
      ))}
      <rect x={-20} y={y} width={W + 40} height={140} fill={fill} />
    </g>
  );
};

export const Monument: React.FC<{ f: number; glow: number }> = ({ f, glow }) => {
  const baseY = 1600;
  const topY = 800;
  const bw = 50; // half width at bottom of shaft
  const tw = 30; // half width at top
  const pulse = 0.85 + 0.15 * Math.sin(f * 0.11);
  return (
    <g>
      {/* soft uplight on the shaft base */}
      <ellipse cx={540} cy={baseY} rx={220} ry={60} fill="url(#pool)" opacity={0.8} />
      {/* dark backlit halo so the shaft separates from the bright moon */}
      <polygon points={`${540 - bw - 14},1562 ${540 + bw + 14},1562 ${540 + tw + 12},${topY} 540,${topY - 100} ${540 - tw - 12},${topY}`} fill="#3A1F48" opacity={0.45} filter="url(#b18)" />
      {/* stepped pedestal */}
      <polygon points={`380,1640 700,1640 680,1612 400,1612`} fill="#E8D3CF" />
      <polygon points={`380,1640 700,1640 700,1656 380,1656`} fill="#8E6A86" />
      <polygon points={`420,1612 660,1612 640,1586 440,1586`} fill="#F3E4DC" />
      <polygon points={`450,1586 630,1586 612,1560 468,1560`} fill="#FBF0E8" />
      <polygon points={`540,1560 630,1586 640,1612 540,1612`} fill="#B993AE" opacity={0.6} />
      {/* shaft: lit face + shaded face */}
      <polygon points={`${540 - bw},1562 540,1562 540,${topY} ${540 - tw},${topY}`} fill="url(#shaftLit)" />
      <polygon points={`540,1562 ${540 + bw},1562 ${540 + tw},${topY} 540,${topY}`} fill="url(#shaftShade)" />
      {/* decorative bands */}
      {[1380, 1100, 900].map((y, i) => {
        const hw = lerp(bw, tw, (1562 - y) / (1562 - topY)) + 4;
        return (
          <g key={i}>
            <rect x={540 - hw} y={y} width={hw} height={8} fill="#FFFBF4" />
            <rect x={540} y={y} width={hw} height={8} fill="#A47C9C" />
          </g>
        );
      })}
      {/* pyramidion */}
      <polygon points={`${540 - tw - 4},${topY} 540,${topY - 74} 540,${topY}`} fill="#FFF6E6" />
      <polygon points={`540,${topY} 540,${topY - 74} ${540 + tw + 4},${topY}`} fill="#C8A0B6" />
      {/* beacon */}
      <g style={{ mixBlendMode: "screen" }}>
        <circle cx={540} cy={topY - 92} r={150 * glow * pulse} fill="url(#glow)" opacity={0.9} />
        <circle cx={540} cy={topY - 92} r={50} fill="url(#glow)" />
        <rect x={540 - 170 * glow} y={topY - 93.5} width={340 * glow} height={2} fill="#FFF3D6" opacity={0.4} filter="url(#b2)" />
        <rect x={538.5} y={topY - 92 - 110 * glow} width={3} height={220 * glow} fill="#FFF3D6" opacity={0.5} filter="url(#b2)" />
      </g>
      <circle cx={540} cy={topY - 92} r={22} fill="#FFB25A" opacity={0.9} filter="url(#b6)" />
      <circle cx={540} cy={topY - 92} r={11} fill="#FFFBEF" />
    </g>
  );
};

export const Plaza: React.FC<{ f: number; lamp: number }> = ({ f, lamp }) => {
  const rings = [
    { rx: 500, ry: 150, n: 26, cy: 1640, s: 1 },
    { rx: 300, ry: 84, n: 18, cy: 1630, s: 0.75 },
  ];
  return (
    <g>
      <ellipse cx={540} cy={1650} rx={680} ry={240} fill="url(#plaza)" opacity={0.9 + 0.1 * lamp} />
      {/* paving lines */}
      <g stroke="#A88AA2" strokeOpacity={0.18} strokeWidth={2} fill="none">
        <ellipse cx={540} cy={1640} rx={400} ry={118} />
        <ellipse cx={540} cy={1640} rx={200} ry={60} />
      </g>
      {rings.map((rg, k) =>
        Array.from({ length: rg.n }, (_, i) => {
          const a = (i / rg.n) * Math.PI * 2 + 0.12 * k;
          const x = 540 + Math.cos(a) * rg.rx;
          const y = rg.cy + Math.sin(a) * rg.ry;
          const depth = (Math.sin(a) + 1) / 2; // 0 back .. 1 front
          const sz = (0.6 + 0.7 * depth) * rg.s;
          const tw = 0.85 + 0.15 * Math.sin(f * 0.2 + i * 1.3);
          return (
            <g key={`${k}-${i}`}>
              <ellipse cx={x} cy={y + 4} rx={40 * sz} ry={11 * sz} fill="url(#pool)" opacity={lamp} />
              <circle cx={x} cy={y} r={14 * sz} fill="url(#glow)" opacity={lamp * tw} />
              <circle cx={x} cy={y} r={3.2 * sz} fill="#FFF6DE" opacity={lamp} />
            </g>
          );
        }),
      )}
    </g>
  );
};
