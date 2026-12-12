/**
 * Properti datar (semua digambar di sekitar titik asal, skala lewat `s`).
 * - <Kelapa>: es kelapa muda bersedotan; asal = titik pegang (di tangan Bulet).
 * - <KursiPantai>: kursi santai bergaris. SEAT_Y = tinggi dudukan dari tanah (Bulet duduk: y = tanah - SEAT_Y*s).
 * - <Sekop>, <IstanaPasir>, <Nyiur> (pohon kelapa melambai), <Payung>.
 * - <Stopwatch>: jam henti bulat dengan angka besar `label` dan jarum `t` 0..1.
 * Pola properti baru: bentuk dasar rata + satu sisi gelap (bayangan datar) + satu garis kilau putih. Tanpa garis luar hitam.
 */
import React from "react";
import { K, ROUND } from "./palette";

export const Kelapa: React.FC<{ s?: number; rot?: number }> = ({ s = 1, rot = 0 }) => (
  <g transform={`scale(${s}) rotate(${rot})`}>
    <path d="M6 -40 L26 -96" stroke="#FF6F91" strokeWidth={6} strokeLinecap="round" />
    <ellipse cx={0} cy={-8} rx={34} ry={36} fill="#6DBE45" />
    <path d="M-30 -6 A34 36 0 0 0 30 4 A40 30 0 0 1 -30 -6Z" fill="#3F8F2C" />
    <ellipse cx={0} cy={-38} rx={24} ry={8} fill="#F4F7E0" />
    <path d="M-20 -22 A28 30 0 0 1 -6 -38" stroke="#FFFFFF" strokeWidth={5} strokeLinecap="round" fill="none" opacity={0.6} />
  </g>
);

export const SEAT_Y = 58;
export const KursiPantai: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={10} cy={4} rx={130} ry={14} fill={K.ink} opacity={0.18} />
    <line x1={-96} y1={0} x2={-60} y2={-SEAT_Y} stroke="#B5754A" strokeWidth={10} strokeLinecap="round" />
    <line x1={90} y1={0} x2={60} y2={-SEAT_Y} stroke="#B5754A" strokeWidth={10} strokeLinecap="round" />
    <line x1={60} y1={-SEAT_Y} x2={110} y2={-170} stroke="#B5754A" strokeWidth={10} strokeLinecap="round" />
    <path d={`M-100 ${-SEAT_Y} L64 ${-SEAT_Y} L114 -176 L96 -180 L52 ${-SEAT_Y - 14} L-100 ${-SEAT_Y - 14}Z`} fill="#FFFFFF" />
    {[-80, -40, 0, 40].map((sx) => (
      <rect key={sx} x={sx} y={-SEAT_Y - 14} width={20} height={14} fill={K.coral} />
    ))}
    <path d={`M70 ${-SEAT_Y - 30} L84 -112 L100 -172 L114 -176 L64 ${-SEAT_Y}Z`} fill={K.coral} opacity={0.9} />
  </g>
);

export const Sekop: React.FC<{ s?: number }> = ({ s = 1 }) => (
  <g transform={`scale(${s})`}>
    <line x1={0} y1={0} x2={0} y2={46} stroke="#FFB648" strokeWidth={8} strokeLinecap="round" />
    <path d="M-16 44 L16 44 L12 74 Q0 84 -12 74Z" fill="#3FA9FF" />
  </g>
);

export const IstanaPasir: React.FC<{ x: number; y: number; s?: number; grow?: number }> = ({ x, y, s = 1, grow = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={2} rx={100} ry={14} fill={K.sand1} />
    <g transform={`scale(1 ${grow})`}>
      <rect x={-80} y={-60} width={160} height={60} rx={8} fill={K.sand0} />
      <rect x={-80} y={-60} width={160} height={14} fill="#FFE8BC" />
      <rect x={-30} y={-120} width={60} height={62} rx={6} fill={K.sand0} />
      <path d="M-30 -120 l10 -14 l10 14 l10 -14 l10 14 l10 -14 l10 14" fill={K.sand0} />
      <path d="M-12 -2 L-12 -28 Q0 -40 12 -28 L12 -2Z" fill={K.sand1} />
      <line x1={0} y1={-134} x2={0} y2={-176} stroke="#B5754A" strokeWidth={4} />
      <path d="M0 -176 L34 -166 L0 -156Z" fill={K.coral} />
    </g>
  </g>
);

/** Pohon kelapa. sway = derajat goyang (pakai Math.sin(f*..)). */
export const Nyiur: React.FC<{ x: number; y: number; s?: number; sway?: number }> = ({ x, y, s = 1, sway = 0 }) => {
  const top: [number, number] = [70 + sway * 2, -520];
  const leaf = (a: number, len: number, i: number) => (
    <g key={i} transform={`translate(${top[0]} ${top[1]}) rotate(${a + sway * 0.8})`}>
      <path d={`M0 0 Q${len * 0.5} -60 ${len} 30 Q${len * 0.55} -16 0 14Z`} fill={i % 2 ? "#2E9E5B" : "#43C06E"} />
    </g>
  );
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d={`M-20 0 Q40 -260 ${top[0]} ${top[1]} L${top[0] + 22} ${top[1] + 6} Q64 -250 22 0Z`} fill="#C98A55" />
      {[0.15, 0.3, 0.45, 0.6, 0.75].map((t) => (
        <path key={t} d={`M${-16 + t * 90} ${-t * 520} l36 -4`} stroke="#A06A3E" strokeWidth={6} strokeLinecap="round" />
      ))}
      {[-170, -130, -60, -20, 30, 80].map((a, i) => leaf(a, 210 + (i % 3) * 30, i))}
      <circle cx={top[0] + 6} cy={top[1] + 18} r={16} fill="#6B4A2E" />
      <circle cx={top[0] + 28} cy={top[1] + 14} r={15} fill="#7D5634" />
    </g>
  );
};

