import React from "react";
import { C, DISPLAY, MONO } from "./tokens";
import { clamp01 } from "./motion";

/**
 * CalendarFlip: kalender meja dengan angka split-flap. `day` boleh pecahan:
 * bagian bulat = hari yang tampil, pecahan = progres lipatan ke hari berikutnya (0..1).
 * Atur easing lipatan di cerita (mis. tiap hari lipat 6 frame lalu diam).
 */
export const CalendarFlip: React.FC<{ day: number; width?: number; label?: string; foot?: string }> = ({
  day,
  width = 320,
  label = "HARI KE-",
  foot,
}) => {
  const n = Math.floor(day);
  const f = clamp01(day - n);
  const headH = width * 0.26;
  const bodyH = width * 0.9;
  const half = bodyH / 2;
  const fs = width * 0.56;

  const Num: React.FC<{ v: number }> = ({ v }) => (
    <div
      style={{
        height: bodyH,
        width,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: DISPLAY,
        fontWeight: 800,
        fontSize: v >= 100 ? fs * 0.72 : fs,
        color: C.ink,
        lineHeight: 1,
      }}
    >
      {v}
    </div>
  );

  const Half: React.FC<{ v: number; part: "top" | "bottom"; style?: React.CSSProperties; shade?: number }> = ({ v, part, style, shade = 0 }) => (
    <div
      style={{
        position: "absolute",
        left: 0,
        top: part === "top" ? 0 : half,
        width,
        height: half,
        overflow: "hidden",
        background: C.paper,
        backfaceVisibility: "hidden",
        ...style,
      }}
    >
      <div style={{ position: "absolute", top: part === "top" ? 0 : -half }}>
        <Num v={v} />
      </div>
      {shade > 0 ? <div style={{ position: "absolute", inset: 0, background: C.ink, opacity: shade }} /> : null}
    </div>
  );

  const flipping = f > 0.001 && f < 0.999;
  const shown = f >= 0.999 ? n + 1 : n;
  const next = n + 1;

  return (
    <div style={{ width, position: "relative" }}>
      {/* cincin */}
      {[0.28, 0.72].map((k) => (
        <div
          key={k}
          style={{
            position: "absolute",
            left: width * k - 10,
            top: -26,
            width: 20,
            height: 52,
            borderRadius: 10,
            background: C.ink,
            zIndex: 3,
          }}
        />
      ))}
      <div style={{ boxShadow: `0 0 0 5px ${C.ink}`, background: C.paper }}>
        <div
          style={{
            height: headH,
            background: C.accent,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontFamily: MONO,
            fontWeight: 700,
            fontSize: width * 0.1,
            letterSpacing: 3,
            color: C.ink,
          }}
        >
          {label}
        </div>
        <div style={{ position: "relative", height: bodyH, perspective: 1400 }}>
          {flipping ? (
            <>
              <Half v={next} part="top" />
              <Half v={n} part="bottom" shade={f < 0.5 ? 0.12 * (1 - f * 2) : 0} />
              {f < 0.5 ? (
                <Half v={n} part="top" shade={f * 0.5} style={{ transformOrigin: "50% 100%", transform: `rotateX(${-f * 180}deg)` }} />
              ) : (
                <Half v={next} part="bottom" shade={(1 - f) * 0.5} style={{ transformOrigin: "50% 0%", transform: `rotateX(${(1 - f) * 180}deg)` }} />
              )}
            </>
          ) : (
            <>
              <Half v={shown} part="top" />
              <Half v={shown} part="bottom" />
            </>
          )}
          <div style={{ position: "absolute", left: 0, right: 0, top: half - 2, height: 4, background: C.ink, opacity: 0.85 }} />
        </div>
      </div>
      {foot ? (
        <div style={{ marginTop: 26, display: "flex", justifyContent: "center", whiteSpace: "nowrap", fontFamily: MONO, fontWeight: 500, fontSize: 30, color: C.ink2 }}>{foot}</div>
      ) : null}
    </div>
  );
};
