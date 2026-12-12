/**
 * Teks layar gaya Mainan Kayu: papan kayu kecil bercat (seperti papan nama mainan) dengan huruf Fredoka
 * tebal berwarna cat, muncul dengan "pop" memantul seperti mainan diletakkan. Plus deret manik penghitung.
 * Semua posisi di y 300-1500 (aman untuk caption), ukuran huruf terbaca di layar HP.
 */
import React from "react";
import { interpolate } from "remotion";
import { ROUND } from "./fonts";
import { easeBack, ramp } from "./motion";

const plankBg = (tone = "#f2d6ab") =>
  [
    "repeating-linear-gradient(92deg, rgba(150,95,45,0.0) 0px, rgba(150,95,45,0.0) 9px, rgba(150,95,45,0.16) 10px, rgba(150,95,45,0.0) 12px)",
    "repeating-linear-gradient(88deg, rgba(255,240,215,0.0) 0px, rgba(255,240,215,0.0) 23px, rgba(255,240,215,0.35) 26px, rgba(255,240,215,0.0) 30px)",
    "radial-gradient(ellipse 30% 14% at 72% 40%, rgba(160,100,50,0.18), rgba(160,100,50,0) 70%)",
    `linear-gradient(180deg, ${tone}, #e6c08c)`,
  ].join(",");

/** Pop memantul: 0 sebelum mulai, membesar lewat 1, menyusut hilang di akhir. */
export const popScale = (f: number, start: number, end: number) => {
  const inn = interpolate(f, [start, start + 10], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: easeBack });
  const out = 1 - ramp(f, end - 7, end);
  return inn * out;
};

/** Papan kayu berisi kata besar, misalnya "Satu!". */
export const WordPlaque: React.FC<{
  f: number;
  start: number;
  end: number;
  text: string;
  color: string;
  y: number;
  size?: number;
  digit?: string;
  tilt?: number;
  small?: string; // baris kecil di atas kata
}> = ({ f, start, end, text, color, y, size = 150, digit, tilt = -3, small }) => {
  const s = popScale(f, start, end);
  if (s <= 0.001) return null;
  const wig = Math.sin((f - start) * 0.25) * 1.2 * Math.exp(-(f - start) * 0.05);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, display: "flex", justifyContent: "center" }}>
      <div
        style={{
          transform: `scale(${s}) rotate(${tilt + wig}deg)`,
          transformOrigin: "50% 80%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          padding: small ? "18px 54px 26px" : "14px 56px 22px",
          borderRadius: 54,
          background: plankBg(),
          border: "7px solid #b07a43",
          boxShadow: "0 16px 0 #8f5c2e, 0 30px 46px rgba(70,40,10,0.35), inset 0 4px 0 rgba(255,250,235,0.7)",
        }}
      >
        {small ? (
          <div style={{ fontFamily: ROUND, fontWeight: 600, fontSize: 52, color: "#7a4a24", lineHeight: 1.1, marginBottom: 2 }}>{small}</div>
        ) : null}
        <div style={{ display: "flex", alignItems: "center", gap: 28 }}>
          {digit ? (
            <div
              style={{
                width: size * 0.95,
                height: size * 0.95,
                borderRadius: "50%",
                background: `radial-gradient(circle at 35% 30%, rgba(255,255,255,0.45), rgba(255,255,255,0) 45%), ${color}`,
                boxShadow: "inset 0 -8px 0 rgba(0,0,0,0.18), 0 6px 0 rgba(90,50,20,0.35)",
                color: "#fff",
                fontFamily: ROUND,
                fontWeight: 700,
                fontSize: size * 0.72,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                lineHeight: 1,
              }}
            >
              {digit}
            </div>
          ) : null}
          <div
            style={{
              fontFamily: ROUND,
              fontWeight: 700,
              fontSize: size,
              lineHeight: 1.05,
              color,
              textShadow: "0 5px 0 rgba(90,50,20,0.25)",
              whiteSpace: "nowrap",
            }}
          >
            {text}
          </div>
        </div>
      </div>
    </div>
  );
};

/** Deret 5 manik penghitung. `count` = sudah terisi; `filledAt[i]` = frame manik i terisi (untuk pop). */
export const BeadCounter: React.FC<{
  f: number;
  y: number;
  colors: string[];
  filledAt: number[];
  flashAt?: number[]; // frame tiap manik menyala lagi (hitung ulang)
  show: number; // 0..1
}> = ({ f, y, colors, filledAt, flashAt, show }) => {
  if (show <= 0.001) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top: y,
        display: "flex",
        justifyContent: "center",
        opacity: show,
        transform: `translateY(${(1 - show) * -40}px)`,
      }}
    >
      <div
        style={{
          display: "flex",
          gap: 18,
          padding: "16px 26px",
          borderRadius: 70,
          background: plankBg("#e9c48f"),
          border: "6px solid #a86f3a",
          boxShadow: "0 10px 0 #855328, 0 22px 30px rgba(70,40,10,0.3)",
        }}
      >
        {colors.map((c, i) => {
          const on = f >= filledAt[i];
          const pop = on ? interpolate(f, [filledAt[i], filledAt[i] + 10], [0.4, 1], { extrapolateRight: "clamp", easing: easeBack }) : 1;
          const fl = flashAt ? Math.max(0, 1 - Math.abs(f - flashAt[i]) / 7) : 0;
          return (
            <div
              key={i}
              style={{
                width: 104,
                height: 104,
                borderRadius: "50%",
                transform: `scale(${pop * (1 + fl * 0.28)}) translateY(${-fl * 16}px)`,
                background: on ? `radial-gradient(circle at 35% 30%, rgba(255,255,255,0.5), rgba(255,255,255,0) 45%), ${c}` : "rgba(255,245,225,0.55)",
                border: on ? "none" : "5px dashed rgba(140,90,45,0.55)",
                boxSizing: "border-box",
                boxShadow: on ? "inset 0 -7px 0 rgba(0,0,0,0.18), 0 5px 0 rgba(90,50,20,0.35)" : "none",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontFamily: ROUND,
                fontWeight: 700,
                fontSize: 70,
                color: on ? "#fff" : "rgba(140,90,45,0.55)",
              }}
            >
              {i + 1}
            </div>
          );
        })}
      </div>
    </div>
  );
};
