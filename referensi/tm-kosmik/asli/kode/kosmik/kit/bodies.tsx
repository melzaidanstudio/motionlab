/**
 * Benda langit datar bercahaya. Semua digambar dalam satuan r (jari-jari) di sekitar (x, y).
 * - <Sun>: cakram gradasi madu-koral, korona, sinar berputar, butiran permukaan, kilau tepi.
 * - <Earth>: laut gradasi + benua bulat yang berputar (spin), bayangan terminator mengikuti arah cahaya
 *   (`lightAng`, radian, arah DARI planet KE sumber cahaya), kilau tepi di sisi terang, atmosfer, `night` = padam.
 * - <Planet>: planet generik bergaris (+ cincin opsional). Pola untuk benda bulat lain (bulan, sel, atom).
 * - <Orbit>, <ShockRing>, <Burst>, <LightPacket>, <Glow>: efek.
 * Pola benda bulat baru: lingkaran dasar gradasi -> detail di dalam clipPath -> lapisan bayangan miring -> kilau tepi -> glow.
 */
import React from "react";
import { K, hash } from "./palette";

const TAU = Math.PI * 2;

export const Glow: React.FC<{ x: number; y: number; r: number; o?: number; kind?: "warm" | "white" | "mint" }> = ({ x, y, r, o = 1, kind = "warm" }) => (
  <circle cx={x} cy={y} r={r} fill={`url(#k-glow-${kind})`} opacity={o} />
);

export const Sun: React.FC<{ f: number; x: number; y: number; r: number; glow?: number; rays?: number }> = ({ f, x, y, r, glow = 1, rays = 1 }) => {
  if (r <= 0.5) return null;
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={r * 3} fill="url(#k-glow-warm)" opacity={0.75 * glow} />
      <g opacity={0.32 * rays} transform={`rotate(${f * 0.35})`}>
        {Array.from({ length: 14 }, (_, i) => {
          const a = (i / 14) * 360;
          const len = r * (1.32 + 0.22 * Math.sin(f * 0.07 + i * 1.7));
          return <path key={i} transform={`rotate(${a})`} d={`M${-r * 0.16} ${-r * 0.9} L0 ${-len} L${r * 0.16} ${-r * 0.9} Z`} fill={K.sunMid} strokeLinejoin="round" stroke={K.sunMid} strokeWidth={r * 0.06} />;
        })}
      </g>
      <circle r={r * 1.13} fill={K.sunGlow} opacity={0.32} />
      <circle r={r * 1.05} fill={K.sunMid} opacity={0.45} />
      <circle r={r} fill="url(#k-sun)" />
      <clipPath id={`k-sunclip-${Math.round(r)}`}>
        <circle r={r} />
      </clipPath>
      <g clipPath={`url(#k-sunclip-${Math.round(r)})`}>
        {Array.from({ length: 9 }, (_, i) => {
          const a = hash(i * 3.3) * TAU + f * 0.004;
          const d = r * (0.25 + 0.6 * hash(i * 1.7));
          return <ellipse key={i} cx={Math.cos(a) * d} cy={Math.sin(a) * d} rx={r * (0.1 + 0.08 * hash(i))} ry={r * 0.06} fill="#FFFFFF" opacity={0.18 + 0.1 * Math.sin(f * 0.05 + i)} transform={`rotate(${hash(i * 5) * 180} ${Math.cos(a) * d} ${Math.sin(a) * d})`} />;
        })}
        <circle cx={r * 0.35} cy={r * 0.4} r={r * 0.95} fill={K.sunEdge} opacity={0.22} />
      </g>
      <path d={`M${-r * 0.78} ${-r * 0.2} A${r * 0.82} ${r * 0.82} 0 0 1 ${-r * 0.2} ${-r * 0.78}`} stroke="#FFFFFF" strokeOpacity={0.75} strokeWidth={r * 0.06} strokeLinecap="round" fill="none" />
    </g>
  );
};

/** Benua bulat (satuan: r = 100). Dua salinan berjajar supaya bisa berputar terus. */
const CONT = [
  "M-60 -60 C-40 -78 -6 -70 4 -52 C14 -36 -6 -22 -18 -10 C-30 4 -52 2 -64 -14 C-76 -30 -74 -48 -60 -60Z",
  "M-28 12 C-12 6 6 14 8 30 C10 48 -4 66 -18 70 C-30 72 -38 56 -36 40 C-34 28 -40 18 -28 12Z",
  "M30 -30 C50 -44 82 -38 90 -16 C96 2 80 14 62 10 C50 8 44 18 30 14 C16 10 14 -18 30 -30Z",
  "M46 36 C58 28 76 32 80 46 C84 60 70 70 56 66 C44 62 36 46 46 36Z",
  "M-90 30 C-80 22 -66 26 -66 38 C-66 50 -80 54 -88 46Z",
];

