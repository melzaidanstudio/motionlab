import React from "react";
import { Bolts, Border, Planks, Stripes } from "./frame";
import { Grain, Star5 } from "./paint";
import { C, LILITA, OUT } from "./palette";
import { SwapLetter } from "./lettering";

/**
 * Kendaraan bergaya lukisan. Truk digambar di koordinat penuh 1080x1920 (bak belakang memenuhi layar,
 * dasar ban di y ±1830) supaya bisa dikecilkan ke kejauhan dengan persp(z, lane).
 */

export type TruckProps = {
  f: number;
  /** isi lukisan di dalam bingkai (area 120,700 840x700), mis. <Landscape/> atau <FishPanel/> */
  panel: React.ReactNode;
  /** slogan besar di bilah atas (y 655), mis. <Letter/> / <SwapLetter/> */
  slogan: React.ReactNode;
  /** tulisan latin di bawah lukisan (y 1490), mis. <ScriptLine/> / <ScriptWipe/> */
  script: React.ReactNode;
  /** tokoh/benda yang boleh keluar dari bingkai (digambar di atas bingkai, di bawah pita garis) */
  inner?: React.ReactNode;
  cab?: string;
  /** warna garis kilau atap kabin; default putih transparan */
  cabHi?: string;
  plate?: string;
  /** 0..1 besar goyang mesin */
  idle?: number;
  /** lampu rem 0..1; default berdenyut pelan */
  lamp?: number;
  /** tambahan geser vertikal (rem mendadak, tamparan) */
  jolt?: number;
};

/** Bak truk kayu dari belakang: atap kabin, papan, lukisan berbingkai, slogan, baut, bemper, plat, lampu, ban, spakbor berbintang. */
export const Truck: React.FC<TruckProps> = ({ f, slogan, script, cab = C.blue, cabHi, panel, inner, plate = "TM 33 GY", idle = 1, lamp, jolt = 0 }) => {
  const ride = (Math.sin(f * 2.1) * 1.6 + Math.sin(f * 0.37) * 1.2) * idle;
  const lampV = lamp ?? 0.5 + 0.08 * Math.sin(f / 5);
  const glint = ((f * 14) % 1400) - 200;
  return (
    <g transform={`translate(0 ${ride + jolt})`}>
      <rect x={170} y={380} width={740} height={150} rx={40} fill={cab} stroke={C.ink} strokeWidth={OUT} />
      {cabHi ? <rect x={210} y={410} width={660} height={22} rx={11} fill={cabHi} /> : <rect x={210} y={410} width={660} height={22} rx={11} fill="#ffffff" opacity={0.3} />}
      <Planks x={60} y={520} w={960} h={1010} />
      {panel}
      <Border x={120} y={700} w={840} h={700} />
      {inner}
      <Stripes x={66} y={540} w={948} />
      <Stripes x={66} y={1430} w={948} />
      {slogan}
      {script}
      <Bolts pts={[[100, 560], [980, 560], [100, 1490], [980, 1490]]} glintX={glint} />
      <rect x={30} y={1540} width={1020} height={70} rx={14} fill="url(#chrome)" stroke={C.ink} strokeWidth={OUT} />
      <rect x={390} y={1555} width={300} height={44} rx={6} fill="#111" stroke={C.cream} strokeWidth={4} />
      <text x={540} y={1590} textAnchor="middle" style={{ fontFamily: LILITA }} fontSize={34} fill={C.cream} letterSpacing={4}>{plate}</text>
      {[110, 970].map((x) => (
        <g key={x}>
          <circle cx={x} cy={1575} r={34} fill="url(#tail)" stroke={C.ink} strokeWidth={6} />
          <circle cx={x} cy={1575} r={95} fill="#FF3B2F" opacity={0.22 * lampV} />
        </g>
      ))}
      {[150, 930].map((x) => <rect key={x} x={x - 80} y={1610} width={160} height={150} rx={30} fill="#18161A" stroke={C.ink} strokeWidth={OUT} />)}
      {[150, 930].map((x) => (
        <g key={`m${x}`}>
          <rect x={x - 70} y={1640} width={140} height={190} rx={10} fill={C.red} stroke={C.ink} strokeWidth={OUT} />
          <Star5 x={x} y={1738} />
        </g>
      ))}
      <Grain x={30} y={380} w={1020} h={1460} opacity={0.5} />
    </g>
  );
};

