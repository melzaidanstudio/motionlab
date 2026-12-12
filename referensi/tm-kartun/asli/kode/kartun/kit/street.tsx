import React from "react";
import { random } from "remotion";
import { Layer, useCam, layerTransform, W, H } from "./camera";
import { C } from "./palette";
import { Bone, RigRoot, Shaded } from "./rig";
import { ellipse, rrect } from "./shapes";

/**
 * Jalan kampung kota sore hari, dibangun dari lapisan parallax berwarna rata:
 *   Sky (layar) -> Skyline (0.25) -> Houses (0.75) -> Ground (1) -> Foreground (1.35)
 * Semua isi dibangkitkan per indeks petak dengan `random(seed)`, jadi jalan bisa sepanjang apa pun
 * (kamera boleh mengikuti motor jauh ke kanan) dan selalu sama tiap render.
 *
 * Bidang tokoh: tanah (ban/kaki) di y = GROUND_Y.
 */
export const GROUND_Y = 1560;

/** Rentang x dunia yang terlihat untuk lapisan berkedalaman `depth` (dengan margin). */
const visibleRange = (cam: { x: number; zoom: number }, depth: number, margin = 500): [number, number] => {
  const z = 1 + (cam.zoom - 1) * Math.min(1, depth);
  const cx = W / 2 + (cam.x - W / 2) * depth;
  const half = W / 2 / z;
  return [cx - half - margin, cx + half + margin];
};

export const Sky: React.FC<{ frame: number; warm?: number }> = ({ frame, warm = 0 }) => (
  <g>
    <rect x={0} y={0} width={W} height={H} fill={C.sky} />
    <rect x={0} y={760} width={W} height={H} fill={C.sky2} />
    <rect x={0} y={1010} width={W} height={H} fill={C.sky3} />
    <g opacity={0.9}>
      <circle cx={800} cy={760} r={190} fill={C.sky3} opacity={0.5 + warm * 0.3} />
      <circle cx={800} cy={760} r={130} fill="#FFF0C8" opacity={0.6} />
      <circle cx={800} cy={760} r={86} fill={C.sun} />
    </g>
    {[0, 1, 2, 3].map((i) => {
      const x = ((random(`cl${i}`) * 1400 + frame * (0.25 + i * 0.08)) % 1500) - 200;
      const y = 300 + i * 150 + random(`cy${i}`) * 60;
      const s = 0.7 + random(`cs${i}`) * 0.6;
      return (
        <g key={i} transform={`translate(${x} ${y}) scale(${s})`} opacity={0.95}>
          <path d="M-90 20 Q-96 -6 -60 -8 Q-50 -40 -10 -34 Q20 -60 54 -30 Q96 -30 92 6 Q100 20 80 22 Z" fill={C.cloud} />
          <path d="M-80 20 L84 20" stroke="#E2F2F5" strokeWidth={8} strokeLinecap="round" />
        </g>
      );
    })}
  </g>
);

const Skyline: React.FC = () => {
  const cam = useCam();
  const [a, b] = visibleRange(cam, 0.25, 300);
  const step = 120;
  const items: React.ReactNode[] = [];
  for (let i = Math.floor(a / step); i <= Math.ceil(b / step); i++) {
    const h = 120 + random(`sk${i}`) * 260;
    const w = 90 + random(`sw${i}`) * 60;
    const x = i * step;
    const kind = random(`sk-k${i}`);
    items.push(
      <g key={i}>
        <rect x={x} y={1260 - h} width={w} height={h + 200} fill={i % 2 ? C.far : C.far2} />
        {kind > 0.82 ? <path d={`M${x + w / 2 - 34} ${1260 - h} A34 38 0 0 1 ${x + w / 2 + 34} ${1260 - h}Z M${x + w / 2 - 3} ${1260 - h - 38} V${1260 - h - 64}`} fill={C.far2} stroke={C.far2} strokeWidth={6} /> : null}
        {kind < 0.15 ? <path d={`M${x + 20} ${1260 - h} V${1260 - h - 90} M${x + 10} ${1260 - h - 90} H${x + 30}`} stroke={C.far2} strokeWidth={6} /> : null}
        {Array.from({ length: Math.floor(h / 60) }).map((_, k) => (
          <rect key={k} x={x + 18} y={1260 - h + 24 + k * 60} width={w - 36} height={12} fill="#C9BCE2" opacity={0.7} />
        ))}
      </g>,
    );
  }
  return <Layer depth={0.25}>{items}</Layer>;
};

const WALLS = [C.wallA, C.wallB, C.wallC, C.wallD];

