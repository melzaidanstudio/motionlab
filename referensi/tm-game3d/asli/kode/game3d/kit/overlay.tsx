/**
 * Lapisan layar gaya Karakter 3D Game:
 * - PopWord: 1-2 kata besar putih bergaris hitam tebal di tengah, masuk dengan pop membesar lalu mantap.
 * - Sfx: kata efek bunyi kecil miring berwarna (Bangers), bergetar sedikit.
 * - Grade: vignette hangat + butir halus seperti tangkapan layar game; blur sapuan untuk whip.
 */
import React from "react";
import { interpolate } from "remotion";
import { CAPTION, SFX } from "./fonts";
import { easeBack, ramp } from "./motion";

const outline = (w: number, color = "#000") => {
  // garis tebal rapi: banyak bayangan melingkar + paint-order stroke
  const out: string[] = [];
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    out.push(`${(Math.cos(a) * w).toFixed(1)}px ${(Math.sin(a) * w).toFixed(1)}px 0 ${color}`);
  }
  return out.join(",");
};

export const PopWord: React.FC<{ f: number; start: number; end: number; text: string; y?: number; size?: number; color?: string; tilt?: number }> = ({
  f,
  start,
  end,
  text,
  y = 1180,
  size = 150,
  color = "#ffffff",
  tilt = 0,
}) => {
  if (f < start || f >= end) return null;
  const pop = interpolate(f, [start, start + 5, start + 9], [0.35, 1.18, 1], { extrapolateRight: "clamp", easing: easeBack });
  const out = 1 - ramp(f, end - 4, end);
  const s = pop * (0.7 + 0.3 * out);
  return (
    <div style={{ position: "absolute", left: 40, right: 40, top: y - size * 0.6, display: "flex", justifyContent: "center", opacity: out }}>
      <div
        style={{
          fontFamily: CAPTION,
          fontWeight: 900,
          fontSize: size,
          lineHeight: 1.0,
          color,
          textAlign: "center",
          letterSpacing: -1,
          WebkitTextStroke: `${Math.round(size * 0.1)}px #000`,
          paintOrder: "stroke fill",
          textShadow: `${outline(size * 0.045)}, 0 ${size * 0.08}px 0 rgba(0,0,0,0.85)`,
          transform: `scale(${s}) rotate(${tilt}deg)`,
          transformOrigin: "50% 60%",
          whiteSpace: "pre-line",
        }}
      >
        {text}
      </div>
    </div>
  );
};

export const Sfx: React.FC<{ f: number; start: number; end: number; text: string; x: number; y: number; size?: number; color?: string; tilt?: number }> = ({
  f,
  start,
  end,
  text,
  x,
  y,
  size = 84,
  color = "#ffd23a",
  tilt = -8,
}) => {
  if (f < start || f >= end) return null;
  const pop = interpolate(f, [start, start + 4, start + 7], [0.2, 1.25, 1], { extrapolateRight: "clamp" });
  const out = 1 - ramp(f, end - 4, end);
  const jit = Math.sin(f * 1.9) * 2.2;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: `translate(-50%,-50%) scale(${pop}) rotate(${tilt + jit}deg)`,
        fontFamily: SFX,
        fontSize: size,
        color,
        opacity: out,
        letterSpacing: 2,
        WebkitTextStroke: `${Math.round(size * 0.09)}px #111`,
        paintOrder: "stroke fill",
        textShadow: `${outline(size * 0.04, "#111")}, 0 ${size * 0.07}px 0 rgba(0,0,0,0.7)`,
        whiteSpace: "nowrap",
      }}
    >
      {text}
    </div>
  );
};

/** Filter SVG untuk blur sapuan horizontal (dipakai lewat style filter: url(#whipblur)). */
export const WhipFilter: React.FC<{ amount: number }> = ({ amount }) => (
  <svg width={0} height={0} style={{ position: "absolute" }}>
    <filter id="whipblur" x="-10%" y="0%" width="120%" height="100%">
      <feGaussianBlur stdDeviation={`${(amount * 38).toFixed(1)} ${(amount * 2).toFixed(1)}`} />
    </filter>
  </svg>
);

export const Grade: React.FC = () => (
  <>
    <div
      style={{
        position: "absolute",
        inset: 0,
        background: "radial-gradient(ellipse 75% 60% at 50% 48%, rgba(0,0,0,0) 55%, rgba(40,20,5,0.42) 100%)",
        mixBlendMode: "multiply",
      }}
    />
    <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(255,214,150,0.10), rgba(255,170,90,0.06))", mixBlendMode: "soft-light" }} />
  </>
);
