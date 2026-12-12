import React from "react";
import { C, FONT, STROKE } from "./tokens";
import { jam } from "./format";
import { clamp01, FPS } from "./motion";
import { Easing, interpolate } from "remotion";

/**
 * FlipDigit: satu keping split-flap. `from` -> `to`, `p` 0..1 progres lipatan.
 * Paruh atas lama jatuh (0..0.5), paruh bawah baru menutup (0.5..1).
 */
export const FlipDigit: React.FC<{ from: string; to: string; p: number; w: number; h: number; bg?: string; fg?: string }> = ({
  from,
  to,
  p,
  w,
  h,
  bg = C.ink,
  fg = C.acid,
}) => {
  const half = h / 2;
  const fs = h * 0.78;
  const face = (v: string, part: "top" | "bottom", extra?: React.CSSProperties, shade = 0) => (
    <div
      style={{
        position: "absolute",
        left: 0,
        top: part === "top" ? 0 : half,
        width: w,
        height: half,
        overflow: "hidden",
        background: bg,
        borderRadius: part === "top" ? "10px 10px 0 0" : "0 0 10px 10px",
        ...extra,
      }}
    >
      <div
        style={{
          position: "absolute",
          left: 0,
          top: part === "top" ? 0 : -half,
          width: w,
          height: h,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: FONT.display,
          fontSize: fs,
          lineHeight: 1,
          color: fg,
        }}
      >
        {v}
      </div>
      {shade > 0 && <div style={{ position: "absolute", inset: 0, background: `rgba(0,0,0,${shade})` }} />}
    </div>
  );
  const p1 = clamp01(p / 0.5);
  const p2 = clamp01((p - 0.5) / 0.5);
  const flipping = p > 0 && p < 1;
  return (
    <div style={{ position: "relative", width: w, height: h, perspective: 900 }}>
      {/* statis: atas = baru, bawah = lama sampai tertutup */}
      {face(flipping ? to : to, "top")}
      {face(flipping ? from : to, "bottom", undefined, flipping ? 0.25 * (1 - p2) : 0)}
      {flipping && p1 < 1 &&
        face(from, "top", { transformOrigin: "50% 100%", transform: `rotateX(${-90 * p1}deg)`, backfaceVisibility: "hidden" }, p1 * 0.4)}
      {flipping && p2 > 0 &&
        face(to, "bottom", { transformOrigin: "50% 0%", transform: `rotateX(${90 * (1 - p2)}deg)`, backfaceVisibility: "hidden" }, (1 - p2) * 0.4)}
      {/* garis engsel */}
      <div style={{ position: "absolute", left: -4, right: -4, top: half - 2, height: 4, background: "#0D0A10" }} />
      <div style={{ position: "absolute", left: -10, top: half - 10, width: 12, height: 20, borderRadius: 3, background: C.steelLight }} />
      <div style={{ position: "absolute", right: -10, top: half - 10, width: 12, height: 20, borderRadius: 3, background: C.steelLight }} />
    </div>
  );
};

/**
 * Countdown HH:MM:SS dari keping flip. `startSeconds` = sisa waktu saat t=0.
 * Detik berkurang tiap 30 frame (waktu nyata), lipatan selesai dalam `flipFrames`.
 * `firstTickAt` menggeser kapan detik pertama berganti (supaya pergantian 03:00:00 -> 02:59:59
 * jatuh di momen yang diinginkan).
 */
export const Countdown: React.FC<{
  t: number;
  startSeconds: number;
  digitW?: number;
  digitH?: number;
  firstTickAt?: number;
  flipFrames?: number;
  bg?: string;
  fg?: string;
}> = ({ t, startSeconds, digitW = 120, digitH = 190, firstTickAt = 20, flipFrames = 10, bg, fg = C.acid }) => {
  const k = t < firstTickAt ? 0 : Math.floor((t - firstTickAt) / FPS) + 1;
  const since = t < firstTickAt ? 999 : (t - firstTickAt) % FPS;
  const p = interpolate(since, [0, flipFrames], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.in(Easing.quad) });
  const now = jam(startSeconds - k);
  const prev = jam(startSeconds - Math.max(0, k - 1));
  const groups = [0, 3, 6];
  return (
    <div style={{ display: "flex", alignItems: "center", gap: digitW * 0.12 }}>
      {groups.map((g, gi) => (
        <React.Fragment key={g}>
          {gi > 0 && (
            <div style={{ display: "flex", flexDirection: "column", gap: digitH * 0.2, padding: `0 ${digitW * 0.04}px` }}>
              <div style={{ width: digitW * 0.16, height: digitW * 0.16, borderRadius: "50%", background: fg }} />
              <div style={{ width: digitW * 0.16, height: digitW * 0.16, borderRadius: "50%", background: fg }} />
            </div>
          )}
          <div style={{ display: "flex", gap: digitW * 0.08, padding: 10, background: C.steel, borderRadius: 16, border: `${STROKE - 2}px solid ${C.ink}` }}>
            {[0, 1].map((i) => {
              const a = prev[g + i];
              const b = now[g + i];
              return <FlipDigit key={i} from={a} to={b} p={a === b ? 1 : p} w={digitW} h={digitH} bg={bg} fg={fg} />;
            })}
          </div>
        </React.Fragment>
      ))}
    </div>
  );
};
