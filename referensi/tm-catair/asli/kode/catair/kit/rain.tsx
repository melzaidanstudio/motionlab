/**
 * Hujan cat air: goresan kuas miring (gelap + "diangkat" putih seperti cat yang dikerok),
 * genangan dengan mekar basah dan riak, cipratan di tanah, pantulan jalan basah, seretan basah di langit.
 * Hujan digambar dalam satuan layar (dibagi zoom) supaya ukurannya sama di shot lebar maupun dekat.
 */
import React from "react";
import { Ink, Wash, usePaint, type Pt } from "./paint";
import { hash, stepped } from "./motion";
import type { View } from "./Reel";

/** Hujan turun. amount 0..1 mengatur jumlah & kepekatan. Animasi on twos. */
export const Rain: React.FC<{
  v: View;
  frame: number;
  amount: number;
  seed?: number;
  /** miring (derajat dari tegak) */
  ang?: number;
  n?: number;
  dark?: string;
  light?: string;
  /** kecepatan layar px/frame */
  speed?: number;
}> = ({ v, frame, amount, seed = 1, ang = 12, n = 150, dark = "#55658F", light = "#FFFFFF", speed = 46 }) => {
  const { sfx, z } = usePaint();
  if (amount <= 0.01) return null;
  const f = stepped(frame, 2);
  const W = v.x1 - v.x0;
  const H = v.y1 - v.y0;
  const tn = Math.tan((ang * Math.PI) / 180);
  const count = Math.round(n * Math.min(1, amount));
  const dk: string[] = [];
  const lt: string[] = [];
  for (let i = 0; i < count; i++) {
    const r1 = hash(seed * 1000 + i);
    const r2 = hash(seed * 1000 + i + 0.5);
    const r3 = hash(seed * 2000 + i);
    const len = (60 + r3 * 90) / z;
    const sp = (speed * (0.8 + r2 * 0.5)) / z;
    const span = H + len + 200 / z;
    const y = v.y0 - len + ((((r2 * span + sp * f) % span) + span) % span);
    const x = v.x0 - 120 / z + ((r1 * (W + 240 / z) + (y - v.y0) * tn) % (W + 240 / z));
    const d = `M ${x} ${y} L ${x - len * tn} ${y - len}`;
    (i % 3 === 0 ? lt : dk).push(d);
  }
  return (
    <g filter={`url(#rn-${sfx})`}>
      <g stroke={dark} strokeOpacity={0.5 * Math.min(1, amount * 1.3)} strokeWidth={4.2 / z} strokeLinecap="round" fill="none">
        {dk.map((d, i) => (
          <path key={i} d={d} />
        ))}
      </g>
      <g stroke={light} strokeOpacity={0.6 * Math.min(1, amount * 1.3)} strokeWidth={3.4 / z} strokeLinecap="round" fill="none">
        {lt.map((d, i) => (
          <path key={i} d={d} />
        ))}
      </g>
    </g>
  );
};

/** Seretan basah tegak di langit hujan: cat yang mengalir turun di kertas miring. */
export const SkyStreaks: React.FC<{ x0: number; x1: number; y0: number; y1: number; color?: string; o?: number; seed?: number }> = ({
  x0,
  x1,
  y0,
  y1,
  color = "#3E4A70",
  o = 0.35,
  seed = 3,
}) => {
  const n = 14;
  return (
    <Wash k="ws" o={o}>
      {Array.from({ length: n }, (_, i) => {
        const x = x0 + (x1 - x0) * ((i + hash(seed + i) * 0.8) / n);
        const len = (y1 - y0) * (0.35 + hash(seed + i * 3) * 0.65);
        const w = 10 + hash(seed + i * 7) * 22;
        return <path key={i} d={`M ${x - w / 2} ${y0} L ${x + w / 2} ${y0} L ${x + w * 0.2} ${y0 + len} Q ${x} ${y0 + len + w} ${x - w * 0.2} ${y0 + len} Z`} fill={color} />;
      })}
    </Wash>
  );
};

/**
 * Genangan: bidang basah pucat (warna langit) yang tepinya otomatis menggelap (mekar),
 * kilau di dalamnya, dan riak tetes hujan yang membesar lalu hilang.
 */