export const Payung: React.FC<{ x: number; y: number; s?: number; sway?: number }> = ({ x, y, s = 1, sway = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s}) rotate(${sway})`}>
    <line x1={0} y1={0} x2={0} y2={-300} stroke="#FFFFFF" strokeWidth={10} strokeLinecap="round" />
    <path d="M-170 -260 Q0 -400 170 -260 Q128 -280 85 -262 Q42 -282 0 -262 Q-42 -282 -85 -262 Q-128 -280 -170 -260Z" fill={K.coral} />
    <path d="M-85 -262 Q-60 -350 0 -366 Q-30 -330 -42 -268Z" fill="#FFFFFF" />
    <path d="M85 -262 Q60 -350 0 -366 Q30 -330 42 -268Z" fill="#FFFFFF" />
  </g>
);

/** Jam henti. t 0..1 memutar jarum satu putaran. */
export const Stopwatch: React.FC<{ x: number; y: number; s?: number; t: number; label: string; sub?: string }> = ({ x, y, s = 1, t, label, sub }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle r={150} fill="url(#k-glow-mint)" opacity={0.35} />
    <rect x={-22} y={-138} width={44} height={30} rx={8} fill={K.mint} />
    <rect x={-40} y={-152} width={80} height={22} rx={10} fill="#3FD0A6" />
    <circle r={112} fill="#2A1E6E" />
    <circle r={100} fill="#FFFFFF" />
    <path d="M-100 0 A100 100 0 0 0 100 0 A100 112 0 0 1 -100 0Z" fill="#DDE6FF" />
    <path d={`M0 0 L0 -100 A100 100 0 ${t > 0.5 ? 1 : 0} 1 ${Math.sin(t * Math.PI * 2) * 100} ${-Math.cos(t * Math.PI * 2) * 100}Z`} fill={K.honey} opacity={0.55} />
    {Array.from({ length: 12 }, (_, i) => (
      <line key={i} x1={0} y1={-86} x2={0} y2={-96} stroke="#2A1E6E" strokeWidth={5} strokeLinecap="round" transform={`rotate(${i * 30})`} />
    ))}
    <line x1={0} y1={0} x2={Math.sin(t * Math.PI * 2) * 78} y2={-Math.cos(t * Math.PI * 2) * 78} stroke={K.coral} strokeWidth={9} strokeLinecap="round" />
    <circle r={10} fill="#2A1E6E" />
    <text x={0} y={190} textAnchor="middle" fontFamily={ROUND} fontWeight={800} fontSize={86} fill="#FFFFFF" stroke={K.ink} strokeWidth={14} paintOrder="stroke">
      {label}
    </text>
    {sub && (
      <text x={0} y={240} textAnchor="middle" fontFamily={ROUND} fontWeight={700} fontSize={38} fill={K.mint} stroke={K.ink} strokeWidth={10} paintOrder="stroke">
        {sub}
      </text>
    )}
  </g>
);

/** Bola pantai empat warna. rot = putaran (derajat). */
export const BolaPantai: React.FC<{ x: number; y: number; r?: number; rot?: number }> = ({ x, y, r = 46, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <circle r={r} fill="#FFFFFF" />
    {[K.coral, K.honey, "#3FA9FF", K.mint].map((c, i) => (
      <path key={i} d={`M0 0 L${Math.cos((i * Math.PI) / 2) * r} ${Math.sin((i * Math.PI) / 2) * r} A${r} ${r} 0 0 1 ${Math.cos(((i + 0.5) * Math.PI) / 2) * r} ${Math.sin(((i + 0.5) * Math.PI) / 2) * r}Z`} fill={c} />
    ))}
    <circle r={r * 0.18} fill="#FFFFFF" />
    <path d={`M${-r * 0.7} ${-r * 0.3} A${r * 0.75} ${r * 0.75} 0 0 1 ${-r * 0.25} ${-r * 0.7}`} stroke="#FFFFFF" strokeWidth={r * 0.1} strokeLinecap="round" fill="none" opacity={0.8} />
  </g>
);