export const Earth: React.FC<{
  f: number;
  x: number;
  y: number;
  r: number;
  spin?: number;
  lightAng?: number;
  night?: number;
  id?: string;
  clouds?: boolean;
  lights?: number;
}> = ({ f, x, y, r, spin, lightAng = -Math.PI * 0.75, night = 0, id = "e", clouds = true, lights }) => {
  const sp = spin ?? f * 0.6;
  const off = ((sp % 200) + 200) % 200;
  const deg = (lightAng * 180) / Math.PI;
  const cityLights = lights ?? night;
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={r * 1.22} fill="url(#k-atmo)" opacity={1 - night * 0.7} />
      <defs>
        <clipPath id={`k-ec-${id}`}>
          <circle r={r} />
        </clipPath>
        <linearGradient id={`k-et-${id}`} gradientTransform={`rotate(${deg + 180} 0.5 0.5)`}>
          <stop offset="0" stopColor={K.night} stopOpacity={0.85} />
          <stop offset="0.42" stopColor={K.night} stopOpacity={0.55} />
          <stop offset="0.62" stopColor={K.night} stopOpacity={0} />
        </linearGradient>
      </defs>
      <g clipPath={`url(#k-ec-${id})`}>
        <circle r={r} fill="url(#k-ocean)" />
        <g transform={`scale(${r / 100})`}>
          {[-200, 0, 200].map((base) => (
            <g key={base} transform={`translate(${base + off - 100} 0)`}>
              {CONT.map((d, i) => (
                <g key={i}>
                  <path d={d} fill={K.land1} transform="translate(3 4)" />
                  <path d={d} fill={K.land0} />
                </g>
              ))}
              {clouds &&
                [0, 1, 2, 3].map((i) => (
                  <ellipse key={`c${i}`} cx={-80 + i * 52 + Math.sin(f * 0.02 + i) * 6} cy={-50 + hash(i * 3) * 100} rx={22 + 10 * hash(i)} ry={7} fill={K.cloud} opacity={0.75} />
                ))}
            </g>
          ))}
        </g>
        <circle r={r} fill={`url(#k-et-${id})`} />
        <circle r={r} fill={K.night} opacity={night * 0.75} />
        {cityLights > 0 &&
          Array.from({ length: 22 }, (_, i) => {
            const a = hash(i * 2.1) * TAU;
            const d = r * Math.sqrt(hash(i * 4.7)) * 0.9;
            return <circle key={i} cx={Math.cos(a) * d} cy={Math.sin(a) * d} r={r * 0.025} fill={K.honey} opacity={cityLights * (0.6 + 0.4 * Math.sin(f * 0.2 + i))} />;
          })}
      </g>
      <g transform={`rotate(${deg})`} opacity={1 - night}>
        <path d={`M${r * Math.cos(-0.9)} ${r * Math.sin(-0.9)} A${r} ${r} 0 0 1 ${r * Math.cos(0.9)} ${r * Math.sin(0.9)}`} stroke="#E6FFFF" strokeWidth={r * 0.05} strokeLinecap="round" fill="none" opacity={0.85} />
      </g>
    </g>
  );
};

/** Planet generik: tiga warna [terang, dasar, gelap], garis-garis, cincin opsional. */
export const Planet: React.FC<{ f: number; x: number; y: number; r: number; c: readonly [string, string, string] | string[]; ring?: boolean; id: string; lightAng?: number }> = ({
  f,
  x,
  y,
  r,
  c,
  ring = false,
  id,
  lightAng = -Math.PI * 0.75,
}) => {
  const deg = (lightAng * 180) / Math.PI;
  return (
    <g transform={`translate(${x} ${y})`}>
      <defs>
        <radialGradient id={`k-pl-${id}`} cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor={c[0]} />
          <stop offset="0.6" stopColor={c[1]} />
          <stop offset="1" stopColor={c[2]} />
        </radialGradient>
        <clipPath id={`k-plc-${id}`}>
          <circle r={r} />
        </clipPath>
      </defs>
      {ring && <ellipse rx={r * 1.8} ry={r * 0.42} fill="none" stroke={c[0]} strokeWidth={r * 0.14} opacity={0.7} transform="rotate(-14)" />}
      <circle r={r} fill={`url(#k-pl-${id})`} />
      <g clipPath={`url(#k-plc-${id})`}>
        {[-0.5, -0.1, 0.35].map((b, i) => (
          <path key={i} d={`M${-r * 1.2} ${b * r} Q0 ${b * r + r * 0.12 * Math.sin(f * 0.03 + i)} ${r * 1.2} ${b * r}`} stroke={c[2]} strokeWidth={r * 0.12} opacity={0.35} fill="none" />
        ))}
        <circle cx={Math.cos(lightAng + Math.PI) * r * 0.6} cy={Math.sin(lightAng + Math.PI) * r * 0.6} r={r} fill={K.night} opacity={0.35} />
      </g>
      {ring && <path d={`M${-r * 1.8} 0 A${r * 1.8} ${r * 0.42} 0 0 0 ${r * 1.8} 0`} fill="none" stroke={c[0]} strokeWidth={r * 0.14} opacity={0.85} transform="rotate(-14)" />}
      <g transform={`rotate(${deg})`}>
        <path d={`M${r * Math.cos(-0.8)} ${r * Math.sin(-0.8)} A${r} ${r} 0 0 1 ${r * Math.cos(0.8)} ${r * Math.sin(0.8)}`} stroke="#FFFFFF" strokeWidth={r * 0.05} strokeLinecap="round" fill="none" opacity={0.7} />
      </g>
    </g>
  );
};