export const Puddle: React.FC<{
  c: Pt;
  rx: number;
  ry: number;
  frame: number;
  tint?: string;
  glow?: string;
  rain?: number;
  seed?: number;
}> = ({ c, rx, ry, frame, tint = "#A7B5D2", glow = "#FFFFFF", rain = 1, seed = 1 }) => {
  const rings: React.ReactNode[] = [];
  const nr = Math.round(4 * rain);
  for (let k = 0; k < nr; k++) {
    const per = 26;
    const t0 = frame + k * (per / Math.max(1, nr)) + hash(seed + k) * per;
    const cyc = Math.floor(t0 / per);
    const ph = (t0 % per) / per;
    const px = c.x + (hash(seed * 7 + cyc * 13 + k) - 0.5) * rx * 1.3;
    const py = c.y + (hash(seed * 11 + cyc * 17 + k) - 0.5) * ry * 0.9;
    const rr = 4 + ph * rx * 0.22;
    rings.push(
      <ellipse key={k} cx={px} cy={py} rx={rr} ry={rr * (ry / rx) * 1.3} fill="none" stroke={k % 2 ? "#FFFFFF" : "#3E4A70"} strokeWidth={2} opacity={(1 - ph) * 0.8} />,
    );
  }
  return (
    <g>
      <Wash k="wa" o={0.9}>
        <ellipse cx={c.x} cy={c.y} rx={rx} ry={ry} fill={tint} />
      </Wash>
      <Wash k="ws" o={0.75}>
        <ellipse cx={c.x - rx * 0.15} cy={c.y - ry * 0.15} rx={rx * 0.55} ry={ry * 0.35} fill={glow} />
      </Wash>
      <g opacity={0.85}>{rings}</g>
    </g>
  );
};

/** Cipratan tetes hujan di permukaan tanah: mahkota kecil yang muncul dan hilang. */
export const GroundSplash: React.FC<{ x0: number; x1: number; y0: number; y1: number; frame: number; n?: number; amount?: number; seed?: number }> = ({
  x0,
  x1,
  y0,
  y1,
  frame,
  n = 22,
  amount = 1,
  seed = 5,
}) => {
  const f = stepped(frame, 2);
  const count = Math.round(n * amount);
  const d: string[] = [];
  for (let i = 0; i < count; i++) {
    const per = 12;
    const t0 = f + hash(seed + i) * per;
    const cyc = Math.floor(t0 / per);
    const ph = (t0 % per) / per;
    if (ph > 0.6) continue;
    const x = x0 + hash(seed * 3 + i * 7 + cyc * 31) * (x1 - x0);
    const y = y0 + hash(seed * 5 + i * 11 + cyc * 29) * (y1 - y0);
    const s = 3 + ph * 12 * (0.5 + (y - y0) / Math.max(1, y1 - y0));
    d.push(`M ${x - s} ${y - s * 0.2} q ${s * 0.3} ${-s * 0.9} ${s * 0.5} ${-s * 0.3}`);
    d.push(`M ${x + s} ${y - s * 0.2} q ${-s * 0.3} ${-s * 0.9} ${-s * 0.5} ${-s * 0.3}`);
    d.push(`M ${x} ${y - s * 0.5} l 0 ${-s * 0.5}`);
  }
  return <Ink w={2} c="#F4F6FA" o={0.85} d={d} />;
};

/** Pantulan di jalan basah: anak-anaknya dicerminkan terhadap garis tanah `gy`, diseret dan buram. */
export const Reflect: React.FC<{ gy: number; o?: number; children: React.ReactNode }> = ({ gy, o = 0.32, children }) => {
  const { sfx } = usePaint();
  return (
    <g opacity={o} filter={`url(#rf-${sfx})`}>
      <g transform={`translate(0 ${2 * gy}) scale(1 -1)`}>{children}</g>
    </g>
  );
};

/** Semprotan air dari kaki yang menghentak genangan. */
export const Spray: React.FC<{ at: Pt; dir: number; frame: number; amount: number; seed?: number }> = ({ at, dir, frame, amount, seed = 2 }) => {
  if (amount <= 0) return null;
  const f = stepped(frame, 2);
  return (
    <Wash k="wb" o={amount}>
      {Array.from({ length: 9 }, (_, i) => {
        const u = ((f * 0.09 + hash(seed + i)) % 1 + 1) % 1;
        const vx = -dir * (30 + hash(seed + i * 3) * 70);
        const vy = -(50 + hash(seed + i * 5) * 70);
        const x = at.x + vx * u;
        const y = at.y + vy * u + 160 * u * u;
        return <ellipse key={i} cx={x} cy={y} rx={4 * (1 - u * 0.5)} ry={5 * (1 - u * 0.5)} fill="#B9CCE6" opacity={1 - u} />;
      })}
    </Wash>
  );
};
