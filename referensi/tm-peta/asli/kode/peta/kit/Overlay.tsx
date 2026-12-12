import React from "react";
import { BODY, C, DISPLAY, W } from "./tokens";
import { backOut, clamp01 } from "./color";
import { LandmarkGlyph } from "./Icons";

const fade = (frame: number, appear: number, hideAt?: number) => {
  const inn = clamp01((frame - appear) / 6);
  const out = hideAt === undefined ? 0 : clamp01((frame - hideAt) / 8);
  return { inn, out, alive: frame >= appear && out < 1 };
};

/**
 * Judul ala kartus peta: kartu kertas dengan bingkai ganda (garis + putus-putus), sedikit miring,
 * kata-katanya naik satu per satu. Ini caption utama gaya Peta Rute.
 */
export const Headline: React.FC<{
  frame: number;
  appear: number;
  hideAt?: number;
  kicker?: string;
  title: string;
  sub?: string;
  accent?: string;
  y?: number;
  tilt?: number;
  size?: number;
}> = ({ frame, appear, hideAt, kicker, title, sub, accent = C.brand, y = 330, tilt = -2, size = 92 }) => {
  const { inn, out, alive } = fade(frame, appear, hideAt);
  if (!alive) return null;
  const f = frame - appear;
  const pop = backOut(f / 12, 1.8);
  const words = title.split(" ");
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        width: W,
        top: y,
        display: "flex",
        justifyContent: "center",
        opacity: inn * (1 - out),
        transform: `translateY(${(1 - pop) * -40 - out * 30}px) rotate(${tilt}deg) scale(${0.9 + 0.1 * pop})`,
      }}
    >
      <div
        style={{
          background: C.white,
          border: `4px solid ${C.ink}`,
          borderRadius: 26,
          padding: 10,
          boxShadow: `8px 10px 0 ${accent}`,
          maxWidth: 940,
        }}
      >
        <div style={{ border: `3px dashed ${C.ink3}`, borderRadius: 18, padding: "22px 40px 26px", display: "flex", flexDirection: "column", alignItems: "center" }}>
          {kicker ? (
            <div
              style={{
                fontFamily: BODY,
                fontWeight: 900,
                fontSize: 34,
                letterSpacing: 4,
                textTransform: "uppercase",
                color: accent,
                marginBottom: 6,
              }}
            >
              {kicker}
            </div>
          ) : null}
          <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", columnGap: size * 0.26 }}>
            {words.map((w, i) => {
              const t = backOut((f - 3 - i * 3) / 10, 2);
              return (
                <span
                  key={i}
                  style={{
                    fontFamily: DISPLAY,
                    fontWeight: 800,
                    fontSize: size,
                    lineHeight: 1.08,
                    color: C.ink,
                    letterSpacing: -2,
                    display: "inline-block",
                    transform: `translateY(${(1 - t) * 40}px)`,
                    opacity: clamp01((f - 3 - i * 3) / 4),
                  }}
                >
                  {w}
                </span>
              );
            })}
          </div>
          {sub ? (
            <div
              style={{
                fontFamily: BODY,
                fontWeight: 800,
                fontSize: size * 0.44,
                color: C.ink2,
                marginTop: 8,
                opacity: clamp01((f - 8) / 6),
                textAlign: "center",
              }}
            >
              {sub}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
};

/** Kompas: jarum mengikuti putaran peta. */
export const Compass: React.FC<{ rot: number; x?: number; y?: number; size?: number; opacity?: number }> = ({
  rot,
  x = 940,
  y = 1380,
  size = 120,
  opacity = 1,
}) => (
  <svg width={size} height={size} viewBox="-60 -60 120 120" style={{ position: "absolute", left: x - size / 2, top: y - size / 2, opacity }}>
    <circle r={54} fill={C.white} stroke={C.ink} strokeWidth={4} />
    <circle r={44} fill="none" stroke={C.ink3} strokeWidth={2} strokeDasharray="3 6" />
    <g transform={`rotate(${rot})`}>
      <path d="M0 -40 L11 0 L-11 0 Z" fill={C.route} />
      <path d="M0 40 L11 0 L-11 0 Z" fill={C.ink3} />
      <circle r={5} fill={C.ink} />
      <text x={0} y={-44} textAnchor="middle" fontFamily={DISPLAY} fontWeight={800} fontSize={20} fill={C.ink} dy={-2}>
        U
      </text>
    </g>
  </svg>
);

export type LegendItem = { kind: "pin" | "route" | "radius" | "park" | "water" | "house" | "landmark"; label: string; color?: string };

const LegendSwatch: React.FC<{ it: LegendItem }> = ({ it }) => {
  const col = it.color ?? C.brand;
  switch (it.kind) {
    case "pin":
      return (
        <svg width={44} height={44} viewBox="-22 -40 44 44">
          <path d="M0 0 C -5 -8 -14 -14 -14 -24 A14 14 0 1 1 14 -24 C 14 -14 5 -8 0 0 Z" fill={col} />
          <circle cx={0} cy={-24} r={6} fill={C.white} />
        </svg>
      );
    case "house":
      return (
        <svg width={44} height={44} viewBox="-22 -40 44 44">
          <path d="M0 0 C -5 -8 -14 -14 -14 -24 A14 14 0 1 1 14 -24 C 14 -14 5 -8 0 0 Z" fill={C.house} />
          <circle cx={0} cy={-24} r={6} fill={C.white} />
        </svg>
      );
    case "route":
      return (
        <svg width={44} height={44} viewBox="0 0 44 44">
          <path d="M4 34 Q14 8 40 12" fill="none" stroke={C.white} strokeWidth={14} strokeLinecap="round" />
          <path d="M4 34 Q14 8 40 12" fill="none" stroke={C.route} strokeWidth={8} strokeLinecap="round" />
        </svg>
      );
    case "radius":
      return (
        <svg width={44} height={44} viewBox="0 0 44 44">
          <circle cx={22} cy={22} r={17} fill={C.radius} fillOpacity={0.2} stroke={C.radius} strokeWidth={4} strokeDasharray="7 5" />
        </svg>
      );
    case "park":
      return (
        <svg width={44} height={44} viewBox="0 0 44 44">
          <rect x={5} y={8} width={34} height={28} rx={7} fill={C.park} stroke={C.parkDeep} strokeWidth={2} />
          <circle cx={22} cy={20} r={7} fill={C.tree} />
        </svg>
      );
    case "water":
      return (
        <svg width={44} height={44} viewBox="0 0 44 44">
          <path d="M2 30 Q12 14 22 24 T42 16" fill="none" stroke={C.water} strokeWidth={12} strokeLinecap="round" />
        </svg>
      );
    case "landmark":
    default:
      return (
        <svg width={44} height={44} viewBox="-22 -22 44 44">
          <circle r={18} fill={col} stroke={C.white} strokeWidth={3} />
          <g transform="scale(0.7)">
            <LandmarkGlyph icon="sekolah" />
          </g>
        </svg>
      );
  }
};

/** Legenda peta: kartu kecil, item muncul berurutan. */
export const Legend: React.FC<{ frame: number; appear: number; hideAt?: number; items: LegendItem[]; x?: number; y?: number }> = ({
  frame,
  appear,
  hideAt,
  items,
  x = 56,
  y = 1180,
}) => {
  const { inn, out, alive } = fade(frame, appear, hideAt);
  if (!alive) return null;
  const f = frame - appear;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        background: "rgba(255,255,255,0.94)",
        border: `3px solid ${C.ink}`,
        borderRadius: 20,
        padding: "14px 22px 14px 16px",
        boxShadow: `5px 6px 0 rgba(42,40,56,0.18)`,
        opacity: inn * (1 - out),
        transform: `translateX(${(1 - backOut(f / 12, 1.4)) * -60}px)`,
      }}
    >
      <div style={{ fontFamily: BODY, fontWeight: 900, fontSize: 24, letterSpacing: 3, color: C.ink2, marginBottom: 6 }}>LEGENDA</div>
      {items.map((it, i) => (
        <div
          key={i}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 12,
            height: 48,
            opacity: clamp01((f - 4 - i * 3) / 5),
          }}
        >
          <LegendSwatch it={it} />
          <span style={{ fontFamily: BODY, fontWeight: 800, fontSize: 29, color: C.ink }}>{it.label}</span>
        </div>
      ))}
    </div>
  );
};