/**
 * Motor bebek dengan pengendara (helm biru) dan box merah bertulisan, menghadap kanan.
 * (0,0) = tanah di tengah antara dua roda. talkOpen 0..1 = mulut pengendara; lookBack 1 = menoleh ke kamera.
 */
export const Motor: React.FC<{ f: number; box: React.ReactNode; talkOpen: number; lookBack: number }> = ({ f, box, talkOpen, lookBack }) => {
  const spin = f * 40;
  return (
    <g filter="url(#brush)">
      {[-170, 170].map((x) => (
        <g key={x} transform={`translate(${x} -72)`}>
          <circle r={72} fill="#1C1A1E" stroke={C.ink} strokeWidth={OUT} />
          <circle r={34} fill="url(#chrome)" stroke={C.ink} strokeWidth={6} />
          <path d="M-30 0 L30 0" stroke={C.ink} strokeWidth={6} transform={`rotate(${spin})`} />
        </g>
      ))}
      <path d="M-250 -150 Q-200 -230 -60 -215 L120 -215 Q200 -300 230 -330 L262 -310 Q230 -230 250 -130 Q170 -100 -170 -110 Q-240 -110 -250 -150 Z" fill={C.green} stroke={C.ink} strokeWidth={OUT} strokeLinejoin="round" />
      <path d="M-200 -170 Q-120 -200 60 -196" fill="none" stroke="#7FE0A8" strokeWidth={10} strokeLinecap="round" />
      <rect x={-170} y={-246} width={210} height={40} rx={18} fill="#2A2228" stroke={C.ink} strokeWidth={OUT} />
      {/* box belakang (isi tulisan dari prop box, koordinat box 230x200) */}
      <g transform="translate(-300 -440)">
        <rect x={0} y={0} width={230} height={200} rx={14} fill={C.red} stroke={C.ink} strokeWidth={OUT} />
        <rect x={14} y={14} width={202} height={172} rx={8} fill="none" stroke={C.yellow} strokeWidth={8} />
        {box}
      </g>
      {/* pengendara: kaki */}
      <path d="M-40 -250 L70 -240 L80 -130" fill="none" stroke={C.ink} strokeWidth={62} strokeLinecap="round" strokeLinejoin="round" />
      <path d="M-40 -250 L70 -240 L80 -130" fill="none" stroke="#3B4A7A" strokeWidth={46} strokeLinecap="round" strokeLinejoin="round" />
      <ellipse cx={100} cy={-118} rx={42} ry={20} fill="#2A2228" stroke={C.ink} strokeWidth={6} />
      {/* badan */}
      <path d="M-90 -250 Q-100 -400 -30 -440 Q40 -440 50 -380 L30 -250 Z" fill={C.yellow} stroke={C.ink} strokeWidth={OUT} strokeLinejoin="round" />
      {/* lengan ke setang, tangan menggenggam */}
      <path d="M0 -400 Q110 -380 205 -318" fill="none" stroke={C.ink} strokeWidth={46} strokeLinecap="round" />
      <path d="M0 -400 Q110 -380 205 -318" fill="none" stroke={C.yellow} strokeWidth={30} strokeLinecap="round" />
      <rect x={196} y={-344} width={70} height={18} rx={9} fill="#2A2228" stroke={C.ink} strokeWidth={5} transform="rotate(30 230 -335)" />
      <circle cx={214} cy={-318} r={26} fill={C.skin} stroke={C.ink} strokeWidth={7} />
      {/* kepala + helm, menoleh ke kamera */}
      <g transform={`translate(${-10 + lookBack * -6} -505)`}>
        <circle r={70} fill={C.skin} stroke={C.ink} strokeWidth={OUT} />
        <path d="M-78 10 Q-84 -86 0 -88 Q84 -86 78 10 L50 10 Q40 -40 0 -42 Q-40 -40 -50 10 Z" fill={C.blue} stroke={C.ink} strokeWidth={OUT} strokeLinejoin="round" />
        <path d="M-40 -66 Q0 -80 40 -66" fill="none" stroke="#7FB0FF" strokeWidth={9} strokeLinecap="round" />
        <circle cx={-24} cy={12} r={9} fill={C.ink} />
        <circle cx={24} cy={12} r={9} fill={C.ink} />
        {talkOpen > 0.05 ? <ellipse cx={0} cy={42} rx={22} ry={8 + 16 * talkOpen} fill={C.red2} stroke={C.ink} strokeWidth={5} /> : <path d="M-26 36 Q0 58 26 36" fill="none" stroke={C.ink} strokeWidth={7} strokeLinecap="round" />}
      </g>
    </g>
  );
};

