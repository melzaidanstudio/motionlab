import React from "react";
import { AbsoluteFill } from "remotion";
import { BRAND, C, FONT, LAYOUT } from "./tokens";
import { lerp, leftOfLine, lineXAt, ramp, rnd, wobble } from "./motion";
import { FoamEdge } from "./Foam";

/** Latar kertas krem hangat: titik halus + dua gumpalan warna yang bergeser pelan. */
export const Backdrop: React.FC<{ frame: number; tint?: string }> = ({ frame, tint = C.fresh }) => (
  <AbsoluteFill style={{ background: C.paper, overflow: "hidden" }}>
    <svg width={LAYOUT.W} height={LAYOUT.H} style={{ position: "absolute" }}>
      <defs>
        <pattern id="bdDots" width={36} height={36} patternUnits="userSpaceOnUse">
          <circle cx={6} cy={6} r={3} fill={C.paperDeep} />
        </pattern>
        <filter id="bdBlur" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation={60} />
        </filter>
      </defs>
      <rect width={LAYOUT.W} height={LAYOUT.H} fill="url(#bdDots)" />
      <circle cx={180 + wobble(frame, 0.02, 40)} cy={260} r={260} fill={tint} opacity={0.22} filter="url(#bdBlur)" />
      <circle cx={940 + wobble(frame, 0.018, 50, 2)} cy={1640} r={300} fill={C.sun} opacity={0.3} filter="url(#bdBlur)" />
    </svg>
  </AbsoluteFill>
);

/** Kartu bingkai adegan (960x1000 di y 440). zoom = kamera kecil, berpusat di titik (fx, fy) kartu. */
export const Card: React.FC<{ children: React.ReactNode; zoom?: number; fx?: number; fy?: number; dy?: number; tilt?: number }> = ({
  children,
  zoom = 1,
  fx = 0.5,
  fy = 0.5,
  dy = 0,
  tilt = 0,
}) => {
  const { x, y, w, h, r } = LAYOUT.card;
  return (
    <div style={{ position: "absolute", left: x, top: y + dy, width: w, height: h, transform: `rotate(${tilt}deg)` }}>
      <div style={{ position: "absolute", inset: -14, borderRadius: r + 14, background: "#FFFFFF", boxShadow: "0 24px 60px rgba(90,60,30,0.28), 0 6px 0 rgba(90,60,30,0.12)" }} />
      <div style={{ position: "absolute", inset: 0, borderRadius: r, overflow: "hidden", background: "#FFFFFF" }}>
        <div style={{ position: "absolute", inset: 0, transform: `scale(${zoom})`, transformOrigin: `${fx * 100}% ${fy * 100}%` }}>{children}</div>
        {/* butir kertas halus di atas ilustrasi */}
        <svg width={w} height={h} style={{ position: "absolute", left: 0, top: 0, opacity: 0.1, mixBlendMode: "multiply" }}>
          <filter id="cardGrain">
            <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={4} />
            <feColorMatrix values="0 0 0 0 0.4  0 0 0 0 0.3  0 0 0 0 0.2  0 0 0 1.2 -0.3" />
          </filter>
          <rect width={w} height={h} filter="url(#cardGrain)" />
        </svg>
      </div>
    </div>
  );
};

/**
 * Caption dua gaya: "hand" (tulisan tangan miring, untuk pertanyaan hook) dan "say" (huruf bulat
 * tebal dengan kata kunci di atas stabilo kuning). Teks kunci ditandai *bintang*.
 * t = frame sejak caption masuk, out = frame sejak caption keluar (negatif = belum).
 */
export const Caption: React.FC<{ text: string; t: number; out?: number; kind?: "hand" | "say"; y?: number; size?: number }> = ({
  text,
  t,
  out = -1,
  kind = "say",
  y = LAYOUT.captionY,
  size,
}) => {
  if (t < 0) return null;
  const inn = ramp(t, 0, 12);
  const gone = out >= 0 ? ramp(out, 0, 10) : 0;
  if (gone >= 1) return null;
  const parts = text.split("*");
  const fs = size ?? (kind === "hand" ? 104 : 72);
  return (
    <div
      style={{
        position: "absolute",
        left: 40,
        right: 40,
        top: y,
        height: 130,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        opacity: inn * (1 - gone),
        transform: `translateY(${lerp(30, 0, inn) - gone * 20}px) rotate(${kind === "hand" ? -3 : 0}deg)`,
        fontFamily: kind === "hand" ? FONT.hand : FONT.display,
        fontWeight: kind === "hand" ? 700 : 600,
        fontSize: fs,
        lineHeight: 1.05,
        color: C.ink,
        textAlign: "center",
        whiteSpace: "nowrap",
      }}
    >
      {parts.map((p, i) =>
        i % 2 === 1 ? (
          <span key={i} style={{ position: "relative", display: "inline-block" }}>
            <span
              style={{
                position: "absolute",
                left: -8,
                right: `calc(${100 - 100 * ramp(t, 8, 22)}% - 8px)`,
                top: "52%",
                height: "44%",
                background: kind === "hand" ? C.coral : C.sun,
                opacity: kind === "hand" ? 0.35 : 0.9,
                borderRadius: 10,
                transform: "rotate(-1.5deg)",
              }}
            />
            <span style={{ position: "relative" }}>{p}</span>
          </span>
        ) : (
          <span key={i} style={{ whiteSpace: "pre" }}>{p}</span>
        ),
      )}
    </div>
  );
};

