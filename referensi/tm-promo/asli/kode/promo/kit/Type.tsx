import React from "react";
import { C, FONT, BRAND, STROKE } from "./tokens";
import { clamp01, pop } from "./motion";

/**
 * SlamText: kata besar yang menghantam layar: mulai 2.6x dan miring, jatuh ke 1x dengan lewat-batas.
 * Teks display bergaris luar tinta dengan bayangan cetak geser.
 */
export const SlamText: React.FC<{
  t: number;
  text: string;
  size: number;
  color?: string;
  outline?: string;
  shadow?: string;
  rotate?: number;
  from?: number;
  style?: React.CSSProperties;
}> = ({ t, text, size, color = C.paper, outline = C.ink, shadow = C.shadow, rotate = -4, from = 2.6, style }) => {
  if (t < 0) return null;
  const s = pop(t, 10, 260);
  const scale = from + (1 - from) * s;
  const d = size * 0.06;
  return (
    <div
      style={{
        position: "relative",
        fontFamily: FONT.display,
        fontSize: size,
        lineHeight: 1,
        whiteSpace: "nowrap",
        transform: `scale(${scale}) rotate(${rotate * s}deg)`,
        opacity: clamp01(t / 3),
        ...style,
      }}
    >
      <span style={{ position: "absolute", left: d, top: d, color: shadow, WebkitTextStroke: `${size * 0.07}px ${shadow}` }}>{text}</span>
      <span style={{ position: "absolute", left: 0, top: 0, color: outline, WebkitTextStroke: `${size * 0.07}px ${outline}` }}>{text}</span>
      <span style={{ position: "relative", color }}>{text}</span>
    </div>
  );
};

/**
 * MarkerNote: tulisan spidol yang "ditulis" kiri ke kanan (dibuka dengan klip),
 * opsional garis bawah coretan. `t` = frame sejak mulai, `dur` = lama menulis.
 */
export const MarkerNote: React.FC<{
  t: number;
  text: string;
  size: number;
  color?: string;
  dur?: number;
  rotate?: number;
  underline?: boolean;
  shadow?: string;
}> = ({ t, text, size, color = C.acid, dur = 14, rotate = -3, underline = false, shadow = C.ink }) => {
  if (t < 0) return null;
  const p = clamp01(t / dur);
  const u = clamp01((t - dur) / 8);
  return (
    <div style={{ position: "relative", display: "inline-block", transform: `rotate(${rotate}deg)` }}>
      <div
        style={{
          fontFamily: FONT.hand,
          fontSize: size,
          lineHeight: 1.15,
          color,
          whiteSpace: "nowrap",
          clipPath: `inset(-20% ${(1 - p) * 100}% -20% -5%)`,
          textShadow: `${size * 0.05}px ${size * 0.05}px 0 ${shadow}`,
        }}
      >
        {text}
      </div>
      {underline && (
        <svg width="100%" height={size * 0.3} viewBox="0 0 100 10" preserveAspectRatio="none" style={{ position: "absolute", left: 0, bottom: -size * 0.18, overflow: "visible" }}>
          <path d="M2 6 Q30 2 60 5 T98 4" fill="none" stroke={color} strokeWidth={2.2} strokeLinecap="round" strokeDasharray={110} strokeDashoffset={110 * (1 - u)} vectorEffect="non-scaling-stroke" style={{ strokeWidth: size * 0.09 }} />
        </svg>
      )}
    </div>
  );
};

/** Ikon lemari dua pintu (logo toko). */
export const WardrobeIcon: React.FC<{ size: number; open?: number }> = ({ size, open = 0 }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" style={{ overflow: "visible" }}>
    <rect x={14} y={8} width={72} height={80} rx={6} fill={C.paper} stroke={C.ink} strokeWidth={7} />
    <path d="M50 8 L50 88" stroke={C.ink} strokeWidth={6} />
    <rect x={14} y={8} width={36 * (1 - open * 0.6)} height={80} rx={4} fill={C.acid} stroke={C.ink} strokeWidth={6} />
    <circle cx={42} cy={48} r={4} fill={C.ink} />
    <circle cx={58} cy={48} r={4} fill={C.ink} />
    <path d="M20 88 L20 96 M80 88 L80 96" stroke={C.ink} strokeWidth={7} strokeLinecap="round" />
  </svg>
);

/** Logo toko: ikon lemari + nama + tagline. `pop` 0..1 untuk animasi masuk. */
export const StoreLogo: React.FC<{ size?: number; t?: number; light?: boolean; tagline?: boolean }> = ({ size = 1, t = 99, light = false, tagline = true }) => {
  const s = pop(t, 10, 200);
  if (t < 0) return null;
  const ink = light ? C.paper : C.ink;
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 16 * size, transform: `scale(${s})`, transformOrigin: "left center" }}>
      <div style={{ background: C.paper, borderRadius: 14 * size, border: `${STROKE - 1}px solid ${C.ink}`, padding: 6 * size, display: "flex" }}>
        <WardrobeIcon size={58 * size} />
      </div>
      <div>
        <div style={{ fontFamily: FONT.display, fontSize: 40 * size, color: ink, lineHeight: 1, whiteSpace: "nowrap" }}>{BRAND.name}</div>
        {tagline && (
          <div style={{ fontFamily: FONT.label, fontWeight: 700, fontSize: 22 * size, color: ink, opacity: 0.85, letterSpacing: 2, marginTop: 6 * size, whiteSpace: "nowrap" }}>
            {BRAND.tagline.toUpperCase()}
          </div>
        )}
      </div>
    </div>
  );
};
