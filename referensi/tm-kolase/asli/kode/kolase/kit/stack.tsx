import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { poly, type Pt, tearLine } from "./geom";
import { twos } from "./motion";
import { PH, PW } from "./paper";

/**
 * Transisi khas gaya ini: halaman lama DISOBEK dua lalu terlempar keluar, memperlihatkan
 * halaman berikutnya yang sudah menunggu di bawahnya (tumpukan zine). p = 0..1.
 * Garis sobekan bertepi serat putih. Tidak ada potong keras.
 */
export const Rip: React.FC<{ p: number; seed: string; children: React.ReactNode }> = ({ p, seed, children }) => {
  if (p <= 0) return <>{children}</>;
  if (p >= 1) return null;
  const tear = tearLine([PW * 0.58, -30], [PW * 0.42, PH + 30], seed, 22, 16);
  const left: Pt[] = [[-80, -80], ...tear, [-80, PH + 80]];
  const right: Pt[] = [...tear, [PW + 80, PH + 80], [PW + 80, -80]];
  const pull = Math.min(1, p / 0.25);
  const fly = Math.max(0, (p - 0.2) / 0.8);
  const e = fly * fly;
  const halves = [
    { pts: left, tx: -14 * pull - 900 * e, ty: 30 * pull + 260 * e, r: -3 * pull - 28 * e, ox: "0% 100%" },
    { pts: right, tx: 18 * pull + 950 * e, ty: -40 * pull - 180 * e, r: 4 * pull + 34 * e, ox: "100% 0%" },
  ];
  const line = poly(tear, false);
  return (
    <>
      {halves.map((h, i) => (
        <div
          key={i}
          style={{
            position: "absolute", left: 0, top: 0, width: PW, height: PH,
            transform: `translate(${h.tx}px, ${h.ty}px) rotate(${h.r}deg)`, transformOrigin: h.ox,
            filter: `drop-shadow(${8 + 30 * pull}px ${14 + 40 * pull}px ${10 + 20 * pull}px rgba(30,16,6,0.45))`,
          }}
        >
          <div style={{ position: "absolute", inset: 0, clipPath: `path('${poly(h.pts)}')` }}>
            {children}
            <svg width={PW} height={PH} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
              <path d={line} stroke="#FFFDF7" strokeWidth={22} fill="none" filter="url(#kz-fiber)" />
            </svg>
          </div>
        </div>
      ))}
    </>
  );
};

/** Progres sobekan on twos, dari frame `at` selama `dur`. */
export const ripProgress = (frame: number, at: number, dur = 14) =>
  interpolate(twos(frame), [at, at + dur], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.in(Easing.quad) });

/**
 * Kamera kecil dan halus: dorong pelan bernapas + geser sedikit, on twos (stop-motion).
 * Tidak ada orbit, tidak ada zoom besar.
 */
export const Camera: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const f = twos(useCurrentFrame());
  const s = 1.03 + 0.02 * Math.sin(f / 70);
  const x = 6 * Math.sin(f / 95);
  const y = 5 * Math.sin(f / 120 + 1);
  const r = 0.35 * Math.sin(f / 150);
  return (
    <AbsoluteFill style={{ transform: `translate(${x}px, ${y}px) rotate(${r}deg) scale(${s})`, transformOrigin: "540px 1000px" }}>
      {children}
    </AbsoluteFill>
  );
};

/** Letak halaman di layar: tengah, sedikit miring. */
export const PageSlot: React.FC<{ rot?: number; children: React.ReactNode }> = ({ rot = 0, children }) => (
  <div
    style={{
      position: "absolute", left: (1080 - PW) / 2, top: (1920 - PH) / 2, width: PW, height: PH,
      transform: `rotate(${rot}deg)`, filter: "drop-shadow(6px 12px 10px rgba(10,20,15,0.5))",
    }}
  >
    {children}
  </div>
);
