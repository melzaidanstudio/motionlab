/**
 * QuestionCard: kartu soal krem dengan bingkai lampu bohlam (marquee) yang berkejaran.
 * Masuk dengan berputar dari bawah (rotateX), keluar berputar ke atas. Lencana "SOAL n" menempel di tepi atas.
 */
import React from "react";
import { C, FONT, LAYOUT } from "./tokens";

type Props = {
  frame: number;
  /** 0..1 masuk (boleh lewat 1 sedikit: easing back). */
  enter: number;
  /** 0..1 keluar. */
  exit: number;
  label: string;
  text: string;
  /** Mode lampu: chase biasa, "gold" saat jawaban dibuka. */
  lights?: "chase" | "gold" | "alarm";
  box?: { x: number; y: number; w: number; h: number };
  fontSize?: number;
  children?: React.ReactNode;
};

/** Titik-titik bohlam di keliling persegi bersudut bulat. */
export const bulbPoints = (w: number, h: number, inset: number, gap: number) => {
  const pts: { x: number; y: number }[] = [];
  const x0 = inset;
  const y0 = inset;
  const x1 = w - inset;
  const y1 = h - inset;
  const nx = Math.round((x1 - x0) / gap);
  const ny = Math.round((y1 - y0) / gap);
  for (let i = 0; i < nx; i++) pts.push({ x: x0 + ((x1 - x0) * i) / nx, y: y0 });
  for (let i = 0; i < ny; i++) pts.push({ x: x1, y: y0 + ((y1 - y0) * i) / ny });
  for (let i = 0; i < nx; i++) pts.push({ x: x1 - ((x1 - x0) * i) / nx, y: y1 });
  for (let i = 0; i < ny; i++) pts.push({ x: x0, y: y1 - ((y1 - y0) * i) / ny });
  return pts;
};

export const Bulbs: React.FC<{ w: number; h: number; frame: number; mode: "chase" | "gold" | "alarm" | "off"; inset?: number; gap?: number; r?: number }> = ({
  w,
  h,
  frame,
  mode,
  inset = 18,
  gap = 40,
  r = 7,
}) => {
  const pts = bulbPoints(w, h, inset, gap);
  return (
    <svg width={w} height={h} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
      {pts.map((p, i) => {
        let on = false;
        let col: string = C.goldLight;
        if (mode === "chase") on = (i + Math.floor(frame / 3)) % 3 === 0;
        else if (mode === "gold") on = (i + Math.floor(frame / 2)) % 2 === 0;
        else if (mode === "alarm") {
          on = Math.floor(frame / 5) % 2 === 0;
          col = "#FF8A8A";
        }
        return (
          <g key={i}>
            {on && <circle cx={p.x} cy={p.y} r={r * 2.2} fill={col} opacity={0.35} />}
            <circle cx={p.x} cy={p.y} r={r} fill={on ? col : mode === "off" ? "#B8AE96" : "#C9B88A"} stroke={on ? "#FFFFFF" : "none"} strokeWidth={2} />
          </g>
        );
      })}
    </svg>
  );
};

export const QuestionCard: React.FC<Props> = ({ frame, enter, exit, label, text, lights = "chase", box = LAYOUT.card, fontSize = 66, children }) => {
  const rot = (1 - enter) * -95 + exit * 95;
  const opacity = Math.min(1, enter * 3) * (1 - Math.max(0, exit - 0.7) / 0.3);
  const float = Math.sin(frame * 0.07) * 4;
  return (
    <div style={{ position: "absolute", left: box.x, top: box.y + float, width: box.w, height: box.h, perspective: 1400, opacity }}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          transformOrigin: "50% 50%",
          transform: `rotateX(${rot}deg)`,
          backfaceVisibility: "hidden",
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 0,
            borderRadius: 46,
            background: `linear-gradient(180deg, ${C.card} 0%, ${C.cardEdge} 100%)`,
            border: `${7}px solid ${C.outline}`,
            boxShadow: `0 16px 0 ${C.outline}, 0 30px 60px rgba(0,0,30,0.55)`,
          }}
        />
        <Bulbs w={box.w} h={box.h} frame={frame} mode={lights} />
        {/* lencana SOAL */}
        <div
          style={{
            position: "absolute",
            left: 48,
            top: -34,
            padding: "8px 30px 10px",
            borderRadius: 30,
            background: C.hostTie,
            border: `6px solid ${C.outline}`,
            color: "#FFFFFF",
            fontFamily: FONT.display,
            fontSize: 40,
            letterSpacing: 2,
            transform: `rotate(-3deg)`,
            boxShadow: `0 6px 0 ${C.outline}`,
          }}
        >
          {label}
        </div>
        <div
          style={{
            position: "absolute",
            inset: "44px 60px 36px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            textAlign: "center",
            fontFamily: FONT.display,
            fontSize,
            lineHeight: 1.12,
            color: C.ink,
          }}
        >
          {text}
        </div>
        {children}
      </div>
    </div>
  );
};
