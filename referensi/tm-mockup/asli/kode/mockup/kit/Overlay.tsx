/**
 * Lapisan video di luar HP:
 * - Backdrop: latar gelap bergradasi, dua cahaya lembut yang bergeser, untaian benang rajut melayang
 *   (motif merek; ganti `strands` atau matikan untuk merek lain), kisi titik halus.
 * - Caption: satu kalimat besar di atas HP (y 290-430), dengan nomor langkah opsional.
 * - CtaButton: tombol ajakan besar dengan tap.
 */
import React from "react";
import { AbsoluteFill, Easing, interpolate } from "remotion";
import { SANS, SERIF, THEME } from "./tokens";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

export const Backdrop: React.FC<{ frame: number; strands?: boolean; glowShift?: number }> = ({ frame, strands = true, glowShift = 0 }) => {
  const gx = 50 + Math.sin(frame * 0.012) * 10 + glowShift * 20;
  const gy = 42 + Math.cos(frame * 0.01) * 6;
  const yarnPath = (k: number) => {
    const y0 = 260 + k * 640;
    const o = Math.sin(frame * 0.02 + k * 2) * 40;
    return `M-80,${y0 + o} C240,${y0 - 160 - o} 520,${y0 + 200 + o} 760,${y0 + 20} S1080,${y0 - 120 - o} 1180,${y0 + 60}`;
  };
  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, ${THEME.bgTop}, ${THEME.bgBottom})` }}>
      <AbsoluteFill style={{ background: `radial-gradient(60% 40% at ${gx}% ${gy}%, ${THEME.glowA}88, transparent 70%)` }} />
      <AbsoluteFill style={{ background: `radial-gradient(40% 26% at ${100 - gx * 0.6}% 88%, ${THEME.glowB}33, transparent 70%)` }} />
      <AbsoluteFill style={{ backgroundImage: "radial-gradient(rgba(255,255,255,0.07) 2px, transparent 2.5px)", backgroundSize: "36px 36px", backgroundPosition: `0 ${-frame * 0.4}px` }} />
      {strands ? (
        <svg width="1080" height="1920" style={{ position: "absolute", inset: 0 }}>
          {[0, 1, 2].map((k) => (
            <g key={k} opacity={0.22}>
              <path d={yarnPath(k)} fill="none" stroke={THEME.yarn} strokeWidth="16" strokeLinecap="round" />
              <path d={yarnPath(k)} fill="none" stroke={THEME.bgTop} strokeWidth="5" strokeDasharray="10 14" strokeDashoffset={-frame * 1.2} strokeLinecap="round" />
            </g>
          ))}
        </svg>
      ) : null}
    </AbsoluteFill>
  );
};

type CaptionProps = { frame: number; from: number; to: number; text: string; step?: string; y?: number; size?: number };

/** Kata demi kata naik masuk, keluar memudar. */
export const Caption: React.FC<CaptionProps> = ({ frame, from, to, text, step, y = 300, size = 70 }) => {
  if (frame < from || frame > to) return null;
  const out = interpolate(frame, [to - 8, to], [1, 0], clamp);
  const words = text.split(" ");
  const stepIn = interpolate(frame, [from, from + 10], [0, 1], { ...clamp, easing: Easing.out(Easing.back(2)) });
  return (
    <div style={{ position: "absolute", left: 0, top: y, width: 1080, display: "flex", justifyContent: "center", alignItems: "center", gap: 22, opacity: out }}>
      {step ? (
        <div style={{ width: 84, height: 84, borderRadius: 42, background: THEME.accent, color: THEME.accentInk, fontFamily: SANS, fontWeight: 800, fontSize: 46, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${stepIn})`, flexShrink: 0 }}>
          {step}
        </div>
      ) : null}
      <div style={{ fontFamily: SERIF, fontWeight: 600, fontSize: size, color: THEME.caption, letterSpacing: -1, lineHeight: 1.05, display: "flex", flexWrap: "wrap", gap: "0 0.26em", textShadow: "0 4px 24px rgba(10,4,14,0.6)" }}>
        {words.map((w, i) => {
          const t = interpolate(frame, [from + 2 + i * 3, from + 12 + i * 3], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
          return (
            <span key={i} style={{ display: "inline-block", opacity: t, transform: `translateY(${(1 - t) * 30}px)` }}>
              {w}
            </span>
          );
        })}
      </div>
    </div>
  );
};

export const CtaButton: React.FC<{ frame: number; from: number; text: string; sub?: string; tapAt?: number; y?: number }> = ({ frame, from, text, sub, tapAt, y = 1330 }) => {
  if (frame < from) return null;
  const t = interpolate(frame, [from, from + 16], [0, 1], { ...clamp, easing: Easing.out(Easing.back(1.6)) });
  const press = tapAt ? interpolate(frame, [tapAt - 4, tapAt, tapAt + 8], [0, 1, 0], clamp) : 0;
  const ring = tapAt ? interpolate(frame, [tapAt, tapAt + 22], [0, 1], clamp) : 0;
  const subT = interpolate(frame, [from + 10, from + 22], [0, 1], clamp);
  return (
    <div style={{ position: "absolute", left: 0, top: y, width: 1080, display: "flex", flexDirection: "column", alignItems: "center" }}>
      <div style={{ position: "relative", transform: `scale(${t * (1 - press * 0.06)})` }}>
        {ring > 0 && ring < 1 ? (
          <div style={{ position: "absolute", inset: -30 * ring, borderRadius: 80, border: `6px solid ${THEME.accent}`, opacity: 1 - ring }} />
        ) : null}
        <div style={{ padding: "0 54px", height: 128, borderRadius: 64, background: THEME.accent, color: THEME.accentInk, fontFamily: SANS, fontWeight: 800, fontSize: 52, display: "flex", alignItems: "center", gap: 20, boxShadow: "0 18px 40px rgba(0,0,0,0.4)" }}>
          {text}
          <svg width="44" height="44" viewBox="0 0 24 24">
            <path d="M5,12 H19 M13,6 L19,12 L13,18" fill="none" stroke={THEME.accentInk} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
      </div>
      {sub ? <div style={{ marginTop: 26, fontFamily: SANS, fontWeight: 700, fontSize: 36, color: THEME.captionSoft, opacity: subT }}>{sub}</div> : null}
    </div>
  );
};
