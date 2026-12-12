import React from "react";
import { C } from "./tokens";
import { rnd } from "./motion";

/** Bintang kilau 4 sudut. life 0..1: tumbuh, berputar, lalu hilang. Dipakai di dalam <svg>. */
export const Sparkle: React.FC<{ x: number; y: number; size: number; life: number; color?: string; rot?: number }> = ({
  x,
  y,
  size,
  life,
  color = "#FFFFFF",
  rot = 0,
}) => {
  if (life <= 0 || life >= 1) return null;
  const s = Math.sin(Math.PI * life);
  const k = size * s;
  const w = k * 0.22;
  const d = `M0 ${-k} Q${w} ${-w} ${k} 0 Q${w} ${w} 0 ${k} Q${-w} ${w} ${-k} 0 Q${-w} ${-w} 0 ${-k}Z`;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot + life * 90})`} opacity={Math.min(1, s * 1.6)}>
      <circle r={k * 0.55} fill={color} opacity={0.25} />
      <path d={d} fill={color} />
      <circle r={k * 0.12} fill="#FFFFFF" />
    </g>
  );
};

/**
 * Hujan kilau di sekitar area (x, y, w, h), mulai di frame `from`, tiap bintang punya
 * hidup sendiri. Deterministik dari seed.
 */
export const SparkleBurst: React.FC<{
  frame: number;
  from: number;
  x: number;
  y: number;
  w: number;
  h: number;
  n?: number;
  seed?: string;
  size?: number;
  color?: string;
  dur?: number;
  repeat?: boolean;
}> = ({ frame, from, x, y, w, h, n = 8, seed = "sp", size = 34, color = "#FFFFFF", dur = 22, repeat = true }) => {
  const items = new Array(n).fill(0).map((_, i) => {
    const delay = rnd(`${seed}d${i}`) * 26;
    const period = 34 + rnd(`${seed}q${i}`) * 20;
    let local = frame - from - delay;
    if (local < 0) return null;
    if (repeat) local = local % period;
    const life = local / dur;
    const cycle = repeat ? Math.floor((frame - from - delay) / period) : 0;
    const px = x + rnd(`${seed}x${i}c${cycle}`) * w;
    const py = y + rnd(`${seed}y${i}c${cycle}`) * h;
    const sz = size * (0.55 + rnd(`${seed}s${i}`) * 0.7);
    return <Sparkle key={i} x={px} y={py} size={sz} life={life} color={i % 3 === 0 ? C.sun : color} rot={rnd(`${seed}r${i}`) * 40} />;
  });
  return <g>{items}</g>;
};
