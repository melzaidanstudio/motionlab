/**
 * ScoreBar: pelacak kemajuan di atas kartu soal. Pil "SOAL n/total" + jalur dengan bintang per soal.
 * Bintang terisi emas (dengan letupan) saat jawaban soal itu dibuka; soal yang sedang berjalan berdenyut.
 * Juga `ShowSign`: papan nama acara di dinding LED (dekoratif, di atas area teks).
 */
import React from "react";
import { Easing, interpolate } from "remotion";
import { C, FONT, LAYOUT, SHOW } from "./tokens";

type Props = {
  frame: number;
  /** soal yang sedang tampil (0-based); -1 = belum mulai; >= total = selesai. */
  current: number;
  total: number;
  /** frame global saat tiap bintang terisi (jawaban dibuka). */
  fillAt: number[];
  appear?: number;
};

const Star: React.FC<{ size: number; fill: string; stroke?: string }> = ({ size, fill, stroke = C.outline }) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    <path d="M50 6 L62 37 L95 38 L69 58 L79 91 L50 72 L21 91 L31 58 L5 38 L38 37 Z" fill={fill} stroke={stroke} strokeWidth={8} strokeLinejoin="round" />
  </svg>
);

export const ScoreBar: React.FC<Props> = ({ frame, current, total, fillAt, appear = 1 }) => {
  const label = current < 0 ? "SIAP?" : current >= total ? "SELESAI!" : `SOAL ${current + 1}/${total}`;
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top: LAYOUT.score.y,
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        gap: 26,
        opacity: appear,
        transform: `translateY(${(1 - appear) * -40}px)`,
      }}
    >
      <div
        style={{
          padding: "4px 26px 8px",
          borderRadius: 999,
          background: C.tile,
          border: `6px solid ${C.outline}`,
          boxShadow: `0 6px 0 ${C.outline}`,
          fontFamily: FONT.display,
          fontSize: 44,
          color: "#FFFFFF",
          minWidth: 230,
          textAlign: "center",
        }}
      >
        {label}
      </div>
      <div style={{ position: "relative", display: "flex", gap: 18, padding: "6px 22px", borderRadius: 999, background: "rgba(5,7,31,0.55)", border: `5px solid ${C.outline}` }}>
        {Array.from({ length: total }, (_, i) => {
          const since = frame - fillAt[i];
          const filled = since >= 0;
          const pop = filled ? interpolate(since, [0, 6, 14], [0.6, 1.35, 1], { extrapolateRight: "clamp", easing: Easing.out(Easing.quad) }) : 1;
          const active = i === current && !filled;
          const pulse = active ? 1 + Math.sin(frame * 0.25) * 0.08 : 1;
          return (
            <div key={i} style={{ transform: `scale(${pop * pulse}) rotate(${filled ? Math.sin(frame * 0.1 + i) * 6 : 0}deg)` }}>
              <Star size={62} fill={filled ? C.gold : active ? "#5E5CC9" : "#2C2B6E"} />
            </div>
          );
        })}
      </div>
    </div>
  );
};

/** Papan nama acara di dinding LED, bohlam berkedip di tepinya. Dekoratif, di y 150-260. */
export const ShowSign: React.FC<{ frame: number; y?: number }> = ({ frame, y = 160 }) => {
  const wob = Math.sin(frame * 0.06) * 1.5;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, display: "flex", justifyContent: "center", transform: `rotate(${wob}deg)` }}>
      <div
        style={{
          position: "relative",
          padding: "8px 46px 14px",
          borderRadius: 28,
          background: `linear-gradient(180deg, ${C.hostTie} 0%, #B01E66 100%)`,
          border: `7px solid ${C.outline}`,
          boxShadow: `0 10px 0 ${C.outline}, 0 0 40px rgba(255,79,216,0.6)`,
          fontFamily: FONT.display,
          fontSize: 80,
          letterSpacing: 4,
          color: "#FFFFFF",
          textShadow: `0 6px 0 ${C.outline}`,
        }}
      >
        {SHOW.name}
        {Array.from({ length: 14 }, (_, i) => {
          const on = (i + Math.floor(frame / 4)) % 2 === 0;
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: `${4 + i * 7}%`,
                top: -10,
                width: 12,
                height: 12,
                borderRadius: 6,
                background: on ? C.goldLight : "#7A3060",
                boxShadow: on ? `0 0 10px ${C.goldLight}` : "none",
              }}
            />
          );
        })}
      </div>
    </div>
  );
};
