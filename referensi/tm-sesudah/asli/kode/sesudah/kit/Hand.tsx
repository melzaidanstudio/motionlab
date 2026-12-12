import React from "react";
import { C } from "./tokens";

/**
 * Tangan petugas (SATU tangan, lengan baju mint sampai keluar frame). Dipakai di dalam <svg>.
 * - pose "point": telunjuk menekan; titik (x, y) = ujung telunjuk. Untuk menyeret handle slider dan menekan tombol.
 * - pose "brush": menggenggam sikat dilihat dari atas; titik (x, y) = pusat sikat. Untuk menggosok.
 * Lengan memanjang ke arah +y lokal, jadi `rot` menentukan dari mana tangan masuk
 * (0 = dari bawah, -30 = dari kanan bawah). `press` 0..1 memendekkan telunjuk sedikit (menekan).
 */
export const Hand: React.FC<{ x: number; y: number; rot?: number; scale?: number; pose?: "point" | "brush"; press?: number; id?: string }> = ({
  x,
  y,
  rot = 0,
  scale = 1,
  pose = "point",
  press = 0,
  id = "h",
}) => {
  const g = `${id}-skin`;
  const sl = `${id}-sleeve`;
  const defs = (
    <defs>
      <linearGradient id={g} x1="0" x2="1" y1="0" y2="0">
        <stop offset="0" stopColor="#F7C7A5" />
        <stop offset="0.55" stopColor={C.skin} />
        <stop offset="1" stopColor={C.skinShade} />
      </linearGradient>
      <linearGradient id={sl} x1="0" x2="1" y1="0" y2="0">
        <stop offset="0" stopColor="#4FD8B6" />
        <stop offset="0.6" stopColor={C.sleeve} />
        <stop offset="1" stopColor={C.sleeveDeep} />
      </linearGradient>
    </defs>
  );
  const arm = (top: number) => (
    <g>
      <path d={`M-50 ${top} L50 ${top} L62 ${top + 900} L-62 ${top + 900} Z`} fill={`url(#${sl})`} />
      <rect x={-54} y={top - 4} width={108} height={34} rx={14} fill={C.sleeveDeep} />
      <path d={`M-30 ${top + 60} Q-34 ${top + 200} -40 ${top + 420}`} stroke={C.sleeveDeep} strokeWidth={5} fill="none" opacity={0.45} />
    </g>
  );

  if (pose === "brush") {
    return (
      <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${scale})`}>
        {defs}
        {/* sikat dilihat dari atas: bulu biru mengintip di tepi balok kayu */}
        <ellipse cx={0} cy={6} rx={124} ry={64} fill="#000" opacity={0.18} />
        <ellipse cx={0} cy={0} rx={120} ry={60} fill="#8FD3E8" />
        {new Array(22).fill(0).map((_, i) => {
          const a = (i / 22) * Math.PI * 2;
          return <circle key={i} cx={Math.cos(a) * 116} cy={Math.sin(a) * 56} r={8} fill={i % 2 ? "#B6E6F3" : "#7CC6DD"} />;
        })}
        <ellipse cx={0} cy={0} rx={104} ry={48} fill="#C98B5A" stroke="#8E5A33" strokeWidth={4} />
        <ellipse cx={-10} cy={-14} rx={80} ry={24} fill="#E0A877" opacity={0.8} />
        {/* lengan + punggung tangan menggenggam balok */}
        {arm(120)}
        <rect x={-42} y={70} width={84} height={64} rx={22} fill={`url(#${g})`} />
        <rect x={-60} y={-24} width={120} height={116} rx={44} fill={`url(#${g})`} />
        <path d="M-40 -6 q40 -14 80 0" stroke={C.skinShade} strokeWidth={3} fill="none" opacity={0.6} />
        {/* empat jari melengkung ke tepi jauh balok */}
        {[-54, -26, 2, 30].map((fx, i) => (
          <rect key={i} x={fx} y={-62 + Math.abs(i - 1.5) * 4} width={26} height={56} rx={13} fill={`url(#${g})`} stroke={C.skinShade} strokeWidth={2.5} />
        ))}
        {/* ibu jari di sisi dekat */}
        <ellipse cx={-62} cy={20} rx={16} ry={30} fill={`url(#${g})`} stroke={C.skinShade} strokeWidth={2.5} transform="rotate(62 -62 20)" />
        <ellipse cx={-80} cy={12} rx={7} ry={6} fill="#FADCC6" />
      </g>
    );
  }

  const fingerTop = -4 + press * 10;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${scale}) translate(6 4)`}>
      {defs}
      {arm(228)}
      {/* pergelangan */}
      <rect x={-40} y={190} width={80} height={56} rx={18} fill={`url(#${g})`} />
      {/* kepalan */}
      <rect x={-54} y={92} width={112} height={126} rx={42} fill={`url(#${g})`} />
      {/* tiga jari terlipat */}
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <rect x={-8} y={102 + i * 34} width={66} height={36} rx={17} fill={`url(#${g})`} stroke={C.skinShade} strokeWidth={2.5} />
          <path d={`M30 ${110 + i * 34} q12 4 16 14`} stroke={C.skinShade} strokeWidth={2} fill="none" opacity={0.6} />
        </g>
      ))}
      {/* telunjuk */}
      <rect x={-24} y={fingerTop} width={34} height={128 - fingerTop} rx={17} fill={`url(#${g})`} stroke={C.skinShade} strokeWidth={2.5} />
      <ellipse cx={-7} cy={fingerTop + 16} rx={10} ry={12} fill="#FADCC6" />
      <path d={`M-18 ${fingerTop + 52} q11 5 22 0 M-18 ${fingerTop + 82} q11 5 22 0`} stroke={C.skinShade} strokeWidth={2} fill="none" opacity={0.7} />
      {/* ibu jari menempel di sisi kiri */}
      <ellipse cx={-50} cy={150} rx={19} ry={42} fill={`url(#${g})`} stroke={C.skinShade} strokeWidth={2.5} transform="rotate(18 -50 150)" />
    </g>
  );
};

/** Riak sentuhan di ujung jari saat menekan (lingkaran mengembang). */
export const TouchRipple: React.FC<{ x: number; y: number; t: number; color?: string }> = ({ x, y, t, color = "#FFFFFF" }) =>
  t <= 0 || t >= 1 ? null : (
    <circle cx={x} cy={y} r={14 + t * 60} fill="none" stroke={color} strokeWidth={6 * (1 - t)} opacity={1 - t} />
  );
