import React from "react";
import { AbsoluteFill } from "remotion";
import { C, H, W } from "./tokens";
import type { Cam } from "./motion";

/**
 * Stage: latar hitam pekat + vinyet halus. Semua lapisan Plane di dalamnya.
 */
export const Stage: React.FC<{ children: React.ReactNode; bg?: string }> = ({ children, bg = C.black }) => (
  <AbsoluteFill style={{ backgroundColor: bg, overflow: "hidden", perspective: 1800, perspectiveOrigin: "50% 50%" }}>
    {children}
    <AbsoluteFill
      style={{
        background: "radial-gradient(ellipse 80% 60% at 50% 50%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.55) 100%)",
        pointerEvents: "none",
      }}
    />
  </AbsoluteFill>
);

/**
 * Plane: satu bidang dunia tipografi yang dilihat kamera.
 * depth 1 = bidang utama; depth < 1 = bidang jauh (bergerak lebih pelan, parallax).
 * Anak-anak diletakkan dengan <At x y> dalam koordinat dunia (px).
 */
export const Plane: React.FC<{ cam: Cam; depth?: number; shake?: { x: number; y: number }; children: React.ReactNode; opacity?: number }> = ({
  cam,
  depth = 1,
  shake = { x: 0, y: 0 },
  children,
  opacity = 1,
}) => {
  const z = cam.z * (0.35 + 0.65 * depth);
  const t = `translate(${W / 2 + shake.x * depth}px, ${H / 2 + shake.y * depth}px) rotateX(${cam.tilt}deg) rotate(${cam.r * depth}deg) scale(${z}) translate(${-cam.x * depth}px, ${-cam.y * depth}px)`;
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 0, height: 0, transform: t, transformOrigin: "0 0", opacity }}>
      {children}
    </div>
  );
};

/**
 * At: letakkan anak di titik dunia (x,y). anchor menentukan titik mana dari anak yang jatuh di (x,y):
 * "c" tengah, "bl" kiri-bawah (garis dasar kata duduk di anak tangga), "l" kiri-tengah.
 */
export const At: React.FC<{ x: number; y: number; anchor?: "c" | "bl" | "l" | "bc"; rot?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({
  x,
  y,
  anchor = "c",
  rot = 0,
  children,
  style,
}) => {
  const tr = { c: "-50%, -50%", bl: "0, -100%", l: "0, -50%", bc: "-50%, -100%" }[anchor];
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(${tr}) rotate(${rot}deg)`, whiteSpace: "nowrap", ...style }}>
      {children}
    </div>
  );
};
