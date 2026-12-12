import React from "react";
import { AbsoluteFill, Easing, interpolate } from "remotion";
import { ramp } from "../../../core/ease";
import { MONO } from "./fonts";
import { Glow, rectD, Tube } from "./glow";
import { C } from "./palette";

const W = 1080;
const H = 1920;

/**
 * Caption khas gaya ini: "pesan masuk" di layar terminal. Kotak gelap bertepi cyan, kepala pesan
 * magenta, teks diketik huruf demi huruf, kursor blok berkedip 1x per detik (halus).
 * Letakkan di dalam <svg> shot (ikut aberasi). y = tepi atas kotak; jaga di 300..1500.
 */
export const Pesan: React.FC<{
  f: number;
  lines: string[];
  y?: number;
  start?: number;
  cps?: number;
  head?: string;
  size?: number;
  color?: string;
  out?: number;
}> = ({ f, lines, y = 320, start = 4, cps = 1.4, head = "PESAN MASUK", size = 58, color = C.cyan, out }) => {
  const lh = size * 1.32;
  const boxH = 74 + lines.length * lh + 24;
  const x = 80;
  const w = W - 160;
  const open = ramp(f, start - 4, start + 4, Easing.out(Easing.cubic));
  const fadeOut = out !== undefined ? 1 - ramp(f, out, out + 8) : 1;
  if (open <= 0 || fadeOut <= 0) return null;
  let left = Math.max(0, Math.floor((f - start - 4) * cps));
  const shown = lines.map((ln) => {
    const s = ln.slice(0, Math.max(0, left));
    left -= ln.length;
    return s;
  });
  const total = lines.join("").length;
  const typed = Math.max(0, Math.floor((f - start - 4) * cps));
  const done = typed >= total;
  const lastIdx = Math.max(0, shown.findIndex((s, i) => s.length < lines[i].length) === -1 ? lines.length - 1 : shown.findIndex((s, i) => s.length < lines[i].length));
  const cursorOn = done ? 0.5 + 0.5 * Math.cos((f / 30) * Math.PI * 2) : 1;
  const cw = size * 0.545;
  return (
    <g opacity={fadeOut} transform={`translate(0 ${y + boxH / 2}) scale(1 ${open}) translate(0 ${-(y + boxH / 2)})`}>
      <path d={rectD(x, y, w, boxH, 14)} fill={C.ink} opacity={0.82} />
      <Glow size="s">
        <Tube d={rectD(x, y, w, boxH, 14)} color={color} w={4} />
      </Glow>
      <text x={x + 30} y={y + 46} fontFamily={MONO} fontSize={30} fill={C.magenta} letterSpacing={3}>
        {`▸ ${head}`}
      </text>
      <path d={`M${x + 24} ${y + 64}H${x + w - 24}`} stroke={C.magenta} strokeWidth={2} opacity={0.5} />
      <Glow size="s">
        {shown.map((s, i) => (
          <text key={i} x={x + 30} y={y + 74 + (i + 0.8) * lh} fontFamily={MONO} fontSize={size} fill={C.white}>
            {s}
          </text>
        ))}
        <rect x={x + 30 + shown[lastIdx].length * cw + 4} y={y + 74 + (lastIdx + 0.8) * lh - size * 0.78} width={cw * 0.9} height={size * 0.9} fill={color} opacity={cursorOn} />
      </Glow>
    </g>
  );
};

/** Kamera kecil ber-easing: zoom dan geser ringan di sekitar titik pusat. */
export const camera = (f: number, dur: number, a: { x: number; y: number; z: number }, b: { x: number; y: number; z: number }): string => {
  const t = ramp(f, 0, dur);
  const x = a.x + (b.x - a.x) * t;
  const y = a.y + (b.y - a.y) * t;
  const z = a.z + (b.z - a.z) * t;
  return `translate(${W / 2} ${H / 2}) scale(${z}) translate(${-x} ${-y})`;
};

/** Bingkai satu shot: <svg> penuh dengan aberasi kromatik di seluruh isinya. */
export const ShotSvg: React.FC<{ children: React.ReactNode; bg?: string }> = ({ children, bg = C.ink }) => (
  <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={{ position: "absolute", inset: 0 }}>
    <g filter="url(#nb-ca)">
      <rect x={0} y={0} width={W} height={H} fill={bg} />
      {children}
    </g>
  </svg>
);

/**
 * Lapisan layar CRT di atas semuanya: garis scan, vinyet, pita terang yang menggulung pelan,
 * butir halus, dan pita "ganti saluran" saat transisi (`trans` 0..1, 0 = tidak ada).
 */
export const CRT: React.FC<{ frame: number; trans?: number }> = ({ frame, trans = 0 }) => {
  const roll = ((frame * 6) % (H + 400)) - 200;
  const band = interpolate(trans, [0, 1], [-200, H + 200]);
  const bandOp = trans > 0 && trans < 1 ? Math.sin(trans * Math.PI) : 0;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <AbsoluteFill
        style={{
          background: "repeating-linear-gradient(to bottom, rgba(0,0,0,0) 0px, rgba(0,0,0,0) 3px, rgba(0,0,0,0.26) 4px, rgba(0,0,0,0.26) 6px)",
        }}
      />
      <AbsoluteFill
        style={{
          background: `linear-gradient(to bottom, rgba(255,255,255,0) ${roll - 120}px, rgba(190,160,255,0.05) ${roll}px, rgba(255,255,255,0) ${roll + 120}px)`,
        }}
      />
      {bandOp > 0 ? (
        <AbsoluteFill
          style={{
            background: `linear-gradient(to bottom, rgba(255,255,255,0) ${band - 160}px, rgba(255,120,220,${0.22 * bandOp}) ${band - 20}px, rgba(200,255,255,${0.32 * bandOp}) ${band}px, rgba(255,255,255,0) ${band + 60}px)`,
          }}
        />
      ) : null}
      <svg width={W} height={H} style={{ position: "absolute", inset: 0, opacity: 0.07, mixBlendMode: "screen" }}>
        <filter id="crt-grain">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={1} seed={frame % 12} />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width={W} height={H} filter="url(#crt-grain)" />
      </svg>
      <AbsoluteFill
        style={{
          background: "radial-gradient(ellipse 75% 60% at 50% 50%, rgba(0,0,0,0) 55%, rgba(4,0,16,0.55) 85%, rgba(4,0,16,0.85) 100%)",
        }}
      />
    </AbsoluteFill>
  );
};

export type ShotDef = { id: string; from: number; to: number; C: React.FC<{ f: number; dur: number; frame: number }> };

/**
 * Menyusun daftar shot: shot berikutnya muncul di ATAS shot sebelumnya dengan dissolve `fade` frame
 * (shot lama tetap penuh sampai tertutup), aberasi melonjak dan pita CRT lewat selama transisi.
 */
export const transitionState = (frame: number, shots: ShotDef[], fade: number): { trans: number; ca: number } => {
  for (let i = 1; i < shots.length; i++) {
    const s = shots[i].from;
    if (frame >= s && frame < s + fade) {
      const t = (frame - s) / fade;
      return { trans: t, ca: 2.5 + 7 * Math.sin(t * Math.PI) };
    }
  }
  return { trans: 0, ca: 2.5 };
};

export const shotOpacity = (frame: number, from: number, fade: number, first: boolean): number =>
  first ? 1 : ramp(frame, from, from + fade, Easing.inOut(Easing.sin));
