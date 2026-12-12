/**
 * AnswerTile: satu ubin jawaban A-D (grid 2x2 dari LAYOUT.tiles).
 * idle = biru malam dengan lencana huruf kuning; correct = berubah emas, membesar, lencana jadi centang;
 * wrong = meredup, mengecil sedikit, huruf abu-abu dengan silang.
 */
import React from "react";
import { Easing, interpolate } from "remotion";
import { C, FONT, LAYOUT } from "./tokens";
import { Letter } from "./quiz";

type Props = {
  frame: number;
  index: number;
  letter: Letter;
  text: string;
  /** frame lokal soal (0 = awal soal). */
  t: number;
  /** frame lokal saat ubin mulai masuk. */
  enterAt: number;
  state: "idle" | "correct" | "wrong";
  /** frame sejak jawaban dibuka (negatif = belum). */
  sinceReveal: number;
  exit: number;
};

export const tileBox = (index: number) => {
  const L = LAYOUT.tiles;
  const col = index % 2;
  const row = Math.floor(index / 2);
  return { x: L.x + col * (L.w + L.gapX), y: L.y + row * (L.h + L.gapY), w: L.w, h: L.h };
};

export const AnswerTile: React.FC<Props> = ({ frame, index, letter, text, t, enterAt, state, sinceReveal, exit }) => {
  const b = tileBox(index);
  const enter = interpolate(t, [enterAt, enterAt + 12], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.back(1.6)) });
  const r = Math.max(0, sinceReveal);
  const revealed = sinceReveal >= 0;
  const pop = revealed && state === "correct" ? interpolate(r, [0, 6, 14], [1, 1.12, 1.06], { extrapolateRight: "clamp", easing: Easing.out(Easing.quad) }) : 1;
  const dimT = revealed && state === "wrong" ? interpolate(r, [0, 10], [0, 1], { extrapolateRight: "clamp" }) : 0;
  const goldT = revealed && state === "correct" ? interpolate(r, [0, 5], [0, 1], { extrapolateRight: "clamp" }) : 0;
  const scale = pop * (1 - dimT * 0.05);
  const rotY = (1 - enter) * 90 * (index % 2 ? 1 : -1) + exit * 90 * (index % 2 ? -1 : 1);
  const bob = state === "correct" && revealed ? Math.sin(frame * 0.3) * 3 : Math.sin(frame * 0.09 + index) * 2;
  const isGold = goldT > 0.5;

  return (
    <div
      style={{
        position: "absolute",
        left: b.x,
        top: b.y + bob,
        width: b.w,
        height: b.h,
        perspective: 1200,
        opacity: Math.min(1, enter * 2),
        filter: dimT > 0 ? `brightness(${1 - dimT * 0.32}) saturate(${1 - dimT * 0.75})` : undefined,
        zIndex: state === "correct" && revealed ? 5 : 1,
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          transform: `rotateY(${rotY}deg) scale(${scale})`,
          borderRadius: 36,
          background: isGold ? `linear-gradient(180deg, ${C.goldLight} 0%, ${C.gold} 55%, ${C.goldDeep} 100%)` : `linear-gradient(180deg, ${C.tileEdge} 0%, ${C.tile} 60%)`,
          border: `7px solid ${C.outline}`,
          boxShadow: isGold
            ? `0 12px 0 ${C.outline}, 0 0 ${40 + Math.sin(frame * 0.4) * 12}px ${C.goldLight}`
            : `0 12px 0 ${C.outline}`,
          display: "flex",
          alignItems: "center",
          gap: 22,
          padding: "0 24px",
          boxSizing: "border-box",
        }}
      >
        {/* kilau atas */}
        <div style={{ position: "absolute", left: 22, right: 22, top: 10, height: 26, borderRadius: 20, background: "rgba(255,255,255,0.22)" }} />
        <div
          style={{
            flex: "0 0 auto",
            width: 96,
            height: 96,
            borderRadius: 48,
            background: isGold ? C.ok : dimT > 0.3 ? C.dim : C.badge,
            border: `6px solid ${C.outline}`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontFamily: FONT.display,
            fontSize: 58,
            color: dimT > 0.3 ? "#9A9ABF" : C.ink,
            boxShadow: `0 5px 0 ${C.outline}`,
            position: "relative",
          }}
        >
          {isGold ? (
            <svg width={60} height={60} viewBox="0 0 60 60">
              <path d="M 10 32 L 25 46 L 50 14" stroke={C.outline} strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" fill="none" />
              <path d="M 10 32 L 25 46 L 50 14" stroke="#FFFFFF" strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" fill="none" />
            </svg>
          ) : (
            letter
          )}
        </div>
        <div
          style={{
            fontFamily: FONT.body,
            fontWeight: 700,
            fontSize: text.length > 11 ? 46 : 54,
            lineHeight: 1.0,
            color: isGold ? C.ink : C.tileText,
            textShadow: isGold ? "none" : `0 4px 0 ${C.outline}`,
          }}
        >
          {text}
        </div>
      </div>
    </div>
  );
};
