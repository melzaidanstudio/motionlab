/**
 * Set laut siap pakai. DawnBack = langit fajar + matahari + awan + pulau + laut + rumput laut jauh, dengan kamera
 * paralaks cam(d) (d = 0 paling jauh .. 1 paling dekat). Untuk set darat lihat land.tsx.
 */
import React from "react";
import { C, H, W } from "./palette";
import { Paper, WIDE } from "./paper";
import { cliff, ridge, waveStrip } from "./shapes";
import { Kelp } from "./sea";
import { hash, P } from "./util";

export const DawnBack: React.FC<{ f: number; wl: number; cam: (d: number) => string; sun: P; id: string }> = ({ f, wl, cam, sun, id }) => (
  <g>
    <g transform={cam(0)}>
      <rect x={-400} y={-400} width={W + 800} height={wl + 420} fill="url(#sky)" />
      <rect x={-400} y={wl - 10} width={W + 800} height={H - wl + 800} fill="url(#sea)" />
      <Paper id={`${id}sun`} seed={3} rough={5} shadow={6} shadowOp={0.12} edge={0.5} region={WIDE}>
        <circle cx={sun.x} cy={sun.y} r={170} fill={C.sunHalo} opacity={0.7} />
        <circle cx={sun.x} cy={sun.y} r={124} fill="#F9D6B6" />
        <circle cx={sun.x} cy={sun.y} r={88} fill={C.sun} />
      </Paper>
      {[0, 1, 2, 3, 4].map((i) => {
        const x = 140 + i * 210 + Math.sin(f * 0.02 + i) * 20;
        const o = 0.35 + 0.25 * Math.sin(f * 0.05 + i * 1.7);
        return <path key={i} d={`M ${x - 40} ${wl} L ${x + 40} ${wl} L ${x + 220} ${H + 100} L ${x + 60} ${H + 100} Z`} fill="url(#ray)" opacity={o} />;
      })}
    </g>
    <g transform={cam(0.1)}>
      <Paper id={`${id}cf`} seed={5} rough={6} shadow={7} shadowOp={0.14} region={WIDE}>
        <path d={`M ${-40 + f * 0.15} ${wl - 470} C 40 ${wl - 520} 120 ${wl - 490} 170 ${wl - 505} C 240 ${wl - 530} 330 ${wl - 500} 380 ${wl - 470} Z`} fill={C.cloud2} />
        <path d={`M ${560 - f * 0.1} ${wl - 560} C 640 ${wl - 600} 720 ${wl - 580} 760 ${wl - 590} C 830 ${wl - 610} 930 ${wl - 580} 990 ${wl - 554} Z`} fill={C.cloud2} />
      </Paper>
      <Paper id={`${id}isl`} seed={6} rough={6} shadow={6} shadowOp={0.16} region={WIDE}>
        <path d={`M 40 ${wl - 4} C 90 ${wl - 70} 150 ${wl - 96} 210 ${wl - 92} C 260 ${wl - 88} 300 ${wl - 50} 360 ${wl - 4} Z`} fill={C.island} />
        <path d={`M 250 ${wl - 4} C 290 ${wl - 40} 330 ${wl - 52} 380 ${wl - 46} C 420 ${wl - 40} 450 ${wl - 20} 480 ${wl - 4} Z`} fill={C.island2} />
      </Paper>
      <Paper id={`${id}fr`} seed={7} rough={8} shadow={10} shadowOp={0.16} haze={0.2} hazeColor={C.water0} region={WIDE}>
        <path d={ridge(1640, 120, 60, 2)} fill={C.far} />
        <path d={cliff(-1, wl + 380, 120, 1)} fill={C.far} />
        <path d={cliff(1, wl + 320, 140, 4)} fill={C.far} />
      </Paper>
      <Paper id={`${id}fw`} seed={30} rough={4} shadow={8} shadowOp={0.12} haze={0.15} hazeColor={C.water0} region={WIDE}>
        {[90, 300, 640, 980].map((x, i) => (
          <Kelp key={i} x={x} base={1700} h={300 + hash(i + 40) * 200} w={16} sway={Math.sin(f * 0.03 + i) * 22} color={C.far2} seed={i + 30} leaves={8} />
        ))}
      </Paper>
    </g>
    <g transform={cam(0.2)}>
      {[0, 1].map((i) => {
        const gx = 160 + i * 120 + f * 0.9 - 400;
        const gy = wl - 520 + i * 50 + Math.sin(f * 0.05 + i) * 10;
        const flap = Math.sin(f * 0.32 + i * 2) * 14;
        return (
          <path
            key={`g${i}`}
            transform={`translate(${gx.toFixed(1)} ${gy.toFixed(1)}) scale(${1 - i * 0.2})`}
            d={`M -26 ${-flap * 0.6} Q -12 ${-flap - 6} 0 0 Q 12 ${-flap - 6} 26 ${-flap * 0.6} Q 12 ${-flap * 0.4 - 2} 0 5 Q -12 ${-flap * 0.4 - 2} -26 ${-flap * 0.6} Z`}
            fill="#7C9AA3"
          />
        );
      })}
      <Paper id={`${id}cm`} seed={8} rough={6} shadow={8} shadowOp={0.15} region={WIDE}>
        <path d={`M ${-80 + f * 0.25} ${wl - 300} C 0 ${wl - 340} 80 ${wl - 330} 130 ${wl - 344} C 200 ${wl - 364} 280 ${wl - 342} 330 ${wl - 310} C 220 ${wl - 290} 60 ${wl - 288} -80 ${wl - 300} Z`} fill={C.cloud} />
      </Paper>
      <Paper id={`${id}wf`} seed={9} rough={5} shadow={7} shadowOp={0.18} region={WIDE}>
        <path d={waveStrip(wl - 26, 70, 7, 0.018, 0.3, f, 0.04, -400, W + 400)} fill={C.wave0} />
      </Paper>
    </g>
  </g>
);
