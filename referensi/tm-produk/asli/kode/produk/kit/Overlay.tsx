/**
 * Lapisan teks iklan di atas render 3D: judul kinetik, logo merek, callout keunggulan dengan garis
 * penunjuk ke produk, meter level pedas, kartu harga, tombol ajakan beli, vinyet.
 * Semua teks di y 300-1500 dan cukup besar untuk dibaca di layar ponsel (min. 40 px di 1080).
 */
import React from "react";
import { interpolate } from "remotion";
import { EASE_OUT, ramp } from "./core";
import { DISPLAY, SANS, SERIF } from "./fonts";

export const PALETTE = {
  red: "#c8161d",
  deep: "#5c0a0a",
  cream: "#f8eedb",
  gold: "#d8aa52",
  ink: "#1d0f0c",
  green: "#2f7a2a",
};

/** Masuk/keluar elemen: 0..1. */
export const life = (frame: number, a: number, b: number, inDur = 10, outDur = 8): number =>
  Math.min(ramp(frame, a, a + inDur, EASE_OUT), 1 - ramp(frame, b - outDur, b));

/** Judul besar kata demi kata, naik dari balik masker. */
export const Headline: React.FC<{ frame: number; words: string[]; from: number; to: number; y: number; size?: number; accent?: number; color?: string }> = ({
  frame,
  words,
  from,
  to,
  y,
  size = 150,
  accent = -1,
  color = "#ffffff",
}) => {
  const out = 1 - ramp(frame, to - 8, to);
  if (frame < from || out <= 0) return null;
  return (
    <div style={{ position: "absolute", top: y, left: 60, right: 60, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "0 26px", opacity: out }}>
      {words.map((w, i) => {
        const k = ramp(frame, from + i * 4, from + i * 4 + 10, EASE_OUT);
        return (
          <div key={i} style={{ overflow: "hidden", paddingBottom: 6 }}>
            <div
              style={{
                fontFamily: DISPLAY,
                fontSize: size,
                lineHeight: 1.02,
                color: i === accent ? PALETTE.cream : color,
                background: i === accent ? PALETTE.red : "transparent",
                padding: i === accent ? "0 18px" : 0,
                textTransform: "uppercase",
                transform: `translateY(${(1 - k) * 110}%) scale(${1 + (1 - k) * 0.1})`,
                textShadow: i === accent ? "none" : "0 6px 30px rgba(0,0,0,0.45)",
              }}
            >
              {w}
            </div>
          </div>
        );
      })}
    </div>
  );
};

/** Logo merek: kata jenis kecil berspasi + nama merek serif besar. */
export const BrandLockup: React.FC<{ frame: number; from: number; to: number; y: number; kind: string; brand: string; color?: string; size?: number }> = ({
  frame,
  from,
  to,
  y,
  kind,
  brand,
  color = PALETTE.cream,
  size = 150,
}) => {
  const o = life(frame, from, to, 14, 10);
  if (o <= 0) return null;
  const k = ramp(frame, from, from + 20, EASE_OUT);
  return (
    <div style={{ position: "absolute", top: y, left: 0, right: 0, textAlign: "center", opacity: o, color }}>
      <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 44, letterSpacing: `${0.2 + (1 - k) * 0.3}em`, textShadow: "0 3px 16px rgba(0,0,0,0.4)" }}>{kind}</div>
      <div style={{ fontFamily: SERIF, fontSize: size, lineHeight: 1, marginTop: 4, transform: `scale(${0.94 + 0.06 * k})`, textShadow: "0 6px 30px rgba(0,0,0,0.45)" }}>
        {brand}
      </div>
    </div>
  );
};

/**
 * Callout keunggulan: titik di produk -> garis -> kartu bernomor.
 * anchor = titik layar (hasil toScreen), box = pojok kiri atas kartu.
 */
