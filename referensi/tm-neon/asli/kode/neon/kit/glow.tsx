import React from "react";
import { C, hot } from "./palette";

/**
 * Dasar cahaya neon. Pasang <NeonDefs/> SEKALI di akar komposisi; semua shot memakai id filter ini.
 *
 * - nb-s / nb-m / nb-l : pendar 3 lapis (dekat, sedang, jauh) di atas garis tajam.
 * - nb-ca              : aberasi kromatik (merah ke kiri, biru ke kanan) untuk seluruh frame.
 * - nb-refl            : pantulan di aspal basah (dibelah riak, diburamkan tegak).
 * - nb-soft            : buram lembut untuk kabut dan aura.
 * - g-skin, g-skin-r   : kulit diterangi magenta dari kiri dan cyan dari kanan (atau sebaliknya).
 */
const glowFilter = (id: string, sd: [number, number, number], boost = 1.15) => (
  <filter id={id} x="-60%" y="-60%" width="220%" height="220%" colorInterpolationFilters="sRGB">
    <feGaussianBlur in="SourceGraphic" stdDeviation={sd[0]} result="a" />
    <feGaussianBlur in="SourceGraphic" stdDeviation={sd[1]} result="b" />
    <feGaussianBlur in="SourceGraphic" stdDeviation={sd[2]} result="c0" />
    <feComponentTransfer in="c0" result="c">
      <feFuncA type="linear" slope={boost} />
    </feComponentTransfer>
    <feMerge>
      <feMergeNode in="c" />
      <feMergeNode in="b" />
      <feMergeNode in="a" />
      <feMergeNode in="SourceGraphic" />
    </feMerge>
  </filter>
);

export const NeonDefs: React.FC<{ ca?: number; frame?: number }> = ({ ca = 2.5, frame = 0 }) => (
  <svg width={0} height={0} style={{ position: "absolute" }}>
    <defs>
      {glowFilter("nb-s", [1.5, 5, 12])}
      {glowFilter("nb-m", [3, 10, 26])}
      {glowFilter("nb-l", [5, 18, 48], 1.4)}
      <filter id="nb-ca" x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
        <feColorMatrix in="SourceGraphic" type="matrix" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" result="r" />
        <feOffset in="r" dx={-ca} dy={0} result="r2" />
        <feColorMatrix in="SourceGraphic" type="matrix" values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0" result="g" />
        <feColorMatrix in="SourceGraphic" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0" result="b" />
        <feOffset in="b" dx={ca} dy={0} result="b2" />
        <feBlend in="r2" in2="g" mode="screen" result="rg" />
        <feBlend in="rg" in2="b2" mode="screen" />
      </filter>
      <filter id="nb-refl" x="-10%" y="-10%" width="120%" height="120%" colorInterpolationFilters="sRGB">
        <feTurbulence type="fractalNoise" baseFrequency="0.006 0.12" numOctaves={2} seed={7} result="n" />
        <feOffset in="n" dx={0} dy={(frame * 1.5) % 400} result="n2" />
        <feDisplacementMap in="SourceGraphic" in2="n" scale={46} xChannelSelector="R" yChannelSelector="G" result="d" />
        <feGaussianBlur in="d" stdDeviation="2 10" />
      </filter>
      <filter id="nb-soft" x="-50%" y="-50%" width="200%" height="200%">
        <feGaussianBlur stdDeviation={14} />
      </filter>
      <linearGradient id="g-skin" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#d76a9c" />
        <stop offset="0.5" stopColor="#8b5a88" />
        <stop offset="1" stopColor="#4f73ad" />
      </linearGradient>
      <linearGradient id="g-skin-r" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#4f73ad" />
        <stop offset="0.5" stopColor="#8b5a88" />
        <stop offset="1" stopColor="#d76a9c" />
      </linearGradient>
      <linearGradient id="g-jacket" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#2a1856" />
        <stop offset="1" stopColor="#0f0a2a" />
      </linearGradient>
      <linearGradient id="g-coat" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#1a0d2e" />
        <stop offset="1" stopColor="#3a0f3a" />
      </linearGradient>
    </defs>
  </svg>
);

type GlowSize = "s" | "m" | "l";

/** Bungkus apa saja supaya berpendar. Ukuran pendar ikut skala grup (tokoh besar = pendar besar). */
export const Glow: React.FC<{ size?: GlowSize; opacity?: number; children: React.ReactNode }> = ({
  size = "m",
  opacity = 1,
  children,
}) => (
  <g filter={`url(#nb-${size})`} opacity={opacity}>
    {children}
  </g>
);

/**
 * Tabung neon: garis warna + inti hampir putih di tengahnya. Bungkus dengan <Glow> untuk pendar.
 * `on` 0..1 meredupkan tabung (untuk kedip); tabung mati tetap terlihat sebagai kaca gelap.
 */
export const Tube: React.FC<{
  d: string;
  color: string;
  w?: number;
  on?: number;
  fill?: string;
  core?: boolean;
  dash?: string;
}> = ({ d, color, w = 6, on = 1, fill = "none", core = true, dash }) => (
  <g>
    {fill !== "none" ? <path d={d} fill={fill} /> : null}
    {on < 1 ? <path d={d} fill="none" stroke={C.glass} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={dash} /> : null}
    <g opacity={on}>
      <path d={d} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={dash} />
      {core ? (
        <path d={d} fill="none" stroke={hot(color)} strokeWidth={w * 0.36} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={dash} />
      ) : null}
    </g>
  </g>
);

/** Anggota tubuh: isian gelap tebal dengan tepi neon (dua guratan bertumpuk). */
export const Limb: React.FC<{ d: string; w: number; color: string; fill?: string; edge?: number }> = ({
  d,
  w,
  color,
  fill = C.ink3,
  edge = 7,
}) => (
  <g>
    <path d={d} fill="none" stroke={color} strokeWidth={w + edge} strokeLinecap="round" strokeLinejoin="round" />
    <path d={d} fill="none" stroke={fill} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />
  </g>
);

// ---- jalan pintas bentuk -------------------------------------------------------------------------

export const rectD = (x: number, y: number, w: number, h: number, r = 0): string =>
  r <= 0
    ? `M${x} ${y}H${x + w}V${y + h}H${x}Z`
    : `M${x + r} ${y}H${x + w - r}Q${x + w} ${y} ${x + w} ${y + r}V${y + h - r}Q${x + w} ${y + h} ${x + w - r} ${y + h}H${x + r}Q${x} ${y + h} ${x} ${y + h - r}V${y + r}Q${x} ${y} ${x + r} ${y}Z`;

export const ellD = (cx: number, cy: number, rx: number, ry = rx): string =>
  `M${cx - rx} ${cy}A${rx} ${ry} 0 1 0 ${cx + rx} ${cy}A${rx} ${ry} 0 1 0 ${cx - rx} ${cy}Z`;

export const lineD = (pts: ReadonlyArray<readonly [number, number]>): string =>
  pts.map((p, i) => `${i === 0 ? "M" : "L"}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join("");