const House: React.FC<{ i: number; x: number; w: number }> = ({ i, x, w }) => {
  const h = 240 + random(`hh${i}`) * 110;
  const base = 1340;
  const wall = WALLS[Math.floor(random(`hw${i}`) * WALLS.length)];
  const shop = random(`hs${i}`) > 0.66;
  const top = base - h;
  return (
    <g>
      <Shaded d={rrect(x, top, w, h + 40, 4)} fill={wall} line={C.line} lw={4} />
      <rect x={x + w - 26} y={top} width={26} height={h + 40} fill={C.wallShade} />
      {/* atap */}
      <Shaded d={`M${x - 26} ${top + 6} L${x + w * 0.5} ${top - 92 - random(`hr${i}`) * 30} L${x + w + 26} ${top + 6}Z`} fill={C.roof} shade={C.roofShade} shadeW={18} lw={4} />
      <path d={`M${x - 26} ${top + 6} H${x + w + 26}`} stroke={C.line} strokeWidth={8} strokeLinecap="round" />
      {shop ? (
        <g>
          {/* warung: kerai bergaris dan etalase */}
          <path d={`M${x + 10} ${top + 70} H${x + w - 10} L${x + w + 6} ${top + 122} H${x - 6}Z`} fill={C.white} stroke={C.line} strokeWidth={4} strokeLinejoin="round" />
          {Array.from({ length: 6 }).map((_, k) => (
            <path key={k} d={`M${x + 10 + (k * (w - 20)) / 6} ${top + 70} h${(w - 20) / 12} l${4} 52 h${-(w - 20) / 12 - 8}Z`} fill={C.roof} />
          ))}
          <Shaded d={rrect(x + 24, top + 140, w - 48, 110, 6)} fill={C.window} line={C.line} lw={4} />
          {Array.from({ length: 4 }).map((_, k) => (
            <rect key={k} x={x + 40 + k * ((w - 80) / 4)} y={top + 210 - (k % 2) * 30} width={(w - 120) / 4} height={40 + (k % 2) * 30} fill={[C.wallA, C.wallC, C.wallB, C.white][k]} stroke={C.line} strokeWidth={3} />
          ))}
        </g>
      ) : (
        <g>
          <Shaded d={rrect(x + 26, top + 60, w * 0.36, w * 0.3, 6)} fill={C.window} line={C.line} lw={4} />
          <path d={`M${x + 26 + w * 0.18} ${top + 60} V${top + 60 + w * 0.3}`} stroke={C.line} strokeWidth={4} />
          <path d={`M${x + 34} ${top + 70} l18 0`} stroke={C.windowLit} strokeWidth={5} strokeLinecap="round" />
          <Shaded d={rrect(x + w * 0.6, top + 70, w * 0.26, h - 70, 6)} fill={C.trunk} shade="#6E4433" shadeW={8} lw={4} />
          <circle cx={x + w * 0.64} cy={top + 70 + (h - 70) * 0.55} r={4} fill={C.stripe} />
        </g>
      )}
      {/* pagar depan */}
      <rect x={x - 20} y={base - 46} width={w + 40} height={10} fill={C.fence} stroke={C.line} strokeWidth={3} />
      {Array.from({ length: Math.floor((w + 40) / 26) }).map((_, k) => (
        <rect key={k} x={x - 16 + k * 26} y={base - 70} width={10} height={70} rx={5} fill={C.fence} stroke={C.line} strokeWidth={3} />
      ))}
    </g>
  );
};

const Tree: React.FC<{ x: number; s: number }> = ({ x, s }) => (
  <g transform={`translate(${x} 1340) scale(${s})`}>
    <Shaded d="M-12 0 L-8 -150 L8 -150 L12 0Z" fill={C.trunk} shade="#6E4433" shadeW={6} lw={4} />
    <Shaded d={`${ellipse(0, -210, 110, 90)}`} fill={C.tree} shade={C.treeShade} shadeW={26} lw={4} />
    <Shaded d={`${ellipse(-60, -160, 62, 50)}`} fill={C.tree} shade={C.treeShade} shadeW={16} lw={4} />
    <Shaded d={`${ellipse(66, -150, 56, 46)}`} fill={C.tree} shade={C.treeShade} shadeW={16} lw={4} />
  </g>
);

