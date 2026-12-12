/**
 * EndCard: penutup kuis.
 * - Kartu besar "Berapa skor kamu?" dengan deret pil skor 0/3..3/3 yang menyala bergantian.
 * - `Recap`: daftar jawaban benar tiap soal (pengganti ubin), masuk bergiliran.
 * - `CommentCTA`: panel balon "Tulis di komentar!" dengan titik mengetik dan panah memantul.
 */
import React from "react";
import { Easing, interpolate } from "remotion";
import { C, FONT, LAYOUT } from "./tokens";
import { QuestionCard } from "./QuestionCard";
import { LETTERS, Question } from "./quiz";

type EndProps = { frame: number; t: number; total: number; title?: string };

export const EndCard: React.FC<EndProps> = ({ frame, t, total, title = "Berapa skor kamu?" }) => {
  const enter = interpolate(t, [0, 18], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.back(1.3)) });
  const chips = Array.from({ length: total + 1 }, (_, i) => `${i}/${total}`);
  const lit = Math.floor(Math.max(0, t - 16) / 7) % chips.length;
  return (
    <QuestionCard frame={frame} enter={enter} exit={0} label="SKOR" text="" lights="gold">
      <div style={{ position: "absolute", left: 0, right: 0, top: 62, textAlign: "center", fontFamily: FONT.display, fontSize: 92, color: C.ink, lineHeight: 1 }}>{title}</div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 190, display: "flex", justifyContent: "center", gap: 20 }}>
        {chips.map((c, i) => {
          const on = i === lit && t > 16;
          const k = interpolate(t, [10 + i * 3, 20 + i * 3], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.back(2)) });
          return (
            <div
              key={c}
              style={{
                transform: `scale(${k * (on ? 1.14 : 1)})`,
                padding: "6px 26px 10px",
                borderRadius: 999,
                background: on ? C.gold : C.tile,
                border: `6px solid ${C.outline}`,
                boxShadow: `0 6px 0 ${C.outline}`,
                fontFamily: FONT.display,
                fontSize: 54,
                color: on ? C.ink : "#FFFFFF",
              }}
            >
              {c}
            </div>
          );
        })}
      </div>
    </QuestionCard>
  );
};

/** Daftar jawaban benar, satu baris per soal, di area ubin. */
export const Recap: React.FC<{ frame: number; t: number; questions: Question[] }> = ({ frame, t, questions }) => {
  const L = LAYOUT.tiles;
  const rowH = 112;
  const gap = 16;
  const top = L.y + (L.h * 2 + L.gapY - (rowH * questions.length + gap * (questions.length - 1))) / 2;
  return (
    <>
      {questions.map((q, i) => {
        const k = interpolate(t, [8 + i * 6, 20 + i * 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.back(1.5)) });
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: L.x,
              width: L.w * 2 + L.gapX,
              top: top + i * (rowH + gap) + Math.sin(frame * 0.1 + i) * 2,
              height: rowH,
              transform: `translateX(${(1 - k) * (i % 2 ? 300 : -300)}px)`,
              opacity: k,
              borderRadius: 30,
              background: `linear-gradient(180deg, ${C.tileEdge} 0%, ${C.tile} 70%)`,
              border: `7px solid ${C.outline}`,
              boxShadow: `0 10px 0 ${C.outline}`,
              display: "flex",
              alignItems: "center",
              padding: "0 24px",
              gap: 22,
              boxSizing: "border-box",
            }}
          >
            <div style={{ width: 72, height: 72, borderRadius: 36, background: C.badge, border: `6px solid ${C.outline}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT.display, fontSize: 44, color: C.ink }}>
              {i + 1}
            </div>
            <div style={{ flex: 1, fontFamily: FONT.body, fontWeight: 600, fontSize: 36, color: "#C9CBFF", lineHeight: 1.05, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
              {q.recap ?? q.q}
            </div>
            <div style={{ padding: "4px 22px 8px", borderRadius: 999, background: C.gold, border: `6px solid ${C.outline}`, fontFamily: FONT.display, fontSize: 44, color: C.ink, whiteSpace: "nowrap" }}>
              {LETTERS[q.answer]}. {q.options[q.answer]}
            </div>
          </div>
        );
      })}
    </>
  );
};

/** Panel balon ajakan komentar (di tempat timer / balon kata). */
export const CommentCTA: React.FC<{ frame: number; t: number; line1?: string; line2?: string; x?: number; y?: number; w?: number }> = ({
  frame,
  t,
  line1 = "Tulis di",
  line2 = "komentar!",
  x = 452,
  y = 780,
  w = 580,
}) => {
  const k = interpolate(t, [14, 28], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.back(1.8)) });
  const dots = [0, 1, 2].map((i) => 0.35 + 0.65 * Math.max(0, Math.sin(frame * 0.35 - i * 0.9)));
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: 250, transform: `scale(${k}) rotate(${Math.sin(frame * 0.12) * 1.5}deg)`, transformOrigin: "0% 60%" }}>
      <svg width={w} height={250} viewBox={`0 0 ${w} 250`} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <path d={`M 40 12 H ${w - 40} Q ${w - 8} 12 ${w - 8} 44 V 176 Q ${w - 8} 208 ${w - 40} 208 H 120 L 40 244 L 66 208 H 40 Q 8 208 8 176 V 44 Q 8 12 40 12 Z`} fill={C.outline} transform="translate(0 10)" />
        <path d={`M 40 12 H ${w - 40} Q ${w - 8} 12 ${w - 8} 44 V 176 Q ${w - 8} 208 ${w - 40} 208 H 120 L 40 244 L 66 208 H 40 Q 8 208 8 176 V 44 Q 8 12 40 12 Z`} fill={C.card} stroke={C.outline} strokeWidth={7} strokeLinejoin="round" />
      </svg>
      <div style={{ position: "absolute", left: 40, top: 34, fontFamily: FONT.display, fontSize: 70, lineHeight: 1.0, color: C.ink }}>
        {line1}
        <br />
        <span style={{ color: C.hostTie }}>{line2}</span>
      </div>
      <div style={{ position: "absolute", right: 44, top: 120, display: "flex", gap: 10 }}>
        {dots.map((d, i) => (
          <div key={i} style={{ width: 22, height: 22, borderRadius: 11, background: C.inkSoft, opacity: d, transform: `translateY(${-d * 8}px)` }} />
        ))}
      </div>
    </div>
  );
};