/** Logo usaha fiktif: lingkaran mint dengan kilau + nama. */
export const Logo: React.FC<{ x: number; y: number; scale?: number; frame: number; center?: boolean; tagline?: boolean }> = ({
  x,
  y,
  scale = 1,
  frame,
  center = false,
  tagline = true,
}) => (
  <div
    style={{
      position: "absolute",
      left: x,
      top: y,
      transform: `${center ? "translateX(-50%) " : ""}scale(${scale})`,
      transformOrigin: center ? "top center" : "left top",
      display: "flex",
      alignItems: "center",
      gap: 18,
    }}
  >
    <svg width={86} height={86} viewBox="-43 -43 86 86">
      <circle r={40} fill={C.fresh} stroke={C.ink} strokeWidth={5} />
      <g transform={`rotate(${wobble(frame, 0.05, 8)})`}>
        <path d="M0 -26 Q4 -4 26 0 Q4 4 0 26 Q-4 4 -26 0 Q-4 -4 0 -26Z" fill="#FFFFFF" />
      </g>
      <circle cx={18} cy={-18} r={6} fill={C.sun} />
    </svg>
    <div style={{ display: "flex", flexDirection: "column", lineHeight: 1 }}>
      <span style={{ fontFamily: FONT.display, fontWeight: 700, fontSize: 56, color: C.ink, whiteSpace: "nowrap" }}>{BRAND.name}</span>
      {tagline && <span style={{ fontFamily: FONT.label, fontWeight: 600, fontSize: 24, color: C.inkSoft, marginTop: 6, whiteSpace: "nowrap" }}>{BRAND.tagline}</span>}
    </div>
  </div>
);

/**
 * Transisi antar-adegan "dilap": isi baru tersapu masuk dari kiri ke kanan di belakang garis busa miring
 * yang melintasi seluruh layar. progress 0..1. Pakai di level frame (bukan di dalam kartu).
 */
export const WipeReveal: React.FC<{ progress: number; frame: number; tilt?: number; children: React.ReactNode }> = ({ progress, frame, tilt = 16, children }) => {
  const { W, H } = LAYOUT;
  if (progress <= 0) return null;
  if (progress >= 1) return <AbsoluteFill>{children}</AbsoluteFill>;
  const reach = (H / 2) * Math.tan((tilt * Math.PI) / 180) + 120;
  const cx = lerp(-reach, W + reach, progress);
  const cy = H / 2;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ clipPath: leftOfLine(W, H, cx, cy, tilt) }}>{children}</AbsoluteFill>
      <svg width={W} height={H} style={{ position: "absolute", left: 0, top: 0 }}>
        <FoamEdge x1={lineXAt(cx, cy, tilt, -40)} y1={-40} x2={lineXAt(cx, cy, tilt, H + 40)} y2={H + 40} frame={frame} seed={`wr${Math.round(rnd("w") * 9)}`} size={46} />
      </svg>
    </AbsoluteFill>
  );
};

/** Ikon kecil layanan untuk StepBar. */
const StepIcon: React.FC<{ kind: string; color: string }> = ({ kind, color }) => (
  <svg width={44} height={44} viewBox="0 0 44 44">
    {kind === "kamar" && (
      <g fill={color}>
        <rect x={4} y={22} width={36} height={10} rx={3} />
        <rect x={4} y={12} width={6} height={24} rx={3} />
        <rect x={12} y={16} width={12} height={7} rx={3} />
        <rect x={36} y={30} width={4} height={8} />
      </g>
    )}
    {kind === "sepatu" && <path d="M4 32 Q4 22 12 22 L20 20 Q26 12 32 14 L36 16 Q40 18 40 26 L40 32 Z" fill={color} />}
    {kind === "sofa" && (
      <g fill={color}>
        <rect x={8} y={12} width={28} height={14} rx={5} />
        <rect x={4} y={20} width={8} height={14} rx={4} />
        <rect x={32} y={20} width={8} height={14} rx={4} />
        <rect x={10} y={24} width={24} height={8} rx={3} />
      </g>
    )}
    {kind === "pesan" && <path d="M8 22 l9 9 l19 -20" stroke={color} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />}
  </svg>
);

/**
 * Pita langkah di bawah kartu: layanan yang sedang ditunjukkan menyala mint. Memberi penonton
 * "peta" video dan rasa maju (rehook). active boleh pecahan saat transisi.
 */
export const StepBar: React.FC<{ steps: string[]; active: number; frame: number; y?: number }> = ({ steps, active, frame, y = 1530 }) => (
  <div style={{ position: "absolute", left: 0, right: 0, top: y, display: "flex", justifyContent: "center", gap: 18 }}>
    {steps.map((s, i) => {
      const on = Math.max(0, 1 - Math.abs(active - i));
      const done = active > i + 0.5;
      const bg = on > 0.5 ? C.fresh : done ? C.freshLight : "#FFFFFF";
      const fg = on > 0.5 ? "#FFFFFF" : done ? C.freshDeep : C.inkSoft;
      return (
        <div
          key={s}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            padding: "10px 22px 10px 14px",
            borderRadius: 999,
            background: bg,
            border: `4px solid ${on > 0.5 ? C.freshDeep : "#EADBC6"}`,
            transform: `scale(${1 + on * 0.12}) translateY(${-on * 4 + Math.sin(frame * 0.12) * on * 2}px)`,
            fontFamily: FONT.label,
            fontWeight: 800,
            fontSize: 28,
            color: fg,
            textTransform: "uppercase",
            letterSpacing: 1,
          }}
        >
          <StepIcon kind={s} color={fg} />
          {s}
        </div>
      );
    })}
  </div>
);
