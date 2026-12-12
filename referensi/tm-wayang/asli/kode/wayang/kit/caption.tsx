/**
 * Caption di palang kayu bawah kelir (tidak pernah di atas boneka). Kata muncul satu per satu
 * (naik 10 px + memudar). Kata bisa diberi frame sendiri (`at`) untuk hitungan yang pas dengan aksi.
 */
import React from "react";
import { Easing } from "remotion";
import { ramp } from "../../../core/ease";
import { STAGE } from "./stage";
import { SERIF } from "./fonts";

export type CaptionLine = {
  from: number;
  to: number;
  text: string;
  /** frame munculnya tiap kata (opsional). Tanpa ini: jeda 4 frame per kata. */
  at?: number[];
};

const lineOpacity = (f: number, a: number, b: number, first: boolean, last: boolean, fade = 8) => {
  const inn = first ? 1 : ramp(f, a, a + fade);
  const out = last ? 1 : 1 - ramp(f, b - fade, b);
  return Math.min(inn, out);
};

export const CaptionBar: React.FC<{ f: number; lines: CaptionLine[]; size?: number }> = ({ f, lines, size = 58 }) => (
  <>
    {lines.map((b, i) => {
      const op = lineOpacity(f, b.from, b.to, i === 0, i === lines.length - 1);
      if (op <= 0.001) return null;
      const words = b.text.split(" ");
      const start = b.from + (i === 0 ? 2 : 6);
      // ukuran menyesuaikan panjang kalimat supaya tetap satu baris di palang
      const fs = Math.min(size, Math.round(1750 / Math.max(10, b.text.length)));
      return (
        <div
          key={i}
          style={{
            position: "absolute",
            left: 96,
            right: 96,
            top: STAGE.y1 + 6,
            height: 100,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: fs * 0.24,
            opacity: op,
            fontFamily: SERIF,
            fontStyle: "italic",
            fontWeight: 600,
            fontSize: fs,
            letterSpacing: 0.5,
            whiteSpace: "nowrap",
            color: "#f6dc98",
            textShadow: "0 0 18px rgba(255,190,90,0.35), 0 2px 0 #2a1206",
          }}
        >
          {words.map((w, j) => {
            const a = b.at?.[j] ?? start + j * 4;
            const t = ramp(f, a, a + 10, Easing.out(Easing.cubic));
            const pop = b.at ? 1 + 0.18 * Math.max(0, 1 - Math.abs(f - a - 4) / 6) : 1;
            return (
              <span key={j} style={{ opacity: t, transform: `translateY(${(1 - t) * 10}px) scale(${pop})`, display: "inline-block" }}>
                {w}
              </span>
            );
          })}
        </div>
      );
    })}
  </>
);