/** Kartu info (jam buka, alamat): naik dari bawah seperti kartu tempat di aplikasi peta, tapi gaya sendiri. */
export const InfoCard: React.FC<{
  frame: number;
  appear: number;
  hideAt?: number;
  title: string;
  rows: { icon: "jam" | "alamat" | "antar" | "hari"; text: string; strong?: string }[];
  badge?: string;
  y?: number;
}> = ({ frame, appear, hideAt, title, rows, badge, y = 1040 }) => {
  const { inn, out, alive } = fade(frame, appear, hideAt);
  if (!alive) return null;
  const f = frame - appear;
  const up = backOut(f / 16, 1.3);
  const Ico: React.FC<{ k: string }> = ({ k }) => (
    <svg width={50} height={50} viewBox="-25 -25 50 50">
      <circle r={23} fill={C.brandSoft} />
      {k === "jam" ? (
        <g stroke={C.brand} strokeWidth={3.5} fill="none" strokeLinecap="round">
          <circle r={12} />
          <path d={`M0 0 L0 -8 M0 0 L${6 * Math.cos(frame * 0.12)} ${6 * Math.sin(frame * 0.12)}`} />
        </g>
      ) : k === "alamat" ? (
        <path d="M0 13 C -4 7 -10 3 -10 -3 A10 10 0 1 1 10 -3 C 10 3 4 7 0 13 Z" fill={C.brand} />
      ) : k === "antar" ? (
        <g fill="none" stroke={C.brand} strokeWidth={3.5} strokeLinecap="round">
          <circle cx={-8} cy={7} r={5} />
          <circle cx={9} cy={7} r={5} />
          <path d="M-8 7 L0 -6 L9 7 M-2 -6 H6" />
        </g>
      ) : (
        <g fill="none" stroke={C.brand} strokeWidth={3.5} strokeLinejoin="round">
          <rect x={-11} y={-9} width={22} height={20} rx={3} />
          <path d="M-11 -2 H11 M-5 -13 V-6 M5 -13 V-6" />
        </g>
      )}
    </svg>
  );
  return (
    <div
      style={{
        position: "absolute",
        left: 60,
        right: 60,
        top: y,
        background: C.white,
        borderRadius: 34,
        border: `4px solid ${C.ink}`,
        boxShadow: `0 12px 0 ${C.brand}, 0 30px 50px rgba(42,40,56,0.25)`,
        padding: "26px 34px 30px",
        opacity: inn * (1 - out),
        transform: `translateY(${(1 - up) * 260 + out * 40}px)`,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
        <div style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: 50, color: C.ink, letterSpacing: -1 }}>{title}</div>
        {badge ? (
          <div
            style={{
              fontFamily: BODY,
              fontWeight: 900,
              fontSize: 28,
              color: C.white,
              background: C.radius,
              borderRadius: 999,
              padding: "6px 18px",
              transform: `scale(${backOut((f - 10) / 10, 2.5)})`,
            }}
          >
            {badge}
          </div>
        ) : null}
      </div>
      {rows.map((r, i) => (
        <div
          key={i}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 18,
            padding: "10px 0",
            borderTop: i ? `2px dashed ${C.paperDeep}` : "none",
            opacity: clamp01((f - 6 - i * 4) / 6),
            transform: `translateX(${(1 - clamp01((f - 6 - i * 4) / 8)) * 30}px)`,
          }}
        >
          <Ico k={r.icon} />
          <div style={{ fontFamily: BODY, fontWeight: 700, fontSize: 36, color: C.ink2 }}>
            {r.strong ? <span style={{ fontWeight: 900, color: C.ink }}>{r.strong} </span> : null}
            {r.text}
          </div>
        </div>
      ))}
    </div>
  );
};