const Houses: React.FC = () => {
  const cam = useCam();
  const [a, b] = visibleRange(cam, 0.75, 400);
  const step = 420;
  const out: React.ReactNode[] = [];
  for (let i = Math.floor(a / step); i <= Math.ceil(b / step); i++) {
    const x = i * step;
    const w = 300 + random(`hwid${i}`) * 70;
    out.push(<House key={`h${i}`} i={i} x={x} w={w} />);
    if (random(`tr${i}`) > 0.45) out.push(<Tree key={`t${i}`} x={x + w + (step - w) / 2 + 10} s={0.8 + random(`ts${i}`) * 0.35} />);
  }
  // tiang listrik dan kabel
  const ps = 700;
  const poles: React.ReactNode[] = [];
  for (let i = Math.floor(a / ps); i <= Math.ceil(b / ps); i++) {
    const x = i * ps + 120;
    poles.push(
      <g key={`p${i}`}>
        <rect x={x - 9} y={720} width={18} height={640} fill={C.pole} stroke={C.line} strokeWidth={4} />
        <rect x={x - 46} y={760} width={92} height={12} fill={C.pole} stroke={C.line} strokeWidth={3.5} />
        <path d={`M${x - 40} 766 Q${x + ps / 2} 860 ${x + ps - 40} 766 M${x + 40} 766 Q${x + ps / 2 + 80} 880 ${x + ps + 40} 766`} fill="none" stroke={C.cable} strokeWidth={3.5} />
      </g>,
    );
  }
  return (
    <Layer depth={0.75}>
      <rect x={a - 600} y={1300} width={b - a + 1200} height={260} fill={C.pave} />
      {out}
      {poles}
    </Layer>
  );
};

const Ground: React.FC = () => {
  const cam = useCam();
  const [a, b] = visibleRange(cam, 1, 600);
  const dashes: React.ReactNode[] = [];
  for (let i = Math.floor(a / 220); i <= Math.ceil(b / 220); i++) dashes.push(<rect key={i} x={i * 220} y={1752} width={120} height={16} rx={8} fill={C.dash} />);
  const tiles: React.ReactNode[] = [];
  for (let i = Math.floor(a / 90); i <= Math.ceil(b / 90); i++) tiles.push(<path key={i} d={`M${i * 90} 1400 l-20 80`} stroke={C.paveLine} strokeWidth={4} />);
  return (
    <Layer depth={1}>
      <rect x={a} y={1396} width={b - a} height={90} fill={C.pave} />
      {tiles}
      <path d={`M${a} 1400 H${b}`} stroke={C.paveLine} strokeWidth={5} />
      <rect x={a} y={1480} width={b - a} height={26} fill={C.curb} />
      <path d={`M${a} 1480 H${b} M${a} 1506 H${b}`} stroke={C.line} strokeWidth={4} />
      <rect x={a} y={1506} width={b - a} height={1600} fill={C.road} />
      <rect x={a} y={1506} width={b - a} height={22} fill={C.roadShade} />
      {dashes}
    </Layer>
  );
};

/** Benda latar depan yang lewat cepat (pot tanaman, rambu). Jarang, supaya tidak menutupi tokoh. */
export const Foreground: React.FC<{ every?: number; signs?: boolean }> = ({ every = 1500, signs = false }) => {
  const cam = useCam();
  const [a, b] = visibleRange(cam, 1.35, 400);
  const out: React.ReactNode[] = [];
  for (let i = Math.floor(a / every); i <= Math.ceil(b / every); i++) {
    const x = i * every + 300;
    const sign = signs && random(`fg${i}`) > 0.5;
    out.push(
      sign ? (
        <g key={i}>
          <rect x={x - 10} y={1300} width={20} height={800} fill={C.pole} stroke={C.line} strokeWidth={5} />
          <Shaded d={rrect(x - 60, 1260, 120, 90, 14)} fill="#3C8DDE" line={C.line} lw={5} />
          <path d={`M${x - 30} 1318 L${x} 1288 L${x + 30} 1318`} fill="none" stroke={C.white} strokeWidth={10} strokeLinecap="round" />
        </g>
      ) : (
        <g key={i}>
          <Shaded d={`M${x - 70} 1900 L${x - 56} 2060 L${x + 56} 2060 L${x + 70} 1900Z`} fill={C.roof} shade={C.roofShade} shadeW={14} lw={5} />
          <Shaded d={ellipse(x - 40, 1850, 60, 70)} fill={C.tree} shade={C.treeShade} shadeW={18} lw={5} />
          <Shaded d={ellipse(x + 40, 1840, 56, 80)} fill={C.tree} shade={C.treeShade} shadeW={18} lw={5} />
        </g>
      ),
    );
  }
  return (
    <g transform={layerTransform(cam, 1.35)}>
      <RigRoot flip={1}>
        <Bone>{out}</Bone>
      </RigRoot>
    </g>
  );
};

/** Seluruh latar jalan (tanpa latar depan). Tokoh digambar sesudahnya, lalu `Foreground`. */
export const Street: React.FC<{ frame: number }> = ({ frame }) => (
  <g>
    <Sky frame={frame} />
    <Skyline />
    <Houses />
    <Ground />
  </g>
);
