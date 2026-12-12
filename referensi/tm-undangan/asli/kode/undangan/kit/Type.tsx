import React from "react";
import { easeOut, prog } from "./motion";
import { Sparkle, useFoilText } from "./Gold";
import { useTheme } from "./theme";

/** Muncul anggun: naik 24 px, buram ke tajam, tanpa pantul. */
export const Reveal: React.FC<{ frame: number; at: number; dur?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({
  frame,
  at,
  dur = 22,
  children,
  style,
}) => {
  const p = prog(frame, at, at + dur, easeOut);
  return (
    <div style={{ opacity: p, transform: `translateY(${(1 - p) * 24}px)`, filter: `blur(${(1 - p) * 6}px)`, ...style }}>{children}</div>
  );
};

/**
 * Tulisan script yang "ditulis": topeng gradien menyapu kiri ke kanan dengan ujung lembut,
 * ditambah sedikit naik-turun tinta. Pakai untuk nama.
 */
export const WriteOn: React.FC<{
  frame: number;
  at: number;
  dur?: number;
  size: number;
  glint: number;
  gold?: boolean;
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({ frame, at, dur = 30, size, glint, gold = true, children, style }) => {
  const { c, f } = useTheme();
  const p = prog(frame, at, at + dur, (t) => t);
  const edge = p * 130 - 15;
  const mask = `linear-gradient(95deg, #000 ${edge - 10}%, rgba(0,0,0,0) ${edge + 6}%)`;
  const foil = useFoilText(glint);
  return (
    <div
      style={{
        fontFamily: f.script,
        fontSize: size * f.scriptScale,
        lineHeight: 1.15,
        whiteSpace: "nowrap",
        WebkitMaskImage: mask,
        maskImage: mask,
        ...style,
      }}
    >
      <span style={{ position: "relative", display: "inline-block" }}>
        <span style={{ display: "inline-block", padding: "0.1em 0.3em", ...(gold ? foil : { color: c.ink }) }}>{children}</span>
        {gold ? <Sparkle glint={glint} x={0.78} y={0.32} size={size * 0.5} /> : null}
        {gold ? <Sparkle glint={glint} x={0.3} y={0.62} size={size * 0.32} /> : null}
      </span>
    </div>
  );
};

/** Label huruf kapital berjarak (Cinzel/Jost/Marcellus). */
export const Caps: React.FC<{ size?: number; color?: string; spacing?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({
  size = 32,
  color,
  spacing = 0.28,
  children,
  style,
}) => {
  const { c, f } = useTheme();
  return (
    <div style={{ fontFamily: f.caps, fontSize: size, letterSpacing: `${spacing}em`, color: color ?? c.inkSoft, textTransform: "uppercase", fontWeight: 500, ...style }}>
      {children}
    </div>
  );
};

/** Kalimat serif (Cormorant/Playfair), miring untuk sapaan. */
export const Serif: React.FC<{ size?: number; italic?: boolean; color?: string; children: React.ReactNode; style?: React.CSSProperties }> = ({
  size = 48,
  italic = false,
  color,
  children,
  style,
}) => {
  const { c, f } = useTheme();
  return (
    <div style={{ fontFamily: f.serif, fontSize: size, fontStyle: italic ? "italic" : "normal", fontWeight: 500, fontVariantNumeric: "lining-nums", color: color ?? c.ink, lineHeight: 1.3, ...style }}>
      {children}
    </div>
  );
};

/** Garis foil horizontal dengan belah ketupat di tengah, digambar dari tengah ke luar. */
export const FoilRule: React.FC<{ frame: number; at: number; width: number; glint: number }> = ({ frame, at, width, glint }) => {
  const p = prog(frame, at, at + 26);
  const foil = useFoilText(glint, 90);
  const half = (width / 2 - 22) * p;
  const bar: React.CSSProperties = { position: "absolute", top: 10, height: 2.5, width: half, backgroundImage: foil.backgroundImage, filter: foil.filter };
  return (
    <div style={{ position: "relative", width, height: 22, margin: "0 auto" }}>
      <div style={{ ...bar, right: width / 2 + 16 }} />
      <div style={{ ...bar, left: width / 2 + 16 }} />
      <div
        style={{
          position: "absolute",
          left: width / 2 - 8,
          top: 3,
          width: 16,
          height: 16,
          transform: `rotate(45deg) scale(${p})`,
          backgroundImage: foil.backgroundImage,
          filter: foil.filter,
        }}
      />
    </div>
  );
};