export const Callout: React.FC<{
  frame: number;
  from: number;
  to: number;
  anchor: { x: number; y: number };
  box: { x: number; y: number; w: number };
  num: string;
  title: string;
  sub?: string;
  align?: "left" | "right";
  children?: React.ReactNode;
}> = ({ frame, from, to, anchor, box, num, title, sub, align = "left", children }) => {
  const o = life(frame, from, to, 12, 10);
  if (o <= 0) return null;
  const draw = ramp(frame, from, from + 12, EASE_OUT);
  const card = ramp(frame, from + 6, from + 18, EASE_OUT);
  const joinX = align === "left" ? box.x + box.w : box.x;
  const joinY = box.y + 60;
  const midX = joinX + (align === "left" ? 40 : -40);
  const len = Math.hypot(anchor.x - midX, anchor.y - joinY) + 40;
  return (
    <div style={{ position: "absolute", inset: 0, opacity: o }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <polyline
          points={`${anchor.x},${anchor.y} ${midX},${joinY} ${joinX},${joinY}`}
          fill="none"
          stroke="#ffffff"
          strokeWidth={4}
          strokeDasharray={len}
          strokeDashoffset={len * (1 - draw)}
          style={{ filter: "drop-shadow(0 2px 6px rgba(0,0,0,0.5))" }}
        />
        <circle cx={anchor.x} cy={anchor.y} r={14 * draw} fill="#ffffff" />
        <circle cx={anchor.x} cy={anchor.y} r={14 + 26 * ((frame - from) % 30) / 30} fill="none" stroke="#ffffff" strokeWidth={3} opacity={1 - ((frame - from) % 30) / 30} />
      </svg>
      <div
        style={{
          position: "absolute",
          left: box.x,
          top: box.y,
          width: box.w,
          background: "rgba(255,250,240,0.97)",
          borderRadius: 30,
          padding: "26px 30px 28px",
          boxShadow: "0 18px 50px rgba(0,0,0,0.35)",
          transform: `translateX(${(1 - card) * (align === "left" ? -60 : 60)}px)`,
          opacity: card,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <div
            style={{
              fontFamily: DISPLAY,
              fontSize: 44,
              color: PALETTE.cream,
              background: PALETTE.red,
              borderRadius: 999,
              width: 76,
              height: 76,
              flex: "none",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            {num}
          </div>
          <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 52, lineHeight: 1.08, color: PALETTE.ink }}>{title}</div>
        </div>
        {sub ? <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 40, lineHeight: 1.2, color: "#5a3a30", marginTop: 14 }}>{sub}</div> : null}
        {children}
      </div>
    </div>
  );
};

const ChiliSvg: React.FC<{ on: number; size: number; off: string }> = ({ on, size, off }) => (
  <svg width={size} height={size * 1.2} viewBox="-24 -36 48 72">
    <path d="M-10,-18 C12,-20 16,6 4,22 C0,28 -6,30 -12,34 C-4,20 -18,6 -10,-18 Z" fill={on > 0.5 ? PALETTE.red : off} />
    <path d="M-8,-18 Q-2,-30 6,-32" stroke={on > 0.5 ? "#3f8f2e" : off} strokeWidth={5} fill="none" strokeLinecap="round" />
  </svg>
);

/** Meter level pedas: 5 cabai menyala satu per satu. */
/** Tanpa x/y: tampil sebaris di dalam kartu (warna tinta gelap). */
export const LevelMeter: React.FC<{ frame: number; from: number; to?: number; x?: number; y?: number; level: number }> = ({ frame, from, to = 99999, x, y, level }) => {
  const o = life(frame, from, to);
  if (o <= 0) return null;
  const inline = x === undefined || y === undefined;
  const off = inline ? "rgba(60,20,10,0.16)" : "rgba(255,255,255,0.35)";
  const ink = inline ? PALETTE.ink : "#ffffff";
  return (
    <div style={{ position: inline ? "relative" : "absolute", left: x, top: y, opacity: o, display: "flex", gap: 22, alignItems: "flex-end", marginTop: inline ? 18 : 0 }}>
      {[1, 2, 3, 4, 5].map((n) => {
        const k = ramp(frame, from + 6 + n * 6, from + 14 + n * 6, EASE_OUT);
        const on = n <= level ? k : 0;
        return (
          <div key={n} style={{ textAlign: "center", transform: `translateY(${-on * 14}px) scale(${0.9 + on * 0.2})` }}>
            <ChiliSvg on={on} size={74} off={off} />
            <div style={{ fontFamily: DISPLAY, fontSize: 40, color: ink, opacity: 0.55 + on * 0.45 }}>{n}</div>
          </div>
        );
      })}
    </div>
  );
};

/** Kartu harga: harga coret, harga kenalan besar, stempel promo yang berputar masuk. */
export const PriceCard: React.FC<{ frame: number; from: number; to: number; y: number; was: string; now: string; unit: string; deal: string; tag: string }> = ({
  frame,
  from,
  to,
  y,
  was,
  now,
  unit,
  deal,
  tag,
}) => {
  const o = life(frame, from, to, 12, 10);
  if (o <= 0) return null;
  const k = ramp(frame, from, from + 16, EASE_OUT);
  const strike = ramp(frame, from + 14, from + 24);
  const stamp = ramp(frame, from + 26, from + 36, EASE_OUT);
  const nowK = ramp(frame, from + 18, from + 30, EASE_OUT);
  return (
    <div style={{ position: "absolute", left: 90, right: 90, top: y, opacity: o, transform: `translateY(${(1 - k) * 80}px)` }}>
      <div style={{ background: PALETTE.cream, borderRadius: 36, padding: "0 0 34px", boxShadow: "0 24px 60px rgba(0,0,0,0.35)", overflow: "hidden", textAlign: "center" }}>
        <div style={{ background: PALETTE.red, color: PALETTE.cream, fontFamily: SANS, fontWeight: 800, fontSize: 40, letterSpacing: "0.18em", padding: "18px 0" }}>{tag}</div>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", paddingLeft: 60, marginTop: 20 }}>
          <div style={{ position: "relative", fontFamily: SANS, fontWeight: 700, fontSize: 50, color: "#8a6a5e" }}>
            {was}
            <div style={{ position: "absolute", left: -6, top: "50%", height: 6, width: `${strike * 108}%`, background: PALETTE.red, transform: "rotate(-6deg)" }} />
          </div>
          <div style={{ fontFamily: DISPLAY, fontSize: 160, lineHeight: 1, color: PALETTE.red, transformOrigin: "left center", transform: `scale(${0.7 + 0.3 * nowK})`, opacity: nowK }}>{now}</div>
        </div>
        <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 42, color: PALETTE.ink, marginTop: 4, textAlign: "left", paddingLeft: 60 }}>{unit}</div>
      </div>
      <div
        style={{
          position: "absolute",
          right: -24,
          top: -96,
          width: 210,
          height: 210,
          borderRadius: 999,
          background: PALETTE.gold,
          color: PALETTE.deep,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          textAlign: "center",
          fontFamily: SANS,
          fontWeight: 800,
          fontSize: 38,
          lineHeight: 1.05,
          whiteSpace: "pre-line",
          boxShadow: "0 12px 30px rgba(0,0,0,0.35)",
          border: `6px dashed ${PALETTE.deep}`,
          transform: `rotate(${interpolate(stamp, [0, 1], [-160, 12])}deg) scale(${stamp})`,
        }}
      >
        {deal}
      </div>
    </div>
  );
};

