import React from "react";
import { C } from "./tokens";
import { clamp01, rnd } from "./motion";

/** Satu gelembung busa: lingkaran putih, tepi biru muda, kilap kecil. Dipakai di dalam <svg>. */
export const Bubble: React.FC<{ x: number; y: number; r: number; o?: number }> = ({ x, y, r, o = 1 }) =>
  r <= 0.5 ? null : (
    <g opacity={o}>
      <circle cx={x} cy={y} r={r} fill="#FFFFFF" fillOpacity={0.92} stroke="#BFE6F2" strokeWidth={Math.max(1, r * 0.08)} />
      <circle cx={x + r * 0.15} cy={y + r * 0.2} r={r * 0.75} fill="#E3F6FB" fillOpacity={0.6} />
      <ellipse cx={x - r * 0.35} cy={y - r * 0.38} rx={r * 0.28} ry={r * 0.18} fill="#FFFFFF" transform={`rotate(-30 ${x - r * 0.35} ${y - r * 0.38})`} />
    </g>
  );

/**
 * Gumpalan busa di (x, y) dengan jari-jari R.
 * grow 0..1: busa mengembang (gelembung muncul bergantian dari tengah).
 * pop 0..1: busa pecah (gelembung mengecil bergantian dan hilang).
 */
export const Foam: React.FC<{ x: number; y: number; R: number; grow: number; pop?: number; n?: number; seed?: string; frame?: number }> = ({
  x,
  y,
  R,
  grow,
  pop = 0,
  n = 22,
  seed = "foam",
  frame = 0,
}) => {
  if (grow <= 0 || pop >= 1) return null;
  const bubbles = new Array(n).fill(0).map((_, i) => {
    const a = rnd(`${seed}a${i}`) * Math.PI * 2;
    const d = Math.sqrt(rnd(`${seed}d${i}`)) * R;
    const r0 = R * (0.16 + rnd(`${seed}r${i}`) * 0.24) * (1 - (d / R) * 0.45);
    const order = d / R; // tengah dulu
    const g = clamp01((grow - order * 0.5) / 0.5);
    const pp = clamp01((pop - rnd(`${seed}p${i}`) * 0.6) / 0.4);
    const r = r0 * (g < 1 ? 1 - Math.pow(1 - g, 3) : 1) * (1 - pp) * (1 + Math.sin(frame * 0.2 + i) * 0.04);
    return { x: x + Math.cos(a) * d, y: y + Math.sin(a) * d * 0.8, r, i };
  });
  bubbles.sort((p, q) => p.y - q.y);
  return (
    <g>
      {bubbles.map((b) => (
        <Bubble key={b.i} x={b.x} y={b.y} r={b.r} />
      ))}
    </g>
  );
};

/**
 * Busa di sepanjang garis potong (tepi wipe): gelembung berderet dari (x1,y1) ke (x2,y2),
 * bergoyang kecil, plus garis kilap mint. Dipakai SplitWipe dan transisi.
 */
export const FoamEdge: React.FC<{ x1: number; y1: number; x2: number; y2: number; frame: number; amount?: number; seed?: string; size?: number }> = ({
  x1,
  y1,
  x2,
  y2,
  frame,
  amount = 1,
  seed = "edge",
  size = 34,
}) => {
  if (amount <= 0) return null;
  const len = Math.hypot(x2 - x1, y2 - y1);
  const n = Math.max(6, Math.round(len / (size * 1.1)));
  const items = new Array(n).fill(0).map((_, i) => {
    const t = (i + rnd(`${seed}t${i}`) * 0.6) / n;
    const off = (rnd(`${seed}o${i}`) - 0.5) * size * 1.4;
    const nx = -(y2 - y1) / len;
    const ny = (x2 - x1) / len;
    const r = size * (0.5 + rnd(`${seed}r${i}`) * 0.7) * amount * (1 + Math.sin(frame * 0.25 + i * 1.7) * 0.08);
    return { x: x1 + (x2 - x1) * t + nx * off, y: y1 + (y2 - y1) * t + ny * off, r, i };
  });
  return (
    <g>
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={C.freshLight} strokeWidth={size * 0.9 * amount} strokeLinecap="round" opacity={0.55} />
      {items.map((b) => (
        <Bubble key={b.i} x={b.x} y={b.y} r={b.r} />
      ))}
    </g>
  );
};
