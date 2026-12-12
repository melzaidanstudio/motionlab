import React from "react";
import { K } from "./palette";
import { D, GROUND } from "./rig";
import { stepped } from "../../../core/ease";

/**
 * EFEK KARTUN 50an: semuanya bidang rata, berganti gambar tiap 2 frame (bukan halus), hidup sebentar lalu hilang.
 * `age` = frame sejak kejadian (t - frameKejadian); di luar umur efek tidak digambar.
 */

/** Bayangan kontak di tanah + bayangan miring panjang (matahari sore dari kiri). */
export const Shadow: React.FC<{ x: number; w: number; o?: number; y?: number }> = ({ x, w, o = 0.45, y = GROUND }) => (
  <g>
    <ellipse cx={x} cy={y + 6} rx={w} ry={w * 0.13} fill={K.navy} opacity={o} />
    <path d={`M ${x - w * 0.6} ${y + 2} L ${x + w * 0.7} ${y - 4} L ${x + w * 2.2} ${y - 40} L ${x + w * 1.6} ${y - 44} Z`} fill={K.navy} opacity={o * 0.35} />
  </g>
);

/** Kepulan debu saat mulai lari / mendarat (16 frame). */
export const Dust: React.FC<{ x: number; y: number; age: number }> = ({ x, y, age }) => {
  if (age < 0 || age > 16) return null;
  const k = age / 16;
  return (
    <g opacity={1 - k}>
      <circle cx={x} cy={y - 20 - k * 30} r={18 + k * 30} fill={K.ochreLt} />
      <circle cx={x + 30 + k * 30} cy={y - 10 - k * 20} r={12 + k * 20} fill={K.ochreLt} />
    </g>
  );
};

/** Bintang pusing berputar di atas kepala. */
export const Stars: React.FC<{ x: number; y: number; t: number }> = ({ x, y, t }) => (
  <g>
    {[0, 1, 2].map((i) => {
      const a = stepped(t, 2) * 0.22 + (i * Math.PI * 2) / 3;
      const sx = x + Math.cos(a) * 110;
      const sy = y + Math.sin(a) * 34;
      return <path key={i} transform={`translate(${sx} ${sy}) scale(1.3)`} d="M 0 -18 L 5 -5 L 18 -5 L 8 4 L 12 18 L 0 9 L -12 18 L -8 4 L -18 -5 L -5 -5 Z" fill={K.ochreLt} stroke={K.navy} strokeWidth={3} />;
    })}
  </g>
);

/** Ledakan bintang benturan (10 frame). r = skala. */
export const Impact: React.FC<{ x: number; y: number; age: number; r?: number }> = ({ x, y, age, r = 1 }) => {
  if (age < 0 || age > 10) return null;
  const k = age / 10;
  const g = Math.floor(age / 2) % 2;
  return (
    <g transform={`translate(${x} ${y}) scale(${r * (0.8 + k * 0.5)})`} opacity={1 - k * 0.6}>
      <path d="M 0 -120 L 26 -40 L 110 -60 L 46 0 L 120 50 L 30 40 L 20 120 L -20 44 L -100 90 L -50 10 L -120 -30 L -36 -36 Z" fill={g ? K.ochreLt : K.creamLt} stroke={K.navy} strokeWidth={6} />
    </g>
  );
};

/** Garis gerak di belakang benda yang melaju. dir = arah garis (berlawanan arah gerak). */
export const MotionLines: React.FC<{ x: number; y: number; dir: 1 | -1; on: boolean; len?: number }> = ({ x, y, dir, on, len = 1 }) =>
  on ? (
    <g stroke={K.creamLt} strokeWidth={7} strokeLinecap="round" opacity={0.85}>
      {[-90, -40, 10].map((dy, i) => (
        <path key={i} d={`M ${x + dir * (140 + i * 30)} ${y + dy} L ${x + dir * (140 + i * 30 + 180 * len)} ${y + dy}`} />
      ))}
    </g>
  ) : null;

/** Garis kaget memancar di sekitar kepala (pakai headPoint untuk x, y). */
export const ShockLines: React.FC<{ x: number; y: number; on: boolean; t: number }> = ({ x, y, on, t }) => {
  if (!on) return null;
  const g = Math.floor(t / 2) % 2;
  return (
    <g stroke={K.navy} strokeWidth={8} strokeLinecap="round">
      {Array.from({ length: 9 }).map((_, i) => {
        const a = (-160 + i * 20 + g * 6) / D;
        const r1 = 150 + g * 10;
        const r2 = 210 + g * 18;
        return <path key={i} d={`M ${x + Math.cos(a) * r1} ${y + Math.sin(a) * r1} L ${x + Math.cos(a) * r2} ${y + Math.sin(a) * r2}`} />;
      })}
    </g>
  );
};

/** Uap naik dari panci/gelas. (x0, y0) = mulut wadah; amt 0..1. */
export const Steam: React.FC<{ t: number; amt: number; x0?: number; y0?: number }> = ({ t, amt, x0 = 715, y0 = 1060 }) => {
  if (amt <= 0) return null;
  return (
    <g opacity={amt} stroke={K.creamLt} strokeLinecap="round" fill="none">
      {[0, 1, 2].map((i) => {
        const cyc = ((t * 3 + i * 70) % 210) / 210;
        const y = y0 - cyc * 300;
        const x = x0 + i * 36;
        const w = 18 - cyc * 10;
        const sw = Math.sin(t * 0.12 + i * 2) * 16;
        return <path key={i} d={`M ${x} ${y} q ${18 + sw} -30 0 -60 q ${-18 - sw} -30 0 -60 q ${14} -24 ${6} -44`} strokeWidth={w} opacity={1 - cyc * 0.8} />;
      })}
    </g>
  );
};

/** Tetes keringat memercik dari kepala (capek, panik). Pakai headPoint untuk (x, y). Gambar berganti on twos. */
export const Sweat: React.FC<{ x: number; y: number; t: number; on: boolean }> = ({ x, y, t, on }) => {
  if (!on) return null;
  return (
    <g fill={K.glass}>
      {[0, 1, 2].map((i) => {
        const cyc = ((stepped(t, 2) + i * 6) % 18) / 18;
        const a = ((-150 + i * 50) * Math.PI) / 180;
        const r = 90 + cyc * 70;
        const dx = x + Math.cos(a) * r;
        const dy = y + Math.sin(a) * r + cyc * cyc * 60;
        return <path key={i} transform={`translate(${dx} ${dy}) rotate(${(a * 180) / Math.PI + 90})`} d="M 0 -16 Q 10 0 0 8 Q -10 0 0 -16 Z" opacity={1 - cyc * 0.6} />;
      })}
    </g>
  );
};
