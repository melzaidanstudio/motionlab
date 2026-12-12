import React from "react";
import { random } from "remotion";
import { flicker } from "./flicker";
import { NEON } from "./fonts";
import { Glow, rectD, Tube } from "./glow";
import { C, hot, mix } from "./palette";

const W = 1080;
const H = 1920;

/** Langit gradasi indigo -> ungu -> magenta di cakrawala, bintang redup yang berkelip pelan. */
export const Sky: React.FC<{ horizon: number; frame: number; id: string; low?: string }> = ({ horizon, frame, id, low = C.skyLow }) => (
  <g>
    <defs>
      <linearGradient id={`sky-${id}`} x1="0" y1="0" x2="0" y2={horizon} gradientUnits="userSpaceOnUse">
        <stop offset="0" stopColor={C.skyTop} />
        <stop offset="0.55" stopColor={C.skyMid} />
        <stop offset="0.9" stopColor={low} />
        <stop offset="1" stopColor={C.skyGlow} />
      </linearGradient>
    </defs>
    <rect x={-200} y={-200} width={W + 400} height={horizon + 200} fill={`url(#sky-${id})`} />
    {Array.from({ length: 40 }, (_, i) => {
      const x = random(`st-x-${i}`) * W;
      const y = random(`st-y-${i}`) * horizon * 0.55;
      const tw = 0.35 + 0.35 * Math.sin(frame * 0.05 + i * 1.7);
      return <circle key={i} cx={x} cy={y} r={1.6 + random(`st-r-${i}`) * 1.6} fill={C.white} opacity={tw} />;
    })}
    {/* garis kabut tipis di dekat cakrawala */}
    {[0.82, 0.9, 0.95].map((t, i) => (
      <rect key={i} x={-200} y={horizon * t} width={W + 400} height={4 + i * 3} fill={C.skyGlow} opacity={0.12 + i * 0.05} />
    ))}
  </g>
);

type Bld = { x: number; w: number; h: number; seed: string };

const makeSkyline = (seed: string, maxH: number, span: number): Bld[] => {
  const out: Bld[] = [];
  let x = 0;
  let i = 0;
  while (x < span) {
    const w = 70 + random(`${seed}-w-${i}`) * 120;
    const h = maxH * (0.35 + random(`${seed}-h-${i}`) * 0.65);
    out.push({ x, w, h, seed: `${seed}-${i}` });
    x += w + 4;
    i++;
  }
  return out;
};

/**
 * Siluet kota jauh: gedung gelap, tepi atas ungu tipis, jendela redup. `shift` menggeser (paralaks),
 * baris gedung berulang tanpa sambungan.
 */
export const Skyline: React.FC<{ horizon: number; seed: string; maxH?: number; shift?: number; frame: number; fill?: string; edge?: string; litChance?: number }> = ({
  horizon,
  seed,
  maxH = 520,
  shift = 0,
  frame,
  fill = C.ink2,
  edge = C.violet,
  litChance = 0.28,
}) => {
  const span = 1800;
  const blds = makeSkyline(seed, maxH, span);
  return (
    <g>
      {blds.map((b) => {
        const x = ((((b.x - shift) % span) + span) % span) - 360;
        if (x > W + 50 || x + b.w < -50) return null;
        const top = horizon - b.h;
        const wins: React.ReactNode[] = [];
        for (let yy = top + 26; yy < horizon - 24; yy += 34) {
          for (let xx = x + 14; xx < x + b.w - 18; xx += 24) {
            const r = random(`${b.seed}-${Math.round(xx - x)}-${Math.round(yy - top)}`);
            if (r < litChance) {
              const slow = r < 0.03 ? 0.5 + 0.5 * Math.sin(frame * 0.04 + r * 300) : 1;
              wins.push(
                <rect key={`${xx}-${yy}`} x={xx} y={yy} width={10} height={14} fill={r < 0.12 ? "#ffcf6b" : "#6fe9ff"} opacity={0.4 * slow} />,
              );
            }
          }
        }
        return (
          <g key={b.seed}>
            <rect x={x} y={top} width={b.w} height={b.h + 2} fill={fill} />
            <path d={`M${x} ${horizon}V${top}H${x + b.w}V${horizon}`} fill="none" stroke={edge} strokeWidth={2} opacity={0.55} />
            {wins}
          </g>
        );
      })}
    </g>
  );
};

