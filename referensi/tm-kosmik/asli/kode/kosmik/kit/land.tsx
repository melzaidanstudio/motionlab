/**
 * Set darat siap pakai.
 * - <Pantai>: pantai tropis datar: langit (siang <-> gelap lewat `day` 0..1), Matahari di langit, awan,
 *   pulau gunung di cakrawala, laut berombak berkilau, pasir, nyiur. Isi tokoh lewat `children` (digambar
 *   di atas pasir, sebelum lapisan gelap), jadi tokoh ikut meredup saat gelap kecuali diberi `lit`.
 *   Koordinat: cakrawala y 1200, pasir mulai ~1330, tanah tokoh y 1560-1760.
 * - <SkyGrad>: langit gradasi dari tiga warna (pakai untuk set lain).
 * Pola set baru (hutan, kota, kebun): langit -> benda jauh pucat -> tanah tengah -> tanah depan -> tokoh -> lapisan gelap.
 */
import React from "react";
import { Glow, Sun } from "./bodies";
import { K, W, mix } from "./palette";
import { Nyiur } from "./props";
import { Stars } from "./space";

export const SkyGrad: React.FC<{ id: string; c: [string, string, string]; y0?: number; y1?: number }> = ({ id, c, y0 = -300, y1 = 1300 }) => (
  <g>
    <defs>
      <linearGradient id={`k-sky-${id}`} x1="0" y1={y0} x2="0" y2={y1} gradientUnits="userSpaceOnUse">
        <stop offset="0" stopColor={c[0]} />
        <stop offset="0.6" stopColor={c[1]} />
        <stop offset="1" stopColor={c[2]} />
      </linearGradient>
    </defs>
    <rect x={-600} y={-1200} width={W + 1200} height={2600} fill={`url(#k-sky-${id})`} />
  </g>
);

export const Pantai: React.FC<{
  f: number;
  day?: number;
  sun?: [number, number, number] | null;
  id?: string;
  children?: React.ReactNode;
  lit?: React.ReactNode;
}> = ({ f, day = 1, sun = [800, 760, 110], id = "p", children, lit }) => {
  const n = 1 - day;
  const sky: [string, string, string] = [mix(K.space0, K.day0, day), mix(K.space2, K.day1, day), mix(K.space3, K.day2, day)];
  const sway = Math.sin(f * 0.05) * 3;
  return (
    <g>
      <SkyGrad id={id} c={sky} />
      {sun && day > 0 && (
        <g opacity={day}>
          <Glow x={sun[0]} y={sun[1]} r={sun[2] * 4} kind="white" o={0.5} />
          <Sun f={f} x={sun[0]} y={sun[1]} r={sun[2]} rays={0.8} />
        </g>
      )}
      {/* awan */}
      <g opacity={0.95 * day + 0.12}>
        {[
          [160, 900, 1],
          [620, 1030, 0.8],
          [980, 880, 0.9],
        ].map(([cx, cy, s], i) => {
          const x = ((cx + f * (0.5 + i * 0.2)) % (W + 400)) - 100;
          return (
            <g key={i} transform={`translate(${x} ${cy}) scale(${s})`}>
              <ellipse cx={0} cy={0} rx={110} ry={34} fill="#FFFFFF" />
              <circle cx={-30} cy={-24} r={42} fill="#FFFFFF" />
              <circle cx={30} cy={-34} r={52} fill="#FFFFFF" />
              <ellipse cx={0} cy={18} rx={100} ry={14} fill="#D9ECFF" />
            </g>
          );
        })}
      </g>
      {/* pulau gunung di cakrawala */}
      <path d="M540 1210 Q640 1090 700 1060 L726 1062 Q780 1100 900 1210Z" fill={mix("#3A2C78", "#7FC7B4", day)} />
      <path d="M690 1062 Q712 1050 734 1064 L726 1076 Q712 1070 698 1076Z" fill={mix("#3A2C78", "#FFFFFF", day * 0.6)} />
      <path d="M-40 1210 Q80 1130 200 1150 Q300 1170 380 1210Z" fill={mix("#33276C", "#6DB8A6", day)} />
      {/* laut */}
      <rect x={-300} y={1200} width={W + 600} height={260} fill={mix("#1D1660", K.sea0, day)} />
      {[0, 1, 2, 3].map((i) => (
        <path
          key={i}
          d={`M-100 ${1230 + i * 42} ${Array.from({ length: 12 }, (_, k) => `q 50 ${-10 - i * 2} 100 0`).join(" ")}`}
          transform={`translate(${((f * (1 + i * 0.4) + i * 37) % 100) - 100} 0)`}
          stroke={mix("#3A3290", K.sea1, day)}
          strokeWidth={6 + i * 2}
          fill="none"
          strokeLinecap="round"
          opacity={0.7}
        />
      ))}
      {day > 0.2 &&
        Array.from({ length: 10 }, (_, i) => {
          const tw = Math.max(0, Math.sin(f * 0.15 + i * 2.1));
          return <path key={i} transform={`translate(${(i * 113 + 40) % W} ${1236 + (i % 4) * 46}) scale(${tw})`} d="M0 -10 Q0 0 10 0 Q0 0 0 10 Q0 0 -10 0 Q0 0 0 -10Z" fill="#FFFFFF" opacity={day} />;
        })}
      {/* buih tepi + pasir */}
      <path d={`M-100 1420 Q200 ${1370 + Math.sin(f * 0.08) * 10} 540 1395 Q860 ${1420 + Math.cos(f * 0.07) * 10} 1180 1380 L1180 1460 L-100 1460Z`} fill={mix("#4C4AA0", "#E9FBFF", day)} />
      <path d="M-100 1440 Q300 1380 640 1420 Q900 1450 1180 1410 L1180 2100 L-100 2100Z" fill={mix("#3B2D74", K.sand0, day)} />
      <path d="M-100 1700 Q400 1640 1180 1720 L1180 2100 L-100 2100Z" fill={mix("#33276A", K.sand1, day)} opacity={0.6} />
      {[
        [150, 1820],
        [880, 1600],
        [420, 1880],
      ].map(([x, y], i) => (
        <path key={i} d={`M${x} ${y} q10 -16 20 0 q-10 6 -20 0Z`} fill={mix("#4A3C88", "#FFFFFF", day)} />
      ))}
      <Nyiur x={60} y={1600} s={1.05} sway={sway} />
      {children}
      {/* lapisan gelap: semua di bawah ini ikut meredup */}
      {n > 0 && <rect x={-600} y={-1200} width={W + 1200} height={3600} fill={K.night} opacity={0.45 * n} />}
      {n > 0 && <Stars f={f} opacity={n} h={1150} seed={4} />}
      {lit}
    </g>
  );
};
