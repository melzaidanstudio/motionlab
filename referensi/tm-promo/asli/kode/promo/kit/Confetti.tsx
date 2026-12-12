import React from "react";
import { C } from "./tokens";
import { hash } from "./motion";

const COLORS = [C.acid, C.paper, C.ink, C.pop, C.sun, C.acid];

export type Burst = { x: number; y: number; at: number; n?: number; seed?: number; power?: number; streamers?: number; /** frame sampai hilang (default 110) */ life?: number };

/**
 * Konfeti kertas + pita serpentin dari satu atau lebih ledakan. Fisika tertutup (tanpa simulasi):
 * hambatan udara membuat kecepatan menuju kecepatan jatuh, kertas berkibar (scaleY = cos).
 * Semua dari nomor frame dan seed, jadi render paralel tetap sama.
 */
export const Confetti: React.FC<{ frame: number; bursts: Burst[] }> = ({ frame, bursts }) => {
  const pieces: React.ReactNode[] = [];
  bursts.forEach((b, bi) => {
    const t = frame - b.at;
    const life = b.life ?? 110;
    if (t < 0 || t > life) return;
    const n = b.n ?? 60;
    const seed = (b.seed ?? bi * 97) + 1;
    const power = b.power ?? 1;
    const k = 0.07; // hambatan
    const term = 7; // kecepatan jatuh (px/frame)
    const fade = t > life - 25 ? 1 - (t - life + 25) / 25 : 1;
    for (let i = 0; i < n; i++) {
      const r1 = hash(seed * 1000 + i);
      const r2 = hash(seed * 2000 + i * 3);
      const r3 = hash(seed * 3000 + i * 7);
      const ang = -Math.PI / 2 + (r1 - 0.5) * Math.PI * 1.5;
      const sp = (24 + r2 * 34) * power;
      const vx = Math.cos(ang) * sp;
      const vy = Math.sin(ang) * sp;
      const e = (1 - Math.exp(-k * t)) / k;
      const x = b.x + vx * e + Math.sin(t * 0.18 + i) * 14 * Math.min(1, t / 20);
      const y = b.y + term * t + (vy - term) * e;
      const flip = Math.cos(t * (0.25 + r3 * 0.3) + i);
      const rot = r3 * 360 + t * (6 + r1 * 10) * (i % 2 ? 1 : -1);
      const col = COLORS[i % COLORS.length];
      const round = i % 5 === 0;
      const w = round ? 22 : 16 + r2 * 10;
      const h = round ? 22 : 30 + r1 * 14;
      pieces.push(
        <div
          key={`${bi}-${i}`}
          style={{
            position: "absolute",
            left: x - w / 2,
            top: y - h / 2,
            width: w,
            height: h,
            background: col,
            borderRadius: round ? "50%" : 3,
            border: col === C.paper ? `3px solid ${C.ink}` : undefined,
            transform: `rotate(${rot}deg) scaleY(${flip})`,
            opacity: fade,
          }}
        />,
      );
    }
    // pita serpentin
    const ns = b.streamers ?? 6;
    for (let j = 0; j < ns; j++) {
      const r1 = hash(seed * 5000 + j);
      const r2 = hash(seed * 6000 + j * 5);
      const ang = -Math.PI / 2 + (r1 - 0.5) * Math.PI * 1.1;
      const sp = (30 + r2 * 22) * power;
      const e = (1 - Math.exp(-0.09 * t)) / 0.09;
      const hx = b.x + Math.cos(ang) * sp * e;
      const hy = b.y + 5 * t + (Math.sin(ang) * sp - 5) * e;
      const len = Math.min(1, t / 14) * (180 + r2 * 120);
      const col = [C.acid, C.paper, C.pop, C.sun][j % 4];
      let d = `M0 0`;
      const segs = 14;
      for (let s = 1; s <= segs; s++) {
        const u = s / segs;
        d += ` L${(Math.sin(u * 9 + t * 0.3 + j) * 26).toFixed(1)} ${(u * len).toFixed(1)}`;
      }
      const tilt = (ang * 180) / Math.PI + 90 + Math.sin(t * 0.1 + j) * 20;
      pieces.push(
        <svg
          key={`s${bi}-${j}`}
          width={10}
          height={10}
          style={{ position: "absolute", left: hx, top: hy, overflow: "visible", transform: `rotate(${tilt + 180}deg)`, opacity: fade }}
        >
          <path d={d} fill="none" stroke={C.ink} strokeWidth={16} strokeLinecap="round" strokeLinejoin="round" />
          <path d={d} fill="none" stroke={col} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />
        </svg>,
      );
    }
  });
  return <div style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>{pieces}</div>;
};
