/**
 * Set darat: gunung, sawah bertingkat, pematang, padi, pohon kelapa, burung, matahari, awan, garis angin.
 * Semua mengembalikan bentuk polos; bungkus dengan <Paper> per lapis kedalaman (lihat stories/uji-layangan.tsx).
 * Pola untuk set baru (hutan, kota, gurun): tepi atas dari sin() + hash(seed) (deterministik), isi sampai bawah
 * layar, satu warna rata per lapis, makin jauh makin pucat.
 */
import React from "react";
import { H, LAND, W } from "./palette";
import { hash } from "./util";

/** Path gunung: puncak di (cx, base-h), kaki selebar w, lereng bergerigi halus, isi sampai bawah. */
export const mountain = (cx: number, base: number, w: number, h: number, seed: number, bottom = H + 200) => {
  const pts: string[] = [];
  const n = 18;
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const x = cx - w / 2 + w * t;
    const shape = Math.pow(Math.sin(Math.PI * t), 1.6);
    const jag = (hash(seed + i * 3.1) - 0.5) * h * 0.06 * shape;
    pts.push(`${x.toFixed(1)},${(base - h * shape + jag).toFixed(1)}`);
  }
  return `M ${cx - w / 2 - 400},${bottom} L ${cx - w / 2 - 400},${base} L ${pts.join(" L ")} L ${cx + w / 2 + 400},${base} L ${cx + w / 2 + 400},${bottom} Z`;
};

/** Tepi atas petak sawah: lengkung landai (bend, positif = tengah lebih tinggi) + riak kecil. Isi turun sampai bottom. */
export const terracePath = (y: number, bend: number, seed: number, bottom = H + 200, x0 = -300, x1 = W + 300) => {
  const pts: string[] = [];
  for (let x = x0; x <= x1; x += 40) {
    const t = (x - x0) / (x1 - x0);
    const yy = y - bend * Math.sin(Math.PI * t) + Math.sin(x * 0.011 + seed) * 6 + (hash(seed + x * 0.1) - 0.5) * 3;
    pts.push(`${x},${yy.toFixed(1)}`);
  }
  return `M ${x0},${bottom} L ${pts.join(" L ")} L ${x1},${bottom} Z`;
};

/**
 * Satu petak sawah bertingkat: tanah (color), genangan air yang memantulkan langit (water) dan baris padi (rice).
 * Susun dari jauh ke dekat; tiap Terrace dibungkus <Paper> sendiri supaya tepinya membayang ke petak di bawahnya.
 */
export const Terrace: React.FC<{ y: number; bend?: number; seed: number; color: string; water?: string; rice?: string; f: number; riceSize?: number }> = ({
  y,
  bend = 30,
  seed,
  color,
  water,
  rice,
  f,
  riceSize = 1,
}) => (
  <g>
    <path d={terracePath(y, bend, seed)} fill={color} />
    {water && <path d={terracePath(y + 14 * riceSize, bend, seed, y + 64 * riceSize)} fill={water} opacity={0.7} />}
    {rice && <RiceRows y={y + 40 * riceSize} bend={bend} f={f} color={rice} size={riceSize} seed={seed} />}
  </g>
);

/** Baris rumpun padi kecil berbentuk V yang bergoyang angin (wind 0..2). */
export const RiceRows: React.FC<{ y: number; bend?: number; f: number; color: string; size?: number; seed?: number; rows?: number; gap?: number; wind?: number }> = ({
  y,
  bend = 0,
  f,
  color,
  size = 1,
  seed = 0,
  rows = 2,
  gap = 46,
  wind = 1,
}) => {
  const els: React.ReactNode[] = [];
  for (let r = 0; r < rows; r++) {
    for (let x = -60 + (r % 2) * gap * 0.5 * size; x < W + 60; x += gap * size) {
      const t = (x + 300) / (W + 600);
      const yy = y + r * 26 * size - bend * Math.sin(Math.PI * t);
      const sway = Math.sin(f * 0.08 + x * 0.02 + seed) * 6 * size * wind;
      const h = (22 + 10 * hash(seed + x + r * 7)) * size;
      els.push(
        <path
          key={`${r}-${x}`}
          d={`M ${x - 7 * size} ${yy} Q ${x - 6 * size + sway * 0.5} ${yy - h * 0.6} ${x - 12 * size + sway} ${yy - h} L ${x + sway * 0.4} ${yy - h * 0.3} L ${x + 12 * size + sway} ${yy - h * 0.95} Q ${x + 6 * size + sway * 0.5} ${yy - h * 0.5} ${x + 7 * size} ${yy} Z`}
          fill={color}
        />,
      );
    }
  }
  return <g>{els}</g>;
};

/** Pematang: pita tanah tempat tokoh berjalan. Kaki tokoh di y (tepi atas). */
export const Dike: React.FC<{ y: number; thick?: number; color?: string; edgeColor?: string }> = ({ y, thick = 60, color = LAND.dike, edgeColor = LAND.dike2 }) => (
  <g>
    <path d={`M -300 ${y} Q ${W / 2} ${y - 8} ${W + 300} ${y} L ${W + 300} ${y + thick} L -300 ${y + thick} Z`} fill={color} />
    <path d={`M -300 ${y + thick * 0.55} Q ${W / 2} ${y + thick * 0.5} ${W + 300} ${y + thick * 0.55} L ${W + 300} ${y + thick} L -300 ${y + thick} Z`} fill={edgeColor} />
  </g>
);

