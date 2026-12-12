import React from "react";
import { AbsoluteFill } from "remotion";
import { C, FONT, BRAND } from "./tokens";

/**
 * Latar: bidang merah muda dengan sinar sunburst etalase yang berputar pelan dari (cx, cy),
 * plus titik-titik "label harga" samar. `pulse` 0..1 menambah terang sesaat (saat slam).
 */
export const Backdrop: React.FC<{ frame: number; cx?: number; cy?: number; pulse?: number; field?: string; deep?: string }> = ({
  frame,
  cx = 540,
  cy = 760,
  pulse = 0,
  field = C.field,
  deep = C.fieldDeep,
}) => {
  const rot = frame * 0.18;
  return (
    <AbsoluteFill style={{ backgroundColor: field, overflow: "hidden" }}>
      <div
        style={{
          position: "absolute",
          left: cx - 1700,
          top: cy - 1700,
          width: 3400,
          height: 3400,
          transform: `rotate(${rot}deg)`,
          background: `repeating-conic-gradient(from 0deg, ${deep} 0deg 7.5deg, transparent 7.5deg 15deg)`,
          opacity: 0.55,
        }}
      />
      {/* cahaya tengah supaya sinar memudar ke pinggir */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at ${cx}px ${cy}px, rgba(255,240,245,${0.32 + pulse * 0.35}) 0px, rgba(255,61,127,0) 760px)`,
        }}
      />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(110,0,40,0.38) 100%)" }} />
    </AbsoluteFill>
  );
};

const Star: React.FC<{ size: number; color: string }> = ({ size, color }) => (
  <svg width={size} height={size} viewBox="-10 -10 20 20" style={{ flex: "none" }}>
    <path d="M0 -10 L2.6 -2.6 L10 0 L2.6 2.6 L0 10 L-2.6 2.6 L-10 0 L-2.6 -2.6 Z" fill={color} />
  </svg>
);

/**
 * Pita berjalan (sale tape): band hitam miring dengan teks yang terus bergeser.
 * Dekoratif, boleh di zona tertutup UI (atas/bawah). `dir` 1 = ke kiri, -1 = ke kanan.
 */
export const Ticker: React.FC<{
  frame: number;
  y: number;
  angle?: number;
  dir?: 1 | -1;
  items?: string[];
  bg?: string;
  fg?: string;
  height?: number;
  speed?: number;
}> = ({ frame, y, angle = -5, dir = 1, items = BRAND.ticker, bg = C.ink, fg = C.acid, height = 110, speed = 6 }) => {
  const unit = (
    <>
      {items.map((s, i) => (
        <React.Fragment key={i}>
          <span style={{ whiteSpace: "nowrap" }}>{s}</span>
          <Star size={height * 0.36} color={fg} />
        </React.Fragment>
      ))}
    </>
  );
  // dua salinan identik; geser -50% = tepat satu salinan, jadi putaran mulus tanpa mengukur teks
  const cycle = speed / 1500;
  const ph = (((frame * cycle * dir) % 1) + 1) % 1;
  return (
    <div
      style={{
        position: "absolute",
        left: -200,
        top: y - height / 2,
        width: 1480,
        height,
        background: bg,
        transform: `rotate(${angle}deg)`,
        overflow: "hidden",
        boxShadow: `0 10px 0 ${C.shadow}`,
      }}
    >
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          height,
          display: "flex",
          transform: `translateX(${-ph * 50}%)`,
        }}
      >
        {[0, 1].map((k) => (
          <div
            key={k}
            style={{
              display: "flex",
              alignItems: "center",
              gap: height * 0.3,
              paddingRight: height * 0.3,
              fontFamily: FONT.display,
              fontSize: height * 0.44,
              color: fg,
              letterSpacing: 2,
              height,
            }}
          >
            {unit}
            {unit}
          </div>
        ))}
      </div>
    </div>
  );
};