/** Tombol ajakan beli dengan denyut dan ketukan jari (riak). */
export const CtaButton: React.FC<{ frame: number; from: number; y: number; label: string; sub: string; tapAt: number }> = ({ frame, from, y, label, sub, tapAt }) => {
  const o = ramp(frame, from, from + 12, EASE_OUT);
  if (o <= 0) return null;
  const press = frame >= tapAt && frame < tapAt + 8 ? 1 - Math.abs(frame - tapAt - 4) / 4 : 0;
  const pulse = 1 + 0.025 * Math.sin((frame - from) * 0.25);
  const ripple = frame >= tapAt ? (frame - tapAt) / 24 : -1;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, textAlign: "center", opacity: o }}>
      <div style={{ position: "relative", display: "inline-block", transform: `translateY(${(1 - o) * 60}px) scale(${pulse * (1 - press * 0.06)})` }}>
        <div
          style={{
            fontFamily: SANS,
            fontWeight: 800,
            fontSize: 74,
            color: "#ffffff",
            background: `linear-gradient(180deg, #e3262c, ${PALETTE.red} 60%, #9e0f14)`,
            borderRadius: 999,
            padding: "30px 80px 34px",
            boxShadow: "0 18px 46px rgba(120,0,0,0.5), inset 0 3px 0 rgba(255,255,255,0.35)",
            border: "4px solid rgba(255,235,200,0.9)",
          }}
        >
          {label} →
        </div>
        {ripple >= 0 && ripple <= 1 ? (
          <div
            style={{
              position: "absolute",
              left: "70%",
              top: "50%",
              width: 40 + ripple * 260,
              height: 40 + ripple * 260,
              marginLeft: -(20 + ripple * 130),
              marginTop: -(20 + ripple * 130),
              borderRadius: 999,
              border: "6px solid rgba(255,255,255,0.9)",
              opacity: 1 - ripple,
            }}
          />
        ) : null}
      </div>
      <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 44, color: "#ffffff", marginTop: 26, textShadow: "0 3px 14px rgba(0,0,0,0.45)" }}>{sub}</div>
    </div>
  );
};

/** Vinyet + kilau lensa halus di atas render. */
export const Vignette: React.FC<{ strength?: number }> = ({ strength = 0.55 }) => (
  <div
    style={{
      position: "absolute",
      inset: 0,
      background: `radial-gradient(ellipse 75% 60% at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,${strength}) 100%)`,
      pointerEvents: "none",
    }}
  />
);

/** Kilatan putih singkat (pengganti potong keras saat ledakan percikan). */
export const Flash: React.FC<{ frame: number; at: number; dur?: number; max?: number }> = ({ frame, at, dur = 10, max = 0.5 }) => {
  const k = frame < at ? 0 : 1 - ramp(frame, at, at + dur);
  if (k <= 0) return null;
  return <div style={{ position: "absolute", inset: 0, background: "#fff6ea", opacity: k * max }} />;
};

