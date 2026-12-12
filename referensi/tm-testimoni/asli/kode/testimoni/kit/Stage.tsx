import React from "react";
import { AbsoluteFill, random } from "remotion";
import { BrandBadge } from "./Avatar";
import { RatingPill } from "./Bits";
import { C, DISPLAY, HAND, OUTLINE, SHADOW, UI } from "./tokens";
import { EASE_OUT, clamp01, span } from "./motion";

/** Latar: kertas aprikot bergradasi, butir halus, dan gelembung sabun yang naik pelan (tema usaha bisa diganti lewat `bubbles`). */
export const Backdrop: React.FC<{ frame: number; bubbles?: number }> = ({ frame, bubbles = 16 }) => (
  <AbsoluteFill style={{ background: `linear-gradient(180deg, ${C.bgTop} 0%, ${C.bgBottom} 100%)` }}>
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      <defs>
        <filter id="tm-grain">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={4} />
          <feColorMatrix values="0 0 0 0 0.18  0 0 0 0 0.12  0 0 0 0 0.23  0 0 0 0.10 0" />
        </filter>
        <radialGradient id="tm-glow" cx="50%" cy="38%" r="60%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity={0.55} />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity={0} />
        </radialGradient>
      </defs>
      <rect width={1080} height={1920} fill="url(#tm-glow)" />
      {Array.from({ length: bubbles }).map((_, i) => {
        const r = 14 + random(`b-r-${i}`) * 46;
        const x0 = random(`b-x-${i}`) * 1080;
        const speed = 0.6 + random(`b-s-${i}`) * 1.1;
        const y = 1980 - ((random(`b-y-${i}`) * 2100 + frame * speed * 2.2) % 2100);
        const x = x0 + Math.sin(frame * 0.02 + i) * 22;
        return (
          <g key={i} opacity={0.55}>
            <circle cx={x} cy={y} r={r} fill="rgba(255,255,255,0.25)" stroke="rgba(91,59,140,0.22)" strokeWidth={2.5} />
            <path d={`M${x - r * 0.5} ${y - r * 0.15} A ${r * 0.55} ${r * 0.55} 0 0 1 ${x - r * 0.1} ${y - r * 0.55}`} stroke="#FFFFFF" strokeWidth={3} fill="none" strokeLinecap="round" />
          </g>
        );
      })}
      <rect width={1080} height={1920} filter="url(#tm-grain)" />
    </svg>
  </AbsoluteFill>
);

/** Bar merek di atas: lencana, nama usaha, jenis usaha, dan pil rating berjalan. */
export const BrandBar: React.FC<{ frame: number; name: string; kind: string; rating: number; count: number; bump?: number; show?: number }> = ({
  frame,
  name,
  kind,
  rating,
  count,
  bump = 0,
  show = 1,
}) => (
  <div
    style={{
      position: "absolute",
      left: 54,
      right: 54,
      top: 178,
      display: "flex",
      alignItems: "center",
      gap: 18,
      opacity: show,
      transform: `translateY(${(1 - show) * -30}px)`,
    }}
  >
    <BrandBadge size={96} frame={frame} />
    <div style={{ display: "flex", flexDirection: "column", fontFamily: UI, lineHeight: 1.05 }}>
      <span style={{ fontWeight: 900, fontSize: 40, color: C.ink }}>{name}</span>
      <span style={{ fontWeight: 700, fontSize: 28, color: C.ink2 }}>{kind}</span>
    </div>
    <div style={{ marginLeft: "auto" }}>
      <RatingPill value={rating} count={count} bump={bump} frame={frame} />
    </div>
  </div>
);

/** Catatan tangan kecil dengan panah melengkung (keterangan, ajakan, "lagi ngetik..."). */
export const HandNote: React.FC<{ text: string; t: number; rotate?: number; arrow?: "down" | "up" | "left" | "none"; size?: number; color?: string }> = ({
  text,
  t,
  rotate = -4,
  arrow = "down",
  size = 40,
  color = C.brand,
}) => {
  const p = EASE_OUT(clamp01(t));
  const arrowPath =
    arrow === "down" ? "M20 6 C 6 30, 10 54, 34 70 M22 58 L34 70 L18 74" : arrow === "up" ? "M20 74 C 6 50, 10 26, 34 10 M18 8 L34 10 L28 24" : "M70 30 C 50 10, 26 12, 8 30 M8 14 L8 30 L24 32";
  return (
    <div style={{ display: "inline-flex", alignItems: "center", gap: 6, transform: `rotate(${rotate}deg)`, opacity: p }}>
      <span style={{ fontFamily: HAND, fontSize: size, color, whiteSpace: "nowrap", clipPath: `inset(0 ${(1 - p) * 100}% 0 0)` }}>{text}</span>
      {arrow !== "none" ? (
        <svg width={80} height={80} viewBox="0 0 80 80" style={{ overflow: "visible" }}>
          <path d={arrowPath} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - clamp01((t - 0.4) / 0.6)} stroke={color} strokeWidth={4} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      ) : null}
    </div>
  );
};

