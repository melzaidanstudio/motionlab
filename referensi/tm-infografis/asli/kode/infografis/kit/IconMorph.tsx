import React from "react";
import { C, DISPLAY } from "./tokens";
import { clamp01, lerp } from "./motion";

export type IconId = "koin" | "kalender" | "batang" | "garis" | "mulai";

/** Bentuk luar tiap ikon sebagai jari-jari polar r(theta). Morph = interpolasi jari-jari. */
const squircle = (n: number, s = 0.9) => (th: number) =>
  s * Math.pow(Math.pow(Math.abs(Math.cos(th)), n) + Math.pow(Math.abs(Math.sin(th)), n), -1 / n);
const OUTLINE: Record<IconId, (th: number) => number> = {
  koin: () => 1,
  kalender: squircle(6, 0.86),
  batang: squircle(10, 0.84),
  garis: squircle(3, 0.92),
  mulai: () => 1,
};

const N = 96;
const outlinePath = (a: IconId, b: IconId, t: number, R: number): string => {
  let d = "";
  for (let i = 0; i < N; i++) {
    const th = (i / N) * Math.PI * 2;
    const r = lerp(OUTLINE[a](th), OUTLINE[b](th), t) * R;
    d += `${i === 0 ? "M" : "L"}${(Math.cos(th) * r).toFixed(2)} ${(Math.sin(th) * r).toFixed(2)} `;
  }
  return d + "Z";
};

/** Isi ikon (garis tipis di dalam bentuk). Koordinat -1..1. */
const Glyph: React.FC<{ id: IconId; color: string }> = ({ id, color }) => {
  const sw = 0.13;
  const common = { fill: "none", stroke: color, strokeWidth: sw, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  switch (id) {
    case "koin":
      return (
        <>
          <circle cx={0} cy={0} r={0.62} {...common} strokeWidth={0.08} />
          <text x={0} y={0.2} textAnchor="middle" fontSize={0.62} fontWeight={800} fill={color} fontFamily={DISPLAY}>
            Rp
          </text>
        </>
      );
    case "kalender":
      return (
        <>
          <path d="M-0.86 -0.36 L0.86 -0.36" {...common} />
          <path d="M-0.4 -0.95 L-0.4 -0.62 M0.4 -0.95 L0.4 -0.62" {...common} />
          <text x={0} y={0.5} textAnchor="middle" fontSize={0.7} fontWeight={800} fill={color} fontFamily={DISPLAY}>
            7
          </text>
        </>
      );
    case "batang":
      return <path d="M-0.5 0.55 L-0.5 0.1 M0 0.55 L0 -0.2 M0.5 0.55 L0.5 -0.55" {...common} strokeWidth={0.2} />;
    case "garis":
      return <path d="M-0.6 0.5 L0.6 -0.5 M0.25 -0.5 L0.6 -0.5 L0.6 -0.15" {...common} />;
    case "mulai":
      return <path d="M-0.42 0.02 L-0.12 0.32 L0.48 -0.32" {...common} strokeWidth={0.17} />;
  }
};

/**
 * IconMorph: ikon bulat/kotak yang berubah bentuk dari `from` ke `to` (t 0..1).
 * Bentuk luarnya menggeliat, isinya bersilang pudar, dengan sedikit "pop".
 */
export const IconMorph: React.FC<{ from: IconId; to: IconId; t: number; size: number; color?: string; fill?: string }> = ({
  from,
  to,
  t,
  size,
  color = C.paper,
  fill = C.ink,
}) => {
  const k = clamp01(t);
  const pop = 1 + Math.sin(Math.PI * k) * 0.14;
  const spin = from === to ? 0 : Math.sin(Math.PI * k) * 18;
  return (
    <svg width={size} height={size} viewBox="-1.1 -1.1 2.2 2.2" style={{ overflow: "visible" }}>
      <g transform={`scale(${pop}) rotate(${spin})`}>
        <path d={outlinePath(from, to, k, 1)} fill={fill} />
        <g opacity={1 - k}>
          <Glyph id={from} color={color} />
        </g>
        <g opacity={k}>
          <Glyph id={to} color={color} />
        </g>
      </g>
    </svg>
  );
};
