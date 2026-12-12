import React from "react";
import { C, FONT, STROKE } from "./tokens";
import { rp } from "./format";
import { clamp01, pop, ramp } from "./motion";
import { Easing } from "remotion";

/** Perkiraan lebar teks Dela Gothic One (em per karakter) untuk memilih ukuran font yang muat. */
export const displayWidth = (s: string, size: number) =>
  [...s].reduce(
    (w, ch) =>
      w +
      (ch === "." || ch === "," || ch === ":" ? 0.38 : ch === " " ? 0.32 : ch === "%" ? 1.05 : /[0-9]/.test(ch) ? 0.8 : /[A-Z]/.test(ch) ? 0.96 : 0.8),
    0,
  ) * size;

export const fitSize = (s: string, maxW: number, maxSize: number) => Math.min(maxSize, maxW / (displayWidth(s, 1) || 1));

/**
 * Coretan tangan: dua sapuan spidol bergelombang yang tergambar dari kiri ke kanan.
 * `p` 0..1 progres gambar. Koordinat dalam kotak w x h.
 */
export const HandSlash: React.FC<{ w: number; h: number; p: number; color?: string; width?: number }> = ({ w, h, p, color = C.field, width = 8 }) => {
  // satu sapuan miring yang sedikit melengkung + kait kecil di ujung (seperti spidol diangkat).
  // Sengaja tipis supaya harga lama tetap terbaca.
  const d1 = `M${-w * 0.05} ${h * 0.7} C ${w * 0.3} ${h * 0.6}, ${w * 0.62} ${h * 0.44}, ${w * 1.04} ${h * 0.3} q ${w * 0.03} ${-h * 0.02} ${w * 0.01} ${h * 0.1}`;
  const L = w * 1.3;
  const p1 = clamp01(p);
  return (
    <svg width={w} height={h} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
      <path d={d1} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={L} strokeDashoffset={L * (1 - p1)} />
    </svg>
  );
};

/**
 * PriceTag: label harga kertas yang meledak masuk (overshoot), harga lama dicoret tangan,
 * harga baru muncul dengan sapuan stabilo. Pivot di lubang tali (kiri tengah).
 * Taruh di dalam elemen `position: absolute` di titik lubangnya; komponen menggambar dirinya
 * ke kanan dari titik itu. `t` = frame sejak label mulai muncul (negatif = belum ada).
 */
export const PriceTag: React.FC<{
  t: number;
  oldPrice: number;
  newPrice: number;
  w?: number;
  h?: number;
  label?: string;
  newLabel?: string;
  swing?: number;
  /** jadwal relatif terhadap t: kapan coretan mulai, kapan harga baru meledak */
  slashAt?: number;
  newAt?: number;
}> = ({ t, oldPrice, newPrice, w = 620, h = 360, label = "HARGA NORMAL", newLabel = "HARGA KILAT", swing = 0, slashAt = 14, newAt = 26 }) => {
  if (t < 0) return null;
  const s = pop(t, 8, 210);
  const slashP = ramp(t, slashAt, slashAt + 12, Easing.out(Easing.quad));
  const nS = pop(t - newAt, 7, 230);
  const hi = ramp(t, newAt + 4, newAt + 14, Easing.out(Easing.cubic));
  const padL = 96;
  const inner = w - padL - 70;
  const oldTxt = rp(oldPrice);
  const newTxt = rp(newPrice);
  const oldSize = fitSize(oldTxt, inner * 0.75, 56);
  const newSize = fitSize(newTxt, inner, 104);
  const shape = `M58 0 L${w - 16} 0 Q${w} 0 ${w} 16 L${w} ${h - 16} Q${w} ${h} ${w - 16} ${h} L58 ${h} L0 ${h / 2} Z`;
  return (
    <div
      style={{
        position: "absolute",
        left: -44,
        top: -h / 2,
        width: w,
        height: h,
        transformOrigin: `44px ${h / 2}px`,
        transform: `scale(${s}) rotate(${swing}deg)`,
      }}
    >
      <svg width={w + 20} height={h + 20} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
        <path d={shape} fill={C.shadow} transform="translate(12 12)" />
        <path d={shape} fill={C.paper} stroke={C.ink} strokeWidth={STROKE} strokeLinejoin="round" />
        {/* lubang dan cincin penguat */}
        <circle cx={44} cy={h / 2} r={22} fill={C.paperDeep} stroke={C.ink} strokeWidth={4} />
        <circle cx={44} cy={h / 2} r={11} fill={C.shadow} stroke={C.ink} strokeWidth={3} />
        {/* garis sobek putus-putus */}
        <path d={`M${padL - 20} 22 L${padL - 20} ${h - 22}`} stroke={C.ink} strokeWidth={3} strokeDasharray="10 9" opacity={0.45} />
        {/* barcode kecil */}
        {Array.from({ length: 14 }).map((_, i) => (
          <rect key={i} x={w - 52} y={40 + i * 9} width={26} height={i % 3 === 0 ? 5 : 3} fill={C.ink} opacity={0.75} />
        ))}
      </svg>
      <div style={{ position: "absolute", left: padL, top: 28, fontFamily: FONT.label, fontWeight: 700, fontSize: 26, letterSpacing: 3, color: C.inkSoft }}>
        {label}
      </div>
      <div style={{ position: "absolute", left: padL, top: 64, height: oldSize * 1.25 }}>
        <div style={{ fontFamily: FONT.display, fontSize: oldSize, lineHeight: 1.2, color: slashP > 0.6 ? C.inkSoft : C.ink, whiteSpace: "nowrap", position: "relative" }}>
          {oldTxt}
          <HandSlash w={displayWidth(oldTxt, oldSize) + 10} h={oldSize * 1.2} p={slashP} />
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          left: padL,
          top: 160,
          padding: "6px 14px",
          background: C.ink,
          color: C.acid,
          fontFamily: FONT.label,
          fontWeight: 700,
          fontSize: 26,
          letterSpacing: 3,
          transform: `scale(${clamp01(nS * 1.4)})`,
          transformOrigin: "left center",
        }}
      >
        {newLabel}
      </div>
      <div
        style={{
          position: "absolute",
          left: padL - 8,
          top: 206,
          transformOrigin: "20% 60%",
          transform: `scale(${nS}) rotate(${(1 - nS) * -8}deg)`,
        }}
      >
        {/* sapuan stabilo di belakang harga */}
        <div
          style={{
            position: "absolute",
            left: -6,
            top: newSize * 0.22,
            height: newSize * 0.92,
            width: (displayWidth(newTxt, newSize) + 24) * hi,
            background: C.acid,
            transform: "skewX(-8deg) rotate(-1.5deg)",
            borderRadius: 6,
          }}
        />
        <div style={{ position: "relative", fontFamily: FONT.display, fontSize: newSize, lineHeight: 1.25, color: C.ink, whiteSpace: "nowrap", paddingLeft: 8 }}>{newTxt}</div>
      </div>
    </div>
  );
};