/** Tombol ajakan besar yang berdenyut. */
export const CTA: React.FC<{ frame: number; appear: number; text: string; sub?: string; y?: number }> = ({ frame, appear, text, sub, y = 1500 }) => {
  if (frame < appear) return null;
  const f = frame - appear;
  const pop = backOut(f / 12, 2.6);
  const pulse = 1 + Math.sin(f * 0.22) * 0.025;
  return (
    <div style={{ position: "absolute", left: 0, width: W, top: y, display: "flex", flexDirection: "column", alignItems: "center", opacity: clamp01(f / 5) }}>
      <div
        style={{
          fontFamily: DISPLAY,
          fontWeight: 800,
          fontSize: 96,
          color: C.white,
          background: C.route,
          borderRadius: 999,
          padding: "14px 64px 22px",
          border: `5px solid ${C.ink}`,
          boxShadow: `0 10px 0 ${C.ink}`,
          transform: `scale(${pop * pulse}) rotate(-2deg)`,
          letterSpacing: -2,
        }}
      >
        {text}
      </div>
      {sub ? (
        <div style={{ fontFamily: BODY, fontWeight: 800, fontSize: 34, color: C.ink, marginTop: 22, opacity: clamp01((f - 8) / 6) }}>{sub}</div>
      ) : null}
    </div>
  );
};
