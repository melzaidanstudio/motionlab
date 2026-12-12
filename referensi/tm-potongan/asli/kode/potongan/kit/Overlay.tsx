/**
 * Lapisan layar: satu kata caption tebal di tengah atas, penghitung langkah kecil,
 * dan transisi lompatan waktu (kilat putih lembut + label "+3 hari").
 */
import React from "react";
import { AbsoluteFill, Easing, interpolate, spring } from "remotion";
import { COND, DISPLAY, PAL } from "./palette";

export type Step = { from: number; to: number; word: string; step?: number; total?: number; tag?: string; tone?: "biasa" | "bahaya" | "aman" };

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** Satu kata tebal (huruf kecil) dengan garis tanah gelap + penghitung langkah "LANGKAH 2/6". */
export const StepCaption: React.FC<{ frame: number; fps: number; steps: Step[]; y?: number; scale?: number }> = ({ frame, fps, steps, y = 1270, scale = 1 }) => {
  const s = steps.find((x) => frame >= x.from && frame < x.to);
  if (!s) return null;
  const local = frame - s.from;
  const pop = spring({ frame: local, fps, config: { damping: 11, stiffness: 170, mass: 0.6 } });
  const out = interpolate(frame, [s.to - 7, s.to], [1, 0], clamp);
  const tone = s.tone ?? "biasa";
  const fill = tone === "bahaya" ? "#FFFFFF" : tone === "aman" ? "#FFFFFF" : "#FFFFFF";
  const stroke = tone === "bahaya" ? "#1D2C3A" : tone === "aman" ? "#1F4A2E" : PAL.ink;
  const chip = tone === "bahaya" ? "#E0533D" : tone === "aman" ? "#3FA463" : PAL.accent;
  const chipInk = tone === "biasa" ? PAL.ink : "#ffffff";
  const size = Math.min(172, 1650 / Math.max(1, s.word.length)) * scale;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div style={{ position: "absolute", top: y * scale, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", opacity: out }}>
        {s.step || s.tag ? (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 14,
              padding: "8px 22px 8px 14px",
              borderRadius: 999,
              background: chip,
              color: chipInk,
              fontFamily: COND,
              fontWeight: 800,
              fontSize: 38 * scale,
              letterSpacing: 3,
              transform: `translateY(${(1 - pop) * -30}px)`,
              opacity: pop,
              boxShadow: "0 6px 18px rgba(0,0,0,0.25)",
            }}
          >
            {s.step ? (
              <span style={{ display: "flex", gap: 6 }}>
                {Array.from({ length: s.total ?? 6 }).map((_, i) => (
                  <span
                    key={i}
                    style={{
                      width: 14 * scale,
                      height: 14 * scale,
                      borderRadius: 99,
                      background: i < (s.step ?? 0) ? chipInk : "transparent",
                      border: `3px solid ${chipInk}`,
                    }}
                  />
                ))}
              </span>
            ) : null}
            <span>{s.step ? `LANGKAH ${s.step}/${s.total ?? 6}` : s.tag}</span>
          </div>
        ) : null}
        <div
          style={{
            marginTop: 10,
            fontFamily: DISPLAY,
            fontSize: size,
            lineHeight: 1,
            color: fill,
            letterSpacing: -2,
            WebkitTextStroke: `${14 * scale}px ${stroke}`,
            paintOrder: "stroke fill",
            textShadow: `0 ${10 * scale}px 0 ${stroke}, 0 ${16 * scale}px 24px rgba(0,0,0,0.35)`,
            transform: `scale(${0.6 + pop * 0.4}) rotate(${(1 - pop) * -4}deg)`,
          }}
        >
          {s.word}
        </div>
      </div>
    </AbsoluteFill>
  );
};

/** Lompatan waktu: kilat putih lembut, garis kecepatan tipis, dan label di bawah caption. */
export const TimeJump: React.FC<{ frame: number; at: number; label: string; y?: number; dur?: number; scale?: number }> = ({ frame, at, label, y = 300, dur = 34, scale = 1 }) => {
  const t = frame - at;
  if (t < -8 || t > dur) return null;
  const flash = interpolate(t, [-8, 0, 7], [0, 0.72, 0], { ...clamp, easing: Easing.inOut(Easing.quad) });
  const lab = interpolate(t, [-2, 6, dur - 8, dur], [0, 1, 1, 0], clamp);
  const sweep = interpolate(t, [-8, 10], [0, 360], clamp);
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 45%, rgba(255,250,235,1) 0%, rgba(255,245,225,0.85) 55%, rgba(255,240,215,0.6) 100%)", opacity: flash }} />
      <div style={{ position: "absolute", top: y * scale, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: lab }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 14,
            padding: "10px 26px 10px 14px",
            borderRadius: 999,
            background: "rgba(36,23,15,0.82)",
            color: "#FFF4DD",
            fontFamily: COND,
            fontWeight: 800,
            fontSize: 40 * scale,
            letterSpacing: 2,
            transform: `translateY(${(1 - lab) * 16}px)`,
          }}
        >
          <svg width={44 * scale} height={44 * scale} viewBox="0 0 44 44">
            <circle cx={22} cy={22} r={18} fill="none" stroke="#FFF4DD" strokeWidth={4} />
            <line x1={22} y1={22} x2={22} y2={9} stroke={PAL.accent} strokeWidth={4} strokeLinecap="round" transform={`rotate(${sweep} 22 22)`} />
            <line x1={22} y1={22} x2={31} y2={22} stroke="#FFF4DD" strokeWidth={4} strokeLinecap="round" transform={`rotate(${sweep / 12} 22 22)`} />
          </svg>
          {label}
        </div>
      </div>
    </AbsoluteFill>
  );
};

/** Vignet halus supaya mata ke tengah dan caption terbaca. */
export const Vignette: React.FC<{ dark?: number }> = ({ dark = 0.28 }) => (
  <AbsoluteFill style={{ pointerEvents: "none", background: `radial-gradient(ellipse at 50% 48%, rgba(0,0,0,0) 55%, rgba(20,12,6,${dark}) 100%)` }} />
);
