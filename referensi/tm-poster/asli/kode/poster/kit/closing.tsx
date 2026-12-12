/**
 * Penutup: kotak chat (prompt diketik lalu dikirim) dan ajakan (CTA) dengan merek emas.
 * Isi teks lewat props; pembeli boleh mengganti atau membuang penutup ini.
 */
import React from "react";
import { AbsoluteFill, Easing, interpolate } from "remotion";
import { lerp, ramp } from "../../../core/ease";
import { GOLD, SANS, SERIF } from "./palette";

/** Kotak chat: muncul di `start`, mengetik 32 f, kirim, lalu naik ke atas saat `liftAt`. */
export const ChatBox: React.FC<{ f: number; prompt: string; start: number; liftAt: number; header?: string }> = ({ f, prompt: PROMPT, start: CHAT, liftAt: CTA, header = "TYPEMOTION · 1 KETIKAN" }) => {
  const appear = ramp(f, CHAT, CHAT + 6, Easing.out(Easing.cubic));
  const n = Math.round(interpolate(f, [CHAT + 4, CHAT + 36], [0, PROMPT.length], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  const sent = ramp(f, CHAT + 40, CHAT + 46);
  const lift = ramp(f, CTA, CTA + 12, Easing.inOut(Easing.cubic));
  const caret = Math.floor(f / 8) % 2 === 0 && sent < 0.5;
  return (
    <div
      style={{
        position: "absolute",
        left: 70,
        right: 70,
        top: lerp(760, 340, lift),
        opacity: appear,
        transform: `scale(${lerp(0.94, 1, appear) * lerp(1, 0.9, lift)})`,
        transformOrigin: "50% 0",
        borderRadius: 34,
        background: "rgba(22,9,34,0.9)",
        border: "2px solid rgba(248,217,142,0.75)",
        boxShadow: "0 20px 60px rgba(0,0,0,0.6), 0 0 40px rgba(248,217,142,0.18)",
        padding: "30px 34px 30px 38px",
      }}
    >
      <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 28, letterSpacing: "0.2em", color: "#F8D98E", marginBottom: 18 }}>{header}</div>
      <div style={{ display: "flex", alignItems: "flex-end", gap: 24 }}>
        <div style={{ flex: 1, fontFamily: SANS, fontWeight: 600, fontSize: 44, lineHeight: 1.3, color: "#FFF6EA", minHeight: 172 }}>
          {PROMPT.slice(0, n)}
          <span style={{ opacity: caret ? 1 : 0, color: "#F8D98E" }}>|</span>
        </div>
        <div
          style={{
            width: 84,
            height: 84,
            borderRadius: 42,
            flexShrink: 0,
            background: sent > 0.5 ? "#FFF3CF" : "#F8D98E",
            transform: `scale(${1 - 0.15 * Math.sin(sent * Math.PI)})`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontFamily: SANS,
            fontWeight: 700,
            fontSize: 44,
            color: "#2A1236",
          }}
        >
          ↑
        </div>
      </div>
    </div>
  );
};

/** Gelap lembut di belakang kotak chat / CTA supaya teks terbaca. Muncul mulai `start`. */
export const CloseShade: React.FC<{ f: number; start: number }> = ({ f, start }) =>
  f >= start - 4 ? (
    <AbsoluteFill style={{ opacity: ramp(f, start - 4, start + 6), background: "linear-gradient(180deg, rgba(10,3,20,0.6) 0%, rgba(10,3,20,0.5) 50%, rgba(10,3,20,0.1) 62%)" }} />
  ) : null;

const ctaText: React.CSSProperties = {
  fontFamily: SANS,
  fontWeight: 700,
  lineHeight: 1.2,
  color: "#FFF6EA",
  textShadow: "0 3px 14px rgba(20,0,30,0.95), 0 0 4px rgba(20,0,30,0.8)",
};

/** Ajakan 3 baris: pertanyaan, instruksi (kata kunci emas), merek. Mulai di `at`, top default 724. */
export const Cta: React.FC<{ f: number; at: number; ask: string; pre: string; key_: string; post: React.ReactNode; brand: string; top?: number }> = ({
  f,
  at: CTA,
  ask,
  pre,
  key_,
  post,
  brand,
  top = 724,
}) =>
  f >= CTA ? (
    <div style={{ position: "absolute", left: 40, right: 40, top, textAlign: "center" }}>
      <div style={{ ...ctaText, fontSize: 60, opacity: ramp(f, CTA + 6, CTA + 12), transform: `translateY(${(1 - ramp(f, CTA + 6, CTA + 18, Easing.out(Easing.cubic))) * 18}px)` }}>{ask}</div>
      <div style={{ ...ctaText, marginTop: 18, fontSize: 56, opacity: ramp(f, CTA + 14, CTA + 20), transform: `scale(${1 + 0.08 * (1 - ramp(f, CTA + 14, CTA + 26, Easing.out(Easing.cubic)))})` }}>
        {pre}
        <span style={{ color: "#F8D98E" }}>{key_}</span>
        {post}
      </div>
      <div
        style={{
          marginTop: 34,
          fontFamily: SERIF,
          fontWeight: 700,
          fontSize: 54,
          letterSpacing: "0.1em",
          backgroundImage: GOLD,
          WebkitBackgroundClip: "text",
          backgroundClip: "text",
          color: "transparent",
          filter: "drop-shadow(0 3px 8px rgba(20,0,30,0.9))",
          opacity: ramp(f, CTA + 22, CTA + 28),
        }}
      >
        {brand}
      </div>
    </div>
  ) : null;
