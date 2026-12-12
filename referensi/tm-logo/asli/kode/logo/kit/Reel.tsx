/**
 * Perakit video gabungan: transisi iris (lingkaran membuka dari pusat logo + cincin cahaya)
 * dan label kecil "Gaya 1/3" untuk video yang memamerkan beberapa resep berurutan.
 */
import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { SANS } from "./fonts";
import { Easing } from "remotion";
import { ramp } from "./spec";

export const Iris: React.FC<{ cx: number; cy: number; dur: number; color: string; children: React.ReactNode }> = ({ cx, cy, dur, color, children }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  if (dur <= 0) return <AbsoluteFill>{children}</AbsoluteFill>;
  const maxR = Math.hypot(Math.max(cx, width - cx), Math.max(cy, height - cy)) + 40;
  const t = ramp(frame, 0, dur, Easing.inOut(Easing.cubic));
  const r = t * maxR;
  return (
    <>
      <AbsoluteFill style={{ clipPath: t >= 1 ? undefined : `circle(${r}px at ${cx}px ${cy}px)` }}>{children}</AbsoluteFill>
      {t > 0 && t < 1 ? (
        <div
          style={{
            position: "absolute",
            left: cx - r,
            top: cy - r,
            width: r * 2,
            height: r * 2,
            borderRadius: "50%",
            border: `${6 + 10 * (1 - t)}px solid ${color}`,
            boxShadow: `0 0 40px 10px ${color}aa, inset 0 0 40px 6px ${color}88`,
            boxSizing: "border-box",
            opacity: 1 - t * 0.6,
          }}
        />
      ) : null}
    </>
  );
};

export const StyleTag: React.FC<{ n: number; of: number; text: string; dark: boolean; t: number; accent: string }> = ({ n, of, text, dark, t, accent }) => {
  const { width, height } = useVideoConfig();
  const u = Math.min(width, height) / 1080;
  const top = height > width ? height * 0.155 : 50 * u;
  const fs = 46 * u;
  return (
    <div style={{ position: "absolute", top, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: t, transform: `translateY(${(1 - t) * -24 * u}px)` }}>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: fs * 0.5,
          padding: `${fs * 0.3}px ${fs * 0.7}px ${fs * 0.3}px ${fs * 0.3}px`,
          borderRadius: fs * 2,
          background: dark ? "rgba(255,240,220,0.10)" : "rgba(59,33,22,0.08)",
          border: `${2 * u}px solid ${dark ? "rgba(255,230,200,0.25)" : "rgba(59,33,22,0.18)"}`,
          fontFamily: SANS,
        }}
      >
        <span style={{ background: accent, color: "#1a0f0a", fontWeight: 800, fontSize: fs * 0.8, letterSpacing: fs * 0.05, borderRadius: fs, padding: `${fs * 0.14}px ${fs * 0.45}px` }}>
          {n > 0 ? `GAYA ${n}/${of}` : "OUTRO"}
        </span>
        <span style={{ fontWeight: 700, fontSize: fs, color: dark ? "#f6ead6" : "#3b2116" }}>{text}</span>
      </div>
    </div>
  );
};
