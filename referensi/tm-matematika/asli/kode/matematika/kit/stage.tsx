/**
 * Panggung: kanvas SVG 1080x1920 berlatar tinta malam, filter cahaya (glow), butiran halus, vinyet,
 * penunggu huruf (teks diukur setelah huruf siap), label merek, dan pembungkus adegan (dissolve + dorong pelan).
 *
 *   <MathStage f={f}>
 *     <Scene f={f} from={0} to={120}> ...isi adegan... </Scene>
 *     <Brand />
 *   </MathStage>
 */
import React, { useEffect, useState } from "react";
import { continueRender, delayRender } from "remotion";
import { beatOpacity, ramp } from "../../../core/ease";
import { C, FONT_WAITS, H, SANS, W } from "./palette";

/** Tahan render sampai semua huruf termuat, supaya ukuran teks (measure.ts) benar sejak frame pertama. */
export const FontGate: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [ready, setReady] = useState(false);
  const [handle] = useState(() => delayRender("huruf matematika"));
  useEffect(() => {
    let alive = true;
    Promise.all(FONT_WAITS.map((w) => w()))
      .then(() => (typeof document !== "undefined" && document.fonts ? document.fonts.ready : null))
      .then(() => {
        if (!alive) return;
        setReady(true);
        continueRender(handle);
      })
      .catch(() => {
        setReady(true);
        continueRender(handle);
      });
    return () => {
      alive = false;
    };
  }, [handle]);
  return ready ? <>{children}</> : null;
};

/** Filter dan gradasi bersama. glow = cahaya lembut untuk garis/teks sorot, glowBig = untuk titik pena / kilat. */
export const MathDefs: React.FC<{ f: number }> = ({ f }) => (
  <defs>
    <radialGradient id="mbg" cx="50%" cy="44%" r="75%">
      <stop offset="0%" stopColor={C.bg1} />
      <stop offset="100%" stopColor={C.bg0} />
    </radialGradient>
    <radialGradient id="mvig" cx="50%" cy="48%" r="72%">
      <stop offset="62%" stopColor="#000" stopOpacity={0} />
      <stop offset="100%" stopColor="#000" stopOpacity={0.62} />
    </radialGradient>
    {/* userSpaceOnUse: garis lurus mendatar (tinggi kotak 0) tetap terlihat saat diberi glow */}
    <filter id="glow" filterUnits="userSpaceOnUse" x={-3000} y={-3000} width={9000} height={9000}>
      <feGaussianBlur in="SourceGraphic" stdDeviation="6" result="b" />
      <feMerge>
        <feMergeNode in="b" />
        <feMergeNode in="SourceGraphic" />
      </feMerge>
    </filter>
    <filter id="glowBig" filterUnits="userSpaceOnUse" x={-3000} y={-3000} width={9000} height={9000}>
      <feGaussianBlur in="SourceGraphic" stdDeviation="16" result="b" />
      <feMerge>
        <feMergeNode in="b" />
        <feMergeNode in="b" />
        <feMergeNode in="SourceGraphic" />
      </feMerge>
    </filter>
    <filter id="soft" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation="14" />
    </filter>
    {/* butiran film halus: seed berganti tiap 2 frame (deterministik) */}
    <filter id="mgrain" x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={Math.floor(f / 2) % 97} result="n" />
      <feColorMatrix in="n" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.05 0" />
    </filter>
  </defs>
);

/** Kanvas lengkap: latar, isi, vinyet, butiran. Ukuran bisa diganti untuk sampul 1080x1350. */
export const MathStage: React.FC<{ f: number; children: React.ReactNode; width?: number; height?: number; extraDefs?: React.ReactNode }> = ({
  f,
  children,
  width = W,
  height = H,
  extraDefs,
}) => (
  <FontGate>
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} style={{ backgroundColor: C.bg0, display: "block" }}>
      <MathDefs f={f} />
      {extraDefs ? <defs>{extraDefs}</defs> : null}
      <rect x={0} y={0} width={width} height={height} fill="url(#mbg)" />
      {children}
      <rect x={0} y={0} width={width} height={height} fill="url(#mvig)" />
      <rect x={0} y={0} width={width} height={height} filter="url(#mgrain)" />
    </svg>
  </FontGate>
);

/**
 * Satu adegan: muncul/hilang dengan dissolve `fade` frame, plus dorong kamera pelan (push 0.03 = membesar 3%).
 * cx/cy = titik tetap saat membesar. first/last = tanpa fade di sisi itu (frame 0 harus langsung penuh).
 */
export const Scene: React.FC<{
  f: number;
  from: number;
  to: number;
  fade?: number;
  push?: number;
  cx?: number;
  cy?: number;
  first?: boolean;
  last?: boolean;
  children: React.ReactNode;
}> = ({ f, from, to, fade = 12, push = 0.03, cx = 540, cy = 900, first = false, last = false, children }) => {
  if (f < from - 1 || f > to + 1) return null;
  const op = beatOpacity(f, from, to, fade, first, last);
  const s = 1 + push * ramp(f, from, to, (x) => x);
  return (
    <g opacity={op} transform={`translate(${cx} ${cy}) scale(${s.toFixed(4)}) translate(${-cx} ${-cy})`}>
      {children}
    </g>
  );
};

/** Kamera dunia: taruh titik dunia (qx,qy) di titik layar (sx,sy) dengan perbesaran zoom. */
export const camT = (qx: number, qy: number, zoom = 1, sx = 540, sy = 900) =>
  `translate(${sx} ${sy}) scale(${zoom.toFixed(5)}) translate(${(-qx).toFixed(3)} ${(-qy).toFixed(3)})`;

/**
 * Latar kisi titik yang bergeser pelan (kertas grafik dalam gelap). Mengisi ruang kosong tanpa ramai.
 * drift = px per frame, op = kekuatan (0.25-0.5).
 */
export const Backdrop: React.FC<{ f: number; op?: number; drift?: number; step?: number; width?: number; height?: number }> = ({
  f,
  op = 0.35,
  drift = 0.25,
  step = 60,
  width = W,
  height = H,
}) => {
  const ox = (f * drift) % step;
  const oy = (f * drift * 0.6) % step;
  const dots: React.ReactNode[] = [];
  for (let x = -step; x < width + step; x += step) {
    for (let y = -step; y < height + step; y += step) {
      dots.push(<circle key={`${x}_${y}`} cx={x + ox} cy={y + oy} r={1.6} />);
    }
  }
  return (
    <g fill={C.grid2} opacity={op}>
      {dots}
    </g>
  );
};

/** Label merek kecil. Default di atas (y 300), di dalam area aman. */
export const Brand: React.FC<{ x?: number; y?: number; text?: string; opacity?: number }> = ({ x = 540, y = 300, text = "TypeMotion", opacity = 0.85 }) => (
  <g opacity={opacity}>
    <circle cx={x - text.length * 9.6 - 18} cy={y - 9} r={5} fill={C.saffron} filter="url(#glow)" />
    <text x={x} y={y} textAnchor="middle" fontFamily={SANS} fontWeight={600} fontSize={34} letterSpacing={3} fill={C.chalk}>
      {text}
    </text>
  </g>
);

/** Kilat lembut seluruh layar (payoff / ganti adegan). op 0..1. */
export const Flash: React.FC<{ op: number; color?: string }> = ({ op, color = C.chalk }) =>
  op > 0.001 ? <rect x={0} y={0} width={W} height={H} fill={color} opacity={op} /> : null;
