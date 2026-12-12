import React, { useLayoutEffect, useRef, useState } from "react";
import { C, UI } from "./tokens";
import { clamp01, EASE_OUT } from "./motion";

/** Tiga titik mengetik yang melompat bergantian. */
export const TypingDots: React.FC<{ frame: number; color?: string; size?: number }> = ({ frame, color = C.ink2, size = 18 }) => (
  <div style={{ display: "flex", gap: size * 0.6, alignItems: "center", height: size * 2.2 }}>
    {[0, 1, 2].map((i) => {
      const ph = (frame * 0.22 - i * 0.9) % (Math.PI * 2);
      const up = Math.max(0, Math.sin(ph));
      return (
        <div
          key={i}
          style={{
            width: size,
            height: size,
            borderRadius: size,
            background: color,
            opacity: 0.45 + 0.55 * up,
            transform: `translateY(${-up * size * 0.6}px) scale(${0.9 + up * 0.15})`,
          }}
        />
      );
    })}
  </div>
);

const STAR = "M12 1.9l3.05 6.3 6.9 1-5 4.85 1.2 6.9L12 17.7l-6.15 3.25 1.2-6.9-5-4.85 6.9-1z";

/**
 * Bintang rating. `fill` berjalan dari 0 sampai `count` (boleh pecahan, mis. 4.9).
 * Tiap bintang terisi dari kiri lalu memantul saat penuh.
 */
export const Stars: React.FC<{ fill: number; count?: number; size?: number; gap?: number; color?: string; empty?: string }> = ({
  fill,
  count = 5,
  size = 44,
  gap = 8,
  color = C.star,
  empty = C.starEmpty,
}) => (
  <div style={{ display: "flex", gap }}>
    {Array.from({ length: count }).map((_, i) => {
      const f = clamp01(fill - i);
      const after = clamp01((fill - i - 1) / 0.6);
      const pop = f >= 1 ? 1 + 0.28 * Math.sin(Math.PI * Math.min(1, after + 0.0001)) * (after < 1 ? 1 : 0) : 0.86 + 0.14 * f;
      const id = `st-${i}-${Math.round(size)}-${Math.round(f * 100)}`;
      return (
        <svg key={i} width={size} height={size} viewBox="0 0 24 24" style={{ transform: `scale(${pop}) rotate(${f >= 1 ? 0 : -8 * (1 - f)}deg)`, overflow: "visible" }}>
          <defs>
            <clipPath id={id}>
              <rect x={0} y={0} width={24 * f} height={24} />
            </clipPath>
          </defs>
          <path d={STAR} fill={empty} stroke={C.ink} strokeWidth={1.6} strokeLinejoin="round" />
          <path d={STAR} fill={color} clipPath={`url(#${id})`} />
          <path d={STAR} fill="none" stroke={C.ink} strokeWidth={1.6} strokeLinejoin="round" />
        </svg>
      );
    })}
  </div>
);

/**
 * Coretan sorotan tangan di sekeliling frasa. `t` 0..1 = progres coretan.
 * kind: circle (lingkaran pena merah), underline (garis bergelombang), swipe (stabilo kuning di belakang).
 * Frasa tidak dipatahkan baris (nowrap); ukurannya diukur supaya coretan pas.
 */
