/**
 * Reveal: efek saat jawaban dibuka.
 * - `Burst`: sinar emas berputar di belakang ubin benar + bintang dan konfeti yang terlontar keluar.
 * - `AnswerBadge`: lencana bintang besar "JAWABANNYA" + huruf, muncul di tempat timer.
 * - `NoteRibbon`: pita kecil fakta pendek di bawah kartu soal.
 */
import React from "react";
import { Easing, interpolate, random } from "remotion";
import { C, FONT, H, LAYOUT, W } from "./tokens";

const starPath = (cx: number, cy: number, R: number, r: number, n = 5, rot = -90) => {
  let d = "";
  for (let i = 0; i < n * 2; i++) {
    const rr = i % 2 ? r : R;
    const a = ((rot + (i * 180) / n) * Math.PI) / 180;
    d += `${i ? "L" : "M"} ${cx + Math.cos(a) * rr} ${cy + Math.sin(a) * rr} `;
  }
  return d + "Z";
};

type BurstProps = { frame: number; since: number; x: number; y: number };

export const Burst: React.FC<BurstProps> = ({ frame, since, x, y }) => {
  if (since < 0) return null;
  const fade = interpolate(since, [26, 40], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const pieces = Array.from({ length: 26 }, (_, i) => {
    const a = random(`ba${i}`) * Math.PI * 2;
    const sp = 14 + random(`bs${i}`) * 18;
    const t = since;
    const px = x + Math.cos(a) * sp * t * 0.9;
    const py = y + Math.sin(a) * sp * t * 0.9 + 0.5 * 1.1 * t * t;
    const kind = i % 3;
    const col = [C.gold, C.ledA, C.ledB, "#FFFFFF"][i % 4];
    return { px, py, kind, col, rot: t * (8 + i), s: 0.7 + random(`bz${i}`) * 0.6 };
  });
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      {pieces.map((p, i) =>
        p.kind === 0 ? (
          <path key={i} d={starPath(p.px, p.py, 22 * p.s, 9 * p.s)} fill={p.col} stroke={C.outline} strokeWidth={3} opacity={fade} transform={`rotate(${p.rot} ${p.px} ${p.py})`} />
        ) : p.kind === 1 ? (
          <rect key={i} x={p.px - 9} y={p.py - 5} width={18 * p.s} height={10 * p.s} fill={p.col} opacity={fade} transform={`rotate(${p.rot * 2} ${p.px} ${p.py})`} />
        ) : (
          <circle key={i} cx={p.px} cy={p.py} r={8 * p.s} fill={p.col} opacity={fade} />
        ),
      )}
    </svg>
  );
};

/** Sinar emas berputar + cahaya di belakang ubin benar (dipasang SEBELUM ubin supaya di belakangnya). */
export const RaysBehind: React.FC<BurstProps & { w: number; h: number }> = ({ frame, since, x, y, w, h }) => {
  if (since < 0) return null;
  const k = interpolate(since, [0, 8], [0, 1], { extrapolateRight: "clamp" });
  const grow = interpolate(since, [0, 12], [0.3, 1], { extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const rays = 18;
  const R = 340;
  return (
    <>
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      <g transform={`translate(${x} ${y}) rotate(${frame * 1.2}) scale(${grow})`} opacity={0.55}>
        {Array.from({ length: rays }, (_, i) => {
          const a0 = (i / rays) * Math.PI * 2;
          const a1 = a0 + (Math.PI / rays) * 0.85;
          return <path key={i} d={`M 0 0 L ${Math.cos(a0) * R} ${Math.sin(a0) * R} L ${Math.cos(a1) * R} ${Math.sin(a1) * R} Z`} fill={i % 2 ? C.goldLight : "#FFFFFF"} />;
        })}
      </g>
    </svg>
    <div
      style={{
        position: "absolute",
        left: x - w / 2 - 40,
        top: y - h / 2 - 40,
        width: w + 80,
        height: h + 80,
        borderRadius: 60,
        background: `radial-gradient(ellipse at center, ${C.goldLight} 0%, rgba(255,194,26,0.5) 45%, rgba(255,194,26,0) 72%)`,
        opacity: k,
      }}
    />
    </>
  );
};

/** Lencana bintang "JAWABANNYA" + huruf benar, di tempat timer. */
export const AnswerBadge: React.FC<{ frame: number; since: number; letter: string; gone: number; cx?: number; cy?: number }> = ({
  frame,
  since,
  letter,
  gone,
  cx = LAYOUT.timer.cx,
  cy = LAYOUT.timer.cy,
}) => {
  if (since < 0) return null;
  const s = interpolate(since, [2, 14], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.back(2.2)) }) * (1 - gone);
  const R = 142;
  return (
    <div style={{ position: "absolute", left: cx - R, top: cy - R, width: R * 2, height: R * 2, transform: `scale(${s}) rotate(${Math.sin(frame * 0.15) * 4}deg)` }}>
      <svg width={R * 2} height={R * 2} viewBox={`0 0 ${R * 2} ${R * 2}`} style={{ overflow: "visible" }}>
        <path d={starPath(R, R + 10, R, R * 0.78, 14, frame * 0.6)} fill={C.outline} />
        <path d={starPath(R, R, R, R * 0.78, 14, frame * 0.6)} fill={C.gold} stroke={C.outline} strokeWidth={7} strokeLinejoin="round" />
        <circle cx={R} cy={R} r={R * 0.66} fill={C.goldLight} stroke={C.outline} strokeWidth={6} />
      </svg>
      <div style={{ position: "absolute", left: 0, right: 0, top: R - 72, textAlign: "center", fontFamily: FONT.body, fontWeight: 700, fontSize: 28, color: C.ink, letterSpacing: 1 }}>
        JAWABAN
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: R - 42, textAlign: "center", fontFamily: FONT.display, fontSize: 112, lineHeight: 1, color: C.ink }}>{letter}</div>
    </div>
  );
};

/** Pita fakta pendek yang turun dari bawah kartu soal. */
export const NoteRibbon: React.FC<{ since: number; text: string; gone: number; y?: number }> = ({ since, text, gone, y = LAYOUT.card.y + LAYOUT.card.h - 10 }) => {
  if (since < 0 || !text) return null;
  const k = interpolate(since, [6, 16], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.back(1.8)) });
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, display: "flex", justifyContent: "center", opacity: k * (1 - gone), transform: `translateY(${(1 - k) * -30}px)` }}>
      <div
        style={{
          padding: "10px 34px 12px",
          borderRadius: 999,
          background: C.ok,
          border: `6px solid ${C.outline}`,
          boxShadow: `0 7px 0 ${C.outline}`,
          fontFamily: FONT.body,
          fontWeight: 700,
          fontSize: 44,
          color: C.ink,
        }}
      >
        {text}
      </div>
    </div>
  );
};
