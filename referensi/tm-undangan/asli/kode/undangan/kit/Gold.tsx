import React from "react";
import { useTheme } from "./theme";

/**
 * Emas foil untuk teks HTML: gradien logam + pita kilau (glint) yang bergerak.
 * `glint` = posisi pita 0..1 (pakai glintPos dari motion.ts); di luar 0..1 pita tidak terlihat.
 */
export const useFoilText = (glint: number, angle = 104): React.CSSProperties => {
  const { c } = useTheme();
  const g = c.gold;
  const p = glint * 100;
  const band = `linear-gradient(${angle}deg, rgba(255,255,255,0) ${p - 16}%, ${g[2]} ${p - 5}%, ${c.glint} ${p}%, ${g[2]} ${p + 5}%, rgba(255,255,255,0) ${p + 16}%, rgba(255,255,255,0) ${p + 22}%, rgba(255,250,230,0.55) ${p + 26}%, rgba(255,255,255,0) ${p + 30}%)`;
  const foil = `linear-gradient(${angle + 70}deg, ${g[0]} 0%, ${g[1]} 22%, ${g[2]} 38%, ${g[3]} 55%, ${g[1]} 72%, ${g[2]} 84%, ${g[4]} 100%)`;
  return {
    backgroundImage: `${band}, ${foil}`,
    backgroundSize: "100% 100%, 100% 100%",
    WebkitBackgroundClip: "text",
    backgroundClip: "text",
    color: "transparent",
    WebkitTextFillColor: "transparent",
    // relief tipis: foil sedikit timbul di atas kertas
    filter: `drop-shadow(0 1.5px 0 rgba(60,40,10,0.35)) drop-shadow(0 -0.5px 0 rgba(255,255,255,0.6))`,
  };
};

/** Bintang kilau 4 sudut yang menyala saat pita kilau lewat. Taruh di dalam elemen relative. */
export const Sparkle: React.FC<{ glint: number; x?: number; y?: number; size?: number }> = ({ glint, x = 0.5, y = 0.3, size = 46 }) => {
  const { c } = useTheme();
  const d = Math.abs(glint - x);
  const k = Math.max(0, 1 - d / 0.12);
  if (k <= 0) return null;
  return (
    <svg width={size} height={size} viewBox="-50 -50 100 100" style={{ position: "absolute", left: `calc(${x * 100}% - ${size / 2}px)`, top: `calc(${y * 100}% - ${size / 2}px)`, transform: `scale(${0.3 + k * 0.9}) rotate(${glint * 90}deg)`, opacity: k, overflow: "visible", pointerEvents: "none" }}>
      <path d="M0 -50 C4 -8 8 -4 50 0 C8 4 4 8 0 50 C-4 8 -8 4 -50 0 C-8 -4 -4 -8 0 -50 Z" fill={c.gold[1]} style={{ filter: `drop-shadow(0 0 6px ${c.gold[2]})` }} />
      <circle r={10} fill={c.glint} />
    </svg>
  );
};

export const GoldText: React.FC<{
  glint: number;
  style?: React.CSSProperties;
  children: React.ReactNode;
}> = ({ glint, style, children }) => {
  const foil = useFoilText(glint);
  return <span style={{ display: "inline-block", padding: "0.12em 0.18em", ...foil, ...style }}>{children}</span>;
};

/**
 * <defs> SVG untuk emas: gradien foil `${id}` dan gradien foil+kilau `${id}-glint`.
 * Pakai fill/stroke="url(#id)". Koordinat gradien = kotak objek (objectBoundingBox).
 */
export const GoldDefs: React.FC<{ id: string; glint: number }> = ({ id, glint }) => {
  const { c } = useTheme();
  const g = c.gold;
  const p = glint;
  const stops: [number, string, number][] = [
    [0, g[0], 1],
    [0.22, g[1], 1],
    [0.4, g[2], 1],
    [0.58, g[3], 1],
    [0.78, g[1], 1],
    [1, g[4], 1],
  ];
  return (
    <defs>
      <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
        {stops.map(([o, col], i) => (
          <stop key={i} offset={o} stopColor={col} />
        ))}
      </linearGradient>
      <linearGradient id={`${id}-glint`} x1="0" y1="0.3" x2="1" y2="0.7">
        <stop offset={Math.max(0, Math.min(1, p - 0.14))} stopColor={c.glint} stopOpacity={0} />
        <stop offset={Math.max(0, Math.min(1, p))} stopColor={c.glint} stopOpacity={p > -0.1 && p < 1.1 ? 0.95 : 0} />
        <stop offset={Math.max(0, Math.min(1, p + 0.14))} stopColor={c.glint} stopOpacity={0} />
      </linearGradient>
    </defs>
  );
};