/** Pohon kelapa: batang melengkung + 7 pelepah yang bergoyang. (x, base) = pangkal batang. */
export const Palm: React.FC<{ x: number; base: number; h: number; f: number; color?: string; trunk?: string; lean?: number; seed?: number }> = ({
  x,
  base,
  h,
  f,
  color = LAND.palm,
  trunk = LAND.palmTrunk,
  lean = 0.18,
  seed = 1,
}) => {
  const top = { x: x + h * lean, y: base - h };
  const tw = h * 0.035;
  const fronds: React.ReactNode[] = [];
  for (let i = 0; i < 7; i++) {
    const a = -175 + i * (170 / 6) + Math.sin(f * 0.05 + i + seed) * 4;
    const len = h * (0.42 + 0.08 * hash(seed + i));
    const r = (a * Math.PI) / 180;
    const droop = h * 0.2 * Math.abs(Math.cos(r));
    const ex = top.x + Math.cos(r) * len;
    const ey = top.y + Math.sin(r) * len * 0.5 + droop;
    const mx = top.x + Math.cos(r) * len * 0.5;
    const my = top.y + Math.sin(r) * len * 0.4 - h * 0.04;
    const w = h * 0.05;
    fronds.push(<path key={i} d={`M ${top.x} ${top.y} Q ${mx} ${my - w} ${ex} ${ey} Q ${mx} ${my + w} ${top.x} ${top.y + 4} Z`} fill={color} />);
  }
  return (
    <g>
      <path
        d={`M ${x - tw} ${base} Q ${x + h * lean * 0.2 - tw} ${base - h * 0.55} ${top.x - tw * 0.6} ${top.y} L ${top.x + tw * 0.6} ${top.y} Q ${x + h * lean * 0.2 + tw} ${base - h * 0.55} ${x + tw} ${base} Z`}
        fill={trunk}
      />
      {fronds}
    </g>
  );
};

/** Burung kecil mengepak (siluet). Letakkan dengan translate. */
export const Bird: React.FC<{ f: number; ph?: number; s?: number; color?: string }> = ({ f, ph = 0, s = 1, color = "#7C7A93" }) => {
  const flap = Math.sin(f * 0.32 + ph) * 14;
  return (
    <path
      transform={`scale(${s})`}
      d={`M -26 ${-flap * 0.6} Q -12 ${-flap - 6} 0 0 Q 12 ${-flap - 6} 26 ${-flap * 0.6} Q 12 ${-flap * 0.4 - 2} 0 5 Q -12 ${-flap * 0.4 - 2} -26 ${-flap * 0.6} Z`}
      fill={color}
    />
  );
};

/** Matahari/bulan tiga lapis (halo, cincin, inti). Bulan: core "#F4ECD8", halo "#DCE3EC". */
export const SunDisc: React.FC<{ x: number; y: number; r: number; core?: string; halo?: string }> = ({ x, y, r, core = LAND.sun, halo = LAND.sunHalo }) => (
  <g>
    <circle cx={x} cy={y} r={r * 1.45} fill={halo} opacity={0.55} />
    <circle cx={x} cy={y} r={r * 1.14} fill={halo} />
    <circle cx={x} cy={y} r={r} fill={core} />
  </g>
);

/** Awan kertas pipih (dasar rata), dari (x, y) selebar w. */
export const Cloud: React.FC<{ x: number; y: number; w: number; color?: string }> = ({ x, y, w, color = LAND.cloud }) => (
  <path
    d={`M ${x} ${y} C ${x + w * 0.1} ${y - w * 0.12} ${x + w * 0.3} ${y - w * 0.14} ${x + w * 0.42} ${y - w * 0.1} C ${x + w * 0.55} ${y - w * 0.2} ${x + w * 0.8} ${y - w * 0.16} ${x + w * 0.86} ${y - w * 0.06} C ${x + w * 0.95} ${y - w * 0.06} ${x + w} ${y - w * 0.02} ${x + w} ${y} Z`}
    fill={color}
  />
);

/** Garis angin: pita kertas tipis yang melintas ke kanan (untuk "angin kencang"). */
export const WindStreaks: React.FC<{ f: number; y0: number; y1: number; n?: number; color?: string; speed?: number; op?: number }> = ({
  f,
  y0,
  y1,
  n = 7,
  color = "#FFF7EC",
  speed = 26,
  op = 0.7,
}) => (
  <g>
    {Array.from({ length: n }).map((_, i) => {
      const len = 160 + 160 * hash(i + 3);
      const x = ((hash(i) * 1600 + f * speed * (0.7 + 0.6 * hash(i + 9))) % 1700) - 300;
      const y = y0 + (y1 - y0) * hash(i + 5) + Math.sin(f * 0.1 + i) * 8;
      return <path key={i} d={`M ${x.toFixed(1)} ${y.toFixed(1)} q ${len * 0.5} -14 ${len} 0`} stroke={color} strokeWidth={4} strokeLinecap="round" fill="none" opacity={op} />;
    })}
  </g>
);