/** Gedung depan bergaris tabung neon dengan jendela bercahaya dan lampu antena merah yang berdenyut pelan. */
export const NeonFacade: React.FC<{
  x: number;
  base: number;
  w: number;
  h: number;
  color: string;
  frame: number;
  seed: string;
  windows?: number;
  antenna?: boolean;
}> = ({ x, base, w, h, color, frame, seed, windows = 0.5, antenna = false }) => {
  const top = base - h;
  const wins: React.ReactNode[] = [];
  let k = 0;
  for (let yy = top + 60; yy < base - 140; yy += 90) {
    for (let xx = x + 34; xx < x + w - 70; xx += 80) {
      const r = random(`${seed}-${k++}`);
      if (r < windows) wins.push(<rect key={`${xx}-${yy}`} x={xx} y={yy} width={44} height={56} fill={r < 0.18 ? "#ffcf6b" : mix(color, C.ink, 0.55)} opacity={0.55} />);
    }
  }
  const blink = 0.5 + 0.5 * Math.sin(frame * 0.1);
  return (
    <g>
      <rect x={x} y={top} width={w} height={h} fill={C.ink2} />
      {wins}
      <Glow size="s">
        <Tube d={`M${x + 6} ${base}V${top + 6}H${x + w - 6}V${base}`} color={color} w={5} />
      </Glow>
      {antenna ? (
        <g>
          <path d={`M${x + w * 0.7} ${top}V${top - 120}`} stroke={C.violet} strokeWidth={4} />
          <Glow size="m" opacity={0.3 + 0.7 * blink}>
            <circle cx={x + w * 0.7} cy={top - 124} r={9} fill={C.red} />
          </Glow>
        </g>
      ) : null}
    </g>
  );
};

/**
 * Papan neon bertulisan. Huruf "kaca mati" selalu ada, huruf menyala di atasnya diredupkan oleh kedip.
 * `reveal` (0..1 per huruf) dipakai untuk huruf yang menyala satu per satu.
 */
export const NeonSign: React.FC<{
  x: number;
  y: number;
  text: string;
  size: number;
  color: string;
  frame: number;
  seed: string;
  flick?: boolean;
  box?: string | null;
  anchor?: "start" | "middle" | "end";
  reveal?: number[];
  glow?: "s" | "m" | "l";
  spacing?: number;
  boxPad?: number;
}> = ({ x, y, text, size, color, frame, seed, flick = true, box = null, anchor = "middle", reveal, glow = "m", spacing = 0.04, boxPad = 0.35 }) => {
  const on = flick ? flicker(frame, seed) : 1;
  const estW = text.length * size * 0.56;
  const bx = anchor === "middle" ? x - estW / 2 : anchor === "end" ? x - estW : x;
  const pad = size * boxPad;
  const common = {
    x,
    y,
    fontFamily: NEON,
    fontSize: size,
    textAnchor: anchor,
    letterSpacing: size * spacing,
  } as const;
  const letters = (fill: string) =>
    reveal
      ? text.split("").map((ch, i) => (
          <tspan key={i} fillOpacity={reveal[i] ?? 0} strokeOpacity={reveal[i] ?? 0}>
            {ch}
          </tspan>
        ))
      : text;
  return (
    <g>
      {box ? (
        <g>
          <path d={rectD(bx - pad, y - size * 0.95, estW + pad * 2, size * 1.3, size * 0.22)} fill={C.ink} opacity={0.85} />
          <Glow size="s">
            <Tube d={rectD(bx - pad, y - size * 0.95, estW + pad * 2, size * 1.3, size * 0.22)} color={box} w={Math.max(3, size * 0.05)} on={0.35 + 0.65 * on} />
          </Glow>
        </g>
      ) : null}
      <text {...common} fill="none" stroke={C.glass} strokeWidth={size * 0.06}>
        {text}
      </text>
      <Glow size={glow} opacity={on}>
        <text {...common} fill={color} stroke={color} strokeWidth={size * 0.05}>
          {letters(color)}
        </text>
        <text {...common} fill={hot(color)}>
          {letters(hot(color))}
        </text>
      </Glow>
    </g>
  );
};

/**
 * Lantai grid perspektif di atas aspal basah. `slide` = kamera bergeser ke samping (garis tegak
 * bergeser, titik hilang tetap), `advance` = kamera maju (garis datar mendekat).
 */
export const GridFloor: React.FC<{
  horizon: number;
  vpX?: number;
  slide?: number;
  advance?: number;
  color?: string;
  id: string;
  spacing?: number;
  opacity?: number;
}> = ({ horizon, vpX = W / 2, slide = 0, advance = 0, color = C.magenta, id, spacing = 200, opacity = 0.75 }) => {
  const span = H - horizon;
  const yFar = H + 600;
  const lines: string[] = [];
  const fr = ((advance % 1) + 1) % 1;
  for (let i = 0; i < 26; i++) {
    const d = 0.45 + i * 0.55 - fr * 0.55;
    if (d <= 0.05) continue;
    const y = horizon + (span * 0.55) / d;
    if (y > H + 20 || y < horizon + 3) continue;
    lines.push(`M-400 ${y.toFixed(1)}H${W + 400}`);
  }
  const off = ((slide % spacing) + spacing) % spacing;
  for (let k = -30; k <= 30; k++) {
    const xb = vpX + k * spacing - off;
    const xf = vpX + ((xb - vpX) * (yFar - horizon)) / span;
    lines.push(`M${vpX} ${horizon}L${xf.toFixed(1)} ${yFar}`);
  }
  return (
    <g>
      <defs>
        <linearGradient id={`gf-${id}`} x1="0" y1={horizon} x2="0" y2={H} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="white" stopOpacity={0} />
          <stop offset="0.12" stopColor="white" stopOpacity={0.55} />
          <stop offset="1" stopColor="white" stopOpacity={1} />
        </linearGradient>
        <mask id={`gm-${id}`} maskUnits="userSpaceOnUse" x={-400} y={horizon} width={W + 800} height={span}>
          <rect x={-400} y={horizon} width={W + 800} height={span} fill={`url(#gf-${id})`} />
        </mask>
      </defs>
      <g mask={`url(#gm-${id})`} opacity={opacity}>
        <Glow size="s">
          <path d={lines.join("")} fill="none" stroke={color} strokeWidth={3} />
          <path d={lines.join("")} fill="none" stroke={hot(color)} strokeWidth={1} />
        </Glow>
      </g>
    </g>
  );
};