/** Isi box motor dua baris yang bisa berganti (SwapLetter). */
export const MotorBox: React.FC<{ from: string[]; to: string[]; t0: number; f: number }> = ({ from, to, t0, f }) => (
  <g>
    <SwapLetter from={from[0]} to={to[0]} t0={t0} f={f} x={115} y={88} size={56} fill={C.yellow} outline={C.ink} />
    <SwapLetter from={from[1]} to={to[1]} t0={t0 + 2} f={f} x={115} y={160} size={56} fill={C.cream} outline={C.ink} />
  </g>
);

/** Kap mobil kita di tepi bawah layar (POV pengemudi). Ruang layar. y = geser naik/turun, shake = getar klakson. */
export const Bonnet: React.FC<{ y: number; shake: number }> = ({ y, shake }) => (
  <g transform={`translate(${shake} ${y})`} filter="url(#brush)">
    <path d="M-60 1920 L-60 1790 Q110 1700 540 1690 Q970 1700 1140 1790 L1140 1920 Z" fill="url(#hood)" stroke={C.ink} strokeWidth={OUT} strokeLinejoin="round" />
    <path d="M200 1748 Q540 1718 880 1748" fill="none" stroke="#FF9C8C" strokeWidth={12} strokeLinecap="round" opacity={0.8} />
    <path d="M540 1700 L540 1920" stroke="#6E0E18" strokeWidth={6} />
    <circle cx={540} cy={1726} r={20} fill="url(#chrome)" stroke={C.ink} strokeWidth={5} />
    <rect x={-60} y={1878} width={1200} height={60} fill="#1C1A1E" />
    <path d="M150 1880 L470 1856 M610 1856 L930 1880" stroke="#3A3640" strokeWidth={12} strokeLinecap="round" />
    <Grain x={-60} y={1690} w={1200} h={240} opacity={0.45} />
  </g>
);

/** Kap mobil besar (setengah bawah layar) untuk adegan di atas kap. */
export const BonnetBig: React.FC<{ shake: number }> = ({ shake }) => (
  <g transform={`translate(${shake} 0)`} filter="url(#brush)">
    <path d="M-80 1920 L-80 1150 Q90 985 540 968 Q990 985 1160 1150 L1160 1920 Z" fill="url(#hood)" stroke={C.ink} strokeWidth={OUT} strokeLinejoin="round" />
    <path d="M150 1060 Q540 1000 930 1060" fill="none" stroke="#FF9C8C" strokeWidth={16} strokeLinecap="round" opacity={0.8} />
    <path d="M540 975 L540 1880" stroke="#6E0E18" strokeWidth={6} />
    <rect x={-80} y={1850} width={1240} height={80} fill="#1C1A1E" />
    <path d="M120 1856 L470 1820 M610 1820 L960 1856" stroke="#3A3640" strokeWidth={14} strokeLinecap="round" />
    <Grain x={-80} y={968} w={1240} h={960} opacity={0.45} />
  </g>
);
