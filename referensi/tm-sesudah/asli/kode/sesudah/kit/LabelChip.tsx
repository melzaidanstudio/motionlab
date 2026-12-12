import React from "react";
import { BRAND, C, FONT } from "./tokens";
import { pop } from "./motion";

/**
 * Chip SEBELUM / SESUDAH. SEBELUM abu kusam dengan ikon awan kecil, SESUDAH mint dengan kilau.
 * t = frame sejak chip muncul (pop). `vis` 0..1 untuk memudar saat sisinya tertutup slider.
 */
export const LabelChip: React.FC<{ kind: "before" | "after"; x: number; y: number; t: number; vis?: number; size?: number; text?: string; anchor?: "left" | "right" }> = ({
  kind,
  x,
  y,
  t,
  vis = 1,
  size = 1,
  text,
  anchor = "left",
}) => {
  const s = pop(t);
  if (s <= 0.001) return null;
  const after = kind === "after";
  const label = text ?? (after ? "SESUDAH" : "SEBELUM");
  return (
    <div
      style={{
        position: "absolute",
        left: anchor === "left" ? x : undefined,
        right: anchor === "right" ? x : undefined,
        top: y,
        transform: `scale(${s * size}) rotate(${after ? 2 : -2}deg)`,
        transformOrigin: anchor === "left" ? "left center" : "right center",
        opacity: vis,
        display: "flex",
        alignItems: "center",
        gap: 12,
        padding: "14px 26px 14px 18px",
        borderRadius: 999,
        background: after ? C.fresh : C.before,
        border: `5px solid ${after ? C.freshDeep : C.beforeDeep}`,
        boxShadow: `0 8px 0 ${after ? C.freshDeep : C.beforeDeep}, 0 14px 30px rgba(46,42,59,0.25)`,
        color: "#FFFFFF",
        fontFamily: FONT.label,
        fontWeight: 800,
        fontSize: 40,
        letterSpacing: 3,
        whiteSpace: "nowrap",
      }}
    >
      <svg width={40} height={40} viewBox="-20 -20 40 40">
        {after ? (
          <path d="M0 -17 Q3 -3 17 0 Q3 3 0 17 Q-3 3 -17 0 Q-3 -3 0 -17Z" fill={C.sun} />
        ) : (
          <g fill="#D9D7DE">
            <circle cx={-6} cy={2} r={9} />
            <circle cx={5} cy={-3} r={11} />
            <rect x={-15} y={2} width={30} height={10} rx={5} />
          </g>
        )}
      </svg>
      {label}
    </div>
  );
};

/** Chip waktu kerja "2 jam" dengan jam kecil yang jarumnya berputar. */
export const TimerChip: React.FC<{ x: number; y: number; t: number; frame: number; text?: string; anchor?: "left" | "right" }> = ({
  x,
  y,
  t,
  frame,
  text = BRAND.timer,
  anchor = "right",
}) => {
  const s = pop(t);
  if (s <= 0.001) return null;
  const hand = frame * 14;
  return (
    <div
      style={{
        position: "absolute",
        left: anchor === "left" ? x : undefined,
        right: anchor === "right" ? x : undefined,
        top: y,
        transform: `scale(${s}) rotate(-3deg)`,
        transformOrigin: "center",
        display: "flex",
        alignItems: "center",
        gap: 14,
        padding: "12px 28px 12px 14px",
        borderRadius: 999,
        background: C.sun,
        border: `5px solid ${C.ink}`,
        boxShadow: `0 7px 0 ${C.ink}`,
        fontFamily: FONT.display,
        fontWeight: 700,
        fontSize: 48,
        color: C.ink,
      }}
    >
      <svg width={56} height={56} viewBox="-30 -30 60 60">
        <circle r={25} fill="#FFFFFF" stroke={C.ink} strokeWidth={5} />
        <line x1={0} y1={0} x2={0} y2={-15} stroke={C.ink} strokeWidth={5} strokeLinecap="round" transform={`rotate(${hand})`} />
        <line x1={0} y1={0} x2={10} y2={0} stroke={C.coral} strokeWidth={5} strokeLinecap="round" transform={`rotate(${hand / 12})`} />
        <circle r={3.5} fill={C.ink} />
      </svg>
      {text}
    </div>
  );
};

/** Chip harga "mulai Rp75.000" bentuk label gantung. */
export const PriceChip: React.FC<{ x: number; y: number; t: number; frame: number; text?: string }> = ({ x, y, t, frame, text = BRAND.price }) => {
  const s = pop(t, 9, 180);
  if (s <= 0.001) return null;
  const [lead, ...rest] = text.split(" ");
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: `translateX(-50%) scale(${s}) rotate(${Math.sin(frame * 0.07) * 2.5 - 2}deg)`,
        transformOrigin: "top center",
        display: "flex",
        alignItems: "baseline",
        gap: 16,
        padding: "18px 40px 22px 40px",
        borderRadius: 30,
        background: "#FFFFFF",
        border: `6px solid ${C.ink}`,
        boxShadow: `0 10px 0 ${C.ink}`,
        fontFamily: FONT.display,
        color: C.ink,
        whiteSpace: "nowrap",
      }}
    >
      <span style={{ fontSize: 46, fontWeight: 500 }}>{lead}</span>
      <span style={{ fontSize: 92, fontWeight: 700, color: C.freshDeep }}>{rest.join(" ")}</span>
    </div>
  );
};

/** Tombol ajakan. `press` 0..1 menekan tombol ke bawah (bayangan menipis). */
export const CTAButton: React.FC<{ x: number; y: number; t: number; frame: number; press?: number; text?: string }> = ({ x, y, t, frame, press = 0, text = BRAND.cta }) => {
  const s = pop(t, 11, 170);
  if (s <= 0.001) return null;
  const breathe = 1 + Math.sin(frame * 0.16) * 0.025 * (1 - press);
  const depth = 12 * (1 - press);
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y + (12 - depth),
        transform: `translateX(-50%) scale(${s * breathe})`,
        display: "flex",
        alignItems: "center",
        gap: 18,
        padding: "26px 56px",
        borderRadius: 999,
        background: C.fresh,
        border: `6px solid ${C.ink}`,
        boxShadow: `0 ${depth}px 0 ${C.ink}`,
        fontFamily: FONT.display,
        fontWeight: 700,
        fontSize: 64,
        color: "#FFFFFF",
        whiteSpace: "nowrap",
      }}
    >
      <svg width={64} height={64} viewBox="0 0 64 64">
        <rect x={6} y={12} width={52} height={46} rx={10} fill="#FFFFFF" />
        <rect x={6} y={12} width={52} height={14} rx={7} fill={C.coral} />
        <rect x={16} y={4} width={8} height={16} rx={4} fill={C.ink} />
        <rect x={40} y={4} width={8} height={16} rx={4} fill={C.ink} />
        <path d="M20 42 l9 8 l16 -18" stroke={C.freshDeep} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      {text}
    </div>
  );
};