/** Aspal basah: gradasi gelap dengan pantulan cakrawala magenta. */
export const WetGround: React.FC<{ horizon: number; id: string }> = ({ horizon, id }) => (
  <g>
    <defs>
      <linearGradient id={`wg-${id}`} x1="0" y1={horizon} x2="0" y2={H} gradientUnits="userSpaceOnUse">
        <stop offset="0" stopColor={mix(C.skyLow, C.ink, 0.45)} />
        <stop offset="0.25" stopColor={mix(C.skyMid, C.ink, 0.6)} />
        <stop offset="1" stopColor={C.ink} />
      </linearGradient>
    </defs>
    <rect x={-400} y={horizon} width={W + 800} height={H - horizon + 400} fill={`url(#wg-${id})`} />
  </g>
);

/** Membalik isi ke bawah garis `axis` sebagai pantulan aspal basah (beriak, buram tegak). */
export const Reflect: React.FC<{ axis: number; id: string; opacity?: number; children: React.ReactNode }> = ({ axis, id, opacity = 0.45, children }) => (
  <g>
    <defs>
      <clipPath id={`rc-${id}`}>
        <rect x={-400} y={axis} width={W + 800} height={H} />
      </clipPath>
    </defs>
    <g clipPath={`url(#rc-${id})`}>
      <g opacity={opacity} filter="url(#nb-refl)">
        <g transform={`translate(0 ${2 * axis}) scale(1 -1)`}>{children}</g>
      </g>
    </g>
  </g>
);

/**
 * Hujan: garis miring tipis. `near` = lapisan depan (lebih panjang, lebih terang, sedikit).
 * Warna garis diambil dari palet neon supaya hujan "memantulkan" lampu.
 */
export const Rain: React.FC<{ frame: number; seed?: string; count?: number; near?: boolean; slant?: number; opacity?: number; tint?: string }> = ({
  frame,
  seed = "rain",
  count = 120,
  near = false,
  slant = 0.18,
  opacity = 1,
  tint = "#c9b8ff",
}) => {
  const len = near ? 150 : 70;
  const tints = [tint, C.cyan, C.pink];
  return (
    <g opacity={opacity}>
      {Array.from({ length: count }, (_, i) => {
        const sp = (near ? 70 : 42) + random(`${seed}-s-${i}`) * 20;
        const y = ((random(`${seed}-p-${i}`) * (H + 300) + frame * sp) % (H + 300)) - 150;
        const x0 = random(`${seed}-x-${i}`) * (W + 500) - 100;
        const x = x0 - slant * y;
        const c = tints[Math.floor(random(`${seed}-c-${i}`) * 3)];
        return (
          <line
            key={i}
            x1={x}
            y1={y}
            x2={x + slant * len}
            y2={y - len}
            stroke={c}
            strokeWidth={near ? 3 : 1.6}
            strokeLinecap="round"
            opacity={(near ? 0.5 : 0.32) * (0.6 + 0.4 * random(`${seed}-o-${i}`))}
          />
        );
      })}
    </g>
  );
};

/** Percikan hujan di genangan: elips melebar lalu hilang, siklus 18 frame. */
export const Ripples: React.FC<{ frame: number; seed?: string; count?: number; y0: number; y1: number; color?: string }> = ({
  frame,
  seed = "rip",
  count = 26,
  y0,
  y1,
  color = C.pink,
}) => (
  <g>
    {Array.from({ length: count }, (_, i) => {
      const per = 18;
      const off = Math.floor(random(`${seed}-o-${i}`) * per);
      const cyc = Math.floor((frame + off) / per);
      const t = ((frame + off) % per) / per;
      const x = random(`${seed}-x-${i}-${cyc}`) * W;
      const yy = y0 + random(`${seed}-y-${i}-${cyc}`) * (y1 - y0);
      const depth = (yy - y0) / Math.max(1, y1 - y0);
      const r = (8 + t * 34) * (0.5 + depth);
      return <ellipse key={i} cx={x} cy={yy} rx={r} ry={r * 0.22} fill="none" stroke={color} strokeWidth={2} opacity={(1 - t) * 0.55} />;
    })}
  </g>
);