export const Mark: React.FC<{ t: number; kind?: "circle" | "underline" | "swipe"; color?: string; children: React.ReactNode }> = ({
  t,
  kind = "circle",
  color,
  children,
}) => {
  const ref = useRef<HTMLSpanElement>(null);
  const [box, setBox] = useState({ w: 0, h: 0 });
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const w = el.offsetWidth;
    const h = el.offsetHeight;
    if (w !== box.w || h !== box.h) setBox({ w, h });
  });
  const p = EASE_OUT(clamp01(t));
  const { w, h } = box;
  let art: React.ReactNode = null;
  if (w > 0 && p > 0) {
    if (kind === "swipe") {
      const sw = (w + 24) * p;
      art = (
        <svg width={w + 40} height={h} style={{ position: "absolute", left: -18, top: 0, overflow: "visible", zIndex: -1 }}>
          <path d={`M4 ${h * 0.34} L${sw} ${h * 0.28} L${sw + 6} ${h * 0.9} L0 ${h * 0.94} Z`} fill={color ?? C.swipe} />
        </svg>
      );
    } else if (kind === "underline") {
      const y = h * 0.98;
      const n = Math.max(3, Math.round(w / 70));
      let d = `M-6 ${y}`;
      for (let i = 0; i < n; i++) {
        const x0 = -6 + ((w + 12) * i) / n;
        const x1 = -6 + ((w + 12) * (i + 1)) / n;
        d += ` Q${(x0 + x1) / 2} ${y + (i % 2 ? 12 : -8)} ${x1} ${y}`;
      }
      d += ` M${w * 0.15} ${y + 18} Q${w * 0.6} ${y + 10} ${w + 4} ${y + 16}`;
      art = (
        <svg width={w} height={h} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
          <path d={d} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p} stroke={color ?? C.mark} strokeWidth={6} strokeLinecap="round" fill="none" />
        </svg>
      );
    } else {
      const px = 16;

      const L = -px;
      const R = w + px;
      const T = h * 0.1;
      const B = h * 0.98;
      const d = `M${L + 30} ${T + 6} C${w * 0.4} ${T - 8} ${R + 8} ${T - 2} ${R} ${h * 0.5} C${R - 6} ${B + 4} ${w * 0.3} ${B + 6} ${L + 4} ${B - 10} C${L - 10} ${B - 26} ${L - 2} ${T + 10} ${w * 0.35} ${T - 4} C${w * 0.5} ${T - 8} ${w * 0.62} ${T - 6} ${w * 0.7} ${T - 2}`;
      art = (
        <svg width={w} height={h} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
          <path d={d} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p} stroke={color ?? C.mark} strokeWidth={5.5} strokeLinecap="round" fill="none" />
        </svg>
      );
    }
  }
  return (
    <span ref={ref} style={{ position: "relative", whiteSpace: "nowrap", display: "inline-block", zIndex: 0 }}>
      {art}
      {children}
    </span>
  );
};

/**
 * Angka gulung (odometer) satu desimal dengan koma: 4.9 -> "4,9".
 * Digit terakhir bergulung terus, digit depan ikut berganti saat lewat 9.
 */
export const RollNumber: React.FC<{ value: number; size: number; font: string; color?: string }> = ({ value, size, font, color = C.ink }) => {
  const v10 = Math.max(0, value * 10);
  const last = v10 % 10;
  const first = Math.floor(v10 / 10) + Math.max(0, last - 9);
  const lh = size * 1.3;
  const Col: React.FC<{ pos: number }> = ({ pos }) => (
    <div style={{ height: lh, overflow: "hidden", position: "relative", width: size * 0.62 }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: -pos * lh, textAlign: "center" }}>
        {Array.from({ length: 11 }).map((_, i) => (
          <div key={i} style={{ height: lh, lineHeight: `${lh}px` }}>
            {i % 10}
          </div>
        ))}
      </div>
    </div>
  );
  return (
    <div style={{ display: "flex", alignItems: "flex-end", fontFamily: font, fontSize: size, color, lineHeight: 1 }}>
      <Col pos={first} />
      <div style={{ height: lh, lineHeight: `${lh}px`, width: size * 0.26, textAlign: "center" }}>,</div>
      <Col pos={last} />
    </div>
  );
};

/** Pil rating di bar atas: bintang + rata-rata + jumlah ulasan yang bertambah. `bump` 0..1 = denyut saat bertambah. */
export const RatingPill: React.FC<{ value: number; count: number; bump?: number; frame: number }> = ({ value, count, bump = 0 }) => (
  <div
    style={{
      display: "flex",
      alignItems: "center",
      gap: 12,
      padding: "12px 24px 12px 16px",
      background: C.card,
      border: `3px solid ${C.ink}`,
      borderRadius: 999,
      boxShadow: "0 6px 0 rgba(47,31,59,0.13)",
      fontFamily: UI,
      transform: `scale(${1 + bump * 0.08})`,
    }}
  >
    <Stars fill={1} count={1} size={42} />
    <span style={{ fontWeight: 900, fontSize: 40, color: C.ink }}>{value.toFixed(1).replace(".", ",")}</span>
    <span style={{ fontWeight: 700, fontSize: 30, color: C.ink2 }}>
      · {Math.round(count).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".")} ulasan
    </span>
  </div>
);
