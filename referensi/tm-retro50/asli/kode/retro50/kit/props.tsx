import React from "react";
import { K } from "./palette";

/**
 * Properti kecil. Pola: bidang rata + SATU bidang bayangan (versi Dk) di sisi kanan/bawah + satu garis kilau
 * (creamLt) di sisi kiri/atas. Tanpa garis tepi. Benda yang dipegang: gagang di (0,0) (lihat hands.tsx).
 */

/** Tutup dandang aluminium; gagang di (0,0), tutup menggantung ke bawah. */
export const Lid: React.FC = () => (
  <g>
    <rect x={-9} y={-10} width={18} height={22} rx={5} fill={K.navy2} />
    <path d="M -84 48 Q -80 8 0 6 Q 80 8 84 48 Z" fill={K.alu} />
    <path d="M 10 7 Q 80 10 84 48 L 34 48 Q 40 20 10 7 Z" fill={K.aluDk} />
    <path d="M -64 36 Q -56 16 -22 12" stroke={K.creamLt} strokeWidth={5} fill="none" strokeLinecap="round" />
    <rect x={-90} y={45} width={180} height={10} rx={5} fill={K.aluDk} />
  </g>
);

/** Mangkuk bergaris teal, 0-3 bakso. Pusat bibir mangkuk di (0,0). */
export const Bowl: React.FC<{ w?: number; balls?: number }> = ({ w = 1, balls = 0 }) => (
  <g transform={`scale(${w})`}>
    {balls >= 1 && <circle cx={-22} cy={-8} r={16} fill={K.meat} />}
    {balls >= 3 && <circle cx={22} cy={-8} r={16} fill={K.meat} />}
    {balls >= 2 && <circle cx={2} cy={-16} r={17} fill={K.meatLt} />}
    {balls >= 1 && <circle cx={-26} cy={-13} r={4} fill={K.ochreLt} opacity={0.6} />}
    <path d="M -46 -2 Q -42 34 0 34 Q 42 34 46 -2 Z" fill={K.creamLt} />
    <path d="M -44 8 L 44 8 L 42 16 L -42 16 Z" fill={K.teal} />
    <path d="M 10 -2 L 46 -2 Q 42 34 0 34 Q 30 22 10 -2 Z" fill={K.creamDk} opacity={0.7} />
    <rect x={-48} y={-5} width={96} height={6} rx={3} fill={K.creamDk} />
  </g>
);

/** Tulang ikan (lelucon "bayaran" kucing). Pusat di (0,0). */
export const FishBone: React.FC = () => (
  <g>
    <path d="M -40 0 L 40 0" stroke={K.creamLt} strokeWidth={6} strokeLinecap="round" />
    {[-24, -10, 4, 18].map((x) => (
      <path key={x} d={`M ${x} -16 L ${x + 6} 0 L ${x} 16`} stroke={K.creamLt} strokeWidth={4} fill="none" strokeLinecap="round" />
    ))}
    <path d="M 36 0 L 62 -18 L 62 18 Z" fill={K.creamLt} />
    <path d="M -40 0 L -58 -16 M -40 0 L -58 16" stroke={K.creamLt} strokeWidth={5} strokeLinecap="round" />
    <circle cx={50} cy={-3} r={3} fill={K.navy} />
  </g>
);

/** Semangka utuh (lonjong, garis teal muda). */
export const Melon: React.FC<{ x: number; y: number; r?: number }> = ({ x, y, r = 46 }) => (
  <g>
    <ellipse cx={x} cy={y} rx={r * 1.25} ry={r} fill={K.tealDk} />
    <path d={`M ${x - r * 0.9} ${y - 10} Q ${x} ${y - r * 0.9} ${x + r * 0.9} ${y - 10} M ${x - r} ${y + 14} Q ${x} ${y - 20} ${x + r} ${y + 14}`} stroke={K.tealLt} strokeWidth={7} fill="none" />
  </g>
);

/** Tas kerja kulit; gagang di (0,0), tas menggantung ke bawah. */
export const Briefcase: React.FC = () => (
  <g>
    <path d="M -22 -6 Q -22 -22 0 -22 Q 22 -22 22 -6" stroke={K.leatherDk} strokeWidth={9} fill="none" />
    <rect x={-92} y={0} width={184} height={128} rx={12} fill={K.leather} />
    <rect x={30} y={0} width={62} height={128} rx={10} fill={K.leatherDk} />
    <rect x={-92} y={40} width={184} height={10} fill={K.leatherDk} />
    <rect x={-14} y={34} width={28} height={22} rx={4} fill={K.ochre} />
    <path d="M -76 20 L -40 20" stroke={K.ochreLt} strokeWidth={5} strokeLinecap="round" opacity={0.7} />
  </g>
);

/** Cangkir kopi + uap; pegangan di (0,0), cangkir di atas kepalan. */
export const CoffeeCup: React.FC<{ t?: number }> = ({ t = 0 }) => (
  <g transform="translate(0 -30)">
    {[0, 1].map((i) => (
      <path key={i} d={`M ${-10 + i * 20} -40 q ${10 + Math.sin(t * 0.2 + i) * 6} -16 0 -32 q -10 -14 0 -26`} stroke={K.creamLt} strokeWidth={6} fill="none" strokeLinecap="round" opacity={0.8} />
    ))}
    <path d="M -30 -34 L 30 -34 L 24 22 Q 0 30 -24 22 Z" fill={K.creamLt} />
    <path d="M 8 -34 L 30 -34 L 24 22 Q 14 26 6 26 Z" fill={K.creamDk} />
    <rect x={-30} y={-14} width={60} height={10} fill={K.rust} />
    <path d="M 28 -22 Q 50 -20 46 0 Q 42 14 26 10" stroke={K.creamDk} strokeWidth={8} fill="none" />
  </g>
);
