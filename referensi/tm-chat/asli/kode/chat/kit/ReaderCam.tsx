import React from "react";
import { Emoji, EmojiName, RichText } from "./Emoji";
import { Face, Look, Mood } from "./Face";
import { EASE_OUT, EASE_POP, clamp01, rnd } from "./motion";
import { C, DISPLAY, L } from "./tokens";

/**
 * Kamera reaksi: wajah "kamu" (pemilik HP) di pojok kiri atas, caption reaksi di sebelahnya.
 * `moodSince` dan `capSince` = frame saat ekspresi/caption terakhir berganti (untuk animasi masuk).
 */
export const ReaderCam: React.FC<{
  look: Look;
  mood: Mood;
  moodSince: number;
  caption: string;
  capSince: number;
  f: number;
  label?: string;
}> = ({ look, mood, moodSince, caption, capSince, f, label = "KAMU" }) => {
  // yang sudah terpasang di frame 0 tampil penuh (frame pertama tidak boleh kosong)
  const mt = moodSince <= 0 ? 99 : f - moodSince;
  const pop = 1 + 0.12 * Math.sin(Math.PI * clamp01(mt / 9));
  const nervous = mood === "panik" || mood === "takut" ? 1 : 0;
  const bob = Math.sin(f * 0.12) * 4;
  const ct = capSince <= 0 ? 99 : f - capSince;
  const cp = EASE_POP(clamp01(ct / 10));
  const s = L.camSize;
  return (
    <>
      <div
        style={{
          position: "absolute",
          left: 54,
          top: L.camTop + bob,
          width: s,
          height: s,
          borderRadius: 54,
          overflow: "hidden",
          boxShadow: `0 0 0 7px ${C.accent}, 0 20px 40px rgba(0,0,0,0.45)`,
          transform: `scale(${pop}) rotate(${nervous * Math.sin(f * 1.9) * 2.2}deg)`,
        }}
      >
        <Face look={look} mood={mood} f={f} size={s} round={false} shake={nervous} tilt={Math.sin(f * 0.07) * 3} />
      </div>
      <div
        style={{
          position: "absolute",
          left: 54 + s / 2 - 62,
          top: L.camTop + s - 18 + bob,
          width: 124,
          textAlign: "center",
          background: C.accent,
          color: "#fff",
          fontFamily: DISPLAY,
          fontWeight: 800,
          fontSize: 28,
          letterSpacing: 2,
          borderRadius: 18,
          padding: "2px 0",
        }}
      >
        {label}
      </div>
      <div
        style={{
          position: "absolute",
          left: 318,
          right: 40,
          top: L.camTop - 6,
          height: s + 12,
          display: "flex",
          alignItems: "center",
        }}
      >
        {caption && (
          <div
            style={{
              fontFamily: DISPLAY,
              fontWeight: 800,
              fontSize: 64,
              lineHeight: 1.06,
              letterSpacing: -1,
              color: C.captionInk,
              transform: `scale(${0.82 + 0.18 * cp}) rotate(${(1 - cp) * -3}deg)`,
              transformOrigin: "0% 50%",
              opacity: clamp01((ct + 2) / 5),
              textShadow: "0 4px 0 rgba(0,0,0,0.35)",
            }}
          >
            <RichText text={caption} hot={C.captionHot} />
          </div>
        )}
      </div>
    </>
  );
};

/** Emoji kecil meletup melingkari kamera reaksi (tidak menutupi caption). */
export const RingBurst: React.FC<{ emoji: EmojiName; t: number; x: number; y: number; seed: string; count?: number }> = ({ emoji, t, x, y, seed, count = 7 }) => {
  if (t < 0 || t > 30) return null;
  return (
    <>
      {Array.from({ length: count }).map((_, i) => {
        // sudut menyebar ke kiri, bawah, dan atas kamera (sisi kanan = caption, dihindari)
        const a = Math.PI * (0.45 + (i / (count - 1)) * 1.25) + (rnd(`${seed}r${i}`) - 0.5) * 0.3;
        const d = 120 + 70 * EASE_OUT(clamp01(t / 14));
        const size = 52 + rnd(`${seed}s${i}`) * 20;
        const op = 1 - clamp01((t - 18) / 12);
        return (
          <div key={i} style={{ position: "absolute", left: x + Math.cos(a) * d - size / 2, top: y + Math.sin(a) * d * 0.9 - size / 2, opacity: op, transform: `scale(${EASE_POP(clamp01(t / 7))}) rotate(${Math.sin(t * 0.5 + i) * 15}deg)` }}>
            <Emoji name={emoji} size={size} />
          </div>
        );
      })}
    </>
  );
};

/** Semburan emoji dari titik (x, y) kanvas; jatuh dengan gravitasi. */
export const Burst: React.FC<{ emoji: EmojiName; t: number; x: number; y: number; seed: string; count?: number; spread?: number }> = ({ emoji, t, x, y, seed, count = 12, spread = 1 }) => {
  if (t < 0 || t > 40) return null;
  return (
    <>
      {Array.from({ length: count }).map((_, i) => {
        // sebar merata ke kiri-kanan (bukan bergerombol): sudut dibagi rata lalu digoyang sedikit
        const a = -Math.PI / 2 + ((i + 0.5) / count - 0.5) * 2.6 * spread + (rnd(`${seed}a${i}`) - 0.5) * 0.3;
        const v = 26 + rnd(`${seed}v${i}`) * 22;
        const tt = t - rnd(`${seed}d${i}`) * 4;
        if (tt < 0) return null;
        const px = x + Math.cos(a) * v * tt * 1.1;
        const py = y + Math.sin(a) * v * tt + 1.3 * tt * tt;
        const size = 58 + rnd(`${seed}s${i}`) * 26;
        const op = 1 - clamp01((tt - 22) / 12);
        return (
          <div key={i} style={{ position: "absolute", left: px - size / 2, top: py - size / 2, opacity: op, transform: `rotate(${(rnd(`${seed}r${i}`) - 0.5) * 50 + tt * 3}deg) scale(${EASE_OUT(clamp01(tt / 6))})` }}>
            <Emoji name={emoji} size={size} />
          </div>
        );
      })}
    </>
  );
};
