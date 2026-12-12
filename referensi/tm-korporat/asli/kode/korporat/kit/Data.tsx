import React from "react";
import { interpolate } from "remotion";
import { BRAND, C, SANS, SERIF } from "./tokens";
import { EASE_IO, EASE_OUT, clamp01, idNum, prog } from "./motion";
import { Icon } from "./Icons";

/**
 * Angka pencapaian yang menghitung naik. `plain` = tanpa pemisah ribuan (untuk tahun).
 * Garis bawah tumbuh saat angka selesai. `light` = di atas bidang merek.
 */
export const StatCounter: React.FC<{
  f: number;
  at: number;
  to: number;
  from?: number;
  dur?: number;
  label: string;
  prefix?: string;
  suffix?: string;
  plain?: boolean;
  light?: boolean;
  size?: number;
  width?: number;
}> = ({ f, at, to, from = 0, dur = 30, label, prefix = "", suffix = "", plain, light, size = 120, width = 280 }) => {
  const t = prog(f, at, at + dur, EASE_OUT);
  const v = from + (to - from) * t;
  const shown = plain ? String(Math.round(v)) : idNum(v);
  const o = prog(f, at - 4, at + 8);
  const done = prog(f, at + dur - 6, at + dur + 8);
  return (
    <div style={{ width, opacity: o, transform: `translateY(${(1 - o) * 24}px)` }}>
      <div
        style={{
          fontFamily: SANS,
          fontWeight: 700,
          fontSize: size,
          lineHeight: 1,
          letterSpacing: -size * 0.045,
          color: light ? C.onBrand : C.ink,
          fontVariantNumeric: "tabular-nums",
          whiteSpace: "nowrap",
          transform: `scale(${1 + done * (1 - done) * 0.12})`,
          transformOrigin: "left bottom",
        }}
      >
        {prefix && <span style={{ fontFamily: SERIF, fontStyle: "italic", fontWeight: 400, fontSize: size * 0.42, letterSpacing: 0, marginRight: 8 }}>{prefix}</span>}
        {shown}
        {suffix && <span style={{ fontSize: size * 0.5, marginLeft: 4 }}>{suffix}</span>}
      </div>
      <div style={{ height: 3, width: `${done * 100}%`, background: light ? "rgba(255,255,255,0.55)" : BRAND.color, margin: "16px 0 14px" }} />
      <div style={{ fontFamily: SANS, fontWeight: 500, fontSize: 34, lineHeight: 1.2, color: light ? C.onBrand2 : C.ink2 }}>{label}</div>
    </div>
  );
};

export type Milestone = { year: string; title: string; icon: string };

/**
 * Garis waktu mendatar: lintasan tergambar kiri ke kanan, titik muncul berurutan,
 * kartu bergantian di atas dan bawah lintasan supaya teks lebar dan terbaca di HP.
 * Tinggi 560. `step` = jarak frame antar titik.
 */
export const Timeline: React.FC<{ f: number; at: number; items: Milestone[]; width: number; step?: number; trackColor?: string }> = ({
  f,
  at,
  items,
  width,
  step = 14,
  trackColor = BRAND.color,
}) => {
  const n = items.length;
  const pad = 40;
  const gap = (width - pad * 2) / (n - 1);
  const trackY = 280;
  const draw = prog(f, at, at + step * (n - 1) + 10, EASE_IO);
  const cardW = Math.min(420, gap * 2 - 30);
  return (
    <div style={{ position: "relative", width, height: 560 }}>
      <div style={{ position: "absolute", left: pad, top: trackY - 2, width: width - pad * 2, height: 4, background: C.line, borderRadius: 2 }} />
      <div style={{ position: "absolute", left: pad, top: trackY - 5, width: (width - pad * 2) * draw, height: 10, background: trackColor, borderRadius: 5 }} />
      {items.map((it, i) => {
        const x = pad + gap * i;
        const t0 = at + i * step;
        const pop = prog(f, t0, t0 + 12, EASE_OUT);
        const active = prog(f, t0, t0 + 8) * (1 - prog(f, t0 + step, t0 + step + 8));
        const isLast = i === n - 1;
        const glow = isLast ? prog(f, t0, t0 + 10) : active;
        const above = i % 2 === 0;
        let left = x - cardW / 2;
        left = Math.max(0, Math.min(width - cardW, left));
        const stemTop = above ? trackY - 46 : trackY + 14;
        return (
          <React.Fragment key={i}>
            {/* tangkai */}
            <div style={{ position: "absolute", left: x - 1.5, top: stemTop, width: 3, height: 32 * pop, background: C.ink3, transformOrigin: above ? "bottom" : "top", marginTop: above ? 32 * (1 - pop) : 0 }} />
            {/* titik */}
            <div
              style={{
                position: "absolute",
                left: x - 18,
                top: trackY - 18,
                width: 36,
                height: 36,
                borderRadius: 18,
                background: C.card,
                border: `5px solid ${trackColor}`,
                transform: `scale(${pop * (1 + glow * 0.25)})`,
                boxShadow: `0 0 0 ${glow * 14}px ${BRAND.soft}`,
              }}
            />
            {/* kartu */}
            <div
              style={{
                position: "absolute",
                left,
                top: above ? 0 : trackY + 50,
                width: cardW,
                height: 228,
                display: "flex",
                flexDirection: "column",
                justifyContent: above ? "flex-end" : "flex-start",
                alignItems: left === x - cardW / 2 ? "center" : left === 0 ? "flex-start" : "flex-end",
                textAlign: left === x - cardW / 2 ? "center" : left === 0 ? "left" : "right",
                opacity: pop,
                transform: `translateY(${(1 - pop) * (above ? 30 : -30)}px)`,
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                <Icon name={it.icon} size={50} color={BRAND.color} draw={prog(f, t0 + 2, t0 + 22)} />
                <div style={{ fontFamily: SERIF, fontWeight: 500, fontSize: 72, lineHeight: 1, color: isLast ? BRAND.color : C.ink, fontVariantNumeric: "lining-nums" }}>{it.year}</div>
              </div>
              <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 38, lineHeight: 1.18, color: C.ink, marginTop: 12, maxWidth: cardW }}>{it.title}</div>
            </div>
          </React.Fragment>
        );
      })}
    </div>
  );
};

/**
 * Kisi orang: `total` ikon kecil (kepala + bahu); yang menyala = `lit` (boleh pecahan,
 * dianimasikan dari luar). Dipakai untuk "dari 4 jadi 40 orang".
 */
export const PeopleGrid: React.FC<{ lit: number; total?: number; cols?: number; cell?: number; color?: string }> = ({
  lit,
  total = 40,
  cols = 10,
  cell = 78,
  color = BRAND.color,
}) => (
  <div style={{ display: "grid", gridTemplateColumns: `repeat(${cols}, ${cell}px)`, gap: 0 }}>
    {Array.from({ length: total }).map((_, i) => {
      const on = clamp01(lit - i);
      const s = interpolate(on, [0, 0.5, 1], [1, 1.25, 1]);
      return (
        <svg key={i} width={cell} height={cell} viewBox="0 0 40 40" style={{ transform: `scale(${s})` }}>
          <circle cx={20} cy={13} r={7} fill={on > 0.5 ? color : C.line} />
          <path d="M7 36 Q8 23 20 23 Q32 23 33 36 Z" fill={on > 0.5 ? color : C.line} />
        </svg>
      );
    })}
  </div>
);