/** Lintasan orbit putus-putus (elips). */
export const Orbit: React.FC<{ x: number; y: number; rx: number; ry: number; o?: number; dashOff?: number; color?: string }> = ({ x, y, rx, ry, o = 0.5, dashOff = 0, color = "#BFD7FF" }) => (
  <ellipse cx={x} cy={y} rx={rx} ry={ry} fill="none" stroke={color} strokeWidth={4} strokeDasharray="4 18" strokeLinecap="round" strokeDashoffset={dashOff} opacity={o} />
);

/** Cincin kejut yang mengembang. t 0..1. */
export const ShockRing: React.FC<{ x: number; y: number; t: number; r0?: number; r1: number; color?: string; w?: number }> = ({ x, y, t, r0 = 0, r1, color = "#FFF1C4", w = 22 }) => {
  if (t <= 0 || t >= 1) return null;
  const r = r0 + (r1 - r0) * t;
  return (
    <g>
      <circle cx={x} cy={y} r={r} fill="none" stroke={color} strokeWidth={w * (1 - t) + 2} opacity={(1 - t) * 0.9} />
      <circle cx={x} cy={y} r={r * 0.92} fill="none" stroke={color} strokeWidth={w * 2 * (1 - t)} opacity={(1 - t) * 0.25} />
    </g>
  );
};

/** Ledakan kilau: bintang empat sudut terlempar keluar. t 0..1. */
export const Burst: React.FC<{ x: number; y: number; t: number; n?: number; dist?: number; color?: string; seed?: number }> = ({ x, y, t, n = 14, dist = 320, color = K.honey, seed = 1 }) => {
  if (t <= 0 || t >= 1) return null;
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        const a = (i / n) * TAU + hash(i + seed) * 0.4;
        const d = dist * (0.5 + 0.5 * hash(i * 3 + seed)) * (1 - (1 - t) * (1 - t));
        const s = (1 - t * 0.7) * (18 + 16 * hash(i * 7 + seed));
        const px = x + Math.cos(a) * d;
        const py = y + Math.sin(a) * d;
        return <path key={i} transform={`translate(${px} ${py}) rotate(${t * 180})`} d={`M0 ${-s} Q0 0 ${s} 0 Q0 0 0 ${s} Q0 0 ${-s} 0 Q0 0 0 ${-s}Z`} fill={i % 3 === 0 ? "#FFFFFF" : color} />;
      })}
    </g>
  );
};

/** Paket cahaya (gelombang + kepala bercahaya) bergerak dari a ke b, t 0..1. */
export const LightPacket: React.FC<{ f: number; a: [number, number]; b: [number, number]; t: number; color?: string; len?: number }> = ({ f, a, b, t, color = K.honey, len = 340 }) => {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const L = Math.hypot(dx, dy);
  const ang = (Math.atan2(dy, dx) * 180) / Math.PI;
  const head = t * L;
  const tail = Math.max(0, head - len);
  const pts: string[] = [];
  for (let s = tail; s <= head; s += 6) {
    const k = (s - tail) / Math.max(1, head - tail);
    pts.push(`${s},${Math.sin(s * 0.05 - f * 0.5) * 34 * k}`);
  }
  return (
    <g transform={`translate(${a[0]} ${a[1]}) rotate(${ang})`}>
      <line x1={0} y1={0} x2={head} y2={0} stroke={color} strokeWidth={3} strokeDasharray="2 16" strokeLinecap="round" opacity={0.5} />
      {pts.length > 1 && <polyline points={pts.join(" ")} fill="none" stroke={color} strokeWidth={13} strokeLinecap="round" strokeLinejoin="round" />}
      {pts.length > 1 && <polyline points={pts.join(" ")} fill="none" stroke="#FFFFFF" strokeWidth={3} strokeLinecap="round" opacity={0.8} />}
      <circle cx={head} cy={0} r={70} fill="url(#k-glow-warm)" />
      <circle cx={head} cy={0} r={16} fill="#FFFFFF" />
    </g>
  );
};

/** Garis-garis kecepatan di belakang benda yang melesat (arah ang derajat). */
export const SpeedLines: React.FC<{ f: number; x: number; y: number; ang: number; o?: number; len?: number }> = ({ f, x, y, ang, o = 1, len = 420 }) => (
  <g transform={`translate(${x} ${y}) rotate(${ang})`} opacity={o}>
    {Array.from({ length: 9 }, (_, i) => {
      const off = (-1 + (2 * i) / 8) * 110;
      const ph = (f * 34 + hash(i) * 400) % 500;
      return <line key={i} x1={-120 - ph} y1={off} x2={-120 - ph - len * (0.4 + 0.6 * hash(i * 3))} y2={off} stroke="#FFFFFF" strokeWidth={6} strokeLinecap="round" opacity={0.55 * (1 - ph / 500)} />;
    })}
  </g>
);

