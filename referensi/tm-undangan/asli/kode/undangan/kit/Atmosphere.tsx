import React from "react";
import { AbsoluteFill } from "remotion";
import { rnd } from "./motion";
import { useTheme } from "./theme";

/**
 * Latar linen gelap di luar kartu + cahaya jendela lembut. `scroll` = posisi kamera (px);
 * latar bergerak 25% saja (paralaks: jauh di bawah kartu).
 */
export const Linen: React.FC<{ scroll: number; frame: number }> = ({ scroll, frame }) => {
  const { c } = useTheme();
  const y = -scroll * 0.25;
  return (
    <AbsoluteFill style={{ backgroundColor: c.backdrop, overflow: "hidden" }}>
      <div
        style={{
          position: "absolute",
          inset: "-200px 0",
          transform: `translateY(${y % 400}px)`,
          backgroundImage:
            "repeating-linear-gradient(0deg, rgba(255,255,255,0.035) 0 1px, transparent 1px 4px), repeating-linear-gradient(90deg, rgba(0,0,0,0.05) 0 1px, transparent 1px 5px)",
        }}
      />
      {/* cahaya jendela miring yang bergeser pelan */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: `radial-gradient(ellipse 70% 45% at ${38 + Math.sin(frame * 0.01) * 4}% ${30 + (y % 600) * 0.01}%, rgba(255,240,210,0.22), rgba(0,0,0,0) 70%)`,
        }}
      />
      <div style={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 45%, ${c.backdropDeep} 120%)` }} />
    </AbsoluteFill>
  );
};

/** Satu kelopak (bentuk tetes melengkung), warna dari tema. */
const PetalShape: React.FC<{ color: string; size: number }> = ({ color, size }) => (
  <svg width={size} height={size} viewBox="-50 -50 100 100" style={{ display: "block", overflow: "visible" }}>
    <path d="M0 -44 C30 -36 40 -2 22 26 C12 42 -12 42 -22 26 C-40 -2 -30 -36 0 -44 Z" fill={color} />
    <path d="M0 -44 C30 -36 40 -2 22 26 C12 42 -12 42 -22 26 C-40 -2 -30 -36 0 -44 Z" fill="url(#petal-shade)" />
    <path d="M0 -30 Q4 0 0 30" stroke="rgba(0,0,0,0.08)" strokeWidth={2} fill="none" />
  </svg>
);

/**
 * Kelopak melayang: tiap kelopak punya kedalaman (0.5 jauh, kecil, buram; 1.5 dekat, besar, buram lensa).
 * Bergoyang, membalik (skalaX = cos), jatuh pelan. Paralaks: makin dekat makin besar geser saat kamera scroll.
 */
export const Petals: React.FC<{ frame: number; scroll: number; count?: number; layer: "back" | "mid" | "front"; opacity?: number }> = ({
  frame,
  scroll,
  count = 14,
  layer,
  opacity = 1,
}) => {
  const { c } = useTheme();
  return (
    <AbsoluteFill style={{ pointerEvents: "none", opacity }}>
      <svg width={0} height={0} style={{ position: "absolute" }}>
        <defs>
          <radialGradient id="petal-shade" cx="0.35" cy="0.3" r="0.9">
            <stop offset="0" stopColor="#fff" stopOpacity={0.45} />
            <stop offset="0.6" stopColor="#fff" stopOpacity={0} />
            <stop offset="1" stopColor="#000" stopOpacity={0.18} />
          </radialGradient>
        </defs>
      </svg>
      {Array.from({ length: count }, (_, i) => {
        const k = `${layer}${i}`;
        const depth = layer === "front" ? 1.15 + rnd(`pd${k}`) * 0.5 : layer === "mid" ? 0.8 + rnd(`pd${k}`) * 0.25 : 0.5 + rnd(`pd${k}`) * 0.4;
        const speed = (0.9 + rnd(`ps${k}`) * 0.9) * depth;
        const span = 2300;
        const y0 = rnd(`py${k}`) * span;
        const y = ((y0 + frame * speed * 1.6 - scroll * 0.18 * depth) % span + span) % span - 190;
        const xr = rnd(`px${k}`);
        // lapis tengah (di atas kartu) hanya di sepertiga kiri/kanan supaya tidak menutup teks
        const x0 = layer !== "back" ? (xr < 0.5 ? xr * 2 * 230 - 20 : 870 + (xr - 0.5) * 2 * 230) : xr * 1080;
        const x = x0 + Math.sin(frame * 0.03 * (0.6 + rnd(`pw${k}`)) + i) * 50 * depth;
        const size = 40 * depth * (0.8 + rnd(`pz${k}`) * 0.5);
        const rot = rnd(`pr${k}`) * 360 + frame * (rnd(`pv${k}`) - 0.5) * 2.2;
        const flip = Math.cos(frame * 0.05 * (0.5 + rnd(`pf${k}`)) + i);
        const blur = layer === "front" ? (depth - 1.1) * 3 : layer === "mid" ? 0 : (1 - depth) * 2;
        const color = c.petal[i % c.petal.length];
        return (
          <div
            key={k}
            style={{
              position: "absolute",
              left: x,
              top: y,
              transform: `rotate(${rot}deg) scaleX(${0.25 + Math.abs(flip) * 0.75})`,
              filter: `blur(${Math.max(0, blur)}px) drop-shadow(0 ${6 * depth}px ${6 * depth}px rgba(0,0,0,0.18))`,
              opacity: layer === "back" ? 0.75 : 0.95,
            }}
          >
            <PetalShape color={color} size={size} />
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