/** Mobil antar-jemput kecil yang melaju (digambar kode). `x` posisi, `frame` untuk roda dan getar. */
export const Van: React.FC<{ frame: number; size?: number; color?: string }> = ({ frame, size = 220, color = C.brand }) => {
  const bounce = Math.abs(Math.sin(frame * 0.5)) * 3;
  const spin = frame * 18;
  return (
    <svg width={size} height={size * 0.62} viewBox="0 0 220 136" style={{ overflow: "visible" }}>
      {[0, 1, 2].map((i) => (
        <path key={i} d={`M${-14 - i * 20} ${50 + i * 16} L${-44 - i * 20} ${50 + i * 16}`} stroke={C.ink3} strokeWidth={6} strokeLinecap="round" opacity={0.5 + 0.5 * Math.sin(frame * 0.6 + i)} />
      ))}
      <g transform={`translate(0 ${-bounce})`}>
        <path d="M8 104 L8 36 Q8 22 22 22 L136 22 Q150 22 156 34 L178 62 L204 70 Q214 74 214 86 L214 104 Z" fill={color} stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
        <path d="M144 34 L166 62 L140 62 L140 34 Z" fill={C.brandSoft} stroke={C.ink} strokeWidth={4} strokeLinejoin="round" />
        <rect x={24} y={42} width={96} height={40} rx={12} fill={C.brandSoft} stroke={C.ink} strokeWidth={4} />
        <text x={72} y={70} textAnchor="middle" fontFamily={DISPLAY} fontSize={24} fill={C.brand}>
          WB
        </text>
      </g>
      {[52, 170].map((cx) => (
        <g key={cx} transform={`rotate(${spin} ${cx} 108)`}>
          <circle cx={cx} cy={108} r={20} fill={C.ink} />
          <circle cx={cx} cy={108} r={8} fill={C.cardWarm} />
          <rect x={cx - 2} y={92} width={4} height={10} fill={C.cardWarm} />
        </g>
      ))}
    </svg>
  );
};

/**
 * Tombol ajakan: pil warna merek, panah, dan ketukan jari (riak lingkaran + tombol tertekan) di `tapAt`.
 */
export const CTAButton: React.FC<{ label: string; t: number; tapAt: number; frame: number }> = ({ label, t, tapAt, frame }) => {
  const press = Math.max(0, 1 - Math.abs(t - tapAt - 3) / 5);
  const ripple = span(t, tapAt, tapAt + 20);
  const glow = 0.5 + 0.5 * Math.sin(frame * 0.18);
  return (
    <div style={{ position: "relative", display: "inline-block" }}>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 22,
          background: C.brand,
          color: C.brandInk,
          border: OUTLINE,
          borderRadius: 999,
          padding: "30px 56px",
          fontFamily: UI,
          fontWeight: 900,
          fontSize: 58,
          boxShadow: `0 ${12 - press * 9}px 0 ${C.ink}, 0 30px 60px -20px rgba(91,59,140,${0.4 + glow * 0.3})`,
          transform: `translateY(${press * 9}px)`,
        }}
      >
        {label}
        <svg width={56} height={56} viewBox="0 0 56 56">
          <circle cx={28} cy={28} r={26} fill={C.brandInk} />
          <path d={`M${16 + Math.sin(frame * 0.25) * 2} 28 L${38 + Math.sin(frame * 0.25) * 2} 28 M${30 + Math.sin(frame * 0.25) * 2} 19 L${39 + Math.sin(frame * 0.25) * 2} 28 L${30 + Math.sin(frame * 0.25) * 2} 37`} stroke={C.brand} strokeWidth={5.5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
      {ripple > 0 && ripple < 1 ? (
        <div
          style={{
            position: "absolute",
            right: 120 - ripple * 20,
            top: "50%",
            width: 60 + ripple * 220,
            height: 60 + ripple * 220,
            marginTop: -(30 + ripple * 110),
            marginRight: -(30 + ripple * 110),
            borderRadius: 999,
            border: `5px solid ${C.brandInk}`,
            opacity: 1 - ripple,
          }}
        />
      ) : null}
    </div>
  );
};

export const Panel: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <div style={{ background: C.card, border: OUTLINE, borderRadius: 40, boxShadow: SHADOW, ...style }}>{children}</div>
);

/** Penanda kemajuan "ulasan 2 dari 4": pip terisi satu per satu (rehook: penonton tahu masih ada lagi). */
export const Progress: React.FC<{ index: number; total: number; t: number; label?: string }> = ({ index, total, t, label = "ulasan" }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 14, fontFamily: UI }}>
    <span style={{ fontWeight: 800, fontSize: 30, color: C.ink2 }}>
      {label} {Math.max(1, index)} dari {total}
    </span>
    {Array.from({ length: total }).map((_, i) => {
      const on = i < index - 1 ? 1 : i === index - 1 ? EASE_OUT(clamp01(t / 10)) : 0;
      return (
        <div key={i} style={{ width: 26 + on * 30, height: 14, borderRadius: 8, background: on > 0 ? C.brand : "rgba(47,31,59,0.15)", border: `2px solid ${on > 0 ? C.ink : "transparent"}` }} />
      );
    })}
  </div>
);
