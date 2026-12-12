import React from "react";
import { random } from "remotion";
import { C } from "./palette";

/**
 * Efek animasi 2D klasik:
 * - SmearStreak : "smear frame", jejak memanjang dari posisi lama ke posisi baru benda yang bergerak cepat
 *                  (tangan saat tos, motor saat melesat). Hanya tampil 1-3 frame di gerakan tercepat.
 * - SpeedLines  : garis kecepatan horizontal di belakang benda.
 * - Dust        : kepulan debu bulat saat mengerem / mendarat.
 * - Impact      : bintang benturan + cincin, untuk kontak (tos, tabrakan).
 * Semua dalam koordinat dunia (taruh di dalam Layer depth 1) kecuali disebut lain.
 */

export const SmearStreak: React.FC<{ from: readonly [number, number]; to: readonly [number, number]; r: number; color: string; opacity?: number }> = ({ from, to, r, color, opacity = 1 }) => {
  const dx = to[0] - from[0], dy = to[1] - from[1];
  const len = Math.hypot(dx, dy);
  if (len < 4) return null;
  const nx = -dy / len, ny = dx / len;
  // ekor runcing di `from`, kepala bulat selebar r di `to` (segitiga + lingkaran, digaris sebagai satu siluet)
  const tri = `M${from[0]} ${from[1]} L${to[0] + nx * r} ${to[1] + ny * r} L${to[0] - nx * r} ${to[1] - ny * r}Z`;
  return (
    <g opacity={opacity}>
      <path d={tri} fill={C.line} stroke={C.line} strokeWidth={8} strokeLinejoin="round" />
      <circle cx={to[0]} cy={to[1]} r={r + 4} fill={C.line} />
      <path d={tri} fill={color} />
      <circle cx={to[0]} cy={to[1]} r={r} fill={color} />
      {[0.35, 0.6].map((k) => (
        <path key={k} d={`M${from[0] + dx * k + nx * r * 0.5 * k} ${from[1] + dy * k + ny * r * 0.5 * k} L${from[0] + dx * (k + 0.25)} ${from[1] + dy * (k + 0.25)}`} stroke={C.white} strokeWidth={4} strokeLinecap="round" opacity={0.6} />
      ))}
    </g>
  );
};

export const SpeedLines: React.FC<{ x: number; y: number; h: number; len: number; dir?: 1 | -1; frame: number; opacity?: number; seed?: string }> = ({ x, y, h, len, dir = 1, frame, opacity = 1, seed = "sl" }) => {
  if (opacity <= 0.01) return null;
  return (
    <g opacity={opacity}>
      {Array.from({ length: 9 }).map((_, i) => {
        const yy = y - h / 2 + (i / 8) * h + (random(`${seed}${i}`) - 0.5) * 20;
        const l = len * (0.5 + random(`${seed}l${i}${Math.floor(frame / 2)}`) * 0.6);
        const x0 = x + dir * random(`${seed}x${i}`) * 60;
        return <path key={i} d={`M${x0} ${yy} L${x0 + dir * l} ${yy}`} stroke={i % 3 ? C.white : C.line} strokeWidth={i % 3 ? 7 : 4} strokeLinecap="round" opacity={i % 3 ? 0.9 : 0.5} />;
      })}
    </g>
  );
};

export const Dust: React.FC<{ x: number; y: number; frame: number; at: number; dir?: 1 | -1; size?: number }> = ({ x, y, frame, at, dir = 1, size = 1 }) => {
  const k = frame - at;
  if (k < 0 || k > 22) return null;
  const t = k / 22;
  return (
    <g opacity={1 - t * t}>
      {Array.from({ length: 6 }).map((_, i) => {
        const a = random(`d${i}`);
        const px = x + dir * (20 + i * 26 + t * (60 + a * 80)) * size;
        const py = y - (8 + a * 20 + t * (20 + i * 6)) * size;
        const r = (16 + a * 18) * (0.6 + t * 0.8) * size;
        return <circle key={i} cx={px} cy={py} r={r} fill="#F3ECDF" stroke={C.line} strokeWidth={4} />;
      })}
    </g>
  );
};

export const Impact: React.FC<{ x: number; y: number; frame: number; at: number; size?: number }> = ({ x, y, frame, at, size = 1 }) => {
  const k = frame - at;
  if (k < 0 || k > 16) return null;
  const t = k / 16;
  const s = size * (0.6 + Math.min(1, k / 3) * 0.6);
  const n = 10;
  const pts: string[] = [];
  for (let i = 0; i < n * 2; i++) {
    const a = (i / (n * 2)) * Math.PI * 2 + 0.2;
    const r = (i % 2 ? 34 : 86) * s;
    pts.push(`${x + Math.cos(a) * r} ${y + Math.sin(a) * r}`);
  }
  return (
    <g opacity={k > 10 ? 1 - (k - 10) / 6 : 1}>
      <circle cx={x} cy={y} r={(60 + t * 120) * size} fill="none" stroke={C.white} strokeWidth={10 * (1 - t)} />
      <path d={`M${pts.join(" L")}Z`} fill={C.impact} stroke={C.line} strokeWidth={5} strokeLinejoin="round" />
      <circle cx={x} cy={y} r={22 * s} fill={C.white} />
      {Array.from({ length: 6 }).map((_, i) => {
        const a = (i / 6) * Math.PI * 2;
        const r0 = (100 + t * 70) * size, r1 = (130 + t * 90) * size;
        return <path key={i} d={`M${x + Math.cos(a) * r0} ${y + Math.sin(a) * r0} L${x + Math.cos(a) * r1} ${y + Math.sin(a) * r1}`} stroke={C.impact2} strokeWidth={8} strokeLinecap="round" />;
      })}
    </g>
  );
};

/** Gema gerak: salinan transparan di belakang benda cepat (pakai bersama SmearStreak, 1-3 frame saja). */
export const Echo: React.FC<{ offsets: readonly number[]; dir?: 1 | -1; children: React.ReactNode }> = ({ offsets, dir = 1, children }) => (
  <g>
    {offsets.map((o, i) => (
      <g key={i} transform={`translate(${-dir * o} 0)`} opacity={0.22 - i * 0.06}>
        {children}
      </g>
    ))}
  </g>
);
