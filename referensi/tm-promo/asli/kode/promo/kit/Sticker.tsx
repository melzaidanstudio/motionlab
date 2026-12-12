import React from "react";
import { C, FONT, STROKE } from "./tokens";
import { slap } from "./motion";

export type StickerShape = "burst" | "scallop" | "circle" | "label";

const burstPath = (r: number, points: number, inner: number) => {
  let d = "";
  for (let i = 0; i < points * 2; i++) {
    const a = (Math.PI * i) / points - Math.PI / 2;
    const rr = i % 2 === 0 ? r : r * inner;
    d += `${i === 0 ? "M" : "L"}${(Math.cos(a) * rr).toFixed(1)} ${(Math.sin(a) * rr).toFixed(1)} `;
  }
  return d + "Z";
};

const scallopPath = (r: number, n: number) => {
  let d = "";
  for (let i = 0; i <= n; i++) {
    const a = (Math.PI * 2 * i) / n;
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    if (i === 0) d += `M${x.toFixed(1)} ${y.toFixed(1)} `;
    else d += `A ${(r * Math.PI) / n} ${(r * Math.PI) / n} 0 0 1 ${x.toFixed(1)} ${y.toFixed(1)} `;
  }
  return d + "Z";
};

/**
 * Sticker: ditempel keras (slap) dari udara: besar dan miring, jatuh, memantul sedikit, bayangannya
 * menyusut saat menempel. Pusat stiker ada di (x, y) induk. `t` = frame sejak ditempel.
 * `lines`: baris teks; baris dengan `big` memakai font display.
 */
export const Sticker: React.FC<{
  t: number;
  x: number;
  y: number;
  size: number;
  shape?: StickerShape;
  rotate?: number;
  fill?: string;
  ink?: string;
  lines: { text: string; big?: boolean; size?: number }[];
  /** putaran pelan sesudah menempel (derajat per frame), untuk stiker burst */
  spin?: number;
}> = ({ t, x, y, size, shape = "burst", rotate = -10, fill = C.acid, ink = C.ink, lines, spin = 0 }) => {
  const s = slap(t);
  if (!s.visible) return null;
  const r = size / 2;
  const d =
    shape === "burst"
      ? burstPath(r, 16, 0.84)
      : shape === "scallop"
        ? scallopPath(r * 0.92, 18)
        : shape === "circle"
          ? `M${-r} 0 A ${r} ${r} 0 1 0 ${r} 0 A ${r} ${r} 0 1 0 ${-r} 0 Z`
          : `M${-r} ${-r * 0.45} L${r} ${-r * 0.45} L${r} ${r * 0.45} L${-r} ${r * 0.45} Z`;
  const sh = 8 + s.lift * 40;
  return (
    <div
      style={{
        position: "absolute",
        left: x - r,
        top: y - r,
        width: size,
        height: size,
        transform: `scale(${s.scale}) rotate(${rotate + s.rot}deg)`,
      }}
    >
      <svg width={size} height={size} viewBox={`${-r} ${-r} ${size} ${size}`} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <g transform={`rotate(${t * spin})`}>
          <path d={d} fill={C.shadow} opacity={0.85 - s.lift * 0.5} transform={`translate(${sh} ${sh})`} />
          <path d={d} fill={fill} stroke={ink} strokeWidth={STROKE} strokeLinejoin="round" />
          {shape !== "label" && <circle r={r * 0.66} fill="none" stroke={ink} strokeWidth={3} strokeDasharray="7 8" opacity={0.55} />}
        </g>
      </svg>
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          color: ink,
          textAlign: "center",
          lineHeight: 1,
        }}
      >
        {lines.map((l, i) => (
          <div
            key={i}
            style={{
              fontFamily: l.big ? FONT.display : FONT.label,
              fontWeight: l.big ? 400 : 700,
              fontSize: l.size ?? (l.big ? size * 0.3 : size * 0.1),
              letterSpacing: l.big ? 0 : 2,
              marginTop: i === 0 ? 0 : size * 0.02,
              whiteSpace: "nowrap",
            }}
          >
            {l.text}
          </div>
        ))}
      </div>
    </div>
  );
};
